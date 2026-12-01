// Content types. Content lives in app/content/*.json (written by scripts/import-content.cjs) and is never edited in code.

export type LevelId = 'starter' | 'basic' | 'intermediate' | 'advanced' | 'pro' | 'expert' | 'master';
export const LEVEL_IDS: LevelId[] = ['starter', 'basic', 'intermediate', 'advanced', 'pro', 'expert', 'master'];

export interface Level {
  id: LevelId;
  title: string;
  purpose: string;
  desc: string;
  openByDefault: boolean;
}

export interface District {
  id: string;
  level: LevelId;
  title: string;
  words: number;
}

export interface Word {
  id: string; // stable word id, e.g. "apprehensive"
  sense: string; // stable sense id, e.g. "apprehensive#1"; progress is kept per sense
  word: string;
  level: LevelId;
  district: string;
  pos: string;
  meaning: string;
  examples: string[];
  uk: string[];
  collocation: string;
  synonyms: { word: string; note: string }[];
  alternatives: unknown[];
  opposite: string;
  cloze: string;
  origin: string;
  from: string;
  parts: unknown;
  why: string;
  not: string;
  nuance: string; // id of a close-word table in nuance.json, or ""
  source: string;
  license: string;
  review: 'draft' | 'reviewed' | 'published' | 'retired'; // content lifecycle (B-36): only published reaches learners
}

export interface NuanceSet {
  id: string;
  idea: string;
  words: { word: string; strength: number; tone: string; when: string; example: string }[];
  picks: { situation: string; answer: string; why: string }[];
}

export interface LessonQuestion {
  p?: string; // prompt; default "Which sentence is correct?"
  a: string; // right answer
  w: string[]; // wrong answers
  y: string; // why
}

export interface LessonTopic {
  id: string;
  title: string;
  icon: string;
  level: string;
  intro: string;
  learn: [string, string, string[]][];
  qs: LessonQuestion[];
}

export interface LessonCourse {
  id: string;
  title: string;
  icon: string;
  desc: string;
  extra: unknown;
  units: { title: string; topics: string[] }[];
  topics: LessonTopic[];
}

export interface ContentCounts {
  words: number;
  senses: number;
  districts: number;
  nuance: number;
  courses: number;
  lessons: number;
  questions: number;
  smalltalk: number;
  roleplays: number;
  rooms: number;
  items: number;
  milestones: number;
  games: number;
  courses100: number;
  placement: number;
}

export interface ContentFiles {
  'levels.json': Level[];
  'districts.json': District[];
  'words.json': Word[];
  'nuance.json': NuanceSet[];
  'lessons.json': LessonCourse[];
  'counts.json': ContentCounts;
  'placement.json': [LevelId, string, string[], string][]; // level, word, options, right answer (hand-written)
}
