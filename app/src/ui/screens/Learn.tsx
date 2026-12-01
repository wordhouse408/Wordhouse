import { useContent } from '../../content/load';
import { useLearner } from '../../store/learner';
import { NotYet } from '../components/Status';
import { provenCount } from '../progress';
import { href } from '../router';
import type { WordIndex } from '../useWords';

export function Learn({ index: ix }: { index: WordIndex }) {
  const p = useLearner((s) => s.profile);
  const lessons = useContent('lessons.json');
  const grammar = lessons.data?.find((c) => c.id === 'grammar');
  const others = lessons.data?.filter((c) => c.id !== 'grammar') ?? [];
  return (
    <>
      <h1>Learn</h1>
      <div className="grid">
        {grammar && (
          <a className="card tile" href={href(['learn', 'lessons', 'grammar'])}>
            <span className="icon-big" aria-hidden="true">
              {grammar.icon}
            </span>
            <b>Grammar</b>
            <span className="muted">{grammar.topics.length} lessons</span>
          </a>
        )}
        <a className="card tile" href={href(['learn', 'vocab'])}>
          <span className="icon-big" aria-hidden="true">
            📖
          </span>
          <b>Vocabulary</b>
          <span className="muted">
            {ix.words.length} words · 7 levels · {provenCount(p, ix.words)} proven
          </span>
        </a>
        {others.map((c) => (
          <a key={c.id} className="card tile" href={href(['learn', 'lessons', c.id])}>
            <span className="icon-big" aria-hidden="true">
              {c.icon}
            </span>
            <b>{c.title}</b>
            <span className="muted">{c.topics.length} lessons</span>
          </a>
        ))}
      </div>
      {lessons.loading && <p className="muted">Loading lessons…</p>}
      <h2>Still moving over</h2>
      <div className="grid">
        <NotYet what="Speaking practice, small talk and role-plays" release="R2" />
        <NotYet what="100-day courses" release="R2" />
        <NotYet what="Real people clips on word cards" release="R2" />
        <NotYet what="Games and Arcade" release="R3" />
      </div>
    </>
  );
}
