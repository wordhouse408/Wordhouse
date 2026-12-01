import type { LessonTopic, Word } from '../content/types';
import type { QuestionKind } from './mastery';
import { shuffle, type Question } from './session';

// Builds questions from content. Wrong options come from nearby words so questions stay fair.

export function rng(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const why = (w: Word) => `${w.word} (${w.pos}) means ${w.meaning}. Example: ${w.examples[0]}`;

function distractors(w: Word, pool: Word[], n: number, key: (x: Word) => string, rand: () => number): string[] {
  const mine = key(w).toLowerCase();
  const near = pool.filter((x) => x.sense !== w.sense && key(x) && key(x).toLowerCase() !== mine);
  const same = shuffle(near.filter((x) => x.district === w.district), rand);
  const lvl = shuffle(near.filter((x) => x.level === w.level && x.district !== w.district), rand);
  const rest = shuffle(near, rand);
  const out: string[] = [];
  for (const x of [...same, ...lvl, ...rest]) {
    const k = key(x);
    if (!out.includes(k)) out.push(k);
    if (out.length === n) break;
  }
  return out;
}

const hasGap = (w: Word) => /_{2,}/.test(w.cloze);

/** One question of the given kind for a word. Falls back to pick-word when a kind has no data. */
export function wordQuestion(w: Word, kind: QuestionKind, pool: Word[], seed: string): Question {
  const rand = rng(seed);
  if (kind === 'fill-gap' && hasGap(w)) {
    return { id: seed, kind, sense: w.sense, prompt: w.cloze.replace(/_{2,}/, '_____'), options: shuffle([w.word, ...distractors(w, pool, 3, (x) => x.word, rand)], rand), answer: w.word, why: why(w) };
  }
  if (kind === 'pick-meaning') {
    return { id: seed, kind, sense: w.sense, prompt: `What does "${w.word}" mean?`, options: shuffle([w.meaning, ...distractors(w, pool, 3, (x) => x.meaning, rand)], rand), answer: w.meaning, why: why(w) };
  }
  return { id: seed, kind: 'pick-word', sense: w.sense, prompt: `Which word means: ${w.meaning}?`, options: shuffle([w.word, ...distractors(w, pool, 3, (x) => x.word, rand)], rand), answer: w.word, why: why(w) };
}

/** A mixed set: recognition first, then recall and context, so each word is met in more than one way. */
export function wordSet(words: Word[], pool: Word[], seed: string, kinds: QuestionKind[]): Question[] {
  const qs: Question[] = [];
  kinds.forEach((k, ki) => words.forEach((w) => qs.push(wordQuestion(w, k, pool, `${seed}:${ki}:${w.sense}`))));
  return qs;
}

/** Lesson quiz questions, kept exactly as written: right answer, wrong options and the why. */
export function lessonQuestions(course: string, t: LessonTopic, seed: string): Question[] {
  const rand = rng(seed);
  return t.qs.map((q, i) => ({
    id: `${course}/${t.id}/${i}`,
    kind: 'lesson' as const,
    prompt: q.p || 'Which sentence is correct?',
    options: shuffle([q.a, ...q.w], rand),
    answer: q.a,
    why: q.y,
  }));
}
