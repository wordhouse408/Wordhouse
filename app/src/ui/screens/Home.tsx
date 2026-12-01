import { useState } from 'react';
import { today } from '../../engine/dates';
import { isDone, score, startFlow, type Flow } from '../../engine/flow';
import { isDue, type QuestionKind } from '../../engine/mastery';
import { wordQuestion } from '../../engine/questions';
import { useLearner } from '../../store/learner';
import { Finish } from '../components/Finish';
import { Skilly } from '../components/Skilly';
import { FlowPlayer } from '../components/FlowPlayer';
import { myLevel, startLearning } from './Vocabulary';
import { go, href, withWord, type Route } from '../router';
import type { WordIndex } from '../useWords';

const REVIEW_MAX = 20;
const REVIEW_REF = 'review';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/** Home: one big Continue button, then the few big choices: Grammar, Vocabulary, all skills. */
export function Home({ index: ix }: { index: WordIndex }) {
  const p = useLearner((s) => s.profile);
  const putFlow = useLearner((s) => s.putFlow);
  const d = today();
  const due = Object.entries(p.words)
    .filter(([s, r]) => isDue(r, d) && ix.bySense.has(s))
    .sort((a, b) => a[1].step - b[1].step)
    .map(([s]) => ix.bySense.get(s)!);
  const run = Object.values(p.runs)[0];
  const goal = p.settings.dailyGoal;
  const right = p.daily.day === d ? p.daily.right : 0;
  const pct = Math.min(1, right / goal);

  const startReview = () => {
    const now = new Date().toISOString();
    const kinds: QuestionKind[] = ['fill-gap', 'pick-word', 'best-word', 'pick-meaning'];
    const steps = due.slice(0, REVIEW_MAX).map((w, i) => ({ type: 'ask' as const, q: wordQuestion(w, kinds[i % kinds.length], ix.words, `review:${now}:${w.sense}`, ix.nuance) }));
    putFlow(startFlow({ id: `review:${now}`, title: 'Review', ref: REVIEW_REF, mode: 'learn', steps }, now, p.wallet.earned));
    go(['review']);
  };

  const lv = ix.levels.find((l) => l.id === myLevel(p))!;
  let hero: { label: string; title: string; sub: string; go: () => void };
  if (p.flows[REVIEW_REF]) hero = { label: 'Continue', title: 'Your review', sub: 'Pick up where you stopped', go: () => go(['review']) };
  else if (p.flows.learnwords) hero = { label: 'Continue', title: `${lv.title} words`, sub: 'Pick up where you stopped', go: () => startLearning(ix) };
  else if (run) {
    const dist = ix.districtById.get(run.mission.district);
    hero = { label: 'Continue', title: run.title, sub: 'Pick up where you stopped', go: () => go(['learn', 'vocab', dist?.level ?? '', run.mission.district, 'm', String(run.mission.n)]) };
  } else if (due.length >= 5) hero = { label: 'Start review', title: `Review ${Math.min(due.length, REVIEW_MAX)} words`, sub: 'Keep them for good: today, tomorrow, a week, then months', go: startReview };
  else hero = { label: 'Start', title: `${lv.title} words`, sub: 'Learn new words at your level', go: () => startLearning(ix) };

  return (
    <div className="home">
      <div className="home-top">
        <div>
          <p className="muted">{greeting()}</p>
          <h1>Ready to learn?</h1>
        </div>
        <div className="ring" style={{ ['--p' as string]: pct }} role="img" aria-label={`Daily goal: ${Math.min(right, goal)} of ${goal} right answers`}>
          <span>
            {Math.min(right, goal)}/{goal}
          </span>
        </div>
      </div>

      <button className="hero-btn" onClick={hero.go}>
        <span className="hero-text">
          <b>{hero.title}</b>
          <span>{hero.sub}</span>
        </span>
        <span className="hero-go">{hero.label} ▶</span>
      </button>
      {due.length > 0 && !hero.title.startsWith('Review') && !p.flows[REVIEW_REF] && (
        <button className="pill" onClick={startReview}>
          🔁 {due.length} word{due.length === 1 ? '' : 's'} to review
        </button>
      )}

      <div className="big3 big4">
        <a className="big-choice c2" href={href(['learn', 'vocab'])}>
          <span className="bc-icon" aria-hidden="true">
            📖
          </span>
          <b>Vocabulary</b>
          <span>{ix.words.length.toLocaleString()} words, 7 levels</span>
        </a>
        <a className="big-choice c1" href={href(['skills'])}>
          <span className="bc-icon" aria-hidden="true">
            🎓
          </span>
          <b>Academy</b>
          <span>9 academies, grammar included</span>
        </a>
        <a className="big-choice c3" href={href(['games'])}>
          <span className="bc-icon" aria-hidden="true">
            🎮
          </span>
          <b>Games</b>
          <span>Play with your words, earn coins</span>
        </a>
        <a className="big-choice c4" href={href(['estate'])}>
          <span className="bc-icon" aria-hidden="true">
            🏡
          </span>
          <b>My estate</b>
          <span>Spend coins, build your mansion</span>
        </a>
      </div>

      <Skilly ix={ix} onReview={startReview} />

    </div>
  );
}

/** Review due words in the full-screen player. Missed words come back until they are right. */
export function Review({ index: ix, route }: { index: WordIndex; route: Route }) {
  const p = useLearner((s) => s.profile);
  const putFlow = useLearner((s) => s.putFlow);
  const endFlow = useLearner((s) => s.endFlow);
  const answerWord = useLearner((s) => s.answerWord);
  const [done, setDone] = useState<Flow | null>(null);
  const flow = p.flows[REVIEW_REF];
  if (done) {
    const sc = score(done);
    return <Finish flow={done} title="Review done!" note={`${sc.right} of ${sc.total} right first time. Missed words come back sooner.`} primary={{ label: 'Home', go: () => (setDone(null), go(['home'])) }} />;
  }
  if (!flow) {
    go(['home']);
    return null;
  }
  const finish = (f: Flow) => {
    endFlow(REVIEW_REF);
    setDone(f);
  };
  if (isDone(flow)) return <Finish flow={flow} primary={{ label: 'Home', go: () => finish(flow) }} />;
  return (
    <FlowPlayer
      flow={flow}
      ix={ix}
      onChange={putFlow}
      onAnswer={(q, ok, firstTry, eventId) => firstTry && q.sense && answerWord(q.sense, q.kind as QuestionKind, ok, eventId)}
      openWord={(s) => (location.hash = withWord(route, s))}
      onExit={() => go(['home'])}
      onFinish={finish}
    />
  );
}
