import { scoreTest, openLevels, recommendLevel, passMark } from '../src/engine/assessment';
import { pay, spend, emptyWallet } from '../src/engine/rewards';
import { startSession, choose, submit, showFeedback, rightCount } from '../src/engine/session';

describe('assessment', () => {
  it('uses 80% for missions and districts, 75% for level fast-track', () => {
    expect(scoreTest('mission', 8, 10).passed).toBe(true);
    expect(scoreTest('mission', 7, 10).passed).toBe(false);
    expect(scoreTest('district', 16, 20).passed).toBe(true);
    expect(scoreTest('level', 15, 20).passed).toBe(true);
    expect(scoreTest('level', 14, 20).passed).toBe(false);
    expect(scoreTest('practice', 0, 10).passed).toBe(true);
    expect(passMark('mission')).toBe('80%');
  });
  it('opens Starter and Basic by default and the next level after a pass', () => {
    expect(openLevels({ finished: [], challengePassed: [] })).toEqual(['starter', 'basic']);
    expect(openLevels({ finished: ['basic'], challengePassed: [] })).toContain('intermediate');
    expect(openLevels({ finished: [], challengePassed: ['intermediate'] })).toEqual(['starter', 'basic', 'intermediate', 'advanced']);
  });
  it('an empty level does not block the next one', () => {
    expect(openLevels({ finished: ['basic', 'intermediate', 'advanced', 'pro'], challengePassed: [] }, ['expert'])).toContain('master');
    expect(openLevels({ finished: ['basic'], challengePassed: [] }, ['expert'])).not.toContain('master');
  });
  it('recommends the first level below the fast-track mark', () => {
    expect(recommendLevel({ starter: { right: 4, total: 4 }, basic: { right: 3, total: 4 }, intermediate: { right: 1, total: 4 } })).toBe('intermediate');
    const all = { right: 4, total: 4 };
    expect(recommendLevel({ starter: all, basic: all, intermediate: all, advanced: all, pro: { right: 2, total: 4 }, master: all })).toBe('pro');
    expect(recommendLevel({ starter: all, basic: all, intermediate: all, advanced: all, pro: all, master: { right: 1, total: 4 } })).toBe('master');
  });
});

describe('wallet', () => {
  it('pays each event once', () => {
    let w = emptyWallet();
    w = pay(w, 'a', { coins: 10 }).wallet;
    const again = pay(w, 'a', { coins: 10 });
    expect(again.paid).toBe(false);
    expect(again.wallet.coins).toBe(10);
  });
  it('spending keeps lifetime totals', () => {
    let w = pay(emptyWallet(), 'a', { bricks: 3 }).wallet;
    w = spend(w, { bricks: 2 })!;
    expect(w.bricks).toBe(1);
    expect(w.earned.bricks).toBe(3);
    expect(spend(w, { bricks: 5 })).toBeNull();
  });
});

describe('sessions', () => {
  const q = (id: string) => ({ id, kind: 'lesson' as const, prompt: '?', options: ['a', 'b'], answer: 'a', why: 'because' });
  it('practice explains at once, tests only after submitting', () => {
    let p = startSession({ id: 'p', title: '', mode: 'practice', ref: '', questions: [q('1')] }, 't');
    p = choose(p, 'b', 't');
    expect(showFeedback(p, 0)).toBe(true);
    let t = startSession({ id: 't', title: '', mode: 'test', ref: '', questions: [q('1'), q('2')] }, 't');
    t = choose(t, 'a', 't');
    expect(showFeedback(t, 0)).toBe(false);
    expect(submit(t, 't').submitted).toBe(false); // not all answered
    t = choose({ ...t, index: 1 }, 'b', 't');
    t = submit(t, 't');
    expect(showFeedback(t, 0)).toBe(true);
    expect(rightCount(t)).toBe(1);
  });
  it('practice answers cannot be changed after answering', () => {
    let p = startSession({ id: 'p', title: '', mode: 'practice', ref: '', questions: [q('1')] }, 't');
    p = choose(choose(p, 'b', 't'), 'a', 't');
    expect(p.answers[0]).toBe('b');
  });
});
