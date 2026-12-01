import { answer, discover, markKnown, newRecord, exempt, isDue } from '../src/engine/mastery';
import { addDays } from '../src/engine/dates';

const D = '2026-12-01';

describe('mastery', () => {
  it('studying a word only discovers it', () => {
    expect(discover(newRecord(), D).state).toBe('discovered');
  });
  it('"I know it" never goes above Familiar', () => {
    const r = markKnown(answer(newRecord(), 'pick-meaning', true, D), D);
    expect(markKnown(newRecord(), D).state).toBe('familiar');
    expect(r.state).toBe('practiced');
  });
  it('recognition alone does not verify; recall does', () => {
    expect(answer(newRecord(), 'pick-meaning', true, D).state).toBe('practiced');
    expect(answer(newRecord(), 'pick-word', true, D).state).toBe('verified');
    expect(answer(newRecord(), 'fill-gap', true, D).state).toBe('verified');
  });
  it('speed is not an input: the same answer always gives the same result', () => {
    const a = answer(newRecord(), 'pick-word', true, D);
    const b = answer(newRecord(), 'pick-word', true, D);
    expect(a).toEqual(b);
  });
  it('a placement exemption is not mastery', () => {
    const r = exempt(newRecord());
    expect(r.placementExempt).toBe(true);
    expect(r.state).toBe('unexplored');
  });
  it('follows the review schedule and cannot be crammed', () => {
    let r = answer(newRecord(), 'pick-word', true, D);
    expect(r.due).toBe(addDays(D, 1));
    const crammed = answer(r, 'pick-word', true, D);
    expect(crammed.step).toBe(r.step);
    r = answer(r, 'pick-word', true, addDays(D, 1));
    expect(r.due).toBe(addDays(D, 8));
  });
  it('reaches Retained only after a week-long gap, Mastered only after a month and 3 question kinds', () => {
    let d = D;
    let r = answer(newRecord(), 'pick-word', true, d); // step 1
    d = addDays(d, 1); r = answer(r, 'fill-gap', true, d); // step 2, due +7
    expect(r.state).toBe('verified');
    d = addDays(d, 7); r = answer(r, 'hear-word', true, d); // step 3, gap 7
    expect(r.state).toBe('retained');
    d = addDays(d, 30); r = answer(r, 'pick-word', true, d); // step 4
    expect(r.state).toBe('mastered');
  });
  it('a wrong answer brings the word back today and removes Retained', () => {
    let d = D;
    let r = answer(newRecord(), 'pick-word', true, d);
    d = addDays(d, 1); r = answer(r, 'fill-gap', true, d);
    d = addDays(d, 7); r = answer(r, 'hear-word', true, d);
    const w = answer(r, 'pick-word', false, addDays(d, 30));
    expect(w.state).toBe('verified');
    expect(w.due).toBe(addDays(d, 30));
    expect(isDue(w, addDays(d, 30))).toBe(true);
  });
});
