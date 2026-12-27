# Architecture

Status: P2. This document records what exists, not what is planned. Planned parts are marked.

## Shape

Local-first static single-page application. Functional core, imperative shell.

```
sources/                   source manifest and retrieved snapshots (development data)
scripts/                   version, upgrade and provenance checks
apps/web/                  shell: routes, React components, browser adapters
  src/content/             lesson JSON (schema 6), loaders and validation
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
  completion, run and cycle records, capstone progress, archived progress, timestamps.
- `CurriculumGraph` — modules plus an index, built once, validated at startup.
- `DiagramDocument` — the canonical visual IR (AMD-004, ADR 0008): a versioned union of typed
  graph, commutative diagram, string diagram, entity relationship, state machine and functor.
  Layout is optional and separate. `validateDiagram` returns path, code and message for each
  defect, and never infers equality from geometry. Six model kinds exist; natural transformation
  and adjunction arrive with M24 and M30. The shell imports it from `@ct/course-core/diagram`, not
  from the package root, so the IR stays out of the app bundle until a screen uses it.

## Lesson content

Lesson bodies are JSON files in `apps/web/src/content/lessons/`, one per lesson. The schema lives in
`packages/course-core/src/content.ts` (version 6) and is strict. Version 5 added `concepts`. Version 6
removed the self-attested `instructionalContract` (ADR 0032). `content/index.ts` reads every file with
`import.meta.glob`, parses it, and cross-checks the set against the curriculum. It is for the tests
and for `npm run validate:content`, which fails the build. The application loads the lessons of one
module with `content/lessons.ts`, and the graded files with `content/graded.ts` at startup. A bad
graded file shows an error page that names the file, the field and the check message. A lesson that
does not load shows a message with one action. The page is never blank. See ADR 0029.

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

The pure read does not repeat the write checks: records enter the app only through validation on
import, load, migration, fallback and mirror read, and `save` refuses an invalid record.
`markModulePassed` takes the content context and enforces the same gate in core: reviewed
assessment, matching passing attempt in stored history, complete authored lessons, passed
prerequisites and full candidate validation. `addAttempt` and `markLessonComplete` also take the
context and validate the candidate before writing; `addAttempt` allows a valid reviewed passing
attempt to wait for the remaining lessons, and only `markModulePassed` writes a pass. The run,
cycle, run-attempt and archive transitions, and `markCapstonePassed`, take the context and apply
the same `validateImportedProgress` shape and semantic check. A capstone pass goes through the
one shared `capstoneGateProblems` gate in `capstone.ts`: the context needs a reviewed
`CapstoneAssessmentDefinition`, the capstone record needs a stored passing capstone attempt in
its attempt history, every prerequisite module or capstone must be passed, the pass date must
not be before the record, a prerequisite pass or the passing attempt, and evidence must be
non-blank within the raw 2000-character schema limit. `addCapstoneAttempt` stores attempts only
for a reviewed capstone assessment with passed prerequisites. `ProgressProvider.submitCapstoneAttempt`
recomputes reviewed exact answers with `reviewedAttemptInput`, records the attempt through
`addCapstoneAttempt`, and, when it passes, calls `markCapstonePassed` with the evidence in the
same operation; a refused pass gate leaves the record unchanged. A capstone with no reviewed
assessment delegates to `submitCapstone`, so the gate owns the refusal and every capstone write
commits through one helper that updates state and the record reference. `AssessmentPage` and
`CapstonePage` share one reviewed-attempt implementation in
`apps/web/src/components/ReviewedAttempt.tsx`: the five-part form, submission grading, status
keys, last-attempt result card and attempt history. The form grades exact answers only when the
learner submits and renders no part score, running total or criterion credit before the provider
stores the attempt. `CapstonePage` renders that form when a reviewed capstone assessment exists. C01 through C06 are
the reviewed required capstone pilots (ADR 0015, ADR 0016, ADR 0017, ADR 0018, ADR 0019, ADR 0020)
and optional D01, D02, D03, D04, D05 and D06 are reviewed optional domain pilots (ADR 0021, ADR 0022,
ADR 0023, ADR 0024, ADR 0025, ADR 0026): their bilingual briefs
and acceptance criteria are in `docs/capstones/`, all twelve five-part assessments are in
`CAPSTONE_ASSESSMENTS`, and the checks-only gate records real attempts and a pass from exact
answers, part evidence and notes without compiling or running project source.

Every written lesson is open. Prerequisites gate module and capstone passes, and the gate skips
modules with no lessons (`writtenModules` in `curriculum.ts`). `modulesFor` applies the prerequisites
that the migration waived for an earlier learner (ADR 0027).

Each module record also holds the attempt history (schema 2). `/:lang/assessment/:moduleId` grades one
attempt with the pure rules and appends it; a version 1 record is migrated on load or import.
Progress never lowers a state. Progress is read from IndexedDB when the browser provides it. The
adapter probes `localStorage` with a real write, falls back to `localStorage`, and then to memory
with a visible warning. The first load copies a record left by the `localStorage` era into
IndexedDB. The record loads before the first save, writes are serialized, and every write mirrors
the JSON into the old key for the two readers that run before React. Every load path and `save`
call `validateImportedProgress`, which checks the Zod shape and `progressImportProblems` with the
real content context; a failing record is discarded with a warning, a fallback mirror is used
only when it is valid, and a save that fails validation is refused without replacing the stored
copy. `readProgressMirror` validates
before the preview gate, so a hand-edited pass cannot unlock a preview. These checks run in the
client: the static build bundles reference answers and cannot prove a record against a user who
controls the browser. See ADR 0006.

Schema 5 adds archived module and capstone progress for chapter resets and course restarts.
Schema 4 added course runs, chapter cycles, run attempts with their assignment snapshots, and
capstone attempt history and pass evidence (AMD-012, AMD-013). Version 4 migrates with an empty
archive; version 3 migrates its old capstone passes to empty attempt lists, which the shared gate
rejects; versions 1 and 2 migrate to empty capstones. The import limit is 1,000,000 characters. The same text goes
into the `localStorage` mirror, which shares a fixed budget: browsers allow 5 MiB of local storage
per origin (MDN), and a measured Chromium build accepted 5,242,880 UTF-16 code units in keys and
values together. The limit is therefore under a quarter of that budget. A full course run (43
modules with three graded attempts each and 20-item assignments) measured 533,492 characters,
under an eighth of it. A save over the limit is refused: the store writes nothing, keeps the
earlier copy, and returns a message that the app shows in its banner. A mirror write that hits the
quota is caught, IndexedDB stays the source of truth, and the export file stays the durability
guarantee.

Runs start in the browser on first load: `ProgressProvider` makes a seed from 16 bytes of
`crypto.getRandomValues` and calls `ensureCourseRun`, which stores the next `RUN-` id; a reload
resumes the open run. Settings calls `restartCourseRun`, which archives the active run and
current module and capstone progress, closes open chapter cycles with the archived run, and
starts the next run with a new seed. The chapter page calls `resetChapterProgress`, which closes
the open chapter cycle, starts the next, archives and clears the chapter and every transitive
dependent returned by `chapterResetScope`, and shows a result notice; derived status re-evaluates
and the passes of dependent modules reset while their archived attempts and passes stay in the
record. Both actions ask for confirmation, show the scope, and move focus to the confirm button;
Escape or Cancel changes nothing and returns focus to the trigger. A successful chapter reset
removes the trigger and moves focus to its result notice; a successful restart returns focus to
its trigger. Archived progress keeps at most two entries and drops the oldest when a new archive is recorded; both transitions validate the
candidate and refuse a record over the 1 MB import limit. Archived entries store an explicit
chapter id for chapter resets or run id for course restarts; version 5 records migrate by
deriving those ids once from the stored cycle or run, using archived module ownership when
chapter timestamps collide and rejecting missing or ambiguous matches. Validation checks that
chapter-reset archived modules and capstones lie inside the named chapter's reset scope. The
dashboard run history lists runs
with their dates and shows archived progress entries newest first, including the reset or
restart time, the explicit chapter or archived run id, and the archived module passes,
completed lessons, attempts, capstone passes, evidence and attempt scores; links read those
stored ids, not timestamps. Selector assignment persistence and additional practice are not built yet.

## Routing

`/` redirects to `/en/`. Every route carries the language segment: `/:lang/dashboard`,
`/:lang/curriculum`, `/:lang/chapter/:moduleId`, `/:lang/assessment/:moduleId`,
`/:lang/capstone/:capstoneId`, `/:lang/workbench`, `/:lang/glossary`, `/:lang/sources`,
`/:lang/settings`. The capstone workspace opens only when its prerequisites pass and stores
`<capstoneId>.PROJECT` and `<capstoneId>.NOTES` drafts in the existing code store.

The router is `HashRouter` when the page is opened from `file:`, and `BrowserRouter` otherwise.
This makes the offline single-file build work without a server.

## Not built yet

A TypeScript laboratory for lessons. C01 through C06 and optional D01, D02, D03,
D04, D05 and D06 are reviewed checks-only capstone pilots with bilingual briefs in `docs/capstones/` and
twelve five-part assessments in the registry. The progress schema, shared gate and reviewed-attempt screen path store capstone
attempt history and passes, and no assessment compiles or runs learner TypeScript source
(ADR 0014). The workbench stores a requirement, its annotations and typed predicates in the
`workbench` store (schema 3 migrates schemas 1 and 2). One shared validator (`validateWorkbenchProject`)
owns every project rule. Every mutator, `parseWorkbenchText`, `projectProblems` and the predicate
preview generator calls it, so an accepted edit always reloads; update mutators pass their target
predicate id so the validator also rejects a missing target. The predicate stage checks typed inputs
and one-level AND/OR conditions, supports `contains` on strings, evaluates one sample case and
shows a TypeScript preview. A Node test fixture compiles the generated
guards with the pinned TypeScript 7.1.2 compiler and runs the emitted JavaScript for every type,
operator and combinator. The validator refuses to remove an annotation that a predicate reads.
Nested groups, whole-condition negation and linked value annotations are not built. The populated
predicate stage has three Chromium tests in `tests/e2e/workbench.spec.ts` at 1440, 390 and 320 px
widths, covering long identifiers at all three widths and touch taps, 44 px control dimensions
and alert wrapping at 390 and 320 px. The later stages:

```text
workbenchModel.ts --> workbenchCode.ts --> compiler.worker.ts --> sandbox.ts
 objects, arrows,      types, skeleton,     pinned compiler       iframe + Worker,
 equations, cases      composites, tests    (14 MB, on request)   3 s, no network
```

The first two are pure and in the core. The last two are in `apps/web/src/lab` (ADR 0030). The offline
build has neither. The grading rules in
`packages/course-core/src/grading.ts` are used by the assessment screen (see `docs/GRADING.md`).
See `docs/OPEN-ITEMS.md`.
