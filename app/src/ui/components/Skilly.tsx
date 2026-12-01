import { useMemo, useState } from 'react';
import { today } from '../../engine/dates';
import { skillyTips } from '../../engine/skilly';
import { useLearner } from '../../store/learner';
import { go, withWord, parse } from '../router';
import type { WordIndex } from '../useWords';

/** Skilly, the helper: one useful tip at a time, from your own progress. */
export function Skilly({ ix, onReview }: { ix: WordIndex; onReview: () => void }) {
  const p = useLearner((s) => s.profile);
  const tips = useMemo(() => skillyTips(p, ix.bySense, ix.nuance, today()), [p, ix]);
  const [i, setI] = useState(0);
  if (!tips.length) return null;
  const t = tips[i % tips.length];
  const act = () => {
    if (!t.action) return;
    if (t.id === 'due') return onReview();
    if (t.action.word) location.hash = withWord(parse(location.hash), t.action.word);
    else go(t.action.path);
  };
  return (
    <aside className="skilly" aria-label="Skilly's tip">
      <span className="skilly-face" aria-hidden="true">
        🦉
      </span>
      <div className="skilly-talk">
        <b>Skilly</b>
        <p>{t.text}</p>
        {t.detail && <p className="muted">{t.detail}</p>}
        <div className="row">
          {t.action && (
            <button className="btn" onClick={act}>
              {t.action.label}
            </button>
          )}
          {tips.length > 1 && (
            <button className="link" onClick={() => setI(i + 1)}>
              Another tip
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
