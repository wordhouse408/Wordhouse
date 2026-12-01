import type { District, LessonCourse, LevelId, Word } from '../content/types';
import { missionsFor } from './mission';

// 100-day courses: a day-by-day plan built from the real missions and lessons of a level.
// Content is spread evenly over the 100 days. Every 7th day is a review and speaking day.
// When a level has fewer missions and lessons than days, the spare days are labelled practice days
// (review plus a game) instead of silently repeating lessons.

export const COURSE_DAYS = 100;

export interface DayItem {
  kind: 'mission' | 'lesson' | 'review' | 'speak' | 'game';
  ref: string; // mission id or "course/topic"; empty for review, speak and game
  label: string;
  path: string[];
}
export interface CourseDay {
  n: number; // 1..100
  type: 'learn' | 'review' | 'practice';
  items: DayItem[];
}

/** Which words and lessons belong to each course (by its level). */
export const COURSE_SCOPE: Record<string, { words: LevelId[]; lessonLevels: string[] }> = {
  basics: { words: ['starter', 'basic'], lessonLevels: ['Beginner', 'Basic', 'Sounds', 'Dropped sounds'] },
  everyday: { words: ['intermediate'], lessonLevels: ['Intermediate', 'T sounds', 'Joining'] },
  confident: { words: ['advanced'], lessonLevels: ['Advanced', 'Stress & melody', 'Melody'] },
  pro: { words: ['pro', 'expert'], lessonLevels: ['Real talk'] },
  master: { words: ['master'], lessonLevels: [] },
};

const SPEAK_ROTATION: [string, string[]][] = [
  ['Small talk', ['speak', 'smalltalk']],
  ['Role-play: At a café', ['speak', 'roleplay', 'At a café']],
  ['Role-play: Phone call', ['speak', 'roleplay', 'Phone call']],
  ['Say it like a native', ['speak', 'lines']],
  ['Role-play: At the airport', ['speak', 'roleplay', 'At the airport']],
  ['Role-play: Job interview', ['speak', 'roleplay', 'Job interview']],
];
const GAMES: [string, string][] = [
  ['Which fits?', 'which-fits'],
  ['Letter Tiles', 'tiles'],
  ['Sentence Builder', 'builder'],
  ['Mini Crossword', 'cross'],
  ['Listen & Tap', 'listen'],
  ['Synonym Race', 'race'],
];

/** Spread n items over k slots as evenly as possible (slot i gets items[floor(i*n/k) .. floor((i+1)*n/k))). */
export function spread<T>(items: T[], k: number): T[][] {
  return Array.from({ length: k }, (_, i) => items.slice(Math.floor((i * items.length) / k), Math.floor(((i + 1) * items.length) / k)));
}

export function buildPlan(courseId: string, words: Word[], districts: District[], lessons: LessonCourse[], missionSize = 10): CourseDay[] {
  const scope = COURSE_SCOPE[courseId];
  if (!scope) return [];
  const missions: DayItem[] = districts
    .filter((d) => scope.words.includes(d.level))
    .flatMap((d) =>
      missionsFor(d, words, missionSize).map((m) => ({
        kind: 'mission' as const,
        ref: m.id,
        label: `${d.title}: mission ${m.n} (${m.senses.length} words)`,
        path: ['learn', 'vocab', d.level, d.id, 'm', String(m.n)],
      })),
    );
  const lessonItems: DayItem[] = lessons.flatMap((c) =>
    c.topics
      .filter((t) => scope.lessonLevels.includes(t.level))
      .map((t) => ({ kind: 'lesson' as const, ref: `${c.id}/${t.id}`, label: `${c.title}: ${t.title}`, path: ['learn', 'lessons', c.id, t.id] })),
  );
  const learnDays = Array.from({ length: COURSE_DAYS }, (_, i) => i + 1).filter((n) => n % 7 !== 0);
  const m = spread(missions, learnDays.length);
  const l = spread(lessonItems, learnDays.length);
  const days: CourseDay[] = [];
  let li = 0, rev = 0;
  for (let n = 1; n <= COURSE_DAYS; n++) {
    if (n % 7 === 0) {
      const [label, path] = SPEAK_ROTATION[rev++ % SPEAK_ROTATION.length];
      days.push({ n, type: 'review', items: [{ kind: 'review', ref: '', label: 'Review the words that are due', path: ['review'] }, { kind: 'speak', ref: '', label, path }] });
      continue;
    }
    const items = [...m[li], ...l[li]];
    li++;
    if (items.length) days.push({ n, type: 'learn', items });
    else {
      const [label, id] = GAMES[n % GAMES.length];
      days.push({ n, type: 'practice', items: [{ kind: 'review', ref: '', label: 'Review the words that are due', path: ['review'] }, { kind: 'game', ref: '', label: `Play ${label}`, path: ['games', id] }] });
    }
  }
  return days;
}

/** A learn day is done when its missions and lessons are passed; review and practice days are marked by the learner. */
export function dayDone(d: CourseDay, passed: (it: DayItem) => boolean, marked: number[]): boolean {
  if (d.type !== 'learn') return marked.includes(d.n);
  return d.items.every(passed);
}

export function planCounts(days: CourseDay[]) {
  return {
    missions: days.reduce((a, d) => a + d.items.filter((i) => i.kind === 'mission').length, 0),
    lessons: days.reduce((a, d) => a + d.items.filter((i) => i.kind === 'lesson').length, 0),
    reviewDays: days.filter((d) => d.type === 'review').length,
    practiceDays: days.filter((d) => d.type === 'practice').length,
  };
}
