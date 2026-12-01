import type { LevelId, Word } from '../content/types';
import { exempt, markKnown, newRecord, stateRank, type BrickState, type WordRecord } from '../engine/mastery';
import { REVIEW_DAYS } from '../engine/rules';
import { addDays } from '../engine/dates';
import type { Profile } from './profile';

// Bring saves from the current app into the new profile. Old saves are read, never changed or deleted,
// so the live app keeps working. Rules: nothing is lost, and nothing is given mastery it did not prove.

export const LEGACY_KEYS = { wordhouse: 'wordhouse-v1', skillmansion: 'skillmansion-v1' } as const;

interface WordhouseSave {
  coins?: number;
  xp?: number;
  ws?: Record<string, { m?: number; due?: string | null; seen?: number; first?: string }>;
  vl?: Record<string, string>; // "tested" = opened by a jump or level test; "known" = learner said they know it
  vlevel?: string | null;
  tdone?: Record<string, unknown>; // "t_<course>_<topic>" lesson steps done
  owned?: string[];
  got?: string[];
  accent?: string | null;
  daily?: { count?: number; best?: number; last?: string | null };
}

interface SkillMansionSave {
  coins?: number;
  bricks?: number;
  xp?: number;
  decor?: string[];
  vocab?: { records?: Record<string, { seen?: boolean; recall?: boolean; usage?: boolean; mastered?: boolean }>; saved?: (number | string)[] };
}

const LEVEL_MAP: Record<string, LevelId> = { starter: 'starter', beginner: 'basic', basic: 'basic', intermediate: 'intermediate', advanced: 'advanced', pro: 'pro', expert: 'expert', master: 'master' };

export function migrateLegacy(p: Profile, raw: { wordhouse: string | null; skillmansion: string | null }, words: Word[], today: string): Profile {
  if (p.migration.done) return p;
  const notes: string[] = [];
  const from: string[] = [];
  const out: Profile = { ...p, wallet: { ...p.wallet, earned: { ...p.wallet.earned } }, words: { ...p.words }, bookmarks: [...p.bookmarks], lessons: { ...p.lessons }, mansion: { ...p.mansion } };
  const byWord = new Map(words.map((w) => [w.word.toLowerCase(), w]));

  const wh = parse<WordhouseSave>(raw.wordhouse);
  if (wh) {
    from.push(LEGACY_KEYS.wordhouse);
    let moved = 0, missing = 0;
    for (const [name, r] of Object.entries(wh.ws ?? {})) {
      const w = byWord.get(name.toLowerCase());
      if (!w) { missing++; continue; }
      out.words[w.sense] = fromOldReview(out.words[w.sense] ?? newRecord(), r, today);
      moved++;
    }
    for (const [name, how] of Object.entries(wh.vl ?? {})) {
      const w = byWord.get(name.toLowerCase());
      if (!w) continue;
      const rec = out.words[w.sense] ?? newRecord();
      out.words[w.sense] = how === 'tested' ? exempt(rec) : markKnown(rec, today);
    }
    for (const key of Object.keys(wh.tdone ?? {})) {
      const m = /^t_([a-z]+)_(.+)$/.exec(key);
      if (m) out.lessons[`${m[1]}/${m[2]}`] = { passed: true, best: 1, attempts: 1 };
    }
    out.wallet.coins += wh.coins ?? 0;
    out.wallet.xp += wh.xp ?? 0;
    out.wallet.earned.coins += wh.coins ?? 0;
    out.wallet.earned.xp += wh.xp ?? 0;
    out.mansion.owned = uniq([...out.mansion.owned, ...(wh.owned ?? [])]);
    out.mansion.milestones = uniq([...out.mansion.milestones, ...(wh.got ?? [])]);
    if (wh.vlevel && LEVEL_MAP[wh.vlevel]) out.levels = { ...out.levels, current: LEVEL_MAP[wh.vlevel] };
    if (wh.accent === 'uk' || wh.accent === 'us') out.settings = { ...out.settings, accent: wh.accent };
    if (wh.daily) out.streak = { count: wh.daily.count ?? 0, best: wh.daily.best ?? 0, last: wh.daily.last ?? null };
    notes.push(`Vocabulary: ${moved} words with review history moved${missing ? `, ${missing} no longer in the word list` : ''}.`);
  }

  const sm = parse<SkillMansionSave>(raw.skillmansion);
  if (sm) {
    from.push(LEGACY_KEYS.skillmansion);
    out.wallet.coins += sm.coins ?? 0;
    out.wallet.bricks += sm.bricks ?? 0;
    out.wallet.xp += sm.xp ?? 0;
    out.wallet.earned.coins += sm.coins ?? 0;
    out.wallet.earned.bricks += sm.bricks ?? 0;
    out.wallet.earned.xp += sm.xp ?? 0;
    out.mansion.owned = uniq([...out.mansion.owned, ...(sm.decor ?? [])]);
    // SkillMansion kept word progress by position in the shared word list (same order as words.json).
    let n = 0;
    for (const [i, r] of Object.entries(sm.vocab?.records ?? {})) {
      const w = words[Number(i)];
      if (!w || !r) continue;
      let rec = out.words[w.sense] ?? newRecord();
      if (r.seen) rec = { ...rec, state: stronger(rec.state, 'discovered'), firstSeen: rec.firstSeen ?? today };
      if (r.recall || r.usage) rec = { ...rec, state: stronger(rec.state, 'practiced') };
      if (r.mastered) rec = { ...rec, state: stronger(rec.state, 'verified') }; // old "mastered" is not proof of a delay
      out.words[w.sense] = rec;
      n++;
    }
    out.bookmarks = uniq([...(out.bookmarks ?? []), ...(sm.vocab?.saved ?? []).map((i) => words[Number(i)]?.sense).filter((s): s is string => !!s)]);
    if (n) notes.push(`Word Library: ${n} word records moved.`);
    notes.push('SkillMansion coins, bricks, XP and decorations added to the one wallet.');
  }

  if (!from.length) notes.push('No earlier saves found on this device.');
  return { ...out, migration: { done: true, from, notes } };
}

/**
 * Old review steps counted fast answers and "I know it" as strong knowledge, which the new rules do not.
 * So: any history = Practiced; 4+ old steps (several right answers) = Verified. Retained and Mastered are
 * never given from old data, because the delay behind them cannot be checked. The review date is kept.
 */
function fromOldReview(rec: WordRecord, r: { m?: number; due?: string | null; seen?: number; first?: string }, today: string): WordRecord {
  const m = r.m ?? 0;
  if (m <= 0 && !r.seen) return rec;
  const state = m >= 4 ? 'verified' : 'practiced';
  const step = Math.min(m >= 4 ? 2 : 1, REVIEW_DAYS.length - 1);
  return { ...rec, state, step, due: r.due ?? addDays(today, REVIEW_DAYS[step]), firstSeen: r.first ?? today, lastAnswered: r.due ? null : today };
}

function parse<T>(s: string | null): T | null {
  if (!s) return null;
  try {
    const v = JSON.parse(s);
    return v && typeof v === 'object' ? (v as T) : null;
  } catch {
    return null;
  }
}

const stronger = (a: BrickState, b: BrickState): BrickState => (stateRank(a) >= stateRank(b) ? a : b);
const uniq = <T,>(a: T[]) => [...new Set(a)];
