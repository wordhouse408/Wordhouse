import type { District, NuanceSet, Word } from '../content/types';
import { scoreMission, type TestResult } from './assessment';
import { firstTries, startFlow, type Flow, type Step } from './flow';
import type { QuestionKind } from './mastery';
import { MISSION_SIZE } from './rules';
import { compareQuestion, rng, wordQuestion } from './questions';
import { shuffle, startSession, type Session } from './session';

// A mission: learn each word and use it at once (learn flow), then a short check (80% on new words and
// 80% overall, with a few earlier words mixed in), then the reward and the bricks for your house.

export interface MissionDef {
  id: string; // "<district>/<n>", n from 1
  district: string;
  n: number;
  senses: string[];
}

export function missionsFor(d: District, words: Word[], size: number = MISSION_SIZE.default): MissionDef[] {
  const s = Math.max(MISSION_SIZE.min, Math.min(MISSION_SIZE.max, size));
  const list = words.filter((w) => w.district === d.id);
  const out: MissionDef[] = [];
  for (let i = 0; i < list.length; i += s) {
    out.push({ id: `${d.id}/${out.length + 1}`, district: d.id, n: out.length + 1, senses: list.slice(i, i + s).map((w) => w.sense) });
  }
  // A tiny leftover (under 5 words) joins the mission before it; otherwise the last mission holds what is left.
  if (out.length > 1 && out[out.length - 1].senses.length < MISSION_SIZE.leftoverJoin) {
    const last = out.pop()!;
    out[out.length - 1].senses.push(...last.senses);
  }
  return out;
}

export interface MissionRun {
  id: string;
  mission: MissionDef;
  title: string;
  phase: 'learn' | 'check';
  flow: Flow;
  startedAt: string;
}

const HARDER: QuestionKind[] = ['fill-gap', 'best-word', 'pick-word'];

/**
 * Learn flow: meet a word, recognise it straight away, then use it in a harder way one word later
 * (in a sentence, against close words, or from its meaning). Spacing inside the session helps memory.
 */
export function learnSteps(words: Word[], pool: Word[], seed: string, nuance?: Map<string, NuanceSet>): Step[] {
  const steps: Step[] = [];
  const harder = (w: Word, i: number): Step => {
    let kind = HARDER[i % HARDER.length];
    if (kind === 'best-word' && !compareQuestion(w, nuance?.get(w.nuance), 'probe')) kind = 'fill-gap';
    return { type: 'ask', q: wordQuestion(w, kind, pool, `${seed}:h:${w.sense}`, nuance) };
  };
  words.forEach((w, i) => {
    steps.push({ type: 'teach', teach: { kind: 'word', sense: w.sense } });
    steps.push({ type: 'ask', q: wordQuestion(w, 'pick-meaning', pool, `${seed}:r:${w.sense}`, nuance) });
    if (i > 0) steps.push(harder(words[i - 1], i - 1));
  });
  if (words.length) steps.push(harder(words[words.length - 1], words.length - 1));
  return steps;
}

const CHECK_KINDS: QuestionKind[] = ['fill-gap', 'pick-word', 'best-word'];
/** How many earlier words join the check: half the new words, at most 5. */
export const reviewCount = (newWords: number) => Math.min(5, Math.ceil(newWords / 2));

/** Check: every new word once plus a few earlier words from the same district, mixed. */
export function checkSteps(words: Word[], earlier: Word[], pool: Word[], seed: string, nuance?: Map<string, NuanceSet>): Step[] {
  const rand = rng(`${seed}:check`);
  const old = shuffle(earlier.filter((w) => !words.includes(w)), rand).slice(0, reviewCount(words.length));
  return shuffle(
    [...words, ...old].map((w, i) => ({ type: 'ask' as const, q: wordQuestion(w, CHECK_KINDS[i % CHECK_KINDS.length], pool, `${seed}:c:${w.sense}`, nuance) })),
    rand,
  );
}

export function startMission(m: MissionDef, title: string, words: Word[], pool: Word[], now: string, earned: Flow['earnedAtStart'], nuance?: Map<string, NuanceSet>): MissionRun {
  const id = `run:${m.id}:${now}`;
  const flow = startFlow({ id: `${id}:learn`, title, ref: m.id, mode: 'learn', steps: learnSteps(words, pool, id, nuance) }, now, earned);
  return { id, mission: m, title, phase: 'learn', flow, startedAt: now };
}

export function toCheck(run: MissionRun, words: Word[], earlier: Word[], pool: Word[], now: string, earned: Flow['earnedAtStart'], nuance?: Map<string, NuanceSet>): MissionRun {
  const flow = startFlow({ id: `${run.id}:check`, title: `${run.title}: check`, ref: run.mission.id, mode: 'check', steps: checkSteps(words, earlier, pool, run.id, nuance) }, now, earned);
  return { ...run, phase: 'check', flow };
}

/** Score a finished check: new words and everything must each reach the mission pass mark. */
export function scoreCheck(f: Flow, newSenses: string[]): TestResult {
  const t = firstTries(f);
  const fresh = t.filter((x) => x.q.sense && newSenses.includes(x.q.sense));
  return scoreMission(fresh.filter((x) => x.ok).length, fresh.length, t.filter((x) => x.ok).length, t.length);
}

/** A district or level challenge: a sample of its words, scored with the matching pass mark. */
export function challenge(id: string, title: string, words: Word[], pool: Word[], count: number, now: string): Session {
  const rand = rng(`${id}:${now}`);
  const pick = shuffle(words, rand).slice(0, count);
  const qs = pick.map((w, i) => wordQuestion(w, i % 2 ? 'pick-word' : 'fill-gap', pool, `${id}:${now}:${w.sense}`));
  return startSession({ id: `${id}:${now}`, title, mode: 'test', ref: id, questions: qs }, now);
}

/** The same challenge as flow steps, for the full-screen player. */
export function challengeSteps(words: Word[], pool: Word[], count: number, seed: string): Step[] {
  const rand = rng(seed);
  return shuffle(words, rand)
    .slice(0, count)
    .map((w, i) => ({ type: 'ask' as const, q: wordQuestion(w, i % 2 ? 'pick-word' : 'fill-gap', pool, `${seed}:${w.sense}`) }));
}
