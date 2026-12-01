import { answer, isDue, newRecord } from '../src/engine/mastery';
import { newProfile } from '../src/store/profile';
import { validateProfile } from '../src/store/validate';

// Load check (B-45): a learner who has studied the full 10,500-word target with long histories.
describe('performance at 10,500 words', () => {
  const N = 10500;
  const p = newProfile('2026-01-01T00:00:00Z');
  let d = '2026-01-01';
  for (let i = 0; i < N; i++) {
    let r = newRecord();
    r = answer(r, 'fill-gap', true, d);
    r = answer(r, 'pick-word', i % 7 !== 0, '2026-01-02');
    p.words[`w${i}#1`] = r;
  }
  const json = JSON.stringify(p);

  it('saved progress stays under 4 MB (browser limit is about 5 MB)', () => {
    expect(json.length).toBeLessThan(4 * 1024 * 1024);
  });
  it('saving, loading and checking take under 300 ms', () => {
    const t = performance.now();
    const back = JSON.parse(JSON.stringify(p));
    expect(validateProfile(back)).toEqual([]);
    expect(performance.now() - t).toBeLessThan(300);
  });
  it('finding due words takes under 50 ms', () => {
    const t = performance.now();
    const due = Object.values(p.words).filter((r) => isDue(r, '2026-01-09'));
    expect(due.length).toBeGreaterThan(0);
    expect(performance.now() - t).toBeLessThan(50);
  });
  it('reports the size', () => {
    console.log(`10,500-word profile: ${(json.length / 1024).toFixed(0)} KB`);
  });
});
