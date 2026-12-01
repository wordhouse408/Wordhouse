import { readFileSync } from 'fs';
import { resolve } from 'path';

// Content checks: the import kept everything the current app has, and every record is complete.
const C = (f: string) => JSON.parse(readFileSync(resolve(__dirname, '../content', f), 'utf8'));
const words = C('words.json'), counts = C('counts.json'), lessons = C('lessons.json'), nuance = C('nuance.json'), levels = C('levels.json');

describe('content', () => {
  it('keeps all 1,811 words and their counts', () => {
    expect(words.length).toBe(1811);
    expect(counts.words).toBe(1811);
  });
  it('has stable, unique word and sense ids', () => {
    const senses = new Set(words.map((w: { sense: string }) => w.sense));
    expect(senses.size).toBe(words.length);
    for (const w of words) expect(w.sense.startsWith(w.id + '#')).toBe(true);
  });
  it('every word has a meaning, an example and a known level', () => {
    const ids = levels.map((l: { id: string }) => l.id);
    for (const w of words) {
      expect(w.meaning, w.word).toBeTruthy();
      expect(w.examples.length, w.word).toBeGreaterThan(0);
      expect(ids).toContain(w.level);
    }
  });
  it('has seven levels with Starter and Basic open', () => {
    expect(levels.map((l: { id: string }) => l.id)).toEqual(['starter', 'basic', 'intermediate', 'advanced', 'pro', 'expert', 'master']);
    expect(levels.filter((l: { openByDefault: boolean }) => l.openByDefault).map((l: { id: string }) => l.id)).toEqual(['starter', 'basic']);
  });
  it('every word that names a close-word table can find it', () => {
    const ids = new Set(nuance.map((n: { id: string }) => n.id));
    const missing = words.filter((w: { nuance: string }) => w.nuance && !ids.has(w.nuance));
    expect(missing.map((w: { word: string }) => w.word)).toEqual([]);
  });
  it('keeps all 9 lesson courses, 88 lessons and their questions; each question has a right answer, wrong options and a why', () => {
    expect(lessons.length).toBe(9);
    expect(lessons.reduce((a: number, c: { topics: unknown[] }) => a + c.topics.length, 0)).toBe(88);
    for (const c of lessons) for (const t of c.topics) for (const q of t.qs) {
      expect(q.a).toBeTruthy();
      expect(q.w.length).toBeGreaterThan(0);
      expect(q.y, `${c.id}/${t.id}`).toBeTruthy();
    }
  });
  it('every unit points to lessons that exist', () => {
    for (const c of lessons) {
      const ids = new Set(c.topics.map((t: { id: string }) => t.id));
      for (const u of c.units) for (const id of u.topics) expect(ids.has(id), `${c.id}/${id}`).toBe(true);
    }
  });
});
