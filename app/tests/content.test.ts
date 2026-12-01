import { readFileSync } from 'fs';
import { resolve } from 'path';

// Content checks: the import kept everything the current app has, and every record is complete.
const C = (f: string) => JSON.parse(readFileSync(resolve(__dirname, '../content', f), 'utf8'));
const words = C('words.json'), counts = C('counts.json'), lessons = C('lessons.json'), nuance = C('nuance.json'), levels = C('levels.json');

describe('content', () => {
  it('keeps all 1,811 imported words, plus 100 new Expert words and 60 Master curriculum items', () => {
    expect(words.filter((w: { source: string }) => !w.source.includes('A1 list')).length).toBe(1971);
    expect(counts.words).toBe(words.length);
    expect(words.filter((w: { level: string }) => w.level === 'master').length).toBe(60);
    expect(words.filter((w: { source: string }) => w.source === 'SkillMansion hand-written (R2)').length).toBe(100);
    expect(words.filter((w: { level: string }) => w.level === 'expert').length).toBeGreaterThan(250); // C2: old Master words + new ones (some moved lower by the CEFR lists)
  });
  it('every Expert word has a gap sentence, synonyms with notes, a contrast note and a detailed origin', () => {
    for (const w of words.filter((x: { source: string }) => /SkillMansion (hand-written|Master)/.test(x.source))) {
      expect(w.cloze, w.word).toMatch(/_{3}/);
      expect(w.synonyms.length, w.word).toBeGreaterThan(0);
      expect(w.not, w.word).toBeTruthy();
      expect(w.originDetail?.story, w.word).toBeTruthy();
    }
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

describe('content validation (B-55)', () => {
  const placement = C('placement.json');
  it('every word has a lifecycle status and provenance', () => {
    for (const w of words) {
      expect(['draft', 'reviewed', 'published', 'retired']).toContain(w.review);
      expect(w.source, w.word).toBeTruthy();
      expect(w.license, w.word).toBeTruthy();
    }
  });
  it('lesson questions never list the right answer as a wrong option, and options are unique', () => {
    for (const c of lessons) for (const t of c.topics) for (const q of t.qs) {
      expect(q.w.includes(q.a), `${c.id}/${t.id}: ${q.q}`).toBe(false);
      expect(new Set(q.w).size, `${c.id}/${t.id}: ${q.q}`).toBe(q.w.length);
    }
  });
  it('placement items have unique options that include the answer, at a known level', () => {
    const ids = levels.map((l: { id: string }) => l.id);
    for (const [lv, word, opts, ans] of placement) {
      expect(ids).toContain(lv);
      expect(opts, word).toContain(ans);
      expect(new Set(opts).size, word).toBe(opts.length);
    }
  });
  it('every close-word entry has a when and an example; single-word tables do not grow', () => {
    for (const n of nuance) for (const x of n.words) expect(x.when && x.example, `${n.id}/${x.word}`).toBeTruthy();
    // 36 tables carried over from the current app hold one word only, so there is nothing to compare yet.
    // They are logged in the Tracker for the R1 comparison work. New ones are refused.
    const single = nuance.filter((n: { words: unknown[] }) => n.words.length < 2);
    expect(single.length).toBeLessThanOrEqual(36);
  });
});
