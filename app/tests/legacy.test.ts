import { migrateLegacy } from '../src/store/legacy';
import { newProfile } from '../src/store/profile';
import type { Word } from '../src/content/types';

const w = (word: string): Word => ({ id: word, sense: word + '#1', word, level: 'basic', district: 'd', pos: 'noun', meaning: 'm', examples: ['e'], uk: [], collocation: '', synonyms: [], alternatives: [], opposite: '', cloze: '', origin: '', from: '', parts: null, why: '', not: '', nuance: '', source: '', license: '', review: 'published' });
const words = [w('alpha'), w('beta'), w('gamma'), w('delta')];

describe('save migration', () => {
  const old = JSON.stringify({ coins: 120, xp: 300, ws: { alpha: { m: 7, due: '2027-01-01', seen: 9 }, beta: { m: 2, due: '2026-12-02', seen: 2 }, gone: { m: 3 } }, vl: { gamma: 'tested', delta: 'known' }, tdone: { t_grammar_present: 1 }, owned: ['sofa'], got: ['first'] });
  const sm = JSON.stringify({ coins: 50, bricks: 4, xp: 20, decor: ['lamp'], vocab: { records: { 3: { seen: true, recall: true, mastered: true } }, saved: [1] } });
  const p = migrateLegacy(newProfile('t'), { wordhouse: old, skillmansion: sm }, words, '2026-12-01');

  it('moves coins, bricks and XP into one wallet', () => {
    expect(p.wallet).toMatchObject({ coins: 170, bricks: 4, xp: 320 });
  });
  it('never gives Retained or Mastered from old data', () => {
    expect(p.words['alpha#1'].state).toBe('verified');
    expect(p.words['beta#1'].state).toBe('practiced');
  });
  it('turns jump-test words into Placement exempt and "known" into Familiar', () => {
    expect(p.words['gamma#1'].placementExempt).toBe(true);
    expect(p.words['gamma#1'].state).toBe('unexplored');
    expect(p.words['delta#1'].state).toBe('verified'); // known (familiar), then SkillMansion record: capped at verified
  });
  it('keeps lessons, furniture and milestones', () => {
    expect(p.lessons['grammar/present'].passed).toBe(true);
    expect(p.mansion.owned).toEqual(['sofa', 'lamp']);
    expect(p.mansion.milestones).toEqual(['first']);
  });
  it('keeps bookmarks', () => {
    expect(p.bookmarks).toEqual(['beta#1']);
  });
  it('runs once', () => {
    expect(migrateLegacy(p, { wordhouse: old, skillmansion: sm }, words, '2026-12-01')).toBe(p);
  });
});
