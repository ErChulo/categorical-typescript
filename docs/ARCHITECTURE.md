# Architecture

Status: P2. This document records what exists, not what is planned. Planned parts are marked.

## Shape

Local-first static single-page application. Functional core, imperative shell.

```
sources/                   source manifest and retrieved snapshots (development data)
scripts/                   version, upgrade and provenance checks
apps/web/                  shell: routes, React components, browser adapters
  src/content/             lesson JSON (schema 5), loader and startup validation
  src/i18n/                UI strings, English and Spanish
  src/storage/             IndexedDB wrapper, progress and workbench stores, export/import
packages/course-core/      pure: curriculum graph, progress rules, validation
curriculum/                raw authored content that is not yet wired to the reader
docs/                      requirements, ADRs, coverage, open items
```

## Dependency rule

`apps/web` depends on `packages/course-core`. Nothing depends on `apps/web`.

`packages/course-core` must not import React, the DOM, storage, `fetch` or `Date.now`. Time is
passed in as an argument. This keeps the rules testable in Node and reusable by a CLI later.

## Core model

- `CourseModule` — stable ID, phase, baseline module IDs, prerequisite IDs, bilingual title,
  lesson list, assigned domain, content status.
- `ProgressState` — `LOCKED | AVAILABLE | IN_PROGRESS | REVIEW_REQUIRED | PASSED`.
- `Attempt` — one graded assessment attempt: five part scores, critical errors, hints, variant
  (1 to 3), status and score.
- `ProgressRecord` — schema version, course revision, language, theme, per-module lesson
  completion, timestamps.
- `CurriculumGraph` — modules plus an index, built once, validated at startup.
- `DiagramDocument` — the canonical visual IR (AMD-004, ADR 0008): a versioned union of typed
  graph, commutative diagram, string diagram, entity relationship, state machine and functor.
  Layout is optional and separate. `validateDiagram` returns path, code and message for each
  defect, and never infers equality from geometry. Six model kinds exist; natural transformation
  and adjunction arrive with M24 and M30. The shell imports it from `@ct/course-core/diagram`, not
  from the package root, so the IR stays out of the app bundle until a screen uses it.

## Lesson content

Lesson bodies are JSON files in `apps/web/src/content/lessons/`, one per lesson. The schema lives in
`packages/course-core/src/content.ts` (version 5) and is strict. Version 5 adds `concepts` and the
IC01–IC16 `instructionalContract`. The loader reads every file with
`import.meta.glob`, parses it, and cross-checks the set against the curriculum. A bad file is
collected in `CONTENT_PROBLEMS`, and the app shows an error page that names the file, the field and
the check message. It never renders a blank page. The same checks run in
`npm run validate:content`, which fails the build.

The curriculum keeps an `authored` flag per lesson. Validation requires exact agreement: every
`authored: true` lesson has a file, and every file names a lesson that is `authored: true`. See
`docs/CONTENT-SCHEMA.md` and ADR 0005.

The editorial side is separate. `docs/editorial-inventory.json` holds one row per learner-facing
item, and `npm run check:editorial` (`packages/course-core/src/editorial.ts`) checks the row shape,
the lesson coverage and the evidence paths. It runs inside `validate:content` and alone. It proves
coverage and shape only. The review itself is recorded in `docs/PEDAGOGICAL-EDITORIAL-AUDIT.md`, and
the skill that guides it is `skills/categorical-pedagogy/SKILL.md` (AMD-014).

Schema v2 added three blocks to each file: `prerequisites` (modules and lessons), `version` (minimum
compiler, features, options, runtime, compatibility) and `provenance` (exercise class, origin,
domain, source references, review state). The loader also checks the minimum version against
`version.json` (a lesson may name an older minimum, not a newer one) and each feature id against
`docs/typescript-features.json`. The shell lessons are
`EX-002` drafts with no source yet; a verified item must name a source.

## Rules

`deriveModuleStatus(record, module, graph)` is the only place that decides a state:

1. A module with unpassed prerequisites is `LOCKED`.
2. A module with all lessons complete is `PASSED` only when `markModulePassed` stored a passed
   attempt. It never becomes `PASSED` without assessment evidence.
3. A module with some lessons complete is `IN_PROGRESS`.
4. Otherwise it is `AVAILABLE`.

M13 is the reviewed pilot entry (`PILOT_ENTRY_MODULE_ID`): it has no module prerequisite because
M01 to M12 have no reviewed assessment, while M14 still requires M13. Its lesson metadata has no
M12 prerequisite; M13.L1 recalls M12.L2 as background, and the concept registry keeps
`C-NEVER-UNIT` before `C-EXPONENTIALS` in teaching order.

Each module record also holds the attempt history (schema 2). `/:lang/assessment/:moduleId` grades one
attempt with the pure rules and appends it; a version 1 record is migrated on load or import.
Progress never lowers a state. Progress is read from IndexedDB when the browser provides it. The
adapter probes `localStorage` with a real write, falls back to `localStorage`, and then to memory
with a visible warning. The first load copies a record left by the `localStorage` era into
IndexedDB. The record loads before the first save, writes are serialized, and every write mirrors
the JSON into the old key for the two readers that run before React. See ADR 0006.

Schema 3 adds course runs, chapter cycles, run attempts with their assignment snapshots, and
capstone passes (AMD-012, AMD-013). The import limit is 1,000,000 characters. The same text goes
into the `localStorage` mirror, which shares a fixed budget: browsers allow 5 MiB of local storage
per origin (MDN), and a measured Chromium build accepted 5,242,880 UTF-16 code units in keys and
values together. The limit is therefore under a quarter of that budget. A full course run (43
modules with three graded attempts each and 20-item assignments) measured 533,492 characters,
under an eighth of it. A save over the limit is refused: the store writes nothing, keeps the
earlier copy, and returns a message that the app shows in its banner. A mirror write that hits the
quota is caught, IndexedDB stays the source of truth, and the export file stays the durability
guarantee.

## Routing

`/` redirects to `/en/`. Every route carries the language segment: `/:lang/dashboard`,
`/:lang/curriculum`, `/:lang/chapter/:moduleId`, `/:lang/assessment/:moduleId`, `/:lang/workbench`,
`/:lang/glossary`, `/:lang/sources`, `/:lang/settings`.

The router is `HashRouter` when the page is opened from `file:`, and `BrowserRouter` otherwise.
This makes the offline single-file build work without a server.

## Not built yet

TypeScript laboratory, diagram editor, the five later workbench stages, the prompt engine and the
execution sandbox. The workbench stores a requirement and its annotations in the `workbench`
store; the grading rules exist in `packages/course-core/src/grading.ts`
(see `docs/GRADING.md`), but no screen runs them. See `docs/OPEN-ITEMS.md`.
