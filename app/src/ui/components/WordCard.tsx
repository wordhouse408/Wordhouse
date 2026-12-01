import { Pron } from './Pron';
import { useEffect, useRef, useState } from 'react';
import { useContent } from '../../content/load';
import type { Word } from '../../content/types';
import { BRICK_LABEL, newRecord } from '../../engine/mastery';
import { useLearner } from '../../store/learner';
import { canSpeak, speak } from '../speech';
import { Origin } from './Origin';
import { RealPeople } from './RealPeople';

type Tab = 'meaning' | 'compare' | 'alt' | 'origin' | 'real';
const TONE_WORDS = ['very weak', 'weak', 'mild', 'neutral', 'strong', 'very strong'];

interface Props {
  word: Word;
  district?: string;
  position?: { index: number; total: number };
  onNext?: () => void;
  onClose?: () => void; // shown as an overlay when set
}

/** The one word card used everywhere. Meaning, sound and an example are visible at once; the rest is one tap away. */
export function WordCard({ word: w, district, position, onNext, onClose }: Props) {
  const accent = useLearner((s) => s.profile.settings.accent);
  const record = useLearner((s) => s.profile.words[w.sense]) ?? newRecord();
  const marked = useLearner((s) => s.profile.bookmarks.includes(w.sense));
  const toggle = useLearner((s) => s.toggleBookmark);
  const discover = useLearner((s) => s.discover);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    discover(w.sense);
  }, [w.sense, discover]);
  useEffect(() => {
    if (!onClose) return;
    close.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const body = (
    <article className="wordcard" aria-labelledby={`w-${w.id}`}>
      <div className="wc-top">
        <span className="muted">
          {cap(w.level)}
          {district ? ` · ${district}` : ''}
          {position ? ` · ${position.index + 1} of ${position.total}` : ''}
        </span>
        {onClose && (
          <button ref={close} className="icon" onClick={onClose} aria-label="Close the word card and go back">
            ✕
          </button>
        )}
      </div>
      <h2 id={`w-${w.id}`} className="headword">
        {w.word}
      </h2>
      <div className="wc-sub">
        <span>{w.pos}</span>
        <Pron w={w} accent={accent} />
        {canSpeak() && (
          <>
            <button className="chip" onClick={() => speak(w.word, 'us')} aria-label={`Hear ${w.word} in American English`}>
              🇺🇸 American
            </button>
            <button className="chip" onClick={() => speak(w.word, 'uk')} aria-label={`Hear ${w.word} in British English`}>
              🇬🇧 British
            </button>
          </>
        )}
        <span className={`brick b-${record.state}`}>{BRICK_LABEL[record.state]}</span>
      </div>
      <p className="meaning">{w.meaning}</p>
      <p className="example">
        “{w.examples[0]}”{' '}
        {canSpeak() && (
          <button className="link" onClick={() => speak(w.examples[0], accent)} aria-label="Hear the example">
            🔊
          </button>
        )}
      </p>

      <WordTabs w={w} />

      <div className="row wc-actions">
        <button className={`btn ghost ${marked ? 'on' : ''}`} aria-pressed={marked} onClick={() => toggle(w.sense)}>
          {marked ? '★ In My words' : '☆ Save to My words'}
        </button>
        <span className="grow" />
        {onNext && (
          <button className="btn" onClick={onNext}>
            Next word →
          </button>
        )}
      </div>
    </article>
  );

  if (!onClose) return body;
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={`Word card: ${w.word}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      {body}
    </div>
  );
}

/** Meaning, Compare and Origin tabs for a word: on the word card and on the learning screen, as on the original card. */
export function WordTabs({ w }: { w: Word }) {
  // Order (Shaik, 1 Dec): Meaning, Origin, Synonyms (how each differs), Alternatives, Videos. Meaning opens first.
  const hasSyn = w.synonyms.length > 0 || !!w.nuance;
  const hasAlt = w.alternatives.length > 0;
  const [tab, setTab] = useState<Tab>('meaning');
  useEffect(() => setTab('meaning'), [w.sense]);
  const hasOrigin = !!(w.origin || w.from || w.originDetail);
  const tabs: [Tab, string][] = [
    ['meaning', 'Meaning'],
    ...(hasOrigin ? [['origin', 'Origin'] as [Tab, string]] : []),
    ...(hasSyn ? [['compare', 'Synonyms'] as [Tab, string]] : []),
    ...(hasAlt ? [['alt', 'Alternatives'] as [Tab, string]] : []),
    ['real', '🎬 Videos'],
  ];
  return (
    <>
      {tabs.length > 1 && (
        <div className="tabs" role="tablist" aria-label="More about this word">
          {tabs.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>
      )}
      <div role="tabpanel">
        {tab === 'meaning' && <MeaningTab w={w} />}
        {tab === 'compare' && <CompareTab w={w} />}
        {tab === 'alt' && <AltTab w={w} />}
        {tab === 'origin' && <OriginTab w={w} />}
        {tab === 'real' && <RealPeople w={w} />}
      </div>

    </>
  );
}

function MeaningTab({ w }: { w: Word }) {
  return (
    <div className="tabbody">
      {w.examples.length > 1 && (
        <>
          <h3>More examples</h3>
          <ul className="examples">
            {w.examples.slice(1).map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </>
      )}
      {w.collocation && (
        <>
          <h3>Natural combinations</h3>
          <p>{w.collocation}</p>
        </>
      )}
      {w.uk.length > 0 && (
        <>
          <h3>Examples in British English</h3>
          <ul>{w.uk.map((u, i) => <li key={i}>{String(u)}</li>)}</ul>
        </>
      )}
      {w.opposite && (
        <p>
          <b>Opposite:</b> {w.opposite}
        </p>
      )}
    </div>
  );
}

function CompareTab({ w }: { w: Word }) {
  const n = useContent('nuance.json');
  const set = n.data?.find((s) => s.id === w.nuance);
  return (
    <div className="tabbody">
      {w.nuance && n.loading && <p className="muted">Loading the comparison…</p>}
      {w.nuance && n.error && <p className="muted">The comparison could not load. Your progress is safe.</p>}
      {set ? (
        <>
          <h3>Words like this: {set.idea}</h3>
          <div className="nuance">
            {set.words.map((x) => (
              <div key={x.word} className={`nu ${x.word.toLowerCase() === w.word.toLowerCase() ? 'nu-me' : ''}`}>
                <div className="nu-head">
                  <b>{x.word}</b>
                  <span className="strength" aria-label={`Strength ${x.strength} of 5, ${TONE_WORDS[x.strength] ?? ''}`}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <i key={i} className={i <= x.strength ? 'on' : ''} />
                    ))}
                  </span>
                  <span className="tag">{x.tone}</span>
                </div>
                <p>{x.when}</p>
                <p className="muted">“{x.example}”</p>
              </div>
            ))}
          </div>
          {set.picks.length > 0 && <Picks picks={set.picks} />}
          {w.synonyms.some((x) => !set.words.some((y) => y.word.toLowerCase() === x.word.toLowerCase())) && (
            <>
              <h3>More close words</h3>
              <ul>
                {w.synonyms
                  .filter((x) => !set.words.some((y) => y.word.toLowerCase() === x.word.toLowerCase()))
                  .map((x) => (
                    <li key={x.word}>
                      <b>{x.word}</b>
                      {x.note ? `: ${x.note}` : ''}
                    </li>
                  ))}
              </ul>
            </>
          )}
        </>
      ) : (
        w.synonyms.length > 0 && (
          <>
            <h3>Close words</h3>
            <ul>
              {w.synonyms.map((s) => (
                <li key={s.word}>
                  <b>{s.word}</b>
                  {s.note ? `: ${s.note}` : ''}
                </li>
              ))}
            </ul>
          </>
        )
      )}
    </div>
  );
}

function AltTab({ w }: { w: Word }) {
  return (
    <div className="tabbody">
      <h3>Other ways to say it</h3>
      <ul>
        {(w.alternatives as [string, string][]).map(([a, note]) => (
          <li key={a}>
            <b>{a}</b>
            {note ? `: ${note}` : ''}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "Which word fits?" situations from the comparison table, with the why after each pick. */
function Picks({ picks }: { picks: { situation: string; answer: string; why: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <h3>Which word fits?</h3>
      <ul className="picks">
        {picks.map((p, i) => (
          <li key={i}>
            <p>{p.situation}</p>
            {open === i ? (
              <p>
                <b>{p.answer}</b>: {p.why}
              </p>
            ) : (
              <button className="link" onClick={() => setOpen(i)}>
                Show the best word
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function OriginTab({ w }: { w: Word }) {
  return (
    <div className="tabbody">
      <Origin w={w} />
    </div>
  );
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
