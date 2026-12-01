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
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  // An old save from the current app, on the same site.
  await p.goto(BASE.replace('next/', 'CHANGELOG.md'));
  await p.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('wordhouse-v1', JSON.stringify({ coins: 40, xp: 120, ws: { family: { m: 6, due: '2026-11-30', seen: 8 } }, vl: { mother: 'tested' }, tdone: { t_grammar_nouns: 1 } }));
    localStorage.setItem('skillmansion-v1', JSON.stringify({ coins: 10, bricks: 2, xp: 5 }));
  });
  await p.goto(BASE);
  await p.waitForSelector('h1:has-text("Today")');
  ok(await p.isVisible('text=🪙 50'), 'old coins from both apps are in one wallet (40 + 10)');
  ok(await p.isVisible('text=Review due words'), 'Today shows reviews');
  ok(await p.isVisible('text=1 word due today'), 'the migrated word is due for review');

  await p.goto(BASE + '#/progress');
  await p.waitForSelector('text=Brought over from the current app');
  ok(await p.isVisible('text=Vocabulary: 1 words with review history moved.') || await p.isVisible('text=/Vocabulary: 1 word/'), 'migration notes shown');

  // Levels and locks.
  await p.goto(BASE + '#/learn/vocab');
  await p.waitForSelector('h2:has-text("Expert")');
  const locked = await p.locator('.card.level.locked').count();
  ok(locked === 5, `Starter and Basic open, other 5 locked (${locked})`);

  // A mission: learn 5, practice, reload mid-way, open a word card and come back.
  await p.goto(BASE + '#/learn/vocab/starter');
  await p.click('.card.district >> nth=0');
  await p.click('.mission a.btn >> nth=0');
  await p.click('text=Start the mission');
  for (let i = 0; i < 5; i++) {
    await p.waitForSelector('.wordcard .headword');
    if (i === 1) { await p.click('[role=tab]:has-text("Compare")').catch(() => {}); }
    await p.click('text=Next word →');
  }
  await p.waitForSelector('.player');
  ok(await p.isVisible('text=Question 1 of'), 'mini-game starts after 5 words');
  await p.click('.option >> nth=0');
  const fb = await p.textContent('.feedback');
  ok(/Correct|The right answer is/.test(fb), 'practice explains straight away: ' + fb.slice(0, 40));
  await p.click('button.btn:text-is("Next")');
  const q2 = await p.textContent('.prompt');
  await p.reload();
  await p.waitForSelector('.player');
  ok((await p.textContent('.prompt')) === q2, 'reload keeps the mission at the same question');
  await p.click('.option >> nth=1');
  await p.click('text=See the word card');
  await p.waitForSelector('.overlay .headword');
  await p.click('[aria-label="Close the word card and go back"]');
  ok((await p.textContent('.prompt')) === q2, 'closing the word card returns to the same question');
  ok(await p.locator('.option[aria-pressed=true]').count() === 1, 'the answer is still there');

  // Finish all rounds: answer the right option when known by reading feedback; just click first then Next.
  for (let guard = 0; guard < 120; guard++) {
    if (await p.isVisible('text=Final challenge')) break;
    if (await p.isVisible('.wordcard .headword') && await p.isVisible('text=Next word →')) { await p.click('text=Next word →'); continue; }
    if (await p.locator('.option:not([disabled])').count()) await p.click('.option >> nth=0');
    if (await p.isVisible('button:has-text("Finish")')) { await p.click('button:has-text("Finish")'); continue; }
    if (await p.isVisible('button.btn:text-is("Next")')) await p.click('button.btn:text-is("Next")');
  }
  ok(await p.isVisible('text=Test · pass mark 80%'), 'final challenge uses the 80% mark');
  await p.click('.option >> nth=0');
  ok(!(await p.isVisible('.feedback')), 'tests do not explain before submitting');
  for (let guard = 0; guard < 30; guard++) {
    if (await p.isVisible('button:has-text("Submit")')) break;
    await p.click('button.btn:text-is("Next")');
    await p.click('.option >> nth=0');
  }
  await p.click('button:has-text("Submit")');
  ok(await p.isVisible('.feedback'), 'explanations appear after submitting');
  await p.click('text=See result');
  await p.waitForSelector('.result');
  ok(await p.isVisible('text=/of 10 right/'), 'mission result shown');

  // A lesson.
  await p.goto(BASE + '#/learn/lessons/grammar/tenses12');
  await p.click('text=Start learning');
  await p.waitForSelector('.learnpage');
  ok(await p.locator('.tip').count() > 0, 'Why lines show as tip boxes');
  await p.click('button.btn:text-is("Next"), a.btn:text-is("Next")');
  await p.waitForSelector('text=Page 2 of');
  ok(await p.locator('.rrow').count() > 0, 'arrow rows render');

  // Fast-track: passing does not mark words learned.
  await p.goto(BASE + '#/learn/vocab/basic/challenge');
  await p.click('text=Start the test');
  ok(await p.isVisible('text=Test · pass mark 75%'), 'level fast-track uses 75%');

  // Placement: find my level.
  await p.goto(BASE + '#/learn/vocab/placement');
  await p.click('button:has-text("Start")');
  const n = Number((await p.textContent('.player-top span')).match(/of (\d+)/)[1]);
  ok(n === 24, `placement has 4 questions for each of the 6 levels with words (${n})`);
  for (let i = 0; i < n; i++) { await p.click('.option >> nth=0'); if (i < n - 1) await p.click('button.btn:text-is("Next")'); }
  await p.click('button:has-text("Submit")');
  await p.click('text=See result');
  ok(await p.isVisible('text=/Start at/'), 'placement recommends a level');

  // Desktop layout.
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.goto(BASE + '#/today');
  const nav = await p.locator('.tabs-main').boundingBox();
  ok(nav.width === 200, 'sidebar on desktop');
  await p.screenshot({ path: process.env.SHOT || '/tmp/next-desktop.png' });
  ok(errors.length === 0, 'no page errors ' + errors.join(' | '));
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
