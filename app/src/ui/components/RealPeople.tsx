import { useEffect, useRef, useState } from 'react';
import type { Word } from '../../content/types';
import { useLearner } from '../../store/learner';

// Real people saying the word: short YouTube clips found by YouGlish, as on the original Wordhouse card.
// Each person's clip plays on past the word, so you see what they mean. Next person = a different example. Up to 4.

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
function loadYG(): Promise<boolean> {
  if (ygLoad) return ygLoad;
  ygLoad = new Promise<boolean>((res) => {
    if (window.YG?.Widget) return res(true);
    window.onYouglishAPIReady = () => res(true);
    const sc = document.createElement('script');
    sc.src = 'https://youglish.com/public/emb/widget.js';
    sc.async = true;
    sc.onerror = () => res(false);
    document.head.appendChild(sc);
    setTimeout(() => res(!!window.YG?.Widget), 15000); // phones on slow networks need longer
  }).then((ok) => {
    if (!ok) ygLoad = null;
    return ok;
  });
  return ygLoad;
}

const MAX = 6;

export function RealPeople({ w }: { w: Word }) {
  const accent = useLearner((s) => s.profile.settings.accent);
  const [state, setState] = useState<'loading' | 'ready' | 'none' | 'failed'>('loading');
  const [track, setTrack] = useState(1);
  const [total, setTotal] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [tries, setTries] = useState(0);
  const wg = useRef<YGWidget | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const boxId = `yg-${w.id}`;

  useEffect(() => {
    let live = true;
    setState('loading');
    setTrack(1);
    loadYG().then((ok) => {
      if (!live) return;
      if (!ok || !window.YG) return setState('failed');
      const width = Math.min(640, box.current?.clientWidth ?? 360);
      wg.current = new window.YG.Widget(boxId, {
        width,
        autoStart: 1,
        components: 8,
        captionSize: 18,
        restrictionMode: 1,
        events: {
          onFetchDone: (e: { totalResult?: number }) => {
            const t = e?.totalResult ?? 0;
            setTotal(Math.min(t, MAX));
            setState(t ? 'ready' : 'none');
          },
          onVideoChange: (e: { trackNumber?: number }) => setTrack(e?.trackNumber ?? 1),
          // No auto-stop (Shaik, 1 Dec): the clip keeps playing so you hear the whole idea around the word.
        },
      });
      wg.current.fetch(w.word, 'english', accent);
    });
    return () => {
      live = false;
      try {
        wg.current?.pause();
        wg.current?.close?.();
      } catch {
        /* nothing to stop */
      }
      wg.current = null;
    };
  }, [w.sense, accent, tries]); // eslint-disable-line react-hooks/exhaustive-deps

  const slower = () => {
    const s = speed === 1 ? 0.75 : 1;
    setSpeed(s);
    try {
      wg.current?.setSpeed(s);
    } catch {
      /* speed is optional */
    }
  };
  const link = `https://youglish.com/pronounce/${encodeURIComponent(w.word)}/english/${accent}`;
  // More real videos on YouTube itself, as on the old Wordhouse card.
  const yt = `https://www.youtube.com/results?search_query=${encodeURIComponent(`"${w.word}" meaning examples in a sentence`)}`;
  const ytBtn = (
    <a className="btn yt-btn" href={yt} target="_blank" rel="noreferrer">
      ▶ More videos with “{w.word}” on YouTube
    </a>
  );

  return (
    <div className="tabbody real">
      {state === 'loading' && <p className="muted">Finding real people who say “{w.word}”…</p>}
      <div ref={box} className="yg-box" hidden={state === 'failed' || state === 'none'}>
        <div id={boxId} />
      </div>
      {state === 'ready' && (
        <div className="row yg-ctl">
          <button className="btn ghost" onClick={() => wg.current?.replay()}>
            🔁 Again
          </button>
          <button className="btn ghost" onClick={slower}>
            {speed === 1 ? '🐢 Slower' : '▶ Normal speed'}
          </button>
          <button className="btn ghost" disabled={track >= total} onClick={() => wg.current?.next()}>
            {track >= total ? "That's all" : 'Next person ▶'}
          </button>
          <span className="muted">
            Person {track} of {total}
          </span>
        </div>
      )}
      {state === 'none' && <p className="muted">No short clips found for “{w.word}” yet. Watch it on YouTube below.</p>}
      {state === 'failed' && (
        <p className="muted">
          The video clips could not load on this connection.{' '}
          <button className="btn ghost" onClick={() => setTries((t) => t + 1)}>
            ↻ Try again
          </button>{' '}
          <a href={link} target="_blank" rel="noreferrer">
            Watch real people say “{w.word}” on YouGlish
          </a>
          .
        </p>
      )}
      {ytBtn}
      <p className="muted small">YouTube clips of real people using the word in context (found by YouGlish). Tap Next person for a different example. {accent === 'uk' ? 'British' : 'American'} speakers first.</p>
    </div>
  );
}
