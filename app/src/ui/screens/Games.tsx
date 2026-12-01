import { missionsFor } from '../../engine/mission';
import { useEffect, useRef, useState } from 'react';
import { useContent } from '../../content/load';
import { isDone, score, startFlow, type Flow } from '../../engine/flow';
import { rng, wordQuestion } from '../../engine/questions';
import { shuffle, type Question } from '../../engine/session';
import { useLearner } from '../../store/learner';
import { Finish } from '../components/Finish';
import { FlowPlayer } from '../components/FlowPlayer';
import { playRight, playWrong } from '../sound';
import { go, href, type Route } from '../router';
import type { WordIndex } from '../useWords';
import { MINI_GAMES, MiniGame, type MiniGameId } from './MiniGames';

// Games pay coins for right answers. Speed games never count toward mastery (only careful answers do).

const COINS_PER_RIGHT = 2;

export function Games({ index: ix, route }: { index: WordIndex; route: Route }) {
  const old = useContent('games.json');
  const id = route.path[1];
  if (id === 'rush') return <WordRush ix={ix} mission={route.query.m} />;
  if (id === 'which-fits') return <WhichFits ix={ix} />;
  if ((MINI_GAMES as readonly string[]).includes(id)) return <MiniGame id={id as MiniGameId} ix={ix} />;
  return (
    <>
      <h1>Games</h1>
      <p className="lead">Quick games to warm up and earn coins for your house.</p>
      <div className="game-grid">
        <a className="game-card g1" href={href(['games', 'rush'])}>
          <span className="gc-icon" aria-hidden="true">
            ⚡
          </span>
          <b>Word Rush</b>
          <span>60 seconds. How many meanings can you match?</span>
        </a>
        <a className="game-card g2" href={href(['games', 'which-fits'])}>
          <span className="gc-icon" aria-hidden="true">
            ⚖️
          </span>
          <b>Which fits?</b>
          <span>Real situations. Pick the one word that fits best.</span>
        </a>
      </div>
      {old.data && (
        <>
          <h2>More games</h2>
          <div className="game-grid">
            {old.data.map((g) => (
              <a key={g.id} className="game-card" href={href(['games', g.id])} style={{ ['--gc' as string]: g.color }}>
                <span className="gc-icon" aria-hidden="true">
                  {g.icon}
                </span>
                <b>{g.name}</b>
                <span>{g.desc}</span>
              </a>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/** Word Rush: 60 seconds of quick meaning matches from words you have met (or Starter words). */
function WordRush({ ix, mission }: { ix: WordIndex; mission?: string }) {
  const p = useLearner((s) => s.profile);
  const reward = useLearner((s) => s.reward);
  const sound = p.settings.sound;
  const [state, setState] = useState<'ready' | 'play' | 'over'>('ready');
  const [left, setLeft] = useState(60);
  const [q, setQ] = useState<Question | null>(null);
  const [right, setRight] = useState(0);
  const [total, setTotal] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'no' | null>(null);
  const seed = useRef(String(Date.now()));
  const n = useRef(0);
  const best = Number((() => {
    try {
      return localStorage.getItem('skillmansion-rush-best') ?? '0';
    } catch {
      return '0';
    }
  })());
  const met = ix.words.filter((w) => p.words[w.sense]);
  // Played from a mission (Play button): only that mission's words.
  const md = mission ? ix.districtById.get(mission.split('/')[0]) : undefined;
  const mWords = md ? (missionsFor(md, ix.words).find((x) => x.id === mission)?.senses ?? []).map((s) => ix.bySense.get(s)!).filter(Boolean) : [];
  const pool = mWords.length ? mWords : met.length >= 12 ? met : ix.words.filter((w) => w.level === 'starter' || w.level === 'basic');
  const leave = () => (md ? go(['learn', 'vocab', md.level]) : go(['games']));

  const nextQ = () => {
    const r = rng(`${seed.current}:${n.current++}`);
    const w = pool[Math.floor(r() * pool.length)];
    setQ(wordQuestion(w, 'pick-meaning', ix.words, `${seed.current}:${n.current}`));
  };
  useEffect(() => {
    if (state !== 'play') return;
    if (left <= 0) {
      setState('over');
      try {
        if (right > best) localStorage.setItem('skillmansion-rush-best', String(right));
      } catch {
        /* best score is optional */
      }
      return;
    }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [state, left]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (o: string) => {
    if (!q) return;
    const ok = o === q.answer;
    setTotal(total + 1);
    if (ok) {
      setRight(right + 1);
      reward(`rush:${seed.current}:${n.current}`, { coins: COINS_PER_RIGHT });
    }
    if (sound) (ok ? playRight : playWrong)();
    setFlash(ok ? 'ok' : 'no');
    setTimeout(() => setFlash(null), 250);
    nextQ();
  };

  return (
    <div className="flow" role="dialog" aria-modal="true" aria-label="Word Rush">
      <div className="flow-top">
        <button className="icon" onClick={leave} aria-label="Leave the game">
          ✕
        </button>
        <div className="bar grow" aria-hidden="true">
          <i style={{ width: `${(left / 60) * 100}%` }} />
        </div>
        <span className="combo">⏱ {left}s</span>
      </div>
      <div className={`flow-body ${flash ? `flash-${flash}` : ''}`}>
        {state === 'ready' && (
          <div className="center">
            <div className="fin-emoji">⚡</div>
            <h1>Word Rush</h1>
            <p className="lead">60 seconds. Tap the right meaning as fast as you can. {COINS_PER_RIGHT} coins for each right answer.</p>
            {best > 0 && <p className="muted">Your best: {best}</p>}
            <button
              className="btn big"
              onClick={() => {
                setState('play');
                setLeft(60);
                setRight(0);
                setTotal(0);
                nextQ();
              }}
            >
              Go!
            </button>
          </div>
        )}
        {state === 'play' && q && (
          <div className="ask">
            <span className="ask-label">
              {right} right · tap the meaning
            </span>
            <h1 className="ask-prompt">{q.prompt.replace(/^What does "(.*)" mean\?$/, '$1')}</h1>
            <div className="answers">
              {q.options.map((o) => (
                <button key={o} className="answer" onClick={() => pick(o)}>
                  {o}
                </button>
              ))}
            </div>
          </div>
        )}
        {state === 'over' && (
          <div className="center">
            <div className="fin-emoji">{right > best ? '🏆' : '🎉'}</div>
            <h1>{right > best ? 'New best!' : "Time's up!"}</h1>
            <div className="fin-stats">
              <div className="stat">
                <b>{right}</b>
                <span>right</span>
              </div>
              <div className="stat">
                <b>{total ? Math.round((right / total) * 100) : 0}%</b>
                <span>accuracy</span>
              </div>
              <div className="stat">
                <b>🪙 +{right * COINS_PER_RIGHT}</b>
                <span>coins</span>
              </div>
            </div>
            <div className="row center-row">
              <button className="btn ghost" onClick={leave}>
                {md ? 'Back to the level' : 'Games'}
              </button>
              <button className="btn big" onClick={() => setState('ready')}>
                Play again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const FITS_REF = 'game:which-fits';

/** Which fits? 10 real situations from the close-word tables. Each wrong answer explains the difference. */
function WhichFits({ ix }: { ix: WordIndex }) {
  const p = useLearner((s) => s.profile);
  const putFlow = useLearner((s) => s.putFlow);
  const endFlow = useLearner((s) => s.endFlow);
  const reward = useLearner((s) => s.reward);
  const [done, setDone] = useState<Flow | null>(null);
  const flow = p.flows[FITS_REF];
  const start = () => {
    const now = new Date().toISOString();
    const rand = rng(now);
    const sets = shuffle([...ix.nuance.values()].filter((s) => s.picks.length && s.words.length >= 2), rand).slice(0, 10);
    const steps = sets.map((s, i) => {
      const pk = s.picks[Math.floor(rand() * s.picks.length)];
      const me = s.words.find((w) => w.word === pk.answer)!;
      const others = shuffle(s.words.filter((w) => w !== me), rand).slice(0, 3);
      const q: Question = {
        id: `${FITS_REF}:${now}:${i}`,
        kind: 'best-word',
        prompt: pk.situation,
        options: shuffle([me.word, ...others.map((o) => o.word)], rand),
        answer: me.word,
        why: `${pk.why} ${others.map((o) => `${o.word}: ${o.when}`).join(' ')}`,
      };
      return { type: 'ask' as const, q };
    });
    putFlow(startFlow({ id: `${FITS_REF}:${now}`, title: 'Which fits?', ref: FITS_REF, mode: 'check', steps }, now, p.wallet.earned));
  };
  if (done) {
    const sc = score(done);
    return <Finish flow={done} title={sc.right === sc.total ? 'Perfect!' : 'Nice work!'} note={`${sc.right} of ${sc.total} right.`} primary={{ label: 'Play again', go: () => (setDone(null), start()) }} secondary={{ label: 'Games', go: () => (setDone(null), go(['games'])) }} />;
  }
  if (!flow) {
    return (
      <div className="lesson-intro">
        <span className="icon-hero" aria-hidden="true">
          ⚖️
        </span>
        <h1>Which fits?</h1>
        <p className="lead">10 real situations. Choose the one word that fits best. Wrong answers show why the others don't fit.</p>
        <button className="btn big" onClick={start}>
          Start
        </button>
      </div>
    );
  }
  const finish = (f: Flow) => {
    endFlow(FITS_REF);
    setDone(f);
  };
  if (isDone(flow)) return <Finish flow={flow} primary={{ label: 'Continue', go: () => finish(flow) }} />;
  return (
    <FlowPlayer
      flow={flow}
      ix={ix}
      onChange={putFlow}
      onAnswer={(q, ok, firstTry) => ok && firstTry && reward(`${q.id}:right`, { coins: 5, xp: 5 })}
      onExit={() => go(['games'])}
      onFinish={finish}
    />
  );
}
