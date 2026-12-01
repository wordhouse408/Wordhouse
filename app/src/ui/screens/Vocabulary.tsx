import { useState } from 'react';
import { useContent } from '../../content/load';
import { recommendLevel } from '../../engine/assessment';
import { wordQuestion } from '../../engine/questions';
import { LEVEL_IDS } from '../../content/types';
import type { District, LevelId, Word } from '../../content/types';
import { passMark, scoreTest, type TestResult } from '../../engine/assessment';
import { BRICK_LABEL, isProven, newRecord, type QuestionKind } from '../../engine/mastery';
import { challengeSteps, reviewCount, scoreCheck, startMission, toCheck, type MissionRun } from '../../engine/mission';
import { firstTries, isDone, score, startFlow, type Flow } from '../../engine/flow';
import { FlowPlayer, SaveStar } from '../components/FlowPlayer';
import { WordTabs } from '../components/WordCard';
import { Pron } from '../components/Pron';
import { canSpeak, speak } from '../speech';
import { Finish } from '../components/Finish';
import { useLearner } from '../../store/learner';
import { Crumbs, type Crumb } from '../components/Crumbs';
import { Empty, ErrorBox } from '../components/Status';
import { districtChallengeId, districtDone, levelChallengeId, missionList, openLevelIds, provenCount } from '../progress';
import { isDue } from '../../engine/mastery';
import { today } from '../../engine/dates';
import { go, href, withWord, type Route } from '../router';
import type { WordIndex } from '../useWords';

const LEVEL_CHALLENGE_SIZE = 20;
export const LEVEL_ICON: Record<string, string> = { starter: '🌱', basic: '🧱', intermediate: '🏠', advanced: '🏛️', pro: '💼', expert: '🎓', master: '👑' };
const DISTRICT_CHALLENGE_SIZE = 15;

export function Vocabulary({ index: ix, route }: { index: WordIndex; route: Route }) {
  const [, , L, D, a, b] = route.path;
  const level = ix.levels.find((l) => l.id === L);
  if (!L) return <VocabHome ix={ix} />;
  if (L === 'levels') return <Levels ix={ix} />;
  if (L === 'recall') return <Recall ix={ix} route={route} />;
  if (L === 'learn') return <LearnWords ix={ix} route={route} />;
  if (L === 'mylevel') return <MyLevel ix={ix} />;
  if (L === 'placement') return <Placement ix={ix} route={route} />;
  if (!level) return <ErrorBox message="This level does not exist." />;
  if (D === 'challenge') return <Challenge ix={ix} route={route} kind="level" level={level.id} />;
  if (!D) return <LevelView ix={ix} level={level.id} route={route} />;
  const d = ix.districtById.get(D);
  if (!d || d.level !== level.id) return <ErrorBox message="This district does not exist." />;
  if (a === 'challenge') return <Challenge ix={ix} route={route} kind="district" level={level.id} district={d} />;
  if (a === 'm' && b) return <Mission ix={ix} route={route} district={d} n={Number(b)} />;
  return <DistrictView ix={ix} district={d} route={route} />;
}

const crumbsFor = (ix: WordIndex, l?: LevelId, d?: District, last?: string): Crumb[] => {
  const c: Crumb[] = [{ label: 'Learn', path: ['learn'] }, { label: 'Vocabulary', path: ['learn', 'vocab'] }];
  if (l) c.push({ label: 'Levels', path: ['learn', 'vocab', 'levels'] }, { label: ix.levels.find((x) => x.id === l)!.title, path: ['learn', 'vocab', l] });
  if (d && d.title !== c[c.length - 1].label) c.push({ label: d.title, path: ['learn', 'vocab', d.level, d.id] });
  if (last) c.push({ label: last });
  return c;
};

function Levels({ ix }: { ix: WordIndex }) {
  const p = useLearner((s) => s.profile);
  const open = openLevelIds(p, ix);
  return (
    <>
      <Crumbs items={[...crumbsFor(ix), { label: 'Levels' }]} />
      <h1>Levels</h1>
      <p className="lead">Pick a level. Finish it, or pass its fast-track test ({passMark('level')}), to open the next.</p>
      <a className="btn ghost" href={href(['learn', 'vocab', 'placement'])}>
        {p.levels.current ? 'Test where I am' : 'Find my level'}
      </a>
      <div className="grid">
        {ix.levels.map((l) => {
          const words = ix.words.filter((w) => w.level === l.id);
          const isOpen = open.includes(l.id);
          return (
            <div key={l.id} className={`card level lv-${l.id} ${isOpen ? '' : 'locked'}`}>
              <div className="lvl-head">
                <span className="lvl-icon" aria-hidden="true">
                  {isOpen ? LEVEL_ICON[l.id] : '🔒'}
                </span>
                <div>
                  <h2>{l.title}</h2>
                  <span className="lvl-std">{l.standard}</span>
                </div>
              </div>
              <p>{l.purpose}</p>
              {words.length ? (
                <>
                  <div className="lvl-prog small" aria-hidden="true">
                    <i style={{ width: `${(provenCount(p, words) / words.length) * 100}%` }} />
                  </div>
                  <p className="muted">
                    {words.length} words · {provenCount(p, words)} proven
                  </p>
                </>
              ) : (
                <p className="muted">No words yet. This level is being written; it does not block the next level.</p>
              )}
              <div className="row">
                {isOpen && words.length > 0 && (
                  <a className="btn" href={href(['learn', 'vocab', l.id])}>
                    Open
                  </a>
                )}
                {words.length > 0 && !p.levels.challengePassed.includes(l.id) && (
                  <a className="btn ghost" href={href(['learn', 'vocab', l.id, 'challenge'])}>
                    Fast-track test
                  </a>
                )}
                {p.levels.challengePassed.includes(l.id) && <span className="tag ok">Fast-tracked</span>}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function LevelView({ ix, level, route }: { ix: WordIndex; level: LevelId; route: Route }) {
  const p = useLearner((s) => s.profile);
  const setLevel = useLearner((s) => s.setLevel);
  const open = openLevelIds(p, ix).includes(level);
  const l = ix.levels.find((x) => x.id === level)!;
  const ds = ix.districts.filter((d) => d.level === level);
  return (
    <>
      <Crumbs items={crumbsFor(ix, level)} />
      {!(open && ds.length === 1) && (
        <>
          <h1>{l.title}</h1>
          <p className="lead">
            {l.standard} · {l.purpose}
          </p>
        </>
      )}
      {!open && (
        <div className="card notyet">
          <b>This level is locked.</b>
          <p>Finish the level before it, or pass a fast-track test, to open it.</p>
          <a className="btn" href={href(['learn', 'vocab', level, 'challenge'])}>
            Take the {l.title} fast-track test
          </a>
        </div>
      )}
      {open && p.levels.current !== level && (
        <button className="link set-level" onClick={() => setLevel(level)}>
          ☆ Make {l.title} my current level
        </button>
      )}
      {open && ds.length === 1 && <DistrictBody ix={ix} district={ds[0]} route={route} />}
      {!(open && ds.length === 1) && <div className="grid">
        {ds.map((d) => {
          const ms = missionList(p, ix, d);
          const words = ix.words.filter((w) => w.district === d.id);
          return (
            <a key={d.id} className={`card district ${open ? '' : 'locked'}`} href={open ? href(['learn', 'vocab', level, d.id]) : undefined} aria-disabled={!open}>
              <div className="row">
                <b>{d.title}</b>
                <span className="grow" />
                {districtDone(p, d.id) && <span className="tag ok">Done</span>}
              </div>
              <span className="muted">
                {d.words} words · {ms.filter((m) => m.passed).length} of {ms.length} missions · {provenCount(p, words)} proven
              </span>
            </a>
          );
        })}
      </div>}
    </>
  );
}

function DistrictView({ ix, district: d, route }: { ix: WordIndex; district: District; route: Route }) {
  const p = useLearner((s) => s.profile);
  if (!openLevelIds(p, ix).includes(d.level)) return <ErrorBox message="This level is still locked." />;
  return (
    <>
      <Crumbs items={crumbsFor(ix, d.level, d)} />
      <h1>{d.title}</h1>
      <DistrictBody ix={ix} district={d} route={route} />
    </>
  );
}

/** A word list's missions, its check and all its words. Shown on the level page itself. */
function DistrictBody({ ix, district: d, route }: { ix: WordIndex; district: District; route: Route }) {
  const p = useLearner((s) => s.profile);
  const putRun = useLearner((s) => s.putRun);
  const ms = missionList(p, ix, d);
  // Learn = meet the words, then the check. Test = straight to the check (for words you already know).
  const begin = (m: (typeof ms)[number], how: 'learn' | 'test') => {
    const now = new Date().toISOString();
    const earned = useLearner.getState().profile.wallet.earned;
    const words = m.senses.map((s) => ix.bySense.get(s)!).filter(Boolean);
    const earlier = ms.filter((x) => x.n < m.n).flatMap((x) => x.senses.map((s) => ix.bySense.get(s)!).filter(Boolean));
    const title = `${d.title} · Mission ${m.n}`;
    const run = startMission(m, title, words, ix.words, now, earned, ix.nuance);
    putRun(how === 'test' ? toCheck(run, words, earlier, ix.words, now, earned, ix.nuance) : run);
    go(['learn', 'vocab', d.level, d.id, 'm', String(m.n)]);
  };
  const words = ix.words.filter((w) => w.district === d.id);
  const passed = ms.filter((m) => m.passed).length;
  const here = ms.find((m) => m.open && !m.passed) ?? ms[ms.length - 1];
  const [picked, setPicked] = useState<string | undefined>(here?.id);
  const [allWords, setAllWords] = useState(false);
  // A winding path like a board game: each circle is a mission of 20 words.
  const shift = (i: number) => Math.round(Math.sin(i * 0.9) * 70);
  return (
    <>
      <div className={`lvl-banner lv-${d.level}`}>
        <span className="lvl-icon" aria-hidden="true">
          {LEVEL_ICON[d.level]}
        </span>
        <div className="lvl-text">
          <b>{d.title}</b>
          <span>{ix.levels.find((x) => x.id === d.level)?.standard}</span>
          <span>
            {words.length} words · {ms.length} missions
          </span>
        </div>
        <div className="lvl-prog" aria-label={`${passed} of ${ms.length} missions passed`}>
          <i style={{ width: `${(passed / Math.max(1, ms.length)) * 100}%` }} />
        </div>
        <span className="lvl-prog-t">
          {passed} of {ms.length} passed
        </span>
      </div>
      <ol className={`path missions lv-${d.level}`}>
        {ms.map((m, i) => {
          const running = p.runs[m.id];
          const isHere = m.id === here?.id && !m.passed;
          const sel = picked === m.id;
          return (
            <li key={m.id} className={`mission ${m.open ? '' : 'locked'} ${m.passed ? 'done' : ''} ${isHere ? 'here' : ''}`}>
              <div className="node-wrap" style={{ transform: `translateX(${shift(i)}px)` }}>
                {isHere && !sel && <span className="start-bubble">START</span>}
                <button
                  className="node"
                  onClick={() => setPicked(sel ? undefined : m.id)}
                  aria-expanded={sel}
                  aria-label={`Mission ${m.n}${m.passed ? ', passed' : m.open ? '' : ', locked'}`}
                >
                  {m.passed ? '★' : m.open ? m.n : '🔒'}
                </button>
              </div>
              {sel && (
                <div className="node-pop" role="group" aria-label={`Mission ${m.n}`}>
                  <b>Mission {m.n}</b>
                  <span>
                    {m.senses.length} words{m.passed ? ` · best ${Math.round(m.best * 100)}%` : ''}
                  </span>
                  {m.open ? (
                    <div className="row mission-actions">
                      {running ? (
                        <a className="btn" href={href(['learn', 'vocab', d.level, d.id, 'm', String(m.n)])}>
                          ▶ Continue
                        </a>
                      ) : (
                        <button className="btn" onClick={() => begin(m, 'learn')}>
                          📖 Learn
                        </button>
                      )}
                      <a className="btn ghost" href={href(['games', 'rush'], { m: m.id })}>
                        🎮 Play
                      </a>
                      <button className="btn ghost" onClick={() => begin(m, 'test')}>
                        ✅ Test
                      </button>
                    </div>
                  ) : (
                    <span className="lock-note">🔒 Pass mission {m.n - 1} first, or take the level check to test out.</span>
                  )}
                </div>
              )}
            </li>
          );
        })}
        <li className="mission trophy">
          <a className="node" href={href(['learn', 'vocab', d.level, d.id, 'challenge'])} aria-label="Level check">
            🏆
          </a>
          <div className="trophy-t">
            <b>Level check</b>
            <span>
              {DISTRICT_CHALLENGE_SIZE} questions from all {words.length} words. Pass with {passMark('district')} to finish the level, or to test out any time.
            </span>
            <a className="btn ghost" href={href(['learn', 'vocab', d.level, d.id, 'challenge'])}>
              {districtDone(p, d.id) ? 'Take it again' : 'Take the level check'}
            </a>
          </div>
        </li>
      </ol>
      <button className="btn ghost wide" onClick={() => setAllWords(!allWords)} aria-expanded={allWords}>
        {allWords ? 'Hide the word list' : `See all ${words.length} words`}
      </button>
      {allWords && (
        <ul className="wordlist">
          {words.map((w) => {
            const r = p.words[w.sense] ?? newRecord();
            return (
              <li key={w.sense}>
                <a href={withWord(route, w.sense)}>
                  <b>{w.word}</b> <span className="muted">{w.meaning}</span>
                </a>
                <span className={`brick b-${r.state}`}>{BRICK_LABEL[r.state]}</span>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function Mission({ ix, route, district: d, n }: { ix: WordIndex; route: Route; district: District; n: number }) {
  const p = useLearner((s) => s.profile);
  const putRun = useLearner((s) => s.putRun);
  const endRun = useLearner((s) => s.endRun);
  const answerWord = useLearner((s) => s.answerWord);
  const recordMission = useLearner((s) => s.recordMission);
  const milestone = useLearner((s) => s.milestone);
  const [checked, setChecked] = useState<{ flow: Flow; result: TestResult } | null>(null);
  const list = missionList(p, ix, d);
  const m = list.find((x) => x.n === n);
  if (!m) return <ErrorBox message="This mission does not exist." />;
  if (!m.open) return <ErrorBox message={`Pass mission ${n - 1} first.`} />;
  const now = () => new Date().toISOString();
  const title = `${d.title} · Mission ${n}`;
  const crumbs = crumbsFor(ix, d.level, d, `Mission ${n}`);
  const openWord = (s: string) => (location.hash = withWord(route, s));
  const words = m.senses.map((s) => ix.bySense.get(s)!).filter(Boolean);
  const earlier = list.filter((x) => x.n < n).flatMap((x) => x.senses.map((s) => ix.bySense.get(s)!).filter(Boolean));
  const back = () => go(['learn', 'vocab', d.level]);
  const nextM = list.find((x) => x.n === n + 1);
  const run: MissionRun | undefined = p.runs[m.id];
  const earned = () => useLearner.getState().profile.wallet.earned;
  const learn = () => putRun(startMission(m, title, words, ix.words, now(), earned(), ix.nuance));
  const test = () => putRun(toCheck(startMission(m, title, words, ix.words, now(), earned(), ix.nuance), words, earlier, ix.words, now(), earned(), ix.nuance));

  if (checked) {
    return (
      <Finish
        flow={checked.flow}
        result={checked.result}
        title={checked.result.passed ? 'Mission passed!' : undefined}
        note={checked.result.passed ? 'Your new bricks are in the wall. These words come back for review tomorrow.' : 'Your answers still count, and missed words come back for review. Try the check again when ready.'}
        primary={
          checked.result.passed && nextM
            ? { label: `Next: Mission ${n + 1}`, go: () => (setChecked(null), go(['learn', 'vocab', d.level, d.id, 'm', String(n + 1)])) }
            : checked.result.passed
              ? { label: 'Continue', go: () => (setChecked(null), back()) }
              : { label: 'Try the check again', go: () => (setChecked(null), run && putRun(toCheck(run, words, earlier, ix.words, now(), earned(), ix.nuance))) }
        }
        secondary={checked.result.passed ? { label: 'Back to the level', go: () => (setChecked(null), back()) } : { label: 'Learn the words again', go: () => (setChecked(null), endRun(m.id)) }}
      />
    );
  }

  if (!run) {
    return (
      <>
        <Crumbs items={crumbs} />
        <h1>{title}</h1>
        <p className="lead">
          Learn {words.length} words one at a time and use each one straight away, then a short check ({passMark('mission')} on the new words to pass). Already know them? Take the test straight away.
        </p>
        <BrickWall ix={ix} senses={m.senses} />
        <div className="row mission-actions">
          <button className="btn big" onClick={learn}>
            📖 Learn
          </button>
          <a className="btn big ghost" href={href(['games', 'rush'], { m: m.id })}>
            🎮 Play
          </a>
          <button className="btn big ghost" onClick={test}>
            ✅ Test
          </button>
        </div>
      </>
    );
  }

  // Learning finished: celebrate, then the check.
  if (isDone(run.flow) && run.phase === 'learn') {
    return (
      <Finish
        flow={run.flow}
        title="Words learned!"
        note={`Now a quick check: ${words.length + Math.min(reviewCount(words.length), earlier.length)} questions${earlier.length ? ', with a few words from earlier missions' : ''}.`}
        primary={{ label: 'Start the check', go: () => putRun(toCheck(run, words, earlier, ix.words, now(), earned(), ix.nuance)) }}
        secondary={{ label: 'Later', go: back }}
      />
    );
  }
  if (isDone(run.flow)) {
    // A finished check left from before a reload: score it again (rewards are paid once).
    const result = scoreCheck(run.flow, m.senses);
    return <Finish flow={run.flow} result={result} primary={{ label: 'Continue', go: () => (endRun(m.id), back()) }} />;
  }

  return (
    <FlowPlayer
      flow={run.flow}
      ix={ix}
      onChange={(f) => putRun({ ...run, flow: f })}
      onAnswer={(q, ok, firstTry, eventId) => firstTry && q.sense && answerWord(q.sense, q.kind as QuestionKind, ok, eventId)}
      openWord={openWord}
      onExit={back}
      onFinish={(f) => {
        if (run.phase === 'learn') return putRun({ ...run, flow: f });
        const result = scoreCheck(f, m.senses);
        recordMission(m.id, result.score, result.passed, `mission-pass:${m.id}`);
        if (result.passed) {
          milestone('first', 20); // first finished mission: first mansion reward
          endRun(m.id);
        } else putRun({ ...run, flow: f });
        setChecked({ flow: f, result });
      }}
    />
  );
}

/** The mission's brick wall: one brick per word, coloured by how well you know it. */
function BrickWall({ ix, senses }: { ix: WordIndex; senses: string[] }) {
  const words = useLearner((s) => s.profile.words);
  return (
    <div className="wall" aria-label="Brick wall for this mission">
      {senses.map((s) => {
        const st = (words[s] ?? newRecord()).state;
        const w = ix.bySense.get(s);
        return (
          <span key={s} className={`wb b-${st}`} title={`${w?.word}: ${BRICK_LABEL[st]}`}>
            {w?.word}
          </span>
        );
      })}
    </div>
  );
}

function Challenge({ ix, route, kind, level, district }: { ix: WordIndex; route: Route; kind: 'level' | 'district'; level: LevelId; district?: District }) {
  const p = useLearner((s) => s.profile);
  const putFlow = useLearner((s) => s.putFlow);
  const endFlow = useLearner((s) => s.endFlow);
  const answerWord = useLearner((s) => s.answerWord);
  const recordMission = useLearner((s) => s.recordMission);
  const passLevel = useLearner((s) => s.passLevelChallenge);
  const [done, setDone] = useState<{ flow: Flow; result: TestResult } | null>(null);
  const id = kind === 'level' ? levelChallengeId(level) : districtChallengeId(district!.id);
  const words: Word[] = ix.words.filter((w) => (kind === 'level' ? w.level === level : w.district === district!.id));
  const lt = ix.levels.find((l) => l.id === level)!.title;
  const name = kind === 'level' ? `${lt} fast-track test` : `${district!.title} level check`;
  const size = Math.min(kind === 'level' ? LEVEL_CHALLENGE_SIZE : DISTRICT_CHALLENGE_SIZE, words.length);
  const crumbs = crumbsFor(ix, level, district, kind === 'level' ? 'Fast-track test' : 'Challenge');
  const back = kind === 'level' ? ['learn', 'vocab', 'levels'] : ['learn', 'vocab', level];
  const flow = p.flows[id];

  if (done) {
    return (
      <Finish
        flow={done.flow}
        result={done.result}
        title={done.result.passed ? (kind === 'level' ? 'Next level open!' : 'District finished!') : undefined}
        note={`${done.result.right} of ${done.result.total} right. Pass mark ${passMark(kind)}.`}
        primary={{ label: 'Continue', go: () => (setDone(null), go(back)) }}
        secondary={done.result.passed ? undefined : { label: 'Try again', go: () => setDone(null) }}
      />
    );
  }
  if (!words.length) return <Empty>No words here yet.</Empty>;

  if (!flow) {
    return (
      <>
        <Crumbs items={crumbs} />
        <h1>{name}</h1>
        <p className="lead">
          {size} questions. Pass mark {passMark(kind)}. Each answer shows Correct, or the right answer and why. Only your first answer counts.
        </p>
        {kind === 'level' && (
          <p className="muted">
            Passing opens the next level. The {lt} words you were not tested on are marked as skipped by test, not as learned, and stay available to study.
          </p>
        )}
        <button
          className="btn big"
          onClick={() => {
            const t = new Date().toISOString();
            putFlow(startFlow({ id: `${id}:${t}`, title: name, ref: id, mode: 'check', steps: challengeSteps(words, ix.words, size, `${id}:${t}`) }, t, p.wallet.earned));
          }}
        >
          Start the test
        </button>
      </>
    );
  }

  const finish = (f: Flow) => {
    const sc = score(f);
    const r = scoreTest(kind, sc.right, sc.total);
    if (kind === 'district') recordMission(id, r.score, r.passed, `district-pass:${id}`);
    if (kind === 'level' && r.passed) {
      const tested = new Set(f.steps.map((s) => (s.type === 'ask' ? s.q.sense : undefined)));
      passLevel(level, words.filter((w) => !tested.has(w.sense) && !isProven((p.words[w.sense] ?? newRecord()).state)).map((w) => w.sense), `level-pass:${level}`);
    }
    endFlow(id);
    setDone({ flow: f, result: r });
  };
  if (isDone(flow)) return <Finish flow={flow} primary={{ label: 'See result', go: () => finish(flow) }} />;

  return (
    <FlowPlayer
      flow={flow}
      ix={ix}
      onChange={putFlow}
      onAnswer={(q, ok, firstTry, eventId) => firstTry && q.sense && answerWord(q.sense, q.kind as QuestionKind, ok, eventId)}
      openWord={(s) => (location.hash = withWord(route, s))}
      onExit={() => go(back)}
      onFinish={finish}
    />
  );
}

const PLACEMENT_REF = 'placement';

/** Find my level: 4 questions per level (3 hand-written, 1 from the level's words). Levels below the result open as skipped by test. */
function Placement({ ix, route }: { ix: WordIndex; route: Route }) {
  const p = useLearner((s) => s.profile);
  const items = useContent('placement.json');
  const putFlow = useLearner((s) => s.putFlow);
  const endFlow = useLearner((s) => s.endFlow);
  const answerWord = useLearner((s) => s.answerWord);
  const passLevel = useLearner((s) => s.passLevelChallenge);
  const setLevel = useLearner((s) => s.setLevel);
  const [result, setResult] = useState<{ level: LevelId; byLevel: Partial<Record<LevelId, { right: number; total: number }>> } | null>(null);
  const flow = p.flows[PLACEMENT_REF];
  const crumbs = crumbsFor(ix, undefined, undefined, 'Find my level');
  if (items.error) return <ErrorBox message={items.error} retry={items.retry} />;
  if (!items.data) return <Empty>Loading the test…</Empty>;
  const levelsWithWords = LEVEL_IDS.filter((l) => !ix.emptyLevels.includes(l));

  if (result) {
    const title = ix.levels.find((l) => l.id === result.level)!.title;
    return (
      <>
        <Crumbs items={crumbs} />
        <div className="card result ok" role="status">
          <h1>Start at {title}</h1>
          <ul className="placement-scores">
            {levelsWithWords.map((l) => {
              const r = result.byLevel[l];
              return r ? (
                <li key={l}>
                  {ix.levels.find((x) => x.id === l)!.title}: {r.right} of {r.total}
                </li>
              ) : null;
            })}
          </ul>
          <p>Levels before {title} are open as skipped by test. Their words are not counted as learned, so you can still study them.</p>
          <div className="row">
            <a className="btn" href={href(['learn', 'vocab', result.level])}>
              Go to {title}
            </a>
          </div>
        </div>
      </>
    );
  }

  if (!flow) {
    return (
      <>
        <Crumbs items={crumbs} />
        <h1>Find my level</h1>
        <p className="lead">
          {levelsWithWords.length * 4} quick questions, 4 per level, from easy to hard. You start at the first level where you get fewer than 3 of 4 right ({passMark('level')}).
        </p>
        <button
          className="btn"
          onClick={() => {
            const id = `placement:${Date.now()}`;
            const qs = levelsWithWords.flatMap((l) => {
              const hand = items.data!.filter((x) => x[0] === l).map(([, word, options, answer], i) => {
                const w = ix.words.find((x) => x.word.toLowerCase() === word.toLowerCase());
                return { id: `${id}:${l}:h${i}`, kind: 'pick-meaning' as const, prompt: `What does "${word}" mean?`, options, answer, why: w ? `${w.word} means ${w.meaning}. Example: ${w.examples[0]}` : `${word} means ${answer}.`, sense: w?.sense };
              });
              const pool = ix.words.filter((w) => w.level === l && !hand.some((h) => h.sense === w.sense));
              const extra = hand.length < 4 && pool.length ? [pool[Math.floor(pool.length / 2)]] : [];
              return [...hand, ...extra.map((w) => wordQuestion(w, 'pick-meaning', ix.words, `${id}:${w.sense}`))];
            });
            putFlow(startFlow({ id, title: 'Find my level', ref: PLACEMENT_REF, mode: 'check', steps: qs.map((q) => ({ type: 'ask' as const, q })) }, new Date().toISOString(), p.wallet.earned));
          }}
        >
          Start
        </button>
      </>
    );
  }

  const finish = (f: Flow) => {
    const byLevel: Partial<Record<LevelId, { right: number; total: number }>> = {};
    firstTries(f).forEach(({ q, ok }) => {
      const l = q.id.split(':')[2] as LevelId;
      const lv = (q.sense && ix.bySense.get(q.sense)?.level) || l;
      const r = (byLevel[lv] ??= { right: 0, total: 0 });
      r.total++;
      if (ok) r.right++;
    });
    const level = recommendLevel(byLevel);
    for (const l of LEVEL_IDS.slice(0, LEVEL_IDS.indexOf(level))) {
      if (l === 'starter' || ix.emptyLevels.includes(l)) continue;
      passLevel(l, ix.words.filter((w) => w.level === l && !isProven((p.words[w.sense] ?? newRecord()).state)).map((w) => w.sense), `placement:${l}`);
    }
    setLevel(level);
    endFlow(PLACEMENT_REF);
    setResult({ level, byLevel });
  };
  if (isDone(flow)) return <Finish flow={flow} title="Test finished" primary={{ label: 'See my level', go: () => finish(flow) }} />;

  return (
    <FlowPlayer
      flow={flow}
      ix={ix}
      onChange={putFlow}
      onAnswer={(q, ok, firstTry, eventId) => firstTry && q.sense && answerWord(q.sense, 'pick-meaning', ok, eventId)}
      openWord={(s) => (location.hash = withWord(route, s))}
      onExit={() => go(['learn', 'vocab'])}
      onFinish={finish}
    />
  );
}

const RECALL_REF = 'recall';
const LEARN_REF = 'learnwords';
const RECALL_MAX = 15;
const LEARN_SIZE = 10;
const LEARNED = ['discovered', 'familiar', 'practiced', 'verified', 'retained', 'mastered'];

/** The learner's level: the one they chose or were placed at, else Starter. */
export function myLevel(p: ReturnType<typeof useLearner.getState>['profile']): LevelId {
  return p.levels.current ?? 'starter';
}

/** The next words to learn at a level: ones not met yet, in list order. */
function nextWords(p: ReturnType<typeof useLearner.getState>['profile'], ix: WordIndex, level: LevelId): Word[] {
  return ix.words.filter((w) => w.level === level && !LEARNED.includes(p.words[w.sense]?.state ?? 'unexplored'));
}

/** Start (or continue) a short learning session at your level, then open it. */
export function startLearning(ix: WordIndex) {
  const { profile: p, putFlow } = useLearner.getState();
  if (!p.flows[LEARN_REF]) {
    const words = nextWords(p, ix, myLevel(p)).slice(0, LEARN_SIZE);
    if (!words.length) return go(['learn', 'vocab']);
    const now = new Date().toISOString();
    // Learn is learning only (Shaik, 1 Dec): one word card after another, no questions. Play tests them later.
    const steps = words.map((w) => ({ type: 'teach' as const, teach: { kind: 'word' as const, sense: w.sense } }));
    putFlow(startFlow({ id: `learn:${now}`, title: 'Learn', ref: LEARN_REF, mode: 'learn', steps }, now, p.wallet.earned));
  }
  go(['learn', 'vocab', 'learn']);
}

/** Vocabulary home (Shaik, 1 Dec: "keep it simple"): your level, then two choices. Learn = new words at your level. Play = recall your level's words you've learned. */
function VocabHome({ ix }: { ix: WordIndex }) {
  const p = useLearner((s) => s.profile);
  const putFlow = useLearner((s) => s.putFlow);
  const levelId = myLevel(p);
  const lv = ix.levels.find((l) => l.id === levelId)!;
  const all = ix.words.filter((w) => w.level === levelId);
  const learned = learnedWords(p, ix).filter((w) => w.level === levelId);
  const left = nextWords(p, ix, levelId).length;
  const due = learned.filter((w) => isDue(p.words[w.sense], today())).length;

  const play = () => {
    if (p.flows[RECALL_REF]) return go(['learn', 'vocab', 'recall']);
    const now = new Date().toISOString();
    const d = today();
    // Like flashcard apps: words due today first, then the ones you know least.
    const order = [...learned].sort((a, b) => {
      const ra = p.words[a.sense], rb = p.words[b.sense];
      return Number(isDue(rb, d)) - Number(isDue(ra, d)) || ra.step - rb.step;
    });
    const kinds: QuestionKind[] = ['fill-gap', 'best-word', 'pick-word', 'pick-meaning'];
    const steps = order.slice(0, RECALL_MAX).map((w, i) => ({ type: 'ask' as const, q: wordQuestion(w, kinds[i % kinds.length], ix.words, `recall:${now}:${w.sense}`, ix.nuance) }));
    putFlow(startFlow({ id: `recall:${now}`, title: 'Play', ref: RECALL_REF, mode: 'learn', steps }, now, p.wallet.earned));
    go(['learn', 'vocab', 'recall']);
  };

  return (
    <>
      <Crumbs items={[{ label: 'Learn', path: ['learn'] }, { label: 'Vocabulary' }]} />
      <h1>Vocabulary</h1>
      <a className={`level-chip lv-${levelId}`} href={href(['learn', 'vocab', 'mylevel'])}>
        <span aria-hidden="true">{LEVEL_ICON[levelId]}</span> My level: <b>{lv.title}</b> <span className="muted">· change</span>
      </a>
      <p className="muted vh-progress">
        {learned.length} of {all.length} {lv.title} words learned
      </p>
      <div className="vh-choices">
        <button className="vh-card learn" onClick={() => startLearning(ix)} disabled={!left && !p.flows[LEARN_REF]}>
          <span className="vh-icon" aria-hidden="true">
            📖
          </span>
          <b>{p.flows[LEARN_REF] ? 'Continue learning' : 'Learn'}</b>
          <span>{left ? `${Math.min(LEARN_SIZE, left)} new ${lv.title} words` : `You've learned every ${lv.title} word. Pick the next level.`}</span>
          <span className="vh-how">Compare close words, hear them, use them</span>
        </button>
        <button className="vh-card play" onClick={play} disabled={learned.length < 4 && !p.flows[RECALL_REF]}>
          <span className="vh-icon" aria-hidden="true">
            🎮
          </span>
          <b>{p.flows[RECALL_REF] ? 'Continue playing' : 'Play'}</b>
          <span>
            {learned.length < 4 ? `Learn a few ${lv.title} words first. Then play with them here.` : `Play with your ${learned.length} ${lv.title} words${due ? ` · ${due} due today` : ''}`}
          </span>
          <span className="vh-how">Smart repeat: missed words come back sooner</span>
        </button>
      </div>
    </>
  );
}

/** Choose my level: the seven levels, the open ones to pick, and a level test for the rest. */
function MyLevel({ ix }: { ix: WordIndex }) {
  const p = useLearner((s) => s.profile);
  const setLevel = useLearner((s) => s.setLevel);
  const open = openLevelIds(p, ix);
  const cur = myLevel(p);
  return (
    <>
      <Crumbs items={[{ label: 'Vocabulary', path: ['learn', 'vocab'] }, { label: 'My level' }]} />
      <h1>My level</h1>
      <a className="pill" href={href(['learn', 'vocab', 'placement'])}>
        🧭 Not sure? Take the 5-minute level test
      </a>
      <div className="lvl-pick">
        {ix.levels.map((l) => {
          const isOpen = open.includes(l.id);
          return (
            <button
              key={l.id}
              className={`lvl-opt lv-${l.id} ${l.id === cur ? 'on' : ''}`}
              onClick={() => (isOpen ? (setLevel(l.id), go(['learn', 'vocab'])) : go(['learn', 'vocab', l.id, 'challenge']))}
            >
              <span className="lvl-icon" aria-hidden="true">
                {isOpen ? LEVEL_ICON[l.id] : '🔒'}
              </span>
              <span className="lvl-opt-t">
                <b>{l.title}</b>
                <span>{l.standard}</span>
              </span>
              <span className="lvl-opt-r">{l.id === cur ? '✓' : isOpen ? '' : 'Test to open'}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/** Learn: a short session of new words at your level, in the full-screen player. */
/**
 * Learn (Shaik, 1 Dec: "why learning looks like playing"): plain word cards one after another, like the old Wordhouse card.
 * No lesson player, no progress bar, no score, coins or trophy. "I know this word" and "Next word" just move on.
 * Questions and games happen only in Play.
 */
function LearnWords({ ix }: { ix: WordIndex; route: Route }) {
  const p = useLearner((s) => s.profile);
  const putFlow = useLearner((s) => s.putFlow);
  const endFlow = useLearner((s) => s.endFlow);
  const discover = useLearner((s) => s.discover);
  const markKnown = useLearner((s) => s.markKnown);
  const accent = p.settings.accent;
  const [doneN, setDoneN] = useState(0);
  const flow = p.flows[LEARN_REF];
  if (doneN) {
    return (
      <div className="learn-done">
        <h1>You learned {doneN} new words</h1>
        <p className="muted">Next time you Play, they will come up with the words you learned before.</p>
        <button className="btn" onClick={() => (setDoneN(0), startLearning(ix))}>
          Learn 10 more
        </button>
        <button className="btn ghost" onClick={() => (setDoneN(0), go(['learn', 'vocab']))}>
          Back to Vocabulary
        </button>
      </div>
    );
  }
  if (!flow) {
    go(['learn', 'vocab']);
    return null;
  }
  const senses = flow.steps.flatMap((st) => (st.type === 'teach' && st.teach.kind === 'word' ? [st.teach.sense] : []));
  const i = Math.min(flow.index, senses.length - 1);
  const w = ix.bySense.get(senses[i]);
  const move = (known: boolean) => {
    if (w) (known ? markKnown : discover)(w.sense);
    if (i + 1 >= senses.length) {
      endFlow(LEARN_REF);
      setDoneN(senses.length);
      window.scrollTo(0, 0);
      return;
    }
    putFlow({ ...flow, index: i + 1 });
    window.scrollTo(0, 0);
  };
  if (!w) {
    endFlow(LEARN_REF);
    go(['learn', 'vocab']);
    return null;
  }
  return (
    <div className="learn-card">
      <div className="lc-top">
        <button className="back-btn" onClick={() => go(['learn', 'vocab'])}>
          ‹ Vocabulary
        </button>
        <span className="muted">
          Word {i + 1} of {senses.length}
        </span>
      </div>
      <div className="tw-head">
        <h1 className="tw-word">{w.word}</h1>
        {canSpeak() && (
          <button className="sound" onClick={() => speak(w.word, accent)} aria-label={`Hear ${w.word}`}>
            🔊
          </button>
        )}
        <SaveStar sense={w.sense} />
      </div>
      <p className="tw-pos">
        {w.pos} <Pron w={w} accent={accent} />
      </p>
      <p className="tw-meaning">{w.meaning}</p>
      {w.examples[0] && <p className="tw-example">“{w.examples[0]}”</p>}
      <WordTabs key={w.sense} w={w} />
      <div className="lc-foot">
        <button className="btn ghost" onClick={() => move(true)}>
          I know this word
        </button>
        <button className="btn" onClick={() => move(false)}>
          {i + 1 >= senses.length ? 'Done' : 'Next word →'}
        </button>
      </div>
    </div>
  );
}

function learnedWords(p: ReturnType<typeof useLearner.getState>['profile'], ix: WordIndex): Word[] {
  return Object.entries(p.words)
    .filter(([s, r]) => ix.bySense.has(s) && LEARNED.includes(r.state))
    .map(([s]) => ix.bySense.get(s)!);
}

/** Play: recall the words you've learned, in the full-screen player. Answers move each word's next review (spaced repetition). */
function Recall({ ix, route }: { ix: WordIndex; route: Route }) {
  const p = useLearner((s) => s.profile);
  const putFlow = useLearner((s) => s.putFlow);
  const endFlow = useLearner((s) => s.endFlow);
  const answerWord = useLearner((s) => s.answerWord);
  const reward = useLearner((s) => s.reward);
  const [done, setDone] = useState<Flow | null>(null);
  const flow = p.flows[RECALL_REF];
  if (done) {
    const sc = score(done);
    return (
      <Finish
        flow={done}
        title={sc.right === sc.total ? 'Perfect recall!' : 'Nice work!'}
        note={`${sc.right} of ${sc.total} right first time. Words you missed come back sooner; words you knew wait longer.`}
        primary={{ label: 'Vocabulary', go: () => (setDone(null), go(['learn', 'vocab'])) }}
      />
    );
  }
  if (!flow) {
    go(['learn', 'vocab']);
    return null;
  }
  const finish = (f: Flow) => {
    endFlow(RECALL_REF);
    setDone(f);
  };
  if (isDone(flow)) return <Finish flow={flow} primary={{ label: 'Continue', go: () => finish(flow) }} />;
  return (
    <FlowPlayer
      flow={flow}
      ix={ix}
      onChange={putFlow}
      onAnswer={(q, ok, firstTry, eventId) => {
        if (firstTry && q.sense) answerWord(q.sense, q.kind as QuestionKind, ok, eventId);
        if (ok && firstTry) reward(`${q.id}:right`, { coins: 2 });
      }}
      openWord={(s) => (location.hash = withWord(route, s))}
      onExit={() => go(['learn', 'vocab'])}
      onFinish={finish}
    />
  );
}
