import { useEffect, useRef, useState } from 'react';
import type { Word } from '../../content/types';
import { useLearner } from '../../store/learner';

// Videos tab, ported as it was on the old Wordhouse card (Shaik, 1 Dec: "make it exactly like the old Wordhouse"):
// real YouTube clips found by YouGlish (Again, speed slider, Next ex., up to 4 people), and when the clips can't load
// within 6 seconds, a short scene where two characters say the example sentences.
// One difference kept on purpose: clips are not cut off after the line (Shaik asked for that earlier the same day).

interface YGWidget {
  fetch(q: string, lang: string, accent: string): void;
  replay(): void;
  next(): void;
  pause(): void;
  setSpeed(s: number): void;
  close?(): void;
}
declare global {
  interface Window {
    YG?: { Widget: new (id: string, opts: Record<string, unknown>) => YGWidget };
    onYouglishAPIReady?: () => void;
  }
}

let ygLoad: Promise<boolean> | null = null;
let ygState: boolean | null = null; // null = unknown, true = clips available, false = blocked here
function loadYG(): Promise<boolean> {
  if (ygLoad) return ygLoad;
  ygLoad = new Promise<boolean>((res) => {
    if (window.YG?.Widget) return res(true);
    window.onYouglishAPIReady = () => res(true);
    try {
      const sc = document.createElement('script');
      sc.src = 'https://youglish.com/public/emb/widget.js';
      sc.async = true;
      sc.onerror = () => res(false);
      document.head.appendChild(sc);
    } catch {
      res(false);
    }
    setTimeout(() => res(!!window.YG?.Widget), 5000);
  }).then((ok) => {
    ygState = ok;
    if (!ok) ygLoad = null;
    return ok;
  });
  return ygLoad;
}

const MAX = 4;
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function RealPeople({ w }: { w: Word }) {
  const accent = useLearner((s) => s.profile.settings.accent);
  const [mode, setMode] = useState<'loading' | 'yg' | 'scene'>(ygState === false ? 'scene' : 'loading');
  const [total, setTotal] = useState(0);
  const [track, setTrack] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [sx, setSx] = useState(0);
  const wg = useRef<YGWidget | null>(null);
  const speedRef = useRef(1);
  speedRef.current = speed;
  const box = useRef<HTMLDivElement>(null);
  const outer = useRef<HTMLDivElement>(null);
  const boxId = `ygw-${w.id}`;
  const ex = accent === 'uk' && w.uk.length ? w.uk : w.examples;
  const accName = accent === 'uk' ? 'British' : 'American';
  const places = accent === 'uk' ? ['a London café', 'an office in Manchester', 'a park in Edinburgh', 'a train to Brighton'] : ['a New York diner', 'an office in Chicago', 'a park in Seattle', 'a road trip in Texas'];
  const place = places[w.word.length % places.length];

  useEffect(() => {
    let live = true;
    setMode(ygState === false ? 'scene' : 'loading');
    setTrack(1);
    setTotal(0);
    const scnTimer = ygState === false ? null : setTimeout(() => live && setMode((m) => (m === 'loading' ? 'scene' : m)), 6000);
    loadYG().then((ok) => {
      if (!live) return;
      if (!ok || !window.YG) {
        if (scnTimer) clearTimeout(scnTimer);
        return setMode('scene');
      }
      try {
        // Measure the visible tab, not the player box: the box is still hidden here, so it measured 0 and the player had no size.
        const wdt = Math.min(640, outer.current?.clientWidth || window.innerWidth - 32 || 360);
        const setRate = () => {
          try {
            wg.current?.setSpeed(speedRef.current);
          } catch {
            /* optional */
          }
        };
        wg.current = new window.YG.Widget(boxId, {
          width: wdt,
          autoStart: 1,
          components: 8,
          captionSize: 20,
          restrictionMode: 1,
          events: {
            onFetchDone: (e: { totalResult?: number }) => {
              const t = e?.totalResult ?? 0;
              if (!t) return setMode('scene');
              setTotal(t);
            },
            onPlayerReady: () => setRate(),
            onVideoChange: (e: { trackNumber?: number }) => {
              setTrack(e?.trackNumber ?? 1);
              setRate();
            },
          },
        });
        if (scnTimer) clearTimeout(scnTimer);
        setMode('yg');
        wg.current.fetch(w.word, 'english', accent);
      } catch {
        setMode('scene');
      }
    });
    return () => {
      live = false;
      if (scnTimer) clearTimeout(scnTimer);
      try {
        wg.current?.pause();
        wg.current?.close?.();
      } catch {
        /* nothing to stop */
      }
      wg.current = null;
    };
  }, [w.sense, accent]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSpeed = (v: number) => {
    setSpeed(v);
    try {
      wg.current?.setSpeed(v);
    } catch {
      /* optional */
    }
  };
  const shown = Math.min(total, MAX);
  const speedCtl = (
    <label className="spd" title="Drag to change speed">
      🐢
      <input type="range" className="spdr" min="0.5" max="1.5" step="0.25" value={speed} aria-label="Speed" onChange={(e) => onSpeed(+e.target.value)} />
      <b className="spdv">{speed}x</b>🐇
    </label>
  );

  return (
    <div className="tabbody real" ref={outer}>
      {mode === 'loading' && (
        <div className="ygload">
          <div className="spin" />
          Loading real people…
        </div>
      )}
      <div hidden={mode !== 'yg'}>
        <div ref={box}>
          <div id={boxId} />
        </div>
        <div className="ygctl">
          <span className="from">{total ? `Person ${track} of ${shown}` : `Finding people who say “${w.word}”…`}</span>
          <div className="listen ctlrow">
            <button onClick={() => wg.current?.replay()}>🔁 Again</button>
            {speedCtl}
            <button disabled={!!total && track >= shown} onClick={() => track < shown && wg.current?.next()}>
              {total && track >= shown ? "That's all for this word" : 'Next ex. ▶'}
            </button>
          </div>
        </div>
        <p className="from">Real clips from YouTube, found by YouGlish. Each video belongs to its owner and is protected by copyright.</p>
      </div>
      {mode === 'scene' && ex.length > 0 && (
        <Scene line={ex[sx % ex.length]} word={w.word} place={place} accent={accent} speed={speed} speedCtl={speedCtl} onNext={() => setSx((x) => x + 1)} accName={accName} />
      )}
    </div>
  );
}

function Avatar({ id }: { id: 'a' | 'b' }) {
  const c = id === 'a' ? { skin: '#f1c27d', hair: '#3b2a1a', top: '#0f7c8c' } : { skin: '#8d5524', hair: '#1b1b1b', top: '#f4b23a' };
  return (
    <svg className={`av av-${id}`} viewBox="0 0 80 90" aria-hidden="true">
      <rect x="14" y="58" width="52" height="32" rx="16" fill={c.top} />
      <circle cx="40" cy="36" r="22" fill={c.skin} />
      <path d="M18 32c0-16 10-22 22-22s22 6 22 22c-6-8-14-10-22-10s-16 2-22 10z" fill={c.hair} />
      <circle cx="32" cy="36" r="2.6" fill="#222" />
      <circle cx="48" cy="36" r="2.6" fill="#222" />
      <ellipse className="mouth" cx="40" cy="47" rx="6" ry="2" fill="#7a2e2e" />
    </svg>
  );
}

/** Two characters act out an example sentence, words lighting up as they are spoken (the old Wordhouse scene). */
function Scene({ line, word, place, accent, speed, speedCtl, onNext, accName }: { line: string; word: string; place: string; accent: 'us' | 'uk'; speed: number; speedCtl: React.ReactNode; onNext: () => void; accName: string }) {
  const [on, setOn] = useState(-1);
  const [talking, setTalking] = useState(false);
  const [run, setRun] = useState(0);
  const tokens = line.split(' ');
  const kw = new RegExp('^\\W*' + esc(word), 'i');
  useEffect(() => {
    let live = true;
    let timer: ReturnType<typeof setInterval> | undefined;
    const lang = accent === 'uk' ? 'en-GB' : 'en-US';
    const starts: number[] = [];
    let pos = 0;
    tokens.forEach((t) => {
      starts.push(pos);
      pos += t.length + 1;
    });
    setTalking(true);
    const fallback = () => {
      let k = 0;
      clearInterval(timer);
      timer = setInterval(() => {
        if (!live) return clearInterval(timer);
        setOn(k++);
        if (k > tokens.length) {
          clearInterval(timer);
          setTalking(false);
          setOn(-1);
        }
      }, 330);
    };
    let started = false;
    if (!('speechSynthesis' in window)) fallback();
    else {
      try {
        const u = new SpeechSynthesisUtterance(line);
        u.lang = lang;
        u.rate = 0.9 * speed;
        const v = speechSynthesis.getVoices().find((x) => x.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
        if (v) u.voice = v;
        u.onstart = () => {
          started = true;
        };
        u.onboundary = (e) => {
          if (e.name && e.name !== 'word') return;
          let k = 0;
          while (k + 1 < starts.length && starts[k + 1] <= e.charIndex) k++;
          if (live) setOn(k);
        };
        u.onend = () => {
          if (!live) return;
          setOn(-1);
          setTalking(false);
        };
        speechSynthesis.cancel();
        speechSynthesis.speak(u);
      } catch {
        fallback();
      }
      setTimeout(() => {
        if (live && !started) {
          try {
            speechSynthesis.cancel();
          } catch {
            /* ignore */
          }
          fallback();
        }
      }, 1500);
    }
    return () => {
      live = false;
      clearInterval(timer);
      try {
        speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
    };
  }, [line, run]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div>
      <div className={`scn ${talking ? 'talking' : ''}`} data-who="0">
        <span className="scn-place">📍 {place}</span>
        <div className="bubble">
          {tokens.map((t, k) => (
            <span key={k}>
              <span className={`${kw.test(t) ? 'kw' : ''} ${k === on ? 'on' : ''}`}>{t}</span>{' '}
            </span>
          ))}
        </div>
        <div className="cast">
          <Avatar id="a" />
          <Avatar id="b" />
        </div>
      </div>
      <div className="listen ctlrow">
        <button onClick={() => setRun((r) => r + 1)}>🔁 Again</button>
        {speedCtl}
        <button onClick={onNext}>Next ex. ▶</button>
      </div>
      <p className="from">
        A short {accName} scene using <b>{word}</b> in everyday speech. In the phone app, real video clips of real people will play here.
      </p>
    </div>
  );
}
