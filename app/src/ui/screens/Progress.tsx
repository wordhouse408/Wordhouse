import { useRef, useState } from 'react';
import { ABILITIES, BRICK_LABEL, BRICK_STATES, newRecord, type Ability } from '../../engine/mastery';
import { xpLevel } from '../../engine/rewards';
import { MISSION_SIZE, XP_PER_LEVEL } from '../../engine/rules';
import { useLearner } from '../../store/learner';
import type { WordIndex } from '../useWords';

const ABILITY_LABEL: Record<Ability, string> = {
  recognition: 'Recognising the meaning',
  recall: 'Recalling the word yourself',
  context: 'Understanding it in context',
  listening: 'Recognising it by ear',
  comparison: 'Choosing between close words',
  production: 'Using it in your own sentence',
  retention: 'Keeping it over time',
};

export function Progress({ index: ix }: { index: WordIndex }) {
  const p = useLearner((s) => s.profile);
  const setSettings = useLearner((s) => s.setSettings);
  const importProfile = useLearner((s) => s.importProfile);
  const reset = useLearner((s) => s.reset);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const counts = Object.fromEntries(BRICK_STATES.map((s) => [s, 0])) as Record<string, number>;
  let exempt = 0;
  for (const w of ix.words) {
    const r = p.words[w.sense] ?? newRecord();
    counts[r.state]++;
    if (r.placementExempt && r.state === 'unexplored') exempt++;
  }
  const ability = Object.fromEntries(ABILITIES.map((a) => [a, { right: 0, wrong: 0 }])) as Record<Ability, { right: number; wrong: number }>;
  for (const r of Object.values(p.words))
    for (const a of ABILITIES) {
      ability[a].right += r.abilities[a]?.right ?? 0;
      ability[a].wrong += r.abilities[a]?.wrong ?? 0;
    }
  const lessonsPassed = Object.values(p.lessons).filter((l) => l.passed).length;

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(p, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `skillmansion-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importFile = async (f: File) => {
    const problems = importProfile(await f.text());
    setMsg(problems.length ? `Not imported, nothing changed: ${problems.slice(0, 3).join(' ')}` : 'Progress imported. Your previous progress was kept as a backup on this device.');
  };

  return (
    <>
      <h1>Progress</h1>
      <div className="grid">
        <div className="card">
          <b>Wallet</b>
          <p>
            🪙 {p.wallet.coins} coins · 🧱 {p.wallet.bricks} bricks · ⭐ {p.wallet.xp} XP (level {xpLevel(p.wallet.xp)}, {XP_PER_LEVEL - (p.wallet.xp % XP_PER_LEVEL)} XP to the next)
          </p>
          <p className="muted">
            Earned in total: {p.wallet.earned.coins} coins, {p.wallet.earned.bricks} bricks. Spending on your mansion never lowers these.
          </p>
        </div>
        <div className="card">
          <b>Streak</b>
          <p>
            🔥 {p.streak.count} days · best {p.streak.best}
          </p>
          <p className="muted">{lessonsPassed} lessons passed</p>
        </div>
      </div>

      <h2>Your words</h2>
      <div className="bricks" role="list">
        {BRICK_STATES.map((s) => (
          <div key={s} role="listitem" className={`brickcount b-${s}`}>
            <b>{counts[s]}</b>
            <span>{BRICK_LABEL[s]}</span>
          </div>
        ))}
      </div>
      <p className="muted">
        Verified means you recalled the word or used it in context. Retained means you still knew it after a week or more. Mastered needs a month-long gap and several kinds of question. Answer speed never counts.
        {exempt > 0 && ` ${exempt} words were skipped by a test: they are open to study but not counted as learned.`}
      </p>

      <h2>Abilities</h2>
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Ability</th>
            <th scope="col">Right</th>
            <th scope="col">Wrong</th>
          </tr>
        </thead>
        <tbody>
          {ABILITIES.map((a) => (
            <tr key={a}>
              <td>{ABILITY_LABEL[a]}</td>
              <td>{ability[a].right}</td>
              <td>{ability[a].wrong}</td>
            </tr>
          ))}
          <tr>
            <td>Speaking it</td>
            <td colSpan={2}>Not assessed yet</td>
          </tr>
        </tbody>
      </table>
      <p className="muted">Speaking is shown as not assessed until the app can check your pronunciation reliably. Written answers never count as speaking.</p>

      <h2>Settings</h2>
      <div className="card settings">
        <label>
          Accent{' '}
          <select value={p.settings.accent} onChange={(e) => setSettings({ accent: e.target.value as 'us' | 'uk' })}>
            <option value="us">American</option>
            <option value="uk">British</option>
          </select>
        </label>
        <label>
          Daily goal (right answers){' '}
          <select value={p.settings.dailyGoal} onChange={(e) => setSettings({ dailyGoal: Number(e.target.value) })}>
            {[5, 10, 20, 30, 50].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          Words per mission{' '}
          <select value={p.settings.missionSize} onChange={(e) => setSettings({ missionSize: Number(e.target.value) })}>
            {[5, 10, 15, 20, 30, 50].filter((n) => n >= MISSION_SIZE.min && n <= MISSION_SIZE.max).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <p className="muted">Changing the mission size regroups the missions; words you have proven stay proven.</p>
      </div>

      <h2>Your data</h2>
      <div className="card">
        {p.migration.from.length > 0 && (
          <>
            <b>Brought over from the current app</b>
            <ul>
              {p.migration.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </>
        )}
        <p className="muted">Progress is saved on this device. Export it to keep a copy or move it to another device.</p>
        <div className="row">
          <button className="btn ghost" onClick={exportFile}>
            Export progress
          </button>
          <button className="btn ghost" onClick={() => file.current?.click()}>
            Import progress
          </button>
          <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importFile(e.target.files[0])} />
          {!confirmReset ? (
            <button className="btn ghost" onClick={() => setConfirmReset(true)}>
              Start over
            </button>
          ) : (
            <>
              <span>This deletes your progress in the new app. Sure?</span>
              <button className="btn danger" onClick={() => (reset(), setConfirmReset(false), setMsg('Started fresh.'))}>
                Yes, start over
              </button>
              <button className="btn ghost" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </>
          )}
        </div>
        {msg && <p role="status">{msg}</p>}
      </div>
      <h2>Credits</h2>
      <div className="card">
        <p className="muted">
          Word lists use WordNet (Princeton University) and SCOWL (Kevin Atkinson). Their licences: <a href="content/LICENSE-WORDNET.txt">WordNet licence</a> ·{' '}
          <a href="content/LICENSE-SCOWL.txt">SCOWL licence</a>. Lessons, examples and comparisons are written for this app.
        </p>
      </div>
    </>
  );
}
