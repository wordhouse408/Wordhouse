import { useContent } from '../../content/load';
import type { Academy } from '../../content/types';
import { useLearner } from '../../store/learner';
import { Crumbs } from '../components/Crumbs';
import { ErrorBox, Loading } from '../components/Status';
import { href, type Route } from '../router';
import { LessonFlow } from './Lessons';
import { ACADEMIES9, ACTIONS, TIERS, homeOf } from '../academies9';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { HAcademy, HSubject } from '../hierarchy';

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
    const subj = lid ? big.subjects.find((x) => x.n === lid) : undefined;
    if (lid && !subj) return <ErrorBox message="This subject does not exist." />;
    const areas = (s: HSubject) => s.has.map((h) => c.data!.academies.find((x) => x.id === h)).filter((x): x is Academy => !!x);
    if (subj) return <SubjectView ac={big} s={subj} areas={areas(subj)} />;
    const Icon = big.icon;
    const withLessons = big.subjects.filter((x) => areas(x).length).length;
    return (
      <div style={{ ['--ac' as string]: big.color }}>
        <Crumbs items={[{ label: 'Academies', path: ['skills'] }, { label: big.title }]} />
        <div className="ac9-head">
          <span className="ac9-icon big" aria-hidden="true">
            <Icon size={34} strokeWidth={2} />
          </span>
          <div>
            <span className="ac9-n">Academy {big.n}</span>
            <h1>{big.title}</h1>
            <p>{big.line}</p>
          </div>
        </div>
        <p className="muted small-gap">
          {big.subjects.length} subjects · {withLessons} with lessons now
        </p>
        <div className="subj-list">
          {big.subjects.map((x) => {
            const SI = x.icon;
            const ready = areas(x).length > 0;
            return (
              <a key={x.n} className="subj" href={href(['skills', 'a', big.id, x.n])}>
                <span className="subj-icon" aria-hidden="true">
                  <SI size={22} strokeWidth={2} />
                </span>
                <span className="subj-text">
                  <b>
                    <span className="ac9-n">{x.n}</span> {x.title}
                  </b>
                  <span>{x.topics.length} topics</span>
                </span>
                <span className={`subj-badge ${ready ? 'ok' : ''}`}>{ready ? 'Lessons' : 'Soon'}</span>
              </a>
            );
          })}
          {big.links.map((l) => {
            const [toA, toN] = l.to.split('/');
            return (
              <a key={l.n} className="subj link-subj" href={href(['skills', 'a', toA, toN])}>
                <span className="subj-icon" aria-hidden="true">
                  ↗
                </span>
                <span className="subj-text">
                  <b>{l.title}</b>
                  <span>{l.why}</span>
                </span>
              </a>
            );
          })}
        </div>
      </div>
    );
  }
  const a = c.data.academies.find((x) => x.id === id);
  if (id && !a) return <ErrorBox message="This skill does not exist." />;
  const home = a ? homeOf(a.id) : undefined;
  const up = home ? { label: home.s.title, path: ['skills', 'a', home.a.id, home.s.n] } : { label: 'Academies', path: ['skills'] };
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
              const ready = x.subjects.filter((y) => y.has.some((h) => c.data!.academies.some((z) => z.id === h))).length;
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
                      {x.subjects.length} subjects · {ready} with lessons now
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

/** One subject: lessons already in the app first, then every topic. Topics with deeper parts open up. */
function SubjectView({ ac, s, areas }: { ac: HAcademy; s: HSubject; areas: Academy[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const Icon = s.icon;
  const deep = s.topics.filter((t) => t.subs?.length);
  const flat = s.topics.filter((t) => !t.subs?.length);
  return (
    <div style={{ ['--ac' as string]: ac.color }}>
      <Crumbs items={[{ label: 'Academies', path: ['skills'] }, { label: ac.title, path: ['skills', 'a', ac.id] }, { label: s.title }]} />
      <p className="trail" aria-label="Where you are">
        Academies › {ac.title} › {s.title}
      </p>
      <div className="ac9-head">
        <span className="ac9-icon big" aria-hidden="true">
          <Icon size={32} strokeWidth={2} />
        </span>
        <div>
          <span className="ac9-n">
            {ac.title} · {s.n}
          </span>
          <h1>{s.title}</h1>
          <p>{s.topics.length} topics</p>
        </div>
      </div>
      {s.note && <p className="subj-note">{s.note}</p>}
      {areas.length > 0 && (
        <>
          <h2>Start learning</h2>
          <div className="skill-grid">
            {areas.map((x) => (
              <a key={x.id} className="skill-tile" href={href(['skills', x.id])}>
                <span className="st-icon" aria-hidden="true">
                  {x.icon}
                </span>
                <b>{x.title}</b>
                <span className={`st-status ${x.link ? 'ok' : ''}`}>{status(x)}</span>
              </a>
            ))}
          </div>
        </>
      )}
      <h2>Topics</h2>
      {deep.map((t) => {
        const TI = t.icon;
        const isOpen = open === t.title;
        return (
          <div key={t.title} className={`topic-row ${isOpen ? 'open' : ''}`}>
            <button className="topic-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : t.title)}>
              {TI && (
                <span className="topic-icon" aria-hidden="true">
                  <TI size={18} />
                </span>
              )}
              <b>{t.title}</b>
              <span className="muted">{t.subs!.length}</span>
              <ChevronDown size={18} className="chev" aria-hidden="true" />
            </button>
            {isOpen && (
              <div className="chips">
                {t.subs!.map((x) => (
                  <span key={x} className="chip">
                    {x}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <div className="chips">
        {flat.map((t) => (
          <span key={t.title} className="chip">
            {t.title}
          </span>
        ))}
      </div>
      {!areas.length && <p className="muted">Lessons for this subject are being written. They will appear here, topic by topic.</p>}
      <h2>How you learn each topic</h2>
      <div className="actions-row">
        {ACTIONS.map((x) => {
          const AI = x.icon;
          return (
            <span key={x.label} className="action">
              <AI size={20} aria-hidden="true" />
              {x.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
