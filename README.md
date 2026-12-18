# Categorical TypeScript

*From Natural Language to Executable Code through Category Theory*
*Del lenguaje natural al código ejecutable mediante la teoría de categorías*

A bilingual (English / Spanish) static web application for learning TypeScript, functional
programming, type theory and applied category theory. The full path is designed to start at the
terminal and finish with a working actuarial software project. This build is an early slice; see
Status for what exists today.

## Status

**P0 to P2.** This repository holds the baseline documents, the application shell with bilingual
routing and persistence, the curriculum graph, and lesson content as versioned JSON. Course content
for every module is not written yet. Some modules have authored draft chapters; they are
vertical slices, not a finished course. `docs/CURRENT-STATE.md` gives the current counts.

Fourteen mandatory owner amendments are now part of the plan, AMD-001 to AMD-014. The first ten
are gates G21 to G30; AMD-011 to AMD-014 add gates G31 to G34. See `docs/amendments/` and
`docs/ACCEPTANCE-GATES.md`. No gate passes in full yet.

## Requirements

- Node.js 22.11 or newer (tested with Node 24.22.1)
- npm 11 (tested with npm 11.19.1)

## Commands

```bash
npm install            # install from the lockfile
npm run dev            # start the dev server on http://localhost:3000
npm run typecheck      # type-check the core package and the web app
npm test               # run the core unit tests
npm run test:e2e       # Playwright browser tests; first run: npx playwright install --with-deps chromium
npm run validate:content   # curriculum graph, lesson files, editorial inventory, doc versions, counts
npm run check:docs         # fail when a current-state doc disagrees with version.json
npm run check:counts       # fail when a generated count, inline count or browser test count is stale
npm run report:counts      # write the generated block in docs/CURRENT-STATE.md
npm run build          # hosted static build -> apps/web/dist
npm run build:offline  # single self-contained HTML file -> apps/web/dist-offline
npm run verify:version # fail when version.json, the pins and the compiler disagree
npm run typescript:check            # compare the pinned TypeScript with the latest stable
npm run typescript:upgrade -- <version>  # mechanical upgrade; manual review after
npm run sources:update -- <version>     # write the source update checklist
```

GitHub Actions runs these four checks on every push to `main` and every pull request
(`.github/workflows/ci.yml`). The same workflow has a `browser` job: it installs Chromium with its
system libraries (`npx playwright install --with-deps chromium`) and runs `npm run test:e2e`.
Separate Firefox and WebKit projects use `playwright.cross-browser.config.ts` through
`npm run test:e2e:firefox` and `npm run test:e2e:webkit`; `docs/CROSS-BROWSER.md` records the
environment and results.
Every Monday and on demand, `.github/workflows/typescript-monitor.yml`
checks the TypeScript version, re-hashes the source snapshots and runs the provenance check. When a
run fails, `docs/SOURCE-UPDATE.md` gives the steps, and `.github/workflows/source-update.yml` writes
the checklist for the release that failed.

The build runs `verify:version` first. `version.json` is the single version manifest; see
`docs/TYPESCRIPT-VERSIONS.md` for the freshness policy, the status phrases and the feature
inventory.

## Hosted builds

Vercel builds from `vercel.json`: `npm run build`, output `apps/web/dist`, and every path is
rewritten to `index.html`. The live site is <https://categorical-typescript.vercel.app>. The
project is linked to this repository, so every push to `main` deploys production.

GitHub Pages serves the same files from the `gh-pages` branch at
<https://erchulo.github.io/categorical-typescript/>. Rebuild that branch with:

```bash
npm run build -w @ct/web -- --base=/categorical-typescript/
cp apps/web/dist/index.html apps/web/dist/404.html   # deep links keep working
touch apps/web/dist/.nojekyll                        # Jekyll must not filter the assets
```

## Layout

```
apps/web/                 # React UI, routing, storage adapters
packages/course-core/     # pure curriculum data, progress rules, schema validation
apps/web/src/content/     # lesson JSON and the concept registry
sources/                  # source manifest and stored snapshots
docs/                     # requirements, architecture, ADRs, coverage, open items
```

## Limits of this build

- Progress is stored in IndexedDB, with `localStorage` and memory fallbacks. Export/import keeps it
  portable. See ADR 0006.
- The assessment screen grades and stores attempts. The reviewed assessments for modules 13 and
  14 can pass their module when the required written lessons are complete. M13 starts the reviewed
  pilot with no module prerequisite because M01 to M12 have no reviewed assessment; M14 still
  requires M13 to pass. Each reviewed part earns 20 points only when both exact answers are
  correct; the rubric is a self-check guide and adds no points.   Draft assessments record practice
  attempts only and cannot unlock a module (R-J14). Reference answers appear only after a pass or
  three attempts. Progress import, storage load, fallback mirror reads and saves reject forged or
  inconsistent records with the same strict shape and semantic validation: course revision,
  module and lesson ids, attempt scores and statuses, reviewed pass evidence, prerequisites,
  capstone attempt history and passes, and run records. The gated core mutations (`addAttempt`,
  `addCapstoneAttempt`, `markLessonComplete`, `markModulePassed`, `addRun`, `addChapterCycle`,
  `addRunAttempt`, `replaceRun` and `markCapstonePassed`) enforce the same preconditions and
  shape-and-semantic validation before writing progress. Reference answers and preview routes require a record that passes the
  same validation and the gate conditions. This
  is a local-first static build that bundles answers and runs all checks in the browser: it stops
  casual tampering and invalid states, but it cannot prevent a user who controls the client from
  reading bundled answers or building a fully consistent forged record. No backend or
  tamper-proof guarantee is claimed. Certificates are not built in this revision. Fresh learner progress
  reaches the M13 pilot from the dashboard start card. The dashboard next card links to the next
  incomplete written lesson, or to the assessment when all written lessons are done in a reviewed
  module. It skips empty modules such as M15 after M14 passes, and shows a clear state when no
  written module remains. Capstone workspaces exist at `/:lang/capstone/:capstoneId`. C01 opens
  after M13 and M14 pass; C02 to C06 chain after C01, and the optional projects share the pilot
  prerequisite. The workspace stores TypeScript source and evidence notes in the existing code
  draft store (reload and export preserve them), leaves Run disabled because there is no browser
  TypeScript compiler or execution sandbox (ADR 0014, OI-006, OI-035). A reviewed attempt is
  submitted through `ProgressProvider.submitCapstoneAttempt`, which recomputes reviewed exact
  answers, records the attempt through `addCapstoneAttempt`, and when the attempt passes calls
  `markCapstonePassed` with the evidence in the same step; both core calls use the one shared
  `capstoneGateProblems` gate without duplicating prerequisite checks. If the pass gate refuses
  the evidence, no attempt or pass is stored. When no capstone assessment is reviewed, the
  screen keeps the evidence-only `submitCapstone` path, which delegates to `markCapstonePassed`.
  Progress schema 6 stores
  capstone attempt history and pass evidence; a pass requires a reviewed capstone assessment
  definition, a stored passing capstone attempt for that capstone, passed prerequisites, a pass
  date not before the record, the prerequisite passes or the attempt, and non-blank evidence
  within the raw 2000-character limit (whitespace padding cannot bypass it). All 12 capstones
  remain unreviewed because the app registers no capstone assessment (`CAPSTONE_ASSESSMENTS` is
  empty) and no brief exists, so a submission is refused with `Capstone C01 has no reviewed
  capstone assessment.` and no capstone attempt or pass can be recorded yet. `AssessmentPage` and
  `CapstonePage` share one reviewed five-part form and attempt history (`ReviewedAttempt.tsx`),
  which grades exact answers only on submit and shows no part score, running total or criterion
  credit before an attempt is stored. The shared form and capstone path are covered with a
  test-only reviewed C01 definition in `CapstonePage.test.tsx` and the real M13 assessment in
  `AssessmentPage.test.tsx`; course completion and certificates remain unreachable (OI-041).
  The TypeScript laboratory and
  the five later workbench stages do not exist yet.
- The lesson files under `apps/web/src/content/lessons/` are the source of truth for authored lessons, and `packages/course-core/src/curriculum.ts` marks each lesson as authored or not. The other lessons are listed and marked as not authored. `docs/CURRENT-STATE.md` gives the current counts. Later content stays on hold (OI-014) because AMD-002 needs a source record before the text.
- A labelled preview at `/:lang/preview/:lessonId` opens one authored lesson only when its module is unlocked, and stores no progress. A locked lesson shows a locked message instead of lesson content, and locked module cards do not link to the preview.
- The lessons are pending drafts. `docs/CURRENT-STATE.md` gives the lesson, reference, source and concept counts. The provenance pipeline exists: `npm run validate:provenance` runs before every build, the monitor job re-checks the snapshots, and the Sources panel lists each reference in both languages.
- All domain content is fictional. This is an educational product, not a certified actuarial system.
