import { shuffle, type Question } from './session';
import { rng } from './questions';

// A flow is one full-screen learning session: teach something, ask about it straight away, mix in what came
// before, and bring mistakes back until they are right (learn mode). Check mode asks each question once.
// Rules kept from the approved requirements: right → "Correct" and move on; wrong → the right answer and why.
// Only first attempts count for scores and mastery; a repeat after seeing the answer is practice only.

export type Teach =
  | { kind: 'word'; sense: string }
  | { kind: 'page'; title: string; text: string; examples: string[] };

export type Step = { type: 'teach'; teach: Teach } | { type: 'ask'; q: Question; of?: number }; // of = index of the first try

export interface Flow {
  id: string;
  title: string;
  ref: string; // what this flow is for, e.g. a mission id, "review", "lesson:grammar/x"
  mode: 'learn' | 'check';
  steps: Step[];
  index: number;
  picked: Record<number, string>; // answer chosen at each step
  first: Record<number, boolean>; // first-try result, by the step index of the original question
  retries: Record<number, number>;
  combo: number;
  bestCombo: number;
  startedAt: string;
  earnedAtStart: { coins: number; bricks: number; xp: number };
}

export const MAX_REPEATS = 2;

export function startFlow(f: Pick<Flow, 'id' | 'title' | 'ref' | 'mode' | 'steps'>, now: string, earned: Flow['earnedAtStart']): Flow {
  return { ...f, index: 0, picked: {}, first: {}, retries: {}, combo: 0, bestCombo: 0, startedAt: now, earnedAtStart: { ...earned } };
}

export const current = (f: Flow): Step | undefined => f.steps[f.index];
export const isDone = (f: Flow) => f.index >= f.steps.length;
export const answered = (f: Flow) => f.picked[f.index] !== undefined;
export const progress = (f: Flow) => (f.steps.length ? Math.min(1, f.index / f.steps.length) : 1);

/** Answer the current question. Returns the new flow, whether it was right, and whether it was a first try. */
export function answer(f: Flow, choice: string): { flow: Flow; ok: boolean; firstTry: boolean } {
  const s = f.steps[f.index];
  if (!s || s.type !== 'ask' || f.picked[f.index] !== undefined) return { flow: f, ok: false, firstTry: false };
  const ok = choice.trim().toLowerCase() === s.q.answer.trim().toLowerCase();
  const orig = s.of ?? f.index;
  const firstTry = f.first[orig] === undefined;
  const combo = ok ? f.combo + 1 : 0;
  const next: Flow = {
    ...f,
    picked: { ...f.picked, [f.index]: choice },
    first: firstTry ? { ...f.first, [orig]: ok } : f.first,
    combo,
    bestCombo: Math.max(f.bestCombo, combo),
  };
  // Learn mode: a missed question comes back at the end with its options shuffled, until it is right.
  const tries = f.retries[orig] ?? 0;
  if (!ok && f.mode === 'learn' && tries < MAX_REPEATS) {
    const rand = rng(`${f.id}:${orig}:${tries}`);
    next.steps = [...f.steps, { type: 'ask', q: { ...s.q, id: `${s.q.id}:again${tries + 1}`, options: shuffle(s.q.options, rand) }, of: orig }];
    next.retries = { ...f.retries, [orig]: tries + 1 };
  }
  return { flow: next, ok, firstTry };
}

export const advance = (f: Flow): Flow => ({ ...f, index: f.index + 1 });

/** First-try score over the original questions. */
export function score(f: Flow): { right: number; total: number } {
  const ids = Object.keys(f.first);
  return { right: ids.filter((k) => f.first[Number(k)]).length, total: f.steps.filter((s) => s.type === 'ask' && s.of === undefined).length };
}

/** First-try results with the question, for split scoring (new words vs earlier words). */
export function firstTries(f: Flow): { q: Question; ok: boolean }[] {
  return f.steps.flatMap((s, i) => (s.type === 'ask' && s.of === undefined && f.first[i] !== undefined ? [{ q: s.q, ok: f.first[i] }] : []));
}
