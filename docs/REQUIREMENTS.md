# Requirements register

Baseline: **SPEC-v1**, the owner kickoff document `categorical-typescript-master-kickoff.md`
(43,745 characters, 15 sections). The verbatim copy belongs at `docs/spec/` (see OI-001).

Each requirement below has a stable ID, a spec section, a check and a status. Status values:
`MET` (observed in this tree, with evidence), `PARTIAL`, `NOT STARTED`, `BLOCKED`.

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
| R-B03 | Chapter template: ID, prerequisites, concepts, objectives, theory, diagram, math-to-code, worked example, laboratory, exercises, rubric, error review, glossary | §2 | PARTIAL: template documented, applied to module 01 lessons 1.1 and 1.2 |
| R-B04 | Exercise progression recognition to synthesis, 3 retry variants | §2 | NOT STARTED |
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
| R-D01 | Versioned progress record with course revision | §9 | MET: schema v1 with `courseRevision` |
| R-D02 | Reload keeps state | §13 G12 | MET: verified in a browser session |
| R-D03 | Export and import with schema validation, corrupted input rejected | §8, §13 G12 | MET: strict Zod parse, size bound |
| R-D04 | IndexedDB with feature detection, manual JSON fallback | §7, §8 | NOT STARTED: `localStorage` only (OI-002) |
| R-D05 | Language switch preserves identity and attempt history | §9 | MET: single record, language is a field |
| R-D06 | Reset requires confirmation | §8 | MET: two-step confirm |

## E. Assessment and progression

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-E01 | States LOCKED / AVAILABLE / IN_PROGRESS / REVIEW_REQUIRED / PASSED | §9 | MET |
| R-E02 | A chapter unlocks only when every prerequisite is PASSED | §9 | MET: tested |
| R-E03 | Default 90/100 threshold, 20/20/20/20/20 weights, zero critical errors | §9 | NOT STARTED: no grading engine yet |
| R-E04 | Attempt history, hints used, retries kept | §9 | PARTIAL: lesson completion recorded, no attempts yet |
| R-E05 | Missing evidence never counts as a pass | §9 | MET: no automatic pass path exists |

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
| R-G01 | Workbench independent of curriculum gates | §6 | PARTIAL: route exists, describes the pipeline, no editing yet |
| R-G02 | Prose to annotation to specification to model to types to code to tests | §6 | NOT STARTED |
| R-G03 | Traceability and stale-artifact marking | §6 | NOT STARTED |
| R-G04 | Deterministic bilingual prompt generation, manual import with schema check | §6 | NOT STARTED |

## H. Quality gates

| ID | Requirement | Spec | Status |
|---|---|---|---|
| R-H01 | Reproducible install and build from the lockfile | §13 G01 | MET: lockfile committed, pinned versions |
| R-H02 | Pure core, no browser imports in core | §7, §13 G02 | MET: enforced by package boundaries and review |
| R-H03 | Curriculum schema validation and content checks | §7, §13 G03 | PARTIAL: graph and lesson schema are checked by `validate:content`; prose checks are editorial |
| R-H04 | Tests for core rules | §13 G11 | MET: core unit tests pass |
| R-H05 | Audit handoff document | §14 | NOT STARTED |
