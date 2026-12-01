import { backupOnce, memoryAdapter } from '../src/store/storage';
import { validateProfile } from '../src/store/validate';
import { newProfile } from '../src/store/profile';

describe('storage layer', () => {
  it('backs up an old save once and never overwrites the backup', () => {
    const s = memoryAdapter({ old: 'A' });
    expect(backupOnce(s, 'old', 'bk')).toBe(true);
    s.set('old', 'B');
    expect(backupOnce(s, 'old', 'bk')).toBe(false);
    expect(s.get('bk')).toBe('A');
  });
  it('does nothing when there is no old save', () => {
    const s = memoryAdapter();
    expect(backupOnce(s, 'old', 'bk')).toBe(false);
    expect(s.keys()).toEqual([]);
  });
});

describe('import validation', () => {
  it('accepts a fresh profile', () => {
    expect(validateProfile(JSON.parse(JSON.stringify(newProfile('2026-12-01T00:00:00Z'))))).toEqual([]);
  });
  it('refuses junk, negative coins and unknown word states', () => {
    expect(validateProfile('hello').length).toBe(1);
    expect(validateProfile([]).length).toBe(1);
    const p = JSON.parse(JSON.stringify(newProfile('2026-12-01T00:00:00Z')));
    p.wallet.coins = -5;
    p.words['x#1'] = { state: 'genius' };
    const errs = validateProfile(p);
    expect(errs.some((e) => e.includes('coins'))).toBe(true);
    expect(errs.some((e) => e.includes('unknown state'))).toBe(true);
  });
});

import { intervalScheduler, defaultScheduler } from '../src/engine/scheduler';
describe('review scheduler', () => {
  it('uses 0, 1, 7, 30, 90, 180, 365 days by default', () => {
    expect(defaultScheduler.due(1, '2026-01-01')).toBe('2026-01-02');
    expect(defaultScheduler.due(2, '2026-01-01')).toBe('2026-01-08');
    expect(defaultScheduler.due(99, '2026-01-01')).toBe('2027-01-01');
  });
  it('refuses intervals that do not grow', () => {
    expect(() => intervalScheduler([0, 3, 2])).toThrow();
    expect(intervalScheduler([0, 2, 5]).maxStep()).toBe(2);
  });
});
