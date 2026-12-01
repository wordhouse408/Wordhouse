import { useEffect } from 'react';
import { useLearner } from '../store/learner';
import { xpLevel } from '../engine/rewards';
import { href, parse, useRoute, withWord } from './router';
import { useWords } from './useWords';
import { WordCard } from './components/WordCard';
import { ErrorBox, Loading } from './components/Status';
import { Home, Review } from './screens/Home';
import { Vocabulary } from './screens/Vocabulary';
import { Lessons } from './screens/Lessons';
import { Courses } from './screens/Courses';
import { Speaking } from './screens/Speaking';
import { Skills } from './screens/Skills';
import { Games } from './screens/Games';
import { Estate } from './screens/Estate';
import { Progress } from './screens/Progress';

// The bottom bar has three places, as planned from the start: Home, Games, My estate.
// Learning lives under Home (Grammar, Vocabulary, All skills). Your progress and settings are under "Me".
const TABS = [
  ['home', 'Home', '🏠'],
  ['games', 'Games', '🎮'],
  ['estate', 'My estate', '🏡'],
] as const;
const TAB_OF: Record<string, string> = { home: 'home', learn: 'home', skills: 'home', review: 'home', games: 'games', estate: 'estate', speak: 'home', courses: 'home' };
// Old addresses from the first test build keep working.
const ALIAS: Record<string, string> = { today: 'home', world: 'estate', progress: 'me', skilly: 'home' };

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

  useEffect(() => {
    const a = ALIAS[route.path[0]];
    if (a) location.replace('#/' + a);
  }, [route.path[0]]); // eslint-disable-line react-hooks/exhaustive-deps
  const tab = TAB_OF[route.path[0]] ?? '';
  const word = route.query.word && index ? index.bySense.get(route.query.word) : undefined;
  const closeWord = () => (location.hash = withWord(parse(location.hash), null));

  let screen;
  if (error && !index) screen = <ErrorBox message={error} retry={retry} />;
  else if (!index) screen = <Loading what="Opening SkillMansion" />;
  else {
    const [a, b] = route.path;
    if (a === 'home' || ALIAS[a] === 'home') screen = <Home index={index} />;
    else if (a === 'review') screen = <Review index={index} route={route} />;
    else if (a === 'learn' && b === 'vocab') screen = <Vocabulary index={index} route={route} />;
    else if (a === 'learn' && b === 'lessons') screen = <Lessons route={route} />;
    else if (a === 'learn' || a === 'skills') screen = <Skills route={route} />;
    else if (a === 'courses') screen = <Courses index={index} route={route} />;
    else if (a === 'speak') screen = <Speaking route={route} />;
    else if (a === 'games') screen = <Games index={index} route={route} />;
    else if (a === 'estate' || a === 'world') screen = <Estate />;
    else if (a === 'me' || a === 'progress') screen = <Progress index={index} />;
    else screen = <ErrorBox message="This page does not exist." />;
  }

  return (
    <div className="app">
      <a className="skip" href="#main" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())}>
        Skip to content
      </a>
      <header className="top">
        <a className="brand" href="#/home">
          SkillMansion <span className="beta">test</span>
        </a>
        <div className="wallet" aria-label="Your wallet">
          <span title="Day streak">🔥 {streak}</span>
          <span title="Coins">🪙 {wallet.coins}</span>
          <span title="Bricks">🧱 {wallet.bricks}</span>
          <span title="XP level" className="hide-xs">⭐ {xpLevel(wallet.xp)}</span>
        </div>
        <a className={`me ${route.path[0] === 'me' ? 'on' : ''}`} href="#/me" aria-label="Me: progress and settings">
          👤
        </a>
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
      {word && index && <WordCard word={word} district={index.districtById.get(word.district)?.title?.toLowerCase() === word.level ? undefined : index.districtById.get(word.district)?.title} onClose={closeWord} />}
    </div>
  );
}
