import { describe, expect, it } from 'vitest';
import { skillyTips } from '../src/engine/skilly';
import { newRecord } from '../src/engine/mastery';
import { newProfile } from '../src/store/profile';
import type { Word } from '../src/content/types';

const w = (word: string): Word => ({ sense: `${word}#1`, word, nuance: '', originDetail: { era: '1300s', journey: [], story: 'A story. Second. Third.', family: [], tip: 'A tip.' } }) as unknown as Word;

describe('Skilly', () => {
  it('a new learner gets a streak tip and an idea, never invented progress', () => {
    const t = skillyTips(newProfile('2026-12-01T00:00:00Z'), new Map(), new Map(), '2026-12-01');
    expect(t.map((x) => x.id)).toContain('streak');
    expect(t.some((x) => x.id.startsWith('hard:'))).toBe(false);
  });
  it('a word missed twice gets its memory shortcut', () => {
    const p = newProfile('2026-12-01T00:00:00Z');
    p.words['tough#1'] = { ...newRecord(), state: 'practiced', mistakes: 3 };
    const t = skillyTips(p, new Map([['tough#1', w('tough')]]), new Map(), '2026-12-01');
    expect(t[0].id).toBe('hard:tough#1');
    expect(t[0].detail).toContain('A tip.');
  });
});
