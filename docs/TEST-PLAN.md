# Test plan

Status: P2. Core rules, content schema, the import path and the storage adapter have automated
tests.

## Automated (Vitest, Node)

| Area | File | What it proves |
|---|---|---|
| Curriculum data | `packages/course-core/src/curriculum.test.ts` | every module, unique IDs, all 85 baseline IDs assigned, phases ordered |
| Graph rules | `packages/course-core/src/validation.test.ts` | missing prerequisite rejected, cycle rejected, self-reference rejected, valid graph accepted |
| Progress rules | `packages/course-core/src/progress.test.ts` | locked until prerequisites pass, M13 pilot entry available from fresh while M14 stays gated until M13 passes, no automatic pass, lesson completion recorded once, unknown module rejected, schema version checked, corrupted record rejected |
| Progress attempts | `packages/course-core/src/progress.test.ts` | an attempt is stored in order, survives a module pass, a version 1 file migrates with empty attempts, a malformed attempt is rejected on parse |
| Import validation | `packages/course-core/src/importValidation.test.ts` | accepts fresh, pending, practice, valid reviewed and valid run records; rejects a wrong revision, unknown module or lesson, duplicate lesson, unreviewed pass, missing pass evidence, missing lessons or prerequisites, inconsistent attempt score/status/reasons/variant sequence/order, partial self-marked reviewed parts, fabricated/unknown/mismatched/out-of-order reviewed critical errors, invalid capstones, bad run state, unknown run chapter, mismatched cycle id, unknown or out-of-assessment assignment items, wrong assignment blueprint and impossible assignment or cycle timing; a browser test uploads a forged file and confirms current progress is unchanged |
| Workbench model | `packages/course-core/src/workbench.test.ts` | title and text caps, annotation add and remove, duplicate refused, stale per language, strict parse |
| Workbench storage | `apps/web/src/storage/workbenchStore.test.ts` | IndexedDB round trip, corrupted project rejected and kept, localStorage fallback, memory reported as non-durable, clear |
| Storage adapter | `apps/web/src/storage/progressStore.test.ts` | IndexedDB round trip, one-time `localStorage` migration, fallback to `localStorage`, fallback to memory, downgrade when IndexedDB will not open, corrupted record rejected and kept, mirror for the pre-React readers, a refused save over the import limit, clear, write order |
| Content schema | `packages/course-core/src/content.test.ts` | version 5 accepted, version 4 migrated, version 2 migrated, an unknown version rejected, missing Spanish rejected, unknown key rejected, the sixteen IC elements enforced, concept ids checked, authored mismatch and missing content reported |
| Exercise bank | `packages/course-core/src/exerciseBank.test.ts` | schema groups and codes, the non-empty fixture-id rule, required rubric, duplicate id and prompt, unknown lesson, concept and variant, counting and target gaps |
| Reviewed assessments | `packages/course-core/src/assessment.ts`, `apps/web/src/content/content.test.ts` | two reviewed assessments (M13 and M14), five parts each, four five-point self-check criteria per part that add no points, six bank items per module used once, schema rejection, exact-answer checks, a part score of 20 only when both exact answers are correct and 0 otherwise, a critical error that blocks a pass, and the real-content import contract that accepts a fresh M13 pass and rejects M14 without M13 |
| Content files | `apps/web/src/content/content.test.ts` | every file parses, the set agrees with the curriculum, a broken file maps to its file and field, module 01 lessons 1.1 and 1.2 load |
| Seeded randomness | `packages/course-core/src/random.test.ts` | fixed xorshift32 vectors, the zero-seed replacement, stable seed hashing and a bounded float |
| Exercise selection | `packages/course-core/src/selector.test.ts` | blueprint rules, verified/concept/difficulty/code filters, duplicate ids, objective coverage, no repeat, the three novelty tiers (unseen, unattempted variant, least recently seen), same inputs give the same set, and each explicit failure |
| Course runs | `packages/course-core/src/courseRun.test.ts` | seed and id validation, run completion and archive once, cycle reset, refused attempts, one submission time, semantic run-state problems, and stored run, cycle and attempt records |
| Completion | `packages/course-core/src/completion.test.ts` | every module plus the six required capstones, unresolved critical errors, optional projects and Excel ignored, capstone evidence rules, version 2 migration and a run round trip |
| Import limit | `packages/course-core/src/importLimit.test.ts` | a full run of 129 graded attempts with 20-item assignments fits and loads, and the largest schema-allowed run record also fits |
| Passing policy | `packages/course-core/src/policy.test.ts` | the displayed numbers come from the grading constants, 89 fails and 90 passes, the checklist names outstanding work and ignores optional capstones |
| Policy screen | `apps/web/src/components/PassingPolicy.test.tsx` | the rules and checklist render in English and Spanish, with met and outstanding states, the right counts, and a count summary instead of ids |
| Editorial inventory | `packages/course-core/src/editorial.test.ts`, `scripts/check-editorial.mjs` | strict entry shape, a duplicate id, a lesson with no row, a reviewed row without a reviewer, a pass without evidence, and coverage of the lesson files; evidence paths must exist |

## Manual, per release

1. Open `/` and confirm the redirect to `/en/dashboard`.
2. Mark lessons 1.1 and 1.2 complete, reload, confirm the state is kept.
3. Switch to `/es/...`, confirm the same progress and Spanish labels, no clipped text.
4. Export progress, reset, import the file, confirm the state returns.
4a. Complete both lessons of module 01, open the assessment, submit with one blank answer: status
   `Missing evidence`. Submit five complete parts at 20 points: a practice pass, no extra attempt,
   and the history survives a reload.
4b. Open the workbench, paste a requirement in both languages, add an annotation, reload: the
   project returns. Remove the term from one text: the annotation is marked stale for it.
5. Import a text file that is not JSON, confirm a clear error and no data loss.
6. Toggle theme, confirm both themes read and the focus ring is visible on Tab.
7. Narrow the window to 360 px, confirm no horizontal scroll.
8. Run `npm run build:offline`, open the file with the network blocked, confirm no request is made.

## Browser tests, present

`npm run test:e2e` runs 41 Chromium tests. `tests/e2e/responsive.spec.ts` holds the 15-size
viewport matrix (eleven routes at each size), the language and theme check at three widths, the
orientation check, the panel-control check and the panel-resize check. The preview routes in the
matrix and panel tests seed an unlocked prerequisite in the localStorage mirror; M13 previews need
no seed because M13 is the reviewed pilot entry. The panel test also checks
that Tab and Shift+Tab stay in focus mode, both wrap edges, and the restored focus after Escape.
The resize test drags the separator, reloads to read the saved split, checks both 288 px limits by
keyboard and pointer, and checks that the handle is hidden at 390 px. `tests/e2e/smoke.spec.ts` holds twenty-two smoke tests: the dashboard, updated copy and
its seven routes, both module 01 lessons and the references of lesson 1.1, a failed exercise
check, the documented answer, the language switch with a kept draft, an export/import round trip,
a forged import rejected with the current record unchanged, a locked preview route blocked in both
languages with no stored progress and no preview link on the locked card, the composition preview
with seeded progress, its steps and reduced-motion controls, a check that an unlocked preview
changes no stored progress, session storage or IndexedDB, the bilingual M09.L2 preview with
its quantifier boundary, the bilingual M10.L2 preview with its expected readonly failure, the bilingual M11.L2 preview with its coproduct and exhaustiveness checks, the bilingual M12.L2
preview with its never, void and unit classification, the bilingual M13.L2 preview with its curry and uncurry round trips, the bilingual M14.L2 preview with its eight identity tests and expected TS2322, the optional Excel route with the core count unchanged, a fresh M13 path with no seed that opens the reviewed pilot assessment, completes one lesson, checks all 20 self-check boxes and submits wrong and blank exact answers to get 0/100 `CRITICAL_ERROR` with reference answers hidden, retries with the ten exact answers to get 20/20 parts and a pending pass, completes the last lesson, reads the reconciled `passedAt` and confirms M13 unlocks M14, an M14 path that checks the locked page, passes M13 through the interface, then completes one M14 lesson, checks all 20 self-check boxes and submits wrong and blank exact answers to get 0/100 `CRITICAL_ERROR` with reference answers hidden, retries with the ten exact answers to get 20/20 parts and a pending pass, completes the last lesson and reads the reconciled `passedAt`, a post-pass dashboard test that passes M13 through the interface and checks that "Continue where you stopped" links to M14, a fresh M13 path whose three
failed attempts keep reference answers hidden until the third, and the
wide-workspace and phone-width layout measurements. Twenty-two plus 19 gives 41. On 2026-12-14 the 34-test suite passed here (34 passed, 1.6m), including the M13.L2 preview test and the 80-card source count, with the temporary Chromium library extraction. The M14.L2 preview test raised the file to 35 tests and the source count to 82 cards. On 2026-12-15 all 35 passed here (35 passed, 1.7m) with a temporary Chromium library and font extraction, including the M14.L2 preview and the 82-card count; no assertion changed. The M14 assessment test raises the suite to 36; on 2026-12-15 all 36 passed here (36 passed, 1.1m) with the temporary Chromium library and font extraction, including the exact-answer critical error, the retry pass and the reconciled `passedAt`. The M13 assessment test raises the suite to 37; on 2026-12-15 all 37 passed here (37 passed, 1.7m) with the temporary Chromium library and font extraction, including the M13 and M14 exact-answer critical errors, retry passes, reconciled `passedAt` values and the M13 unlock of M14. The honesty-fix change adds three smoke tests; on 2026-12-15 all 40 passed here (40 passed, 2.1m) with a temporary Chromium library and font extraction, including the locked preview gate, the exhausted-attempt reference answer check and the forged-import rejection. The M13 pilot-entry change brought the suite to 40; all 40 passed here on 2026-12-15 (40 passed, 2.1m), including the dashboard start card, the fresh M13 assessment path through the chapter link, the M14 path through a real M13 pass and the fresh M13 preview. The post-pass dashboard test raises the suite to 41; all 41 passed here on 2026-12-15 (41 passed, 1.9m), including the M13 pass leading the dashboard next card to M14. CI installs the system libraries and runs all 41. The `browser` job in
`.github/workflows/ci.yml` installs Chromium with its system libraries and runs the suite on every
push to `main`, every pull request and a manual start. Run 48774889682 passed all three jobs,
including the six tests that existed then (2026-12-11). This container has no browser system
libraries by default. On 2026-12-11 the 29 tests also ran here (29 passed) after the Ubuntu noble
libraries and fonts were extracted into a temporary directory; that workaround is not committed. On 2026-12-13 the 32 tests ran here (32 passed), including the M09.L2, M10.L2 and M11.L2 tests. On 2026-12-13 the 33 tests passed here (1.1m), including the M12.L2 preview test and the 77-card source count, using the same temporary library extraction.
Run 48816263074 passed all three
jobs with the 29 tests (browser job 51.4 seconds). Run 48816759783 passed after the docs commit
(browser job 45.0 seconds). Run 48841150608 passed all three jobs on 2026-12-11. Those CI runs
predate the M09 test. The layout evidence is in `docs/RESPONSIVE-LAYOUT-AUDIT.md`.

`npm run report:bank` writes `docs/EXERCISE-BANK-REPORT.md` from
`apps/web/src/content/exercise-bank.json`. It counts verified items toward targets, reports draft and
blocked items separately, and names every group and domain gap. The twelve verified M13 and M14
items put 4 at L2 and 8 at L3; the L1 and applied L5–L6 floors still fail, so the report shows 12
of 1,025.

`npm run check:editorial` validates `docs/editorial-inventory.json` against the lesson files and
fails when a lesson has no row, a row is malformed, or a reviewed row has no evidence. It runs inside
`validate:content` and alone. It proves coverage and shape; it does not judge prose, and no automated
check replaces the editorial review recorded in `docs/PEDAGOGICAL-EDITORIAL-AUDIT.md`.

`npm run check:bank` regenerates the report in memory and fails when the committed file differs. It
ignores the generated date, so a current report does not fail the next day. The CI `checks` job runs
it after `validate:content`, so a changed bank with a stale report fails the workflow. Run
48841150608 passed all three jobs on 2026-12-11, including this step.

Startup reports a registry that does not parse, instead of loading the course with no concept ids.
On 2026-12-11 a temporary break in `concepts.json` (a missing `title`) showed the content error page
in the browser: the file was `apps/web/src/content/concepts.json`, the field was `concepts.0.title`,
the message was `Invalid input: expected object, received undefined`, and the code was `SCHEMA`. The
file was put back, the page reloaded to the dashboard, and the four checks passed.

## Planned, not present

Type assertion tests with expected diagnostics (positive and negative), property tests for laws,
Firefox and WebKit browser runs, adversarial sandbox tests, offline request audit, contrast audit
(OI-031, OI-010). AMD-013 revision 1.1 adds the passing-policy display, the eligibility checklist
and the direct PDF and PNG exports; none is built, so no test exists yet.
