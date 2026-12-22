# Current state

Status: the block below is generated. The other current-state documents send their counts here,
so a changed lesson, source, licence or concept updates one file.

Run `npm run report:counts` to write the block again. `npm run check:counts` fails when the block
disagrees with the tree, when an inline claim disagrees with the tree, when the data files
disagree with each other, and when a documented Chromium test count disagrees with the Playwright
test list. Do not edit the block by hand.

<!-- counts:start -->
## Content

| Measure | Value |
| --- | ---: |
| Curriculum modules | 43 |
| Modules with no content | 0 |
| Authored lessons | 87 |
| Source references in lessons | 322 |

## Source records

| Measure | Value |
| --- | ---: |
| Source records | 244 |
| Licences | 10 |
| Snapshot files | 138 |
| Source snapshots | 127 |
| Licence evidence files | 10 |
| GitHub API licence records | 1 |

| Publisher | Source records |
| --- | ---: |
| Free Software Foundation (GNU manuals) | 16 |
| npm, Inc. | 15 |
| Microsoft (TypeScript) | 64 |
| OpenJS Foundation (Node.js) | 11 |
| Git project (manual pages) | 5 |
| Wikimedia Foundation | 62 |
| University of Calgary (forall x: Calgary) | 3 |
| Mozilla (MDN) | 20 |
| arXiv | 4 |
| Bartosz Milewski | 44 |

## Module evidence

| Module | Source records | Pages | Licence ids |
| --- | ---: | ---: | ---: |
| Module 02 | 13 | 11 | 2 |
| Module 03 | 10 | 10 | 2 |
| Module 04 | 12 | 11 | 4 |

| Module 03 records by publisher | Records | Pages |
| --- | ---: | ---: |
| Microsoft (TypeScript) | 8 | 8 |
| OpenJS Foundation (Node.js) | 2 | 2 |

## Editorial inventory

| Measure | Value |
| --- | ---: |
| Rows | 99 |
| Reviewed | 99 |
| Blocked | 0 |
| Not reviewed | 0 |

| Kind | Rows |
| --- | ---: |
| Lessons | 87 |
| Glossary terms | 8 |
| Interface dictionaries | 2 |
| Excel track | 1 |
| Captions | 1 |

## Concepts

| Measure | Value |
| --- | ---: |
| Reviewed concepts | 91 |
| Planned concepts | 0 |
| Modules with a concept record | 43 |

## Provenance classes

| Measure | Value |
| --- | ---: |
| Lessons classified `EX-002` | 9 |
| Lessons classified `EX-003` or `EX-004` | 78 |
| References in lesson 1.1 | 9 |
<!-- counts:end -->

## Reviewed assessments

| Measure | Value |
| --- | ---: |
| Verified exercise-bank items | 12 (MA02) |
| Reviewed assessments | 2 (M13, M14) |
| Rubric criteria in the M13 and M14 assessments | 40 (4 per part, 5 points each) |
| Exact-answer checks in the M13 and M14 assessments | 20 (2 per part) |
| Chromium browser tests | 64 |

The twelve items come from the M13 and M14 practice questions and carry bilingual prompts, hints,
reference solutions, rubrics, fixture identifiers and `EX-003` provenance. M13 and M14 are the
only agent-reviewed assessments and the only pass gates the app calls. Each assessment has five
parts, 20 self-check rubric criteria and ten short exact-answer checks run by the engine. The
checklist adds no points: each part scores 20 only when both exact answers are correct, and a
blank or wrong answer is a critical error that blocks a pass. The engine does not read the prose.
Reference answers are gated by `referenceAnswersUnlocked`, which requires a valid record, a
reviewed assessment, passed prerequisites and no retry left; locked preview routes read a
validated mirror, so forged pass stamps do not open them. Import, storage load, migration,
fallback, mirror read and save share `validateImportedProgress` (strict shape and semantic
validation), and the gated core mutations (module and capstone attempts, lessons, module passes,
runs, cycles, run attempts, archives and capstone passes) enforce the same preconditions and
validation before they write progress.
The provider and cross-entry tests call the core functions, `submitAttempt`, `importRecord`,
storage load and save, the mirror and the reference-answer gate directly. The static
client bundles answers and cannot stop a determined user from extracting them or hand-building
a fully consistent forged record; no tamper-proof guarantee is claimed. M13 is the entry
point of the reviewed pilot with no module prerequisite because M01 to M12 have no reviewed
assessment; both M13 lessons are required. M14 requires M13 passed and both M14 lessons. Fresh
learner progress reaches the reviewed M13 lessons from the dashboard start card; the next card
links to the next incomplete written lesson, or to the assessment when all written lessons are
done in a reviewed module. It skips authored modules whose lessons are complete but which have
no reviewed assessment, and shows a clear state when no open written module remains. The M14
browser flow passes M13 first. The
twelve items are not a pass on G29.01 or G29.05: the bank still has no mechanics items and no L1,
L4, L5 or L6 items. No human reviewer or Spanish certification is claimed.

The Chromium browser suite has 64 tests: 31 smoke tests in `tests/e2e/smoke.spec.ts`, 25
tests in `tests/e2e/responsive.spec.ts`, 3 tests in `tests/e2e/workbench.spec.ts`, 2 tests in
`tests/e2e/a11y.spec.ts` and 3 tests in `tests/e2e/text-fit.spec.ts`. The responsive file loads 18
routes at each of 15 viewport sizes in each of four language/theme combinations (preview routes
stay light by design), and adds tests for the 1200 px workspace and prose measure, the mobile drawer and
short-height header, composition panel pointer and keyboard resizing, focus and restore, touch
taps at 390 and 320 px, the tablet resizer hit area, composition values and playback across
resizes, editor/workbench/assessment state across resizes, and reduced motion on 17 routes. The
dev-only harnesses `apps/web/visual-harness.html` and `apps/web/lesson-harness.html` render the
real `CompositionLab` with the real M08.L1 data and the real `LessonBody` with authored lesson
data; the M08 previews stay locked and both harnesses are absent from both production builds.
The separate offline comparison in `tests/offline/offline-layout.spec.ts` (config
`playwright.offline.config.ts`, script `npm run test:e2e:offline`) compares 14 routes in the hosted
build with the single-file build opened from `file:` and checks offline navigation, theme and
editor draft persistence; it is not counted in the Chromium total. The smoke file includes two
run lifecycle tests: Settings restart and chapter reset each check cancel, Escape, focus, the
result message, the stored archive fields and the archived progress shown in the dashboard run
history after reload. The chapter reset test also checks the dependent scope count, its
collapsible list and focus on the result notice. A mobile run-history test checks that every date
in the active-run summary, run lines and archive timestamp stays on one line at 390 px and
320 px in English and Spanish, with no page overflow; run-history unit tests cover local time
with a zone label, linked chapter ids and run anchors, compact reset scope and the empty-restart
explanation. A smoke test covers the stored M13 selector assignment, its restore on reload and
two non-graded practice sets. The accessibility spec checks WCAG AA text contrast in both themes
and languages, landmarks, names, headings, ids, skip links and 24 px mobile controls. The
text-fit spec checks visible text and controls at 320 px and 390 px in both languages on twelve
routes, plus the M13 practice set and run history. The workbench spec covers a populated
predicate card at 1440, 390 and 320 px widths, with long identifiers at all three widths and
touch taps, 44 px controls and alert wrapping at 390 and 320 px.
All 45 passed locally on 2026-12-17 (45 passed, 2.9m) in Chromium with temporary browser
libraries and fonts; all 47 passed locally on 2026-12-18 (47 passed, 2.7m), including the two run lifecycle tests;
the earlier 48-test suite passed locally on 2026-12-18 (48 passed, 2.9m), including the mobile
run-history date-line test. The final 54-test Chromium suite passed locally on 2026-12-18
(54 passed, 4.4m) and passed again on the final C01 tree (54 passed, 3.5m). The cross-browser
projects in `playwright.cross-browser.config.ts` passed all 54 tests each in this VM: Firefox
(8.1m) with temporary libraries/fonts and `MOZ_DISABLE_CONTENT_SANDBOX=1`, and WebKit (4.6m)
with temporary libraries/fonts and software EGL; `docs/CROSS-BROWSER.md` records both
environments and results. After C01 registration the C01 smoke test passed on Chromium and
WebKit (19.8s); after C02 registration the combined C01/C02 smoke test passed on Chromium
(27.7s) and WebKit (28.5s), and the full Chromium suite passed on the C01/C02 tree (54
passed, 4.9m); after C03 registration the combined C01/C02/C03 smoke test passed on Chromium
(28.7s) and WebKit (36.8s), and the full Chromium suite passed on the C01/C02/C03 tree (54
passed, 4.3m); after C04 registration the combined C01/C02/C03/C04 smoke test passed on Chromium
(44.4s) and WebKit (56.9s), and the full Chromium suite passed on the C01/C02/C03/C04 tree (54
passed, 5.1m); after C05 registration the combined C01/C02/C03/C04/C05 smoke test passed on Chromium
(46.2s) and WebKit (53.6s), and the full Chromium suite passed on the C01/C02/C03/C04/C05
tree (54 passed, 5.0m); after C06 registration the combined C01 through C06 smoke test passed on
Chromium (55.0s) and WebKit (1.1m), and the full Chromium suite passed on the
C01/C02/C03/C04/C05/C06 tree (54 passed, 5.9m); after D01 registration the focused D01
smoke test passed on Chromium (25.2s) and WebKit (30.6s), and the full browser suites were not
rerun for D01; after D02 registration the focused D01/D02 smoke test passed on Chromium
(24.6s), and the full browser suites were not rerun for D02; after D03 registration the focused
D01/D02/D03 smoke test passed on Chromium (36.6s), and the full browser suites were not rerun
for D03; after D04 registration the focused D01/D02/D03/D04 smoke test passed on Chromium
(45.7s), and the full browser suites were not rerun for D04; after D05 registration the focused
D01/D02/D03/D04/D05 smoke test passed on Chromium (45.1s), and the full browser suites were not
rerun for D05; after D06 registration the focused D01/D02/D03/D04/D05/D06 smoke test passed on
Chromium (49.4s), and the full Chromium, Firefox and WebKit suites then passed 54/54 each on 2026-12-19 (3.9m, 6.5m and 4.9m). On 2026-12-19 the expanded 62-test suite passed in Chromium (**62 passed, 7.2m**), Firefox (**62 passed, 15.5m**) and WebKit (**62 passed, 12.5m**); Firefox and WebKit ran alongside each other. The separate offline comparison passed 2/2 in each engine (Chromium 29.4s, Firefox 53.8s, WebKit 49.6s). On 2026-12-20 the full 64-test Chromium suite passed locally (64 passed, 49.4m, exit 0) and the full 64-test Firefox suite passed (64 passed, 34.8m, exit 0). After timeout-only edits in `tests/e2e/smoke.spec.ts` (no assertion changed), the full 64-test suite passed again on 2026-12-21 in Chromium (64 passed, 39.2m, exit 0) alongside WebKit, and in WebKit (64 passed, 50.6m, exit 0) alongside Chromium, with separate `--output` directories. These runs include the lesson-harness sweep of 61 new lessons in both languages, the 254-card Sources panel in both languages and the locked M08.L1 and M08.L2 previews.

## Capstone workspace

`/:lang/capstone/:capstoneId` opens a capstone workspace when its prerequisites are passed. C01
opens after the reviewed pilot modules M13 and M14 pass; C02 opens after C01, C03 opens after
C02, C04 opens after C03, C05 opens after C04, C06 chains after C05, and optional D01 to D06 open
after the same M13 and M14 passes. A locked capstone
renders no editor, notes field or submit control. An open workspace uses CodeMirror for
TypeScript source and stores source and evidence notes as `<capstoneId>.PROJECT` and
`<capstoneId>.NOTES` drafts in the existing code store; reload and export preserve them. Run is
disabled because this build has no browser TypeScript compiler or execution sandbox (ADR 0014,
OI-006, OI-035).

C01, C02, C03, C04, C05 and C06 are the reviewed required capstone pilots (ADR 0015, ADR 0016,
ADR 0017, ADR 0018, ADR 0019 and ADR 0020, registered 2026-12-18), and optional D01, D02, D03,
D04, D05 and D06 are reviewed optional domain pilots (ADR 0021, ADR 0022, ADR 0023, ADR 0024,
ADR 0025 and ADR 0026, registered 2026-12-19).
`docs/capstones/` holds matching English and Spanish project briefs, acceptance criteria and
owner-delegated author review records (not separate-agent or human review, and not Spanish
certification). `CAPSTONE_ASSESSMENTS` in `apps/web/src/content/capstone-assessments.json` holds
all twelve five-part assessments, each with 20 self-check rubric criteria and 10 exact-answer
checks; `packages/course-core/src/capstoneC01Reference.test.ts`,
`packages/course-core/src/capstoneC02Reference.test.ts`,
`packages/course-core/src/capstoneC03Reference.test.ts`,
`packages/course-core/src/capstoneC04Reference.test.ts`,
`packages/course-core/src/capstoneC05Reference.test.ts`,
`packages/course-core/src/capstoneC06Reference.test.ts`,
`packages/course-core/src/capstoneD01Reference.test.ts`,
`packages/course-core/src/capstoneD02Reference.test.ts`,
`packages/course-core/src/capstoneD03Reference.test.ts`,
`packages/course-core/src/capstoneD04Reference.test.ts`,
`packages/course-core/src/capstoneD05Reference.test.ts` and
`packages/course-core/src/capstoneD06Reference.test.ts` each derive all 10 reference answers
with 7 passing tests. All twelve pilots use a checks-only gate: the browser checks exact answers,
five part evidence fields and non-blank notes, and does not compile or run the learner's
TypeScript project; the briefs and page tell learners to run `npx tsc --noEmit` and their own
tests and record the results in notes. A passing attempt with notes records the C01, C02, C03, C04, C05, C06, D01, D02, D03, D04, D05 or D06 pass;
blank notes leave no attempt or pass. Progress schema 6 stores each capstone's nullable
`passedAt`, evidence and up to three graded attempts; version 3 records migrate with an empty
attempt list and the gate rejects their old passes. `capstoneGateProblems` in
`packages/course-core/src/capstone.ts` is the one shared gate read by `markCapstonePassed`,
`progressImportProblems` and storage/import validation: a pass requires a reviewed
`CapstoneAssessmentDefinition`, a stored passing capstone attempt for that capstone, passed
prerequisites, a pass date not before the record, the prerequisite passes or the passing
attempt, and non-blank evidence within the raw 2000-character limit (whitespace padding cannot
bypass it). `addCapstoneAttempt` stores attempts only for a reviewed capstone assessment with
passed prerequisites, and copied module attempts or wrong part sets fail validation.
`ProgressProvider.submitCapstoneAttempt` recomputes reviewed exact answers with
`reviewedAttemptInput`, records the attempt through `addCapstoneAttempt`, and when the attempt
passes calls `markCapstonePassed` with the evidence in the same operation; both core calls read
the shared gate, and a refused pass gate leaves the record unchanged. The evidence-only
`submitCapstone` path still calls `markCapstonePassed` for a capstone with no reviewed
assessment; the unreviewed branch of `submitCapstoneAttempt` delegates to it, and both branches
commit through one helper that updates state and the record ref. `AssessmentPage` and
`CapstonePage` share `components/ReviewedAttempt.tsx` for the five-part form, submission
grading, status keys, last-attempt result card and attempt history; the form renders no part
score, running total or criterion credit before an attempt is stored. `CapstonePage` shows
that form and history when a reviewed `CapstoneAssessmentDefinition` exists; all twelve
curriculum capstones have reviewed assessments, and a capstone without one still refuses a pass
with `Capstone <id> has no reviewed capstone assessment.`. Eleven
jsdom tests in `CapstonePage.test.tsx` (test-only reviewed C01) and five in
`AssessmentPage.test.tsx` (real M13) cover the shared reviewed path; content tests validate the
real C01 through C06, D01, D02, D03, D04, D05 and D06 registry and its one hundred twenty verified answers; forged capstone passes fail
storage and import validation. Course completion remains unreachable because modules other than
M13 and M14 have no reviewed assessment and cannot pass (OI-026, OI-041); all twelve capstone
pilots are reviewed, so no capstone blocks completion. The Chromium and WebKit suites include three capstone
tests for locked and open access and the reviewed C01 through C06 and D01 checks-only flows (C01 locked
until M13 and M14, C02 locked until C01, C03 locked until C02, C04 locked until C03, C05 locked
until C04, C06 locked until C05, draft persistence for C01 through C06, the C05 pass opening
C06, the C06 pass, forged import rejection for C01, five-part forms, blank-notes refusal,
wrong-answer critical errors, passing variant 2 attempts and reload persistence; D01 locked
until M13 and M14, opening after both, source and notes draft persistence, blank-notes
refusal, wrong-answer critical error, passing variant 2 attempt, reload persistence and no
overflow at 390 px), forged storage rejection. The focused Chromium D01/D02/D03/D04/D05/D06 smoke
test adds the D02, D03, D04, D05 and D06 flows (locked until M13 and M14, opening after both,
source and notes draft persistence, blank-notes refusal, wrong-answer critical error, passing
variant 2 attempt, reload persistence and no overflow at 390 px).

## Where each number comes from

| Number | Source |
|---|---|
| Curriculum modules, authored lessons, modules with no content | `packages/course-core/src/curriculum.ts` |
| Lesson files, source references, provenance classes | `apps/web/src/content/lessons/*.json` |
| Source records, publishers, licences, snapshots, page counts | `sources/manifest.json` and `sources/snapshots/` |
| Inventory rows, kinds and review states | `docs/editorial-inventory.json` |
| Reviewed and planned concepts | `apps/web/src/content/concepts.json` |
| Chromium browser tests | `tests/e2e/a11y.spec.ts`, `tests/e2e/responsive.spec.ts`, `tests/e2e/smoke.spec.ts`, `tests/e2e/text-fit.spec.ts` and `tests/e2e/workbench.spec.ts` |

## Limits

- The block proves counts. It does not prove quality, accuracy or review.
- A source record proves that a page was retrieved and stored. It does not prove that the page is
  the best support for a claim.
- `reviewed` in the concept registry means that a lesson and its assessed items exist. It is not an
  editorial pass.
- The block says nothing about the 1,025 exercise target, the browser tests or the gate status.
  Those numbers have their own reports and registers.
- The check compares the generated block and the short inline claim list. It cannot see a new
  hand-copied number in a sentence. When a count must stay inline, add it to the claim list in
  `scripts/check-doc-counts.mjs`.
