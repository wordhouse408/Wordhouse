// The one rule book. Every screen and engine reads its numbers from here, so a rule changes in one place only.

/** Pass marks (share of questions right). Practice has no minimum. */
export const THRESHOLDS = {
  practice: 0,
  mission: 0.8, // unlock the next mission
  district: 0.8, // district challenge
  level: 0.75, // fast-track: skip to the next level
} as const;
export type TestKind = keyof typeof THRESHOLDS | 'placement';

/** Levels open from the start. Others open when the level before is finished or its level challenge is passed. */
export const OPEN_BY_DEFAULT = ['starter', 'basic'] as const;

/** Days until a word comes back, by review step. Step 0 = learned today, then yesterday's words, ~1 week, 1, 3, 6, 12 months. */
export const REVIEW_DAYS = [0, 1, 7, 30, 90, 180, 365] as const;

/** A correct answer at or after this step proves the word was kept over a delay of at least a week. */
export const RETAINED_FROM_STEP = 3;
/** Mastered: kept over at least a month-long gap and answered right in this many different kinds of question. */
export const MASTERED_FROM_STEP = 4;
export const MASTERED_QUESTION_KINDS = 3;

/** Default and allowed mission sizes (words). */
// Every mission has 20 words (Shaik, 1 Dec). Only a level's last mission can be shorter, with the words left over.
export const MISSION_SIZE = { default: 20, min: 20, max: 20, leftoverJoin: 5 } as const;

/** Rewards. Each is paid once per event id (see rewards.ts). */
export const REWARDS = {
  rightAnswer: { coins: 10, xp: 10 },
  wordVerified: { bricks: 1 },
  missionPassed: { coins: 20, xp: 20 },
  lessonPassed: { coins: 20, xp: 20 },
  levelSkipped: { xp: 50 },
} as const;

export const XP_PER_LEVEL = 100;
