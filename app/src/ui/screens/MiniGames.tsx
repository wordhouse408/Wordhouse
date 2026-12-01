import { useEffect, useMemo, useRef, useState } from 'react';
import type { Word } from '../../content/types';
import { rng } from '../../engine/questions';
import { shuffle } from '../../engine/session';
import { useLearner } from '../../store/learner';
import { go } from '../router';
import { playDone, playRight, playWrong } from '../sound';
import { canSpeak, speak } from '../speech';
import type { WordIndex } from '../useWords';

// The seven games from the first Wordhouse app, rebuilt on the shared wallet.
// Games pay coins (once per answer event) and never give mastery: only careful answers in lessons and missions do.

export const MINI_GAMES = ['tiles', 'race', 'builder', 'listen', 'cross', 'boss', 'daily'] as const;
export type MiniGameId = (typeof MINI_GAMES)[number];

const clean = (w: string) => /^[a-z]{3,10}$/i.test(w);

/** Words the learner has met; if too few, Starter and Basic words. */
function usePool(ix: WordIndex, filter: (w: Word) => boolean = () => true) {
  const words = useLearner((s) => s.profile.words);
  return useMemo(() => {
    const met = ix.words.filter((w) => words[w.sense] && filter(w));
    return met.length >= 20 ? met : ix.words.filter((w) => (w.level === 'starter' || w.level === 'basic') && filter(w));
  }, [ix, words]); // eslint-disable-line react-hooks/exhaustive-deps
}

function useGameKit(game: string) {
  const reward = useLearner((s) => s.reward);
  const sound = useLearner((s) => s.profile.settings.sound);
  const run = useRef(`${game}:${Date.now()}`);
  return {
    run: run.current,
    newRun: () => (run.current = `${game}:${Date.now()}`),
    hit: (n: number | string, coins: number) => {
      reward(`${run.current}:${n}`, { coins });
      if (sound) playRight();
    },
    miss: () => sound && playWrong(),
    done: () => sound && playDone(),
  };
}

function Shell({ title, bar, side, children }: { title: string; bar?: number; side?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flow" role="dialog" aria-modal="true" aria-label={title}>
      <div className="flow-top">
        <button className="icon" onClick={() => go(['games'])} aria-label="Leave the game">
          ✕
        </button>
        <div className="bar grow" aria-hidden="true">
          <i style={{ width: `${Math.max(0, Math.min(1, bar ?? 0)) * 100}%` }} />
        </div>
        {side && <span className="combo">{side}</span>}
      </div>
      <div className="flow-body">{children}</div>
    </div>
  );
}

function Intro({ icon, title, text, onStart }: { icon: string; title: string; text: string; onStart: () => void }) {
  return (
    <div className="center">
      <div className="fin-emoji" aria-hidden="true">
        {icon}
      </div>
      <h1>{title}</h1>
      <p className="lead">{text}</p>
      <button className="btn big" onClick={onStart} autoFocus>
        Start
      </button>
    </div>
  );
}

function Over({ icon, title, stats, again }: { icon: string; title: string; stats: [string, string][]; again: () => void }) {
  return (
    <div className="center">
      <div className="fin-emoji" aria-hidden="true">
        {icon}
      </div>
      <h1>{title}</h1>
      <div className="fin-stats">
        {stats.map(([b, s]) => (
          <div className="stat" key={s}>
            <b>{b}</b>
            <span>{s}</span>
          </div>
        ))}
      </div>
      <div className="row center-row">
        <button className="btn ghost" onClick={() => go(['games'])}>
          Games
        </button>
        <button className="btn big" onClick={again} autoFocus>
          Play again
        </button>
      </div>
    </div>
  );
}

function Feedback({ ok, answer, why, next }: { ok: boolean; answer?: string; why?: string; next: () => void }) {
  useEffect(() => {
    if (!ok) return;
    const t = setTimeout(next, 900);
    return () => clearTimeout(t);
  }, [ok]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`sheet ${ok ? 'ok' : 'no'}`} role="status" aria-live="assertive">
      <div className="sheet-in">
        {ok ? <b className="sheet-title">✓ Correct</b> : <b className="sheet-title">Right answer: {answer}</b>}
        {!ok && why && <p>{why}</p>}
        <div className="row">
          <span className="grow" />
          <button className="btn big" onClick={next} autoFocus>
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}

const ROUNDS = 8;

/* ───────────── Letter Tiles: read the meaning, tap letters to spell the word ───────────── */
function Tiles({ ix }: { ix: WordIndex }) {
  const pool = usePool(ix, (w) => clean(w.word) && w.word.length <= 8);
  const kit = useGameKit('tiles');
  const [round, setRound] = useState(-1);
  const [words, setWords] = useState<Word[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const [right, setRight] = useState(0);
  const w = words[round];
  const tiles = useMemo(() => (w ? shuffle(w.word.toLowerCase().split(''), rng(kit.run + round)) : []), [w]); // eslint-disable-line react-hooks/exhaustive-deps
  const start = () => {
    kit.newRun();
    setWords(shuffle(pool, rng(kit.run)).slice(0, ROUNDS));
    setRound(0);
    setRight(0);
    setPicked([]);
    setResult(null);
  };
  const guess = picked.map((i) => tiles[i]).join('');
  useEffect(() => {
    if (!w || result !== null || guess.length !== w.word.length) return;
    const ok = guess === w.word.toLowerCase();
    setResult(ok);
    if (ok) {
      setRight((r) => r + 1);
      kit.hit(round, 3);
    } else kit.miss();
  }, [guess]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => {
    setPicked([]);
    setResult(null);
    if (round + 1 >= words.length) kit.done();
    setRound(round + 1);
  };
  if (round < 0) return <Shell title="Letter Tiles"><Intro icon="🔤" title="Letter Tiles" text={`Read the meaning, then tap the letters to spell the word. ${ROUNDS} words, 3 coins each.`} onStart={start} /></Shell>;
  if (round >= words.length) return <Shell title="Letter Tiles" bar={1}><Over icon="🔤" title={`${right} of ${words.length} spelled`} stats={[[`🪙 +${right * 3}`, 'coins']]} again={start} /></Shell>;
  return (
    <Shell title="Letter Tiles" bar={round / words.length} side={`${right} ✓`}>
      <div className="ask">
        <span className="ask-label">Spell the word · {w.pos}</span>
        <h1 className="ask-prompt">{w.meaning}</h1>
        <div className="slots" aria-label={`Your word: ${guess || 'empty'}`}>
          {w.word.split('').map((_, i) => (
            <span key={i} className={`slot ${result === true ? 'right' : result === false ? 'wrong' : ''}`}>
              {guess[i] ?? ''}
            </span>
          ))}
        </div>
        <div className="tiles">
          {tiles.map((t, i) => (
            <button key={i} className="tile" disabled={picked.includes(i) || result !== null} onClick={() => setPicked([...picked, i])}>
              {t}
            </button>
          ))}
        </div>
        <div className="row center-row">
          <button className="btn ghost" disabled={!picked.length || result !== null} onClick={() => setPicked(picked.slice(0, -1))}>
            ⌫ Undo
          </button>
        </div>
      </div>
      {result !== null && <Feedback ok={result} answer={w.word} why={`“${w.examples[0]}”`} next={next} />}
    </Shell>
  );
}

/* ───────────── Synonym Race: 60 s, pick the closest word, right answers add time ───────────── */
function Race({ ix }: { ix: WordIndex }) {
  const kit = useGameKit('race');
  const sets = useMemo(() => [...ix.nuance.values()].filter((s) => s.words.length >= 2), [ix]);
  const all = useMemo(() => sets.flatMap((s) => s.words.map((w) => w.word)), [sets]);
  const [left, setLeft] = useState(60);
  const [state, setState] = useState<'ready' | 'play' | 'over'>('ready');
  const [n, setN] = useState(0);
  const [right, setRight] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'no' | null>(null);
  const q = useMemo(() => {
    const r = rng(`${kit.run}:${n}`);
    const s = sets[Math.floor(r() * sets.length)];
    const [a, b] = shuffle(s.words, r);
    const inSet = new Set(s.words.map((w) => w.word));
    const wrong = shuffle(all.filter((x) => !inSet.has(x)), r).slice(0, 3);
    return { word: a.word, answer: b.word, options: shuffle([b.word, ...wrong], r), idea: s.idea };
  }, [n, state]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (state !== 'play') return;
    if (left <= 0) {
      setState('over');
      kit.done();
      return;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [state, left]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (o: string) => {
    const ok = o === q.answer;
    if (ok) {
      setRight(right + 1);
      setLeft(left + 3);
      kit.hit(n, 2);
    } else kit.miss();
    setFlash(ok ? 'ok' : 'no');
    setTimeout(() => setFlash(null), 250);
    setN(n + 1);
  };
  const start = () => {
    kit.newRun();
    setLeft(60);
    setRight(0);
    setN(0);
    setState('play');
  };
  return (
    <Shell title="Synonym Race" bar={Math.min(left, 60) / 60} side={state === 'play' ? `⏱ ${left}s` : undefined}>
      {state === 'ready' && <Intro icon="🏁" title="Synonym Race" text="60 seconds. Pick the word closest in meaning. Each right answer adds 3 seconds and 2 coins." onStart={start} />}
      {state === 'play' && (
        <div className={`ask ${flash ? `flash-${flash}` : ''}`}>
          <span className="ask-label">{right} right · closest word to</span>
          <h1 className="ask-prompt">{q.word}</h1>
          <div className="answers short">
            {q.options.map((o) => (
              <button key={o} className="answer" onClick={() => pick(o)}>
                {o}
              </button>
            ))}
          </div>
        </div>
      )}
      {state === 'over' && <Over icon="🏁" title="Time's up!" stats={[[String(right), 'right'], [`🪙 +${right * 2}`, 'coins']]} again={start} />}
    </Shell>
  );
}

/* ───────────── Sentence Builder: tap the word blocks into the right order ───────────── */
function Builder({ ix }: { ix: WordIndex }) {
  const pool = usePool(ix);
  const kit = useGameKit('builder');
  const [round, setRound] = useState(-1);
  const [items, setItems] = useState<{ w: Word; s: string }[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const [right, setRight] = useState(0);
  const cur = items[round];
  const parts = cur ? cur.s.split(' ') : [];
  const blocks = useMemo(() => (cur ? shuffle(parts.map((p, i) => ({ p, i })), rng(kit.run + round)) : []), [cur]); // eslint-disable-line react-hooks/exhaustive-deps
  const start = () => {
    kit.newRun();
    const r = rng(kit.run);
    const list = shuffle(pool, r)
      .map((w) => ({ w, s: w.examples.find((e) => { const n = e.split(' ').length; return n >= 4 && n <= 9; }) ?? '' }))
      .filter((x) => x.s)
      .slice(0, 6);
    setItems(list);
    setRound(0);
    setRight(0);
    setPicked([]);
    setResult(null);
  };
  const built = picked.map((i) => blocks[i].p).join(' ');
  const check = () => {
    const ok = built === cur.s;
    setResult(ok);
    if (ok) {
      setRight(right + 1);
      kit.hit(round, 4);
    } else kit.miss();
  };
  const next = () => {
    setPicked([]);
    setResult(null);
    if (round + 1 >= items.length) kit.done();
    setRound(round + 1);
  };
  if (round < 0) return <Shell title="Sentence Builder"><Intro icon="🧱" title="Sentence Builder" text="Tap the word blocks in the right order to build a real sentence. 6 sentences, 4 coins each." onStart={start} /></Shell>;
  if (round >= items.length) return <Shell title="Sentence Builder" bar={1}><Over icon="🧱" title={`${right} of ${items.length} built`} stats={[[`🪙 +${right * 4}`, 'coins']]} again={start} /></Shell>;
  return (
    <Shell title="Sentence Builder" bar={round / items.length} side={`${right} ✓`}>
      <div className="ask">
        <span className="ask-label">Build the sentence with “{cur.w.word}”</span>
        <div className="built" aria-live="polite">
          {picked.length ? built : <span className="muted">Tap the blocks below</span>}
        </div>
        <div className="tiles words">
          {blocks.map((b, i) => (
            <button key={i} className="tile" disabled={picked.includes(i) || result !== null} onClick={() => setPicked([...picked, i])}>
              {b.p}
            </button>
          ))}
        </div>
        <div className="row center-row">
          <button className="btn ghost" disabled={!picked.length || result !== null} onClick={() => setPicked(picked.slice(0, -1))}>
            ⌫ Undo
          </button>
          <button className="btn big" disabled={picked.length !== parts.length || result !== null} onClick={check}>
            Check
          </button>
        </div>
      </div>
      {result !== null && <Feedback ok={result} answer={cur.s} why={`“${cur.w.word}” means ${cur.w.meaning}.`} next={next} />}
    </Shell>
  );
}

/* ───────────── Listen & Tap: hear a word, tap how it is written ───────────── */
function Listen({ ix }: { ix: WordIndex }) {
  const pool = usePool(ix, (w) => clean(w.word));
  const accent = useLearner((s) => s.profile.settings.accent);
  const kit = useGameKit('listen');
  const [round, setRound] = useState(-1);
  const [qs, setQs] = useState<{ w: Word; options: string[] }[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const cur = qs[round];
  useEffect(() => {
    if (cur) speak(cur.w.word, accent, 0.85);
  }, [cur]); // eslint-disable-line react-hooks/exhaustive-deps
  const start = () => {
    kit.newRun();
    const r = rng(kit.run);
    const picks = shuffle(pool, r).slice(0, 10);
    setQs(
      picks.map((w) => {
        // Look-alike options: same first letter or similar length, so you must listen carefully.
        const near = shuffle(pool.filter((x) => x.word !== w.word && (x.word[0] === w.word[0] || Math.abs(x.word.length - w.word.length) <= 1)), r).slice(0, 3);
        return { w, options: shuffle([w.word, ...near.map((x) => x.word)], r) };
      }),
    );
    setRound(0);
    setRight(0);
    setChosen(null);
  };
  const pick = (o: string) => {
    setChosen(o);
    if (o === cur.w.word) {
      setRight(right + 1);
      kit.hit(round, 2);
    } else kit.miss();
  };
  const next = () => {
    setChosen(null);
    if (round + 1 >= qs.length) kit.done();
    setRound(round + 1);
  };
  if (!canSpeak()) return <Shell title="Listen & Tap"><div className="center"><h1>Listen & Tap</h1><p className="lead">This browser cannot play speech, so this game is not available here. Try Chrome, Safari or Edge.</p></div></Shell>;
  if (round < 0) return <Shell title="Listen & Tap"><Intro icon="👂" title="Listen & Tap" text="Listen to the word, then tap how it is written. Tap 🔊 to hear it again. 10 words, 2 coins each." onStart={start} /></Shell>;
  if (round >= qs.length) return <Shell title="Listen & Tap" bar={1}><Over icon="👂" title={`${right} of ${qs.length} right`} stats={[[`🪙 +${right * 2}`, 'coins']]} again={start} /></Shell>;
  return (
    <Shell title="Listen & Tap" bar={round / qs.length} side={`${right} ✓`}>
      <div className="ask">
        <span className="ask-label">Which word did you hear?</span>
        <button className="sound big-sound" onClick={() => speak(cur.w.word, accent, 0.85)} aria-label="Hear the word again">
          🔊
        </button>
        <div className="answers short">
          {cur.options.map((o) => (
            <button key={o} disabled={chosen !== null} className={`answer ${chosen === null ? '' : o === cur.w.word ? 'right' : o === chosen ? 'wrong' : 'dim'}`} onClick={() => pick(o)}>
              {o}
            </button>
          ))}
        </div>
      </div>
      {chosen !== null && <Feedback ok={chosen === cur.w.word} answer={cur.w.word} why={`${cur.w.word}: ${cur.w.meaning}`} next={next} />}
    </Shell>
  );
}

/* ───────────── Mini Crossword: a small grid built from words you know ───────────── */
interface Entry { w: Word; r: number; c: number; down: boolean; n: number }
const SIZE = 9;

export function buildCrossword(words: Word[], seed: string): Entry[] {
  const r = rng(seed);
  const list = shuffle(words.filter((w) => clean(w.word) && w.word.length <= 7), r).slice(0, 60);
  const grid = new Map<string, string>();
  const entries: Entry[] = [];
  const put = (w: Word, row: number, col: number, down: boolean) => {
    const s = w.word.toLowerCase();
    for (let i = 0; i < s.length; i++) grid.set(`${down ? row + i : row},${down ? col : col + i}`, s[i]);
    entries.push({ w, r: row, c: col, down, n: 0 });
  };
  const fits = (s: string, row: number, col: number, down: boolean) => {
    if (row < 0 || col < 0 || (down ? row + s.length : col + s.length) > SIZE || (down ? col : row) >= SIZE) return false;
    let cross = 0;
    for (let i = -1; i <= s.length; i++) {
      const rr = down ? row + i : row, cc = down ? col : col + i;
      const at = grid.get(`${rr},${cc}`);
      if (i === -1 || i === s.length) {
        if (at) return false; // nothing touching the ends
        continue;
      }
      if (at) {
        if (at !== s[i]) return false;
        cross++;
      } else {
        // no side neighbours where we are not crossing
        const a = down ? `${rr},${cc - 1}` : `${rr - 1},${cc}`, b = down ? `${rr},${cc + 1}` : `${rr + 1},${cc}`;
        if (grid.has(a) || grid.has(b)) return false;
      }
    }
    return cross > 0 && cross < s.length;
  };
  const first = list.find((w) => w.word.length >= 5);
  if (!first) return [];
  put(first, 4, Math.floor((SIZE - first.word.length) / 2), false);
  for (const w of list) {
    if (entries.length >= 5) break;
    if (entries.some((e) => e.w.word.toLowerCase() === w.word.toLowerCase())) continue;
    const s = w.word.toLowerCase();
    let done = false;
    for (const e of shuffle(entries, r)) {
      const es = e.w.word.toLowerCase();
      for (let i = 0; i < es.length && !done; i++) {
        for (let j = 0; j < s.length && !done; j++) {
          if (es[i] !== s[j]) continue;
          const down = !e.down;
          const row = e.down ? e.r + i : e.r - j;
          const col = e.down ? e.c - j : e.c + i;
          if (fits(s, row, col, down)) {
            put(w, row, col, down);
            done = true;
          }
        }
      }
      if (done) break;
    }
  }
  // Number the starts in reading order.
  const starts = [...new Set(entries.map((e) => `${e.r},${e.c}`))].sort((a, b) => {
    const [ar, ac] = a.split(',').map(Number), [br, bc] = b.split(',').map(Number);
    return ar - br || ac - bc;
  });
  for (const e of entries) e.n = starts.indexOf(`${e.r},${e.c}`) + 1;
  return entries;
}

function Cross({ ix }: { ix: WordIndex }) {
  const pool = usePool(ix);
  const kit = useGameKit('cross');
  const [seed, setSeed] = useState<string | null>(null);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const entries = useMemo(() => (seed ? buildCrossword(pool, seed) : []), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const cells = useMemo(() => {
    const m = new Map<string, { ch: string; n?: number }>();
    for (const e of entries) {
      const s = e.w.word.toLowerCase();
      for (let i = 0; i < s.length; i++) {
        const k = `${e.down ? e.r + i : e.r},${e.down ? e.c : e.c + i}`;
        m.set(k, { ch: s[i], n: i === 0 ? e.n : m.get(k)?.n });
      }
    }
    return m;
  }, [entries]);
  const rows = [...cells.keys()].map((k) => Number(k.split(',')[0]));
  const cols = [...cells.keys()].map((k) => Number(k.split(',')[1]));
  const [r0, r1, c0, c1] = [Math.min(...rows), Math.max(...rows), Math.min(...cols), Math.max(...cols)];
  const start = () => {
    kit.newRun();
    setSeed(kit.run);
    setVals({});
    setChecked(false);
  };
  const solved = entries.filter((e) => {
    const s = e.w.word.toLowerCase();
    return s.split('').every((ch, i) => (vals[`${e.down ? e.r + i : e.r},${e.down ? e.c : e.c + i}`] ?? '').toLowerCase() === ch);
  });
  const check = () => {
    setChecked(true);
    solved.forEach((e) => kit.hit(`${e.n}${e.down ? 'd' : 'a'}`, 5));
    if (solved.length === entries.length) kit.done();
    else kit.miss();
  };
  if (!seed) return <Shell title="Mini Crossword"><Intro icon="✏️" title="Mini Crossword" text="Solve a small crossword from meanings. 5 coins for each word you get right." onStart={start} /></Shell>;
  if (entries.length < 3) return <Shell title="Mini Crossword"><div className="center"><p>Could not build a puzzle this time.</p><button className="btn big" onClick={start}>Try again</button></div></Shell>;
  const allRight = checked && solved.length === entries.length;
  return (
    <Shell title="Mini Crossword" bar={checked ? solved.length / entries.length : 0} side={checked ? `${solved.length}/${entries.length}` : undefined}>
      <div className="cross-wrap">
        <div className="cross" style={{ gridTemplateColumns: `repeat(${c1 - c0 + 1}, 2.4rem)` }}>
          {Array.from({ length: (r1 - r0 + 1) * (c1 - c0 + 1) }, (_, i) => {
            const r = r0 + Math.floor(i / (c1 - c0 + 1)), c = c0 + (i % (c1 - c0 + 1));
            const cell = cells.get(`${r},${c}`);
            if (!cell) return <span key={i} className="cx-empty" />;
            const k = `${r},${c}`;
            const v = vals[k] ?? '';
            const state = checked ? (v.toLowerCase() === cell.ch ? 'right' : 'wrong') : '';
            return (
              <label key={i} className={`cx ${state}`}>
                {cell.n && <span className="cx-n">{cell.n}</span>}
                <input
                  aria-label={`Row ${r - r0 + 1}, column ${c - c0 + 1}`}
                  maxLength={1}
                  value={allRight ? cell.ch : v}
                  readOnly={allRight}
                  onChange={(e) => {
                    setChecked(false);
                    setVals({ ...vals, [k]: e.target.value.slice(-1) });
                    const nx = e.currentTarget.parentElement?.nextElementSibling?.querySelector('input');
                    if (e.target.value && nx) (nx as HTMLInputElement).focus();
                  }}
                />
              </label>
            );
          })}
        </div>
        <div className="clues">
          {(['Across', 'Down'] as const).map((d) => (
            <div key={d}>
              <h3>{d}</h3>
              <ol>
                {entries
                  .filter((e) => e.down === (d === 'Down'))
                  .sort((a, b) => a.n - b.n)
                  .map((e) => (
                    <li key={e.n} value={e.n} className={checked ? (solved.includes(e) ? 'ok' : 'no') : ''}>
                      {e.w.meaning} <span className="muted">({e.w.word.length})</span>
                      {checked && !solved.includes(e) && <b> {e.w.word}</b>}
                    </li>
                  ))}
              </ol>
            </div>
          ))}
        </div>
        <div className="row center-row">
          {allRight ? (
            <>
              <p className="lead">🎉 Solved! 🪙 +{entries.length * 5}</p>
              <button className="btn big" onClick={start}>
                New puzzle
              </button>
            </>
          ) : (
            <>
              <button className="btn ghost" onClick={start}>
                New puzzle
              </button>
              <button className="btn big" onClick={check}>
                Check
              </button>
            </>
          )}
        </div>
      </div>
    </Shell>
  );
}

/* ───────────── Word Boss: 3 hearts, 8 seconds a question ───────────── */
const BOSS_HP = 10;
function Boss({ ix }: { ix: WordIndex }) {
  const pool = usePool(ix);
  const kit = useGameKit('boss');
  const [state, setState] = useState<'ready' | 'play' | 'won' | 'lost'>('ready');
  const [hp, setHp] = useState(BOSS_HP);
  const [hearts, setHearts] = useState(3);
  const [n, setN] = useState(0);
  const [t, setT] = useState(8);
  const [shown, setShown] = useState<string | null>(null);
  const q = useMemo(() => {
    const r = rng(`${kit.run}:${n}`);
    const w = pool[Math.floor(r() * pool.length)];
    const wrong = shuffle(pool.filter((x) => x.meaning !== w.meaning), r).slice(0, 3);
    return { w, options: shuffle([w.meaning, ...wrong.map((x) => x.meaning)], r) };
  }, [n, state]); // eslint-disable-line react-hooks/exhaustive-deps
  const lose = () => {
    kit.miss();
    setShown(`${q.w.word} = ${q.w.meaning}`);
    setTimeout(() => setShown(null), 1500);
    if (hearts <= 1) {
      setHearts(0);
      setState('lost');
    } else {
      setHearts(hearts - 1);
      setN(n + 1);
      setT(8);
    }
  };
  useEffect(() => {
    if (state !== 'play') return;
    if (t <= 0) return lose();
    const id = setTimeout(() => setT(t - 1), 1000);
    return () => clearTimeout(id);
  }, [state, t]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (o: string) => {
    if (o !== q.w.meaning) return lose();
    kit.hit(n, 3);
    setShown(null);
    if (hp <= 1) {
      setHp(0);
      setState('won');
      kit.hit('defeated', 20);
      return;
    }
    setHp(hp - 1);
    setN(n + 1);
    setT(8);
  };
  const start = () => {
    kit.newRun();
    setHp(BOSS_HP);
    setHearts(3);
    setN(0);
    setT(8);
    setState('play');
  };
  return (
    <Shell title="Word Boss" bar={hp / BOSS_HP} side={state === 'play' ? `${'❤️'.repeat(hearts)} ⏱ ${t}` : undefined}>
      {state === 'ready' && <Intro icon="🐉" title="Word Boss" text={`Hit the boss with right answers. You have 3 hearts and 8 seconds a question. Beat it in ${BOSS_HP} hits for a 20-coin bonus.`} onStart={start} />}
      {state === 'play' && (
        <div className="ask">
          <div className="boss" aria-label={`Boss health ${hp} of ${BOSS_HP}`}>
            🐉 <span className="muted">{hp} HP</span>
          </div>
          <span className="ask-label">What does it mean?</span>
          <h1 className="ask-prompt">{q.w.word}</h1>
          {shown && <p className="muted">Last one: {shown}</p>}
          <div className="answers">
            {q.options.map((o) => (
              <button key={o} className="answer" onClick={() => pick(o)}>
                {o}
              </button>
            ))}
          </div>
        </div>
      )}
      {state === 'won' && <Over icon="🏆" title="Boss defeated!" stats={[[`🪙 +${BOSS_HP * 3 + 20}`, 'coins'], ['❤️'.repeat(hearts), 'hearts left']]} again={start} />}
      {state === 'lost' && <Over icon="💪" title="The boss won this time" stats={[[String(BOSS_HP - hp), 'hits'], [`🪙 +${(BOSS_HP - hp) * 3}`, 'coins']]} again={start} />}
    </Shell>
  );
}

/* ───────────── Daily Clue Ladder: one mystery word a day ───────────── */
function Daily({ ix }: { ix: WordIndex }) {
  const kit = useGameKit('daily');
  const reward = useLearner((s) => s.reward);
  const today = new Date().toISOString().slice(0, 10);
  const pool = useMemo(() => ix.words.filter((w) => clean(w.word) && (w.level === 'basic' || w.level === 'intermediate')), [ix]);
  const w = pool[Math.floor(rng(`daily:${today}`)() * pool.length)];
  const key = `skillmansion-daily-${today}`;
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') as { clues: number; solved: boolean; out: boolean } | null;
    } catch {
      return null;
    }
  })();
  const [clues, setClues] = useState(saved?.clues ?? 1);
  const [solved, setSolved] = useState(saved?.solved ?? false);
  const [out, setOut] = useState(saved?.out ?? false);
  const [guess, setGuess] = useState('');
  const [wrong, setWrong] = useState<string[]>([]);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify({ clues, solved, out }));
    } catch {
      /* optional */
    }
  }, [clues, solved, out]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!w) return null;
  const blank = (s: string) => s.replace(new RegExp(`\\b${w.word.slice(0, Math.max(3, w.word.length - 2))}\\w*`, 'gi'), '_____');
  const ladder = [
    `It is ${/^[aeiou]/i.test(w.pos) ? "an" : "a"} ${w.pos} with ${w.word.length} letters.`,
    `It starts with “${w.word[0].toUpperCase()}”.`,
    `Meaning: ${w.meaning}`,
    `In a sentence: “${blank(w.examples[0])}”`,
    `It ends with “${w.word.slice(-2)}”.`,
  ];
  const stars = Math.max(1, 6 - clues);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const g = guess.trim().toLowerCase();
    if (!g) return;
    if (g === w.word.toLowerCase()) {
      setSolved(true);
      reward(`daily:${today}`, { coins: stars * 5 });
      kit.done();
    } else {
      setWrong([...wrong, g]);
      kit.miss();
      if (clues < ladder.length) setClues(clues + 1);
      else setOut(true);
    }
    setGuess('');
  };
  const finished = solved || out;
  return (
    <Shell title="Daily Clue Ladder" bar={clues / ladder.length} side={finished ? undefined : `⭐ ${stars}`}>
      <div className="ask daily">
        <span className="ask-label">Today's mystery word · {today}</span>
        <ol className="ladder">
          {ladder.slice(0, finished ? ladder.length : clues).map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ol>
        {wrong.length > 0 && <p className="muted">Not: {wrong.join(', ')}</p>}
        {!finished && (
          <form className="row" onSubmit={submit}>
            <input className="grow input" value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Type your guess" aria-label="Your guess" autoFocus />
            <button className="btn big" type="submit">
              Guess
            </button>
            {clues < ladder.length && (
              <button type="button" className="btn ghost" onClick={() => setClues(clues + 1)}>
                Next clue
              </button>
            )}
          </form>
        )}
        {solved && (
          <p className="lead">
            🎉 Correct: <b>{w.word}</b>. {stars} ⭐ and 🪙 +{stars * 5}. Come back tomorrow for a new word.
          </p>
        )}
        {out && !solved && (
          <p className="lead">
            The word was <b>{w.word}</b>: {w.meaning}. A new word comes tomorrow.
          </p>
        )}
      </div>
    </Shell>
  );
}

export function MiniGame({ id, ix }: { id: MiniGameId; ix: WordIndex }) {
  switch (id) {
    case 'tiles':
      return <Tiles ix={ix} />;
    case 'race':
      return <Race ix={ix} />;
    case 'builder':
      return <Builder ix={ix} />;
    case 'listen':
      return <Listen ix={ix} />;
    case 'cross':
      return <Cross ix={ix} />;
    case 'boss':
      return <Boss ix={ix} />;
    case 'daily':
      return <Daily ix={ix} />;
  }
}
