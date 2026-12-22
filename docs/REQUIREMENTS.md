# Requirements register

Baseline: **SPEC-v1**, the owner kickoff document `categorical-typescript-master-kickoff.md`
(43,745 characters, 15 sections). The verbatim copy belongs at `docs/spec/` (see OI-001).

Each requirement below has a stable ID, a spec section, a check and a status. Status values:
`MET` (observed in this tree, with evidence), `PARTIAL`, `NOT STARTED`, `BLOCKED`.

Amendments take precedence over SPEC-v1 where they conflict: AMD-001 (revision 1.1, gate G21),
AMD-002 (revision 1.0, gate G22), AMD-003 (revision 1.0, gate G23), AMD-004 (revision 1.0, gate
G24), AMD-005 (revision 1.0, gate G25), AMD-006 (revision 1.0, gate G26), AMD-007 (revision
1.0, gate G27), AMD-008 (revision 1.0, gate G28), AMD-009 (revision 1.0, gate G29), AMD-010
(revision 1.0, gate G30), AMD-011 (revision 1.0, gate G31), AMD-012 (revision 1.0, gate G32) and
AMD-013 (revision 1.1, gate G33) and AMD-014 (revision 1.0, gate G34), all in
`docs/amendments/`. The AMD-010-R1 responsive refinement
adds R-R19 to R-R34 under the existing G18 and G30 evidence. Sections I, J, K, L, M, N, O, P, Q, R,
S, T, U and V below track them. Gate evidence is in `docs/ACCEPTANCE-GATES.md`. The counts of
source records, lessons, inventory items and concepts are in `docs/CURRENT-STATE.md`. This register
names a count only when the number is part of the criterion, such as the 1,025 exercise target.

## A. Product and scope

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-A01 | Bilingual EN/ES single-page application, parity in content, navigation and settings | §1 | PARTIAL: shell parity only, content parity pending |
| R-A02 | Category theory used as a modelling instrument, not as an isolated academic topic | §0, §2 | PARTIAL: curriculum order encodes this |
| R-A03 | Synthetic data only; fictional actuarial rules, labelled | §0 | MET: fixtures are fictional and labelled |
| R-A04 | No embedded LLM, no API key, no provider SDK, no automatic external transmission | §1, §6 | MET: no network client exists |
| R-A05 | Static SPA, local-first, no backend, no telemetry | §1, §7 | MET: build is static, no analytics |

## B. Curriculum

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-B01 | 85 baseline modules covered, crosswalk maintained | §4 | MET: `docs/CURRICULUM-COVERAGE.md` maps 01-85 |
| R-B02 | Prerequisite graph: unique IDs, acyclic, no missing edges | §4, §13 G04 | MET: checked by `validateCurriculum` and a test |
| R-B03 | Chapter template: ID, prerequisites, concepts, objectives, theory, diagram, math-to-code, worked example, laboratory, exercises, rubric, error review, glossary | §2 | PARTIAL: template documented; lessons 1.1, 1.2, 2.1, 2.2, 3.1 to 3.3, 4.1, 4.2, 8.1, 9.1 and 9.2 use the schema, but diagrams, math-to-code steps and rubrics are missing |
| R-B04 | Exercise progression recognition to synthesis, 3 retry variants | §2 | PARTIAL: the engine allows exactly 3 variants and refuses a reuse; the M13 and M14 pilots have twelve verified items and no bank variants |
| R-B05 | No new concept assessed before it is taught | §2, §13 G04 | PARTIAL: graph check only, editorial review pending |
| R-B06 | Seven applied domains, pension priority | §3 | PARTIAL: modules assigned, content pending |

## C. Application shell

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-C01 | Dashboard, curriculum navigation, chapter reader, glossary, settings | §10 | MET: routes exist and render |
| R-C02 | Language switch does not reset work or progress | §1 | MET: language lives in the URL, progress in storage |
| R-C03 | Dark and light theme, accessible contrast, reduced motion | §10 | PARTIAL: theme toggle and tokens present; contrast audit pending |
| R-C04 | Keyboard focus visible, labels on controls, status not by colour alone | §10, §13 G18 | PARTIAL: focus ring and text status labels present; audit pending |
| R-C05 | Responsive layout, Spanish text does not clip | §10 | PARTIAL: responsive shell; long-string audit pending |
| R-C06 | Collapsible navigation | §1 | MET |

## D. Persistence

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-D01 | Versioned progress record with course revision | §9 | MET: versioned record with `courseRevision` (current schema 6) |
| R-D02 | Reload keeps state | §13 G12 | MET: verified in a browser session |
| R-D03 | Export and import with schema validation, corrupted input rejected | §8, §13 G12 | MET: strict Zod shape parse, 1 MB bound and semantic validation (`validateImportedProgress`) that rejects a wrong course revision, unknown module or lesson ids, completed lessons in a locked module, inconsistent attempt scores and statuses, forged passes without a reviewed assessment, passing attempt, complete lessons and passed prerequisites, invalid capstone attempts, passes and evidence limits (including whitespace padding) and bad run state; core mutations, `ProgressProvider.importRecord`, storage load/save and the preview mirror use the same validation; `ProgressProvider.submitAttempt` returns an `addAttempt` rejection; `importValidation.test.ts`, completion and integrity tests, storage tests, direct entry-point tests and the browser forged-import and hand-edited-storage tests cover the rejections |
| R-D04 | IndexedDB with feature detection, manual JSON fallback | §7, §8 | MET: `apps/web/src/storage/progressStore.ts` opens IndexedDB when it exists, falls back to a probed `localStorage` and then memory, copies an older `localStorage` record on first load, and keeps export/import as the manual fallback; load, migration, fallback, mirror read and save validate shape and semantics with the real content context, reject invalid records and keep a valid fallback only; `progressStore.test.ts` and the browser hand-edited-storage test cover each path |
| R-D05 | Language switch preserves identity and attempt history | §9 | MET: single record, language is a field |
| R-D06 | Reset requires confirmation | §8 | MET: two-step confirm |

## E. Assessment and progression

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-E01 | States LOCKED / AVAILABLE / IN_PROGRESS / REVIEW_REQUIRED / PASSED | §9 | MET |
| R-E02 | A chapter unlocks only when every prerequisite is PASSED | §9 | MET: `deriveModuleStatusFromMap` checks the full prerequisite chain; M13 is the reviewed pilot entry with no module prerequisite and M14 still requires M13; tested |
| R-E03 | Default 90/100 threshold, 20/20/20/20/20 weights, zero critical errors | §9 | MET: `packages/course-core/src/grading.ts` fixes 5 parts of 20, a pass mark of 90 and no pass with a critical error; tests cover each boundary, and the assessment screen runs the same rules |
| R-E04 | Attempt history, hints used, retries kept | §9 | MET: progress stores `attempts` per module and, since schema 4, per capstone (up to three variants) with pass evidence; the screen grades with `recordAttempt` and stores module attempts with `addAttempt`, while capstone attempts are stored only through the gated core `addCapstoneAttempt`; `ProgressProvider.submitCapstoneAttempt` recomputes reviewed exact answers, records the attempt through `addCapstoneAttempt`, and when it passes calls `markCapstonePassed` with the evidence in one step; its unreviewed branch commits through `submitCapstone`, and all capstone writes use one commit helper. `AssessmentPage` and `CapstonePage` share `ReviewedAttempt.tsx` for the five-part form, submission grading, status keys, last-attempt result card and attempt history; the form renders no part score, running total or criterion credit before an attempt is stored. C01, C02, C03, C04, C05 and C06 are the reviewed required checks-only capstone pilots and optional D01, D02, D03, D04, D05 and D06 are reviewed optional domain pilots (ADR 0015, ADR 0016, ADR 0017, ADR 0018, ADR 0019, ADR 0020, ADR 0021, ADR 0022, ADR 0023, ADR 0024, ADR 0025, ADR 0026), so all twelve capstone pilots can record real attempts and passes. The validated history survives reload and export, and `progress.test.ts`, `completion.test.ts`, `integrity.entrypoints.test.tsx`, `progressStore.test.ts`, `CapstonePage.test.tsx` and `AssessmentPage.test.tsx` cover it |
| R-E05 | Missing evidence never counts as a pass | §9 | MET: a part with blank evidence returns MISSING_EVIDENCE and cannot pass, even at full points; tested |

## F. Execution and portability

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-F01 | Hosted static build with route reload support | §13 G17 | MET: `vercel.json` rewrites, build output |
| R-F02 | Single self-contained offline HTML, no external requests | §8, §13 G16 | MET: `npm run build:offline` inlines all assets |
| R-F03 | Real TypeScript semantic checking in the browser | §8, §13 G09 | NOT STARTED |
| R-F04 | Isolated execution with a threat model | §8, §13 G15 | NOT STARTED |
| R-F05 | Node project export per exercise | §8 | NOT STARTED |

## G. Requirements workbench

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-G01 | Workbench independent of curriculum gates | §6 | MET: the page edits and stores a project with no gate; `apps/web/src/storage/workbenchStore.ts`, ADR 0007 |
| R-G02 | Prose to annotation to specification to model to types to code to tests | §6 | PARTIAL: the requirement, annotation and predicate stages exist and are stored; workbench schema 2 adds typed predicate inputs, one-level AND/OR conditions, string `contains`, sample-case evaluation and an uncompiled TypeScript preview in the page, and migrates schema 1. A Node test fixture compiles and executes generated guards with pinned TypeScript 7.0.2, and one shared validator owns project rules for the mutator checks, the parser, the problem projection and the preview generator. Nested groups, whole-condition negation, linked value annotations, the model, types, code and test stages, prompt generation and import are not built |
| R-G03 | Traceability and stale-artifact marking | §6 | PARTIAL: an annotation is marked stale when neither requirement text contains its term (`staleAnnotations`, tested, including a term the edit removed); predicates cite annotations, inputs and conditions, stale links show on the predicate, and removing an annotation that a predicate reads is refused; no diagram, code or test artifact chain yet |
| R-G04 | Deterministic bilingual prompt generation, manual import with schema check | §6 | NOT STARTED |

## H. Quality gates

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-H01 | Reproducible install and build from the lockfile | §13 G01 | MET: lockfile committed, pinned versions |
| R-H02 | Pure core, no browser imports in core | §7, §13 G02 | MET: enforced by package boundaries and review |
| R-H03 | Curriculum schema validation and content checks | §7, §13 G03 | PARTIAL: graph and lesson schema are checked by `validate:content`; prose checks are editorial |
| R-H04 | Tests for core rules | §13 G11 | MET: core unit tests pass |
| R-H05 | Audit handoff document | §14 | NOT STARTED |

## I. TypeScript version management (AMD-001, gate G21)

Source: `docs/amendments/AMD-001.md`.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-I01 | Latest stable TypeScript version verified against the official registry and the release notes, with the source and the time of the check recorded | VER-001 | MET: `npm run typescript:check` verified 7.0.2 on 2026-12-10, the target is 7.0.2, and the 7.0 announcement was read |
| R-I02 | Exact TypeScript version pinned, no `^`, `~` or `latest`; `npm ci` rebuilds the tree from the lockfile | VER-002 | MET: exact pin in all three `package.json` files; `npm ci` ran on a tree with no `node_modules` on 2026-12-10, exit 0 |
| R-I03 | One version manifest with the VER-003 fields, with the compiler version derived from the installed compiler | VER-003 | MET: `version.json` holds the fields; `npm run verify:version` fails when the installed compiler differs |
| R-I04 | The build fails when the installed compiler, the embedded compiler and the curriculum target disagree | VER-003 | PARTIAL: the build fails on an installed, pin or target mismatch; there is no embedded compiler yet (OI-006). ADR 0014 keeps TypeScript checks on the Node side |
| R-I05 | Application, curriculum and target versions always visible in the GUI | VER-004 | MET: the footer line on every page and the Settings panel |
| R-I06 | Version panel with compiler version, latest known version, check date, Node baseline, ECMAScript target, status, release notes and curriculum changelog | VER-004 | MET: `apps/web/src/components/VersionPanel.tsx` |
| R-I07 | Version status in both languages, with the five defined phrases; no unverified value shown as current; offline build shows bundled metadata | VER-005, VER-013 | MET: the five phrases are in both dictionaries, the 30-day freshness rule is in `docs/TYPESCRIPT-VERSIONS.md`, and the single-file build reports OFFLINE |
| R-I08 | Every lesson, example, exercise and laboratory declares minimum version, features, compiler options, runtime, compatibility and deprecations | VER-006 | PARTIAL: lesson schema v5 requires all seven fields in every file, and the build rejects a minimum newer than the target, or a feature id outside the inventory; per-exercise overrides do not exist |
| R-I09 | Versioned feature inventory: feature to introduction version, chapter, prerequisites, examples, tests and both languages | VER-007 | PARTIAL: `docs/typescript-features.json` has every field; all entries are planned, none is in a graded exercise yet |
| R-I10 | `npm run typescript:check` reports upgrade availability, source and time, and reports lookup errors | VER-008 | MET: exit 0 on 2026-12-10; a lookup failure exits non-zero and leaves the manifest alone |
| R-I11 | Documented and tested upgrade procedure with the nine steps and a compatibility report | VER-009 | MET: `docs/TYPESCRIPT-VERSIONS.md`, the dry run and the completed 5.9.3 to 7.0.2 upgrade with `docs/version-reports/typescript-7.0.2.md` |
| R-I12 | GitHub Actions workflow on a schedule and on demand, visible to maintainers, with no automatic publish | VER-010 | MET: `.github/workflows/typescript-monitor.yml` has the schedule, manual dispatch, a run summary, a version job and a snapshot hash and provenance job. Run 48644803703 passed on 2026-12-10 and no step writes a file or publishes |
| R-I13 | Upgrade regression covers the VER-011 list, with expected failures marked and no weakened test | VER-011 | NOT STARTED: no compiler diagnostics, execution or grading tests exist |
| R-I14 | Versioned progress migration keeps lessons, assessments, grades, attempts and preferences | VER-012 | PARTIAL: schema 6 stores module and capstone attempts and pass evidence, course runs and archived progress with explicit chapter and run ids; versions 1 and 2 migrate to empty capstones, version 3 migrates old capstone passes to an empty attempt list that the shared gate rejects, version 4 migrates with an empty archive, and version 5 migrates with ids derived once from stored cycles and runs, with tests. Certificates and other later fields do not exist yet |
| R-I15 | Offline build bundles the validated compiler and last-verified metadata and needs no network | VER-013 | PARTIAL: the offline build bundles the manifest and reports OFFLINE; it carries no compiler |
| R-I16 | Playground export with version selection, required configuration and a warning when the version is missing | VER-014 | NOT STARTED |
| R-I17 | Tested rollback procedure that keeps academic records and reproduces each release from its commit and lockfile | VER-015 | NOT STARTED |

## J. Source-grounded curriculum (AMD-002, gate G22)

Source: `docs/amendments/AMD-002.md`. AMD-003 changes how G22.03 and G22.04 are read; see
`docs/ACCEPTANCE-GATES.md`.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-J01 | Official TypeScript material retrieved and inspected during development, with acquisition evidence | §2, G22.01 | NOT STARTED |
| R-J02 | Ancillary topics use the listed official sources; mathematics and domains use primary literature | §2 | PARTIAL: the shell lessons cite the GNU Bash and Coreutils manuals; module 02 has Node.js and npm records that lessons 2.1 and 2.2 cite; module 03 has TypeScript and Node.js records that lessons 3.1 to 3.3 cite; module 04 has TypeScript, Node.js and Git records that lessons 4.1 and 4.2 cite; module 09 has forall x: Calgary and TypeScript records that lessons 9.1 and 9.2 cite; module 10 has arXiv, TypeScript and MDN records that lessons 10.1 and 10.2 cite |
| R-J03 | Versioned source manifest: source ID, publisher, title, URL, section, date, version, revision, SHA-256, method, licence, anchors and supported concepts | §3, G22.02 | MET: `sources/manifest.json` holds every field for every record; `npm run validate:provenance` checks them |
| R-J04 | Lawful local snapshots; no fabricated record, hash, quotation or permission; unavailable or conflicting sources reported and the content blocked | §3, G22.11 | PARTIAL: the snapshot folder holds the source snapshots, the licence evidence files and the GitHub API licence record, with real hashes; `docs/CURRENT-STATE.md` gives the counts. `www.gnu.org` did not answer from this machine, so those pages came from the archive and say so. No blocked source exists yet |
| R-J05 | The ten-step authoring pipeline, in order, for every chapter, lesson, example, question, hint, solution and grading rule | §4 | NOT STARTED |
| R-J06 | Provenance on every published item: classification, origin, source references, target version, reference solution, validation tests and review status | §5, G22.03, G22.04 | PARTIAL: the twelve M13 and M14 bank items carry class, origin, target version, reviewed state, resolving references, a reference solution and fixtures; no item records executable validation tests |
| R-J07 | No citations attached after the fact; 100% of published items carry provenance | §4, §9 | NOT STARTED |
| R-J08 | The pinned compiler is the evidence: semantic diagnostics, positive and negative assertions, intended diagnostic for each expected failure | §6, G22.06, G22.07 | NOT STARTED |
| R-J09 | Answers, distractors, numerical values and diagrams validated independently | §6 | NOT STARTED |
| R-J10 | The build rejects dangling references, missing language text, version mismatch, unverified published items and missing solutions or evidence | §6 | NOT STARTED |
| R-J11 | Sources / Fuentes panel per lesson and exercise: publisher, title, section, version, official link; adapted material labelled | §7, G22.10 | MET: every lesson ends with a Sources for this lesson list. Each reference shows the claim, the publisher, the document, the section, the edition, a link to the record in `/:lang/sources` and the official page. The adaptation note is labelled and shown. The exercise uses its lesson's references: the schema gives an exercise no provenance of its own |
| R-J12 | Offline source index and permitted excerpts, no network at run time, parity in both languages | §3, §7, G22.10 | MET: `/:lang/sources` and the lesson lists read the local manifest; the short excerpts, the licence name and the attribution ship in the bundle, so the page makes no request. Both languages label the index, and the English source text is marked as English. The snapshot bytes stay in the repository and the page names their path |
| R-J13 | A new stable TypeScript version triggers corpus comparison, bilingual updates and full revalidation, with no automatic publish | §8, G22.12 | PARTIAL: the monitor detects the release, `source-update.yml` and `npm run sources:update` write the eight-step checklist, and `docs/SOURCE-UPDATE.md` gives the steps and the evidence to record. A real workflow run succeeded on 2026-12-18 with 7.0.2 (run 50351282313; same-version checklist artifact 17250814204), but no release moved, so the upgrade corpus comparison and steps 1 to 4 remain undone (OI-028) |
| R-J14 | Draft and blocked items cannot count toward a mastery gate; answers are not revealed early | §5, G22.09 | PARTIAL: a reviewed part scores 20 only when both exact answers are correct; the rubric checklist is self-check only and adds no points. Core progression and import share `validateImportedProgress` (strict shape and semantic rules): `markModulePassed` requires a reviewed assessment in the content context, a matching passing attempt in stored history, complete authored lessons and passed prerequisites, and validates the full candidate record; `addAttempt` and `markLessonComplete` validate before writing; run, cycle, run-attempt, archive and capstone transitions validate their candidates; `ProgressProvider.submitAttempt` recomputes reviewed scores and critical errors from exact answers with `reviewedAttemptInput`, refuses a reviewed submission without answers, and returns an `addAttempt` rejection without storing it; `ProgressProvider.importRecord` revalidates shape and semantics; import, storage load, migration, fallback, mirror read and save validate with the real content context and reject invalid records; `referenceAnswersUnlocked` requires a record that passes shape and semantic validation, a reviewed assessment, passed prerequisites and no retry left, and preview gating validates the mirror, so forged storage cannot unlock answers or previews. Direct entry-point tests and a guard-removal check cover the core functions, provider, storage, mirror and reference-answer gate. The M13 and M14 lessons remain drafts because IC06 is planned. M13 is the reviewed pilot entry with no module prerequisite because M01 to M12 have no reviewed assessment; M14 requires M13 passed. Browser tests cover fresh M13/M14 pass paths, forged-import rejection, a hand-edited pass rejected with no reference answers or preview unlock, forged pass stamps rejected on later previews, and dashboard next-lesson, assessment-link, empty-module skip and clear-state cases. Capstone workspaces follow the same reviewed-assessment and attempt-history model: C01 opens after M13 and M14 pass, C02 opens after C01, C03 opens after C02, C04 opens after C03, C05 opens after C04, C06 chains after C05 and optional D01 to D06 open after the pilot, and all twelve capstone pilots are reviewed; drafts persist in the code store. One shared core gate (`capstoneGateProblems`) is read by `markCapstonePassed`, `progressImportProblems` and storage/import validation: a pass requires a reviewed `CapstoneAssessmentDefinition`, a stored passing capstone attempt, passed prerequisites, a pass date consistent with the record, prerequisite passes and the attempt, and non-blank evidence within the raw 2000-character schema limit (whitespace padding cannot bypass it). `addCapstoneAttempt` stores attempts only for a reviewed capstone assessment with passed prerequisites, and copied module evidence is rejected. `ProgressProvider.submitCapstoneAttempt` recomputes reviewed exact answers with `reviewedAttemptInput`, records the attempt through `addCapstoneAttempt`, and when it passes calls `markCapstonePassed` with the evidence in the same step; if the pass gate refuses, the record is unchanged. `AssessmentPage` and `CapstonePage` share `ReviewedAttempt.tsx` for the reviewed five-part form, submission grading, status keys, last-attempt result card and attempt history; the form grades exact answers only on submit and renders no part score, running total or criterion credit before the provider stores an attempt, so candidate answers cannot be probed without spending a variant. `CapstonePage.test.tsx` covers the reviewed capstone path with a test-only reviewed C01 definition (failed first attempt and passing variant 2, reused variant and locked, unknown or reviewed-capstone-without-attempt refusals, blank notes leave no attempt or pass, notes record the pass, double-submit guard, exhausted three attempts with no form, Spanish copy and no pre-submit score, and the unreviewed branch with a hidden test-only capstone through `submitCapstone` to state and `recordRef`); `AssessmentPage.test.tsx` covers the shared form on real M13 (no pre-submit score, stored result/history, double-submit guard and Spanish rule/evidence copy). `ProgressProvider.submitCapstone` still calls `markCapstonePassed` for a capstone with no reviewed assessment, so the shared gate keeps the refusal and no duplicate prerequisite check exists. C01, C02, C03, C04, C05 and C06 are the reviewed required capstone pilots and optional D01, D02, D03, D04, D05 and D06 are reviewed optional domain pilots (ADR 0015, ADR 0016, ADR 0017, ADR 0018, ADR 0019, ADR 0020, ADR 0021, ADR 0022, ADR 0023, ADR 0024, ADR 0025, ADR 0026): bilingual briefs and acceptance criteria are in `docs/capstones/`, `CAPSTONE_ASSESSMENTS` holds all twelve five-part assessments with 20 rubric criteria and 10 exact-answer checks each, and `capstoneC01Reference.test.ts`, `capstoneC02Reference.test.ts`, `capstoneC03Reference.test.ts`, `capstoneC04Reference.test.ts`, `capstoneC05Reference.test.ts`, `capstoneC06Reference.test.ts`, `capstoneD01Reference.test.ts`, `capstoneD02Reference.test.ts`, `capstoneD03Reference.test.ts`, `capstoneD04Reference.test.ts`, `capstoneD05Reference.test.ts` and `capstoneD06Reference.test.ts` each derive all 10 answers. The checks-only gate checks exact answers, evidence and notes without compiling or running project source (ADR 0014). All twelve capstone pilots are reviewed; completion remains unreachable because modules other than M13 and M14 have no reviewed assessment and cannot pass (OI-026, OI-041). Browser tests cover the C01 through C06, D01, D02, D03, D04, D05 and D06 locked/open/reviewed pass flows, a forged C01 pass without a passing attempt in storage and import, and the D01, D02, D03, D04, D05 and D06 workspaces at a 390 px viewport with draft persistence, blank-notes refusal, wrong-answer rejection and a passing variant 2. No human review or Spanish certification is claimed. Static local-first limit: the app bundles answers and cannot stop a determined user who builds a fully consistent forged record; no backend or tamper-proof guarantee is claimed |

## K. Exercise classification (AMD-003, gate G23)

Source: `docs/amendments/AMD-003.md`.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-K01 | Every exercise records EX-001 to EX-004, all classes that apply, plus a provenance record | §3, G23.01 | PARTIAL: every authored lesson records its classes and a provenance record; the lessons are `EX-002` drafts, except one that is `EX-003`/`EX-004`; the record is per lesson, not per exercise |
| R-K02 | Pure TypeScript mechanics exercises derive from official examples, documentation or compiler tests, with exact locators | EX-001, G23.02 | NOT STARTED |
| R-K03 | Environment exercises cite the official Node, npm, Bash or PowerShell documentation; commands validated in the declared environment; simulation labelled | EX-002, G23.03 | PARTIAL: lessons 1.1 and 1.2 cite the GNU Bash and Coreutils sections; PowerShell is named without a citation, and no automated command test exists |
| R-K04 | Category theory and functional programming may be original; the mathematics is verified and no finite test is claimed to prove a law | EX-003, G23.04 | PARTIAL: lesson 10.1 states the product definition and universal property from the cited category-theory text and separates the law from finite tests; no verified exercise or law fixture exists |
| R-K05 | Domain exercises may be original, labelled original, with no fabricated origin citation | EX-004, G23.05 | NOT STARTED |
| R-K06 | Application scenarios use only the seven approved domains | EX-004, G23.06 | PARTIAL: domain IDs exist, no scenario is published |
| R-K07 | Domain formulas, rules, units, boundaries and results validated; external formulas cited; fictional rules labelled | EX-004, G23.07 | NOT STARTED |
| R-K08 | Compiler and execution tests pass under the pinned TypeScript version | §4, G23.08 | NOT STARTED |
| R-K09 | Both languages carry equivalent content, provenance and assessment | §3, G23.09 | NOT STARTED |
| R-K10 | Prerequisite and grading regression tests pass; mechanics come before dependent application | §4, G23.10 | PARTIAL: prerequisite and grading tests pass; no published exercise order to check yet |

## L. Visual-first modeling (AMD-004, gate G24)

Source: `docs/amendments/AMD-004.md`.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-L01 | The first module carries a graded visual modeling exercise and a worked specification-to-code example at its prerequisite level | §2, §3, G24.01 | NOT STARTED: lessons 1.1 and 1.2 carry no diagram, and module 01 teaches the shell only |
| R-L02 | A coverage matrix maps every required visual technique to lessons, prerequisites, exercises and tests | §3, G24.02 | NOT STARTED: `docs/CURRICULUM-COVERAGE.md` maps modules, not visual techniques |
| R-L03 | Graph, category and string-diagram semantics pass positive and negative fixtures: incompatible ports, unauthorised crossings, implicit merges | §4, G24.03 | MET: `packages/course-core/src/diagram.ts` with 36 fixtures in `diagram.test.ts`; a type mismatch, an unauthorised crossing, an implicit merge, an implicit copy and a broken equation each fail |
| R-L04 | Visual construction, editing, keyboard control and an accessible text alternative pass browser tests | §5, G24.04 | PARTIAL: the workbench has the requirement, annotation and predicate stages (R-G02); `tests/e2e/workbench.spec.ts` has three Chromium tests for a populated predicate card at 1440, 390 and 320 px widths, covering long identifiers at all three widths and touch taps, 44 px controls and alert wrapping at 390 and 320 px. No diagram editor, keyboard-control browser test or accessible-text browser test exists |
| R-L05 | Supported IR-to-TypeScript transformations compile with the pinned compiler and pass behaviour tests; unsupported cases fail explicitly | §6, G24.05 | NOT STARTED: no compiler in the browser (OI-006), no IR |
| R-L06 | Traceability runs from requirement to diagram to code to test in executable end-to-end fixtures | §2, §5, G24.06 | NOT STARTED: an annotation is marked stale when its term disappears and predicates cite annotations, but no diagram, code or test link exists |
| R-L07 | Grading accepts supported equivalent layouts and rejects semantic defects; indeterminate equivalence is reported as indeterminate | §7, G24.07 | NOT STARTED: grading covers five written parts, not diagram structure |
| R-L08 | Each of the seven approved domains has a verified end-to-end example with provenance and explicit assumptions | §8, G24.08 | NOT STARTED |
| R-L09 | English and Spanish lessons, labels, feedback and assessments have semantic parity | §3, §7, G24.09 | NOT STARTED: no visual label or feedback exists in either language |
| R-L10 | The offline build passes visual editing, grading, code generation, persistence and export with the network off and without Workers or WebAssembly | §6, G24.10 | NOT STARTED |
| R-L11 | Diagram JSON export and import keep semantics, stable ids and traceability; malformed input and migration cases are tested | §5, §6, G24.11 | PARTIAL: the document schema is versioned and strict, an unknown version and an extra field are rejected, a JSON round trip keeps the verdict and ids, and malformed input is tested. No export or import UI exists, and no migration is needed yet |
| R-L12 | Mathematical and TypeScript claims cite inspectable authorities; a test is never presented as a proof | §4, G24.12 | PARTIAL: the TypeScript records support the module 03 and module 10 claims, and the arXiv record supports the M10 product definition; no visual lesson or law fixture exists |
| R-L13 | Existing curriculum, mastery gating, version management and release regression tests pass without weakening an earlier gate | §10, G24.13 | PARTIAL: the four checks pass at `d1f8a11`, and CI run 49014925427 passed them with the 29-test Chromium suite; the diagram and editor suites exist, but no visual editor or browser diagram test exists |
| R-L14 | An independent audit verifies the work against AMD-004 with commit, commands, exit codes, results and limits | §10, G24.14 | NOT STARTED |

## M. Syntax highlighting (AMD-005, gate G25)

Source: `docs/amendments/AMD-005.md`. D01 to D04 of revision 1.0 fixed the engine, the JSONC
approach, the exercise editor and the lesson schema; see ADR 0011 and ADR 0012.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-M01 | TypeScript, JavaScript, Bash, PowerShell, JSON and JSONC use their own grammar | §2.1, §2.3, G25.01 | MET: each block's `language` and `kind` pick a bundled grammar, and token-class tests cover all six |
| R-M02 | Every other language taught in the curriculum has an applicable grammar | §2.1, G25.02 | MET: `BLOCK_LANGUAGES` is the inventory, and `text` is the explicit plain-text decision |
| R-M03 | Every code surface and exercise editor highlights, including lessons, solutions, generated code and documents in the app | §2.2, G25.03 | PARTIAL: the worked example, the practice answers, the error page, the module 01 exercise editor and the workbench predicate preview highlight; diagram and model code-generation previews do not exist yet |
| R-M04 | Dark and light themes stay readable, and the code text does not change when the theme changes | §2.5, G25.04 | MET: 13 token colours per theme, and a test toggles the theme and compares the exact text |
| R-M05 | English and Spanish behave the same; keywords and commands are never translated | §2.7, G25.05 | NOT STARTED: no highlight label or surface exists |
| R-M06 | Copy and export keep the original executable text, whitespace and line breaks | §2.6, G25.06 | PARTIAL: the copy button reads the stored command, so the bytes are exact; no export test covers code |
| R-M07 | Offline browser tests pass with network, Web Workers and WebAssembly disabled | §2.8, G25.07 | NOT STARTED |
| R-M08 | Existing curriculum, editor, grading and diagram-workbench regression tests pass | §4, G25.08 | PARTIAL: the editor has four jsdom tests and the draft store has three; `tests/e2e/workbench.spec.ts` has three Chromium tests for a populated predicate card at 1440, 390 and 320 px widths (long identifiers at all three widths; touch taps, 44 px controls and alert wrapping at 390 and 320 px); grading has no dedicated browser test |

## N. Engineering motivation and instructional continuity (AMD-006, gate G26)

Source: `docs/amendments/AMD-006.md`. The eight stages are S01 desire, S02 requirements, S03
visual model, S04 formal model, S05 contracts, S06 implementation, S07 verification and S08 save
and recovery. A complete applied exercise needs all eight. Mechanics exercises may cover one stage.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-N01 | Every complete applied exercise follows S01–S08 and stores a traceable output for each stage | §2, G26.02 | NOT STARTED: no applied exercise exists |
| R-N02 | A defect found in a later stage returns to the affected requirement, and the change reaches every dependent stage without a silent edit | §2, G26.10 | NOT STARTED |
| R-N03 | Every major construction is taught with the nine-step sequence: need, initial solution, new requirement, alternatives, derivation, diagram, laws, TypeScript, tests | §3, G26.03 | PARTIAL: construction lessons now have authored draft content, but the full nine-step sequence, diagrams and assessments are not complete |
| R-N04 | Functor lessons separate type constructors, functors and endofunctors, and verify identity and composition | §3, G26.05 | PARTIAL: M23.L1 and M23.L2 are authored drafts with law tests; no reviewed assessment exists |
| R-N05 | One pension case study grows with the course, with runnable milestones and explicit requirement changes | §4, G26.04 | NOT STARTED |
| R-N06 | Missing, confirmed inconsistent and unresolved suspect information stay distinct, and evidence survives lifting | §4.4, G26.06 | NOT STARTED |
| R-N07 | Intrinsic, relational, external, population and statistical validation have fixtures with the specified outcomes | §4.4, G26.07 | NOT STARTED |
| R-N08 | Applicative validation accumulates independent errors; monadic composition propagates dependent failures; tests distinguish them | §4.5, G26.08 | PARTIAL: M25 and M26 lessons and labs distinguish independent validation from dependent composition; no reviewed assessment exists |
| R-N09 | A partial population total names the excluded records and the coverage, and never substitutes zero | §4.4, G26.09 | NOT STARTED |
| R-N10 | One workbench runs from requirement to diagram to contracts to code, with compile diagnostics, output and test results in the editor | §5, G26.11 | PARTIAL: the workbench stores the requirement, annotations and typed predicates; there is no diagram stage, project file, compiler or run (OI-006, OI-008, OI-009) |
| R-N11 | A project survives save, session close, reopen and re-execution | §5, G26.12 | NOT STARTED: progress and exercise drafts persist; no project store |
| R-N12 | Source files and multi-file projects export and import with configuration, fixtures, tests and run instructions; a Node project compiles and runs in Node | §5, G26.13 | PARTIAL: the progress file carries drafts; no source file or project export |
| R-N13 | Offline use works without mandatory Workers or WebAssembly, and a storage failure is visible with an export recovery path | §5, G26.14 | PARTIAL: the single-file build runs offline and progress storage reports failure; no project or execution workflow |
| R-N14 | Prerequisite order, bilingual parity, source provenance, syntax highlighting and progress migrations stay valid | §7, G26.15 | PARTIAL: the module graph test, both dictionaries, provenance checks, highlighting and the v1→v2 progress migration exist; no instruction-level concept order yet |
| R-N15 | Completion rejects an incomplete artifact, failed tests, an unsaved project and missing execution evidence | §6, G26.16 | PARTIAL: grading rejects missing written evidence; no artifact or execution check exists |
| R-N16 | Execution is isolated from the course, progress and project storage, with documented and tested limits | §5, G26.17 | NOT STARTED: no execution |
| R-N17 | All existing mandatory gates and regression tests pass without weakened criteria | §8, G26.18 | PARTIAL: the four checks pass; many existing gates are NOT VERIFIED |
| R-N18 | The curriculum map, prerequisite graph, exercise bank, source manifest, bilingual content and assessment model are updated, with ids and progress preserved and no runtime exercise generation | §7 | NOT STARTED: this revision has no new instruction |

## O. Foundational completeness and conceptual traceability (AMD-007, gate G27)

Source: `docs/amendments/AMD-007.md`. The IC01–IC16 contract is the instructional checklist for
every major concept. The concept registry is the machine-readable record that the prerequisite
checks read.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-O01 | A machine-readable concept registry holds the required fields for every concept | §8, G27.01 | PARTIAL: registry version 2 covers every curriculum module, with reviewed and planned concepts; the manual review is pending |
| R-O02 | Every prerequisite id exists, the mandatory graph is acyclic, and every concept follows its prerequisites | §8, G27.02 | PARTIAL: the module graph and the concept graph validator pass their tests; planned concepts have no lesson rank until they are authored |
| R-O03 | Set theory and logic precede the categorical constructions that use them | §3.1, §2, G27.03 | PARTIAL: M09.L1 teaches propositions, truth tables and De Morgan; M09.L2 teaches predicates, quantifiers and guards |
| R-O04 | TypeScript syntax and semantics are taught before an exercise uses them | §3.2, G27.04 | NOT STARTED |
| R-O05 | 0, 1, null, undefined, void and never have distinct explanations and examples | §3.4, G27.05 | MET: M11.L2 explains `never`; M12.L1 explains `0`, `1` and `undefined` as the empty and unit types; M12.L2 explains `null`, `undefined`, `void` and `never`, and practice P3 classifies all six |
| R-O06 | Products, coproducts, cardinality and type isomorphisms are explained with finite examples | §3.3, G27.06 | MET: M10.L1 and M10.L2 explain products and optional and readonly records; M11.L1 explains literal tags; M11.L2 explains coproducts and the finite rule `|A + B| = |A| + |B|`; M12.L1 explains `|0| = 0`, `|1| = 1`, `A × 1 ≅ A` and `A + 0 ≅ A`; M14.L1 explains Cartesian closed categories and the evaluation universal property; M14.L2 states the type-algebra isomorphisms with finite counts and both round trips |
| R-O07 | An ordinary union and a disjoint union are distinguished | §3.3, G27.07 | MET: M11.L2 section 2 distinguishes an ordinary union from a tagged disjoint union, and practice P2 checks the distinction |
| R-O08 | The ten-step derivation turns a requirement into an algebraic data type, with valid and invalid values | §4, G27.08 | MET: M11.L2 applies the ten steps to a fictional payment requirement, with valid and invalid values, compiler checks and consuming functions |
| R-O09 | The three Option representations and their limits are explained and tested | §4.1, G27.09 | NOT STARTED |
| R-O10 | Nested optional states and a present null stay distinct | §4.1, G27.10 | NOT STARTED |
| R-O11 | Object mapping, morphism mapping, value construction and lifting are kept apart | §5.3, G27.11 | NOT STARTED |
| R-O12 | Functor identity and composition are explained and verified with executable tests | §5.3, §5.4, G27.12 | NOT STARTED |
| R-O13 | A universal property is distinguished from its TypeScript representation | §5.2, G27.13 | MET: M10.L1 states the product universal property; M11.L2 states the coproduct universal property; M12.L1 states the initial-object and terminal-object universal properties and separates them from `never` and `Unit = undefined`; M14.L1 states the evaluation universal property, and M14.L2 separates the type-algebra representations from their round-trip equations |
| R-O14 | TypeScript limits and the assumptions they require are stated | §6, G27.14 | MET: M10.L2, M11.L2, M12.L1 and M12.L2 state compile-time limits, structural typing, runtime validation, finite test evidence, `strictNullChecks`, no `any` and total functions; M12.L2 adds `null`, `void` and runtime events |
| R-O15 | Every major concept carries the IC01–IC16 elements | §7, G27.15 | PARTIAL: schema 5 requires the sixteen elements with evidence or a planned state; every draft lesson records the contract |
| R-O16 | No required exercise uses an unexplained concept or syntax | §2, G27.16 | PARTIAL: module-level prerequisite checks pass; no instruction-level check |
| R-O17 | Assessments test conceptual understanding and implementation competence | §10, G27.17 | PARTIAL: the written assessment runs; no concept or implementation assessment |
| R-O18 | English and Spanish instructional coverage is equivalent | §9, G27.18 | PARTIAL: the shell, labels and UI are bilingual; instructional coverage does not exist yet |
| R-O19 | A curriculum-wide manual foundational audit finds no unresolved defect | §9, G27.19 | NOT STARTED |
| R-O20 | An expansion preserves advanced material, existing progress and the seven domains | §9, G27.20 | NOT STARTED: no expansion has been made |
| R-O21 | All gates G01–G26 and the regression tests pass without weakened criteria | §11, G27.21 | PARTIAL: the four checks pass; G01–G26 are not all passing |

## P. Dimensional analysis and semantic type modeling (AMD-008, gate G28)

Source: `docs/amendments/AMD-008.md`. Dimensional analysis is the intuitive bridge, not a proof of
type theory. The formal distinctions come after the analogy.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-P01 | Informal dimensional reasoning appears early, before the formal constructions that depend on it, with no unexplained syntax | §2, G28.01 | NOT STARTED |
| R-P02 | Magnitude, unit, physical dimension and semantic role are explained as distinct ideas | §3, G28.02 | NOT STARTED |
| R-P03 | Dimensional operations, unit conversions and their limits are mathematically correct | §3, G28.03 | NOT STARTED |
| R-P04 | Lessons state the limits of the analogy between dimensions and types | §1, §4, G28.04 | NOT STARTED |
| R-P05 | Product input types, numerical multiplication, function contracts and composition are kept apart | §4, G28.05 | NOT STARTED |
| R-P06 | Numeric aliases, tagged records and advanced representations appear in prerequisite order, and their real guarantees are tested | §5, G28.06 | NOT STARTED |
| R-P07 | Incompatible dimensions and incompatible semantic roles have positive and negative fixtures | §8, G28.07 | NOT STARTED |
| R-P08 | Unit conversions, affine conversions where taught and round-trip equality assumptions are verified | §3, §4, G28.08 | NOT STARTED |
| R-P09 | The pension example states its payment-frequency convention and its liability is checked against an independent cash flow | §6, G28.09 | NOT STARTED |
| R-P10 | Same-unit quantities with different business meanings stay distinct, and a missing quantity is never a zero | §5.4, §6, G28.10 | NOT STARTED |
| R-P11 | Every approved domain has a complete, traceable compatibility exercise | §7, G28.11 | NOT STARTED |
| R-P12 | Runtime validation rejects invalid external input and shows the limits of static typing | §8, G28.12 | NOT STARTED: no compiler or run in the page (OI-006, OI-035) |
| R-P13 | A dimensionally consistent, well-typed but incorrect formula is caught by independent verification | §8, G28.13 | NOT STARTED |
| R-P14 | Dimension algebra is not confused with type algebra, products, or the empty and unit types | §4, G28.14 | NOT STARTED |
| R-P15 | Concept registry, prerequisite graph, source provenance and bilingual assessments are updated for the dimensional concepts | §9, G28.15 | PARTIAL: the module graph, both dictionaries and the provenance checks exist; no dimensional concept or assessment |
| R-P16 | Applied projects compile, execute, pass tests, persist, export/import and reopen | §8, G28.16 | NOT STARTED: the progress file persists; no project or execution |
| R-P17 | All gates G01–G27 and the regression tests pass without weakened criteria | §9, G28.17 | PARTIAL: the four checks pass; G01–G27 are not all passing |

## Q. Deliberate practice and exercise density (AMD-009, gate G29)

Source: `docs/amendments/AMD-009.md`. The bank is authored and verified. It is not generated at
runtime, and it does not force the learner to finish every item.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-Q01 | At least 1,025 distinct verified exercises exist: 580 TypeScript mechanics and 445 mathematical, categorical and applied | §2, G29.01 | NOT STARTED: the bank holds 12 verified items and the lessons carry a small practice set |
| R-Q02 | Every TS01–TS20 and MA01–MA07 minimum is met without double counting | §2, G29.02 | PARTIAL: the bank report checks all 27 minima; MA02 has 12 of 80 and the other groups have 0 |
| R-Q03 | Every required concept has practice and assessment, and major constructions cover the applicable levels | §3, §4, G29.03 | PARTIAL: reviewed concepts have assessed items; planned concepts do not |
| R-Q04 | Primary group, classification, prerequisite and difficulty metadata are complete and valid | §3, §7, G29.04 | PARTIAL: `exerciseBank.ts` holds the schema, validator and counting report; twelve M13 and M14 items validate with group, level, domain and concept metadata, and the other groups have no item |
| R-Q05 | Each bank has at least 5% per level, 40% at L3–L6, and the mathematical bank has 25% at L5–L6 | §4, G29.05 | NOT STARTED |
| R-Q06 | Translations, parameter-only variants, trivial fragments and duplicates do not inflate counts | §3, G29.06 | PARTIAL: duplicate ids and normalised duplicate prompts are rejected; code and near-duplicate review is manual |
| R-Q07 | TypeScript mechanics come from official sources and pass pinned-compiler checks | §2.1, G29.07 | NOT STARTED |
| R-Q08 | Imperative, functional and advanced language features have real practice, and compile-time questions differ from runtime questions | §2.1, §5, G29.08 | NOT STARTED |
| R-Q09 | Each of the seven domains has at least 10 MA06 and 5 MA07 exercises | §3, G29.09 | NOT STARTED |
| R-Q10 | Every counted MA06 and MA07 task follows S01–S08 and ships executable, recoverable reference artifacts | §2.2, G29.10 | NOT STARTED |
| R-Q11 | Foundational exercises assess type algebra, 0 and 1, Option, discriminants, payloads and lifting | §6.2, G29.11 | NOT STARTED |
| R-Q12 | Dimensional exercises assess expressions and equations, with counterexamples and stated conventions | §6.3, G29.12 | NOT STARTED |
| R-Q13 | Value equality, type isomorphism, assignability, morphism equality and diagram commutativity are distinguished and assessed | §6.4, G29.13 | NOT STARTED |
| R-Q14 | Reference solutions, expected compiler failures, runtime outcomes and numeric fixtures pass their checks | §7, G29.14 | NOT STARTED |
| R-Q15 | Grading accepts supported alternatives and reports an indeterminate result honestly | §7, G29.15 | PARTIAL: the exercise check accepts listed alternatives; the M13 and M14 assessments use a self-check rubric and exact answers with accepted forms, score a part 20 only when both exact answers are correct, and give a critical error for a blank or wrong answer; prose is not graded and there is no indeterminate result |
| R-Q16 | Extra practice, hints, independent attempts and cumulative review work under the existing mastery rules | §4, §8, G29.16 | PARTIAL: attempt history and a three-attempt limit exist, and the twelve M13 and M14 bank items carry hints; no practice filter, hint sequence or review schedule |
| R-Q17 | Prerequisite gates stop an exercise from using an unintroduced concept or syntax | §4, G29.17 | PARTIAL: module-level prerequisite tests only |
| R-Q18 | English and Spanish prompts, feedback, solutions and grading have semantic parity | §3, §7, G29.18 | PARTIAL: both dictionaries, both shell lessons and the twelve M13 and M14 bank items carry English and Spanish prompts and solutions; no bilingual grading reasons, and no other module has bank items |
| R-Q19 | Persistence, export/import, migration, offline use and the restricted environments pass | §8, G29.19 | PARTIAL: progress export/import and the offline build pass; execution is blocked (OI-006, OI-035) |
| R-Q20 | A manual instructional audit and duplicate adjudication leave no known material defect | §9, G29.20 | NOT STARTED |
| R-Q21 | All gates G01–G28 and the regression tests pass without weakened criteria | §10, G29.21 | PARTIAL: the four checks pass; G01–G28 are not all passing |

## R. Educational design, interactive mathematics and animation (AMD-010, gate G30)

Source: `docs/amendments/AMD-010.md`. Motion is a tool for a stated fact, not decoration. The
cheapest adequate representation wins: static SVG first, then interactive SVG, then a short clip.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-R01 | Design tokens and reusable lesson and workbench components exist without breaking the current workflow | §2, G30.01 | PARTIAL: both themes, the lesson shell, the workbench and one typed visual component exist; no reference panel or state-token set |
| R-R02 | Both themes and languages pass layout, contrast, focus and keyboard review at the supported widths | §2, G30.02 | PARTIAL: both themes and both dictionaries exist; no measured contrast, focus or keyboard review |
| R-R03 | Diagrams, equations and code share semantic ids and show invalid states as invalid | §2, G30.03 | PARTIAL: the diagram IR gives objects and arrows stable ids; the composition visual reads one model; no general renderer or invalid-state view |
| R-R04 | Interactive animation consumes verified semantic states, and motion never changes the mathematics | §3, §4, G30.04 | PARTIAL: the composition visual reads a pure, tested model; no other animation exists |
| R-R05 | Playback, step, reset, speed and reduced-motion controls work, with a textual trace | §4, G30.05 | PARTIAL: the composition visual has step, play, pause, reset and reduced motion; no speed control |
| R-R06 | String-diagram motion keeps the declared monoidal rules and passes negative fixtures | §2, G30.06 | NOT STARTED: the IR has negative fixtures; no animation |
| R-R07 | At least 12 reviewed microvideos match the inventory and link to a lesson and an active practice task | §5.1, G30.07 | NOT STARTED |
| R-R08 | Each clip has correct mathematics, prerequisite order, readable frames and a stated purpose | §3, §5, G30.08 | NOT STARTED |
| R-R09 | Each clip has equivalent static steps and a bilingual explanation | §5, G30.09 | NOT STARTED |
| R-R10 | The media manifest validates ids, paths, hashes, sizes, languages, license and render metadata | §6, G30.10 | NOT STARTED |
| R-R11 | A clean local render and the media validation command both run | §6, G30.11 | NOT STARTED: no toolchain or media folder |
| R-R12 | The hosted build plays real clips on demand, with local assets and no third-party runtime | §7, G30.12 | NOT STARTED |
| R-R13 | The offline single file keeps equivalent instruction without network, Workers or WASM | §7, G30.13 | NOT STARTED: the single-file build exists; no media or static steps |
| R-R14 | Asset-size and performance budgets are measured, and material regressions are repaired | §7, G30.14 | NOT STARTED |
| R-R15 | The three local skills are written and used, with recorded review evidence | §8, G30.15 | NOT STARTED |
| R-R16 | No Remotion, paid dependency, paid service or unapproved spend; licenses are reviewed | §1, §4, §5, G30.16 | PARTIAL: no Remotion and no paid dependency or service exists; no license inventory yet |
| R-R17 | Visual regression and manual pedagogical review leave no unresolved mandatory defect | §6, G30.17 | NOT STARTED |
| R-R18 | All gates G01–G29 and the regression tests pass without weakened criteria | §9, G30.18 | PARTIAL: the four checks pass; G01–G29 are not all passing |
| R-R19 | An interactive workspace is not restricted to 1,200 px, while prose keeps 60–75 characters | RL01, RL02 | PASS: the dev-only harness renders the real CompositionLab with M08.L1 data and measures 1,712 px at 1920 and 2560 px (main cap 1,792 px); at 1920 px the longest visible paragraph is at most 75.5ch on 10 routes and lesson columns are 59.5–75.5ch on M01, M13 and preview M13.L2 |
| R-R20 | Every supported viewport and both orientations have a functional layout | RL03, RL04 | PARTIAL: 15 sizes x 18 routes in English and Spanish, light and dark pass the overflow and navigation checks in Chromium on 2026-12-19, with drawer, panel, touch, resize, state and reduced-motion tests; Firefox 64/64 (34.8m, 2026-12-20), Chromium 64/64 (49.4m on 2026-12-20; 39.2m on 2026-12-21 after timeout-only test edits) and WebKit 64/64 (50.6m, 2026-12-21, alongside Chromium with a separate output directory) pass the same 64-test suite. The orientation test keeps the M14.L2 preview visible. No virtual keyboard or safe-area check |
| R-R21 | No unintended page-level or local horizontal overflow occurs | RL05 | PASS: 15 sizes x 18 routes in English and Spanish, light and dark keep page overflow at or below 1 px; Excel code and wrapped editor lines stay inside their boxes at 390 and 320 px; no physical device |
| R-R22 | Navigation does not obscure essential content | RL06 | PASS: header at most 64 px with main below it at 7 sizes; mobile drawer opens below the header, stays inside the viewport, scrolls to all 7 links, closes on Escape with focus return and closes after navigation; anchored M01.L2 target starts below the header at 568 x 320 |
| R-R23 | Workspace panels can expand, collapse, resize, focus and restore defaults | RL07 | PASS: browser harness tests cover pointer drag, keyboard Home/End/Arrow resize, 288 px minimum, saved split, expand/collapse across reload, focus dialog with Tab containment and Escape focus return, stacking below 900 px and restore default; four jsdom tests cover the same control logic |
| R-R24 | Layout preferences persist locally, with a keyboard alternative to resizing | RL07 | PASS: split and expanded choice persist in `ct.layout.v1` across reload and clear on restore; Home, End and arrow keys resize; touch resizer has a 44 px hit area at 1024 px |
| R-R25 | Diagram semantics and animation state survive a layout change | RL08, RL10 | PASS: the SVG keeps `viewBox="0 0 640 205"` and node values across 1440/390/1024 px resizes and scales with its figure; Play continues across a 1440 -> 390 -> 1440 px resize to step 3 and disables at the end |
| R-R26 | Code, learner work and the selected view survive a viewport or orientation change | RL09 | PASS: composition input/trace/nodes, editor draft, workbench title/requirement and assessment evidence/self-check/exact answer keep values across 1440, 820, 390, 320 and 1440 px; the editor wraps a 200-character line at 320 px without overflow; drafts and assessment values reload; the M14.L2 preview stays visible after orientation change |
| R-R27 | Touch and keyboard interactions remain functional at every mode | RL11 | PARTIAL: composition touch tests at 390/320 px in English and Spanish tap Next, Reset, Expand/Collapse, Focus/Exit and Restore with 44 px targets; resizer hit area reaches 15 px each side at 1024 px and takes focus; keyboard focus trap, Escape and resize keys pass; workbench touch tests cover the predicate stage. No physical touch device or screen-reader pass |
| R-R28 | English and Spanish layouts remain usable without clipping | RL12 | PASS: 15 sizes x 18 routes in English and Spanish, light and dark pass the overflow check; `tests/e2e/text-fit.spec.ts` checks visible text and controls at 320 and 390 px in both languages on twelve routes; workbench long identifiers pass at 1440, 390 and 320 px (English); Firefox (2026-12-20) and WebKit (2026-12-21) pass the same 64-test suite and text-fit checks (64/64 each) |
| R-R29 | Dark and light themes keep measured accessible contrast | RL13 | PARTIAL: `tests/e2e/a11y.spec.ts` measures WCAG AA text contrast in both themes and languages and checks landmarks, names, headings, ids, skip links and 24 px mobile targets; hover, active, focus-ring and non-text contrast and the physical screen-reader pass remain open (OI-010) |
| R-R30 | Reduced-motion alternatives keep working at every layout mode | RL14 | PASS: harness shows "Motion is off", Play disabled, transition durations at most 0.01 s and step state kept across a resize to 390 px; 17 routes keep overflow at most 1 px and have no transition or animation over 0.01 s; drawer opens and closes on Escape |
| R-R31 | Hosted and offline builds keep equivalent layout functionality | RL15 | PARTIAL: `tests/offline/offline-layout.spec.ts` compares 14 routes in six viewport/language/theme cases between hosted `dist` and single-file `file:` builds in Chromium (2 passed, 29.4s), Firefox (2 passed, 53.8s) and WebKit (2 passed, 49.6s): heading and normalized main text match, geometry within 2 px, no overflow; offline navigation, dark theme reload and editor draft reload work. Other offline functionality is not compared with hosted |
| R-R32 | The viewport matrix runs in Chromium, Firefox and WebKit where available | RL03 | PASS: Chromium 64/64 (49.4m, 2026-12-20; 39.2m, 2026-12-21 after timeout-only test edits), Firefox 64/64 (34.8m, 2026-12-20) and WebKit 64/64 (50.6m, 2026-12-21, alongside Chromium with a separate output directory); physical devices not reviewed (OI-031) |
| R-R33 | Screenshots and a manual inspection support the automated dimension checks | RL03, RL05 | PARTIAL: six screenshots in `screens/responsive/` and the measurements in `docs/RESPONSIVE-LAYOUT-AUDIT.md` exist from earlier increments; no complete manual review of all 15 sizes x 18 routes in both languages and themes |
| R-R34 | Existing gates and regression tests pass without weakened criteria | RL16 | PASS: Chromium 64/64 (49.4m, 2026-12-20; 39.2m, 2026-12-21 after timeout-only test edits), Firefox 64/64 (34.8m, 2026-12-20) and WebKit 64/64 (50.6m, 2026-12-21, alongside Chromium with a separate output directory); typecheck, 796 unit tests (653 core, 143 web), content validation, build and build:offline pass; details in `docs/RESPONSIVE-LAYOUT-AUDIT.md` |

## S. Functional Excel and TypeScript casting (AMD-011, gate G31)

Source: `docs/amendments/AMD-011.md`. The track is optional and ungraded. It adds no module to the
core total and no item to the AMD-009 bank. Excel, Office Scripts and VBA execution is
blocked until the owner runs the artifacts in a declared target.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-S01 | Excel Casting has its own navigation entry, prerequisite links and separate persistence | §2, G31.01 | PARTIAL: the route and 15-module list exist; no saved extension work |
| R-S02 | No extension activity changes core grade, mastery, unlocking, completion or AMD-009 counts | §2, G31.02 | PARTIAL: the track is a separate list; no end-to-end check |
| R-S03 | All 15 modules and at least 150 distinct ungraded practice items exist with solutions | §5, G31.03 | NOT STARTED: 15 modules, no items |
| R-S04 | The extension is bilingual, sourced and accessible | §5, §9, G31.04 | NOT STARTED: no manifest record for the slice |
| R-S05 | Modern, legacy, Office Scripts and VBA profiles and limits are documented and tested | §3, §7, G31.05 | PARTIAL: four generators and stated limits; no target test |
| R-S06 | The canonical IR is the source of truth, with traceability to generated artifacts | §4, G31.06 | PARTIAL: a typed model feeds the generator; no IR nodes |
| R-S07 | Supported translations are deterministic and pass positive and negative tests | §4, §7, G31.07 | PASS: 14 `excel.test.ts` tests |
| R-S08 | Unsupported input gets a precise diagnostic and no plausible code | §7, G31.08 | PARTIAL: one invalid-model case |
| R-S09 | Modern formulas pass actual Microsoft Excel execution tests | §11, G31.09 | BLOCKED: no Excel runtime |
| R-S10 | Legacy formulas pass actual compatible Excel execution tests | §11, G31.10 | BLOCKED |
| R-S11 | Office Scripts adapters pass supported target tests | §11, G31.11 | BLOCKED |
| R-S12 | VBA artifacts compile and run in an authorized environment | §11, G31.12 | BLOCKED |
| R-S13 | Type, shape, missing-value and evidence contracts survive every supported translation | §6.2, G31.13 | PARTIAL: the adapter rejects a non-number |
| R-S14 | Numerical equivalence, dates and rounding pass independent expected cases | §8, G31.14 | PARTIAL: four numeric cases; no dates or rounding |
| R-S15 | Six applied pension laboratories are complete and recoverable | §10, G31.15 | NOT STARTED |
| R-S16 | Exports carry source, metadata and verified workbook integrity | §9, G31.16 | NOT STARTED |
| R-S17 | Visuals and reduced-motion alternatives meet AMD-004 and AMD-010 | §9, G31.17 | NOT STARTED |
| R-S18 | Offline use, local persistence, security and zero paid dependencies are preserved | §3, §11, G31.18 | PARTIAL: the page is local and stores nothing; offline build not checked |
| R-S19 | All applicable G01–G30 gates and regression tests pass without weakened criteria | §12, G31.19 | PARTIAL: the four checks pass; G01–G30 are not all passing |

## T. Controlled exercise randomization (AMD-012, gate G32)

Source: `docs/amendments/AMD-012.md`. The bank holds 12 of 1,025 verified items, so a real selector
assignment cannot run yet. The M13 and M14 assessments grade their own reviewed sets of six items
each. The pure selector, the deterministic PRNG and the course-run records exist and have tests. No
interface action stores an assignment.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-T01 | Fixed examples stay stable; new-run and new-attempt triggers follow the lifecycle table | §2, G32.01 | PARTIAL: `courseRun.ts` holds the run, chapter-cycle, attempt and assignment records with tests; the app starts a run on first load, resumes it on reload, restarts from Settings and resets a chapter into a new cycle, each after confirmation; `openRunAttempt` draws or restores a stored selector assignment for a reviewed M13/M14 assessment or a fresh practice set, closes it on submit and keeps prior attempts; no run attempt starts on course restart yet |
| R-T02 | Identical versioned inputs produce identical assignments and parameter values | §3, §5, G32.02 | PARTIAL: `random.ts` has a documented PRNG with test vectors, and the selector test shows the same inputs give the same ids; no cross-runtime or versioned selector manifest |
| R-T03 | Refresh, navigation, closure, language, theme and orientation keep active assignments and drafts | §2, G32.03 | PARTIAL: progress, the active run, drafts and selector assignments persist; jsdom and Chromium smoke tests cover reload reuse of the open M13 assessment assignment; closure, language, theme and orientation across an active assignment have no dedicated browser check |
| R-T04 | The selector enforces prerequisites, verified status, objectives, difficulty, domain and environment | §5, G32.04 | PARTIAL: `selector.ts` filters on verified status, permitted concepts, difficulty strata and required codes, with tests; the bank holds twelve verified M13 and M14 items, and `openAssignment` calls `selectAssignment` for M13/M14 assessments (6 items) and practice sets (3 items) using concepts from unlocked authored lessons; the reviewed form still grades its fixed reviewed parts |
| R-T05 | Complete assessment sets satisfy the versioned blueprint and the grading and critical-error rules | §5, §6, G32.05 | PARTIAL: the selector checks the blueprint count, permitted difficulty levels, objective coverage and no repeat; it has no per-stratum minimum; M13 and M14 assessments grade six bank items each as fixed reviewed sets, not the drawn selector items; assignment snapshots and practice blueprint ids are validated on import |
| R-T06 | Authored bank minima and provenance stay valid; generated instances do not inflate counts | §4, G32.06 | PARTIAL: `npm run check:bank` passes in CI and the report counts authored items only; the bank holds 12 of 1,025 items |
| R-T07 | Template constraints, boundary cases, reference solutions and an independent oracle pass | §4, G32.07 | NOT STARTED: no template, parameter domain, oracle or boundary fixture exists |
| R-T08 | Selection avoids within-attempt duplication and prefers novelty across retries and runs | §5, G32.08 | PARTIAL: the selector test proves one assignment never repeats an id and the novelty order (unseen, unattempted variant of an attempted family, least recently seen) with a fixture bank; no run stores the seen or attempted lists yet |
| R-T09 | Exhausted, invalid or insufficient banks give bounded, explicit recovery or blocking behavior | §5, G32.09 | PARTIAL: the selector returns explicit `insufficient-bank`, `blueprint-unmet` and related failures with tests; `AssessmentPage` shows translated failure banners for every assignment error code; recovery is a retry or another practice draw |
| R-T10 | Retry creates a distinct attempt and keeps prior results; an interrupted attempt resumes unchanged | §2, §8, G32.10 | PARTIAL: attempt records carry their own id and number; `openRunAttempt` reuses an open stored assessment attempt across reload and closes it on submit; practice draws create fresh `P01`/`P02` attempts while prior attempts stay; jsdom and Chromium smoke tests cover reload reuse and practice attempts; the assessment form draft itself is not restored on reload |
| R-T11 | Chapter reset archives history, re-evaluates dependent mastery and preserves all software artifacts | §8, G32.11 | PARTIAL: `resetChapterProgress` closes the open cycle, starts the next and archives and clears the chapter and its transitive dependents from `chapterResetScope`; archived mastery is kept and derived status is re-evaluated; the chapter confirmation shows a compact dependent count with a collapsible exact scope list; the dashboard run history shows archived chapter-reset entries with local timestamps, a time-zone label, a linked chapter id, module passes, completed lessons, attempt scores and capstone evidence; archives keep the newest two entries, archived passes require reviewed assessments, drafts stay separate, and a Chromium test covers cancel, Escape, focus, result message and archived history after reload |
| R-T12 | Course restart creates a new run, archives the previous run and preserves projects, history and preferences | §2, §8, G32.12 | PARTIAL: Settings restart archives the active run and current module and capstone progress, starts a new run id and seed and keeps run history, cycles, language and theme; the dashboard run history lists runs with local dates, a time-zone label and run anchors, shows archived course-restart entries with a linked run id, local timestamps, module passes, completed lessons, attempt scores, capstone evidence and attempts, and explains an empty earlier restart that had no module or capstone results; archives keep the newest two entries; a Chromium test covers cancel, Escape, focus, result message and archived history after reload; drafts stay separate; per-run grouping of outcomes and artifact links are not shown |
| R-T13 | Reset cancellation, duplicate events, concurrent-tab conflicts and interrupted persistence behave safely | §8, G32.13 | PARTIAL: both confirmations have Cancel, handler refs ignore a repeated confirm click in the same tick, and jsdom and Chromium tests cover cancel, Escape, focus return to the trigger or result notice, confirm and a same-tick duplicate confirm click; no concurrent-tab conflict or interrupted-write test exists |
| R-T14 | Additional practice targets eligible weak concepts without changing grades or bypassing mastery | §7, G32.14 | PARTIAL: `openAssignment` draws a non-graded practice set from a `-practice` blueprint; weak concepts come from assessment parts scoring below 20 and fall back to all blueprint objectives; practice attempts do not create module attempts or passes (ProgressContext and Chromium smoke tests); no dedicated assertion checks weak-concept ordering |
| R-T15 | English and Spanish use equivalent assignments, rubrics, feedback and stable IDs | §6, G32.15 | PARTIAL: bank items carry both languages by schema; assignment notes, failure banners, practice labels and recovery actions have English and Spanish dictionary keys and tests; no cross-language assignment equivalence comparison exists |
| R-T16 | Export, import and migrations preserve assignments and history; incompatible versions fail visibly | §8, G32.16 | PARTIAL: progress schema 6 adds explicit chapter and run ids to archives; schemas 4 and 5 added runs, chapter cycles, run attempts with assignment snapshots, capstones, archives and migrations with tests; export/import preserve runs, run attempts and archives, and import validation accepts practice `-practice` snapshots while rejecting an assessment snapshot used as practice; the app writes and shows archives on reset and restart; reviewed M13 and M14 assignments are stored, and C01, C02, C03, C04, C05 and C06 are reviewed required checks-only pilots and optional D01, D02, D03, D04, D05 and D06 are reviewed pilots (ADR 0021, ADR 0022, ADR 0023, ADR 0024, ADR 0025, ADR 0026) whose attempts and passes can be exported |
| R-T17 | Manual review establishes reasonable content and difficulty equivalence across graded variants | §6, G32.17 | NOT VERIFIED: no graded variant exists to review |
| R-T18 | Hosted and offline builds support the same lifecycle without mandatory network, Workers, WASM or an LLM | §5, §9, G32.18 | PARTIAL: both builds share the app and create, resume, restart runs and open selector assignments with no network; no offline-build assignment lifecycle check exists |
| R-T19 | AMD-011 stays optional and ungraded; randomization does not affect its separation from core mastery | §4, G32.19 | PARTIAL: `EXCEL_MODULES` stays outside `COURSE_MODULES` and `CAPSTONES`, and no selector input includes Excel; no end-to-end assertion |
| R-T20 | End-to-end tests complete a path, retry, resume, reset and restart with reproducible evidence | §11, G32.20 | PARTIAL: fresh M13/M14 browser paths cover lessons, reviewed attempts, retries, pending passes and unlocks; forged storage and import tests reject passes and reference answers stay locked; dashboard tests cover next-step links, empty-module skips and the clear state; Settings restart and chapter reset Chromium tests cover cancel, Escape, focus, result messages, stored archive fields and archived history after reload; a Chromium smoke test covers the stored M13 selector assignment, reload restore and two non-graded practice sets; run start/resume, reset and restart have jsdom tests; full curriculum coverage and drawn assignments inside the reviewed form have no end-to-end path |
| R-T21 | All existing mandatory gates and regression tests pass without weakened criteria | §10, G32.21 | PARTIAL: the four checks pass; G01–G31 are not all passing |

## U. Certificate of completion (AMD-013, gate G33)

Source: `docs/amendments/AMD-013.md`, revision 1.1. The completion predicate is the only part in
the tree. The artwork file, the certificate record, the dialog, the passing policy, the eligibility
checklist, the print view, the direct PDF and PNG exports and the Vercel endpoint are not. No email
is sent, and the owner has not yet authorized a recipient or a key.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-U01 | The authoritative completion predicate stops normal UI issuance before all mandatory work passes | §2, G33.01 | PARTIAL: `completion.ts` holds one pure predicate over every curriculum module, the six required capstones and unresolved critical errors, with tests; a critical error clears only on a later pass for the same module, and no issuance interface exists |
| R-U02 | First completion opens the three-field name dialog; dismissal and resume work | §2, §3, G33.02 | NOT STARTED: no dialog, pending claim or resume action |
| R-U03 | Name validation accepts accented and compound names and rejects unsafe input | §3, G33.03 | NOT STARTED: no name entry or validator |
| R-U04 | Optional Excel work has no effect on eligibility | §2, G33.04 | PARTIAL: the predicate reads `COURSE_MODULES` and the six required `CAPSTONES` only; `excel.test.ts` keeps the track separate; no completion test carries Excel work |
| R-U05 | Approved tessellated artwork is used, with no signature blank, no placeholder leak and correct ornament | §4, G33.05 | NOT STARTED: the artwork file is not in the repository; the design exists only in the owner's message |
| R-U06 | English and Spanish print views have equivalent semantics and accessible text | §4, G33.06 | NOT STARTED: no print view exists |
| R-U07 | Letter landscape print-to-PDF gives one legible page; A4 fit and long names are tested | §4, G33.07 | NOT STARTED: no print view and no PDF sample |
| R-U08 | Secure UUID generation and a canonical ID format are tested | §5, G33.08 | NOT STARTED: no certificate id generator |
| R-U09 | Reprint, reload, import, language change and retry keep the original ID, date and version | §5, G33.09 | NOT STARTED: no certificate record |
| R-U10 | New completed runs get new IDs; earlier certificates and projects survive resets | §5, G33.10 | NOT STARTED: run records, an archived list and archived progress exist, and chapter reset and course restart actions exist; no certificate exists yet |
| R-U11 | Persistence, export, import, migration and storage failure recovery pass | §5, G33.11 | NOT STARTED: no certificate is stored, exported or migrated |
| R-U12 | Notification needs explicit consent and sends only date, version and certificate ID | §3, §6, G33.12 | NOT STARTED: no consent control and no request |
| R-U13 | Vercel is the only endpoint host; server secrets and the recipient are not exposed to clients | §6, §7, G33.13 | NOT STARTED: `vercel.json` deploys the static app and no endpoint exists; the tree holds no secret |
| R-U14 | The endpoint rejects invalid methods, payloads, extra fields, injection and recipient overrides | §8, G33.14 | NOT STARTED: no endpoint exists to test |
| R-U15 | Rate limits, provider quota behavior and duplicate mitigation are tested; limits are documented | §8, G33.15 | NOT STARTED: no endpoint, idempotency state or quota record |
| R-U16 | An authorized test email reaches the owner with the exact permitted fields; acceptance and delivery are told apart | §7, G33.16 | BLOCKED: no endpoint, recipient, key or owner authorization; a mock test would not prove delivery |
| R-U17 | Offline certificate generation makes no network request, and notification failure blocks neither printing nor mastery | §9, G33.17 | NOT STARTED: no certificate exists in either build |
| R-U18 | No paid dependency, upgrade, domain purchase or automatic billing is needed; plan eligibility is documented | §7, §8, G33.18 | PARTIAL: the tree uses no paid dependency and `vercel.json` targets the static app; plan eligibility and provider terms are not documented |
| R-U19 | The certificate and log claim no accreditation, independent authentication or tamper proofing | §4, G33.19 | NOT STARTED: no certificate text or notice exists to review |
| R-U20 | Existing gates G01–G32 and the regression tests stay intact, with no weaker grading or offline behavior | §10, G33.20 | PARTIAL: the four checks pass; G01–G32 are not all passing |
| R-U21 | Passing requirements appear in both languages before assessment, in results and on the eligibility screen, and come from the authoritative grading setup | §2.1, G33.21 | PARTIAL: `policy.ts` reads the grading constants and the curriculum, and `PassingPolicy` shows them in both languages on the assessment page and the dashboard; no certificate eligibility screen exists |
| R-U22 | An eligibility checklist names outstanding mandatory work; a score below 90% fails, 90% passes when the other conditions hold, a critical error blocks the pass, and Excel does not affect eligibility | §2.1, G33.22 | PARTIAL: `eligibility` lists outstanding modules, capstones and critical errors from the completion predicate, with boundary tests and a component test; no item links to its work and no certificate screen exists |
| R-U23 | Direct PDF download gives one Letter landscape personalized page, and print-to-PDF stays as a fallback | §4.1, G33.23 | NOT STARTED: no certificate screen, renderer or PDF encoder |
| R-U24 | Direct PNG download gives a 3300 × 2550 personalized image with readable text, correct artwork and no clipping or placeholder | §4.1, G33.24 | NOT STARTED: no canvas renderer and no artwork file |
| R-U25 | PDF and PNG carry identical metadata, keep the ID across reloads and archived exports, and send no notification; long and accented names work in both languages | §4.1, G33.25 | NOT STARTED: no certificate record, export or name rule |
| R-U26 | Both exports work offline with no network request, report errors and unsupported downloads clearly, and add no paid service or mandatory backend | §4.1, §9, G33.26 | NOT STARTED: the offline build makes no request and has no certificate export |

## V. Pedagogical writing (AMD-014, gate G34)

Source: `docs/amendments/AMD-014.md` and the canonical skill at
`skills/categorical-pedagogy/SKILL.md` (v1.0, registered in `AGENTS.md`). The review evidence is in
`docs/PEDAGOGICAL-EDITORIAL-AUDIT.md` and `docs/editorial-inventory.json`. Draft lessons
exist. Separate agents reviewed every inventory item on 2026-12-12. No human editor reviewed
them.

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-V01 | The canonical skill is installed, versioned and named in the agent instructions | §2, G34.01 | MET: `skills/categorical-pedagogy/` holds `SKILL.md` v1.0 and six references, and `AGENTS.md` names the path and its rules |
| R-V02 | A complete content inventory maps every learner-facing item to review evidence | §4, G34.02 | PARTIAL: `docs/editorial-inventory.json` covers all 87 draft lessons, the glossary, both dictionaries, the Excel slice and the captions; `check:editorial` enforces lesson coverage. The remaining assessments and bank items do not exist yet |
| R-V03 | English is concise, natural and technically precise | §3, G34.03 | PARTIAL: separate-agent reviews passed every existing learner-facing item after the prose defects were fixed; the reviewers are agents, not human editors; the remaining assessments and bank items do not exist yet |
| R-V04 | Spanish is idiomatic, equivalent, with equivalent assessments and feedback | §3, G34.04 | PARTIAL: the UI-es and shared dictionary defects were fixed, and the final sweep passed UI-es; no Spanish reader or certification exists; every existing item is agent-reviewed |
| R-V05 | Major constructions keep engineering motivation, alternatives and demonstrable improvement | §3, G34.05 | PARTIAL: lessons 1.1 and 1.2 have a need opening, and M08.L1 states the pension job and the one-large-function alternative before the definition; lessons 3.1 to 3.3 open with a build need, and lessons 4.1 and 4.2 open with a read-the-report need; reviewed drafts cover M05 to M07, M08.L2 and M17 to M43 |
| R-V06 | Prerequisite order and conceptual continuity stay valid | §3, G34.06 | PARTIAL: the schema, curriculum and content tests pass; concept prerequisites and lesson ranks are checked; a manual curriculum-order audit has not run |
| R-V07 | Definitions, notation, assumptions, equations and code contracts stay correct | §3, G34.07 | PARTIAL: the Identity and Product glossary defects and the M08.L1 type/value ambiguity were fixed, and separate-agent reviews passed every existing item, including M08.L2 |
| R-V08 | Diagrams, captions, code and prose agree; dynamic media keep accessible equivalents | §3, G34.08 | PARTIAL: the caption now matches the step states and passed the final review; the visual has tests and static text alternatives; no microvideo exists |
| R-V09 | Hints and feedback explain errors without revealing answers early | §3, §4, G34.09 | PARTIAL: hints exist and the pass checked them; no check enforces the rule |
| R-V10 | Sources, licences and fictional-domain labels stay accurate and traceable | §3, G34.10 | PARTIAL: every source record has a licence and a hash, the provenance checks pass, and fixtures are labelled fictional; no published domain formula exists to label |
| R-V11 | Changed executable examples and assessment oracles pass applicable verification | §4, G34.11 | PARTIAL: the exact M09.L1 and M09.L2 examples compiled with TypeScript 7.0.2, and the seven M09.L2 tests pass; no automated check executes lesson code (OI-035) |
| R-V12 | Existing IDs, progress and optional-material status are preserved or migrated correctly | §4, G34.12 | PARTIAL: ids and answers are unchanged and progress schema 6 migrates versions 1 to 5 with tests; no certificate or historical eligibility exists |
| R-V13 | Manual editorial review leaves no unresolved material defect, with reviewer type and scope recorded | §4, G34.13 | MET: separate-agent reviews on 2026-12-12 passed every learner-facing item with no material defect, and the reviewer type and scope are recorded; the reviewers are agents, not human editors |
| R-V14 | No runtime AI dependency, paid service or unauthorized architectural change is added | §2, G34.14 | MET: no LLM, provider SDK, key or paid service exists; the skill is seven Markdown files |
| R-V15 | All applicable G01–G33 and regression tests pass without weakened criteria | §5, G34.15 | PARTIAL: the four checks pass; G01–G33 are not all passing |
