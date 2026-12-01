import { useState } from 'react';
import { useContent } from '../../content/load';
import type { LessonCourse, LessonTopic } from '../../content/types';
import { passMark, scoreTest, type TestResult } from '../../engine/assessment';
import { lessonSteps } from '../../engine/questions';
import { isDone, score, startFlow, type Flow } from '../../engine/flow';
import { useLearner } from '../../store/learner';
import { Crumbs, type Crumb } from '../components/Crumbs';
import { FlowPlayer } from '../components/FlowPlayer';
import { Finish } from '../components/Finish';
import { ErrorBox, Loading } from '../components/Status';
import { go, href, type Route } from '../router';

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

function Lesson({ course: c, topic: t }: { course: LessonCourse; topic: LessonTopic; route: Route }) {
  const lessons = useLearner((s) => s.profile.lessons);
  const r = lessons[`${c.id}/${t.id}`];
  const crumbs: Crumb[] = [...base, { label: 'Lessons', path: ['learn', 'lessons'] }, { label: c.title, path: ['learn', 'lessons', c.id] }, { label: t.title }];
  return <LessonFlow course={c.id} topic={t} crumbs={crumbs} back={['learn', 'lessons', c.id]} best={r?.best} passed={r?.passed} />;
}

/** Any lesson (course lessons and academy starter lessons) in the full-screen player. */
export function LessonFlow({ course, topic: t, crumbs, back, best, passed }: { course: string; topic: LessonTopic; crumbs: Crumb[]; back: string[]; best?: number; passed?: boolean }) {
  const p = useLearner((s) => s.profile);
  const putFlow = useLearner((s) => s.putFlow);
  const endFlow = useLearner((s) => s.endFlow);
  const recordLesson = useLearner((s) => s.recordLesson);
  const [done, setDone] = useState<{ flow: Flow; result: TestResult } | null>(null);
  const key = `${course}/${t.id}`;
  const ref = `lesson:${key}`;
  const flow = p.flows[ref];

  const finish = (f: Flow) => {
    const sc = score(f);
    const r = scoreTest('mission', sc.right, sc.total);
    recordLesson(key, r.score, r.passed, `lesson-pass:${key}`);
    endFlow(ref);
    setDone({ flow: f, result: r });
  };

  if (done) {
    return (
      <Finish
        flow={done.flow}
        result={done.result}
        title={done.result.passed ? 'Lesson passed!' : undefined}
        note={`${done.result.right} of ${done.result.total} right first time. ${done.result.passed ? '' : `You need ${passMark('mission')}.`}`}
        primary={{ label: 'Continue', go: () => (setDone(null), go(back)) }}
        secondary={done.result.passed ? undefined : { label: 'Try again', go: () => setDone(null) }}
      />
    );
  }
  if (flow && isDone(flow)) return <Finish flow={flow} primary={{ label: 'See result', go: () => finish(flow) }} />;
  if (flow) return <FlowPlayer flow={flow} onChange={putFlow} onFinish={finish} onExit={() => go(back)} />;

  const start = () => {
    const now = new Date().toISOString();
    putFlow(startFlow({ id: `${ref}:${now}`, title: t.title, ref, mode: 'learn', steps: lessonSteps(course, t, `${ref}:${now}`) }, now, p.wallet.earned));
  };
  return (
    <>
      <Crumbs items={crumbs} />
      <div className="lesson-intro">
        <span className="icon-hero" aria-hidden="true">
          {t.icon}
        </span>
        <h1>{t.title}</h1>
        <p className="lead">{t.intro}</p>
        <p className="muted">
          {t.learn.length} short pages with {t.qs.length} questions along the way. {passMark('mission')} right first time to pass.
          {passed ? ` Passed (best ${Math.round((best ?? 0) * 100)}%).` : best ? ` Best so far ${Math.round(best * 100)}%.` : ''}
        </p>
        <button className="btn big" onClick={start}>
          {passed ? 'Practise again' : 'Start'}
        </button>
      </div>
    </>
  );
}
