import { readFileSync } from 'fs';
import { resolve } from 'path';
import { advance, answer, score, startFlow, type Step } from '../src/engine/flow';
import { scoreMission } from '../src/engine/assessment';
import { compareQuestion } from '../src/engine/questions';
import { learnSteps } from '../src/engine/mission';

const C = (f: string) => JSON.parse(readFileSync(resolve(__dirname, '../content', f), 'utf8'));
const q = (id: string, a = 'a'): Step => ({ type: 'ask', q: { id, kind: 'pick-word', prompt: id, options: ['a', 'b', 'c'], answer: a, why: 'because' } });
const zero = { coins: 0, bricks: 0, xp: 0 };

describe('flow player rules', () => {
  it('learn mode brings a missed question back, but only the first try counts', () => {
    let f = startFlow({ id: 'f', title: 't', ref: 'r', mode: 'learn', steps: [q('1'), q('2')] }, 'now', zero);
    let r = answer(f, 'b');
    expect(r.ok).toBe(false);
    expect(r.flow.steps.length).toBe(3);
    f = advance(r.flow);
    f = advance(answer(f, 'a').flow);
    r = answer(f, 'a'); // the repeat, now right
    expect(r.ok).toBe(true);
    expect(r.firstTry).toBe(false);
    expect(score(r.flow)).toEqual({ right: 1, total: 2 });
  });
  it('check mode never repeats and answers cannot be changed', () => {
    const f = startFlow({ id: 'f', title: 't', ref: 'r', mode: 'check', steps: [q('1')] }, 'now', zero);
    const r = answer(f, 'b');
    expect(r.flow.steps.length).toBe(1);
    expect(answer(r.flow, 'a').flow).toBe(r.flow);
  });
  it('a missed question repeats at most twice', () => {
    let f = startFlow({ id: 'f', title: 't', ref: 'r', mode: 'learn', steps: [q('1')] }, 'now', zero);
    for (let i = 0; i < 4 && f.index < f.steps.length; i++) f = advance(answer(f, 'b').flow);
    expect(f.steps.length).toBe(3);
  });
});

describe('cumulative missions (dual pass)', () => {
  it('needs 80% on new words AND 80% overall', () => {
    expect(scoreMission(8, 10, 12, 15).passed).toBe(true);
    expect(scoreMission(7, 10, 12, 15).passed).toBe(false); // new words 70%
    expect(scoreMission(10, 10, 11, 15).passed).toBe(false); // overall 73%
  });
});

describe('compare questions', () => {
  const words = C('words.json'), nuance = C('nuance.json');
  const sets = new Map(nuance.map((n: { id: string }) => [n.id, n]));
  it('only offer words from the same close-word table, with the word itself as the answer', () => {
    let made = 0;
    for (const w of words.slice(0, 400)) {
      const cq = compareQuestion(w, sets.get(w.nuance) as never, w.sense);
      if (!cq) continue;
      made++;
      const table = (sets.get(w.nuance) as { words: { word: string }[] }).words.map((x) => x.word);
      expect(cq.answer).toBe(w.word);
      for (const o of cq.options) expect(table).toContain(o);
      expect(new Set(cq.options).size).toBe(cq.options.length);
    }
    expect(made).toBeGreaterThan(100);
  });
  it('a learn flow teaches each word before asking about it', () => {
    const ws = words.slice(0, 5);
    const steps = learnSteps(ws, words, 'seed', sets as never);
    const taught = new Set<string>();
    for (const s of steps) {
      if (s.type === 'teach' && s.teach.kind === 'word') taught.add(s.teach.sense);
      if (s.type === 'ask') expect(taught.has(s.q.sense!)).toBe(true);
    }
    expect(steps.filter((s) => s.type === 'ask').length).toBe(10);
  });
});

describe('skill academies', () => {
  const a = C('academies.json');
  it('lists 34 academies, each with a course, a game or a starter lesson', () => {
    expect(a.academies.length).toBe(34);
    for (const x of a.academies) {
      expect(x.link || x.starter, x.id).toBeTruthy();
      expect(a.groups.map((g: { id: string }) => g.id)).toContain(x.group);
    }
  });
  it('starter lessons have pages and fair questions', () => {
    for (const x of a.academies.filter((y: { starter: unknown }) => y.starter)) {
      expect(x.starter.learn.length).toBeGreaterThan(0);
      for (const qq of x.starter.qs) {
        expect(qq.w.includes(qq.a), `${x.id}: ${qq.p}`).toBe(false);
        expect(qq.y).toBeTruthy();
      }
    }
  });
});
