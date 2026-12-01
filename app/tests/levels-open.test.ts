import { describe, expect, it } from 'vitest';
import { openLevelIds } from '../src/ui/progress';
import { newProfile } from '../src/store/profile';
import type { WordIndex } from '../src/ui/useWords';

const ids = ['starter', 'basic', 'intermediate', 'advanced', 'pro', 'expert', 'master'] as const;
const ix = { levels: ids.map((id) => ({ id })), districts: ids.map((l) => ({ id: `${l}-d`, level: l })), words: [], emptyLevels: [] } as unknown as WordIndex;

describe('open levels', () => {
  it('a new learner has only Starter and Basic open', () => {
    expect(openLevelIds(newProfile('2026-12-01T00:00:00Z'), ix)).toEqual(['starter', 'basic']);
  });
  it('a level the learner already worked in stays open when a new level is added before it', () => {
    const p = newProfile('2026-12-01T00:00:00Z');
    p.missions['master-d/1'] = { passed: true, best: 90 };
    expect(openLevelIds(p, ix)).toEqual(['starter', 'basic', 'master']);
  });
  it('a failed attempt does not open a level', () => {
    const p = newProfile('2026-12-01T00:00:00Z');
    p.missions['master-d/1'] = { passed: false, best: 40 };
    expect(openLevelIds(p, ix)).not.toContain('master');
  });
});
