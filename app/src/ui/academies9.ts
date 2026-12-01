import { BookOpen, Crown, Headphones, Lightbulb, MessagesSquare, Mic, PersonStanding, Presentation, SpellCheck, type LucideIcon } from 'lucide-react';

/**
 * Master Academy Hierarchy (Shaik, 1 Dec): nine academies. The first six are foundations that grow in parallel;
 * Connection and Influence combine them; Showmanship brings everything together in performance.
 * `subjects` is the planned number of subjects; `has` lists the skill areas already in the app (ids in academies.json).
 */
export interface Academy9 {
  id: string;
  n: string;
  title: string;
  icon: LucideIcon;
  color: string;
  line: string;
  subjects: number;
  tier: 'foundation' | 'combine' | 'perform';
  has: string[];
}

export const ACADEMIES9: Academy9[] = [
  { id: 'vocabulary', n: '01', title: 'Vocabulary', icon: BookOpen, color: '#568AC4', line: 'Know, recall and use precise words.', subjects: 7, tier: 'foundation', has: ['vocab', 'compare', 'collocations', 'phrasal', 'idioms', 'spelling', 'better'] },
  { id: 'grammar', n: '02', title: 'Grammar', icon: SpellCheck, color: '#659D91', line: 'Construct accurate, natural language.', subjects: 7, tier: 'foundation', has: ['grammar', 'sentences', 'mistakes', 'writing'] },
  { id: 'comprehension', n: '03', title: 'Comprehension', icon: Headphones, color: '#628FAE', line: 'Understand information, meaning and intentions.', subjects: 6, tier: 'foundation', has: ['reading', 'listening'] },
  { id: 'clarity', n: '04', title: 'Clarity', icon: Lightbulb, color: '#A383C8', line: 'Generate, organize and express intelligent ideas.', subjects: 10, tier: 'foundation', has: ['thinking', 'critical'] },
  { id: 'voice', n: '05', title: 'Voice', icon: Mic, color: '#B27DB5', line: 'Develop clear, expressive and engaging speech.', subjects: 10, tier: 'foundation', has: ['pron', 'accent-us', 'accent-uk', 'voice'] },
  { id: 'body', n: '06', title: 'Body', icon: PersonStanding, color: '#C18F68', line: 'Communicate through physical expression and presence.', subjects: 9, tier: 'foundation', has: ['body'] },
  { id: 'connection', n: '07', title: 'Connection', icon: MessagesSquare, color: '#629E8C', line: 'Converse, connect and communicate memorably.', subjects: 10, tier: 'combine', has: ['conversation', 'social', 'emotional', 'humor', 'charisma', 'storytelling'] },
  { id: 'influence', n: '08', title: 'Influence', icon: Presentation, color: '#B29450', line: 'Persuade, present, negotiate and lead effectively.', subjects: 10, tier: 'combine', has: ['persuasion', 'negotiation', 'business', 'leadership', 'executive', 'public', 'impromptu'] },
  { id: 'showmanship', n: '09', title: 'Showmanship', icon: Crown, color: '#C19A41', line: 'Integrate all skills into memorable performances.', subjects: 9, tier: 'perform', has: ['show'] },
];

export const TIERS: { id: Academy9['tier']; title: string; line: string }[] = [
  { id: 'foundation', title: 'Foundations', line: 'Six academies that grow side by side.' },
  { id: 'combine', title: 'Combine', line: 'Put the foundations together with people.' },
  { id: 'perform', title: 'Perform', line: 'Bring every skill together on stage.' },
];

export const academyOf = (skillId: string) => ACADEMIES9.find((a) => a.has.includes(skillId));
