import { BookOpen, ClipboardCheck, Gamepad2, Lightbulb, PlayCircle, RefreshCw, Scale, Target } from 'lucide-react';
import { HIERARCHY } from './hierarchy.gen';
import type { HAcademy } from './hierarchy';

// The nine academies (Master Academy Hierarchy, Shaik 1 Dec). Data: content-src/hierarchy/academies.txt.
export const ACADEMIES9: HAcademy[] = HIERARCHY;

export const TIERS: { id: HAcademy['tier']; title: string; line: string }[] = [
  { id: 'foundation', title: 'Foundations', line: 'Six academies that grow side by side.' },
  { id: 'combine', title: 'Combine', line: 'Put the foundations to work with people.' },
  { id: 'perform', title: 'Perform', line: 'Bring every skill together on stage.' },
];

/** How every topic is learned. */
export const ACTIONS = [
  { label: 'Learn', icon: BookOpen },
  { label: 'Compare', icon: Scale },
  { label: 'Observe', icon: PlayCircle },
  { label: 'Remember', icon: Lightbulb },
  { label: 'Practice', icon: Gamepad2 },
  { label: 'Assess', icon: ClipboardCheck },
  { label: 'Apply', icon: Target },
  { label: 'Review', icon: RefreshCw },
];

/** The academy and subject that are home to a skill area already in the app. */
export function homeOf(skillId: string) {
  for (const a of HIERARCHY) for (const s of a.subjects) if (s.has.includes(skillId)) return { a, s };
  return undefined;
}
