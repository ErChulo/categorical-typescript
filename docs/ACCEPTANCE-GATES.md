# Acceptance gates

Status: baseline gates G01 to G20 from SPEC-v1 §13, plus G21, G22, G23, G24, G25, G26 and G27
from the owner amendments. The verbatim SPEC-v1 copy is still missing (OI-001), so G01 to G20 are
not restated here. They stay in force and are tracked in `docs/REQUIREMENTS.md`.

Sources:

- `docs/amendments/AMD-001.md` (revision 1.1) — G21, TypeScript version currency and upgradeability.
- `docs/amendments/AMD-002.md` (revision 1.0) — G22, source-grounded curriculum.
- `docs/amendments/AMD-003.md` (revision 1.0) — G23, exercise classification and provenance.
- `docs/amendments/AMD-004.md` (revision 1.0) — G24, visual-first modeling and diagram-to-code.
- `docs/amendments/AMD-005.md` (revision 1.0) — G25, syntax highlighting.
- `docs/amendments/AMD-006.md` (revision 1.0) — G26, engineering motivation and instructional
  continuity.
- `docs/amendments/AMD-007.md` (revision 1.0) — G27, foundational completeness and conceptual
  traceability.

## Rules for this file

- A gate passes only when every subgate passes. There is no partial pass and no waiver.
- Each subgate has its own status. A `PASS` subgate does not mean its gate passes.
- Status values:
  - `PASS`: an inspectable file or a command with its exit code proves the whole criterion.
  - `PARTIAL`: some evidence exists and part of the criterion is met. The criterion as written is
    not met.
  - `NOT VERIFIED`: no evidence yet, or the check cannot run in this revision.
- An unexecuted check is `NOT VERIFIED`. It is never `PASS`.
- Evidence means a command with its exit code, a test name, or a file that can be inspected. A claim
  without a path or a command is not evidence.
- The status of a subgate is decided by its own criterion, not by the gate it belongs to. A narrow
  criterion can pass while the gate fails. For example, G21.02 asks only for an exact pin, so it is
  `PASS`; R-I02 in the register also asks that `npm ci` rebuild the tree, so it is `PARTIAL`.
- G21, G22, G23, G24, G25, G26 and G27 cannot make up for a failure in any other gate.

## How G22 is read after AMD-003

AMD-003 supersedes the exercise-origin rules of AMD-002. Read them together:

- Official-source derivation is required only for the component that teaches pure TypeScript
  mechanics (EX-001) and for environment mechanics (EX-002), which use their own official
  documentation.
- Category theory and domain exercises may be original (EX-003, EX-004). Label them as original.
  Never invent an official origin for them.
- G22.03 means: every claim about TypeScript behaviour traces to a specific official source. It
  does not mean every exercise came from the TypeScript documentation.
- G22.04 means: an adapted item names its real source, and an original item says it is original.
- The other G22 subgates are unchanged.

## G21 — TypeScript version currency and upgradeability

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G21.01 | Latest stable version verified against authoritative sources | `npm run typescript:check` read the npm registry on 2026-12-11T01:57Z and found 7.0.2; the target is 7.0.2. The official announcement (2026-07-08) was read; 7.1 is only a release candidate | PASS |
| G21.02 | Exact TypeScript version pinned | `typescript: "7.0.2"` with no `^` or `~` in the root, core and web `package.json` files. `node_modules/typescript` reports 7.0.2, and `package-lock.json` pins 7.0.2 in the root, the package entry and `node_modules/typescript` | PASS |
| G21.03 | Reproducible dependency installation | `package-lock.json` is committed. `npm ci` ran on a tree with no `node_modules` on 2026-12-10 and exited 0 | PASS |
| G21.04 | Installed, embedded and curriculum compiler consistency | `npm run verify:version` fails a build when the installed compiler, the manifest, the three exact pins or the ECMAScript target disagree. There is no embedded compiler yet; ADR 0014 keeps the check on the Node side | PARTIAL |
| G21.05 | Version information visible in GUI | Settings shows the version panel; every page carries a footer line with the application, curriculum and target versions | PASS |
| G21.06 | Complete bilingual version information | The five status phrases are in `apps/web/src/i18n/en.ts` and `es.ts`; the panel renders one. Both languages were checked in the browser on 2026-12-10 | PASS |
| G21.07 | Lesson compatibility metadata | Lesson schema v3 requires `version` in every file: exact minimum, feature ids, compiler options, Node and browser runtime, compatibility and deprecations. The build fails when the minimum is newer than the manifest or a feature id is not in the inventory | PASS |
| G21.08 | Versioned TypeScript feature inventory | `docs/typescript-features.json` maps 12 features to introduction version, chapter, prerequisites, examples, tests and both languages. Every entry is planned; the excluded entry states its reason | PARTIAL |
| G21.09 | Functional version detection command | `npm run typescript:check` exited 0 on 2026-12-11 and printed the pinned version, the latest stable, the source and the timestamp, then the installed package version, its browser entry and any WebAssembly file | PASS |
| G21.10 | Documented and tested upgrade procedure | `docs/TYPESCRIPT-VERSIONS.md` documents the steps; the dry run printed the plan; a real 5.9.3 to 7.0.2 upgrade ran every check and wrote `docs/version-reports/typescript-7.0.2.md` | PASS |
| G21.11 | Automated CI version monitoring | `.github/workflows/typescript-monitor.yml` runs every Monday and on demand, puts the pinned and latest stable versions in the run summary, and fails on a newer release or a failed lookup. Run 48644803703 passed on 2026-12-10 from a manual start on `a7abfac`: both jobs green, with no publish step | PASS |
| G21.12 | Complete regression validation | The four checks (typecheck, tests, content check, build) passed at commit `b1db132` (CI run 48695031525: both jobs green). The VER-011 list needs compiler diagnostics, execution and Playground tests; the grading rules now have tests | PARTIAL |
| G21.13 | Academic progress preservation | `ProgressRecord` has `schemaVersion` and `courseRevision` (`packages/course-core/src/progress.ts`). There is no migration, no migration test and no export of a replacement offline artifact | PARTIAL |
| G21.14 | Offline operation preserved | `npm run build:offline` writes one 873 kB HTML file (283.89 kB gzip) that imports the manifest and reports the OFFLINE status. It bundles no TypeScript compiler | PARTIAL |
| G21.15 | Playground compatibility validated | No Playground export exists | NOT VERIFIED |
| G21.16 | Reproducible rollback procedure | No rollback guide and no test | NOT VERIFIED |

## G22 — Source-grounded curriculum

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G22.01 | Official TypeScript material retrieved and inspected; acquisition evidence available | No TypeScript lesson exists yet, so no TypeScript source record is due. The two environment lessons now cite 16 retrieved GNU manual sections, with hashes | NOT VERIFIED |
| G22.02 | Versioned source manifest with locators, revision evidence and hashes | `sources/manifest.json` holds 16 records with publisher, title, edition, URL, section, anchor, retrieval date, archive revision, SHA-256, method, licence and excerpt. The snapshots are stored, the build re-checks every hash, and the weekly monitor fails on a changed or missing snapshot | PASS |
| G22.03 | Every published TypeScript item and assessment claim has official-source provenance | Every claim in lessons 1.1 and 1.2 now names a manifest record and one of its sections; `npm run validate:provenance` fails on a dangling id or locator. Both lessons remain `pending` drafts, and no TypeScript claim is published | PARTIAL |
| G22.04 | Original exercises identified as adaptations of a real source; no fabricated attribution | Both lessons record `documented-rule-adaptation` and an adaptation description that names the GNU manuals. The cited sections are the real ones, and no item claims to be an official exercise | PARTIAL |
| G22.05 | Mathematical and domain claims supported, or labelled as fictional | No mathematical or domain claim is published, so there is nothing to support or label. The chapter and glossary show a general fiction label, which is not evidence for a specific claim | NOT VERIFIED |
| G22.06 | Reference solutions compile; runtime tests pass under the pinned environment | No reference solution exists and no code example compiles in a check | NOT VERIFIED |
| G22.07 | Negative type tests, diagnostics, quiz keys and distractors validated | No compiler diagnostic test and no graded quiz | NOT VERIFIED |
| G22.08 | English and Spanish semantic parity verified | Both languages exist in every lesson file. Parity is a schema rule, not a semantic review | PARTIAL |
| G22.09 | Prerequisite rules preserved and unsupported items blocked | `validateCurriculum` checks the module graph; lesson prerequisites are schema fields, checked for existence, self-reference and teaching order. A `blocked` provenance state exists, and a module passes only through a graded attempt with no critical error | PARTIAL |
| G22.10 | Source references in the GUI; offline source index works without network | No Sources panel and no index | NOT VERIFIED |
| G22.11 | License and attribution compliance documented | Each record names the GNU Free Documentation License 1.3, carries the attribution notice, and the licence text is stored with its own hash. Redistribution status is `permitted-with-notice` | PASS |
| G22.12 | Source update workflow integrated with AMD-001 and tested | `.github/workflows/source-update.yml` takes a version and a reason, writes the checklist to the run summary and keeps it as an artifact. `npm run sources:update -- <version>` builds the same report, and 11 core tests cover it. `docs/SOURCE-UPDATE.md` gives the steps. No run has happened, and the manifest holds no TypeScript record, so the corpus comparison has never been done | PARTIAL |
| G22.13 | Independent audit can reproduce retrieval, provenance checks and grading tests | The manifest names every address, revision and hash; `scripts/sources-fetch.mjs --download` rebuilds a missing snapshot, `validate:provenance` is one command, and the weekly monitor runs both without a maintainer. The monitor passed on 2026-12-10 (run 48644803703). The grading rules have unit tests, but no reference solution or grading evidence exists yet | PARTIAL |

## G23 — Exercise classification and provenance

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G23.01 | Every exercise has a classification and a provenance record | Every lesson carries `EX-` classes and a provenance record, and `practice[].id` gives each question a stable id. Both lessons are `EX-002` drafts without sources, and provenance is per lesson, not per question | PARTIAL |
| G23.02 | Pure mechanics exercises have verified official-source derivation | No EX-001 exercise is published yet | NOT VERIFIED |
| G23.03 | Environment exercises cite the official documentation | Both lessons cite the specific Bash and coreutils sections (19 references). The PowerShell equivalents are named but not yet cited, and no lesson command was run in a declared environment by an automated test | PARTIAL |
| G23.04 | Category theory exercises have verified mathematical foundations | No such exercise is published yet | NOT VERIFIED |
| G23.05 | Original application exercises are allowed and correctly identified | No domain exercise is published yet | NOT VERIFIED |
| G23.06 | Application scenarios use only the seven approved domains | No application scenario is published, so the rule is not exercised. The curriculum also carries non-domain labels (tooling, types, requirements and others) next to the seven domains | NOT VERIFIED |
| G23.07 | Domain formulas, rules and results validated | No domain formula exists in the app | NOT VERIFIED |
| G23.08 | Compiler and execution tests pass under the pinned version | `packages/course-core/src/compiler.ts` compiles an exercise answer into words with line and column diagnostics, and `exercise.ts` grades it deterministically with 24 tests. It is the course's command front end, not the pinned TypeScript compiler: package `typescript@7.0.2` exports no browser compiler API (OI-035, decided in ADR 0014: Node-side checks only). No execution sandbox and no shell run | NOT VERIFIED |
| G23.09 | Both languages have equivalent content, provenance and assessment | No provenance exists in either language | NOT VERIFIED |
| G23.10 | Prerequisite and grading regression tests pass | Prerequisite tests pass. The grading rules have 21 tests covering the pass mark, critical errors, missing evidence and retry limits. No published exercise bank exists yet | PARTIAL |

## G24 — Visual-first modeling (AMD-004)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G24.01 | First module has a graded visual exercise and a worked specification-to-code example | Lessons 1.1 and 1.2 teach the shell with text and commands only; neither has a diagram | NOT VERIFIED |
| G24.02 | Coverage matrix for every visual technique: lesson, prerequisites, exercises, tests | `docs/CURRICULUM-COVERAGE.md` section 6 lists the 15 techniques with a module each; 14 have a module home, monoidal string diagrams have none. Every exercise and test cell is empty | NOT VERIFIED |
| G24.03 | Graph, category and string-diagram semantics pass positive and negative fixtures | `packages/course-core/src/diagram.ts` holds the versioned IR for six model kinds; `diagram.test.ts` has 36 fixtures covering a port type mismatch, an unauthorised crossing, an implicit merge, an implicit copy, non-parallel and non-composable equations, and endpoint preservation. `npm test` passed | PASS |
| G24.04 | Construction, editing, keyboard control and accessible text alternative pass browser tests | The workbench stores a requirement and annotations; there is no editor and no browser test | NOT VERIFIED |
| G24.05 | IR-to-TypeScript compiles with the pinned compiler; unsupported cases fail explicitly | No IR, no compiler in the browser (OI-006) | NOT VERIFIED |
| G24.06 | Requirement to diagram to code to test traceability in executable fixtures | `staleAnnotations` links a term to the two requirement texts; no diagram, code or test link | NOT VERIFIED |
| G24.07 | Grading accepts equivalent layouts and rejects semantic defects; indeterminate is reported | Grading covers five written parts and a self-mark; no diagram grading | NOT VERIFIED |
| G24.08 | Each of the seven domains has a verified end-to-end example with provenance | No domain content | NOT VERIFIED |
| G24.09 | English and Spanish lessons, labels, feedback and assessments have semantic parity | Two draft lessons carry both languages; no visual label or feedback exists | NOT VERIFIED |
| G24.10 | Offline build passes visual editing, grading, code generation, persistence and export | The single-file build works; it carries no visual feature | NOT VERIFIED |
| G24.11 | Diagram JSON export and import keep semantics, ids and traceability; malformed input tested | Progress export and import are tested; no diagram JSON | NOT VERIFIED |
| G24.12 | Mathematical and TypeScript claims cite inspectable authorities; tests are not proofs | The manifest holds 16 GNU shell records and no category theory or TypeScript record | NOT VERIFIED |
| G24.13 | Existing curriculum, gating, version management and regression tests pass without weakening | The four checks passed at `59d3491`; the diagram, editor and browser suites do not exist | PARTIAL |
| G24.14 | An independent audit reports commit, commands, exit codes, results and limits | No audit | NOT VERIFIED |

## G25 — Syntax highlighting (AMD-005)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G25.01 | TypeScript, JavaScript, Bash, PowerShell, JSON and JSONC use their own grammars | `apps/web/src/highlight/grammar.ts` maps each of the six to its own bundled grammar; `highlight.test.ts` checks a keyword, a JSON key, a PowerShell variable and a shell command, and proves a shell command never gets the TypeScript grammar | PASS |
| G25.02 | Every further language taught has an applicable grammar | `BLOCK_LANGUAGES` is the inventory: the six taught languages map to a grammar, `text` is the explicit plain-text decision. Node, npm and Git appear as Bash commands; terminal output is `text` | PASS |
| G25.03 | Every code surface and exercise editor highlights | The worked example, the practice answers, the error page and the editable exercise in module 01 all use a grammar from the data. The exercise also checks its draft against the accepted answers with `checkExerciseAnswers`, which compiles both sides with `compileCommands`; `highlight.test.ts` proves every allowed pair has a grammar and that a sample in each of the six languages gets a token class. Generated code previews and workbench documents do not exist yet | PARTIAL |
| G25.04 | Both themes stay readable and keep the code text when the theme changes | `styles.css` sets 13 `--tok-*` colours for each theme, the token classes carry no inline colour, and `theme.test.tsx` toggles the theme and compares the exact text, including a blank line and trailing spaces | PASS |
| G25.05 | English and Spanish behave the same; keywords are not translated | The editor labels and its five check messages exist in both dictionaries; the check returns codes and numbers, and the UI translates them, so a keyword is never built from a label. No test yet compares the two languages | PARTIAL |
| G25.06 | Copy and export keep the original executable text, whitespace and line breaks | The copy button reads the stored command with no transformation; no test covers a copy or an export | PARTIAL |
| G25.07 | Offline browser tests pass with network, Workers and WebAssembly disabled | The offline build exists; it has no highlighting to test | NOT VERIFIED |
| G25.08 | Curriculum, editor, grading and diagram-workbench regression tests pass | The editor has four jsdom tests and the draft store has three; the compiler has 15 tests and the exercise check has 12; the diagram IR has 36 fixtures; no workbench or grading test runs in a browser yet | PARTIAL |

## G26 — Engineering motivation and instructional continuity (AMD-006)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G26.01 | The curriculum introduces a human need and visual reasoning in its first lesson | The first lesson, M01.L1, teaches the shell prompt, paths and commands; it has no desire and no diagram | NOT VERIFIED |
| G26.02 | Every complete applied exercise has traceable outputs for S01–S08 | No applied exercise exists; both lessons are mechanics drafts | NOT VERIFIED |
| G26.03 | Major constructions include engineering motivation, alternatives and formal semantics | No construction lesson has content, and the lesson schema has no motivation or alternatives field | NOT VERIFIED |
| G26.04 | The pension case study has runnable milestones and explicit requirement changes | No case-study content exists | NOT VERIFIED |
| G26.05 | Functor examples separate type constructors, functors and endofunctors; identity and composition checks pass | M23 is a stub; no functor example and no law test | NOT VERIFIED |
| G26.06 | Missing, confirmed inconsistent and suspect information stay distinct; evidence survives lifting | No Option or Result content exists | NOT VERIFIED |
| G26.07 | The five validation levels have fixtures with the specified outcomes | No validation fixture exists | NOT VERIFIED |
| G26.08 | Independent error accumulation and dependent failure propagation are distinguished and tested | No applicative or monadic content exists | NOT VERIFIED |
| G26.09 | Partial totals disclose excluded records and coverage; no silent zero or exclusion | No population computation exists | NOT VERIFIED |
| G26.10 | Requirements, diagrams, formal models, code and tests stay traceable after a revision | The workbench marks a stale annotation; no diagram, code or test link exists | NOT VERIFIED |
| G26.11 | The editor compiles and executes supported exercises with the pinned compiler and reports diagnostics and test results | The editor edits and checks command lines. The page has no TypeScript compiler and no execution (OI-006, OI-035, ADR 0014) | NOT VERIFIED |
| G26.12 | A project survives save, close, reopen and re-execution | No project store exists; progress and exercise drafts survive a reload | NOT VERIFIED |
| G26.13 | Source and multi-file project export/import round trips preserve code and metadata; a Node project runs in Node | The progress export carries drafts; there is no source or project export | NOT VERIFIED |
| G26.14 | Offline operation and persistence work without Workers or WASM; storage failures are visible | The single-file build runs offline and the storage layer reports failure; there is no project or execution workflow to test | PARTIAL |
| G26.15 | Prerequisite order, bilingual parity, provenance, highlighting and progress migrations stay valid | Module prerequisite tests, both dictionaries, provenance checks, highlighting and the v1→v2 progress migration exist; the concept order of AMD-007 is not met | PARTIAL |
| G26.16 | Completion rejects an incomplete artifact, failed tests, an unsaved project and missing execution evidence | Grading rejects missing written evidence; no artifact, test or execution check exists | PARTIAL |
| G26.17 | Execution isolation and resource-limit tests pass | No execution environment exists | NOT VERIFIED |
| G26.18 | All existing mandatory gates and regression tests pass without weakened criteria | The four checks pass; the existing gates are not all passing, so no complete regression result exists | NOT VERIFIED |

## G27 — Foundational completeness and conceptual traceability (AMD-007)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G27.01 | A complete concept registry exists and passes structural validation | No concept registry exists | NOT VERIFIED |
| G27.02 | The mandatory prerequisite graph is acyclic and has no unresolved references | `validateCurriculum` proves the 43-module graph is acyclic and has no missing module id; no concept graph exists | PARTIAL |
| G27.03 | Set-theoretic and logical foundations precede dependent categorical constructions | M09 (logic) is a stub and runs after M07 and M08 | NOT VERIFIED |
| G27.04 | TypeScript syntax and semantics precede their required use in exercises | No lesson teaches the semantics before its use | NOT VERIFIED |
| G27.05 | 0, 1, null, undefined, void and never have distinct, correct explanations | No lesson covers these types | NOT VERIFIED |
| G27.06 | Products, coproducts, cardinality and type isomorphisms are explained correctly | M10, M11 and M14 are stubs | NOT VERIFIED |
| G27.07 | Ordinary unions and discriminated unions are distinguished | No lesson teaches the distinction | NOT VERIFIED |
| G27.08 | The course derives algebraic data types from explicit requirements | No lesson uses the ten-step derivation | NOT VERIFIED |
| G27.09 | The Option representations and their limits are explained and tested | No Option content exists | NOT VERIFIED |
| G27.10 | Nested optional states and present null payloads stay distinct | No Option content exists | NOT VERIFIED |
| G27.11 | Object mapping, morphism mapping, value construction and lifting are distinguished | No functor or lifting lesson exists | NOT VERIFIED |
| G27.12 | Functor identity and composition have explanations and executable verification | No functor lesson or law test exists | NOT VERIFIED |
| G27.13 | Universal properties are distinguished from TypeScript representations | The diagram IR has commutative-diagram fixtures; no lesson explains a universal property | NOT VERIFIED |
| G27.14 | TypeScript limits and the relevant assumptions are explicit | No lesson states them | NOT VERIFIED |
| G27.15 | Every major concept satisfies the IC01–IC16 contract | The lesson schema has no IC field and no lesson is reviewed against the contract | NOT VERIFIED |
| G27.16 | Required exercises contain no unexplained prerequisite concept or syntax | Module-level prerequisite tests pass; no instruction-level check exists | PARTIAL |
| G27.17 | Independent assessments verify conceptual understanding and implementation competence | The written assessment runs; no concept or implementation assessment exists | PARTIAL |
| G27.18 | English and Spanish instructional coverage remains equivalent | The shell, labels and UI are bilingual; no instructional coverage exists to compare | PARTIAL |
| G27.19 | A curriculum-wide manual audit finds no unresolved material foundational defect | No audit exists | NOT VERIFIED |
| G27.20 | Curriculum expansions preserve advanced material, progress and the seven domains | No expansion or migration has been made | NOT VERIFIED |
| G27.21 | All gates G01–G26 and the regression tests pass without weakened criteria | G01–G26 are not all passing | NOT VERIFIED |

## What this means for content

Lessons 1.1 and 1.2 are pending drafts with 19 source references. The provenance pipeline exists:
the manifest and snapshots, `npm run validate:provenance`, the weekly monitor job and the Sources
panel in both languages. Lesson 1.3 and later content stay on hold until each claim has a source
record, because AMD-002 requires the record before the text, not a citation after it.
