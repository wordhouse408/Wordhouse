import { useEffect, useRef } from 'react';
import { allAnswered, choose, goTo, isRight, rightCount, showFeedback, submit, type Session } from '../../engine/session';

interface Props {
  session: Session;
  onChange: (s: Session) => void;
  onAnswer?: (s: Session, index: number, correct: boolean) => void; // practice: called once per answer
  onDone: (s: Session) => void; // practice: after the last question; test: after reviewing results
  openWord?: (sense: string) => void;
  passMark?: string; // shown on tests, e.g. "80%"
}

/** One player for every question set. Practice explains at once; tests explain after submitting. */
export function QuestionPlayer({ session: s, onChange, onAnswer, onDone, openWord, passMark }: Props) {
  const q = s.questions[s.index];
  const chosen = s.answers[s.index];
  const feedback = showFeedback(s, s.index);
  const last = s.index === s.questions.length - 1;
  const now = () => new Date().toISOString();
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus(), [s.index, s.submitted]);

  const pick = (o: string) => {
    if (s.mode === 'practice' && chosen !== null) return;
    if (s.submitted) return;
    const next = choose(s, o, now());
    onChange(next);
    if (s.mode === 'practice') onAnswer?.(next, s.index, o === q.answer);
  };

  return (
    <section className="player" aria-label={s.title}>
      <div className="player-top">
        <span>
          Question {s.index + 1} of {s.questions.length}
        </span>
        {s.mode === 'test' && <span className="tag">{s.submitted ? `Result: ${rightCount(s)} of ${s.questions.length}` : `Test · pass mark ${passMark ?? ''}`}</span>}
      </div>
      <div className="bar" aria-hidden="true">
        <i style={{ width: `${((s.index + (chosen !== null ? 1 : 0)) / s.questions.length) * 100}%` }} />
      </div>
      <h2 tabIndex={-1} ref={head} className="prompt">
        {q.prompt}
      </h2>
      <div className="options" role="group" aria-label="Answers">
        {q.options.map((o) => {
          const isChosen = chosen === o;
          const cls = feedback ? (o === q.answer ? 'right' : isChosen ? 'wrong' : '') : isChosen ? 'chosen' : '';
          return (
            <button key={o} className={`option ${cls}`} aria-pressed={isChosen} onClick={() => pick(o)} disabled={(s.mode === 'practice' && chosen !== null) || s.submitted}>
              {o}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className={`feedback ${isRight(s, s.index) ? 'ok' : 'no'}`} role="status">
          {isRight(s, s.index) ? (
            <b>Correct</b>
          ) : (
            <>
              <b>The right answer is: {q.answer}</b>
              <p>{q.why}</p>
            </>
          )}
          {q.sense && openWord && (
            <button className="link" onClick={() => openWord(q.sense!)}>
              See the word card
            </button>
          )}
        </div>
      )}

      <div className="row">
        {s.mode === 'test' && s.index > 0 && (
          <button className="btn ghost" onClick={() => onChange(goTo(s, s.index - 1, now()))}>
            Back
          </button>
        )}
        <span className="grow" />
        {!last && (chosen !== null || s.submitted) && (
          <button className="btn" onClick={() => onChange(goTo(s, s.index + 1, now()))}>
            Next
          </button>
        )}
        {last && s.mode === 'practice' && chosen !== null && (
          <button className="btn" onClick={() => onDone(s)}>
            Finish
          </button>
        )}
        {last && s.mode === 'test' && !s.submitted && (
          <button className="btn" disabled={!allAnswered(s)} onClick={() => onChange(submit(s, now()))}>
            {allAnswered(s) ? 'Submit' : `Answer all ${s.questions.length} to submit`}
          </button>
        )}
        {s.mode === 'test' && s.submitted && (
          <button className="btn" onClick={() => onDone(s)}>
            See result
          </button>
        )}
      </div>
    </section>
  );
}
