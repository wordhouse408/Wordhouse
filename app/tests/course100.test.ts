import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildPlan, COURSE_DAYS, dayDone, planCounts, spread } from '../src/engine/course100';

const load = (f: string) => JSON.parse(readFileSync(new URL(`../content/${f}`, import.meta.url), 'utf8'));
const words = load('words.json').filter((w: { review: string }) => w.review === 'published');
const districts = load('districts.json');
const lessons = load('lessons.json');
const courses = load('courses.json').courses as { id: string }[];

describe('100-day courses', () => {
  it('spread keeps every item once, in order', () => {
    const s = spread([1, 2, 3, 4, 5], 3);
    expect(s.flat()).toEqual([1, 2, 3, 4, 5]);
    expect(s.length).toBe(3);
  });
  for (const c of courses) {
    it(`${c.id}: 100 days, every 7th a review day, each mission once`, () => {
      const days = buildPlan(c.id, words, districts, lessons);
      expect(days.length).toBe(COURSE_DAYS);
      expect(days.filter((d) => d.n % 7 === 0).every((d) => d.type === 'review')).toBe(true);
      const refs = days.flatMap((d) => d.items.filter((i) => i.kind === 'mission').map((i) => i.ref));
      expect(new Set(refs).size).toBe(refs.length);
      expect(planCounts(days).missions).toBeGreaterThan(0);
    });
  }
  it('a learn day is done only when its missions and lessons are passed', () => {
    const d = buildPlan('basics', words, districts, lessons).find((x) => x.type === 'learn')!;
    expect(dayDone(d, () => false, [d.n])).toBe(false);
    expect(dayDone(d, () => true, [])).toBe(true);
  });
});
