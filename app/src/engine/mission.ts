import type { District, Word } from '../content/types';
import { MISSION_SIZE } from './rules';
import { wordSet, rng } from './questions';
import { shuffle, startSession, type Session } from './session';

// A mission: learn a small chunk, play a mini-game on it, repeat, then a final challenge (80%), then the reward.

export const CHUNK = 5;

export interface MissionDef {
  id: string; // "<district>/<n>", n from 1
  district: string;
  n: number;
  senses: string[];
}

export function missionsFor(d: District, words: Word[], size: number = MISSION_SIZE.default): MissionDef[] {
  const s = Math.max(MISSION_SIZE.min, Math.min(MISSION_SIZE.max, size));
  const list = words.filter((w) => w.district === d.id);
  const out: MissionDef[] = [];
  for (let i = 0; i < list.length; i += s) {
    out.push({ id: `${d.id}/${out.length + 1}`, district: d.id, n: out.length + 1, senses: list.slice(i, i + s).map((w) => w.sense) });
  }
  // A last mission smaller than the minimum joins the one before it.
  if (out.length > 1 && out[out.length - 1].senses.length < MISSION_SIZE.min) {
    const last = out.pop()!;
    out[out.length - 1].senses.push(...last.senses);
  }
  return out;
}

export type Phase = 'learn' | 'game' | 'final' | 'done';

export interface MissionRun {
  id: string; // run id
  mission: MissionDef;
  title: string;
  phase: Phase;
  chunk: number; // which chunk of CHUNK words
  card: number; // which card inside the chunk while learning
  game: Session | null;
  final: Session | null;
  startedAt: string;
}

export const chunks = (m: MissionDef) => {
  const out: string[][] = [];
  for (let i = 0; i < m.senses.length; i += CHUNK) out.push(m.senses.slice(i, i + CHUNK));
  return out;
};

export function startMission(m: MissionDef, title: string, now: string): MissionRun {
  return { id: `run:${m.id}:${now}`, mission: m, title, phase: 'learn', chunk: 0, card: 0, game: null, final: null, startedAt: now };
}

/** After the last card of a chunk: a practice mini-game on that chunk (meaning, then recall or context). */
export function chunkGame(run: MissionRun, bySense: Map<string, Word>, pool: Word[], now: string): Session {
  const ws = chunks(run.mission)[run.chunk].map((s) => bySense.get(s)!).filter(Boolean);
  const qs = wordSet(ws, pool, `${run.id}:g${run.chunk}`, ['pick-meaning', 'fill-gap']);
  return startSession({ id: `${run.id}:g${run.chunk}`, title: `${run.title}: practice`, mode: 'practice', ref: run.mission.id, questions: qs }, now);
}

/** Final challenge: every word once, by recall or context, in mixed order. Scored at 80%. */
export function finalChallenge(run: MissionRun, bySense: Map<string, Word>, pool: Word[], now: string): Session {
  const ws = run.mission.senses.map((s) => bySense.get(s)!).filter(Boolean);
  const rand = rng(`${run.id}:final`);
  const qs = shuffle(
    ws.map((w, i) => wordSet([w], pool, `${run.id}:f`, [i % 2 ? 'pick-word' : 'fill-gap'])[0]),
    rand,
  );
  return startSession({ id: `${run.id}:final`, title: `${run.title}: final challenge`, mode: 'test', ref: run.mission.id, questions: qs }, now);
}

/** A district or level challenge: a sample of its words, scored with the matching pass mark. */
export function challenge(id: string, title: string, words: Word[], pool: Word[], count: number, now: string): Session {
  const rand = rng(`${id}:${now}`);
  const pick = shuffle(words, rand).slice(0, count);
  const qs = pick.map((w, i) => wordSet([w], pool, `${id}:${now}`, [i % 2 ? 'pick-word' : 'fill-gap'])[0]);
  return startSession({ id: `${id}:${now}`, title, mode: 'test', ref: id, questions: qs }, now);
}
