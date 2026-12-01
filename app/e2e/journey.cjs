// Whole-journey check of the test build (../next) against a local server serving the repository root.
// Run: python3 -m http.server 8765 (in the repo root), then node e2e/journey.cjs
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/next/';
const ok = (c, m) => { if (!c) throw new Error('FAILED: ' + m); console.log('ok -', m); };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !/fonts\.g/.test(m.text()) && errors.push(m.text()));
  const prof = () => p.evaluate(() => JSON.parse(localStorage.getItem('skillmansion-app-v2')));
  // The right answer of the current question, read from the saved flow (test helper only).
  const rightAnswer = async (where) => {
    const pr = await prof();
    const f = where(pr);
    const s = f.steps[f.index];
    return s.type === 'ask' ? s.q.answer : null;
  };
  // Play a flow to the end, answering right (or wrong where asked). Teach steps are continued.
  const play = async (where, wrongAt = -1) => {
    for (let n = 0; n < 200; n++) {
      await p.waitForTimeout(60);
      if (await p.isVisible('.finish')) return;
      if (await p.isVisible('.sheet')) { await p.click('.sheet .btn'); continue; }
      if (await p.isVisible('text=Got it')) { await p.click('text=Got it'); continue; }
      if (await p.isVisible('.flow-foot .btn:text-is("Continue")')) { await p.click('.flow-foot .btn:text-is("Continue")'); continue; }
      if (await p.isVisible('.answer')) {
        const a = await rightAnswer(where);
        const opts = await p.$$eval('.answer', (xs) => xs.map((x) => x.textContent.replace(/^\d/, '')));
        const i = n === wrongAt ? opts.findIndex((o) => o !== a) : opts.indexOf(a);
        await p.click(`.answer >> nth=${i}`);
        await p.click('text=Check');
        await p.waitForSelector('.sheet');
        continue;
      }
    }
    throw new Error('flow did not finish');
  };

  // An old save from the current app, on the same site.
  await p.goto(BASE.replace('next/', 'CHANGELOG.md'));
  await p.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('wordhouse-v1', JSON.stringify({ coins: 40, xp: 120, ws: { family: { m: 6, due: '2026-11-30', seen: 8 } }, vl: { mother: 'tested' }, tdone: { t_grammar_nouns: 1 } }));
    localStorage.setItem('skillmansion-v1', JSON.stringify({ coins: 10, bricks: 2, xp: 5 }));
  });
  await p.goto(BASE);
  await p.waitForSelector('.hero-btn');
  ok(await p.isVisible('text=🪙 50'), 'old coins from both apps are in one wallet (40 + 10)');
  ok(await p.isVisible('text=1 word to review'), 'Home offers the migrated word for review');
  ok((await p.$$eval('.big-choice b', (xs) => xs.map((x) => x.textContent))).join(',') === 'Vocabulary,Academy,Games,My estate', 'Home: Vocabulary, Academy, Games, My estate');
  ok((await p.$$eval('.tabs-main a', (xs) => xs.map((x) => x.textContent.trim()))).join('|').includes('Home') && await p.isVisible('.tabs-main >> text=My estate'), 'bottom bar: Home, Games, My estate');

  await p.goto(BASE + '#/me');
  await p.waitForSelector('text=Brought over from the current app');
  ok(true, 'migration notes shown under Me');

  await p.goto(BASE + '#/learn/vocab/levels');
  await p.waitForSelector('h2:has-text("Expert")');
  ok((await p.locator('.card.level.locked').count()) === 5, 'Starter and Basic open, other 5 locked');

  // A mission from the Home button.
  await p.goto(BASE + '#/home');
  await p.click('.hero-btn');
  await p.waitForSelector('.tw-word');
  ok(!!(await prof()).flows.learnwords, 'Home Start opens Learn at your level (no missions)');
  ok((await prof()).flows.learnwords.steps.every((st) => st.type === 'teach'), 'Learn is learning only: no questions');
  await p.click('text=I know this word');
  await p.waitForSelector('.tw-word');
  ok(!(await p.isVisible('.answer')), 'I know this word goes straight to the next word');
  ok(!(await p.isVisible('.flow-top')) && (await p.textContent('.lc-top')).includes('Word 2 of'), 'Learn is plain word cards: no game player or progress bar');
  await p.click('.lc-top .back-btn');
  // The mission engine (still used by level paths) with its check.
  await p.goto(BASE + '#/learn/vocab/starter/starter-words/m/1');
  await p.click('button.btn.big:has-text("Learn")');
  await p.waitForSelector('.tw-word');
  ok(await p.isVisible('.flow') && !(await p.isVisible('.tabs-main')), 'lessons are full screen (no bars)');
  ok(await p.isVisible('.tw-meaning') && await p.isVisible('.tw-example mark'), 'new word: meaning and highlighted example');
  const mid = (pr) => Object.values(pr.runs)[0].flow;
  await p.click('text=Got it');
  await p.waitForSelector('.answer');
  // Wrong on purpose: right answer and why, and it comes back later.
  const before = (await mid(await prof())).steps.length;
  const a = await rightAnswer(mid);
  const opts = await p.$$eval('.answer', (xs) => xs.map((x) => x.textContent.replace(/^\d/, '')));
  await p.click(`.answer >> nth=${opts.findIndex((o) => o !== a)}`);
  await p.click('text=Check');
  await p.waitForSelector('.sheet.no');
  ok((await p.textContent('.sheet')).includes('Right answer: ' + a), 'wrong answer shows the right answer and why');
  ok((await mid(await prof())).steps.length === before + 1, 'a missed question comes back at the end');
  await p.click('text=Open the word card');
  await p.waitForSelector('.overlay .headword');
  await p.keyboard.press('Escape');
  await p.waitForSelector('.sheet.no');
  ok(true, 'closing the word card returns to the same place');
  await p.reload();
  await p.waitForSelector('.sheet.no');
  ok(true, 'reload keeps the mission at the same step');
  await p.click('.sheet .btn');
  await play(mid);
  ok(await p.isVisible('text=Words learned!'), 'learning ends with a celebration');
  await p.click('text=Start the check');
  await play(mid);
  ok(await p.isVisible('text=Mission passed!'), 'check passed (80% on new words and overall)');
  ok(await p.isVisible('.fin-parts >> text=New words'), 'result shows the new-words score');
  const pr1 = await prof();
  ok(pr1.mansion.milestones.includes('first'), 'first mission gives the first estate reward');
  ok(pr1.wallet.coins > 50, `coins earned (${pr1.wallet.coins})`);
  await p.click('text=Back to the level');
  await p.waitForSelector('.mission');

  // Every mission offers Learn, Play and Test; Play uses that mission's words.
  await p.goto(BASE + '#/learn/vocab/starter');
  await p.waitForSelector('.mission-actions');
  ok(/Learn.*Play.*Test/.test(await p.locator('.mission-actions').first().textContent()), 'missions show Learn, Play and Test');
  await p.locator('.mission-actions a:has-text("Play")').first().click();
  await p.waitForSelector('text=Go!');
  ok(true, 'Play opens Word Rush for that mission');
  await p.goto(BASE + '#/learn/vocab/starter');
  await p.waitForSelector('.mission-actions');
  await p.locator('.mission-actions button:has-text("Test")').nth(0).click();
  await p.waitForSelector('.answer');
  ok(Object.values((await prof()).runs).some((r) => r.phase === 'check'), 'Test goes straight to the check');
  // Vocabulary home: two choices, Learn and Play, at your level. Play recalls only words you have learned.
  await p.goto(BASE + '#/learn/vocab');
  await p.waitForSelector('.vh-card.play');
  ok(await p.isVisible('.vh-card.learn') && await p.isVisible('.level-chip') && !(await p.textContent('main, body')).includes('Mission'), 'Vocabulary: Learn and Play at your level, no missions');
  await p.click('.vh-card.play');
  await p.waitForSelector('.answer');
  const rec = (await prof()).flows.recall;
  const learnedSenses = Object.entries((await prof()).words).filter(([, r]) => ['discovered', 'familiar', 'practiced', 'verified', 'retained', 'mastered'].includes(r.state)).map(([s]) => s);
  ok(rec && rec.steps.every((st) => learnedSenses.includes(st.q.sense)), 'Play recalls only learned words');
  await p.click('.flow-top .icon');

  // A grammar lesson in the same player.
  await p.goto(BASE + '#/learn/lessons/grammar/present');
  await p.click('button.btn.big');
  await p.waitForSelector('.teach h1');
  await p.click('.flow-foot .btn');
  await p.waitForSelector('.tip');
  ok(true, 'lesson "Why" lines show as tip boxes');
  ok(await p.isVisible('.rrow'), 'lesson arrow rows render');
  await play((pr) => pr.flows['lesson:grammar/present']);
  ok(await p.isVisible('text=Lesson passed!'), 'grammar lesson passed');
  await p.click('text=Continue');

  // A skill academy with a starter lesson.
  await p.goto(BASE + '#/skills');
  await p.waitForSelector('.ac9');
  ok((await p.locator('.ac9').count()) === 9, 'nine academies listed');
  let tiles = 0;
  for (const id of ['vocabulary', 'grammar', 'comprehension', 'clarity', 'voice', 'body', 'connection', 'influence', 'showmanship']) {
    await p.goto(BASE + '#/skills/a/' + id);
    await p.waitForSelector('.ac9-head');
    const subs = await p.$$eval('.subj:has(.subj-badge.ok)', (xs) => xs.map((x) => x.getAttribute('href')));
    for (const h of subs) {
      await p.goto(BASE + h);
      await p.waitForSelector('.topic-row, .chip');
      tiles += await p.locator('.skill-tile').count();
    }
  }
  ok(tiles === 34, 'all 34 skill areas are inside the nine academies');
  await p.goto(BASE + '#/skills/a/voice/5.6');
  await p.click('.topic-head:has-text("Pitch")');
  ok(await p.isVisible('.chip:text-is("Range")'), 'a topic opens to show its parts (Voice › Modulation › Pitch)');
  await p.goto(BASE + '#/skills/show');
  await p.waitForSelector('.contrast-card');
  ok(await p.isVisible('text=3 lessons · more coming'), 'honest label on a new academy');
  ok((await p.locator('.lesson-row').count()) === 3, 'a new academy has 3 lessons');
  await p.locator('.lesson-row').first().click();
  await p.click('button.btn.big');
  await play((pr) => pr.flows['lesson:academy:show/show1']);
  ok(await p.isVisible('text=Lesson passed!'), 'Showmanship starter lesson passed');
  await p.click('text=Continue');

  // Tests.
  await p.goto(BASE + '#/learn/vocab/basic/challenge');
  await p.waitForSelector('h1');
  ok(await p.isVisible('text=Pass mark 75%'), 'level fast-track uses 75%');
  await p.goto(BASE + '#/learn/vocab/placement');
  await p.click('button:text-is("Start")');
  await p.waitForSelector('.answer');
  const pl = await prof();
  ok(pl.flows.placement.steps.length === 28, 'placement has 4 questions for each of the 7 levels');

  // Games and estate.
  await p.goto(BASE + '#/games/which-fits');
  await p.click('button.btn.big');
  await p.waitForSelector('.answer');
  ok((await p.textContent('.ask-label')).includes('fits'), 'Which fits? starts');
  await p.goto(BASE + '#/games/rush');
  await p.waitForSelector('text=Go!');
  ok(await p.isVisible('text=Go!'), 'Word Rush ready');
  await p.goto(BASE + '#/games');
  await p.waitForSelector('.game-card');
  ok((await p.locator('a.game-card').count()) === 9, 'all 9 games are playable from Games');
  await p.goto(BASE + '#/games/tiles');
  await p.click('button:text-is("Start")');
  await p.waitForSelector('.tile');
  ok((await p.locator('.slot').count()) > 0, 'Letter Tiles starts');
  await p.goto(BASE + '#/games/cross');
  await p.click('button:text-is("Start")');
  await p.waitForSelector('.cx');
  ok((await p.locator('.clues li').count()) >= 3, 'Mini Crossword builds a puzzle with clues');
  await p.goto(BASE + '#/speak');
  await p.waitForSelector('.game-card');
  ok((await p.locator('a.game-card').count()) === 6, 'Speaking studio lists small talk, 4 role-plays and lines');
  await p.goto(BASE + '#/speak/roleplay/' + encodeURIComponent('Job interview'));
  await p.waitForSelector('.bubble.them');
  await p.locator('.answer').first().click();
  await p.waitForSelector('.sheet-inline');
  ok(await p.isVisible('.sheet-inline p'), 'role-play explains the best reply after a choice');
  await p.goto(BASE + '#/courses/basics');
  await p.waitForSelector('.days');
  ok((await p.locator('.day').count()) === 100, '100-day course shows 100 days');
  await p.click('button:text-is("Start day 1")');
  await p.waitForSelector('.day-card');
  ok((await p.textContent('.day-card')).includes('Day 1'), 'starting a course shows day 1 with its mission');
  await p.goto(BASE + '#/estate');
  await p.waitForSelector('.shop-item');
  await p.click('.shop-item:has-text("Round rug") button');
  await p.waitForSelector('.room svg.placed');
  ok(true, 'bought a rug and it appears in the room');

  await p.setViewportSize({ width: 1280, height: 800 });
  await p.goto(BASE + '#/home');
  const box = await p.locator('.tabs-main').boundingBox();
  ok(box.width < 300 && box.height > 400, 'sidebar on desktop');
  // Bigger storage: the profile is in IndexedDB, and progress survives when localStorage is full.
  const idbProfile = () =>
    p.evaluate(
      () =>
        new Promise((ok) => {
          const r = indexedDB.open('skillmansion', 1);
          r.onsuccess = () => {
            const g = r.result.transaction('kv').objectStore('kv').get('skillmansion-app-v2');
            g.onsuccess = () => ok(g.result ? JSON.parse(g.result) : null);
          };
        }),
    );
  const inIdb = await idbProfile();
  ok(inIdb && inIdb.rev === (await prof()).rev, 'the profile is saved in IndexedDB too');
  const coinsBefore = inIdb.wallet.coins;
  await p.addInitScript(() => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === 'skillmansion-app-v2') throw new DOMException('full', 'QuotaExceededError');
      return set.call(this, k, v);
    };
  });
  await p.goto(BASE + '#/games/daily');
  await p.reload();
  await p.waitForSelector('input[aria-label="Your guess"]');
  await p.goto(BASE + '#/estate');
  await p.waitForSelector('.shop-item');
  const afford = p.locator('.shop-item button:not([disabled])').first();
  if (await afford.count()) await afford.click();
  await p.waitForTimeout(400);
  const after = await idbProfile();
  ok(after.wallet.coins !== coinsBefore || after.rev > inIdb.rev, 'progress still saves when localStorage is full');
  await p.reload();
  await p.waitForSelector('.shop-item');
  ok((await p.textContent('header')).includes(String(after.wallet.coins)), 'after a reload the app reads the IndexedDB copy');
  ok(errors.length === 0, 'no page errors ' + errors.join(' | '));
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
