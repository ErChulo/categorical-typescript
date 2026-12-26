# Changelog

All notable changes to this repository. Versions follow Keep a Changelog.

## [Unreleased]

### Changed

- A patient tutor voice in natural English and natural Spanish replaces the controlled style (ADR 0031).
  It covers all 87 lessons, the 43 module assessments, the 217 bank items, the glossary, the module
  summaries and the interface. An agent wrote and read it; no person reviewed the mathematics or the
  Spanish.
- The 12 capstone briefs open with the situation in plain words and a new part, "Where to start". Their
  tables, rules, code and acceptance criteria did not change.
- An assessment accepts an answer in your own form: `7`, `seven`, `siete` and `7 cents` are the same. When
  the page cannot judge an answer, it shows the expected one and you decide (ADR 0031).
- A pass needs 8 of 10 correct answers. You check and correct as often as you like, with a hint for each
  wrong answer. Earlier passes stay valid, and three earlier failures no longer block a module.
- An exercise with commands accepts the options in another order, and you can compare your commands with
  an accepted answer.
- The explanation in each part is optional. The progress file is now version 9; versions 1 to 8 load.

### Added

- The workbench has its four last stages: model, types, functions and tests. You add objects, arrows and
  equations, and the page draws them and writes the types. You add test cases with expected results.
- On the hosted page, the workbench can load the TypeScript 7.1.2 compiler (14 MB, only on request),
  check your program and run it in a closed sandbox for 3 seconds at most (ADR 0030). The offline file
  does not have the compiler.
- The workbench exports and imports its project, and it writes a prompt that you can copy to another tool.
  The course sends it nowhere.
- Lessons 1.1 and 1.2 cite the PowerShell documentation for their PowerShell commands.
- `docs/EXERCISE-INVENTORY.md` lists each exercise with its class and sources. `docs/AUDIT-HANDOFF.md`
  tells an auditor where to start.
- 68 bank exercises about TypeScript or tools have the class `EX-001` or `EX-002` in place of `EX-003`.

- Nine drawings have the shape of their idea in place of boxes and arrows: companies in companies
  (21.1), types in types (6.2 and 11.1), an intersection (16.1), a debt as stairs (29.2), rules as a
  grid of cases (9.1 and 33.1), a moving window (27.1) and two growth curves (43.2).
- Sixteen figures change when you give the correct answer: new values, new words on an arrow, or two
  different results. One action shows the first drawing again. Five more figures of modules 11 to 14
  now have sample values.
- The curriculum has a search field. It finds a lesson, a section or a term, and it works offline.
- The glossary has 14 words of the fictional pension office, such as vesting and liability. The first
  lesson that uses a word links to it, and each term links to its lesson.
- After a failed attempt, your right answers and your explanations stay in the form. Only the wrong
  answers become blank.
- The last lesson of a module sends you to the assessment. After a pass, it sends you to the next
  module.
- An empty workbench can fill in one fictional example.
- In lesson 7.1, one slider moves the line of service and the vesting steps together.
- The browser tab names each page. A wrong address gets a heading in words in place of "404".
- A failed assessment groups the wrong answers by lesson and links each lesson. After a reload, the
  page still names the parts and the lessons.
- The theme can follow the device ("System" in Settings), and a new learner starts with it. The
  progress file is now version 8; versions 1 to 7 still load (ADR 0028).
- A completed lesson ends with "You can now" and its objectives. Its arrow joins the path of the
  module, and the page names the composite.
- Module 07 has three pension charts: a line of service, the vesting percentage for each year, and
  six months of salary and contribution. You move a point and read the result. Each chart has one
  question. All data is fictional.
- Module 39 has two charts of time. You select how many questions are open at the same time, and
  read when the last answer comes.
- Each lesson of modules 1 to 43 has
  a figure and a question that you answer before you read on. No answer is stored.
- Select a path in a figure and a dot moves along its arrows. Each value appears when the dot
  arrives. `Next` and `Play` in the composition panel do the same. With reduced motion, you see
  the result immediately.
- Amounts of money have their own colour in the charts and in the new figures.

### Changed

- TypeScript 7.0.2 becomes 7.1.2. `docs/version-reports/source-update-7.1.2.md` has the comparison.
- Workbench projects have schema 3. Projects of versions 1 and 2 still load.
- A bash command that is alone on its line, such as `pwd`, now has its colour.
- Each page loads its own files, and the lessons of one module load when you open it. On a slow
  connection (1.6 Mbit/s), the home page appears after about 4 seconds in place of 7 (ADR 0029).
- On GitHub Pages, a direct link to a page of the course has the status 200.
- Long code blocks have their true height from the start, so the page does not jump on a phone.
- A pass has one heading, "You passed M01". The path of the course grows below it one time.
- The completion checklist does not say "Met" about work that nobody did.
- The composition panel names its three values, gives the unit and shows money in the money colour.
- On a phone, the curriculum starts with one row of phase letters.
- The Excel page lists the module that you can open. The planned modules are in one closed row.
- When you select a path in a figure, the other path stays easy to see.
- Lesson 8.1 and its composition panel use one fictional pension rule: 12 monthly amounts, then a
  yearly supplement. The formulas and the laws have their own form.
- The home page gives the course name and its subtitle. Before your first lesson, it shows the idea of
  the course in one square with one question.
- Each prerequisite has its title and a link. "Excel Casting" is after "Sources" in the menu, and the
  curriculum links to it.
- The note about the review of an assessment is one line below its title.
- Numbers in the lessons have one format.
- The lesson figures are larger on a wide page. On a phone their text is 12px or more.
- The composition panel asks for the prediction first, and `Next` is the main button. The two paths
  have different lines from the start.
- The home page shows the capstones in one closed row. The row opens when you can start a capstone.
- Pages without a lesson have a maximum width of 60rem.
- A submit with a blank field sends nothing and uses no attempt. The page lists each blank field.
  A complete submit asks one question before it uses an attempt.
- The browser keeps your unsent assessment answers.
- The self-check criteria appear after an attempt, with your own text. A result says how many of
  the 10 answers are correct.
- When no attempts are left, the assessment page offers the chapter reset and its scope.
- You can mark a lesson as not complete before the module is passed. You can bring back an exercise
  answer that you cleared, and the editors have undo.
- The exercise of lesson 4.2 has two short parts. It no longer checks the text of a file as a
  command.
- A lesson that names another lesson or module links to it. The first use of an earlier term links
  to its glossary entry.
- The glossary has a filter and alphabetical order, and four more terms: semigroup, applicative,
  comonad and lens.
- Commands and file names in lessons 1.1 to 4.2 have the code form.
- "Curriculum" stays marked in a chapter, an assessment and a capstone. When all lessons are done,
  "Open the assessment" is the main button.
- Internal ids are in one closed record at the end of the assessment page.
- On a phone, a line under the header says which section you read, for example "Section 3 of 7",
  and opens the list of sections.
- On a phone, each row of a table in a capstone brief is one block, so no name breaks. The code of
  the composition lab wraps. Controls are 44 px tall on a touch screen.
- Capstone briefs, the glossary and the notes have the line length of the lessons. A capstone and an
  assessment no longer jump while they load.
- The edge of a secondary button has more contrast. The slider and the resizer of the composition
  lab have larger targets.
- The lesson preview uses your theme and links to the module.
- A definition or a law has its own block with a name, a formula and one sentence. A rule with
  cases is a table. Each check says in the data if it is the compiler, the tests, the proof or a
  limit.
- A figure with two equations shows the paths of each one. A counterexample shows its two paths and
  its two values. Figures say the unit of their numbers.
- The composition lab uses the signs of the figures, has a field for your prediction, and has one
  menu for the panel size.
- In a worked example, the explanation is above each file, and the caption says where to save it.
- The sources of a lesson are one closed row after it. The Sources page has a filter, and it marks
  the record that you open from a lesson.
- The curriculum opens only the phase of your next module. Each module says when its assessment
  opens and which earlier modules it uses.
- The rail also lists the exercise and the composition lab.
- Lessons 9.1 to 14.2 have the form of the newer lessons: one fictional rule, a simple solution,
  its limit, the concept, and what each check shows. Their files are complete, and a test compiles
  and runs them. Internal codes are no longer in the lesson text.
- The worked example names each file and its part, and a code line does not wrap.
- After an attempt, the page goes to the result. The result lists the questions to read again with
  your answers. The form no longer asks for a number of hints.
- A capstone brief starts with its situation. The rail lists the sections of the open lesson.
- Formulas look different from code. The composition visual has a fourth step for `h`.
- 65 lessons no longer start with the same sentence and the same two headings. Each one opens with
  its own situation or question. The rules, the code and the answers are the same.
- The interface text speaks to the learner with more natural sentences.
- The assessment page shows the questions first, and links to the next module after a pass.
- The curriculum has links to each phase and one filled button, for the next module.
- The dashboard names the next lesson. Text lines are shorter.
- Sources: each document is one row that you open. The page was 123,000 px tall, and is now
  12,000 px.
- Glossary: on a phone each term is one block, and the module link stays on the screen.
- All pages use four text sizes below the headings. Text in a figure has 12 px or more.

### Added

- The dashboard and a passed module show your course as a path of eight arrows. Finished phases
  compose, for example `B ∘ A`. A pass also names the assessments that it opens.
- In a figure, select a path in the legend to see it alone.
- 28 figures in 27 lessons, each with a caption and one question with feedback. The schema checks
  each figure, and the page draws it from the data.
- 15 glossary terms, Spanish term names, and a link from each term to its module.
- One sentence for each phase that says what you can do after it.
- A wrong command in an exercise now says what kind of difference it has.
- The Impeccable design skill 4.13.20 (Apache-2.0) in `.claude/`, for development only. Its
  telemetry is off. The course does not use it at run time.

## [1.2.0] - 2026-12-23

### Added

- Lesson 8.2: the identity laws and associativity as tests, and a mistake that they do not find.
- Modules 15, 16 and 18 to 21, which complete the phase on the type system. Each has two lessons and
  one assessment.
- Modules 25 and 27 to 32, which complete the phase on structures: applicatives, comonads, folds,
  recursion schemes, adjunctions, optics and monad transformers.
- Modules 33 to 37, which complete the phase on rules and specifications: controlled language,
  formal specifications, limits, invariants, state machines and traceability.
- Modules 38 to 43, which complete the phase on engineering: typed failures, asynchronous work,
  dependency injection, checks of outside data, property tests, laws, classes, architecture,
  libraries, packages and performance. All 43 modules now have lessons and an assessment.
- 100 source records with snapshots.

### Changed

- Course revision 2026.4. A learner who finished v1.1 keeps every pass and needs only the new modules.
- A lesson that a later release adds to a module does not cancel an older pass.

## [1.1.0] - 2026-12-23

### Added

- Two lessons and one assessment for each of M05, M06, M07, M17, M22, M23, M24 and M26. Each lesson
  starts from one fictional pension rule and ends with tested code. Agents wrote and reviewed them.
- A test that compiles the files of each new lesson with TypeScript 7.0.2 and runs their tests.
- 23 source records with snapshots.

### Changed

- Course revision 2026.3. A learner who finished v1.0 keeps every pass. Course completion now also
  needs the eight new modules.
- In a module assessment, an exact answer of four digits or more accepts 1000, 1,000, 1.000 and 1 000.
- Lessons and assessments show inline code as code. A complete file takes the full width of a step.

## [1.0.0] - 2026-12-23

ADR 0027 records the owner decisions.

### Added

- Assessments for M01 to M04 and M08 to M12. Course completion is all written modules + C01 to C06.
- The project brief on each capstone page, also offline, and a test that no brief gives an answer.
- A test file for C01 that the learner can download.
- A browser test that opens every written lesson from fresh progress and reaches completion.

### Changed

- Every written lesson is open. The course starts at M01. Modules with no lessons show as "Roadmap".
- D02 measures duration in years: `D = sum((t/m) * CF) / PV`. The factor floor is explicit.
- C04 is a benefit classification and weighting exercise.
- The screens state the real rule: 10 of 10 exact answers. A capstone pass says: answers checked, code
  not verified.
- M14: distributivity is a theorem in a Cartesian closed category with coproducts.
- Progress schema 7 and course revision 2026.2. The migration keeps earlier work.

### Fixed

- The shell checker keeps the meaning of quotes and backslashes.
- `npm audit` alerts.

## [Unreleased]

### Added

- **Responsive gap closure (AMD-010-R1, RL01 to RL15).** `tests/e2e/responsive.spec.ts` now has
  25 tests: the 15-size matrix loads 18 routes in English and Spanish, light and dark, and new
  tests cover the wide workspace and prose length, the mobile drawer and short-height header,
  composition panel pointer and keyboard control, touch taps at 390/320 px and the tablet resizer
  hit area, composition values/diagram/playback across resizes, editor/workbench/assessment state
  across resizes, and reduced motion on 17 routes. A dev-only harness
  (`apps/web/visual-harness.html`) renders the real `CompositionLab` with M08.L1 data because the
  M08 preview stays locked; it is absent from both production builds. CSS adds 44 px coarse-pointer
  composition targets, a 44 px resizer hit area, and a compact 56 px single-row header from 1001
  to 1320 px. `tests/offline/offline-layout.spec.ts` (config `playwright.offline.config.ts`, script
  `npm run test:e2e:offline`) compares the hosted build with the single-file `file:` build on 14
  routes and checks offline navigation, theme and editor draft persistence. Unit tests: 793 (650
  core, 143 web); Chromium browser tests: 62 (29 smoke, 25 responsive, 3 workbench, 2 accessibility,
  3 text-fit). The full suites passed 62/62 on 2026-12-19 in Chromium (7.2m), Firefox (15.5m)
  and WebKit (12.5m), with Firefox and WebKit run alongside each other. The offline comparison
  passed 2/2 in Chromium (29.4s), Firefox (53.8s) and WebKit (49.6s).
  Documentation is updated in `docs/RESPONSIVE-LAYOUT-AUDIT.md`, `docs/ACCEPTANCE-GATES.md`,
  `docs/REQUIREMENTS.md`, `docs/OPEN-ITEMS.md`, `docs/TEST-PLAN.md`, `docs/CROSS-BROWSER.md`,
  `docs/A11Y-AUDIT.md`, `docs/ENVIRONMENT-MATRIX.md` and `docs/CURRENT-STATE.md`.
- **D06 reviewed optional capstone pilot (ADR 0026, OI-041).** D06, the fictional Brindlemoor
  dimensional mechanics and thermodynamics engine ("Dimensional mechanics and thermodynamics"),
  is the sixth and last reviewed optional domain capstone with matching English and Spanish
  briefs and acceptance criteria in `docs/capstones/`, an owner-delegated author review record
  (not separate-agent or human review, and not Spanish certification), and a reviewed five-part
  assessment (20 rubric criteria, 10 exact-answer checks) in
  `apps/web/src/content/capstone-assessments.json`. `docs/capstones/D06-review.md` records the
  scope and limits. Reference tests in `packages/course-core/src/capstoneD06Reference.test.ts`
  derive all ten answers. D06 opens after M13 and M14, shows the checks-only notice, saves source
  and notes drafts, refuses blank notes, records a failed variant 1 attempt from a wrong exact
  answer and passes variant 2 with exact answers and notes. The focused
  D01/D02/D03/D04/D05/D06 smoke test covers D06 locked until M13 and M14, opening after both,
  draft persistence, blank-notes refusal, wrong-answer rejection, pass, reload persistence and
  390 px fit on Chromium (49.4s). The full browser suites then passed 54/54 each in Chromium
  (3.9m), Firefox (6.5m) and WebKit (4.9m) on 2026-12-19. Unit tests:
  793 (650 core, 143 web); Chromium browser tests: 54. All six required capstones and all six
  optional domain capstones D01 to D06 are reviewed; course completion remains unreachable
  because modules other than M13 and M14 lack reviewed assessments.
- **D05 reviewed optional capstone pilot (ADR 0025, OI-041).** D05, the fictional Oakhollow
  relational integrity engine ("Relational integrity engine"), is the fifth reviewed optional
  domain capstone with matching English and Spanish briefs and acceptance criteria in
  `docs/capstones/`, an owner-delegated author review record (not separate-agent or human
  review, and not Spanish certification), and a reviewed five-part assessment (20 rubric
  criteria, 10 exact-answer checks) in `apps/web/src/content/capstone-assessments.json`.
  `docs/capstones/D05-review.md` records the scope and limits. Reference tests in
  `packages/course-core/src/capstoneD05Reference.test.ts` derive all ten answers. D05 opens
  after M13 and M14, shows the checks-only notice, saves source and notes drafts, refuses
  blank notes, records a failed variant 1 attempt from a wrong exact answer and passes variant
  2 with exact answers and notes. The focused D01/D02/D03/D04/D05 smoke test covers D05 locked
  until M13 and M14, opening after both, draft persistence, blank-notes refusal, wrong-answer
  rejection, pass, reload persistence, 390 px fit and the open D06 review-pending refusal on
  Chromium (45.1s); the full browser suites were not rerun for D05. Unit tests: 786 (643 core,
  143 web); Chromium browser tests: 54. All six required capstones and optional D01, D02, D03,
  D04 and D05 are reviewed; the remaining optional domain capstone D06 stays review-pending,
  and course completion remains unreachable because modules other than M13 and M14 lack
  reviewed assessments.
- **D04 reviewed optional capstone pilot (ADR 0024, OI-041).** D04, the fictional Fernhill
  seeded simulation and regression engine ("Seeded simulation and regression"), is the fourth
  reviewed optional domain capstone with matching English and Spanish briefs and acceptance
  criteria in `docs/capstones/`, an owner-delegated author review record (not separate-agent or
  human review, and not Spanish certification), and a reviewed five-part assessment (20 rubric
  criteria, 10 exact-answer checks) in `apps/web/src/content/capstone-assessments.json`.
  `docs/capstones/D04-review.md` records the scope and limits. Reference tests in
  `packages/course-core/src/capstoneD04Reference.test.ts` derive all ten answers. D04 opens
  after M13 and M14, shows the checks-only notice, saves source and notes drafts, refuses
  blank notes, records a failed variant 1 attempt from a wrong exact answer and passes variant
  2 with exact answers and notes. The focused D01/D02/D03/D04 smoke test covers D04 locked
  until M13 and M14, opening after both, draft persistence, blank-notes refusal, wrong-answer
  rejection, pass, reload persistence, 390 px fit and the open D05 review-pending refusal on
  Chromium (45.7s); the full browser suites were not rerun for D04. Unit tests: 779 (636 core,
  143 web); Chromium browser tests: 54. All six required capstones and optional D01, D02, D03
  and D04 are reviewed; the two optional domain capstones D05 and D06 stay review-pending, and
  course completion remains unreachable because modules other than M13 and M14 lack reviewed
  assessments.
- **D03 reviewed optional capstone pilot (ADR 0023, OI-041).** D03, the fictional Briar Cove
  double-entry ledger balancing engine ("Double-entry ledger balancing"), is the third reviewed
  optional domain capstone with matching English and Spanish briefs and acceptance criteria in
  `docs/capstones/`, an owner-delegated author review record (not separate-agent or human
  review, and not Spanish certification), and a reviewed five-part assessment (20 rubric
  criteria, 10 exact-answer checks) in `apps/web/src/content/capstone-assessments.json`.
  `docs/capstones/D03-review.md` records the scope and limits. Reference tests in
  `packages/course-core/src/capstoneD03Reference.test.ts` derive all ten answers. D03 opens
  after M13 and M14, shows the checks-only notice, saves source and notes drafts, refuses
  blank notes, records a failed variant 1 attempt from a wrong exact answer and passes variant
  2 with exact answers and notes. The focused D01/D02/D03 smoke test covers D03 locked until
  M13 and M14, opening after both, draft persistence, blank-notes refusal, wrong-answer
  rejection, pass, reload persistence, 390 px fit and the open D04 review-pending refusal on
  Chromium (36.6s); the full browser suites were not rerun for D03. Unit tests: 772 (629 core,
  143 web); Chromium browser tests: 54. All six required capstones and optional D01, D02 and
  D03 are reviewed; the three optional domain capstones D04 to D06 stay review-pending, and
  course completion remains unreachable because modules other than M13 and M14 lack reviewed
  assessments.
- **D02 reviewed optional capstone pilot (ADR 0022, OI-041).** D02, the fictional Alder Basin
  bond cash-flow and duration engine ("Bond cash-flow and duration engine"), is the second
  reviewed optional domain capstone with matching English and Spanish briefs and acceptance
  criteria in `docs/capstones/`, an owner-delegated author review record (not separate-agent or
  human review, and not Spanish certification), and a reviewed five-part assessment (20 rubric
  criteria, 10 exact-answer checks) in `apps/web/src/content/capstone-assessments.json`.
  `docs/capstones/D02-review.md` records the scope and limits. Reference tests in
  `packages/course-core/src/capstoneD02Reference.test.ts` derive all ten answers. D02 opens
  after M13 and M14, shows the checks-only notice, saves source and notes drafts, refuses
  blank notes, records a failed variant 1 attempt from a wrong exact answer and passes variant
  2 with exact answers and notes. The focused D01/D02 smoke test covers D02 locked until M13 and
  M14, opening after both, draft persistence, blank-notes refusal, wrong-answer rejection,
  pass, reload persistence, 390 px fit and the open D03 review-pending refusal on Chromium
  (24.6s); the full browser suites were not rerun for D02. Unit tests: 765 (622 core, 143
  web); Chromium browser tests: 54. All six required capstones and optional D01 and D02 are
  reviewed; the four optional domain capstones D03 to D06 stay review-pending, and course
  completion remains unreachable because modules other than M13 and M14 lack reviewed
  assessments.
- **D01 reviewed optional capstone pilot (ADR 0021, OI-041).** D01, the fictional Juniper Ridge
  claims and reserve pipeline ("Claims and reserve pipeline"), is the first reviewed optional
  domain capstone with matching English and Spanish briefs and acceptance criteria in
  `docs/capstones/`, an owner-delegated author review record (not separate-agent or human
  review, and not Spanish certification), and a reviewed five-part assessment (20 rubric
  criteria, 10 exact-answer checks) in `apps/web/src/content/capstone-assessments.json`.
  `docs/capstones/D01-review.md` records the scope and limits. Reference tests in
  `packages/course-core/src/capstoneD01Reference.test.ts` derive all ten answers. D01 opens
  after M13 and M14, shows the checks-only notice, saves source and notes drafts, refuses
  blank notes, records a failed variant 1 attempt from a wrong exact answer and passes variant
  2 with exact answers and notes. The focused D01 smoke test covers D01 locked until M13 and
  M14, opening after both, draft persistence, blank-notes refusal, wrong-answer rejection,
  pass, reload persistence, 390 px fit and the open D02 review-pending refusal on Chromium
  (25.2s) and WebKit (30.6s); the full browser suites were not rerun for D01. Unit tests: 758 (615 core, 143 web); Chromium browser
  tests: 54. All six required capstones and optional D01 are reviewed; the five optional
  domain capstones D02 to D06 stay review-pending, and course completion remains unreachable
  because modules other than M13 and M14 lack reviewed assessments.
- **C06 reviewed capstone pilot (ADR 0020, OI-041).** C06, the fictional Larkspur offline
  actuarial workbench ("Complete offline actuarial SPA"), is the sixth and final required
  reviewed capstone with matching English and Spanish briefs and acceptance criteria in
  `docs/capstones/`, an owner-delegated author review record (not separate-agent or human
  review, and not Spanish certification), and a reviewed five-part assessment (20 rubric
  criteria, 10 exact-answer checks) in `apps/web/src/content/capstone-assessments.json`.
  `docs/capstones/C06-review.md` records the scope and limits. Reference tests in
  `packages/course-core/src/capstoneC06Reference.test.ts` derive all ten answers. The C06
  workspace opens after C05, shows the checks-only notice, saves source and notes drafts,
  records a failed variant 1 attempt from a wrong exact answer and passes variant 2 with exact
  answers and notes; blank notes leave no attempt or pass. The combined C01 through C06 smoke
  test covers C06 locked until C05, all six pilots locked until their prerequisites, opening
  after prerequisites, drafts, blank-notes refusal, wrong-answer rejection, pass, reload
  persistence and the C05 pass opening C06 on Chromium (55.0s) and WebKit (1.1m); the full
  Chromium suite passed on the C01/C02/C03/C04/C05/C06 tree (54 passed, 5.9m). Unit tests: 751
  (608 core, 143 web); Chromium browser tests: 54. All six required capstones are now reviewed;
  the six optional domain capstones D01 to D06 stay review-pending, and course completion
  remains unreachable because modules other than M13 and M14 lack reviewed assessments.
- **C05 reviewed capstone pilot (ADR 0019, OI-041).** C05, the fictional Larkspur configurable
  business-rule engine, is the fifth reviewed capstone with matching English and Spanish briefs
  and acceptance criteria in `docs/capstones/`, an owner-delegated author review record (not
  separate-agent or human review, and not Spanish certification), and a reviewed five-part
  assessment (20 rubric criteria, 10 exact-answer checks) in
  `apps/web/src/content/capstone-assessments.json`. `docs/capstones/C05-review.md` records the
  scope and limits. Reference tests in
  `packages/course-core/src/capstoneC05Reference.test.ts` derive all ten answers. The C05
  workspace opens after C04, shows the checks-only notice, saves source and notes drafts, records
  a failed variant 1 attempt from a wrong exact answer and passes variant 2 with exact answers
  and notes; blank notes leave no attempt or pass. The combined C01/C02/C03/C04/C05 smoke test
  covers C06 locked until C05, C05 locked until C04, opening after prerequisites, drafts,
  blank-notes refusal, wrong-answer rejection, pass, reload persistence and C06 opening after
  the C05 pass on Chromium (46.2s) and WebKit (53.6s); the full Chromium suite passed on the
  C01/C02/C03/C04/C05 tree (54 passed, 5.0m). Unit tests: 744 (601 core, 143 web);
  Chromium browser tests: 54. The other seven capstones stay review-pending; C06 is still
  required for completion.
- **C04 reviewed capstone pilot (ADR 0018, OI-041).** C04, the fictional Larkspur defined-benefit
  valuation engine, is the fourth reviewed capstone with matching English and Spanish briefs and
  acceptance criteria in `docs/capstones/`, an owner-delegated author review record (not
  separate-agent or human review, and not Spanish certification), and a reviewed five-part
  assessment (20 rubric criteria, 10 exact-answer checks) in
  `apps/web/src/content/capstone-assessments.json`. `docs/capstones/C04-review.md` records the
  scope and limits. Reference tests in
  `packages/course-core/src/capstoneC04Reference.test.ts` derive all ten answers. The C04
  workspace opens after C03, shows the checks-only notice, saves source and notes drafts, records
  a failed variant 1 attempt from a wrong exact answer and passes variant 2 with exact answers
  and notes; blank notes leave no attempt or pass. The combined C01/C02/C03/C04 smoke test covers
  locking, opening, drafts, blank-notes refusal, wrong-answer rejection, pass and reload
  persistence on Chromium (44.4s) and WebKit (56.9s); the full Chromium suite passed on the
  C01/C02/C03/C04 tree (54 passed, 5.1m). Unit tests: 737 (594 core, 143 web);
  Chromium browser tests: 54. The other eight capstones stay review-pending; C05 to C06 are
  still required for completion.
- **C03 reviewed capstone pilot (ADR 0017, OI-041).** C03, the fictional Larkspur participant
  data validation and reconciliation library, is the third reviewed capstone with matching
  English and Spanish briefs and acceptance criteria in `docs/capstones/`, an owner-delegated
  author review record (not separate-agent or human review, and not Spanish certification),
  and a reviewed five-part assessment (20 rubric criteria, 10 exact-answer checks) in
  `apps/web/src/content/capstone-assessments.json`. `docs/capstones/C03-review.md` records
  the scope and limits. Reference tests in
  `packages/course-core/src/capstoneC03Reference.test.ts` derive all ten answers. The C03
  workspace opens after C02, shows the checks-only notice, saves source and notes drafts,
  records a failed variant 1 attempt from a wrong exact answer and passes variant 2 with exact
  answers and notes; blank notes leave no attempt or pass. The combined C01/C02/C03 smoke test
  covers locking, opening, drafts, blank-notes refusal, wrong-answer rejection, pass and reload
  persistence on Chromium (28.7s) and WebKit (36.8s); the full Chromium suite passed on the
  C01/C02/C03 tree (54 passed, 4.3m). Unit tests: 730 (587 core, 143 web);
  Chromium browser tests: 54. The other nine capstones stay review-pending; C04 to C06 are still
  required for completion.
- **C02 reviewed capstone pilot (ADR 0016, OI-041).** C02, the fictional Larkspur
  actuarial-equivalence library, is the second reviewed capstone with matching English and
  Spanish briefs and acceptance criteria in `docs/capstones/`, an owner-delegated author review
  record (not separate-agent or human review, and not Spanish certification), and a reviewed
  five-part assessment (20 rubric criteria, 10 exact-answer checks) in
  `apps/web/src/content/capstone-assessments.json`. `docs/capstones/C02-review.md` records the
  scope and limits. Reference tests in `packages/course-core/src/capstoneC02Reference.test.ts`
  derive all ten answers. The C02 workspace opens after C01, shows the checks-only notice, saves
  source and notes drafts, records a failed variant 1 attempt from a wrong exact answer and
  passes variant 2 with exact answers and notes; blank notes leave no attempt or pass. The
  combined C01/C02 smoke test covers locking, opening, drafts, blank-notes refusal, wrong-answer
  rejection, pass and reload persistence on Chromium and WebKit, and the full Chromium suite
  passed on the C01/C02 tree (54 passed, 4.9m). Unit tests: 723 (580 core,
  143 web); Chromium browser tests: 54. The other ten capstones stay review-pending; C03 to C06
  are still required for completion.
- **C01 reviewed capstone pilot, WebKit verification and source-update run (ADR 0015, OI-028, OI-031, OI-041).**
  C01 is the first reviewed capstone: matching English and Spanish briefs and acceptance criteria
  in `docs/capstones/`, an owner-delegated author review record (not separate-agent or human
  review, and not Spanish certification), and a reviewed five-part assessment (20 rubric criteria, 10 exact-answer checks)
  in `apps/web/src/content/capstone-assessments.json`. The checks-only gate checks exact answers,
  five part evidence fields and notes; it does not compile or run the learner's TypeScript
  project (ADR 0014). The C01 workspace opens after M13 and M14, shows the checks-only notice,
  records failed attempts and a pass with notes, and rejects a hand-built pass without a passing
  attempt. Reference tests in `packages/course-core/src/capstoneC01Reference.test.ts` derive all
  ten answers. The cross-browser config now uses `devices['Desktop Safari']` with
  `browserName: 'webkit'` and an optional `PLAYWRIGHT_WEBKIT_EXECUTABLE` launcher; WebKit
  passed all 54 tests in this VM (4.6m), joining Chromium and Firefox (54/54 each). GitHub Actions
  `source-update.yml` ran successfully for the 7.0.2 module 03 corpus (run 50351282313, artifact
  17250814204); the same-version checklist leaves the upgrade corpus comparison open (OI-028).
  Unit tests: 716 (573 core, 143 web); Chromium browser tests: 54 (final-tree
  Chromium run 3.5m; C01 smoke passed on Chromium and WebKit).
- Selector-backed assignments and practice sets (OI-039, OI-040), rejected progress recovery
  (OI-027), run-history and reset details, accessibility fixes (OI-010), mobile text-fit checks
  (OI-038) and the source-update detector fix (OI-028). A reviewed M13 or M14 assessment stores
  one open selector assignment before the form, reuses it on reload and closes it on submit;
  practice sets P01 and P02 draw three verified items and stay non-graded. A stored progress
  record rejected by validation blocks the app when no valid fallback copy exists, stays in
  storage and downloads as a raw `.txt` copy before an explicit confirmation clears it and starts
  fresh; when a valid localStorage mirror exists, the app keeps using that copy with a warning
  and the next save replaces the rejected primary copy.
  Run history shows local dates and timestamps with a zone label, chapter and run anchors, a
  compact chapter-reset scope list, reset-scope counts and an empty-restart explanation.
  Contrast tokens, pressed and danger buttons, the preview section heading level and the Settings
  import file label pass the automated accessibility audit. The source-update report matches
  all 17 TypeScript manifest records by id prefix, title, publisher or version. Tests cover
  local-date formatting, recovery, assignments, practice sets, run history and reset scope.
  Core suites: 573. Web suites: 143. Chromium tests: 54 (29 smoke, 17 responsive, 3 workbench,
  2 accessibility, 3 text-fit). Firefox and WebKit projects live in
  `playwright.cross-browser.config.ts`; on 2026-12-18 Chromium, Firefox and WebKit each passed
  all 54 tests in this VM (4.4m, 8.1m and 4.6m), and `docs/CROSS-BROWSER.md` records the
  environments.
- Run lifecycle controls (OI-039, AMD-012). Progress schema 6 adds explicit chapter and run ids
  to the `archived` history list for chapter resets and course restarts; schema 5 added the
  list, and version 5 records migrate by deriving each archive id once from its stored chapter
  cycle or archived run; archived module ownership resolves colliding chapter timestamps, and a
  missing or ambiguous match fails migration. On first load the app starts a course run with a seed from
  `crypto.getRandomValues` and a stored `RUN-` id; a reload resumes that run. Settings has a
  confirmed **Restart course** action that archives the active run and closes open chapter
  cycles with it, and clears current module and capstone progress while keeping run history,
  closed cycles, language, theme and code drafts. The chapter page has a confirmed **Reset
  chapter** action that closes the open cycle, starts the next one, archives and clears the
  chapter and every dependent module and capstone listed in the confirmation, and shows a
  result notice that takes focus when the trigger is removed. The dashboard run history lists
  runs with dates and shows archived progress entries newest first, with the reset or restart
  time, the explicit chapter or run id, and the archived module passes, completed lessons
  and attempts and capstone passes, evidence and attempts. Run history links read these stored
  ids, not timestamps. Archived entries are validated for authored lessons, attempt history,
  reviewed assessments, pass dates, evidence and their chapter or run id; a chapter reset entry
  must hold only modules and capstones inside that chapter's reset scope; chapter reset and
  course restart both need an active run, and a course restart archive names an archived run;
  at most two entries are kept, the oldest is dropped when a new archive is recorded, and reset
  and restart refuse a candidate record over the 1 MB import limit. Confirmations move focus to the confirm button;
  Escape or Cancel returns focus to the trigger, and a successful restart returns focus to its
  trigger. `ensureCourseRun`, `restartCourseRun`, `resetChapterProgress` and
  `chapterResetScope` live in `@ct/course-core`; versions 1 to 5 migrate to schema 6. Core
  suites: 562. Web suites: 135. Chromium tests cover cancel, Escape, focus, result messages
  and archived history for restart and chapter reset, and a mobile check keeps every run-history
  date on one line in both languages.
- AMD-014, the pedagogical writing amendment, and gate G34. The editorial skill is installed at
  `skills/categorical-pedagogy/` (SKILL.md v1.0 and six references) and registered in `AGENTS.md`;
  the amendment, 15 G34 rows, 15 R-V requirements and the gap matrix name every obligation.
- `npm run check:editorial`, which validates `docs/editorial-inventory.json` and fails when a lesson
  has no row, a row is malformed, or a reviewed row has no evidence. It checks coverage and shape,
  not prose quality. It is part of `validate:content` and stays runnable on its own.
- An editorial pass over lessons 1.1, 1.2 and 8.1, with before/after evidence in
  `docs/PEDAGOGICAL-EDITORIAL-AUDIT.md`. Lessons 1.1 and 1.2 gained an engineering-need opening,
  lesson 8.1 now uses distinct symbols in the associativity law, and the Spanish uses one term each
  for the shell and the prompt. Ids, commands, answers and grading are unchanged.
- The passing policy and eligibility checklist (AMD-013 §2.1, G33.21 and G33.22).
  `packages/course-core/src/policy.ts` builds every displayed number from `GRADING_THRESHOLD`,
  `MAX_SCORE`, the 43 modules and the 6 required capstones, and `eligibility` lists outstanding
  module, capstone and critical-error ids from the one completion predicate. `PassingPolicy`
  shows the rules and the checklist in both languages on the assessment page, where the results
  also appear, and on the dashboard. Tests cover 89 failing, 90 passing, a critical error, the
  optional capstones, a complete record and both languages. There is no certificate eligibility
  screen yet. Core suites: 431. Web suites: 68.
- The policy and checklist show a count and a short summary for outstanding work, and no longer
  list module or capstone ids. The assessment page no longer repeats the threshold sentence that the
  policy block already states.
- AMD-013 revision 1.1, which supersedes 1.0 in full. The amendment file now carries section 2.1
  (the learner-visible passing policy), section 4.1 (direct PDF and PNG exports), the PDF and PNG
  wording in section 9 and six new subgates, G33.21 to G33.26. Gates, requirements (R-U21 to
  R-U26), the gap matrix and the open items (OI-046, OI-047) name each new obligation. All six
  subgates are `NOT STARTED`: the tree has the grading rules and no policy screen, checklist,
  renderer or export.
- The full novelty order in the selector (OI-045 closed). `selector.ts` now takes the attempted-item
  list and prefers an unattempted variant of an attempted family between a never-shown item and
  the item seen longest ago. Four new tests cover each tier, the never-shown case, the fallback
  when every variant was attempted, and a family that was never attempted. Core suites: 408.
- A save-time size guard (OI-044). `progressStore.save` compares the serialized record with the
  1 MB import limit, refuses a larger record and writes nothing, keeps the earlier stored copy,
  and returns a message that names the size and the limit. `ProgressContext` shows that message in
  the Layout banner. A web test saves 43 modules × 3 attempts with full-length evidence and
  confirms the refusal and the kept copy. Web suites: 64.
- AMD-012 and AMD-013, revision 1.0, as `docs/amendments/AMD-012.md` and `AMD-013.md`, with
  requirement sections T (R-T01 to R-T21) and U (R-U01 to R-U20), gates G32 and G33, gap matrices
  `docs/AMD-012-GAP.md` and `docs/AMD-013-GAP.md`, and five open items (OI-039 to OI-043).
- The pure parts of AMD-012 and AMD-013. `random.ts` holds a documented xorshift32 generator with
  fixed test vectors and a seed hash. `selector.ts` filters verified bank items by the learned
  concepts, the blueprint difficulty strata and the permitted codes, then draws a set that covers
  the blueprint objectives, preferring unseen items, with the same inputs giving the same set. It
  reports `invalid-blueprint`, `invalid-seed`, `invalid-bank`, `insufficient-bank` or
  `blueprint-unmet` instead of a weaker set. `courseRun.ts` defines runs with a stored seed,
  chapter cycles, attempts and assignment snapshots, plus their semantic checks.   `completion.ts`
  holds the one completion rule: all 43 modules, the six required capstones and no unresolved
  critical error, with the optional Excel track excluded, and stores a capstone pass with its
  evidence. A critical error clears only when a later attempt for the same module passes.
  Progress schema 3 adds the run record and capstone passes, and migrates a version 1 or 2 file
  with empty run records. An assignment holds at most 20 items and a record at most 300 run
  attempts. The import limit rises from 256 kB to 1 MB, because a full run with 129 graded
  attempts and their assignments did not fit; `importLimit.test.ts` builds that record and the
  largest record the schema allows, and loads both. A record with maximum-length evidence can
  still reach the limit; the save is then refused with a visible warning (OI-044 is closed). No interface action, certificate or email path exists yet.
  Core suites: 404. Web suites: 63.
- A stricter exercise check (phase 3 of the plan). A line whose command name is empty, such as a
  lone `""`, gets its own `empty-command` finding in both languages. A quoted or escaped command
  name is still a match: `"mkdir"` and `mk\dir` run `mkdir`, so a correct answer must not fail.
  The content check rejects one accepted form listed in two steps, so bad answer data cannot let
  one line satisfy two steps. Tests: 3 new exercise-check tests, 1 new content test and 1 new web
  message pair. Core suites: 274. Web suites: 54.
- A Sources list in every lesson (R-J11, R-J12, OI-020). Each lesson ends with its
  `provenance.sourceRefs`: the claim, the publisher, the document, the section, the edition, a link
  to the record in the Sources panel and the official page, then the adaptation note. An id that
  the manifest does not hold stays visible as a problem. The panel scrolls to the linked record,
  because React Router changes the hash without a reload. `packages/course-core/src/sources.ts`
  gains `resolveSourceRefs` with 2 tests. The browser smoke test checks the nine references of
  lesson 1.1 and follows one link to `#source-SRC-BASH-PROMPT`. Core suites: 270. Web suites: 54.
- The `browser` CI job ran for the first time and passed. Run 48774889682, commit `e7400f1`: all
  three jobs succeeded, and the browser job took 46 seconds. Its Chromium install step and its
  `npm run test:e2e` step both ran and passed; the failure-trace step was skipped because no test
  failed. This is the first evidence that the six smoke tests pass in CI. The local container still
  cannot run them: the browser binary starts, but `libglib-2.0.so.0` is missing and there is no
  root to install it.
- A Sources panel (R-J11, R-J12; OI-020, phase 2 of the plan). `/:lang/sources`, named Sources and
  Fuentes in the topbar, lists all 16 records of `sources/manifest.json`. The records are grouped by
  document and edition; each card shows the id, publisher, section, edition, retrieval date,
  archive revision, licence, concepts, the short excerpt, the attribution, the path of the stored
  copy and the official link. The one licence record and its redistribution status follow the list.
  The index and the excerpts are part of the bundle, so the page makes no network request; only a
  link opens the publisher page. `packages/course-core/src/sources.ts` applies the same rules as
  `validate-provenance.mjs` at page start, so a broken record shows a problem list instead of half
  a page; it has 8 tests. The browser smoke test now expects the sixth topbar link and checks the
  panel. The per-lesson view and the snapshot viewer stay open in OI-020. Core suites: 268. Web
  suites: 54.
- A `browser` job in `.github/workflows/ci.yml` (OI-031). It runs `npm ci`, then
  `npx playwright install --with-deps chromium`, then `npm run test:e2e`. Chromium and the system
  libraries are installed in the job, so the missing libraries that stop a local run in this
  container do not affect CI. The job runs with the other CI jobs: on a push to `main`, on a pull
  request and on a manual start. A failed run keeps `test-results/` as an artifact for seven days.
  **This job has not run yet**: the next push is its first test.
- A Playwright harness with six Chromium smoke tests (OI-031, phase 1 of the plan). `@playwright/test`
  1.66.0 is a dev dependency at the root; it is not in any runtime bundle. The tests live in
  `tests/e2e/smoke.spec.ts` and run with `npm run test:e2e` on port 3100, so they never collide with
  a preview server on 3000. The six cases are: the dashboard loads with its five routes; module 01
  shows both lessons; a wrong answer is reported with the line; the documented answer passes; the
  language switch keeps the draft; and an exported file brings the draft back on import. Each test
  uses a fresh context, so no draft or progress leaks between them. **The suite did not run in this
  container:** the headless shell needs system libraries such as `libglib-2.0.so.0`, and this image
  has none and gives no root or sudo. I checked the same six flows in the signed preview browser and
  all behaved as the tests expect. The step is not in the four checks and not in CI yet. Core suites:
  260. Web suites: 50.
- A doc version check, so a gate row cannot go stale again. `npm run check:docs` reads twelve
  current-state documents and fails on a TypeScript version or a lesson schema version that
  disagrees with `version.json` and `LESSON_SCHEMA_VERSION` in `content.ts`. The forms are the pin
  (`typescript: "7.0.2"`, `"typescript": "7.0.2"`, `typescript@7.0.2`), prose (`TypeScript 7.0.2`),
  a table cell (`| TypeScript | 7.0.2 |`) and the lesson schema (`lesson schema v3`,
  `Document, version 3`, `lesson JSON (schema v3)`). History is not scanned: the changelog, ADRs,
  amendments, upgrade reports and open items name old versions on purpose, and a sentence such as
  "a real 5.9.3 to 7.0.2 upgrade" names no keyword, so it is not a claim. The pure module
  `packages/course-core/src/docVersions.js` has 8 tests. `npm run validate:content` now runs the
  check first, so the CI step covers it. I saw it fail with two stale lines added to
  `docs/ENVIRONMENT-MATRIX.md` and pass again after the restore. The list grew to include
  `docs/GRADING.md`, `docs/TEST-PLAN.md`, `docs/PROVENANCE.md` and the two AMD gap notes; their
  history sentences name no version the check reads. Reading `docs/TEST-PLAN.md` also showed a
  stale test claim: it said "version 1 accepted" for content, while the tests accept version 3 and
  reject version 1. Core suites: 260. Web suites: 50.
- A browser compiler probe for OI-035. `npm run typescript:check` now reads the installed
  TypeScript package and reports three facts next to the version currency: the installed version,
  the browser entry (a `browser` field, a `./browser` export, a `browser` export condition, or a
  known browser file), and every WebAssembly file in the package. The pure decision lives in
  `packages/course-core/src/compilerProbe.js` with 10 tests, so a release that adds a browser build
  is detected by a test, not by a guess. On 7.0.2 the command prints `Browser entry: none`,
  `WebAssembly: none` and names OI-035, and it exits 0: the absence is a known limit, not a failed
  check. `lib/tsserverlibrary.js` is not counted as a browser entry: it targets Node. The file
  walk in `scripts/package-files.mjs` stops after four levels or 2000 entries and reports
  `truncated`, in which case the command prints `WebAssembly: unknown` with a warning instead of
  `none`. The owner recorded the OI-035 decision on 2026-12-11: TypeScript checks stay on the Node
  side (ADR 0014), and this probe's output is the only trigger to reopen the item. Core suites:
  252. Web suites: 50.
- A browser compiler and a deterministic exercise check (OI-006).
  `packages/course-core/src/compiler.ts` is the course's command front end: it scans a line into
  words with the Bash word rules the lesson teaches (single and double quotes, a backslash escape,
  `#` only at the start of a word), makes one command per line, and reports an open quote with its
  line and column. `exercise.ts` compares the compiled draft with the accepted answers and returns a
  verdict with the line that does not match, a line the answer does not have, a step with no line,
  and the diagnostics. Both modules are pure and hold no clock, so the same text always gives the
  same result. Nothing runs the learner's text: there is no `eval`, no `new Function`, no Worker, no
  WebAssembly and no network. The exercise schema gains an optional `grading` field with 1 to 20
  steps and 1 to 8 accepted forms each, allowed only on a `command` exercise; lesson 1.2 lists the
  four accepted lines. The editor has a Check my answer button and a result panel with five
  messages in both languages. The pinned TypeScript 7.0.2 package has no browser compiler API, so
  the TypeScript laboratory stays open as OI-035 and no gate row over-claims it. Tests: 15 for the
  compiler, 9 for the check, 4 more for the schema, 3 for the editor and 2 for the language set.
  Core suites: 242. Web suites: 50. The hosted bundle is 850.86 kB (278.58 kB gzip).
- Every specified language has a grammar and a token test. `highlight.test.ts` now walks every
  allowed `language` and `kind` pair, asserts a grammar for each of the six code languages and none
  for `text` or an output block, and asserts that a sample in each of the six languages gets a token
  class from the theme.
- The editable exercise editor for module 01 (AMD-004 §5, OI-033). Lesson 1.2 asks the learner
  to write four shell commands. `ExerciseEditor.tsx` is the editable CodeMirror instance: same
  grammar and token theme as the display, a starter text, a `Saved` status and a clear button. The
  draft is stored under `M01.L2.E1` in a new `code` object store (`ct.code.v1`, IndexedDB first,
  localStorage fallback), so a reload keeps the work. The Settings export is now one file with the
  progress record and every draft, read by `parseAppImport`; a bare progress file still imports.
  The editor does not grade: deterministic grading still waits for the browser compiler (OI-006).
  Core suites: 215. Web suites: 45. G25.03 and G25.08 are `PARTIAL`; OI-033 is closed.
- Practice answers can carry a highlighted code block. A practice item now accepts an optional
  `code` field with the same `text`, `language` and `kind` rules as an example step. The answer
  prose stays; when an answer gives a command, the command appears below it with its grammar. The
  two answers that name a command to run now carry one: `pwd` then `ls data` in 1.1, and `ls` in
  1.2. `theme.test.tsx` mounts a block, toggles the theme and compares the exact text, including a
  blank line and trailing spaces: G25.04 is `PASS`. `grammarName` was unused and is gone.
- A CodeMirror 6 highlighter on the code surfaces (AMD-005, ADR 0011).
  `apps/web/src/highlight/grammar.ts` picks a grammar from the block's `language` and `kind`:
  TypeScript and JavaScript from `@codemirror/lang-javascript`, JSON from `@codemirror/lang-json`,
  Bash and PowerShell from the bundled stream modes, and JSONC from a local stream language that
  covers the six cases in the amendment. Every grammar is bundled; nothing is fetched at runtime.
  `CodeBlock.tsx` renders a read-only instance for the worked example and the error page. The token
  classes carry no colour: 13 `--tok-*` variables in `styles.css` set them for both themes, so a
  theme change cannot rewrite the code. `highlight.test.ts` adds 12 tests. A shell command never
  gets the TypeScript grammar, and comment-like text inside a JSONC string stays a string. The
  hosted bundle is 839.12 kB (275.52 kB gzip); the offline single file is 860.61 kB (280.77 kB
  gzip). A bare `pwd` on its own line gets no token from the stream mode; OI-034 records it. G25.01
  and G25.02 are `PASS`; G25.03 and G25.04 are `PARTIAL`.
- Lesson schema v3 (AMD-005, ADR 0012). Every example step now says `language` and `kind`, so a
  highlighter can pick a grammar from the data. Only seven pairs are allowed: `bash`/`powershell`
  with `command`, `typescript`/`javascript` with `code`, `json`/`jsonc` with `configuration`, and
  `text` with `output`. A wrong pair fails with the field path, in the build and at app start. The
  step text field is now `text`, because an output block is not a command; the copy button reads it
  unchanged. Both lessons are migrated in this commit, so the tree is never half v3.
  `migrateLessonV2ToV3` turns an old file into the exact v3 shape and is a no-op on v3; a test
  drives it from a v2 fixture. Core suites: 198. G25.01 and G25.02 still need a grammar, so neither
  row moved.
- The canonical diagram IR (AMD-004, ADR 0008). `packages/course-core/src/diagram.ts` holds a
  versioned, strict union of six model kinds: typed graph, commutative diagram, string diagram,
  entity relationship, state machine and functor. `validateDiagram` reports every defect with a
  path and a code: an arrow with no object, a path that does not compose, an equation between
  non-parallel paths, an equation on a plain graph, a commutative diagram with no equation, a port
  type mismatch, an implicit merge, an implicit copy, a crossing with no braiding, a port with no
  wire, an entity with no key, an unreachable state, a missing initial state and an image that
  moves an endpoint. `diagram.test.ts` holds 36 positive and negative fixtures, including a JSON
  round trip and a layout move that changes nothing. G24.03 is `PASS`; R-L03 is met. The module is
  a subpath export, `@ct/course-core/diagram`, so the app bundle does not carry it: it stayed at
  446.93 kB. A graph and a commutative diagram share one schema factory, the functor reuses it for
  both ends, and an entity attribute has a name instead of a name and an unused id.
- The AMD-004 and AMD-005 amendments, and the registry around them. `docs/amendments/AMD-004.md`
  adds visual-first modeling and gate G24; `docs/amendments/AMD-005.md` adds syntax highlighting and
  gate G25. `docs/REQUIREMENTS.md` gains sections L and M (R-L01 to R-L14, R-M01 to R-M08),
  `docs/ACCEPTANCE-GATES.md` gains 14 G24 rows and 8 G25 rows, all `NOT VERIFIED` except the two
  with partial evidence (G24.13, G25.06). Six ADRs record the approved decisions: one canonical IR
  (0008), React Flow for graphs and SVG for string diagrams (0009), code generation limits (0010),
  CodeMirror 6 for display and editing (0011), lesson schema v3 with `language` and `kind` (0012),
  and reassessment after a rewritten lesson (0013). `docs/OPEN-ITEMS.md` schedules OI-006, turns
  OI-008 into the IR item and adds OI-029 to OI-033. `docs/AMD-004-GAP.md` and
  `docs/AMD-005-GAP.md` record what exists and what blocks each subgate, and
  `docs/CURRICULUM-COVERAGE.md` section 6 maps the 15 visual techniques to the module that teaches
  each one, with the one that has no module yet. No code changed, and no gate row moved.
- A source update workflow for G22.12. `npm run sources:update -- <version>` reads the version
  manifest, the feature inventory, the lessons and the source manifest, then writes
  `docs/version-reports/source-update-<version>.md`: eight steps to follow, the features the release
  can touch, the lessons that use them, and whether a TypeScript source record exists. The
  `source-update.yml` workflow takes a version and a reason, writes the same report to the run
  summary and keeps it as an artifact. `docs/SOURCE-UPDATE.md` gives the steps for a new release and
  for a changed or missing snapshot. Neither the script nor the workflow fetches, edits or publishes.
  The monitor annotations now name that runbook. The report builder is plain JavaScript
  (`packages/course-core/src/sourceUpdate.js`, checked through `checkJs`), so the script and the
  tests load one module and Node 22.11 needs no flag. A CI job on Node 22.11.0 runs the command and
  checks that the report holds eight unticked steps.
- Two GitHub Actions workflows. `ci.yml` runs the four checks from `AGENTS.md` (typecheck, tests,
  content, build) on every push to `main` and every pull request; the build adds the version and
  provenance checks. `typescript-monitor.yml` runs every Monday and on demand: it compares the
  pinned TypeScript version with the latest stable release, writes the result to the run summary,
  and fails on a newer release or a failed lookup. A second job re-hashes every stored source
  snapshot against `sources/manifest.json` and runs `validate:provenance`, so a changed or missing
  snapshot fails the weekly run without a maintainer at a terminal. Neither workflow writes a file.
  CI passed its first run on 2026-12-10 (48644229583), and the monitor passed a manual run the same
  day (48644803703), so G21.11 and R-I12 are met and OI-023 is closed.
- Assessment screen. `/:lang/assessment/:moduleId` runs the grading rules in the app: five parts of
  20 points, a written answer per part, a self-mark against the rubric, the 90/100 pass mark, the
  missing-evidence rule and three variants. Every attempt is stored in the progress record with its
  score, hints and status, and survives a reload and an export. Progress schema 2 adds the attempt
  list; a version 1 file migrates on load or import. A pass is labelled a practice pass and does
  not unlock a module, because every published item is a draft (R-J14). ADR 0007 records both
  rules.
- A 3-second limit on opening the IndexedDB database. An old tab that holds the previous database
  version can block the upgrade with no event at all, and the page then stayed on its loading mark.
  The adapter now falls back to local storage, or to memory, and closes a late handle.
- An on-screen rubric on the assessment page. A table gives the five parts one row each and the
  three marks one column each: 20 points for a complete answer, 10 for a partial one and 0 for no
  answer. The learner can read the criteria while marking. The engine does not read the rubric.
- Text limits on an attempt. A part carries at most 2000 characters of evidence and a critical
  error at most 500, checked by the engine, the import schema and the answer box. Three full
  attempts stay well under the record limit, so a stored record loads again. A term in the
  workbench is capped at the same length the stored schema accepts, and the page does not write
  over a stored draft that failed its check.
- Workbench storage and the first two pipeline stages. The page edits the project title, the
  requirement in English and Spanish, and its annotations (term, role, note) in a strict model.
  An annotation is marked stale when neither requirement text contains its term. The draft is
  stored in the `workbench` object store and comes back after a reload.
- IndexedDB progress storage. `apps/web/src/storage/progressStore.ts` opens the database when the
  browser provides it, falls back to a write-probed `localStorage`, then to memory with a visible
  warning. The first load copies a record left by the `localStorage` era, writes are serialized,
  and Settings names the store in use. ADR 0006 records the decision; `progressStore.test.ts`
  covers each path.
- Assessment grading. `packages/course-core/src/grading.ts` applies the 90/100 pass mark, five
  20-point parts, zero critical errors and three retry variants. A part with no evidence cannot
  pass, and `markModulePassed` is the only path to PASSED: it needs complete lessons and a passed
  attempt. No screen runs the rules yet.
- A provenance pipeline. `sources/manifest.json` records 16 GNU manual sections with publisher,
  edition, retrieval date, archive revision, SHA-256, licence and a short excerpt; the retrieved
  HTML is stored under `sources/snapshots/`. Lessons 1.1 and 1.2 cite 19 of those sections, and
  `npm run validate:provenance` fails a build on a dangling id, a wrong locator or a changed
  snapshot. `npm run sources:fetch` re-hashes the corpus.
- Lesson schema v2. Every lesson file now declares its prerequisites, its compiler and runtime
  metadata (exact minimum, feature ids, options, compatibility, deprecations) and a provenance
  record (exercise class, origin, domain, source references, review state). A verified item
  without a source fails. Lessons 1.1 and 1.2 are migrated as `EX-002` drafts. The build also
  rejects a minimum newer than `version.json` and a feature id that is not in the inventory.
- `version.json`, the single version manifest, with a strict schema in
  `packages/course-core/src/version.ts` and tests. The panel derives one of five statuses from it.
- `npm run typescript:check` reads the npm registry, reports the pinned and latest stable
  versions, and can record the result in the manifest.
- `npm run typescript:upgrade -- <version>` performs the mechanical upgrade, runs the checks and
  writes a report that lists the manual steps it did not do. `--dry-run` prints the plan.
- `npm run verify:version` runs before every hosted and offline build and fails when the manifest,
  the installed compiler, the three exact pins, the application version or the ECMAScript target
  disagree.
- The version panel in Settings shows the application, curriculum, target, compiler, latest known,
  verification date, Node baseline and ECMAScript target, with the five bilingual status phrases.
  A quiet footer line carries the application, curriculum and target versions on every page.
- `docs/typescript-features.json`, the versioned feature inventory, and
  `docs/TYPESCRIPT-VERSIONS.md`, the version policy.
- The course moved from TypeScript 5.9.3 to 7.0.2 with `npm run typescript:upgrade`. Every check
  passed, the report is `docs/version-reports/typescript-7.0.2.md`, and the panel reports
  "Up to date". The feature inventory records the 7.0 template literal change.

- The three owner amendments are repository documents: `docs/amendments/AMD-001.md` (revision 1.1,
  TypeScript version management, gate G21), `AMD-002.md` (revision 1.0, source-grounded curriculum,
  gate G22) and `AMD-003.md` (revision 1.0, exercise classification, gate G23).
- `docs/ACCEPTANCE-GATES.md` holds the G21, G22 and G23 tables with the evidence in this tree. One
  subgate is marked PASS (G21.02, exact TypeScript pin); the rest are PARTIAL or NOT VERIFIED. It
  also records how AMD-003 changes the reading of G22.03 and G22.04.
- `docs/REQUIREMENTS.md` gains section I (R-I01 to R-I17), section J (R-J01 to R-J14) and section K
  (R-K01 to R-K10).
- `DESIGN.md` records the new visual system: tokens, type, layout, components and the rules that
  keep it consistent.

### Changed

- The whole app uses the TypeScript documentation design: a blue header, white paper, hairline
  rules, a 15rem lesson rail as the only lesson index, light-weight headings and mono code. Cards
  and shadows are gone. The chapter page now ends with the next lesson, and the lesson rail is the
  single place that lists lessons. The default theme is light; both themes keep their contrast.
- Lesson 1.3 and later content are on hold until the provenance pipeline exists (OI-014).

- Module 01 lesson 1.2 ("Files and folders") is authored in English and Spanish, and the
  curriculum marks it as authored. The chapter page now shows every authored lesson, each with its
  own objectives, example, practice and complete button. Lesson headings follow the page outline.
  The `cp` and `mv` notes match the real behaviour of those commands, and every section heading
  uses one style.
- Lesson content is data. Lesson 1.1 moved from a TypeScript module to `m01.l1.json` with
  `schemaVersion: 1`. A strict Zod schema in `packages/course-core/src/content.ts` parses every file,
  and `validateLessonSet` cross-checks the files against the curriculum.
- `npm run validate:content` now checks every content file, not only the curriculum graph.
- `npm test` runs the core tests and the content tests.
- The schema rejects text of spaces only, so `parseLessonContent` and `validateLessonSet` agree. The
  lesson id no longer accepts a leading zero (`M01.L01`). The chapter page uses index keys, because
  two steps can run the same command.

### Added

- Content error page. If a lesson file fails its check, the app shows a page that names the file,
  the field and the check message, in English and Spanish. It replaces the blank page in a
  production build. The loader now collects `CONTENT_PROBLEMS` instead of throwing; the build-time
  content test fails on the same problems.
- `docs/CONTENT-SCHEMA.md` and ADR 0005. OI-013 records the content bundle size risk.

### Fixed

- Run history dates stay on one line at narrow widths. At mobile widths, the Spanish archived run
  line broke `2026-12-18` across two lines and the active-run summary split its date at 320 px;
  every run-history date and timestamp now sits in a no-wrap span. A Chromium test checks every
  date in the run-history section at 390 px and 320 px in English and Spanish, and checks that
  the page has no horizontal overflow. The suite now has 48 Chromium tests: 28 smoke, 17
  responsive and 3 workbench.
- Gate evidence caught up with the pin. G21.02 of `docs/ACCEPTANCE-GATES.md` cited
  `typescript: "5.9.3"` after the tree moved to 7.0.2. Neighbouring rows had the same drift:
  G21.07 said schema v2 (now v3), G21.08 said 11 features (now 12), G21.14 said a 420 kB offline
  file (now 873.35 kB, 283.89 kB gzip), and G21.01, G21.09 and G21.12 now cite the 2026-12-11
  check and commit `b1db132`. `docs/ENVIRONMENT-MATRIX.md` still said TypeScript 5.9.3, and
  `docs/ARCHITECTURE.md` and R-I08 of `docs/REQUIREMENTS.md` still said lesson schema v2. All now
  match `version.json` and the three manifests.

## [0.1.0] - 2026-12-09

### Added

- P0 baseline: `AGENTS.md`, requirement register with stable IDs, architecture record, four ADRs,
  curriculum coverage crosswalk for the 85 baseline modules, traceability matrix, test plan,
  environment matrix, open items.
- `packages/course-core`: pure curriculum graph (43 modules, 12 capstones), prerequisite validation,
  progress state machine (LOCKED / AVAILABLE / IN_PROGRESS / REVIEW_REQUIRED / PASSED), versioned
  progress schema with Zod, unit tests.
- `apps/web`: React + Vite shell. Bilingual routing (`/en/...`, `/es/...`), language switch that
  preserves work, dashboard, curriculum map, chapter reader, requirements workbench entry,
  glossary, settings with export/import/reset, light/dark theme, keyboard focus styles.
- Hosted static build and a single-file offline HTML build.
- Module 01 vertical slice: lesson 1.1 authored in English and Spanish.

### Known limits

- IndexedDB adapter not written; progress uses `localStorage` with export/import fallback (OI-002).- One authored lesson only. Modules 02 to 43 and the capstones are listed, not yet written.
- No TypeScript laboratory, no grading engine, no diagram editor (later phases).
