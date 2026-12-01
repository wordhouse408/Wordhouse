// Content types. Content lives in app/content/*.json (written by scripts/import-content.cjs) and is never edited in code.

export type LevelId = 'starter' | 'basic' | 'intermediate' | 'advanced' | 'pro' | 'expert' | 'master';
export const LEVEL_IDS: LevelId[] = ['starter', 'basic', 'intermediate', 'advanced', 'pro', 'expert', 'master'];

export interface Level {
  id: LevelId;
  title: string;
  standard: string; // e.g. "Oxford B1, Cambridge B1"
  purpose: string; // selection criteria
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
  /** Written pronunciation: US and UK IPA, and an easy respelling such as FAM-uh-lee. */
  pron?: { us: string; uk: string; say: string };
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
  originDetail?: OriginDetail;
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
  'academies.json': { groups: AcademyGroup[]; academies: Academy[] };
  'mansion.json': Mansion;
  'courses.json': { courses: { id: string; title: string; lv: string; icon: string; desc: string }[]; outcomes: Record<string, string[]> };
  'speaking.json': { smalltalk: [string, string, string[], string][]; roleplays: Record<string, [string, string, string[], string][]>; lines: string[] };
  'games.json': { id: string; name: string; icon: string; color: string; desc: string }[];
  'lessons.json': LessonCourse[];
  'counts.json': ContentCounts;
  'placement.json': [LevelId, string, string[], string][]; // level, word, options, right answer (hand-written)
}

export interface AcademyGroup {
  id: string;
  title: string;
  tagline: string;
}

/** A skill academy (registry). link = where its full content lives; starter = its first lesson when it has no course yet. */
export interface Academy {
  id: string;
  title: string;
  icon: string;
  group: string;
  contrast: string;
  about: string;
  link: { type: 'vocab' } | { type: 'course'; id: string } | { type: 'game'; id: string } | { type: 'speak' } | null;
  starter: LessonTopic | null;
  more?: LessonTopic[]; // further lessons after the starter
}

export interface MansionItem {
  id: string;
  room: string;
  name: string;
  price: number;
  x: number;
  y: number;
  w: number;
  svg: { viewBox: string; body: string };
}
export interface Mansion {
  rooms: { id: string; name: string; unlock: number; wall: string; floor: string }[];
  items: MansionItem[];
  milestones: { id: string; label: string; reward: number }[];
  libraryStages: string[];
}

/** Detailed origin (R1): when the word came into English, its journey through languages, the story, related words and a memory tip. */
export interface OriginDetail {
  era: string;
  journey: string[];
  story: string;
  family: string[];
  tip: string;
}
