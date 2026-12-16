# Categorical TypeScript

*From Natural Language to Executable Code through Category Theory*
*Del lenguaje natural al código ejecutable mediante la teoría de categorías*

A bilingual (English / Spanish) static web application. It teaches TypeScript, functional
programming, type theory and applied category theory. The learner starts at the terminal and
finishes with a working actuarial software project.

## Status

**P0 to P2.** This repository holds the baseline documents, the application shell with bilingual
routing and persistence, the curriculum graph, and lesson content as versioned JSON. Course content
for every module is not written yet. Modules 01, 02, 03, 04, 08, 09, 10, 11, 12, 13 and 14 are authored chapters; they are
vertical slices, not a finished course.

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
npm run test:e2e       # Playwright smoke tests; first run: npx playwright install --with-deps chromium
npm run validate:content   # curriculum graph, lesson files, editorial inventory, doc versions, counts
npm run check:docs         # fail when a current-state doc disagrees with version.json
npm run check:counts       # fail when the generated counts block or an inline claim is stale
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
  correct; the rubric is a self-check guide and adds no points. Draft assessments record practice
  attempts only and cannot unlock a module (R-J14). Reference answers appear only after a pass or
  three attempts. Progress import rejects forged or inconsistent records: it checks the course
  revision, module and lesson ids, attempt scores and statuses, pass evidence, prerequisites,
  capstones and run records. Certificates are not built in this revision. Fresh learner progress
  reaches the M13 pilot from the dashboard start card; after an M13 pass, the dashboard next card
  continues to M14. The TypeScript laboratory and the five later workbench stages do not exist yet.
- Module 01 has two authored lessons (1.1 and 1.2), module 02 has lessons 2.1 and 2.2, module 03 has lessons 3.1 to 3.3, module 08 has lesson 8.1, module 09 has lessons 9.1 and 9.2, module 10 has lessons 10.1 and 10.2, module 11 has lessons 11.1 and 11.2, module 12 has lessons 12.1 and 12.2, and module 13 has lessons 13.1 and 13.2, and module 14 has lessons 14.1 and 14.2. The other lessons are listed and marked as not authored. Later content stays on hold (OI-014) because AMD-002 needs a source record before the text.
- A labelled preview at `/:lang/preview/:lessonId` opens one authored lesson only when its module is unlocked, and stores no progress. A locked lesson shows a locked message instead of lesson content, and locked module cards do not link to the preview.
- The lessons are pending drafts. `docs/CURRENT-STATE.md` gives the lesson, reference, source and concept counts. The provenance pipeline exists: `npm run validate:provenance` runs before every build, the monitor job re-checks the snapshots, and the Sources panel lists each reference in both languages.
- All domain content is fictional. This is an educational product, not a certified actuarial system.
