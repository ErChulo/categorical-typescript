# Categorical TypeScript

*From Natural Language to Executable Code through Category Theory*
*Del lenguaje natural al código ejecutable mediante la teoría de categorías*

A bilingual (English / Spanish) static web application. It teaches TypeScript, functional
programming, type theory and applied category theory. The learner starts at the terminal and
finishes with a working actuarial software project.

## Status

**P0 to P2.** This repository holds the baseline documents, the application shell with bilingual
routing and persistence, the curriculum graph, and lesson content as versioned JSON. Course content
for every module is not written yet. Module 01 is the only authored chapter, and it is a vertical
slice, not a finished course.

Ten mandatory owner amendments are now part of the plan: AMD-001 (TypeScript version
management, gate G21), AMD-002 (source-grounded content, gate G22), AMD-003 (exercise
classification, gate G23), AMD-004 (visual-first modeling, gate G24), AMD-005 (syntax
highlighting, gate G25), AMD-006 (engineering motivation and instructional continuity, gate G26),
AMD-007 (foundational completeness, gate G27), AMD-008 (dimensional analysis and semantic type
modeling, gate G28), AMD-009 (deliberate practice and exercise density, gate G29) and AMD-010
(design system, interactive mathematics and purposeful animation, gate G30). See
`docs/amendments/` and `docs/ACCEPTANCE-GATES.md`. None of these gates passes yet.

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
npm run validate:content   # validate the curriculum graph, the lesson files and the doc versions
npm run check:docs         # fail when a current-state doc disagrees with version.json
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
curriculum/               # authored lesson content (module 01 so far)
docs/                     # requirements, architecture, ADRs, coverage, open items
```

## Limits of this build

- Progress is stored in IndexedDB, with `localStorage` and memory fallbacks. Export/import keeps it
  portable. See ADR 0006.
- The assessment screen grades and stores practice attempts, but no module can pass while every
  published item is a draft (R-J14). The TypeScript laboratory and the five later workbench stages
  do not exist yet.
- Module 01 has two authored lessons (1.1 and 1.2), and module 08 has lesson 8.1. The other lessons are listed and marked as not authored. Later content stays on hold (OI-014) because AMD-002 needs a source record before the text.
- A labelled preview at `/:lang/preview/:lessonId` opens one authored lesson without unlocking its module, and stores no progress. The curriculum links to it from the locked M08 card.
- The three lessons are pending drafts with 20 source references. The provenance pipeline exists: `npm run validate:provenance` runs before every build, the monitor job re-checks the snapshots, and the Sources panel lists each reference in both languages.
- All domain content is fictional. This is an educational product, not a certified actuarial system.
