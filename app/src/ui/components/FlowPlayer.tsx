import { useEffect, useRef, useState } from 'react';
import type { Word } from '../../content/types';
import { advance, answer, answered, current, isDone, progress, type Flow } from '../../engine/flow';
import type { Question } from '../../engine/session';
import { useLearner } from '../../store/learner';
import { playRight, playWrong } from '../sound';
import { canSpeak, speak } from '../speech';
import type { WordIndex } from '../useWords';

// The full-screen learning player used everywhere: one thing per screen, big answers, Check, then
// "Correct" (and on to the next) or the right answer with why. Your place is saved after every step.

interface Props {
  flow: Flow;
  ix?: WordIndex;
  onChange: (f: Flow) => void;
  onAnswer?: (q: Question, ok: boolean, firstTry: boolean, eventId: string) => void;
  onFinish: (f: Flow) => void;
  onExit: () => void;
  openWord?: (sense: string) => void;
}

const AUTO_NEXT_MS = 1100;

export function FlowPlayer({ flow: f, ix, onChange, onAnswer, onFinish, onExit, openWord }: Props) {
  const settings = useLearner((s) => s.profile.settings);
  const markKnown = useLearner((s) => s.markKnown);
  const [sel, setSel] = useState<string | null>(null);
  const step = current(f);
  const done = answered(f);
  const chosen = f.picked[f.index];
  const ok = step?.type === 'ask' && chosen !== undefined && chosen.trim().toLowerCase() === step.q.answer.trim().toLowerCase();
  const head = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    setSel(null);
    head.current?.focus();
  }, [f.index]);

  useEffect(() => {
    document.body.classList.add('in-flow');
    return () => document.body.classList.remove('in-flow');
  }, []);

  const next = () => {
    const n = advance(f);
    if (isDone(n)) onFinish(n);
    else onChange(n);
  };

  // Right answers move on by themselves; wrong answers wait so the learner can read why.
  useEffect(() => {
    if (!done || !ok) return;
    const t = setTimeout(next, AUTO_NEXT_MS);
    return () => clearTimeout(t);
  }, [done, ok, f.index]); // eslint-disable-line react-hooks/exhaustive-deps

  const check = () => {
    if (!step || step.type !== 'ask' || sel === null || done) return;
    const r = answer(f, sel);
    if (settings.sound) (r.ok ? playRight : playWrong)();
    onAnswer?.(step.q, r.ok, r.firstTry, `${f.id}:${step.of ?? f.index}`);
    onChange(r.flow);
  };

  // Keyboard: 1–4 choose, Enter checks or continues.
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (step?.type === 'ask' && !done && /^[1-9]$/.test(e.key)) {
        const o = step.q.options[Number(e.key) - 1];
        if (o) setSel(o);
      }
      if (e.key === 'Enter' && step?.type === 'ask') {
        e.preventDefault();
        if (done) next();
        else check();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  if (!step) return null;
  const word = step.type === 'teach' && step.teach.kind === 'word' ? ix?.bySense.get(step.teach.sense) : undefined;

  return (
    <div className="flow" role="dialog" aria-modal="true" aria-label={f.title}>
      <div className="flow-top">
        <button className="icon" onClick={onExit} aria-label="Leave. Your place is saved.">
          ✕
        </button>
        <div className="bar grow" role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress(f) * 100)}>
          <i style={{ width: `${progress(f) * 100}%` }} />
        </div>
        {f.combo >= 3 && <span className="combo" aria-label={`${f.combo} right in a row`}>🔥 {f.combo}</span>}
      </div>

      <div className="flow-body">
        {step.type === 'teach' && step.teach.kind === 'word' && word && (
          <TeachWord
            w={word}
            ix={ix!}
            headRef={head}
            accent={settings.accent}
            autoSpeak={settings.autoSpeak}
            more={openWord ? () => openWord(word.sense) : undefined}
          />
        )}
        {step.type === 'teach' && step.teach.kind === 'word' && !word && <p>This word is missing. Tap Continue.</p>}
        {step.type === 'teach' && step.teach.kind === 'page' && (
          <div className="teach">
            <h1 ref={head} tabIndex={-1}>
              {step.teach.title}
            </h1>
            <LearnText text={step.teach.text} />
            {step.teach.examples.length > 0 && (
              <ul className="examples big-examples">
                {step.teach.examples.map((e) => (
                  <li key={e}>
                    {e}{' '}
                    {canSpeak() && (
                      <button className="link" onClick={() => speak(e, settings.accent)} aria-label={`Hear: ${e}`}>
                        🔊
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {step.type === 'ask' && (
          <div className="ask">
            <span className="ask-label">{label(step.q)}</span>
            <h1 ref={head} tabIndex={-1} className="ask-prompt">
              {step.q.kind === 'pick-meaning' ? step.q.prompt.replace(/^What does "(.*)" mean\?$/, '$1') : step.q.prompt}
            </h1>
            {step.of !== undefined && <p className="muted">Let's try this one again.</p>}
            <div className={`answers ${step.q.options.every((o) => o.length < 22) ? 'short' : ''}`} role="radiogroup" aria-label="Answers">
              {step.q.options.map((o, i) => {
                const cls = done ? (o === step.q.answer ? 'right' : o === chosen ? 'wrong' : 'dim') : sel === o ? 'chosen' : '';
                return (
                  <button key={o} role="radio" aria-checked={sel === o || chosen === o} className={`answer ${cls}`} disabled={done} onClick={() => setSel(o)}>
                    <span className="key" aria-hidden="true">
                      {i + 1}
                    </span>
                    {o}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom: one main action, or the feedback sheet */}
      {step.type === 'teach' ? (
        <div className="flow-foot">
          {word && (
            <button
              className="btn ghost"
              onClick={() => {
                markKnown(word.sense); // familiar at most; the next question checks it
                next();
              }}
            >
              I know this word
            </button>
          )}
          <span className="grow" />
          <button className="btn big" onClick={next} autoFocus>
            {word ? 'Got it' : 'Continue'}
          </button>
        </div>
      ) : done ? (
        <div className={`sheet ${ok ? 'ok' : 'no'}`} role="status" aria-live="assertive">
          <div className="sheet-in">
            {ok ? (
              <b className="sheet-title">✓ Correct{f.combo >= 3 ? ` · ${f.combo} in a row` : ''}</b>
            ) : (
              <>
                <b className="sheet-title">Right answer: {step.q.answer}</b>
                <p>{step.q.why}</p>
              </>
            )}
            <div className="row">
              {step.q.sense && openWord && !ok && (
                <button className="link" onClick={() => openWord(step.q.sense!)}>
                  Open the word card
                </button>
              )}
              <span className="grow" />
              <button className="btn big" onClick={next}>
                Continue
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flow-foot">
          <span className="grow" />
          <button className="btn big" disabled={sel === null} onClick={check}>
            Check
          </button>
        </div>
      )}
    </div>
  );
}

function label(q: Question): string {
  switch (q.kind) {
    case 'pick-meaning':
      return 'What does it mean?';
    case 'fill-gap':
      return 'Fill the gap';
    case 'pick-word':
      return 'Which word is it?';
    case 'best-word':
      return 'Which word fits best?';
    case 'lesson':
      return 'Choose the right answer';
    default:
      return 'Choose';
  }
}

/** Teach one word: sound, meaning in plain words, the word in a sentence, a memory story, and close words. */
function TeachWord({ w, ix, headRef, accent, autoSpeak, more }: { w: Word; ix: WordIndex; headRef: React.RefObject<HTMLHeadingElement>; accent: 'us' | 'uk'; autoSpeak: boolean; more?: () => void }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
    if (autoSpeak && canSpeak()) speak(w.word, accent);
  }, [w.sense]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = ix.nuance.get(w.nuance);
  const close = set?.words.filter((x) => x.word.toLowerCase() !== w.word.toLowerCase()).slice(0, 3) ?? [];
  const me = set?.words.find((x) => x.word.toLowerCase() === w.word.toLowerCase());
  const story = storyOf(w.origin);
  return (
    <div className="teach">
      <span className="ask-label">New word</span>
      <div className="tw-head">
        <h1 ref={headRef} tabIndex={-1} className="tw-word">
          {w.word}
        </h1>
        {canSpeak() && (
          <button className="sound" onClick={() => speak(w.word, accent)} aria-label={`Hear ${w.word}`}>
            🔊
          </button>
        )}
      </div>
      <p className="tw-pos">{w.pos}</p>
      <p className="tw-meaning">{w.meaning}</p>
      <p className="tw-example">
        <Highlight text={w.examples[0]} word={w.word} />{' '}
        {canSpeak() && (
          <button className="link" onClick={() => speak(w.examples[0], accent)} aria-label="Hear the sentence">
            🔊
          </button>
        )}
      </p>
      {story && (
        <p className="tw-story">
          <b>Word story</b> {story}
        </p>
      )}
      {close.length > 0 && (
        <div className="tw-close">
          <button className="link" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? '▾' : '▸'} Close words: {close.map((x) => x.word).join(', ')}
          </button>
          {open && (
            <ul>
              {me && (
                <li>
                  <b>{me.word}</b>: {me.when}
                </li>
              )}
              {close.map((x) => (
                <li key={x.word}>
                  <b>{x.word}</b>: {x.when}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {more && (
        <button className="link" onClick={more}>
          More about this word
        </button>
      )}
    </div>
  );
}

/** First one or two sentences of the origin, as a short story to remember the word by. */
function storyOf(origin: string): string {
  if (!origin) return '';
  const parts = origin.match(/[^.!?]+[.!?]+/g) ?? [origin];
  let s = parts[0];
  if (s.length < 70 && parts[1]) s += parts[1];
  return s.trim();
}

function Highlight({ text, word }: { text: string; word: string }) {
  const stem = word.toLowerCase().slice(0, Math.max(3, word.length - 2));
  const re = new RegExp(`(\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\w*)`, 'i');
  const m = text.match(re);
  if (!m || m.index === undefined) return <>“{text}”</>;
  return (
    <>
      “{text.slice(0, m.index)}
      <mark>{m[0]}</mark>
      {text.slice(m.index + m[0].length)}”
    </>
  );
}

/** Lesson text: "Why…?" lines become tip boxes, "a → b" lines become rows, the rest are paragraphs. */
export function LearnText({ text }: { text: string }) {
  return (
    <div className="learntext">
      {text.split('\n').map((l, i) => {
        if (/^Why\b/.test(l)) {
          const [q, ...rest] = l.split('?');
          return (
            <p key={i} className="tip">
              <b>💡 {q}?</b> {rest.join('?').trim()}
            </p>
          );
        }
        if (l.includes(' → ')) {
          const [a, ...b] = l.split(' → ');
          return (
            <div key={i} className="rrow">
              <b>{a}</b>
              <span aria-hidden="true">→</span>
              <span>{b.join(' → ')}</span>
            </div>
          );
        }
        return <p key={i}>{l}</p>;
      })}
    </div>
  );
}
