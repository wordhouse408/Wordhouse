import { THRESHOLDS, type TestKind } from './rules';
import { LEVEL_IDS, type LevelId } from '../content/types';

export interface TestResult {
  right: number;
  total: number;
  score: number; // 0..1
  passed: boolean;
  needed: number; // pass mark 0..1
}

/** Score a test with the one rule book. Placement has no pass mark: it recommends a level instead. */
export function scoreTest(kind: Exclude<TestKind, 'placement'>, right: number, total: number): TestResult {
  const score = total === 0 ? 0 : right / total;
  const needed = THRESHOLDS[kind];
  return { right, total, score, passed: score >= needed - 1e-9, needed };
}

/** Plain-language pass mark, e.g. "80%". */
export const passMark = (kind: Exclude<TestKind, 'placement'>) => `${Math.round(THRESHOLDS[kind] * 100)}%`;

export interface LevelProgress {
  finished: LevelId[]; // every district challenge passed
  challengePassed: LevelId[]; // level challenge (fast-track) passed for this level
}

/** Which levels are open. Starter and Basic always; others when the level before is finished or skipped by its challenge. */
export function openLevels(p: LevelProgress, empty: LevelId[] = []): LevelId[] {
  const open: LevelId[] = [];
  LEVEL_IDS.forEach((id, i) => {
    if (id === 'starter' || id === 'basic') return open.push(id);
    const prev = LEVEL_IDS[i - 1];
    // A level with no words yet cannot be finished, so once it is open it does not block the next one.
    const prevDone = p.finished.includes(prev) || p.challengePassed.includes(prev) || (empty.includes(prev) && open.includes(prev));
    if (prevDone || p.challengePassed.includes(id)) open.push(id);
  });
  return open;
}

/**
 * Placement: recommend a starting level from right answers per level band.
 * The learner starts at the first level where they got less than the fast-track mark.
 */
export function recommendLevel(byLevel: Partial<Record<LevelId, { right: number; total: number }>>): LevelId {
  for (const id of LEVEL_IDS) {
    const r = byLevel[id];
    if (!r || r.total === 0) continue; // a level with no words yet is not tested
    if (r.right / r.total < THRESHOLDS.level) return id;
  }
  return 'master';
}
