# Test plan

Status: P2. Core rules, content schema, the import path and the storage adapter have automated
tests.

## Automated (Vitest, Node)

| Area | File | What it proves |
|---|---|---|
| Curriculum data | `packages/course-core/src/curriculum.test.ts` | every module, unique IDs, all 85 baseline IDs assigned, phases ordered |
| Graph rules | `packages/course-core/src/validation.test.ts` | missing prerequisite rejected, cycle rejected, self-reference rejected, valid graph accepted |
| Progress rules | `packages/course-core/src/progress.test.ts` | locked until prerequisites pass, M13 pilot entry available from fresh while M14 stays gated until M13 passes, no automatic pass, lesson completion recorded once, unknown module rejected, schema version checked, corrupted record rejected, shape-invalid candidate records refused |
| Progress attempts | `packages/course-core/src/progress.test.ts` | an attempt is stored in order, survives a module pass, a version 1 file migrates with empty attempts, a malformed attempt is rejected on parse |
| Import validation | `packages/course-core/src/importValidation.test.ts` | accepts fresh, pending, practice, valid reviewed and valid run records; rejects a bad shape, wrong revision, unknown module or lesson, duplicate lesson, unreviewed pass, missing pass evidence, missing lessons or prerequisites, inconsistent attempt score/status/reasons/variant sequence/order, partial self-marked reviewed parts, fabricated/unknown/mismatched/out-of-order reviewed critical errors, invalid capstone attempts and passes (no reviewed assessment, missing or failing passing attempt, pass before prerequisite or passing attempt, copied module attempt or mismatched parts, blank/oversized/whitespace-padded evidence, unknown capstone, bad pass date, missing prerequisites), bad run state, unknown run chapter, mismatched cycle id, unknown or out-of-assessment assignment items, wrong assignment blueprint, impossible assignment or cycle timing, an attempt after its run was archived and a run archived before completion; keeps reference answers locked for unfinished, forged and shape-bad records; a browser test uploads a forged file and confirms current progress is unchanged |
| Workbench model | `packages/course-core/src/workbench.test.ts` | title and text caps, annotation add and remove, duplicate refused, stale per language, strict parse |
| Workbench storage | `apps/web/src/storage/workbenchStore.test.ts` | IndexedDB round trip, corrupted project rejected and kept, localStorage fallback, memory reported as non-durable, clear |
| Storage adapter | `apps/web/src/storage/progressStore.test.ts` | IndexedDB round trip, a reviewed test-context capstone attempt/pass round trip through IndexedDB and the `localStorage` fallback while the default context rejects it on save, one-time `localStorage` migration, fallback to `localStorage`, fallback to memory, downgrade when IndexedDB will not open, corrupted record rejected and kept, hand-edited pass rejected on load, fallback and save, shape-bad record refused on save, save keeps the previous copy, preview mirror validates the record, mirror for the pre-React readers, a refused save over the import limit, clear, write order |
| Provider entry points | `apps/web/src/state/ProgressContext.test.tsx` | reviewed submission without exact answers refused, self-awarded scores recomputed to zero with a critical error for wrong answers, an out-of-order attempt rejected by stored validation returns an error, locked-module attempt refused, `submitCapstone` delegates to the core gate without a second prerequisite check and refuses a locked capstone, an unknown capstone and a reviewed capstone (D06 or C01) without a passing attempt without changing the record, and direct `importRecord` calls reject forged and shape-bad records without changing the current record; the provider auto-starts and resumes a run on load, restarts the course with a new run and archives progress, and resets a chapter while keeping unrelated progress |
| Capstone attempt screen and provider | `apps/web/src/pages/CapstonePage.test.tsx` | test-only reviewed C01 definition through the mocked content registry: provider recomputes exact answers, records a failing attempt, passes on variant 2 after a failing variant 1, refuses a reused variant and a locked, unknown or reviewed capstone without an attempt, leaves a passing attempt unrecorded when notes are blank, passes with notes, and commits the unreviewed delegation with a hidden test-only capstone through `submitCapstone` to state and `recordRef`; the screen records a failed attempt, shows its history and advances the variant, keeps a passing attempt out when notes are blank, passes once notes exist, records a passing second variant, ignores a double submit within one second, shows the exhausted three-attempt state with no form, renders the Spanish rule and evidence copy, and renders no part score before submission, with the real M13 and M14 pilots and the shared gate |
| Shared reviewed attempt screen | `apps/web/src/pages/AssessmentPage.test.tsx` | real reviewed M13 assessment through the shared `ReviewedAttempt.tsx` form: no part score, total or criterion credit is rendered before submission, the stored result card and history show the score afterward, the attempt is stored once, a double submit within one second stores at most one attempt, and the Spanish rule and evidence warning render without a pre-submit score |
| Integrity entry points | `apps/web/src/integrity.entrypoints.test.tsx` | direct calls with invalid, forged and hand-edited records: lesson and attempt gates, module and capstone gates including a test-only reviewed capstone that needs valid M13 and M14 passes and `addCapstoneAttempt` history, blank evidence refused, capstone attempt/pass serialization and export/import round trip, forged capstone storage and v3 migration rejection, dangling, invalid and archived-run transitions, reference-answer lock including shape-bad exhausted records, `validateImportedProgress` shape and semantics, storage load/save/mirror, preview status from the mirror, provider lesson marking, reviewed re-grade, duplicate and fourth-attempt refusal, forged capstone import rejection, and import revalidation |
| Content schema | `packages/course-core/src/content.test.ts` | version 5 accepted, version 4 migrated, version 2 migrated, an unknown version rejected, missing Spanish rejected, unknown key rejected, the sixteen IC elements enforced, concept ids checked, authored mismatch and missing content reported |
| Exercise bank | `packages/course-core/src/exerciseBank.test.ts` | schema groups and codes, the non-empty fixture-id rule, required rubric, duplicate id and prompt, unknown lesson, concept and variant, counting and target gaps |
| Reviewed assessments | `packages/course-core/src/assessment.ts`, `apps/web/src/content/content.test.ts` | two reviewed module assessments (M13 and M14), five parts each, four five-point self-check criteria per part that add no points, six bank items per module used once, schema rejection, exact-answer checks, a part score of 20 only when both exact answers are correct and 0 otherwise, a critical error that blocks a pass, capstone assessment schema parser/validator tests (empty registry accepted, malformed, four-part and wrongly typed definitions rejected, direct validator enforces five parts, capstone membership, uniqueness and rubric totals), and the real-content import contract that accepts a fresh M13 pass and rejects M14 without M13; the shipped `capstone-assessments.json` registry holds the reviewed C01, C02, C03, C04, C05, C06 and optional D01, D02, D03, D04, D05 and D06 pilots (five parts, each part four five-point rubric criteria and two exact-answer checks, C02, C03, C04, C05, C06, D01, D02, D03, D04, D05 and D06 each have one accepted answer per check, with verified answers matching `capstoneC01Reference.test.ts`, `capstoneC02Reference.test.ts`, `capstoneC03Reference.test.ts`, `capstoneC04Reference.test.ts`, `capstoneC05Reference.test.ts`, `capstoneC06Reference.test.ts`, `capstoneD01Reference.test.ts`, `capstoneD02Reference.test.ts`, `capstoneD03Reference.test.ts`, `capstoneD04Reference.test.ts`, `capstoneD05Reference.test.ts` and `capstoneD06Reference.test.ts`; C02 through C06, D01, D02, D03, D04, D05 and D06 rubric and prompt answer disclosure is guarded), so all twelve curriculum capstones are reviewed |
| Content files | `apps/web/src/content/content.test.ts` | every file parses, the set agrees with the curriculum, a broken file maps to its file and field, module 01 lessons 1.1 and 1.2 load |
| Seeded randomness | `packages/course-core/src/random.test.ts` | fixed xorshift32 vectors, the zero-seed replacement, stable seed hashing and a bounded float |
| Exercise selection | `packages/course-core/src/selector.test.ts` | blueprint rules, verified/concept/difficulty/code filters, duplicate ids, objective coverage, no repeat, the three novelty tiers (unseen, unattempted variant, least recently seen), same inputs give the same set, and each explicit failure |
| Course runs | `packages/course-core/src/courseRun.test.ts` | seed and id validation, run completion and archive once, cycle reset, refused attempts, one submission time, semantic run-state problems, stored run, cycle and attempt records, direct refusals of invalid run, cycle, attempt and archive transitions, and a run attempt started after its run was archived refused |
| Run lifecycle | `packages/course-core/src/runLifecycle.test.ts` | first run start and resume, invalid seed refused, chapter reset scope, restart archives run and progress and closes open chapter cycles, chapter reset archives dependent modules and capstone passes, second reset, archive retention keeps the newest two entries and drops the oldest on a third reset or restart, forged archived module and capstone passes without reviewed assessments rejected, refusals for unknown chapter and missing active run for chapter reset and course restart, archived progress rejects unknown module or capstone, non-authored lesson ids, unknown chapter ids, unknown run ids, non-archived run ids and modules or capstones outside a chapter-reset scope, a version 4 record migrates with an empty archive, a version 5 record migrates with explicit archived chapter and run ids, colliding version 5 chapter resets at one timestamp migrate by archived module ownership, and a version 5 archive with no matching or ambiguous cycle or run fails migration |
| Completion | `packages/course-core/src/completion.test.ts` | every module plus the six required capstones, unresolved critical errors, optional projects and Excel ignored; the shared capstone gate directly refuses a reviewed capstone with no passing attempt or only a failing attempt, a pass before its passing attempt or a prerequisite pass, copied module evidence, blank/oversized/whitespace-padded evidence, a missing reviewed capstone assessment and an invalid or shape-bad candidate record; a synthetic reviewed capstone passes only with a stored passing capstone attempt added through `addCapstoneAttempt`; version 2/1 migrations, version 3 capstone pass migration to empty attempts rejected by the gate, and schema 4 run/capstone attempt/pass round trips |
| C01 reference solution | `packages/course-core/src/capstoneC01Reference.test.ts` | 7 tests verify all 10 C01 reference answers and derivations: strict validation order, bounds and 145,442 valid facts; six vesting bands and totality; eligibility precedence with a second rule set; exhaustive matching with a type-checked missing branch; both curry round trips; 64 and 4,096 function counts; the 17 reachable decision pairs; and purity on frozen inputs |
| C02 reference solution | `packages/course-core/src/capstoneC02Reference.test.ts` | Synthetic two-basis valuation streams; verifies the 10 C02 exact answers, relative equivalence, curried handlers, paired projections, exhaustive option handling, partitions and the checks-only assessment input (7 tests) |
| C03 reference solution | `packages/course-core/src/capstoneC03Reference.test.ts` | Synthetic Larkspur participant validation and reconciliation library; verifies the 10 C03 exact answers, parse issue paths and codes, canonical id normalization, batch issues, reconciliation tags, pure matching partitions, summary counts and the checks-only assessment input (7 tests) |
| C04 reference solution | `packages/course-core/src/capstoneC04Reference.test.ts` | Synthetic Larkspur defined-benefit valuation engine; verifies the 10 C04 exact answers, both bases, accrual, retirement classification, reduction and present-value rules, eligibility counts, totals and purity (7 tests) |
| C05 reference solution | `packages/course-core/src/capstoneC05Reference.test.ts` | Synthetic Larkspur configurable business-rule engine; verifies the 10 C05 exact answers, rule configuration, conditions, priority ordering, effect handlers, floors, decision traces, review reasons and frozen-input purity (7 tests) |
| C06 reference solution | `packages/course-core/src/capstoneC06Reference.test.ts` | Synthetic Larkspur offline workbench; verifies the 10 C06 exact answers, workbench model and sample invariants, reducer and selection repair, filters and view model, strict import issues, version 1 migration, canonical export round trip and frozen-input purity (7 tests) |
| D01 reference solution | `packages/course-core/src/capstoneD01Reference.test.ts` | Synthetic Juniper Ridge claims and reserve pipeline; verifies the 10 D01 exact answers, strict notice validation and normalization, reserve bands, deductibles, initial reserves, payment allocation, reducer actions and guards, batch processing, pipeline summary and frozen-input purity (7 tests) |
| D02 reference solution | `packages/course-core/src/capstoneD02Reference.test.ts` | Synthetic Alder Basin bond cash-flow and duration engine; verifies the 10 D02 exact answers, strict bond-term validation and issue ordering, exhaustive frequency and credit-tier helpers, coupon and principal schedules, integer discount factors and floors, present value, Macaulay-style and modified durations, price classes, portfolio summary, the +100 basis-point scenario and frozen-input purity (7 tests) |
| D03 reference solution | `packages/course-core/src/capstoneD03Reference.test.ts` | Synthetic Briar Cove double-entry ledger balancing engine; verifies the 10 D03 exact answers, strict entry validation and issue ordering, normalization, plain-object rejection, extra-key ordering, exhaustive normal-side and entry-side helpers, signed lines, entry totals, posting validation order, account balances, period filtering, trial balance, type normal balances, ledger summary and frozen-input purity (7 tests) |
| D04 reference solution | `packages/course-core/src/capstoneD04Reference.test.ts` | Synthetic Fernhill seeded simulation and regression engine; verifies the 10 D04 exact answers, strict request validation and issue ordering, normalization, plain-object rejection, weight rules, both channel generators, weight cycling, summary statistics, observation batch validation, regression formulas, rounding and zero normalization, zero total-squares R-squared rule, prediction, study summary and frozen-input purity (7 tests) |
| D05 reference solution | `packages/course-core/src/capstoneD05Reference.test.ts` | Synthetic Oakhollow relational integrity engine; verifies the 10 D05 exact answers, readonly registry and result types, plain-object rejection, employee row scalar validation order, id normalization, option matching, range and integer rules, sorted extra keys, primary-key and composite `(employeeId, projectCode)` unique-key ordering, foreign-key and budget checks, delete plans with `restrict` and `cascade`, exhaustive target handling, registry audit totals and order, frozen-input purity and repeated calls (7 tests) |
| D06 reference solution | `packages/course-core/src/capstoneD06Reference.test.ts` | Synthetic Brindlemoor dimensional mechanics and thermodynamics engine; verifies the 10 D06 exact answers, readonly quantity, thermal and mechanical model types, dimension algebra and formatting, plain-object rejection, quantity row scalar validation order, id normalization, option matching, exponent and value range and integer rules, sorted extra keys, dimension consistency and summary counts, thermal balance tolerance and bench heat limits, synthetic mechanical energy scores and limits, registry audit totals and order, frozen-input purity and repeated calls (7 tests) |
| Run controls | `apps/web/src/pages/RunControls.test.tsx` | Settings restart and chapter reset show a confirmation and the dependent scope, move focus to the confirm button, return focus on Escape or Cancel, leave the record unchanged until confirm, ignore a same-tick duplicate confirm click, show the result notice after a chapter reset, return focus to the restart trigger after confirm, and move focus to the reset result notice when the trigger is removed |
| Run history | `apps/web/src/components/RunHistory.test.tsx` | the dashboard run history lists runs newest first and shows chapter-reset and course-restart archives with the explicit chapter or run id, modules, completed lessons, capstone evidence, attempt scores and localized labels; links read the stored ids even when cycle and run timestamps differ |
| Import limit | `packages/course-core/src/importLimit.test.ts` | a full run of 129 graded attempts with 20-item assignments fits and loads, the largest schema-allowed run record fits, and one full archived entry beside a full run fits while two exceed the 1 MB limit |
| Passing policy | `packages/course-core/src/policy.test.ts` | the displayed numbers come from the grading constants, 89 fails and 90 passes, the checklist names outstanding work and ignores optional capstones |
| Policy screen | `apps/web/src/components/PassingPolicy.test.tsx` | the rules and checklist render in English and Spanish, with met and outstanding states, the right counts, and a count summary instead of ids |
| Editorial inventory | `packages/course-core/src/editorial.test.ts`, `scripts/check-editorial.mjs` | strict entry shape, a duplicate id, a lesson with no row, a reviewed row without a reviewer, a pass without evidence, and coverage of the lesson files; evidence paths must exist |

## Manual, per release

1. Open `/` and confirm the redirect to `/en/dashboard`.
2. Mark lessons 1.1 and 1.2 complete, reload, confirm the state is kept.
3. Switch to `/es/...`, confirm the same progress and Spanish labels, no clipped text.
4. Export progress, restart the course from Settings after checking Cancel and Escape, import the file, confirm the state returns. Confirm another restart and inspect the archived progress in the dashboard run history. Complete M13.L1, then reset chapter M13 after checking Cancel and Escape: M13 and its dependents clear, unrelated progress stays, the result notice takes focus, and the archived M13 result appears in the dashboard run history.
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

`npm run test:e2e` runs 64 Chromium tests. `npm run check:counts` lists the same tests with
`playwright test --list --reporter=json` and fails when a documented Chromium total or per-spec
count disagrees with the real test list; it needs no browser binary. `tests/e2e/responsive.spec.ts`
holds 25 tests: the 15-size viewport matrix (18 routes in each of four language/theme combinations
at each size), the orientation check on a valid M14 preview, a wide-workspace
and prose check, a mobile drawer and short-height header check, composition panel pointer and
keyboard tests, three composition touch tests, composition value/diagram/playback resize checks,
editor/workbench/assessment state resize checks and a reduced-motion check on 17 routes. M08 and
M09 are locked in the matrix, so their routes check the locked page stays inside the viewport.
M14.L2 is not in the matrix; it is covered by the orientation test with a valid reviewed M13 pass
in the localStorage mirror (no fabricated pass stamps), the smoke preview layout test and the
text-fit checks. The composition harness `apps/web/visual-harness.html` renders the real
`CompositionLab` with the real M08.L1 data and app CSS; the lesson harness
`apps/web/lesson-harness.html` renders the real `LessonBody` for any authored lesson, because the
M08 previews and later authored modules stay locked; neither harness is part of either production
build.

`tests/e2e/a11y.spec.ts` holds two tests: text contrast meets WCAG AA in both themes and
languages, and pages have valid landmarks, names, headings, ids and skip links while mobile
controls are at least 24 px. `tests/e2e/text-fit.spec.ts` holds three tests: visible text and
controls fit at 320 px and 390 px in English and Spanish on twelve routes, and the M13
assignment, practice set and run history fit at 320 px.

`tests/e2e/workbench.spec.ts` holds three tests for a populated workbench predicate card: one
desktop test at 1440 × 900 px and two touch-mobile tests at 390 × 844 px and 320 × 568 px. The
tests seed a valid project with long valid terms and 48-character predicate and field names.
They check the rendered card text and preview, no element outside the viewport, no page or card
horizontal overflow, and no clipped long identifier. The desktop test enters sample values 60
and 59 and expects `Result: true` then `Result: false`. The mobile tests require a coarse pointer,
check every visible `.button`, `.input` and `.select` control in the predicate stage is at least
44 px wide and high (with a 0.5 px tolerance for subpixel rounding), tap the two sample inputs and enter 60 and `currently active` to reach
`Result: true`, then choose a second predicate term, enter the existing 48-character predicate
name, tap Add predicate and check that the duplicate-name alert stays inside the viewport.

The composition panel controls and resize logic also have four jsdom tests in
`CompositionLab.interaction.test.tsx`: steps, reset, Play, reduced motion, expand and restore,
focus dialog with Escape, keyboard resize and the 288 px display clamp. The former browser panel
tests that used a forged M08 preview stay removed because that preview must stay locked until M07
can be passed through a reviewed assessment; the new browser panel tests render the real
component through the dev-only harness instead.

`tests/offline/offline-layout.spec.ts` holds two tests run by `npm run test:e2e:offline`
(config `playwright.offline.config.ts`), which builds both targets and serves the hosted `dist`
build with `vite preview` while opening `dist-offline/index.html` from `file:`. The first test
compares 14 routes at four viewports in English light and at 1920 and 390 px in Spanish dark:
heading text, normalized main text, no page overflow, and header/main/block geometry within 2 px.
The second test checks offline navigation from the drawer, theme persistence across reload and an
editor draft across reload. It is not part of the 64-test Chromium count.

`tests/e2e/smoke.spec.ts` holds thirty-one smoke tests: the dashboard and its seven routes,
the stored M13 selector assignment with reload reuse and two non-graded practice sets,
both module 01 lessons and the references of lesson 1.1, a lesson-harness sweep of all 61 new
lessons in English and Spanish with lesson 8.2 detail, the 254-card Sources panel in both
languages, a failed exercise check, the documented
answer, the language switch with a kept draft, an export/import round trip, forged imports
rejected with the current record unchanged, locked preview routes and forged pass stamps
rejected, a hand-edited M13/M14 pass rejected with M14 locked and no reference answers or preview
unlock, the valid M13 mirror that unlocks M14 with no stored write, bilingual M13.L2 and M14.L2
previews, the optional Excel route with the core count unchanged, fresh M13 and M14 assessment
paths with wrong/blank critical errors, retries, reconciled `passedAt` and reference-answer
gating, dashboard next-step, assessment-link, empty-module skip and clear-end-state cases, and
the M14 preview layout measurements. Capstone coverage includes the C03 workspace locked until C02 passes, C02 locked until C01,
the workspaces locked and opened from the dashboard, disabled Run, source draft persistence
across reload, a forged import with a C01 pass and no passing attempt rejected, the reviewed
five-part forms (ten exact-answer checks and five part evidence fields each), correct answers
with blank notes leaving no attempt or pass, a wrong exact answer recording an 80-point
critical-error variant 1 attempt, and fresh answers with notes recording a 100-point variant 2
pass that persists across reload for all C01, C02, C03, C04, C05, C06, D01, D02, D03, D04, D05 and D06; C02 opens from the
dashboard after the C01 pass, C03 after the C02 pass, C04 after the C03 pass, C05 after the C04
pass, C06 after the C05 pass, and D01, D02, D03, D04, D05 and D06 after M13 and M14 pass (with each locked until both);
the C06 workspace shows its reviewed checks-only notice and form, passes variant 2 with exact
answers and notes and persists after reload; the D01 workspace shows its reviewed checks-only
notice and form, saves source and notes drafts across reload, refuses blank notes, records an
80-point critical-error variant 1 attempt from a wrong exact answer, passes variant 2 with
exact answers and notes, persists after reload and has no horizontal overflow at 390 px; the
D02 workspace shows its reviewed checks-only notice and form, saves source and notes drafts
across reload, refuses blank notes, records an 80-point critical-error variant 1 attempt from a
wrong exact answer, passes variant 2 with exact answers and notes, persists after reload and
has no horizontal overflow at 390 px; the D03 workspace shows its reviewed checks-only notice
and form, saves source and notes drafts across reload, refuses blank notes, records an
80-point critical-error variant 1 attempt from a wrong exact answer, passes variant 2 with
exact answers and notes, persists after reload and has no horizontal overflow at 390 px; the
D04 workspace shows its reviewed checks-only notice and form, saves source and notes drafts
across reload, refuses blank notes, records an 80-point critical-error variant 1 attempt from a
wrong exact answer, passes variant 2 with exact answers and notes, persists after reload and
has no horizontal overflow at 390 px; the
D05 workspace shows its reviewed checks-only notice and form, saves source and notes drafts
across reload, refuses blank notes, records an 80-point critical-error variant 1 attempt from a
wrong exact answer, passes variant 2 with exact answers and notes, persists after reload and
has no horizontal overflow at 390 px; the D06 workspace shows its reviewed checks-only notice
and form, saves source and notes drafts across reload, refuses blank notes, records an
80-point critical-error variant 1 attempt from a wrong exact answer, passes variant 2 with
exact answers and notes, persists after reload and has no horizontal overflow at 390 px; a
forged C01 pass in browser storage is discarded with no workspace opened.
The reviewed M13/M14 assessment browser tests also fill the shared form and confirm no part
score is rendered before submit; the stored result card and history show the score afterward.
Two run lifecycle tests cover Settings restart and chapter reset: each opens the confirmation,
checks that focus moves to the confirm button, cancels and presses Escape while checking that
focus returns to the trigger and the stored record stays unchanged, confirms, checks the result
message, then checks the stored archive and the archived progress shown in the dashboard run
history across a reload. The chapter reset test also checks the compact dependent scope summary, opens its
collapsible list of affected items, and checks that the result notice takes focus when the reset
trigger is removed. A separate mobile
run-history check restarts the course after a completed lesson, then checks the run history at
390 px and 320 px in English and Spanish: every date in the active-run summary, run lines and
archive timestamp stays on one line and the page has no horizontal overflow.
CI installs the system libraries and runs all 64 Chromium tests. The `browser` job in
`.github/workflows/ci.yml` installs Chromium with its system libraries and runs the suite on every
push to `main`, every pull request and a manual start. Run 48774889682 passed all three jobs,
including the six tests that existed then (2026-12-11). This container has no browser system
libraries by default. On 2026-12-11 the 29 tests also ran here (29 passed) after the Ubuntu noble
libraries and fonts were extracted into a temporary directory; that workaround is not committed. On 2026-12-13 the 32 tests ran here (32 passed), including the M09.L2, M10.L2 and M11.L2 tests. On 2026-12-13 the 33 tests passed here (1.1m), including the M12.L2 preview test and the 77-card source count, using the same temporary library extraction.
Run 48816263074 passed all three
jobs with the 29 tests (browser job 51.4 seconds). Run 48816759783 passed after the docs commit
(browser job 45.0 seconds). Run 48841150608 passed all three jobs on 2026-12-11. Those CI runs
predate the M09 test. On 2026-12-17 all 45 tests passed here (45 passed, 2.9m) with the
shared reviewed-attempt form, the capstone attempt screen path and the populated-workbench spec;
on 2026-12-18 all 47 tests passed here (47 passed, 2.7m), including the two new run lifecycle tests;
on 2026-12-18 the earlier 48-test suite passed here (48 passed, 2.9m), including the mobile
run-history date-line test; the 54-test Chromium suite passed here on 2026-12-18 (54 passed,
4.4m) and passed again on the final C01 tree (54 passed, 3.5m). The full Firefox project passed
all 54 tests here on 2026-12-18 (54 passed, 8.1m) with temporary libraries/fonts and the VM
font-sandbox workaround; the full WebKit project passed all 54 tests (54 passed, 4.6m) with the
VM software-EGL launcher and the fixed `devices['Desktop Safari']` / `browserName: 'webkit'`
project. After C01 registration the C01 smoke test passed on Chromium and WebKit (19.8s). After C02
registration the combined C01/C02 smoke test passed on Chromium (27.7s) and WebKit (28.5s),
and the full Chromium suite passed on the C01/C02 tree (54 passed, 4.9m); after C03 registration
the combined C01/C02/C03 smoke test passed on Chromium (28.7s) and WebKit (36.8s), and the full
Chromium suite passed on the C01/C02/C03 tree (54 passed, 4.3m); after C04 registration
the combined C01/C02/C03/C04 smoke test passed on Chromium (44.4s) and WebKit (56.9s), and the
full Chromium suite passed on the C01/C02/C03/C04 tree (54 passed, 5.1m); after C05 registration
the combined C01/C02/C03/C04/C05 smoke test passed on Chromium (46.2s) and WebKit
(53.6s), and the full Chromium suite passed on the C01/C02/C03/C04/C05 tree (54 passed,
5.0m); after C06 registration the combined C01 through C06 smoke test passed on Chromium
(55.0s) and WebKit (1.1m), and the full Chromium suite passed on the
C01/C02/C03/C04/C05/C06 tree (54 passed, 5.9m); after D01 registration the focused D01 smoke
test passed on Chromium (25.2s) and WebKit (30.6s), and the full browser suites were not rerun
for D01; after D02 registration the focused D01/D02 smoke test passed on Chromium (24.6s), and
the full browser suites were not rerun for D02; after D03 registration the focused
D01/D02/D03 smoke test passed on Chromium (36.6s), and the full browser suites were not rerun
for D03; after D04 registration the focused D01/D02/D03/D04 smoke test passed on Chromium
(45.7s), and the full browser suites were not rerun for D04; after D05 registration the focused
D01/D02/D03/D04/D05 smoke test passed on Chromium (45.1s), and the full browser suites were not
rerun for D05; after D06 registration the focused D01/D02/D03/D04/D05/D06 smoke test passed on
Chromium (49.4s), and the full Chromium, Firefox and WebKit suites then passed 54/54 each on 2026-12-19 (3.9m, 6.5m and 4.9m); the VM recipes and results are in
`docs/CROSS-BROWSER.md`. The shared
reviewed-attempt jsdom tests are in `apps/web/src/pages/CapstonePage.test.tsx` (eleven tests) and
`apps/web/src/pages/AssessmentPage.test.tsx` (five tests). The accessibility audit is
`tests/e2e/a11y.spec.ts` with `docs/A11Y-AUDIT.md`; mobile text-fit checks are in
`tests/e2e/text-fit.spec.ts`; Firefox and WebKit projects and results are in
`docs/CROSS-BROWSER.md`. The layout evidence is in `docs/RESPONSIVE-LAYOUT-AUDIT.md`. On
2026-12-19 the expanded 62-test Chromium suite passed (62 passed, 7.2m); the full Firefox
suite passed (62 passed, 15.5m) and the full WebKit suite passed (62 passed, 12.5m), run
alongside each other. The separate offline comparison passed 2/2 in Chromium (29.4s), Firefox
(53.8s) and WebKit (49.6s). On 2026-12-20 the full 64-test Chromium suite passed (64 passed,
49.4m, exit 0) and the full Firefox suite passed (64 passed, 34.8m, exit 0). After timeout-only
edits in `tests/e2e/smoke.spec.ts` (no assertion changed), on 2026-12-21 the full Chromium suite
passed (64 passed, 39.2m, exit 0) and the full WebKit suite passed (64 passed, 50.6m, exit 0),
run alongside each other with separate `--output` directories. These runs include the
lesson-harness sweep of 61 new lessons, the 254-card Sources panel and the locked M08 previews.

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
adversarial sandbox tests, offline request audit, physical-device checks and the physical
screen-reader pass (OI-031, OI-010). AMD-013 revision 1.1 adds the passing-policy display, the eligibility checklist
and the direct PDF and PNG exports; none is built, so no test exists yet.
