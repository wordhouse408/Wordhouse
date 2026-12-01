import { MASTERED_FROM_STEP, MASTERED_QUESTION_KINDS, RETAINED_FROM_STEP, REVIEW_DAYS } from './rules';
import { addDays, daysBetween } from './dates';

// Brick states, from no contact to proven, lasting use. Order matters: a higher index is a stronger state.
export const BRICK_STATES = ['unexplored', 'discovered', 'familiar', 'practiced', 'verified', 'retained', 'mastered'] as const;
export type BrickState = (typeof BRICK_STATES)[number];
export const BRICK_LABEL: Record<BrickState, string> = {
  unexplored: 'Unexplored',
  discovered: 'Discovered',
  familiar: 'Familiar',
  practiced: 'Practiced',
  verified: 'Verified',
  retained: 'Retained',
  mastered: 'Mastered',
};
const rank = (s: BrickState) => BRICK_STATES.indexOf(s);
const atLeast = (s: BrickState, min: BrickState): BrickState => (rank(s) >= rank(min) ? s : min);

// The six abilities tracked per word. Each question kind trains one.
export const ABILITIES = ['recognition', 'recall', 'context', 'listening', 'speaking', 'retention'] as const;
export type Ability = (typeof ABILITIES)[number];

/** Question kinds and the ability each one shows. Only recall, context and listening can verify a word. */
export const QUESTION_ABILITY = {
  'pick-meaning': 'recognition',
  'pick-word': 'recall',
  'spell-word': 'recall',
  'fill-gap': 'context',
  'best-fit': 'context',
  'hear-word': 'listening',
  'say-word': 'speaking',
} as const satisfies Record<string, Ability>;
export type QuestionKind = keyof typeof QUESTION_ABILITY;
const VERIFYING: Ability[] = ['recall', 'context', 'listening'];

export interface Tally {
  right: number;
  wrong: number;
}

export interface WordRecord {
  state: BrickState;
  step: number; // review step, index into REVIEW_DAYS
  due: string | null; // date the word should come back (YYYY-MM-DD)
  firstSeen: string | null;
  lastAnswered: string | null;
  abilities: Partial<Record<Ability, Tally>>;
  kindsRight: QuestionKind[]; // different question kinds answered right at least once
  mistakes: number;
  placementExempt: boolean; // opened by a placement or level test; no mastery credit
}

export function newRecord(): WordRecord {
  return { state: 'unexplored', step: 0, due: null, firstSeen: null, lastAnswered: null, abilities: {}, kindsRight: [], mistakes: 0, placementExempt: false };
}

/** The learner studied the word card. */
export function discover(r: WordRecord, today: string): WordRecord {
  return { ...r, state: atLeast(r.state, 'discovered'), firstSeen: r.firstSeen ?? today };
}

/** "I already know this": lets the learner move on, but never counts as proof. Familiar at most. */
export function markKnown(r: WordRecord, today: string): WordRecord {
  return { ...r, state: atLeast(r.state, 'familiar'), firstSeen: r.firstSeen ?? today, due: r.due ?? addDays(today, REVIEW_DAYS[1]) };
}

/** Placement or level test opened this word's level without testing the word itself. */
export function exempt(r: WordRecord): WordRecord {
  return { ...r, placementExempt: true };
}

/** Is the word due for review today? */
export const isDue = (r: WordRecord, today: string) => r.due !== null && r.due <= today && rank(r.state) >= rank('practiced');

/**
 * Record one answer. Speed is never an input.
 * - Any answer makes the word at least Practiced.
 * - A right recall, context or listening answer verifies it.
 * - A right answer on a review that was due moves the review step on; early answers do not (no cramming).
 * - A right answer after a gap of at least a week (step >= RETAINED_FROM_STEP) shows retention.
 * - Mastered needs a month-long gap kept and right answers in several kinds of question.
 * - A wrong answer sends the word back to daily review and takes away Retained or Mastered.
 */
export function answer(r: WordRecord, kind: QuestionKind, correct: boolean, today: string): WordRecord {
  const ability = QUESTION_ABILITY[kind];
  const tally = r.abilities[ability] ?? { right: 0, wrong: 0 };
  const abilities = { ...r.abilities, [ability]: correct ? { ...tally, right: tally.right + 1 } : { ...tally, wrong: tally.wrong + 1 } };
  const base: WordRecord = { ...r, abilities, firstSeen: r.firstSeen ?? today, lastAnswered: today, state: atLeast(r.state, 'practiced') };

  if (!correct) {
    const capped = rank(base.state) > rank('verified') ? 'verified' : base.state;
    return { ...base, state: capped, mistakes: r.mistakes + 1, step: Math.min(r.step, 1), due: today };
  }

  const kindsRight = r.kindsRight.includes(kind) ? r.kindsRight : [...r.kindsRight, kind];
  let state = base.state;
  if (VERIFYING.includes(ability)) state = atLeast(state, 'verified');

  // Review step: first right answer schedules tomorrow; later steps move only when the review was due.
  const wasDue = r.due !== null && r.due <= today;
  let step = r.step;
  if (r.lastAnswered === null || r.due === null) step = Math.max(step, 1);
  else if (wasDue && r.lastAnswered !== today) step = Math.min(step + 1, REVIEW_DAYS.length - 1);

  const gap = r.lastAnswered ? daysBetween(r.lastAnswered, today) : 0;
  const ret = base.abilities.retention ?? { right: 0, wrong: 0 };
  let abilitiesOut = abilities;
  if (rank(state) >= rank('verified') && wasDue && gap >= REVIEW_DAYS[2] && r.step >= RETAINED_FROM_STEP - 1) {
    state = atLeast(state, 'retained');
    abilitiesOut = { ...abilities, retention: { ...ret, right: ret.right + 1 } };
  }
  if (rank(state) >= rank('retained') && step >= MASTERED_FROM_STEP && kindsRight.length >= MASTERED_QUESTION_KINDS) state = 'mastered';

  return { ...base, abilities: abilitiesOut, kindsRight, state, step, due: addDays(today, REVIEW_DAYS[step]) };
}

/** Share of right answers for one ability, or null if never asked. */
export function abilityScore(r: WordRecord, a: Ability): number | null {
  const t = r.abilities[a];
  if (!t || t.right + t.wrong === 0) return null;
  return t.right / (t.right + t.wrong);
}

export const isProven = (s: BrickState) => rank(s) >= rank('verified');
export const stateRank = rank;
