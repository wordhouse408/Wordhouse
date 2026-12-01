import { useState } from 'react';
import { useContent } from '../../content/load';
import { today } from '../../engine/dates';
import { isDone, score, startFlow, type Flow } from '../../engine/flow';
import { isDue, type QuestionKind } from '../../engine/mastery';
import { wordQuestion } from '../../engine/questions';
import { useLearner } from '../../store/learner';
import { Finish } from '../components/Finish';
import { Skilly } from '../components/Skilly';
import { FlowPlayer } from '../components/FlowPlayer';
import { nextMission } from '../progress';
import { go, href, withWord, type Route } from '../router';
import type { WordIndex } from '../useWords';

const REVIEW_MAX = 20;
const REVIEW_REF = 'review';
const FEATURED = ['public', 'charisma', 'show', 'conversation', 'business', 'voice'];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/** Home: one big Continue button, then the few big choices: Grammar, Vocabulary, all skills. */
export function Home({ index: ix }: { index: WordIndex }) {
  const p = useLearner((s) => s.profile);
  const putFlow = useLearner((s) => s.putFlow);
  const ac = useContent('academies.json');
  const d = today();
  const due = Object.entries(p.words)
    .filter(([s, r]) => isDue(r, d) && ix.bySense.has(s))
    .sort((a, b) => a[1].step - b[1].step)
    .map(([s]) => ix.bySense.get(s)!);
  const run = Object.values(p.runs)[0];
  const next = nextMission(p, ix);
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

  let hero: { label: string; title: string; sub: string; go: () => void };
  if (p.flows[REVIEW_REF]) hero = { label: 'Continue', title: 'Your review', sub: 'Pick up where you stopped', go: () => go(['review']) };
  else if (run) {
    const dist = ix.districtById.get(run.mission.district);
    hero = { label: 'Continue', title: run.title, sub: run.phase === 'check' ? 'The check is waiting' : `${run.mission.senses.length} words · pick up where you stopped`, go: () => go(['learn', 'vocab', dist?.level ?? '', run.mission.district, 'm', String(run.mission.n)]) };
  } else if (due.length >= 5) hero = { label: 'Start review', title: `Review ${Math.min(due.length, REVIEW_MAX)} words`, sub: 'Keep them for good: today, tomorrow, a week, then months', go: startReview };
  else if (next)
    hero = {
      label: 'Start',
      title: `${next.district.title}`,
      sub: `${ix.levels.find((l) => l.id === next.level)?.title} · Mission ${next.mission.n} · ${next.mission.senses.length} new words`,
      go: () => go(['learn', 'vocab', next.level, next.district.id, 'm', String(next.mission.n)]),
    };
  else hero = { label: 'Open', title: 'Every open mission is done', sub: 'Take a fast-track test to open the next level', go: () => go(['learn', 'vocab']) };

  const featured = (ac.data?.academies ?? []).filter((a) => FEATURED.includes(a.id));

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

      <div className="big3">
        <a className="big-choice c1" href={href(['learn', 'lessons', 'grammar'])}>
          <span className="bc-icon" aria-hidden="true">
            Aa
          </span>
          <b>Grammar</b>
          <span>44 lessons, all 12 tenses</span>
        </a>
        <a className="big-choice c2" href={href(['learn', 'vocab'])}>
          <span className="bc-icon" aria-hidden="true">
            📖
          </span>
          <b>Vocabulary</b>
          <span>{ix.words.length.toLocaleString()} words, 7 levels</span>
        </a>
        <a className="big-choice c3" href={href(['skills'])}>
          <span className="bc-icon" aria-hidden="true">
            🎯
          </span>
          <b>All skills</b>
          <span>{ac.data ? `${ac.data.academies.length} academies` : 'Speaking, people, work'}</span>
        </a>
      </div>

      <Skilly ix={ix} onReview={startReview} />

      <a className="pill course-pill" href={href(['courses'])}>
        📅 100-day courses: a small plan every day
      </a>

      {featured.length > 0 && (
        <>
          <h2>Talk anywhere with confidence</h2>
          <div className="chips-row">
            {featured.map((a) => (
              <a key={a.id} className="skill-chip" href={href(['skills', a.id])}>
                <span aria-hidden="true">{a.icon}</span> {a.title}
              </a>
            ))}
          </div>
        </>
      )}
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
