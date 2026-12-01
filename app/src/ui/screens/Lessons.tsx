import { useState } from 'react';
import { useContent } from '../../content/load';
import type { LessonCourse, LessonTopic } from '../../content/types';
import { passMark, scoreTest, type TestResult } from '../../engine/assessment';
import { lessonQuestions } from '../../engine/questions';
import { rightCount, startSession } from '../../engine/session';
import { useLearner } from '../../store/learner';
import { Crumbs, type Crumb } from '../components/Crumbs';
import { QuestionPlayer } from '../components/QuestionPlayer';
import { ErrorBox, Loading } from '../components/Status';
import { href, type Route } from '../router';
import { canSpeak, speak } from '../speech';

// Every lesson course from the current app (grammar, sentences, pronunciation, phrasal verbs, mistakes,
// spelling, writing, accents, Say it better), kept word for word, played in the shared player.

export function Lessons({ route }: { route: Route }) {
  const c = useContent('lessons.json');
  if (c.error) return <ErrorBox message={c.error} retry={c.retry} />;
  if (!c.data) return <Loading what="Loading lessons" />;
  const [, , cid, tid] = route.path;
  const course = c.data.find((x) => x.id === cid);
  if (!cid) return <CourseList courses={c.data} />;
  if (!course) return <ErrorBox message="This course does not exist." />;
  const topic = course.topics.find((t) => t.id === tid);
  if (!tid) return <CourseView course={course} />;
  if (!topic) return <ErrorBox message="This lesson does not exist." />;
  return <Lesson course={course} topic={topic} route={route} />;
}

const base: Crumb[] = [{ label: 'Learn', path: ['learn'] }];

export function CourseList({ courses }: { courses: LessonCourse[] }) {
  const lessons = useLearner((s) => s.profile.lessons);
  return (
    <>
      <Crumbs items={[...base, { label: 'Lessons' }]} />
      <h1>Lessons</h1>
      <div className="grid">
        {courses.map((c) => (
          <a key={c.id} className="card tile" href={href(['learn', 'lessons', c.id])}>
            <span className="icon-big" aria-hidden="true">
              {c.icon}
            </span>
            <b>{c.title}</b>
            <span className="muted">
              {c.topics.filter((t) => lessons[`${c.id}/${t.id}`]?.passed).length} of {c.topics.length} lessons passed
            </span>
          </a>
        ))}
      </div>
    </>
  );
}

function CourseView({ course: c }: { course: LessonCourse }) {
  const lessons = useLearner((s) => s.profile.lessons);
  const byId = new Map(c.topics.map((t) => [t.id, t]));
  return (
    <>
      <Crumbs items={[...base, { label: 'Lessons', path: ['learn', 'lessons'] }, { label: c.title }]} />
      <h1>
        <span aria-hidden="true">{c.icon}</span> {c.title}
      </h1>
      <p className="lead">{c.desc}</p>
      {c.units.map((u) => (
        <section key={u.title} className="unit">
          <h2>{u.title}</h2>
          <ul className="lessonlist">
            {u.topics.map((id) => {
              const t = byId.get(id);
              if (!t) return null;
              const r = lessons[`${c.id}/${t.id}`];
              return (
                <li key={id}>
                  <a href={href(['learn', 'lessons', c.id, t.id])}>
                    <span aria-hidden="true">{t.icon}</span> <b>{t.title}</b>
                    <span className="muted"> · {t.qs.length} questions</span>
                  </a>
                  {r?.passed ? <span className="tag ok">Passed {Math.round(r.best * 100)}%</span> : r ? <span className="tag">Best {Math.round(r.best * 100)}%</span> : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

function Lesson({ course: c, topic: t, route }: { course: LessonCourse; topic: LessonTopic; route: Route }) {
  const p = useLearner((s) => s.profile);
  const putSession = useLearner((s) => s.putSession);
  const endSession = useLearner((s) => s.endSession);
  const recordLesson = useLearner((s) => s.recordLesson);
  const [result, setResult] = useState<TestResult | null>(null);
  const key = `${c.id}/${t.id}`;
  const ref = `lesson:${key}`;
  const session = Object.values(p.sessions).find((s) => s.ref === ref);
  const step = route.query.step ? Number(route.query.step) : 0; // 0 = intro, 1..n = learn pages
  const crumbs: Crumb[] = [...base, { label: 'Lessons', path: ['learn', 'lessons'] }, { label: c.title, path: ['learn', 'lessons', c.id] }, { label: t.title }];
  const accent = p.settings.accent;

  if (result) {
    return (
      <>
        <Crumbs items={crumbs} />
        <div className={`card result ${result.passed ? 'ok' : ''}`} role="status">
          <h1>{result.passed ? 'Passed' : 'Not yet'}</h1>
          <p className="big">
            {result.right} of {result.total} right ({Math.round(result.score * 100)}%)
          </p>
          <p>{result.passed ? 'Well done. This lesson is marked as passed.' : `You need ${passMark('mission')}. Read the lesson again or try once more.`}</p>
          <div className="row">
            <a className="btn" href={href(['learn', 'lessons', c.id])}>
              Back to {c.title}
            </a>
            {!result.passed && (
              <button className="btn ghost" onClick={() => setResult(null)}>
                Try again
              </button>
            )}
          </div>
        </div>
      </>
    );
  }

  if (session) {
    return (
      <>
        <Crumbs items={crumbs} />
        <h1>{t.title}: practice</h1>
        <QuestionPlayer
          session={session}
          onChange={putSession}
          onDone={(s) => {
            const r = scoreTest('mission', rightCount(s), s.questions.length);
            recordLesson(key, r.score, r.passed, `lesson-pass:${key}`);
            endSession(s.id);
            setResult(r);
          }}
        />
      </>
    );
  }

  const startPractice = () => putSession(startSession({ id: `${ref}:${Date.now()}`, title: t.title, mode: 'practice', ref, questions: lessonQuestions(c.id, t, `${ref}:${Date.now()}`) }, new Date().toISOString()));
  const page = t.learn[step - 1];
  const total = t.learn.length;
  return (
    <>
      <Crumbs items={crumbs} />
      <h1>
        <span aria-hidden="true">{t.icon}</span> {t.title}
      </h1>
      {step === 0 || !page ? (
        <div className="card">
          <p className="lead">{t.intro}</p>
          <p className="muted">
            {total} short pages, then {t.qs.length} practice questions ({passMark('mission')} to pass).
          </p>
          <div className="row">
            <a className="btn" href={href(route.path, { step: '1' })}>
              Start learning
            </a>
            <button className="btn ghost" onClick={startPractice}>
              Go straight to practice
            </button>
          </div>
        </div>
      ) : (
        <div className="card learnpage">
          <span className="muted">
            Page {step} of {total}
          </span>
          <h2>{page[0]}</h2>
          <LearnText text={page[1]} />
          {page[2].length > 0 && (
            <ul className="examples">
              {page[2].map((e) => (
                <li key={e}>
                  {e}{' '}
                  {canSpeak() && (
                    <button className="link" onClick={() => speak(e, accent)} aria-label={`Hear: ${e}`}>
                      🔊
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className="row">
            <a className="btn ghost" href={href(route.path, { step: String(step - 1) })}>
              Back
            </a>
            <span className="grow" />
            {step < total ? (
              <a className="btn" href={href(route.path, { step: String(step + 1) })}>
                Next
              </a>
            ) : (
              <button className="btn" onClick={startPractice}>
                Practice now
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/** Lesson text: "Why…?" lines become tip boxes, "a → b" lines become rows, the rest are paragraphs. */
function LearnText({ text }: { text: string }) {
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
