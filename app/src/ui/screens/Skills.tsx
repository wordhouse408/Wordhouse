import { useContent } from '../../content/load';
import type { Academy } from '../../content/types';
import { useLearner } from '../../store/learner';
import { Crumbs } from '../components/Crumbs';
import { ErrorBox, Loading } from '../components/Status';
import { href, type Route } from '../router';
import { LessonFlow } from './Lessons';

// Every skill academy in one place, grouped, with an honest label for how much is ready.

const lessonsOf = (a: Academy) => [...(a.starter ? [a.starter] : []), ...(a.more ?? [])];
const status = (a: Academy) => (a.link ? 'Ready' : lessonsOf(a).length ? `${lessonsOf(a).length} lessons · more coming` : 'Coming soon');

const linkHref = (a: Academy) =>
  !a.link ? null : a.link.type === 'vocab' ? href(['learn', 'vocab']) : a.link.type === 'course' ? href(['learn', 'lessons', a.link.id]) : a.link.type === 'speak' ? href(['speak']) : href(['games', a.link.id]);

export function Skills({ route }: { route: Route }) {
  const c = useContent('academies.json');
  const lessons = useLearner((s) => s.profile.lessons);
  if (c.error) return <ErrorBox message={c.error} retry={c.retry} />;
  if (!c.data) return <Loading what="Loading skills" />;
  const [, id, sub, lid] = route.path;
  const a = c.data.academies.find((x) => x.id === id);
  if (id && !a) return <ErrorBox message="This skill does not exist." />;
  const topic = a && sub === 'lesson' ? (lid ? lessonsOf(a).find((t) => t.id === lid) : a.starter) : undefined;
  if (a && topic) {
    const r = lessons[`academy:${a.id}/${topic.id}`];
    return <LessonFlow course={`academy:${a.id}`} topic={topic} crumbs={[{ label: 'All skills', path: ['skills'] }, { label: a.title, path: ['skills', a.id] }, { label: topic.title }]} back={['skills', a.id]} best={r?.best} passed={r?.passed} />;
  }
  if (a) {
    const to = linkHref(a);
    return (
      <>
        <Crumbs items={[{ label: 'All skills', path: ['skills'] }, { label: a.title }]} />
        <div className="academy-head">
          <span className="icon-hero" aria-hidden="true">
            {a.icon}
          </span>
          <div>
            <h1>{a.title}</h1>
            <span className={`tag ${a.link ? 'ok' : ''}`}>{status(a)}</span>
          </div>
        </div>
        <p className="lead">{a.about}</p>
        <div className="contrast-card">
          <span className="muted">Learn by contrast</span>
          <b>{a.contrast}</b>
        </div>
        {to && (
          <a className="btn big" href={to}>
            Open {a.title}
          </a>
        )}
        {lessonsOf(a).map((t, i) => {
          const lr = lessons[`academy:${a.id}/${t.id}`];
          return (
            <a key={t.id} className="lesson-row" href={href(['skills', a.id, 'lesson', t.id])}>
              <span aria-hidden="true" className="lr-icon">
                {t.icon}
              </span>
              <span className="grow">
                <b>
                  {i + 1}. {t.title}
                </b>
                <span className="muted"> · {t.qs.length} questions</span>
              </span>
              {lr?.passed ? <span className="tag ok">Passed</span> : <span className="tag">Start ▶</span>}
            </a>
          );
        })}
        {!a.link && <p className="muted">This academy has its first lessons. Its full levels, missions and practice are being written and will appear here as they are ready.</p>}
      </>
    );
  }
  return (
    <>
      <h1>All skills</h1>
      <p className="lead">Everything you need to communicate with confidence, anywhere.</p>
      <a className="pill course-pill" href={href(['courses'])}>
        📅 100-day courses: a small plan every day
      </a>
      {c.data.groups.map((g) => (
        <section key={g.id} className="skill-group">
          <h2>{g.title}</h2>
          <p className="muted">{g.tagline}</p>
          <div className="skill-grid">
            {c.data!.academies
              .filter((x) => x.group === g.id)
              .map((x) => (
                <a key={x.id} className="skill-tile" href={href(['skills', x.id])}>
                  <span className="st-icon" aria-hidden="true">
                    {x.icon}
                  </span>
                  <b>{x.title}</b>
                  <span className={`st-status ${x.link ? 'ok' : ''}`}>{status(x)}</span>
                </a>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
