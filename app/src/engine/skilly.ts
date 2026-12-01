import type { NuanceSet, Word } from '../content/types';
import type { Profile } from '../store/profile';
import { isDue } from './mastery';

// Skilly: a rule-based helper. Every tip comes from the learner's own record and reviewed content,
// never from guesses, so it is predictable and honest. (An AI tutor would come later, with a server.)

export interface Tip {
  id: string;
  text: string;
  detail?: string;
  action?: { label: string; path: string[]; word?: string };
}

const pick = <T,>(a: T[], seed: number) => a[((seed % a.length) + a.length) % a.length];

export function skillyTips(p: Profile, words: Map<string, Word>, nuance: Map<string, NuanceSet>, day: string): Tip[] {
  const tips: Tip[] = [];
  const seed = Number(day.replace(/-/g, '')) || 0;
  const recs = Object.entries(p.words).filter(([s]) => words.has(s));

  // 1. A word you keep missing: give its memory shortcut and its closest neighbour.
  const hard = recs.filter(([, r]) => r.mistakes >= 2).sort((a, b) => b[1].mistakes - a[1].mistakes);
  for (const [s, r] of hard.slice(0, 2)) {
    const w = words.get(s)!;
    const set = nuance.get(w.nuance);
    const other = set?.words.find((x) => x.word.toLowerCase() !== w.word.toLowerCase());
    const me = set?.words.find((x) => x.word.toLowerCase() === w.word.toLowerCase());
    tips.push({
      id: `hard:${s}`,
      text: `“${w.word}” has tripped you up ${r.mistakes} times. Here's a shortcut.`,
      detail: [w.originDetail?.tip, me && other ? `${w.word}: ${me.when} ${other.word}: ${other.when}` : ''].filter(Boolean).join(' '),
      action: { label: 'Open the word card', path: ['home'], word: s },
    });
  }

  // 2. Reviews waiting.
  const due = recs.filter(([, r]) => isDue(r, day)).length;
  if (due > 0) tips.push({ id: 'due', text: `${due} word${due === 1 ? ' is' : 's are'} ready for review. A quick review now makes them stick for weeks.`, action: { label: 'Review now', path: ['home'] } });

  // 3. Streak.
  if (p.streak.last !== day) tips.push({ id: 'streak', text: p.streak.count > 0 ? `Keep your ${p.streak.count}-day streak alive: one right answer today is enough.` : 'Answer one question today to start a streak. Small and daily beats long and rare.' });

  // 4. A word story from something you learned.
  const learned = recs.filter(([s]) => words.get(s)?.originDetail);
  if (learned.length) {
    const w = words.get(pick(learned, seed)[0])!;
    tips.push({ id: `story:${w.sense}`, text: `Word story: ${w.word}.`, detail: w.originDetail!.story.split(/(?<=\.)\s/).slice(0, 2).join(' '), action: { label: 'See the full story', path: ['home'], word: w.sense } });
  }

  // 5. Things worth trying, one a day.
  const ideas: Tip[] = [
    { id: 'idea:speak', text: 'Try the Speaking studio: choose what to say, then say it out loud.', action: { label: 'Open Speaking studio', path: ['speak'] } },
    { id: 'idea:course', text: 'Want a plan? A 100-day course gives you one small step each day.', action: { label: 'See the courses', path: ['courses'] } },
    { id: 'idea:fits', text: 'Close words are where people sound unsure. Play Which fits? to practise choosing.', action: { label: 'Play Which fits?', path: ['games', 'which-fits'] } },
    { id: 'idea:daily', text: "Today's mystery word is waiting in the Daily Clue Ladder.", action: { label: 'Play', path: ['games', 'daily'] } },
    { id: 'idea:grammar', text: 'Mixing up tenses? The grammar lessons explain each one with why, and why not the other.', action: { label: 'Open Grammar', path: ['learn', 'lessons', 'grammar'] } },
  ];
  tips.push(pick(ideas, seed));
  return tips;
}
