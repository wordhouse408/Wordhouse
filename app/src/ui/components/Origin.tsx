import type { Word } from '../../content/types';

/**
 * Where a word came from, as on the original Wordhouse card: the real origin first (roots and language),
 * the path it travelled and when, a breakdown of its parts, the story, words from the same root, and a memory tip.
 * (Shaik, 1 Dec: "origin is not right": the card was showing a meaning-like story instead of the origin.)
 */
export function Origin({ w, compact = false }: { w: Word; compact?: boolean }) {
  const d = w.originDetail;
  const root = w.origin || '';
  const story = d?.story && d.story !== root ? d.story : '';
  const path = d?.journey?.length ? d.journey.join(' → ') : w.from;
  const parts = Array.isArray(w.parts) ? (w.parts as unknown[]).filter((p): p is [string, string] => Array.isArray(p) && !!p[0]) : [];
  const family = (d?.family ?? []).filter((x) => x && x !== w.word);
  if (!root && !story && !path && !parts.length) return null;
  return (
    <section className={`origin ${compact ? 'compact' : ''}`} aria-label="Where the word came from">
      {root && <p className="origin-root">{root}</p>}
      {(path || d?.era) && (
        <p className="from">
          📍 {path}
          {d?.era && <span className="era"> · in English since the {d.era}</span>}
        </p>
      )}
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
      {story && (
        <>
          <h4 className="wsub">The story</h4>
          <p className="origin-story">{story}</p>
        </>
      )}
      {!compact && family.length > 0 && (
        <>
          <h4 className="wsub">Same root</h4>
          <div className="chips">
            {family.map((f) => (
              <span key={f} className="chip">
                {f}
              </span>
            ))}
          </div>
        </>
      )}
      {!compact && d?.tip && <p className="tip">💡 {d.tip}</p>}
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
