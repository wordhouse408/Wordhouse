import { useEffect, useMemo, useRef, useState } from 'react';
import { useContent } from '../../content/load';
import { rng } from '../../engine/questions';
import { shuffle } from '../../engine/session';
import { useLearner } from '../../store/learner';
import { Crumbs } from '../components/Crumbs';
import { ErrorBox, Loading } from '../components/Status';
import { go, href, type Route } from '../router';
import { playRight, playWrong } from '../sound';
import { canSpeak, speak } from '../speech';

// Speaking studio: small talk, role-plays and say-it-aloud practice.
// The microphone only turns speech into text in the browser; no audio is stored or sent by this app.
// Speaking is practice only: it is never scored as mastery (Progress shows speaking as "Not assessed").

type Turn = [string, string, string[], string]; // they say, best reply, weaker replies, why

/* ── Speech recognition (Chrome, Edge, Safari) ── */
type Rec = { lang: string; interimResults: boolean; maxAlternatives: number; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };
const RecCtor = (): (new () => Rec) | null => {
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
export const canListen = () => typeof window !== 'undefined' && !!RecCtor();

const norm = (s: string) => s.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
/** Share of the target's words that were heard, in any order. A self-check, not a pronunciation score. */
export function matchWords(target: string, heard: string): { pct: number; missed: string[] } {
  const t = norm(target), h = new Set(norm(heard));
  const missed = t.filter((w) => !h.has(w));
  return { pct: t.length ? Math.round(((t.length - missed.length) / t.length) * 100) : 0, missed: [...new Set(missed)] };
}

function SayIt({ target, onDone }: { target: string; onDone?: (pct: number) => void }) {
  const accent = useLearner((s) => s.profile.settings.accent);
  const [state, setState] = useState<'idle' | 'listening' | 'heard' | 'error'>('idle');
  const [heard, setHeard] = useState('');
  const [err, setErr] = useState('');
  const rec = useRef<Rec | null>(null);
  useEffect(() => {
    setState('idle');
    setHeard('');
    return () => rec.current?.stop();
  }, [target]);
  const listen = () => {
    const C = RecCtor();
    if (!C) return;
    const r = new C();
    r.lang = accent === 'uk' ? 'en-GB' : 'en-US';
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      const t = Array.from(e.results).map((x) => x[0].transcript).join(' ');
      setHeard(t);
      setState('heard');
      onDone?.(matchWords(target, t).pct);
    };
    r.onerror = (e) => {
      setErr(e.error === 'not-allowed' ? 'The microphone is blocked. Allow it in your browser settings, or just say the line aloud to yourself.' : e.error === 'no-speech' ? "I didn't hear anything. Try again a little louder." : 'The microphone stopped. Try again.');
      setState('error');
    };
    r.onend = () => setState((s) => (s === 'listening' ? 'idle' : s));
    rec.current = r;
    setState('listening');
    r.start();
  };
  const m = heard ? matchWords(target, heard) : null;
  return (
    <div className="sayit">
      <div className="row center-row">
        {canSpeak() && (
          <button className="btn ghost" onClick={() => speak(target, accent, 0.9)}>
            🔊 Listen
          </button>
        )}
        {canListen() ? (
          <button className={`btn big mic ${state === 'listening' ? 'on' : ''}`} onClick={state === 'listening' ? () => rec.current?.stop() : listen} aria-pressed={state === 'listening'}>
            {state === 'listening' ? '■ Stop' : '🎤 Say it'}
          </button>
        ) : (
          <span className="muted">Say it aloud. (This browser can't use the microphone here; try Chrome, Edge or Safari.)</span>
        )}
      </div>
      {state === 'listening' && <p className="muted center-text">Listening… say: “{target}”</p>}
      {state === 'error' && <p className="muted center-text">{err}</p>}
      {m && (
        <div className={`heard ${m.pct >= 80 ? 'ok' : ''}`} role="status">
          <p>
            <b>We heard:</b> “{heard}”
          </p>
          <p>
            {m.pct >= 80 ? '✓ Clear! ' : ''}
            {m.pct}% of the words came through.
            {m.missed.length > 0 && m.pct < 100 && <> Listen again for: <b>{m.missed.slice(0, 5).join(', ')}</b></>}
          </p>
          <p className="muted small">This checks which words the browser understood. It is practice, not a pronunciation score.</p>
        </div>
      )}
    </div>
  );
}

/* ── A conversation: they speak, you choose the best reply, then say it ── */
function Conversation({ id, title, turns, back }: { id: string; title: string; turns: Turn[]; back: () => void }) {
  const accent = useLearner((s) => s.profile.settings.accent);
  const sound = useLearner((s) => s.profile.settings.sound);
  const reward = useLearner((s) => s.reward);
  const run = useRef(`${id}:${Date.now()}`);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [said, setSaid] = useState(false);
  const [right, setRight] = useState(0);
  const t = turns[i];
  const options = useMemo(() => (t ? shuffle([t[1], ...t[2]], rng(`${run.current}:${i}`)) : []), [i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (t && canSpeak()) speak(t[0], accent);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!t)
    return (
      <div className="flow" role="dialog" aria-modal="true" aria-label={title}>
        <div className="flow-body center">
          <div className="fin-emoji">🗣️</div>
          <h1>Nice conversation!</h1>
          <p className="lead">
            You chose the best reply {right} of {turns.length} times.
          </p>
          <div className="row center-row">
            <button className="btn big" onClick={back} autoFocus>
              Done
            </button>
          </div>
        </div>
      </div>
    );
  const ok = chosen === t[1];
  const pick = (o: string) => {
    if (chosen) return;
    setChosen(o);
    const good = o === t[1];
    if (good) {
      setRight(right + 1);
      reward(`${run.current}:${i}`, { coins: 2 });
    }
    if (sound) (good ? playRight : playWrong)();
  };
  const next = () => {
    setChosen(null);
    setSaid(false);
    setI(i + 1);
  };
  return (
    <div className="flow" role="dialog" aria-modal="true" aria-label={title}>
      <div className="flow-top">
        <button className="icon" onClick={back} aria-label="Leave">
          ✕
        </button>
        <div className="bar grow" aria-hidden="true">
          <i style={{ width: `${(i / turns.length) * 100}%` }} />
        </div>
      </div>
      <div className="flow-body">
        <span className="ask-label">{title}</span>
        <div className="chat">
          <div className="bubble them">
            <span>{t[0]}</span>
            {canSpeak() && (
              <button className="link" onClick={() => speak(t[0], accent)} aria-label="Hear it again">
                🔊
              </button>
            )}
          </div>
          {chosen && <div className={`bubble me ${ok ? '' : 'weak'}`}>{chosen}</div>}
        </div>
        {!chosen && (
          <>
            <p className="muted">What's the best reply?</p>
            <div className="answers">
              {options.map((o) => (
                <button key={o} className="answer" onClick={() => pick(o)}>
                  {o}
                </button>
              ))}
            </div>
          </>
        )}
        {chosen && (
          <div className={`sheet-inline ${ok ? 'ok' : 'no'}`}>
            <b>{ok ? '✓ Correct' : `Better: “${t[1]}”`}</b>
            <p>{t[3]}</p>
            <p className="muted">Now say the best reply out loud:</p>
            <SayIt target={t[1]} onDone={() => setSaid(true)} />
          </div>
        )}
      </div>
      {chosen && (
        <div className="flow-foot">
          <span className="grow" />
          <button className="btn big" onClick={next}>
            {said ? 'Next' : 'Skip saying it'}
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Say these lines: listen, repeat, check ── */
function Lines({ lines, back }: { lines: string[]; back: () => void }) {
  const [i, setI] = useState(0);
  const reward = useLearner((s) => s.reward);
  const line = lines[i];
  return (
    <div className="flow" role="dialog" aria-modal="true" aria-label="Say it like a native">
      <div className="flow-top">
        <button className="icon" onClick={back} aria-label="Leave">
          ✕
        </button>
        <div className="bar grow" aria-hidden="true">
          <i style={{ width: `${(i / lines.length) * 100}%` }} />
        </div>
        <span className="combo">
          {i + 1}/{lines.length}
        </span>
      </div>
      <div className="flow-body">
        <span className="ask-label">Listen, then say it the same way</span>
        <h1 className="ask-prompt">{line}</h1>
        <p className="muted">Copy the rhythm: stress the important words and link the small ones.</p>
        <SayIt target={line} onDone={(pct) => pct >= 80 && reward(`line:${line}`, { coins: 1 })} />
      </div>
      <div className="flow-foot">
        <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>
          ← Back
        </button>
        <span className="grow" />
        <button className="btn big" onClick={() => (i + 1 < lines.length ? setI(i + 1) : back())}>
          {i + 1 < lines.length ? 'Next line' : 'Done'}
        </button>
      </div>
    </div>
  );
}

export function Speaking({ route }: { route: Route }) {
  const c = useContent('speaking.json');
  const [, mode, name] = route.path;
  // Pick the 8 small-talk moments once per visit, so a re-render never changes the questions mid-way.
  const small = useMemo(() => (c.data ? shuffle(c.data.smalltalk as Turn[], rng(String(Date.now()))).slice(0, 8) : []), [c.data, mode]);
  if (c.error) return <ErrorBox message={c.error} retry={c.retry} />;
  if (!c.data) return <Loading what="Loading speaking practice" />;
  const d = c.data;
  const home = () => go(['speak']);
  if (mode === 'smalltalk') {
    return <Conversation id="smalltalk" title="Small talk" turns={small} back={home} />;
  }
  if (mode === 'roleplay' && name && d.roleplays[name]) return <Conversation id={`roleplay:${name}`} title={name} turns={d.roleplays[name] as Turn[]} back={home} />;
  if (mode === 'lines') return <Lines lines={d.lines} back={home} />;
  return (
    <>
      <Crumbs items={[{ label: 'All skills', path: ['skills'] }, { label: 'Conversation', path: ['skills', 'conversation'] }, { label: 'Speaking studio' }]} />
      <h1>Speaking studio</h1>
      <p className="lead">Hear real situations, choose what to say, then say it out loud. The microphone turns your voice into text on your device to show which words came through. Nothing is recorded or saved.</p>
      {!canListen() && <p className="tag">This browser has no speech recognition. You can still practise: listen and say each line aloud.</p>}
      <div className="game-grid">
        <a className="game-card g1" href={href(['speak', 'smalltalk'])}>
          <span className="gc-icon" aria-hidden="true">
            ☕
          </span>
          <b>Small talk</b>
          <span>8 everyday moments. Pick the natural reply and say it.</span>
        </a>
        {Object.keys(d.roleplays).map((r, i) => (
          <a key={r} className={`game-card g${(i % 2) + 1}`} href={href(['speak', 'roleplay', r])}>
            <span className="gc-icon" aria-hidden="true">
              {['☕', '💼', '✈️', '📞'][i] ?? '🎭'}
            </span>
            <b>Role-play: {r}</b>
            <span>{d.roleplays[r].length} turns of a real conversation.</span>
          </a>
        ))}
        <a className="game-card g2" href={href(['speak', 'lines'])}>
          <span className="gc-icon" aria-hidden="true">
            🎤
          </span>
          <b>Say it like a native</b>
          <span>{d.lines.length} useful lines. Listen, copy, check.</span>
        </a>
      </div>
    </>
  );
}
