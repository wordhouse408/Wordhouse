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

## Checks before release (B-40)

Every push to `rebuild` runs type checks, unit tests (engines, storage, content validation, a 10,500-word load test)
and a build on GitHub (see `.github/workflows/rebuild-checks.yml`). Before copying a build to `/next/`, also run
the browser journey locally: serve the repo root with `python3 -m http.server 8765`, then `node e2e/journey.cjs` in `app/`.

## Rollback

- **TEST (/next/)**: every deploy is its own commit on `main`. To go back, check out the previous commit's `next/`
  folder (`git checkout <commit> -- next`) and commit it. Learners' saved progress is not affected.
- **PROD (root)**: the current app stays unchanged until the switch is approved. When the switch happens it will be
  one commit, so rolling back is reverting that one commit.
- **Learner data**: old saves (`wordhouse-v1`, `skillmansion-v1`) are copied to backup keys before migration and are
  never written. Importing a progress file first saves the current progress under a `-before-import-` key.
