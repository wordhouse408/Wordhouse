import { useContent } from '../../content/load';
import type { Academy } from '../../content/types';
import { useLearner } from '../../store/learner';
import { Crumbs } from '../components/Crumbs';
import { ErrorBox, Loading } from '../components/Status';
import { href, type Route } from '../router';
import { LessonFlow } from './Lessons';
import { ACADEMIES9, TIERS, academyOf } from '../academies9';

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
  const big = id === 'a' ? ACADEMIES9.find((x) => x.id === sub) : undefined;
  if (id === 'a') {
    if (!big) return <ErrorBox message="This academy does not exist." />;
    const Icon = big.icon;
    const subjects = big.has.map((h) => c.data!.academies.find((x) => x.id === h)).filter((x): x is Academy => !!x);
    const more = Math.max(0, big.subjects - subjects.length);
    return (
      <>
        <Crumbs items={[{ label: 'Academies', path: ['skills'] }, { label: big.title }]} />
        <div className="ac9-head" style={{ ['--ac' as string]: big.color }}>
          <span className="ac9-icon big" aria-hidden="true">
            <Icon size={34} strokeWidth={2} />
          </span>
          <div>
            <span className="ac9-n">Academy {big.n}</span>
            <h1>{big.title}</h1>
            <p>{big.line}</p>
          </div>
        </div>
        <p className="muted">
          {subjects.length} of {big.subjects} subjects in the app{more ? ` · ${more} more coming` : ''}
        </p>
        <div className="skill-grid">
          {subjects.map((x) => (
            <a key={x.id} className="skill-tile" href={href(['skills', x.id])}>
              <span className="st-icon" aria-hidden="true">
                {x.icon}
              </span>
              <b>{x.title}</b>
              <span className={`st-status ${x.link ? 'ok' : ''}`}>{status(x)}</span>
            </a>
          ))}
          {more > 0 && (
            <div className="skill-tile soon" aria-label={`${more} more subjects coming`}>
              <span className="st-icon" aria-hidden="true">
                ＋
              </span>
              <b>{more} more subjects</b>
              <span className="st-status">Coming soon</span>
            </div>
          )}
        </div>
      </>
    );
  }
  const a = c.data.academies.find((x) => x.id === id);
  if (id && !a) return <ErrorBox message="This skill does not exist." />;
  const parent = a ? academyOf(a.id) : undefined;
  const up = parent ? { label: parent.title, path: ['skills', 'a', parent.id] } : { label: 'Academies', path: ['skills'] };
  const topic = a && sub === 'lesson' ? (lid ? lessonsOf(a).find((t) => t.id === lid) : a.starter) : undefined;
  if (a && topic) {
    const r = lessons[`academy:${a.id}/${topic.id}`];
    return <LessonFlow course={`academy:${a.id}`} topic={topic} crumbs={[up, { label: a.title, path: ['skills', a.id] }, { label: topic.title }]} back={['skills', a.id]} best={r?.best} passed={r?.passed} />;
  }
  if (a) {
    const to = linkHref(a);
    return (
      <>
        <Crumbs items={[up, { label: a.title }]} />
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
      <h1>Academies</h1>
      <p className="lead ac9-tag">Learn. Build. Become.</p>
      <a className="pill course-pill" href={href(['courses'])}>
        📅 100-day courses: a small plan every day
      </a>
      {TIERS.map((t) => (
        <section key={t.id} className="skill-group">
          <h2>{t.title}</h2>
          <p className="muted">{t.line}</p>
          <div className="ac9-list">
            {ACADEMIES9.filter((x) => x.tier === t.id).map((x) => {
              const Icon = x.icon;
              const ready = x.has.filter((h) => c.data!.academies.some((y) => y.id === h)).length;
              return (
                <a key={x.id} className="ac9" href={href(['skills', 'a', x.id])} style={{ ['--ac' as string]: x.color }}>
                  <span className="ac9-icon" aria-hidden="true">
                    <Icon size={26} strokeWidth={2} />
                  </span>
                  <span className="ac9-text">
                    <b>
                      <span className="ac9-n">{x.n}</span> {x.title}
                    </b>
                    <span>{x.line}</span>
                    <span className="ac9-count">
                      {ready} of {x.subjects} subjects in the app
                    </span>
                  </span>
                  <span className="ac9-go" aria-hidden="true">
                    ›
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
