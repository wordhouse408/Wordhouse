import { useEffect, useMemo } from 'react';
import { useContent } from '../../content/load';
import { buildPlan, COURSE_DAYS, dayDone, planCounts, type CourseDay, type DayItem } from '../../engine/course100';
import { useLearner } from '../../store/learner';
import { Crumbs } from '../components/Crumbs';
import { ErrorBox, Loading } from '../components/Status';
import { openLevelIds } from '../progress';
import { href, type Route } from '../router';
import type { WordIndex } from '../useWords';

// 100-day courses: one small plan a day, built from the real missions and lessons of a level.

const DAY_COINS = 10;

export function Courses({ index: ix, route }: { index: WordIndex; route: Route }) {
  const cj = useContent('courses.json');
  const lj = useContent('lessons.json');
  const p = useLearner((s) => s.profile);
  const id = route.path[1];
  const plan = useMemo(() => (id && lj.data ? buildPlan(id, ix.words, ix.districts, lj.data, p.settings.missionSize) : []), [id, lj.data, ix, p.settings.missionSize]);
  if (cj.error || lj.error) return <ErrorBox message={cj.error ?? lj.error ?? ''} retry={cj.retry} />;
  if (!cj.data || !lj.data) return <Loading what="Loading courses" />;
  const course = cj.data.courses.find((c) => c.id === id);
  if (id && !course) return <ErrorBox message="This course does not exist." />;
  if (!course) {
    return (
      <>
        <Crumbs items={[{ label: 'Home', path: ['home'] }, { label: '100-day courses' }]} />
        <h1>100-day courses</h1>
        <p className="lead">A small plan for every day: new words, a short lesson, and every 7th day a review and speaking day. Pick the course for your level.</p>
        <a className="pill" href={href(['learn', 'vocab', 'levels'])}>
          🌱 Vocabulary by level: Starter → Master, each with its own path and level check
        </a>
        <div className="grid">
          {cj.data.courses.map((c) => {
            const mine = p.courses[c.id];
            return (
              <a key={c.id} className="card tile" href={href(['courses', c.id])}>
                <span className="icon-hero" aria-hidden="true">
                  {c.icon}
                </span>
                <b>{c.title}</b>
                <span className="muted">{c.desc}</span>
                {mine && <span className="tag ok">Started</span>}
              </a>
            );
          })}
        </div>
      </>
    );
  }
  return <CourseView ix={ix} id={course.id} title={course.title} icon={course.icon} desc={course.desc} level={course.lv} outcomes={cj.data.outcomes[course.id] ?? []} plan={plan} />;
}

function CourseView({ ix, id, title, icon, desc, level, outcomes, plan }: { ix: WordIndex; id: string; title: string; icon: string; desc: string; level: string; outcomes: string[]; plan: CourseDay[] }) {
  const p = useLearner((s) => s.profile);
  const start = useLearner((s) => s.startCourse);
  const mark = useLearner((s) => s.markCourseDay);
  const reward = useLearner((s) => s.reward);
  const mine = p.courses[id];
  const passed = (it: DayItem) => (it.kind === 'mission' ? !!p.missions[it.ref]?.passed : it.kind === 'lesson' ? !!p.lessons[it.ref]?.passed : true);
  const done = plan.map((d) => dayDone(d, passed, mine?.marked ?? []));
  const doneCount = done.filter(Boolean).length;
  const today = plan.find((_, i) => !done[i]);
  const counts = planCounts(plan);
  const open = openLevelIds(p, ix);
  const startLevel = plan.flatMap((d) => d.items).find((i) => i.kind === 'mission')?.path[2];
  const locked = startLevel ? !open.includes(startLevel as never) : false;

  // Pay each finished day once (learn days finish when their missions and lessons are passed).
  useEffect(() => {
    if (mine) plan.forEach((d, i) => done[i] && reward(`course:${id}:day:${d.n}`, { coins: DAY_COINS }));
  }, [doneCount, !!mine]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Crumbs items={[{ label: 'Home', path: ['home'] }, { label: '100-day courses', path: ['courses'] }, { label: title }]} />
      <div className="academy-head">
        <span className="icon-hero" aria-hidden="true">
          {icon}
        </span>
        <div>
          <h1>{title}</h1>
          <p className="muted">{desc}</p>
        </div>
      </div>
      <div className="bar" role="progressbar" aria-label="Course progress" aria-valuemin={0} aria-valuemax={COURSE_DAYS} aria-valuenow={doneCount}>
        <i style={{ width: `${doneCount}%` }} />
      </div>
      <p className="muted">
        {doneCount} of {COURSE_DAYS} days done · {counts.missions} word missions · {counts.lessons} lessons · {counts.reviewDays} review and speaking days
        {counts.practiceDays > 0 && ` · ${counts.practiceDays} practice days (review and a game; more lessons for this level are being written)`}
      </p>

      {locked && (
        <div className="card">
          <b>This course starts at the {level[0].toUpperCase() + level.slice(1)} level.</b>
          <p>Open that level first: take the placement test, or pass the level test before it.</p>
          <a className="btn" href={href(['learn', 'vocab', 'placement'])}>
            Find my level
          </a>
        </div>
      )}

      {!mine ? (
        <button className="btn big" onClick={() => start(id)} disabled={locked}>
          Start day 1
        </button>
      ) : (
        today && <DayCard day={today} passed={passed} onMark={() => mark(id, today.n)} highlight />
      )}

      {outcomes.length > 0 && (
        <>
          <h2>By day 100 you can</h2>
          <ul className="outcomes">
            {outcomes.map((o) => (
              <li key={o}>✓ {o}</li>
            ))}
          </ul>
        </>
      )}

      <h2>All 100 days</h2>
      <ol className="days">
        {plan.map((d, i) => (
          <li key={d.n} className={`day ${done[i] ? 'done' : ''} ${d === today ? 'today' : ''}`}>
            <span className="day-n">{done[i] ? '✓' : d.n}</span>
            <span className="day-what">
              {d.type === 'review' ? '🔁 Review + 🗣️ speaking' : d.type === 'practice' ? '🎮 Practice day' : d.items.map((x) => x.label).join(' · ')}
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

function DayCard({ day, passed, onMark, highlight }: { day: CourseDay; passed: (i: DayItem) => boolean; onMark: () => void; highlight?: boolean }) {
  return (
    <div className={`card day-card ${highlight ? 'hero' : ''}`}>
      <span className="ask-label">
        Day {day.n} of {COURSE_DAYS} · {day.type === 'review' ? 'Review and speaking' : day.type === 'practice' ? 'Practice' : 'Learn'}
      </span>
      <ul className="day-items">
        {day.items.map((it) => (
          <li key={it.label}>
            <a className={`btn ${it.kind === 'mission' || it.kind === 'lesson' ? (passed(it) ? 'ghost' : '') : 'ghost'}`} href={href(it.path)}>
              {it.kind === 'mission' || it.kind === 'lesson' ? (passed(it) ? '✓ ' : '') : ''}
              {icon(it.kind)} {it.label}
            </a>
          </li>
        ))}
      </ul>
      {day.type !== 'learn' ? (
        <button className="btn big" onClick={onMark}>
          I did today's practice (+{DAY_COINS} 🪙)
        </button>
      ) : (
        <p className="muted">The day ticks itself when its mission and lesson are passed (80%). You get {DAY_COINS} 🪙.</p>
      )}
    </div>
  );
}

const icon = (k: DayItem['kind']) => ({ mission: '📖', lesson: '✏️', review: '🔁', speak: '🗣️', game: '🎮' })[k];
