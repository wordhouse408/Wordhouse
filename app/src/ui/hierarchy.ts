import type { LucideIcon } from 'lucide-react';

/** Master Academy Hierarchy: Academy → Subject → Topic → Subtopic (then technique, lesson, exercise, assessment, application). */
export interface HTopic {
  title: string;
  icon?: LucideIcon;
  subs?: string[];
}
export interface HSubject {
  n: string;
  title: string;
  icon: LucideIcon;
  /** Skill areas already in the app (ids in academies.json) that teach this subject. */
  has: string[];
  topics: HTopic[];
  note?: string;
}
export interface HAcademy {
  id: string;
  n: string;
  title: string;
  icon: LucideIcon;
  color: string;
  tier: 'foundation' | 'combine' | 'perform';
  line: string;
  subjects: HSubject[];
  /** Subjects that live in another academy (one home each), shown as links. */
  links: { n: string; title: string; to: string; why: string }[];
}
