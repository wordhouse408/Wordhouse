import type { District, LevelId, Word } from '../content/types';
import { openLevels } from '../engine/assessment';
import { isProven } from '../engine/mastery';
import { missionsFor, type MissionDef } from '../engine/mission';
import type { Profile } from '../store/profile';
import type { WordIndex } from './useWords';

// Progress worked out from the one profile, so every screen shows the same numbers.

export const districtChallengeId = (d: string) => `${d}/challenge`;
export const levelChallengeId = (l: LevelId) => `level:${l}`;

export function districtDone(p: Profile, d: string) {
  return !!p.missions[districtChallengeId(d)]?.passed;
}

export function levelFinished(p: Profile, ix: WordIndex, l: LevelId) {
  const ds = ix.districts.filter((d) => d.level === l);
  return ds.length > 0 && ds.every((d) => districtDone(p, d.id));
}

export function openLevelIds(p: Profile, ix: WordIndex): LevelId[] {
  const finished = ix.levels.map((l) => l.id).filter((l) => levelFinished(p, ix, l));
  const open = openLevels({ finished, challengePassed: p.levels.challengePassed }, ix.emptyLevels);
  // A level the learner has already worked in stays open, even if a new level is added before it
  // (Expert was empty and is now filled, so Master must not lock for someone already learning there).
  const visited = ix.levels.map((l) => l.id).filter((l) => !open.includes(l) && ix.districts.some((d) => d.level === l && Object.keys(p.missions).some((m) => m.startsWith(d.id + '/') && p.missions[m].passed)));
  return ix.levels.map((l) => l.id).filter((l) => open.includes(l) || visited.includes(l));
}

export function missionList(p: Profile, ix: WordIndex, d: District): (MissionDef & { passed: boolean; open: boolean; best: number })[] {
  const ms = missionsFor(d, ix.words, p.settings.missionSize);
  return ms.map((m, i) => {
    const r = p.missions[m.id];
    const prev = i === 0 || !!p.missions[ms[i - 1].id]?.passed;
    return { ...m, passed: !!r?.passed, best: r?.best ?? 0, open: prev || districtDone(p, d.id) || !!r?.passed };
  });
}

export function provenCount(p: Profile, words: Word[]) {
  return words.filter((w) => {
    const r = p.words[w.sense];
    return r && isProven(r.state);
  }).length;
}

/** The next mission to do: the first open, unpassed mission in the current level. */
export function nextMission(p: Profile, ix: WordIndex): { level: LevelId; district: District; mission: MissionDef } | null {
  const open = openLevelIds(p, ix);
  const order: LevelId[] = p.levels.current && open.includes(p.levels.current) ? [p.levels.current, ...open.filter((l) => l !== p.levels.current)] : open;
  for (const l of order) {
    for (const d of ix.districts.filter((x) => x.level === l)) {
      const m = missionList(p, ix, d).find((x) => x.open && !x.passed);
      if (m) return { level: l, district: d, mission: m };
    }
  }
  return null;
}
