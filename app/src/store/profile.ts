import type { LevelId } from '../content/types';
import type { WordRecord } from '../engine/mastery';
import { emptyWallet, type Wallet } from '../engine/rewards';
import type { Session } from '../engine/session';
import type { MissionRun } from '../engine/mission';
import type { Flow } from '../engine/flow';

// The one learner profile: everything the app knows about a learner, saved under one key.
export const PROFILE_KEY = 'skillmansion-app-v2';
export const PROFILE_VERSION = 1;

export interface Profile {
  version: number;
  rev: number; // increases on every save; used to settle writes from two open tabs
  createdAt: string;
  settings: { accent: 'us' | 'uk'; dailyGoal: number; missionSize: number; sound: boolean; autoSpeak: boolean };
  wallet: Wallet;
  words: Record<string, WordRecord>; // by sense id
  lessons: Record<string, { passed: boolean; best: number; attempts: number }>; // by "course/topic"
  missions: Record<string, { passed: boolean; best: number }>;
  levels: { current: LevelId | null; finished: LevelId[]; challengePassed: LevelId[] };
  mansion: { owned: string[]; milestones: string[] };
  bookmarks: string[]; // sense ids marked "practice more"
  streak: { count: number; best: number; last: string | null };
  daily: { day: string | null; right: number };
  sessions: Record<string, Session>; // lessons and challenges in progress
  runs: Record<string, MissionRun>; // missions in progress, by mission id
  courses: Record<string, { started: string; marked: number[] }>; // 100-day courses: start date and review/practice days marked done
  flows: Record<string, Flow>; // other full-screen sessions in progress (review, lessons, challenges), by ref
  activeSession: string | null;
  lastRoute: string | null;
  migration: { done: boolean; from: string[]; notes: string[] };
}

export function newProfile(now: string): Profile {
  return {
    version: PROFILE_VERSION,
    rev: 0,
    createdAt: now,
    settings: { accent: 'us', dailyGoal: 10, missionSize: 10, sound: true, autoSpeak: true },
    wallet: emptyWallet(),
    words: {},
    lessons: {},
    missions: {},
    levels: { current: null, finished: [], challengePassed: [] },
    mansion: { owned: [], milestones: [] },
    bookmarks: [],
    streak: { count: 0, best: 0, last: null },
    daily: { day: null, right: 0 },
    sessions: {},
    runs: {},
    courses: {},
    flows: {},
    activeSession: null,
    lastRoute: null,
    migration: { done: false, from: [], notes: [] },
  };
}

/** Upgrade a saved profile from an older schema version. Unknown fields are kept; missing ones are filled. */
export function upgradeProfile(saved: unknown, now: string): Profile {
  const base = newProfile(now);
  if (!saved || typeof saved !== 'object') return base;
  const s = saved as Partial<Profile>;
  return {
    ...base,
    ...s,
    settings: { ...base.settings, ...(s.settings ?? {}) },
    wallet: { ...base.wallet, ...(s.wallet ?? {}), earned: { ...base.wallet.earned, ...(s.wallet?.earned ?? {}) } },
    levels: { ...base.levels, ...(s.levels ?? {}) },
    mansion: { ...base.mansion, ...(s.mansion ?? {}) },
    streak: { ...base.streak, ...(s.streak ?? {}) },
    daily: { ...base.daily, ...(s.daily ?? {}) },
    migration: { ...base.migration, ...(s.migration ?? {}) },
    // Missions saved by the first test build had a different shape; they restart cleanly.
    runs: Object.fromEntries(Object.entries(s.runs ?? {}).filter(([, r]) => r && typeof r === 'object' && 'flow' in r)),
    flows: { ...(s.flows ?? {}) },
    courses: { ...(s.courses ?? {}) },
    version: PROFILE_VERSION,
  };
}
