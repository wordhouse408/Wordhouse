import { useEffect } from 'react';
import { useLearner } from '../store/learner';
import { xpLevel } from '../engine/rewards';
import { href, parse, useRoute, withWord } from './router';
import { useWords } from './useWords';
import { WordCard } from './components/WordCard';
import { ErrorBox, Loading } from './components/Status';
import { Today } from './screens/Today';
import { Learn } from './screens/Learn';
import { Vocabulary } from './screens/Vocabulary';
import { Lessons } from './screens/Lessons';
import { World } from './screens/World';
import { Skilly } from './screens/Skilly';
import { Progress } from './screens/Progress';

const TABS = [
  ['today', 'Today', '☀️'],
  ['learn', 'Learn', '📚'],
  ['world', 'World', '🏰'],
  ['skilly', 'Skilly', '🤖'],
  ['progress', 'Progress', '📈'],
] as const;

export function App() {
  const route = useRoute();
  const { index, error, retry } = useWords();
  const migrate = useLearner((s) => s.migrate);
  const migrated = useLearner((s) => s.profile.migration.done);
  const setRoute = useLearner((s) => s.setRoute);
  const lastRoute = useLearner((s) => s.profile.lastRoute);
  const wallet = useLearner((s) => s.profile.wallet);
  const streak = useLearner((s) => s.profile.streak.count);
  const saveStatus = useLearner((s) => s.saveStatus);
  const recovered = useLearner((s) => s.recovered);

  // First open on this device: bring in saves from the current app.
  useEffect(() => {
    if (index && !migrated) migrate(index.words);
  }, [index, migrated, migrate]);

  // Keep your place: reopen where you left off, and remember each new place.
  useEffect(() => {
    if (!location.hash && lastRoute) location.replace(lastRoute.startsWith('#') ? lastRoute : '#' + lastRoute);
  }, [lastRoute]);
  useEffect(() => {
    const clean = { ...route.query };
    delete clean.word;
    setRoute(href(route.path, clean));
    window.scrollTo(0, 0);
  }, [route.path.join('/'), setRoute]); // eslint-disable-line react-hooks/exhaustive-deps

  const tab = route.path[0];
  const word = route.query.word && index ? index.bySense.get(route.query.word) : undefined;
  const closeWord = () => (location.hash = withWord(parse(location.hash), null));

  let screen;
  if (error && !index) screen = <ErrorBox message={error} retry={retry} />;
  else if (!index) screen = <Loading what="Opening SkillMansion" />;
  else if (tab === 'today') screen = <Today index={index} />;
  else if (tab === 'learn' && route.path[1] === 'vocab') screen = <Vocabulary index={index} route={route} />;
  else if (tab === 'learn' && route.path[1] === 'lessons') screen = <Lessons route={route} />;
  else if (tab === 'learn') screen = <Learn index={index} />;
  else if (tab === 'world') screen = <World />;
  else if (tab === 'skilly') screen = <Skilly />;
  else if (tab === 'progress') screen = <Progress index={index} />;
  else screen = <ErrorBox message="This page does not exist." />;

  return (
    <div className="app">
      <a className="skip" href="#main" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())}>
        Skip to content
      </a>
      <header className="top">
        <a className="brand" href="#/today">
          SkillMansion <span className="beta">test</span>
        </a>
        <div className="wallet" aria-label="Your wallet">
          <span title="Coins">🪙 {wallet.coins}</span>
          <span title="Skill bricks">🧱 {wallet.bricks}</span>
          <span title="XP level">⭐ Lv {xpLevel(wallet.xp)}</span>
          <span title="Day streak">🔥 {streak}</span>
        </div>
      </header>
      {recovered && <div className="notice">Your saved progress could not be read, so it was kept aside and the app started fresh.</div>}
      {saveStatus === 'failed' && <div className="notice">Progress can't be saved on this device right now (storage is full or blocked). Export it from Progress to keep it.</div>}
      <nav className="tabs-main" aria-label="Main">
        {TABS.map(([id, label, icon]) => (
          <a key={id} href={`#/${id}`} className={tab === id ? 'on' : ''} aria-current={tab === id ? 'page' : undefined}>
            <span aria-hidden="true">{icon}</span>
            {label}
          </a>
        ))}
      </nav>
      <main id="main" tabIndex={-1}>
        {screen}
      </main>
      {word && index && <WordCard word={word} district={index.districtById.get(word.district)?.title} onClose={closeWord} />}
    </div>
  );
}
