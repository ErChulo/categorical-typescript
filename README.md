# Categorical TypeScript

*From Natural Language to Executable Code through Category Theory*
*Del lenguaje natural al código ejecutable mediante la teoría de categorías*

A bilingual (English / Spanish) static web application for learning TypeScript, functional
programming, type theory and applied category theory. The full path is designed to start at the
terminal and finish with a working actuarial software project. See Status for what exists
today.

## Status

**Release 1.2.** The course has 25 written modules (M01 to M24, M26) with one
assessment each, and 12 capstones. The other modules are on the roadmap. `docs/CURRENT-STATE.md` gives the counts and
`docs/V1-PLAN.md` gives the plan. ADR 0027 records the owner decisions for this release.

The amendments in `docs/amendments/` and the gates in `docs/ACCEPTANCE-GATES.md` stay as a register.
No gate passes in full.

## Requirements

- Node.js 22.11 or newer (tested with Node 24.22.1). The test runner needs Node.js 22.12 or newer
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

GitHub Actions runs the checks on every push to `main` and every pull request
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
- Every written lesson is open. Start at M01. Prerequisites are advice for lessons, and they gate the
  pass of a module or a capstone. Modules with no lessons show as "Roadmap" and do not count.
- To pass an assessment, give 10 of 10 exact answers and written evidence in each part. The course
  does not grade the text.
- Course completion = all written modules + C01 to C06. The course gives no certificate.
- A capstone pass means: answers checked, code not verified. The browser does not compile or run
  TypeScript (OI-006, OI-035). Run `npx tsc --noEmit` and your tests in your terminal. C01 has a test
  file for download.
- Agents wrote the lessons, the assessments and the briefs. A second agent reviewed them, but not yet
  the new content of release 1.2 (M08.L2, M15, M16 and M18 to M21). No human expert reviewed
  them. No person certified the Spanish text.
- The client contains the answers. It refuses a record that is not consistent, but it cannot stop a
  person who controls the browser.
- The five later workbench stages do not exist.
- The lesson files under `apps/web/src/content/lessons/` are the source of truth for authored lessons, and `packages/course-core/src/curriculum.ts` marks each lesson as authored or not. The other lessons are listed and marked as not authored. `docs/CURRENT-STATE.md` gives the current counts. A new claim needs a source record before the text (AMD-002).
- `/:lang/preview/:lessonId` shows one written lesson and stores no progress.
- The lessons are agent-written. `docs/CURRENT-STATE.md` gives the lesson, reference, source and concept counts. The provenance pipeline exists: `npm run validate:provenance` runs before every build, the monitor job re-checks the snapshots, and the Sources panel lists each reference in both languages.
- All domain content is fictional. This is an educational product, not a certified actuarial system.
