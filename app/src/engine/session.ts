import type { QuestionKind } from './mastery';

// A session is any lesson, mission, review or test in progress. It lives in the learner store,
// so leaving the screen, opening a word card or reloading the page never loses it.

export interface Question {
  id: string;
  kind: QuestionKind | 'lesson';
  prompt: string;
  options: string[];
  answer: string;
  why: string; // shown after a wrong answer (practice) or after submitting (tests)
  sense?: string; // word sense this question checks
}

export type SessionMode = 'practice' | 'test';

export interface Session {
  id: string;
  title: string;
  mode: SessionMode; // practice explains at once; tests explain after submitting
  ref: string; // what it belongs to, e.g. "lesson:grammar/present"
  questions: Question[];
  index: number;
  answers: (string | null)[];
  submitted: boolean;
  startedAt: string;
  updatedAt: string;
}

export function startSession(p: Omit<Session, 'index' | 'answers' | 'submitted' | 'startedAt' | 'updatedAt'>, now: string): Session {
  return { ...p, index: 0, answers: p.questions.map(() => null), submitted: false, startedAt: now, updatedAt: now };
}

/** Choose an answer for the current question. In practice an answered question is locked. */
export function choose(s: Session, option: string, now: string): Session {
  if (s.submitted) return s;
  if (s.mode === 'practice' && s.answers[s.index] !== null) return s;
  const answers = s.answers.slice();
  answers[s.index] = option;
  return { ...s, answers, updatedAt: now };
}

export function goTo(s: Session, index: number, now: string): Session {
  const i = Math.max(0, Math.min(s.questions.length - 1, index));
  return { ...s, index: i, updatedAt: now };
}

export const isRight = (s: Session, i: number) => s.answers[i] !== null && s.answers[i] === s.questions[i].answer;
export const rightCount = (s: Session) => s.questions.reduce((n, _q, i) => n + (isRight(s, i) ? 1 : 0), 0);
export const allAnswered = (s: Session) => s.answers.every((a) => a !== null);

/** Tests are scored only once, after every question is answered. */
export function submit(s: Session, now: string): Session {
  if (s.submitted || !allAnswered(s)) return s;
  return { ...s, submitted: true, updatedAt: now };
}

/** Should the explanation show now? Practice: right after answering. Test: only after submitting. */
export const showFeedback = (s: Session, i: number) => s.answers[i] !== null && (s.mode === 'practice' || s.submitted);

export function shuffle<T>(a: T[], rand: () => number = Math.random): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
