import { create } from 'zustand';
import type { LevelId, Word } from '../content/types';
import { today as todayOf, addDays } from '../engine/dates';
import * as M from '../engine/mastery';
import { pay, spend, type Amount } from '../engine/rewards';
import { REWARDS } from '../engine/rules';
import type { Session } from '../engine/session';
import type { MissionRun } from '../engine/mission';
import type { Flow } from '../engine/flow';
import { LEGACY_KEYS, migrateLegacy } from './legacy';
import { PROFILE_KEY, newProfile, upgradeProfile, type Profile } from './profile';
import { backupOnce, type StorageAdapter } from './storage';
import { storageRef } from './idb';
import { validateProfile } from './validate';

// Central state. Every screen reads and changes the learner only through these actions,
// so rewards, mastery and progress follow the same rules everywhere.

const storage: StorageAdapter = storageRef.get(); // IndexedDB when available (set in main.tsx), else localStorage

export type SaveStatus = 'saved' | 'failed';

function loadProfile(now: string): { profile: Profile; recovered: boolean } {
  const raw = storage.get(PROFILE_KEY);
  if (!raw) return { profile: newProfile(now), recovered: false };
  try {
    return { profile: upgradeProfile(JSON.parse(raw), now), recovered: false };
  } catch {
    // A damaged save is kept aside, never thrown away, and the app starts clean.
    storage.set(`${PROFILE_KEY}-damaged-${Date.now()}`, raw);
    return { profile: newProfile(now), recovered: true };
  }
}

interface Actions {
  migrate(words: Word[]): void;
  discover(sense: string): void;
  markKnown(sense: string): void;
  answerWord(sense: string, kind: M.QuestionKind, correct: boolean, eventId: string): void;
  reward(eventId: string, amount: Amount): boolean;
  putSession(s: Session): void;
  putRun(r: MissionRun): void;
  putFlow(f: Flow): void;
  endFlow(ref: string): void;
  endRun(missionId: string): void;
  setActive(id: string | null): void;
  endSession(id: string): void;
  recordLesson(key: string, score: number, passed: boolean, eventId: string): void;
  recordMission(id: string, score: number, passed: boolean, eventId: string): void;
  passLevelChallenge(level: LevelId, skippedSenses: string[], eventId: string): void;
  setLevel(level: LevelId): void;
  milestone(id: string, coins: number): boolean;
  startCourse(id: string): void;
  markCourseDay(id: string, day: number): void;
  toggleBookmark(sense: string): void;
  setSettings(s: Partial<Profile['settings']>): void;
  setRoute(r: string): void;
  buy(itemId: string, price: Amount): boolean;
  importProfile(json: string): string[]; // problems found; empty = imported
  reset(): void;
}

export interface LearnerState extends Actions {
  profile: Profile;
  recovered: boolean;
  saveStatus: SaveStatus;
}

const now = () => new Date().toISOString();
const day = () => todayOf();

export const useLearner = create<LearnerState>((set, get) => {
  const { profile, recovered } = loadProfile(now());
  const update = (fn: (p: Profile) => Profile) => set({ profile: fn(get().profile) });
  const rec = (p: Profile, sense: string) => p.words[sense] ?? M.newRecord();

  return {
    profile,
    recovered,
    saveStatus: 'saved',

    migrate(words) {
      if (get().profile.migration.done) return;
      // Copy the old saves first, so migration can always be retried from the originals (AR-2).
      backupOnce(storage, LEGACY_KEYS.wordhouse, `${PROFILE_KEY}-backup-${LEGACY_KEYS.wordhouse}`);
      backupOnce(storage, LEGACY_KEYS.skillmansion, `${PROFILE_KEY}-backup-${LEGACY_KEYS.skillmansion}`);
      update((p) => migrateLegacy(p, { wordhouse: storage.get(LEGACY_KEYS.wordhouse), skillmansion: storage.get(LEGACY_KEYS.skillmansion) }, words, day()));
    },

    discover: (sense) => update((p) => ({ ...p, words: { ...p.words, [sense]: M.discover(rec(p, sense), day()) } })),
    markKnown: (sense) => update((p) => ({ ...p, words: { ...p.words, [sense]: M.markKnown(rec(p, sense), day()) } })),

    answerWord(sense, kind, correct, eventId) {
      update((p) => {
        const before = rec(p, sense);
        const after = M.answer(before, kind, correct, day());
        let wallet = p.wallet;
        if (correct) wallet = pay(wallet, `${eventId}:right`, REWARDS.rightAnswer).wallet;
        if (!M.isProven(before.state) && M.isProven(after.state)) wallet = pay(wallet, `verified:${sense}`, REWARDS.wordVerified).wallet;
        return touchDaily({ ...p, wallet, words: { ...p.words, [sense]: after } }, correct);
      });
    },

    reward(eventId, amount) {
      const r = pay(get().profile.wallet, eventId, amount);
      if (r.paid) update((p) => ({ ...p, wallet: r.wallet }));
      return r.paid;
    },

    putSession: (s) => update((p) => ({ ...p, sessions: { ...p.sessions, [s.id]: s } })),
    putRun: (r) => update((p) => ({ ...p, runs: { ...p.runs, [r.mission.id]: r } })),
    endRun: (missionId) =>
      update((p) => {
        const runs = { ...p.runs };
        delete runs[missionId];
        return { ...p, runs };
      }),
    putFlow: (f) => update((p) => ({ ...p, flows: { ...p.flows, [f.ref]: f } })),
    endFlow: (ref) =>
      update((p) => {
        const flows = { ...p.flows };
        delete flows[ref];
        return { ...p, flows };
      }),
    setActive: (id) => update((p) => ({ ...p, activeSession: id })),
    endSession: (id) =>
      update((p) => {
        const sessions = { ...p.sessions };
        delete sessions[id];
        return { ...p, sessions, activeSession: p.activeSession === id ? null : p.activeSession };
      }),

    recordLesson(key, score, passed, eventId) {
      update((p) => {
        const old = p.lessons[key] ?? { passed: false, best: 0, attempts: 0 };
        const wallet = passed ? pay(p.wallet, eventId, REWARDS.lessonPassed).wallet : p.wallet;
        return { ...p, wallet, lessons: { ...p.lessons, [key]: { passed: old.passed || passed, best: Math.max(old.best, score), attempts: old.attempts + 1 } } };
      });
    },

    recordMission(id, score, passed, eventId) {
      update((p) => {
        const old = p.missions[id] ?? { passed: false, best: 0 };
        const wallet = passed ? pay(p.wallet, eventId, REWARDS.missionPassed).wallet : p.wallet;
        return { ...p, wallet, missions: { ...p.missions, [id]: { passed: old.passed || passed, best: Math.max(old.best, score) } } };
      });
    },

    /** Start (or restart from day 1 view) a 100-day course. Progress comes from passed missions and lessons. */
    startCourse(id) {
      update((p) => (p.courses[id] ? p : { ...p, courses: { ...p.courses, [id]: { started: new Date().toISOString(), marked: [] } } }));
    },

    /** Mark a review or practice day done, and pay its reward once. */
    markCourseDay(id, day) {
      update((p) => {
        const c = p.courses[id] ?? { started: new Date().toISOString(), marked: [] };
        if (c.marked.includes(day)) return p;
        return { ...p, courses: { ...p.courses, [id]: { ...c, marked: [...c.marked, day] } } };
      });
    },

    /** A mansion milestone (e.g. first mission): recorded once, paid once. */
    milestone(id, coins) {
      if (get().profile.mansion.milestones.includes(id)) return false;
      update((p) => ({ ...p, wallet: pay(p.wallet, `milestone:${id}`, { coins }).wallet, mansion: { ...p.mansion, milestones: [...p.mansion.milestones, id] } }));
      return true;
    },

    /** Fast-track: opens the next level. Skipped words become Placement exempt, never mastered. */
    passLevelChallenge(level, skippedSenses, eventId) {
      update((p) => {
        const words = { ...p.words };
        for (const s of skippedSenses) words[s] = M.exempt(words[s] ?? M.newRecord());
        const wallet = pay(p.wallet, eventId, REWARDS.levelSkipped).wallet;
        const challengePassed = p.levels.challengePassed.includes(level) ? p.levels.challengePassed : [...p.levels.challengePassed, level];
        return { ...p, words, wallet, levels: { ...p.levels, challengePassed } };
      });
    },

    toggleBookmark: (sense) =>
      update((p) => ({ ...p, bookmarks: p.bookmarks.includes(sense) ? p.bookmarks.filter((s) => s !== sense) : [...p.bookmarks, sense] })),
    setLevel: (level) => update((p) => ({ ...p, levels: { ...p.levels, current: level } })),
    setSettings: (s) => update((p) => ({ ...p, settings: { ...p.settings, ...s } })),
    setRoute: (r) => update((p) => (p.lastRoute === r ? p : { ...p, lastRoute: r })),

    buy(itemId, price) {
      const p = get().profile;
      if (p.mansion.owned.includes(itemId)) return false;
      const wallet = spend(p.wallet, price);
      if (!wallet) return false;
      update((q) => ({ ...q, wallet, mansion: { ...q.mansion, owned: [...q.mansion.owned, itemId] } }));
      return true;
    },

    importProfile(json) {
      let raw: unknown;
      try {
        raw = JSON.parse(json);
      } catch {
        return ['The file is not readable.'];
      }
      const problems = validateProfile(raw);
      if (problems.length) return problems; // nothing changes
      storage.set(`${PROFILE_KEY}-before-import-${Date.now()}`, JSON.stringify(get().profile));
      const p = upgradeProfile(raw, now());
      set({ profile: { ...p, migration: { ...p.migration, done: true } } });
      return [];
    },

    reset: () => set({ profile: { ...newProfile(now()), migration: { done: true, from: [], notes: ['Started fresh.'] } } }),
  };
});

/** Streak and daily goal: the first right answer of a day continues the streak. */
function touchDaily(p: Profile, correct: boolean): Profile {
  if (!correct) return p;
  const d = day();
  const daily = p.daily.day === d ? { day: d, right: p.daily.right + 1 } : { day: d, right: 1 };
  let streak = p.streak;
  if (streak.last !== d) {
    const count = streak.last === addDays(d, -1) ? streak.count + 1 : 1;
    streak = { count, best: Math.max(streak.best, count), last: d };
  }
  return { ...p, daily, streak };
}

// Save on every change. If saving fails (storage full or blocked), the app says so instead of failing quietly.
// Each save carries a revision number. Another open tab that saves a newer revision is adopted here,
// so two tabs never silently overwrite each other's progress (AR-3).
let lastWritten = '';
useLearner.subscribe((s, prev) => {
  if (s.profile === prev.profile || adopting) return;
  const profile = { ...s.profile, rev: (s.profile.rev ?? 0) + 1 };
  const json = JSON.stringify(profile);
  const ok = storage.set(PROFILE_KEY, json);
  if (ok) lastWritten = json;
  adopting = true;
  useLearner.setState({ profile, saveStatus: ok ? 'saved' : 'failed' });
  adopting = false;
});
let adopting = false;
storage.onExternalChange((key, value) => {
  if (key !== PROFILE_KEY || !value || value === lastWritten) return;
  try {
    const other = upgradeProfile(JSON.parse(value), now());
    if ((other.rev ?? 0) >= (useLearner.getState().profile.rev ?? 0)) {
      adopting = true;
      useLearner.setState({ profile: other });
      adopting = false;
    }
  } catch {
    /* a damaged write from another tab is ignored; ours stays */
  }
});
