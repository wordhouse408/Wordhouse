import { addDays } from './dates';
import { REVIEW_DAYS } from './rules';

// Review timing (B-33). The mastery engine asks the scheduler when a word is next due, so the intervals
// can be tuned, or replaced by an adaptive scheduler, without touching the mastery rules.
export interface Scheduler {
  /** Days to wait after reaching each review step. Step 0 means "again today". */
  readonly intervals: readonly number[];
  maxStep(): number;
  due(step: number, today: string): string;
}

export function intervalScheduler(intervals: readonly number[] = REVIEW_DAYS): Scheduler {
  if (!intervals.length || intervals[0] !== 0 || intervals.some((d, i) => i > 0 && d <= intervals[i - 1])) throw new Error('Review intervals must start at 0 and keep growing.');
  return {
    intervals,
    maxStep: () => intervals.length - 1,
    due: (step, today) => addDays(today, intervals[Math.max(0, Math.min(step, intervals.length - 1))]),
  };
}

export const defaultScheduler = intervalScheduler();
