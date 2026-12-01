import type { Word } from '../../content/types';

/**
 * Where a word came from, laid out as in the original Wordhouse card (Shaik, 1 Dec: "keep it back as it was"):
 * the story, the path it travelled (📍), a breakdown of its parts, why those parts, and where not to use it.
 */
export function Origin({ w, compact = false }: { w: Word; compact?: boolean }) {
  const d = w.originDetail;
  const story = d?.story || w.origin;
  const from = d?.journey?.length ? d.journey.join(' → ') : w.from;
  const parts = Array.isArray(w.parts) ? (w.parts as unknown[]).filter((p): p is [string, string] => Array.isArray(p) && !!p[0]) : [];
  if (!story && !from && !parts.length) return null;
  return (
    <section className={`origin ${compact ? 'compact' : ''}`} aria-label="Where the word came from">
      {story && <p className="origin-story">{story}</p>}
      {from && <p className="from">📍 {from}</p>}
      {parts.length > 0 && (
        <>
          <h4 className="wsub">Breakdown</h4>
          <div className="parts">
            {parts.map(([p, m]) => (
              <span key={p} className="part">
                <b>{p}</b>
                {m && <span>{m}</span>}
              </span>
            ))}
          </div>
        </>
      )}
      {!compact && w.why && (
        <>
          <h4 className="wsub">Why these parts?</h4>
          <p>{w.why}</p>
        </>
      )}
      {!compact && w.not && (
        <>
          <h4 className="wsub">Where not to use it</h4>
          <p className="wnote">{w.not}</p>
        </>
      )}
    </section>
  );
}
