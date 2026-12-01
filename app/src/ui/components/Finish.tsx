import { useEffect } from 'react';
import type { TestResult } from '../../engine/assessment';
import { score, type Flow } from '../../engine/flow';
import { useLearner } from '../../store/learner';
import { playDone } from '../sound';

interface Props {
  flow: Flow;
  result?: TestResult; // for checks with a pass mark
  title?: string;
  note?: string;
  primary: { label: string; go: () => void };
  secondary?: { label: string; go: () => void };
}

/** The end of every session: what you got right, what you earned, and what was added to your house. */
export function Finish({ flow, result, title, note, primary, secondary }: Props) {
  const earned = useLearner((s) => s.profile.wallet.earned);
  const streak = useLearner((s) => s.profile.streak.count);
  const sound = useLearner((s) => s.profile.settings.sound);
  const sc = score(flow);
  const passed = result ? result.passed : true;
  const pct = sc.total ? Math.round((sc.right / sc.total) * 100) : 100;
  const gain = {
    coins: earned.coins - flow.earnedAtStart.coins,
    xp: earned.xp - flow.earnedAtStart.xp,
    bricks: earned.bricks - flow.earnedAtStart.bricks,
  };
  useEffect(() => {
    if (passed && sound) playDone();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flow finish" role="dialog" aria-modal="true" aria-labelledby="fin-title">
      <div className="flow-body center">
        <div className="fin-emoji" aria-hidden="true">
          {passed ? (pct === 100 ? '🏆' : '🎉') : '💪'}
        </div>
        <h1 id="fin-title">{title ?? (passed ? (pct === 100 ? 'Perfect!' : 'Well done!') : 'Not yet. Nearly there!')}</h1>
        {note && <p className="lead">{note}</p>}
        <div className="fin-stats">
          <div className="stat">
            <b>{pct}%</b>
            <span>right first time</span>
          </div>
          <div className="stat">
            <b>🪙 +{gain.coins}</b>
            <span>coins</span>
          </div>
          <div className="stat">
            <b>⭐ +{gain.xp}</b>
            <span>XP</span>
          </div>
          <div className="stat">
            <b>🧱 +{gain.bricks}</b>
            <span>bricks for your house</span>
          </div>
        </div>
        {result?.parts && (
          <ul className="fin-parts">
            {result.parts.map((p) => (
              <li key={p.label} className={p.passed ? 'ok' : 'no'}>
                {p.passed ? '✓' : '✗'} {p.label}: {p.right} of {p.total} ({Math.round((p.right / Math.max(1, p.total)) * 100)}%, need {Math.round(result.needed * 100)}%)
              </li>
            ))}
          </ul>
        )}
        <p className="muted">
          {flow.bestCombo >= 3 ? `Best run: ${flow.bestCombo} in a row. ` : ''}🔥 {streak} day streak
        </p>
      </div>
      <div className="flow-foot">
        {secondary && (
          <button className="btn ghost" onClick={secondary.go}>
            {secondary.label}
          </button>
        )}
        <span className="grow" />
        <button className="btn big" onClick={primary.go} autoFocus>
          {primary.label}
        </button>
      </div>
    </div>
  );
}
