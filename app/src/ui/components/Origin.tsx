import type { Word } from '../../content/types';

/**
 * Where a word came from, in Wordhouse style and more: the story, its journey through languages, when it
 * arrived in English, its parts, related English words and a tip to remember it.
 */
export function Origin({ w, compact = false }: { w: Word; compact?: boolean }) {
  const d = w.originDetail;
  const journey = d?.journey ?? (w.from ? w.from.split(/\s*→\s*/) : []);
  const parts = Array.isArray(w.parts) ? (w.parts as unknown[]).filter((p): p is [string, string] => Array.isArray(p) && !!p[0]) : [];
  if (!d && !w.origin && !journey.length) return null;
  return (
    <section className={`origin ${compact ? 'compact' : ''}`} aria-label="Where the word came from">
      <div className="origin-head">
        <b>Word story</b>
        {d?.era && <span className="era">In English since {d.era}</span>}
      </div>
      <p className="origin-story">{d?.story || w.origin}</p>
      {journey.length > 0 && (
        <ol className="journey" aria-label="Its journey through languages">
          {journey.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      )}
      {parts.length > 0 && (
        <div className="parts">
          {parts.map(([p, m]) => (
            <span key={p} className="part">
              <b>{p}</b>
              {m && <span>{m}</span>}
            </span>
          ))}
        </div>
      )}
      {!compact && d?.family && d.family.length > 0 && (
        <p className="family">
          <b>Word family:</b> {d.family.join(' · ')}
        </p>
      )}
      {d?.tip && <p className="origin-tip">💡 {d.tip}</p>}
      {!compact && w.why && <p className="tip">💡 {w.why}</p>}
      {!compact && w.not && <p className="tip">⚠️ {w.not}</p>}
    </section>
  );
}
