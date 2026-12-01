# SkillMansion (new app)

One React + TypeScript app that replaces the current prototype once Shaik approves it.
Requirements and backlog: https://claude.ai/artifact/FuGprcMmWYgbXemLCggVPA

- DEV: this folder on branch `rebuild`.
- TEST / UAT: built into `../next/` and published at https://wordhouse408.github.io/Wordhouse/next/
- PROD: the live app in the repository root, unchanged until approval.

## Layout
- `content/` all learning content as JSON (made once by `npm run import-content` from the current app's files).
- `src/engine/` the rules: `rules.ts` (pass marks, review days, rewards), mastery, assessment, rewards, sessions, missions, questions.
- `src/store/` the one learner profile (`skillmansion-app-v2`) and the migration of old saves.
- `src/ui/` screens and shared components (WordCard, QuestionPlayer, Crumbs).
- `tests/` unit and content tests (`npm test`); `e2e/journey.cjs` whole-journey check.

## Commands
npm install · npm test · npm run build (writes ../next) · node e2e/journey.cjs (with `python3 -m http.server 8765` in the repo root)
