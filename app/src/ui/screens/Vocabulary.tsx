import { useState } from 'react';
import type { District, LevelId, Word } from '../../content/types';
import { passMark, scoreTest, type TestResult } from '../../engine/assessment';
import { BRICK_LABEL, isProven, newRecord, type QuestionKind } from '../../engine/mastery';
import { chunks, chunkGame, challenge, finalChallenge, startMission, type MissionRun } from '../../engine/mission';
import { rightCount, type Session } from '../../engine/session';
import { useLearner } from '../../store/learner';
import { Crumbs, type Crumb } from '../components/Crumbs';
import { QuestionPlayer } from '../components/QuestionPlayer';
import { Empty, ErrorBox } from '../components/Status';
import { WordCard } from '../components/WordCard';
import { districtChallengeId, districtDone, levelChallengeId, missionList, openLevelIds, provenCount } from '../progress';
import { go, href, withWord, type Route } from '../router';
import type { WordIndex } from '../useWords';

const LEVEL_CHALLENGE_SIZE = 20;
const DISTRICT_CHALLENGE_SIZE = 15;

export function Vocabulary({ index: ix, route }: { index: WordIndex; route: Route }) {
  const [, , L, D, a, b] = route.path;
  const level = ix.levels.find((l) => l.id === L);
  if (!L) return <Levels ix={ix} />;
  if (!level) return <ErrorBox message="This level does not exist." />;
  if (D === 'challenge') return <Challenge ix={ix} route={route} kind="level" level={level.id} />;
  if (!D) return <LevelView ix={ix} level={level.id} />;
  const d = ix.districtById.get(D);
  if (!d || d.level !== level.id) return <ErrorBox message="This district does not exist." />;
  if (a === 'challenge') return <Challenge ix={ix} route={route} kind="district" level={level.id} district={d} />;
  if (a === 'm' && b) return <Mission ix={ix} route={route} district={d} n={Number(b)} />;
  return <DistrictView ix={ix} district={d} route={route} />;
}

const crumbsFor = (ix: WordIndex, l?: LevelId, d?: District, last?: string): Crumb[] => {
  const c: Crumb[] = [{ label: 'Learn', path: ['learn'] }, { label: 'Vocabulary', path: ['learn', 'vocab'] }];
  if (l) c.push({ label: ix.levels.find((x) => x.id === l)!.title, path: ['learn', 'vocab', l] });
  if (d) c.push({ label: d.title, path: ['learn', 'vocab', d.level, d.id] });
  if (last) c.push({ label: last });
  return c;
};

function Levels({ ix }: { ix: WordIndex }) {
  const p = useLearner((s) => s.profile);
  const open = openLevelIds(p, ix);
  return (
    <>
      <Crumbs items={crumbsFor(ix)} />
      <h1>Vocabulary</h1>
      <p className="lead">Seven levels. Starter and Basic are open. Finish a level, or pass its fast-track test ({passMark('level')}), to open the next.</p>
      <div className="grid">
        {ix.levels.map((l) => {
          const words = ix.words.filter((w) => w.level === l.id);
          const ds = ix.districts.filter((d) => d.level === l.id).length;
          const isOpen = open.includes(l.id);
          return (
            <div key={l.id} className={`card level ${isOpen ? '' : 'locked'}`}>
              <div className="row">
                <h2>{l.title}</h2>
                <span className="grow" />
                <span className="tag">{isOpen ? 'Open' : '🔒 Locked'}</span>
              </div>
              <p>{l.purpose}</p>
              {words.length ? (
                <p className="muted">
                  {words.length} words · {ds} districts · {provenCount(p, words)} proven
                </p>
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

function LevelView({ ix, level }: { ix: WordIndex; level: LevelId }) {
  const p = useLearner((s) => s.profile);
  const setLevel = useLearner((s) => s.setLevel);
  const open = openLevelIds(p, ix).includes(level);
  const l = ix.levels.find((x) => x.id === level)!;
  const ds = ix.districts.filter((d) => d.level === level);
  return (
    <>
      <Crumbs items={crumbsFor(ix, level)} />
      <h1>{l.title}</h1>
      <p className="lead">{l.purpose}</p>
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
        <button className="btn ghost" onClick={() => setLevel(level)}>
          Make {l.title} my current level
        </button>
      )}
      <div className="grid">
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
      </div>
    </>
  );
}

function DistrictView({ ix, district: d, route }: { ix: WordIndex; district: District; route: Route }) {
  const p = useLearner((s) => s.profile);
  if (!openLevelIds(p, ix).includes(d.level)) return <ErrorBox message="This district's level is still locked." />;
  const ms = missionList(p, ix, d);
  const words = ix.words.filter((w) => w.district === d.id);
  return (
    <>
      <Crumbs items={crumbsFor(ix, d.level, d)} />
      <h1>{d.title}</h1>
      <p className="lead">
        {words.length} words in {ms.length} missions. Each mission: learn 5 words, play a short game, repeat, then a final challenge ({passMark('mission')} to pass).
      </p>
      <div className="missions">
        {ms.map((m) => {
          const running = p.runs[m.id];
          return (
            <div key={m.id} className={`card mission ${m.open ? '' : 'locked'}`}>
              <b>Mission {m.n}</b>
              <span className="muted">
                {m.senses.length} words{m.passed ? ` · best ${Math.round(m.best * 100)}%` : ''}
              </span>
              {m.open ? (
                <a className="btn" href={href(['learn', 'vocab', d.level, d.id, 'm', String(m.n)])}>
                  {running ? 'Continue' : m.passed ? 'Play again' : 'Start'}
                </a>
              ) : (
                <span className="tag">🔒 Pass mission {m.n - 1} first</span>
              )}
              {m.passed && <span className="tag ok">Passed</span>}
            </div>
          );
        })}
      </div>
      <div className="card">
        <b>District challenge</b>
        <p className="muted">
          {DISTRICT_CHALLENGE_SIZE} questions from all {words.length} words. Pass with {passMark('district')} to finish the district. You can take it any time to test out.
        </p>
        <a className="btn ghost" href={href(['learn', 'vocab', d.level, d.id, 'challenge'])}>
          {districtDone(p, d.id) ? 'Take it again' : 'Take the challenge'}
        </a>
      </div>
      <h2>All words</h2>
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
    </>
  );
}

function Mission({ ix, route, district: d, n }: { ix: WordIndex; route: Route; district: District; n: number }) {
  const p = useLearner((s) => s.profile);
  const putRun = useLearner((s) => s.putRun);
  const endRun = useLearner((s) => s.endRun);
  const answerWord = useLearner((s) => s.answerWord);
  const recordMission = useLearner((s) => s.recordMission);
  const [result, setResult] = useState<TestResult | null>(null);
  const m = missionList(p, ix, d).find((x) => x.n === n);
  if (!m) return <ErrorBox message="This mission does not exist." />;
  if (!m.open) return <ErrorBox message={`Pass mission ${n - 1} first.`} />;
  const now = () => new Date().toISOString();
  const title = `${d.title} · Mission ${n}`;
  const crumbs = crumbsFor(ix, d.level, d, `Mission ${n}`);
  const openWord = (s: string) => (location.hash = withWord(route, s));

  if (result) {
    return (
      <>
        <Crumbs items={crumbs} />
        <Result result={result} kind="mission" again={() => setResult(null)} back={['learn', 'vocab', d.level, d.id]} />
      </>
    );
  }

  const run: MissionRun | undefined = p.runs[m.id];
  if (!run) {
    const words = m.senses.map((s) => ix.bySense.get(s)!).filter(Boolean);
    return (
      <>
        <Crumbs items={crumbs} />
        <h1>{title}</h1>
        <p className="lead">
          {words.length} words in {chunks(m).length} rounds of up to 5. Learn them, play a short game after each round, then the final challenge.
        </p>
        <p className="muted">{words.map((w) => w.word).join(' · ')}</p>
        <button className="btn" onClick={() => putRun(startMission(m, title, now()))}>
          Start the mission
        </button>
      </>
    );
  }

  const cs = chunks(run.mission);
  const save = (r: MissionRun) => putRun(r);
  const kindOf = (s: Session, i: number): QuestionKind => s.questions[i].kind as QuestionKind;
  const step = run.phase === 'final' ? 'Final challenge' : `Round ${run.chunk + 1} of ${cs.length} · ${run.phase === 'learn' ? 'learn' : 'practice'}`;

  let body;
  if (run.phase === 'learn') {
    const sense = cs[run.chunk][run.card];
    const w = ix.bySense.get(sense);
    body = w ? (
      <WordCard
        word={w}
        district={d.title}
        position={{ index: run.card, total: cs[run.chunk].length }}
        onNext={() =>
          run.card + 1 < cs[run.chunk].length
            ? save({ ...run, card: run.card + 1 })
            : save({ ...run, phase: 'game', game: chunkGame(run, ix.bySense, ix.words, now()) })
        }
      />
    ) : (
      <ErrorBox message="A word in this mission is missing." />
    );
  } else if (run.phase === 'game' && run.game) {
    body = (
      <QuestionPlayer
        session={run.game}
        onChange={(g) => save({ ...run, game: g })}
        onAnswer={(g, i, ok) => answerWord(g.questions[i].sense!, kindOf(g, i), ok, `${g.id}:${i}`)}
        openWord={openWord}
        onDone={() =>
          run.chunk + 1 < cs.length
            ? save({ ...run, phase: 'learn', chunk: run.chunk + 1, card: 0, game: null })
            : save({ ...run, phase: 'final', game: null, final: finalChallenge(run, ix.bySense, ix.words, now()) })
        }
      />
    );
  } else if (run.phase === 'final' && run.final) {
    body = (
      <QuestionPlayer
        session={run.final}
        passMark={passMark('mission')}
        onChange={(f) => save({ ...run, final: f })}
        openWord={openWord}
        onDone={(f) => {
          f.questions.forEach((q, i) => answerWord(q.sense!, kindOf(f, i), f.answers[i] === q.answer, `${f.id}:${i}`));
          const r = scoreTest('mission', rightCount(f), f.questions.length);
          recordMission(m.id, r.score, r.passed, `mission-pass:${m.id}`);
          endRun(m.id);
          setResult(r);
        }}
      />
    );
  } else body = <ErrorBox message="This mission could not continue." retry={() => endRun(m.id)} />;

  return (
    <>
      <Crumbs items={crumbs} />
      <div className="row">
        <h1 className="grow">{title}</h1>
        <span className="tag">{step}</span>
      </div>
      {body}
    </>
  );
}

function Challenge({ ix, route, kind, level, district }: { ix: WordIndex; route: Route; kind: 'level' | 'district'; level: LevelId; district?: District }) {
  const p = useLearner((s) => s.profile);
  const putSession = useLearner((s) => s.putSession);
  const endSession = useLearner((s) => s.endSession);
  const answerWord = useLearner((s) => s.answerWord);
  const recordMission = useLearner((s) => s.recordMission);
  const passLevel = useLearner((s) => s.passLevelChallenge);
  const [result, setResult] = useState<TestResult | null>(null);
  const id = kind === 'level' ? levelChallengeId(level) : districtChallengeId(district!.id);
  const words: Word[] = ix.words.filter((w) => (kind === 'level' ? w.level === level : w.district === district!.id));
  const lt = ix.levels.find((l) => l.id === level)!.title;
  const name = kind === 'level' ? `${lt} fast-track test` : `${district!.title} challenge`;
  const size = Math.min(kind === 'level' ? LEVEL_CHALLENGE_SIZE : DISTRICT_CHALLENGE_SIZE, words.length);
  const crumbs = crumbsFor(ix, level, district, kind === 'level' ? 'Fast-track test' : 'Challenge');
  const back = kind === 'level' ? ['learn', 'vocab'] : ['learn', 'vocab', level, district!.id];
  const session = Object.values(p.sessions).find((s) => s.ref === id);

  if (result) {
    return (
      <>
        <Crumbs items={crumbs} />
        <Result result={result} kind={kind} again={() => setResult(null)} back={back} />
      </>
    );
  }
  if (!words.length) return <Empty>No words here yet.</Empty>;

  if (!session) {
    return (
      <>
        <Crumbs items={crumbs} />
        <h1>{name}</h1>
        <p className="lead">
          {size} questions. Pass mark {passMark(kind)}. You see the answers and explanations after you submit.
        </p>
        {kind === 'level' && (
          <p className="muted">
            Passing opens the next level. The {lt} words you were not tested on are marked as skipped by test, not as learned, and stay available to study.
          </p>
        )}
        <button className="btn" onClick={() => putSession(challenge(id, name, words, ix.words, size, new Date().toISOString()))}>
          Start the test
        </button>
      </>
    );
  }

  return (
    <>
      <Crumbs items={crumbs} />
      <h1>{name}</h1>
      <QuestionPlayer
        session={session}
        passMark={passMark(kind)}
        onChange={putSession}
        openWord={session.submitted ? (s) => (location.hash = withWord(route, s)) : undefined}
        onDone={(s) => {
          s.questions.forEach((q, i) => answerWord(q.sense!, q.kind as QuestionKind, s.answers[i] === q.answer, `${s.id}:${i}`));
          const r = scoreTest(kind, rightCount(s), s.questions.length);
          if (kind === 'district') recordMission(id, r.score, r.passed, `district-pass:${id}`);
          if (kind === 'level' && r.passed) {
            const tested = new Set(s.questions.map((q) => q.sense));
            passLevel(level, words.filter((w) => !tested.has(w.sense) && !isProven((p.words[w.sense] ?? newRecord()).state)).map((w) => w.sense), `level-pass:${level}`);
          }
          endSession(s.id);
          setResult(r);
        }}
      />
    </>
  );
}

function Result({ result: r, kind, again, back }: { result: TestResult; kind: 'mission' | 'district' | 'level'; again: () => void; back: string[] }) {
  const pct = Math.round(r.score * 100);
  return (
    <div className={`card result ${r.passed ? 'ok' : ''}`} role="status">
      <h1>{r.passed ? 'Passed' : 'Not yet'}</h1>
      <p className="big">
        {r.right} of {r.total} right ({pct}%)
      </p>
      <p>
        {r.passed
          ? kind === 'mission'
            ? 'The next mission is open. These words come back for review tomorrow.'
            : kind === 'district'
              ? 'District finished.'
              : 'The next level is open.'
          : `You need ${Math.round(r.needed * 100)}%. Your answers still count toward each word, and the words you missed come back for review.`}
      </p>
      <div className="row">
        <a className="btn" href={href(back)}>
          Continue
        </a>
        {!r.passed && (
          <button className="btn ghost" onClick={again}>
            Try again
          </button>
        )}
        <button className="btn ghost" onClick={() => go(['today'])}>
          Today
        </button>
      </div>
    </div>
  );
}
