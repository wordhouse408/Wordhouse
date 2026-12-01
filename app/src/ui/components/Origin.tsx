import type { Word } from '../../content/types';

// Origin tab (Shaik, 1 Dec: "origin is not clear, where this word came from and how, breakdown and all").
// It answers three plain questions: Where did it come from? How did it travel into English? What are its parts?

const LANGS = ['Old English', 'Middle English', 'Old Norse', 'Old French', 'Anglo-French', 'Late Latin', 'Medieval Latin', 'Latin', 'Ancient Greek', 'Greek', 'French', 'Italian', 'Spanish', 'Portuguese', 'Dutch', 'German', 'Arabic', 'Persian', 'Hindi', 'Sanskrit', 'Japanese', 'Chinese', 'Hebrew', 'Turkish', 'Malay', 'Nahuatl', 'English'];

function sourceLanguage(w: Word): string {
  const first = w.originDetail?.journey?.[0] || '';
  const hit = LANGS.find((l) => first.startsWith(l));
  if (hit) return hit;
  const from = (w.from || '').split(/→|,/)[0].trim();
  return LANGS.find((l) => from.startsWith(l)) || from;
}

function when(era: string): string {
  if (!era) return '';
  return /^before/i.test(era) ? `${era} (very old English)` : `the ${era}`;
}

export function Origin({ w, compact = false }: { w: Word; compact?: boolean }) {
  const d = w.originDetail;
  const lang = sourceLanguage(w);
  const era = when(d?.era || '');
  const steps = d?.journey?.length ? d.journey : w.from ? w.from.split('→').map((s) => s.trim()) : [];
  const parts = Array.isArray(w.parts) ? (w.parts as unknown[]).filter((p): p is [string, string] => Array.isArray(p) && !!p[0]) : [];
  return (
    <section className={`origin og ${compact ? 'compact' : ''}`} aria-label="Where the word came from">
      <h4 className="wsub">Where it came from</h4>
      <div className="og-facts">
        {lang && (
          <div>
            <span>Language</span>
            <b>{lang}</b>
          </div>
        )}
        {era && (
          <div>
            <span>In English since</span>
            <b>{era}</b>
          </div>
        )}
      </div>
      {w.origin && <p className="og-short">{w.origin}</p>}

      {steps.length > 1 && (
        <>
          <h4 className="wsub">How it travelled into English</h4>
          <ol className="og-steps">
            {steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </>
      )}

      {parts.length > 0 && (
        <>
          <h4 className="wsub">Its parts</h4>
          <div className="og-parts">
            {parts.map(([p, m]) => (
              <div key={p} className="og-part">
                <b>{p}</b>
                <span>= {m || '…'}</span>
              </div>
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
