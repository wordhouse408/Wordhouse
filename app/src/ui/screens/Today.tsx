import { useState } from 'react';
import { today } from '../../engine/dates';
import { isDue, type QuestionKind } from '../../engine/mastery';
import { wordQuestion } from '../../engine/questions';
import { rightCount, startSession } from '../../engine/session';
import { useLearner } from '../../store/learner';
import { QuestionPlayer } from '../components/QuestionPlayer';
import { nextMission } from '../progress';
import { href, withWord, useRoute } from '../router';
import type { WordIndex } from '../useWords';

const REVIEW_MAX = 20;
const REVIEW_REF = 'review';

export function Today({ index: ix }: { index: WordIndex }) {
  const p = useLearner((s) => s.profile);
  const putSession = useLearner((s) => s.putSession);
  const endSession = useLearner((s) => s.endSession);
  const answerWord = useLearner((s) => s.answerWord);
  const route = useRoute();
  const [done, setDone] = useState<{ right: number; total: number } | null>(null);
  const d = today();
  const due = Object.entries(p.words)
    .filter(([s, r]) => isDue(r, d) && ix.bySense.has(s))
    .sort((a, b) => a[1].step - b[1].step)
    .map(([s]) => ix.bySense.get(s)!);
  const review = Object.values(p.sessions).find((s) => s.ref === REVIEW_REF);
  const runs = Object.values(p.runs);
  const next = nextMission(p, ix);
  const goal = p.settings.dailyGoal;
  const right = p.daily.day === d ? p.daily.right : 0;

  if (review) {
    return (
      <>
        <h1>Review</h1>
        <QuestionPlayer
          session={review}
          onChange={putSession}
          openWord={(s) => (location.hash = withWord(route, s))}
          onAnswer={(s, i, ok) => answerWord(s.questions[i].sense!, s.questions[i].kind as QuestionKind, ok, `${s.id}:${i}`)}
          onDone={(s) => {
            setDone({ right: rightCount(s), total: s.questions.length });
            endSession(s.id);
          }}
        />
      </>
    );
  }

  const startReview = () => {
    const id = `review:${Date.now()}`;
    const qs = due.slice(0, REVIEW_MAX).map((w, i) => wordQuestion(w, i % 2 ? 'pick-word' : 'fill-gap', ix.words, `${id}:${w.sense}`));
    putSession(startSession({ id, title: 'Review', mode: 'practice', ref: REVIEW_REF, questions: qs }, new Date().toISOString()));
    setDone(null);
  };

  return (
    <>
      <h1>Today</h1>
      {done && (
        <div className="card result ok" role="status">
          <b>Review done: {done.right} of {done.total} right.</b> Words you missed come back until you get them right.
        </div>
      )}
      {runs.length > 0 ? (
        runs.map((r) => {
          const dist = ix.districtById.get(r.mission.district);
          return (
            <a key={r.id} className="card hero" href={href(['learn', 'vocab', dist?.level ?? '', r.mission.district, 'm', String(r.mission.n)])}>
              <span className="muted">Continue learning</span>
              <b>{r.title}</b>
              <span>
                {r.phase === 'final' ? 'Final challenge' : `Round ${r.chunk + 1} · ${r.phase === 'learn' ? 'learning' : 'practice'}`} · {r.mission.senses.length} words
              </span>
            </a>
          );
        })
      ) : next ? (
        <a className="card hero" href={href(['learn', 'vocab', next.level, next.district.id, 'm', String(next.mission.n)])}>
          <span className="muted">Next mission</span>
          <b>
            {ix.levels.find((l) => l.id === next.level)?.title} · {next.district.title} · Mission {next.mission.n}
          </b>
          <span>{next.mission.senses.length} new words</span>
        </a>
      ) : (
        <div className="card hero">
          <b>Every open mission is done.</b>
          <span>Take a fast-track test in Vocabulary to open the next level.</span>
        </div>
      )}
      <div className="grid">
        <div className="card">
          <b>Review due words</b>
          <p className="muted">{due.length ? `${due.length} word${due.length === 1 ? '' : 's'} due today${due.length > REVIEW_MAX ? ` (${REVIEW_MAX} at a time)` : ''}.` : 'Nothing is due. Words come back tomorrow, in a week, then 1, 3, 6 and 12 months.'}</p>
          {due.length > 0 && (
            <button className="btn" onClick={startReview}>
              Start review
            </button>
          )}
        </div>
        <div className="card">
          <b>Daily goal</b>
          <p className="muted">
            {Math.min(right, goal)} of {goal} right answers today
          </p>
          <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(right, goal)} aria-label="Daily goal">
            <i style={{ width: `${Math.min(1, right / goal) * 100}%` }} />
          </div>
          <p className="muted">🔥 {p.streak.count} day streak · best {p.streak.best}</p>
        </div>
        <a className="card" href="#/learn/lessons">
          <b>Lessons</b>
          <p className="muted">Grammar, accents, phrasal verbs and more.</p>
        </a>
      </div>
    </>
  );
}
