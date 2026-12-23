# Acceptance gates

Status: baseline gates G01 to G20 from SPEC-v1 §13, plus G21 to G34 from the owner amendments. The
verbatim SPEC-v1 copy is still missing (OI-001), so G01 to G20 are not restated here. They stay in
force and are tracked in `docs/REQUIREMENTS.md`. The responsive refinement of G18 and G30 is
tracked as RL01 to RL16. The counts of source records, lessons, inventory items and concepts are
in `docs/CURRENT-STATE.md`. A row names a count only when the criterion sets the number, such as
the 1,025 exercise target.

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
- `docs/amendments/AMD-008.md` (revision 1.0) — G28, dimensional analysis and semantic type
  modeling.
- `docs/amendments/AMD-009.md` (revision 1.0) — G29, deliberate practice and exercise density.
- `docs/amendments/AMD-010.md` (revision 1.0) — G30, educational design, interactive mathematics
  and purposeful animation.
- `docs/amendments/AMD-010-R1-responsive.md` (revision 1.0) — RL01 to RL16, responsive layout and
  the adaptive learning workspace. It refines G18 and G30; it adds no criterion of its own.
- `docs/amendments/AMD-011.md` (revision 1.0) — G31, functional Excel and TypeScript casting.
- `docs/amendments/AMD-012.md` (revision 1.0) — G32, controlled exercise randomization and
  reproducible mastery assessment.
- `docs/amendments/AMD-013.md` (revision 1.1) — G33, certificate of completion and minimal
  issuance logging, with the passing policy, the eligibility checklist and the direct PDF and PNG
exports.
- `docs/amendments/AMD-014.md` (revision 1.0) — G34, pedagogical writing, narrative continuity and
  learner engagement, with the canonical skill at `skills/categorical-pedagogy/`.

> **Release 1.0 note (ADR 0027).** This file is a register of the state on 2026-12-19. The owner stopped
> the work on gates. These statements in the rows are now history: "only M13 and M14 have assessments",
> "M13 has no prerequisite", "a lesson is locked", "completion is unreachable" and "twelve bank items".
> The rows G22.09, G23.10, G29.01, G33.01 and all certificate rows below are corrected.
> `docs/CURRENT-STATE.md` gives the current state.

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
- G21, G22, G23, G24, G25, G26, G27, G28, G29, G30, G31, G32, G33 and G34 cannot make up for a
  failure in any other gate.
- RL01 to RL16 are one refinement of G18 and G30. Each one is tracked on its own; a layout claim
  without a run is `NOT VERIFIED` or `BLOCKED`.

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
| G21.07 | Lesson compatibility metadata | Lesson schema 5 requires `version` in every file: exact minimum, feature ids, compiler options, Node and browser runtime, compatibility and deprecations. The build fails when the minimum is newer than the manifest or a feature id is not in the inventory | PASS |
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
| G22.01 | Official TypeScript material retrieved and inspected; acquisition evidence available | The module 03 TypeScript and Node.js records and the module 04 TypeScript, Node.js and Git records were retrieved on 2026-12-12; each has a stored snapshot and a hash. Lessons 3.1 to 3.3 and 4.1 to 4.2 cite them, and the shell lessons cite the GNU manual sections | PASS |
| G22.02 | Versioned source manifest with locators, revision evidence and hashes | `sources/manifest.json` holds every record with publisher, title, edition, URL, section, anchor, retrieval date, archive revision, SHA-256, method, licence and excerpt. The snapshots are stored, the build re-checks every hash, and the weekly monitor fails on a changed or missing snapshot | PASS |
| G22.03 | Every published TypeScript item and assessment claim has official-source provenance | Every claim in lessons 3.1 to 3.3 and 4.1 to 4.2 names a manifest record and one of its sections, and lessons 1.1 and 1.2 cite the GNU manuals; `npm run validate:provenance` fails on a dangling id or locator. The lessons remain `pending` drafts | PARTIAL |
| G22.04 | Original exercises identified as adaptations of a real source; no fabricated attribution | The authored lessons record `documented-rule-adaptation` and an adaptation description that names the real sources. The cited sections are the real ones, and no item claims to be an official exercise | PARTIAL |
| G22.05 | Mathematical and domain claims supported, or labelled as fictional | No mathematical or domain claim is published, so there is nothing to support or label. The chapter and glossary show a general fiction label, which is not evidence for a specific claim | NOT VERIFIED |
| G22.06 | Reference solutions compile; runtime tests pass under the pinned environment | No reference solution exists and no code example compiles in a check | NOT VERIFIED |
| G22.07 | Negative type tests, diagnostics, quiz keys and distractors validated | No compiler diagnostic test and no graded quiz | NOT VERIFIED |
| G22.08 | English and Spanish semantic parity verified | Both languages exist in every lesson file. Parity is a schema rule, not a semantic review | PARTIAL |
| G22.09 | Prerequisite rules preserved and unsupported items blocked | `validateCurriculum` checks the module graph. Prerequisites are advice for lessons and gate module and capstone passes (ADR 0027) | PARTIAL |
| G22.10 | Source references in the GUI; offline source index works without network | `/:lang/sources` lists every source record and licence record with its licence notice, and every lesson shows its source references; the index and excerpts are in the bundle (OI-020 closed) | PARTIAL: the offline file was not opened with the network off for this row |
| G22.11 | License and attribution compliance documented | Each record names a licence that resolves: GNU Free Documentation License 1.3 for the Bash and Coreutils manuals, MIT for the Node.js website and core, and CC BY 4.0 for the npm documentation and the TypeScript website, recorded by the legal codes, the documentation grant and the publisher licence files. Each carries its attribution notice, and each licence evidence file is stored with its own hash. Redistribution status is `permitted-with-notice` | PASS |
| G22.12 | Source update workflow integrated with AMD-001 and tested | `.github/workflows/source-update.yml` takes a version and a reason, writes the checklist to the run summary and keeps it as an artifact; `npm run sources:update -- <version>` builds the same report, and 11 core tests cover it; `docs/SOURCE-UPDATE.md` gives the steps. GitHub Actions `workflow_dispatch` run 50351282313 succeeded on 2026-12-18 (job 155328926558; all steps success) with version 7.0.2 and the module 03 corpus note; artifact `source-update-report` 17250814204 (1612 bytes, sha256:1c0514c42f60551a6ad63c01a565c8399a6a2f9dea1f4f210d18e4cccc5901ab) is the generated same-version 7.0.2 corpus checklist with all 17 TypeScript records. The workflow invocation and artifact upload are tested; upgrade steps 1 to 4 stay unticked because 7.0.2 is current and no release moved, so the corpus comparison has not been done | PARTIAL: workflow invocation tested; upgrade corpus comparison open (OI-028) |
| G22.13 | Independent audit can reproduce retrieval, provenance checks and grading tests | The manifest names every address, revision and hash; `scripts/sources-fetch.mjs --download` rebuilds a missing snapshot, `validate:provenance` is one command, and the weekly monitor runs both without a maintainer. The monitor passed on 2026-12-10 (run 48644803703). The grading rules have unit tests, but no reference solution or grading evidence exists yet | PARTIAL |

## G23 — Exercise classification and provenance

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G23.01 | Every exercise has a classification and a provenance record | Every authored lesson carries an `EX-` class and a provenance record, and `practice[].id` gives each question a stable id. The lessons are `EX-002` drafts, except one that is `EX-003`/`EX-004`; every lesson cites sources, and provenance is per lesson, not per question | PARTIAL |
| G23.02 | Pure mechanics exercises have verified official-source derivation | No EX-001 exercise is published yet | NOT VERIFIED |
| G23.03 | Environment exercises cite the official documentation | The authored lessons cite the specific sections; `docs/CURRENT-STATE.md` gives the reference count. The PowerShell equivalents are named but not yet cited, and no lesson command was run in a declared environment by an automated test | PARTIAL |
| G23.04 | Category theory exercises have verified mathematical foundations | No such exercise is published yet | NOT VERIFIED |
| G23.05 | Original application exercises are allowed and correctly identified | No domain exercise is published yet | NOT VERIFIED |
| G23.06 | Application scenarios use only the seven approved domains | No application scenario is published, so the rule is not exercised. The curriculum also carries non-domain labels (tooling, types, requirements and others) next to the seven domains | NOT VERIFIED |
| G23.07 | Domain formulas, rules and results validated | No domain formula exists in the app | NOT VERIFIED |
| G23.08 | Compiler and execution tests pass under the pinned version | `packages/course-core/src/compiler.ts` compiles an exercise answer into words with line and column diagnostics, and `exercise.ts` grades it deterministically with 24 tests. It is the course's command front end, not the pinned TypeScript compiler: package `typescript@7.0.2` exports no browser compiler API (OI-035, decided in ADR 0014: Node-side checks only). No execution sandbox and no shell run | NOT VERIFIED |
| G23.09 | Both languages have equivalent content, provenance and assessment | Every authored lesson carries a provenance record in both languages; provenance is per lesson, not per exercise, and no graded assessment is published | NOT VERIFIED |
| G23.10 | Prerequisite and grading regression tests pass | Tests cover module, capstone and assessment prerequisites, roadmap modules that the gate skips, 10 of 10 grading, import checks and progress migration (`progress.test.ts`, `importValidation.test.ts`, `completionPath.test.ts`) | PARTIAL |

## G24 — Visual-first modeling (AMD-004)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G24.01 | First module has a graded visual exercise and a worked specification-to-code example | Lessons 1.1 and 1.2 teach the shell with text and commands only; neither has a diagram | NOT VERIFIED |
| G24.02 | Coverage matrix for every visual technique: lesson, prerequisites, exercises, tests | `docs/CURRICULUM-COVERAGE.md` section 6 lists the 15 techniques with a module each; 14 have a module home, monoidal string diagrams have none. Every exercise and test cell is empty | NOT VERIFIED |
| G24.03 | Graph, category and string-diagram semantics pass positive and negative fixtures | `packages/course-core/src/diagram.ts` holds the versioned IR for six model kinds; `diagram.test.ts` has 36 fixtures covering a port type mismatch, an unauthorised crossing, an implicit merge, an implicit copy, non-parallel and non-composable equations, and endpoint preservation. `npm test` passed | PASS |
| G24.04 | Construction, editing, keyboard control and accessible text alternative pass browser tests | The workbench stores a requirement, annotations and typed predicates with jsdom tests. `tests/e2e/workbench.spec.ts` has three Chromium tests for a populated predicate card at 1440, 390 and 320 px widths: long identifiers at all three widths; touch taps, 44 px controls and alert wrapping at 390 and 320 px. There is no diagram editor, keyboard-control browser test or accessible-text browser test | NOT VERIFIED |
| G24.05 | IR-to-TypeScript compiles with the pinned compiler; unsupported cases fail explicitly | No IR, no compiler in the browser (OI-006) | NOT VERIFIED |
| G24.06 | Requirement to diagram to code to test traceability in executable fixtures | `staleAnnotations` links a term to the two requirement texts, predicates cite annotations and inputs, and removing a cited annotation is refused; no diagram, code or test link | NOT VERIFIED |
| G24.07 | Grading accepts equivalent layouts and rejects semantic defects; indeterminate is reported | Grading covers five written parts and a self-mark; no diagram grading | NOT VERIFIED |
| G24.08 | Each of the seven domains has a verified end-to-end example with provenance | No domain content | NOT VERIFIED |
| G24.09 | English and Spanish lessons, labels, feedback and assessments have semantic parity | The draft lessons carry both languages; no visual label or feedback exists | NOT VERIFIED |
| G24.10 | Offline build passes visual editing, grading, code generation, persistence and export | The single-file build works; it carries no visual feature | NOT VERIFIED |
| G24.11 | Diagram JSON export and import keep semantics, ids and traceability; malformed input tested | Progress export and import are tested; no diagram JSON | NOT VERIFIED |
| G24.12 | Mathematical and TypeScript claims cite inspectable authorities; tests are not proofs | The manifest holds GNU shell, npm documentation, TypeScript and Node.js records, and a Wikimedia record; `docs/CURRENT-STATE.md` gives each count. No category-theory record exists | NOT VERIFIED |
| G24.13 | Existing curriculum, gating, version management and regression tests pass without weakening | The four checks passed at `d1f8a11`, and CI run 49014925427 passed them with the 29-test Chromium suite. The diagram IR has 36 fixtures and the editor has 4 jsdom tests; no visual editor exists | PARTIAL |
| G24.14 | An independent audit reports commit, commands, exit codes, results and limits | No audit | NOT VERIFIED |

## G25 — Syntax highlighting (AMD-005)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G25.01 | TypeScript, JavaScript, Bash, PowerShell, JSON and JSONC use their own grammars | `apps/web/src/highlight/grammar.ts` maps each of the six to its own bundled grammar; `highlight.test.ts` checks a keyword, a JSON key, a PowerShell variable and a shell command, and proves a shell command never gets the TypeScript grammar | PASS |
| G25.02 | Every further language taught has an applicable grammar | `BLOCK_LANGUAGES` is the inventory: the six taught languages map to a grammar, `text` is the explicit plain-text decision. Node, npm and Git appear as Bash commands; terminal output is `text` | PASS |
| G25.03 | Every code surface and exercise editor highlights | The worked example, the practice answers, the error page and the editable exercise in module 01 all use a grammar from the data. The exercise also checks its draft against the accepted answers with `checkExerciseAnswers`, which compiles both sides with `compileCommands`; `highlight.test.ts` proves every allowed pair has a grammar and that a sample in each of the six languages gets a token class. The workbench predicate preview uses `CodeBlock` with the TypeScript grammar and is compiled and executed by the Node fixture `workbench.predicateCompile.test.ts`; diagram and model code-generation previews do not exist yet | PARTIAL |
| G25.04 | Both themes stay readable and keep the code text when the theme changes | `styles.css` sets 13 `--tok-*` colours for each theme, the token classes carry no inline colour, and `theme.test.tsx` toggles the theme and compares the exact text, including a blank line and trailing spaces | PASS |
| G25.05 | English and Spanish behave the same; keywords are not translated | The editor labels and its five check messages exist in both dictionaries; the check returns codes and numbers, and the UI translates them, so a keyword is never built from a label. No test yet compares the two languages | PARTIAL |
| G25.06 | Copy and export keep the original executable text, whitespace and line breaks | The copy button reads the stored command with no transformation; no test covers a copy or an export | PARTIAL |
| G25.07 | Offline browser tests pass with network, Workers and WebAssembly disabled | The offline build exists; it has no highlighting to test | NOT VERIFIED |
| G25.08 | Curriculum, editor, grading and diagram-workbench regression tests pass | The editor has four jsdom tests and the draft store has three; the compiler has 15 tests and the exercise check has 12; the diagram IR has 36 fixtures; `tests/e2e/workbench.spec.ts` has three Chromium workbench tests for a populated predicate card at 1440, 390 and 320 px widths (long identifiers at all three widths; touch taps, 44 px controls and alert wrapping at 390 and 320 px); grading has no dedicated browser test | PARTIAL |

## G26 — Engineering motivation and instructional continuity (AMD-006)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G26.01 | The curriculum introduces a human need and visual reasoning in its first lesson | The first lesson, M01.L1, teaches the shell prompt, paths and commands; it has no desire and no diagram | NOT VERIFIED |
| G26.02 | Every complete applied exercise has traceable outputs for S01–S08 | No applied exercise exists; the lessons are drafts | NOT VERIFIED |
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
| G27.01 | A complete concept registry exists and passes structural validation | `concepts.json` version 2 covers every curriculum module, with reviewed concepts that have assessed items and planned concepts that name a target module. `docs/CURRENT-STATE.md` gives the counts. The validator and its tests pass. A registry that does not parse becomes a content problem, so startup stops: on 2026-12-11 a temporary break (a missing `title`) showed the error page in the browser, with `apps/web/src/content/concepts.json` as the file and `concepts.0.title` as the field | PARTIAL: a manual review of every concept record has not run |
| G27.02 | The mandatory prerequisite graph is acyclic and has no unresolved references | `validateCurriculum` proves the module graph is acyclic and has no missing module id. `validateConceptRegistry` checks concept prerequisites for missing ids, cycles and order violations; tests cover each case | PARTIAL: planned concepts have no lesson rank yet |
| G27.03 | Set-theoretic and logical foundations precede dependent categorical constructions | M09.L1 and M09.L2 are written and cite forall x: Calgary; M09 still follows M07 and M08 in the module order | PARTIAL |
| G27.04 | TypeScript syntax and semantics precede their required use in exercises | No lesson teaches the semantics before its use | NOT VERIFIED |
| G27.05 | 0, 1, null, undefined, void and never have distinct, correct explanations | M11.L2 explains `never` as the type with no values and uses it for exhaustiveness; M12.L1 explains `0`, `1` and `undefined` as the empty and unit types; M12.L2 explains `null`, `undefined`, `void` and `never`, and practice P3 classifies all six | MET |
| G27.06 | Products, coproducts, cardinality and type isomorphisms are explained correctly | M10.L1 and M10.L2 explain products and optional and readonly records; M11.L1 explains literal tags; M11.L2 explains coproducts, injections, the universal property and the finite rule `|A + B| = |A| + |B|`; M12.L1 explains `|0| = 0`, `|1| = 1`, `A × 1 ≅ A` and `A + 0 ≅ A`; M13.L1 explains `B^A`, `eval`, the exponential universal property and `|B^A| = |B|^|A|`; M13.L2 explains currying, partial application and the equality of the two function types; M14.L1 explains Cartesian closed categories, evaluation and the universal property; M14.L2 states the type-algebra isomorphisms with finite counts and explicit round trips | MET |
| G27.07 | Ordinary unions and discriminated unions are distinguished | M11.L2 section 2 distinguishes an ordinary union from a tagged disjoint union; practice P2 checks the distinction, and the 2026-12-13 audit passed it | MET |
| G27.08 | The course derives algebraic data types from explicit requirements | M11.L2 applies the ten-step derivation from AMD-007 section 4 to a fictional payment requirement, with valid and invalid values, compiler checks and consuming functions | MET |
| G27.09 | The Option representations and their limits are explained and tested | No Option content exists | NOT VERIFIED |
| G27.10 | Nested optional states and present null payloads stay distinct | No Option content exists | NOT VERIFIED |
| G27.11 | Object mapping, morphism mapping, value construction and lifting are distinguished | No functor or lifting lesson exists | NOT VERIFIED |
| G27.12 | Functor identity and composition have explanations and executable verification | No functor lesson or law test exists | NOT VERIFIED |
| G27.13 | Universal properties are distinguished from TypeScript representations | M10.L1 states the product universal property, and M11.L2 states the coproduct universal property; M12.L1 states the initial-object and terminal-object universal properties and separates them from `never` and `Unit = undefined`; M13.L1 states the exponential universal property and separates it from the TypeScript function type; M13.L2 states the curry and uncurry correspondence as the same universal property; M14.L1 states the three requirements and the evaluation universal property; M14.L2 states the type-algebra isomorphisms and separates the representations from the equations | MET |
| G27.14 | TypeScript limits and the relevant assumptions are explicit | M10.L2, M11.L2, M12.L1 and M12.L2 state compile-time limits, structural typing, runtime validation, finite test evidence, `strictNullChecks`, no `any` and total functions; M12.L2 adds `null`, `void` and runtime events | MET |
| G27.15 | Every major concept satisfies the IC01–IC16 contract | Lesson schema 5 requires all sixteen elements with `evidence` or a `planned` state; the lessons record the contract, and a verified lesson must present all sixteen | PARTIAL: IC06 is planned in each written lesson; no lesson is verified; every lesson, including 13.1, 13.2, 14.1 and 14.2, passed a separate-agent editorial review |
| G27.16 | Required exercises contain no unexplained prerequisite concept or syntax | Module-level prerequisite tests pass; no instruction-level check exists | PARTIAL |
| G27.17 | Independent assessments verify conceptual understanding and implementation competence | The written assessment runs; no concept or implementation assessment exists | PARTIAL |
| G27.18 | English and Spanish instructional coverage remains equivalent | The shell, labels and UI are bilingual; no instructional coverage exists to compare | PARTIAL |
| G27.19 | A curriculum-wide manual audit finds no unresolved material foundational defect | No audit exists | NOT VERIFIED |
| G27.20 | Curriculum expansions preserve advanced material, progress and the seven domains | No expansion or migration has been made | NOT VERIFIED |
| G27.21 | All gates G01–G26 and the regression tests pass without weakened criteria | G01–G26 are not all passing | NOT VERIFIED |

## G28 — Dimensional analysis and semantic type modeling (AMD-008)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G28.01 | Informal dimensional reasoning comes before the formal constructions that depend on it, with no unexplained syntax | No lesson covers quantities or units | NOT VERIFIED |
| G28.02 | Quantity, magnitude, unit, dimension and semantic role are distinguished | No lesson covers the distinction | NOT VERIFIED |
| G28.03 | Dimensional operations, conversion rules and their limits are correct | No lesson covers them | NOT VERIFIED |
| G28.04 | The analogy between dimensions and types states its limits | No lesson covers the analogy | NOT VERIFIED |
| G28.05 | Product input types, numerical multiplication, contracts and composition are distinguished | No lesson covers the derivation | NOT VERIFIED |
| G28.06 | Aliases, tagged records and advanced representations follow prerequisite order, and their guarantees are tested | No representation lesson or test exists | NOT VERIFIED |
| G28.07 | Incompatible dimensions and roles have positive and negative fixtures | No fixture exists | NOT VERIFIED |
| G28.08 | Unit and affine conversions and round-trip assumptions are verified | No conversion or test exists | NOT VERIFIED |
| G28.09 | The pension example states its frequency convention and an independent liability check | No pension case study exists | NOT VERIFIED |
| G28.10 | Same-unit, different-meaning quantities and missing versus zero stay distinct | No such lesson or fixture exists | NOT VERIFIED |
| G28.11 | All seven domains have complete compatibility exercises | No domain exercise exists | NOT VERIFIED |
| G28.12 | Runtime validation rejects invalid external input and shows the limits of static typing | No compiler or run exists in the page (OI-006, OI-035) | NOT VERIFIED |
| G28.13 | A consistent, well-typed but incorrect formula is caught by independent verification | No such fixture exists | NOT VERIFIED |
| G28.14 | Dimension algebra is not confused with type algebra, products or 0 and 1 | M12.L1 explains the type algebra with 0 and 1, including `A × 1 ≅ A` and `A + 0 ≅ A`; no lesson covers dimension algebra, so the distinction is not exercised | PARTIAL |
| G28.15 | Concept registry, prerequisite graph, source provenance and bilingual assessments are updated | The module graph, both dictionaries and the provenance checks exist; no concept registry and no dimensional assessment | PARTIAL |
| G28.16 | Applied projects compile, execute, pass tests, persist, export/import and reopen | No project store or execution exists | NOT VERIFIED |
| G28.17 | All gates G01–G27 and regression tests pass without weakened criteria | The four checks pass; G01–G27 are not all passing | NOT VERIFIED |

## G29 — Deliberate practice and exercise density (AMD-009)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G29.01 | At least 1,025 verified exercises exist, 580 mechanics and 445 mathematical/categorical/applied | `docs/EXERCISE-BANK-REPORT.md` counts the verified items. The number is far below the target | NOT VERIFIED |
| G29.02 | Every TS01–TS20 and MA01–MA07 minimum passes without double counting | `npm run report:bank` compares all 27 group minima with verified counts and names every gap; MA02 has 12 of 80 and the other groups have 0. `npm run check:bank` fails when the committed report is stale | PARTIAL |
| G29.03 | Every required concept has practice and assessment; major constructions cover the levels | The M13 and M14 reviewed assessments cover twelve bank items; planned concepts and the rest of the bank still have no practice item | PARTIAL |
| G29.04 | Group, classification, prerequisite and difficulty metadata are complete and valid | `exerciseBank.ts` requires the schema, and all twelve M13 and M14 items validate with group, code, domain, level, concepts, provenance, rubric, solution and fixtures; `npm run report:bank` writes the count report | PARTIAL: only MA02 has items |
| G29.05 | The difficulty distribution meets Section 4 | `docs/EXERCISE-BANK-REPORT.md` shows twelve items: L2 has 4 and L3 has 8. The L1 floor and the applied L5–L6 floor fail | PARTIAL: 12 items |
| G29.06 | Translations, variants, fragments and duplicates do not inflate counts | `validateExerciseBank` reports a duplicate id and a prompt that repeats after normalisation; `variantOf` names a real item and a self-variant is rejected. Code and near-duplicate adjudication is manual | PARTIAL |
| G29.07 | Mechanics exercises come from official sources and pass pinned-compiler checks | No mechanics exercise has a source record or compiler evidence | NOT VERIFIED |
| G29.08 | Imperative, functional and advanced features have real practice, and compile-time differs from runtime | No mechanics bank exists | NOT VERIFIED |
| G29.09 | The seven domains meet the MA06 and MA07 minima | No domain exercise exists | NOT VERIFIED |
| G29.10 | Counted MA06 and MA07 tasks follow S01–S08 with executable, recoverable artifacts | No complete exercise exists | NOT VERIFIED |
| G29.11 | Foundational exercises assess type algebra, 0 and 1, Option, payloads and lifting | No foundational exercise exists | NOT VERIFIED |
| G29.12 | Dimensional exercises assess expressions and equations with counterexamples | No dimensional exercise exists | NOT VERIFIED |
| G29.13 | The five equality and compatibility relations are distinguished and assessed | No such exercise exists | NOT VERIFIED |
| G29.14 | Reference solutions, expected failures and numeric fixtures pass their checks | The twelve M13 and M14 items carry bilingual reference solutions and fixture identifiers; no item check executes a solution or fixture | NOT VERIFIED |
| G29.15 | Grading accepts alternatives and reports an indeterminate result honestly | The exercise check accepts listed alternatives; the M13 and M14 assessments each add a self-check five-point rubric per criterion that adds no points and 10 engine-checked exact answers, with accepted answer forms, a part score of 20 only when both exact answers are correct, and a critical error for a blank or wrong answer; prose is not graded and there is no indeterminate result | PARTIAL |
| G29.16 | Extra practice, hints, independent attempts and cumulative review work under the mastery rules | Attempt history and a three-attempt limit exist; the twelve M13 and M14 bank items carry hints. No practice filter, hint sequence or review schedule | PARTIAL |
| G29.17 | Prerequisite gates stop unintroduced concepts and syntax | Module-level prerequisite tests only | PARTIAL |
| G29.18 | English and Spanish prompts, feedback, solutions and grading have parity | Both dictionaries, both shell lessons and twelve bilingual M13 and M14 bank items; no bilingual grading reasons and no other bank group | PARTIAL |
| G29.19 | Persistence, export/import, migration, offline and restricted environments pass | Progress export/import and the offline build pass; execution is blocked (OI-006, OI-035) | PARTIAL |
| G29.20 | The manual audit and duplicate adjudication leave no known material defect | No audit or duplicate register exists | NOT VERIFIED |
| G29.21 | All gates G01–G28 and regression tests pass without weakened criteria | The four checks pass; G01–G28 are not all passing | NOT VERIFIED |

## G30 — Educational design, interactive mathematics and animation (AMD-010)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G30.01 | Design tokens and reusable lesson and workbench components exist without breaking the workflow | Both themes, the lesson shell, the workbench and one typed visual component exist; no reference panel or state-token set | PARTIAL |
| G30.02 | Both themes and languages pass layout, contrast, focus and keyboard review | Both themes and both dictionaries exist; no measured contrast, focus or keyboard review | PARTIAL |
| G30.03 | Diagrams, equations and code share semantic ids and show invalid states | The diagram IR gives objects and arrows stable ids; the composition visual reads one model and shows pending values; no general renderer or invalid-state view | PARTIAL |
| G30.04 | Interactive animation uses verified states and does not change the mathematics | The composition visual reads the pure `composition` model, which has 9 tests; no other animation exists | PARTIAL |
| G30.05 | Playback, stepping, reset, speed and reduced-motion controls work | The composition visual has previous, next, play, pause, reset and reduced motion; no speed control | PARTIAL |
| G30.06 | String-diagram motion keeps the monoidal rules and passes negative fixtures | The IR has negative fixtures; no animation | NOT VERIFIED |
| G30.07 | At least 12 reviewed microvideos link to lessons and practice | No media folder, manifest or clip exists | NOT VERIFIED |
| G30.08 | Every clip has correct mathematics, prerequisite order, readable frames and a stated purpose | No clip exists | NOT VERIFIED |
| G30.09 | Every clip has static steps and a bilingual explanation | No clip exists | NOT VERIFIED |
| G30.10 | The media manifest validates ids, paths, hashes, sizes, license and render metadata | No manifest exists | NOT VERIFIED |
| G30.11 | A clean local render and the media validation command both run | No Manim toolchain, render script or media file exists | NOT VERIFIED |
| G30.12 | The hosted build plays real clips on demand, with no third-party runtime | No clip is in the build | NOT VERIFIED |
| G30.13 | The offline single file keeps equivalent instruction without network, Workers or WASM | The single-file build exists; no media or static steps | NOT VERIFIED |
| G30.14 | Asset-size and performance budgets are measured, and regressions are repaired | No media budget is measured | NOT VERIFIED |
| G30.15 | The three local skills are written and used, with recorded evidence | No `skills/` directory exists | NOT VERIFIED |
| G30.16 | No Remotion, paid dependency, paid service or unapproved spend; licenses reviewed | No Remotion and no paid dependency or service exists; no license inventory exists | PARTIAL |
| G30.17 | Visual regression and manual pedagogical review leave no unresolved defect | No visual test or review exists | NOT VERIFIED |
| G30.18 | All gates G01–G29 and regression tests pass without weakened criteria | The four checks pass; G01–G29 are not all passing | NOT VERIFIED |

## G18 (refinement) — Responsive layout and adaptive workspace (AMD-010-R1)

The verbatim G18 text is still missing (OI-001). These rows are the added checks the refinement
requires under G18 and G30. A row is `PASS` only with a run or an inspectable artifact.

| ID | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| RL01 | Interactive workspaces are not unnecessarily restricted to 1,200 px | The dev-only harness renders the real CompositionLab with M08.L1 data; at 1920 and 2560 px the lab is 1,712 px wide (main cap 1,792 px), above 1,200 px and without overflow. The M14.L2 preview test checks the lesson body width, prose under 900 px and no overflow at 1920 px | PASS: harness and M14.L2 preview; the M08 route itself stays locked |
| RL02 | Instructional prose keeps a readable line length | At 1920 px the longest visible non-banner paragraph is at most 75.5ch on 10 routes; lesson columns are 59.5–75.5ch on chapter M01, chapter M13 and preview M13.L2; `--prose: 68ch`; earlier measurement about 685 px at 1920 px | PASS: automated at 1920 px; banners, code and editor blocks excluded |
| RL03 | Every supported viewport has a functional layout | `tests/e2e/responsive.spec.ts` has 25 tests: 15 sizes x 18 routes in English and Spanish, light and dark, plus drawer, panel, touch, resize, state and reduced-motion tests. Full Chromium suite: 62 passed (7.2m) on 2026-12-19; Firefox 62 passed (15.5m) and WebKit 62 passed (12.5m) pass the same suite (run alongside each other) | PASS: three engines in this VM; no physical device |
| RL04 | Portrait and landscape remain usable | An orientation test at 820 × 1180 → 1180 × 820 keeps the M14.L2 preview heading, lesson body and no overflow | PARTIAL: one route; no virtual keyboard or safe-area check |
| RL05 | No unintended page-level horizontal overflow | 15 sizes x 18 routes in English and Spanish, light and dark: page overflow at or below 1 px; the earlier XL04 200 px overflow at portrait widths was fixed with `min-width: 0` | PASS: automated matrix in three engines in this VM; no physical device |
| RL06 | Navigation does not obscure essential content | Header at most 64 px with main below it at 7 sizes; below 1000 px the drawer opens below the header, stays inside the viewport, scrolls to its 7 links, closes on Escape with focus return and closes after navigation; anchored M01.L2 target starts below the header at 568 x 320; at 1024 and 1280 px the compact header and top navigation pass | PASS: browser tests; no physical device |
| RL07 | Workspace panels remain usable after resizing | Browser tests through the dev-only harness cover pointer drag, keyboard Home/End/Arrow resize, 288 px panel minimum, saved split and expanded state across reload, focus dialog with Tab containment and Escape focus return, collapse, stacking below the 900 px container and restore; four jsdom tests cover the same control logic | PASS: browser harness and jsdom; panels stack below 900 px container |
| RL08 | Diagrams keep their semantics during layout changes | Composition SVG keeps `viewBox="0 0 640 205"` and node values across 1440/390/1024 px resizes; the SVG fits its figure and changes width | PASS: browser harness; no physical device |
| RL09 | Code and learner state survive viewport changes | Composition input, trace and nodes, editor draft (wrapped at 320 px without overflow), workbench title/requirement and assessment evidence/self-check/exact answer keep values across 1440, 820, 390, 320 and 1440 px; drafts and assessment values reload; orientation test keeps M14.L2 preview visible | PASS: browser tests; no physical device |
| RL10 | Animation state remains valid after resizing | Play continues from step 1 through step 3 across a 1440 -> 390 -> 1440 px resize and disables at the end; reduced motion turns motion off and keeps step state | PASS: browser harness; no physical device |
| RL11 | Touch and keyboard interactions remain functional | Composition touch tests at 390/320 px in English and Spanish tap Next, Reset, Expand/Collapse, Focus/Exit and Restore with 44 px targets; resizer hit area reaches 15 px each side at 1024 px and takes focus; keyboard focus trap, Escape, Home/End/Arrow; workbench touch tests cover the predicate stage | PARTIAL: automated touch emulation only; no physical touch device and no screen-reader pass |
| RL12 | English and Spanish layouts remain usable without clipping | 15 sizes x 18 routes in English and Spanish, light and dark pass the overflow check; `tests/e2e/text-fit.spec.ts` checks visible text and controls at 320 and 390 px in both languages on twelve routes; workbench long identifiers pass at 1440, 390 and 320 px (English); duplicate-name alert wraps at 390 and 320 px; Firefox and WebKit pass the same suite and text-fit checks (62/62 each) | PASS: three engines in this VM; clipped-text scan covers limited routes |
| RL13 | Dark and light themes keep accessible contrast | `tests/e2e/a11y.spec.ts` measures WCAG AA text contrast in both themes and languages; DOM names, landmarks, headings, ids, skip links and 24 px mobile targets pass (all 62 tests pass in Chromium, Firefox and WebKit on 2026-12-19) | PARTIAL: hover, active, focus-ring and non-text contrast not measured; physical screen-reader pass open (OI-010) |
| RL14 | Reduced-motion alternatives remain functional | Harness shows "Motion is off", Play disabled, transition durations at most 0.01 s and step state kept across a resize to 390 px; 17 routes keep overflow at most 1 px and have no transition or animation over 0.01 s; drawer still opens and closes on Escape | PASS: browser tests; no physical device |
| RL15 | Hosted and offline layouts are equivalent | `tests/offline/offline-layout.spec.ts` compares 14 routes in four English-light cases and two Spanish-dark cases between hosted `dist` and single-file `file:` builds in Chromium (2 passed, 29.4s), Firefox (2 passed, 53.8s) and WebKit (2 passed, 49.6s): heading and normalized main text match, geometry within 2 px, no overflow; offline navigation, dark theme reload and editor draft reload work | PARTIAL: layout comparison and three persistence flows pass in three engines, with normalized run-seed ids, version-status label and timestamps; other offline functionality is not compared with hosted |
| RL16 | Existing regression tests pass without weaker criteria | On 2026-12-19 the full suites passed in Chromium (62/62, 7.2m), Firefox (62/62, 15.5m) and WebKit (62/62, 12.5m), with Firefox and WebKit run alongside each other; the four checks, 793 unit tests (650 core, 143 web), content validation and build pass; all 54 Chromium tests passed locally on 2026-12-18 (4.4m; 3.5m final C01 tree; 4.9m C01/C02 tree; 4.3m C01/C02/C03 tree; 5.1m C01/C02/C03/C04 tree; 5.0m C01/C02/C03/C04/C05 tree; 5.9m C01/C02/C03/C04/C05/C06 tree), including the reviewed M13/M14 assessment flows, the stored selector assignment and practice sets, the reviewed C01 through C06 pilot workspaces and checks-only flows, the reviewed optional D01 through D06 pilot workspaces and checks-only flows, forged capstone storage/import rejection, the Settings restart and chapter reset run lifecycle tests checking cancel, Escape, focus, result messages and archived history, a mobile run-history test that keeps every run-history date on one line at 390 px and 320 px in English and Spanish, two accessibility audit tests in `tests/e2e/a11y.spec.ts`, three mobile text-fit tests in `tests/e2e/text-fit.spec.ts`, and three populated-workbench tests in `tests/e2e/workbench.spec.ts` at 1440, 390 and 320 px widths (long identifiers at all three widths; touch taps, 44 px controls and alert wrapping at 390 and 320 px). The full Firefox and WebKit projects passed all 54 tests each in this VM before C02 registration (8.1m and 4.6m); after C02 registration the full Chromium suite passed on the C01/C02 tree (4.9m) and the combined C01/C02 smoke test passed on Chromium (27.7s) and WebKit (28.5s); after C03 registration the full Chromium suite passed on the C01/C02/C03 tree (4.3m) and the combined C01/C02/C03 smoke test passed on Chromium (28.7s) and WebKit (36.8s); after C04 registration the full Chromium suite passed on the C01/C02/C03/C04 tree (5.1m) and the combined C01/C02/C03/C04 smoke test passed on Chromium (44.4s) and WebKit (56.9s); after C05 registration the full Chromium suite passed on the C01/C02/C03/C04/C05 tree (5.0m) and the combined C01/C02/C03/C04/C05 smoke test passed on Chromium (46.2s) and WebKit (53.6s); after C06 registration the full Chromium suite passed on the C01/C02/C03/C04/C05/C06 tree (5.9m, 354s) and the combined C01 through C06 smoke test passed on Chromium (55.0s) and WebKit (1.1m); after D01 registration the focused D01 smoke test passed on Chromium (25.2s) and WebKit (30.6s), and the full browser suites were not rerun for D01; after D02 registration the focused D01/D02 smoke test passed on Chromium (24.6s), covering D01 and D02 checks-only flows and the open D03 refusal, and the full browser suites were not rerun for D02; after D03 registration the focused D01/D02/D03 smoke test passed on Chromium (36.6s), covering D01, D02 and D03 checks-only flows and the open D04 refusal, and the full browser suites were not rerun for D03; after D04 registration the focused D01/D02/D03/D04 smoke test passed on Chromium (45.7s), covering D01, D02, D03 and D04 checks-only flows and the open D05 refusal, and the full browser suites were not rerun for D04; after D05 registration the focused D01/D02/D03/D04/D05 smoke test passed on Chromium (45.1s), covering D01 through D05 checks-only flows and the open D06 refusal, and the full browser suites were not rerun for D05; after D06 registration the focused D01/D02/D03/D04/D05/D06 smoke test passed on Chromium (49.4s), covering D01 through D06 checks-only flows, and the full Chromium, Firefox and WebKit suites then passed 54/54 each on 2026-12-19 (3.9m, 6.5m and 4.9m) | PASS: Chromium 62/62 (7.2m), Firefox 62/62 (15.5m, alongside WebKit) and WebKit 62/62 (12.5m, alongside Firefox) on 2026-12-19; earlier Chromium 54/54 (4.4m; 3.5m final C01 tree; 4.9m C01/C02 tree; 4.3m C01/C02/C03 tree; 5.1m C01/C02/C03/C04 tree; 5.0m C01/C02/C03/C04/C05 tree; 5.9m C01/C02/C03/C04/C05/C06 tree), Firefox 54/54 (8.1m, pre-C02) and WebKit 54/54 (4.6m, pre-C02) in this VM; focused C01/C02 smoke passed on Chromium (27.7s) and WebKit (28.5s), focused C01/C02/C03 smoke passed on Chromium (28.7s) and WebKit (36.8s), focused C01/C02/C03/C04 smoke passed on Chromium (44.4s) and WebKit (56.9s), focused C01/C02/C03/C04/C05 smoke passed on Chromium (46.2s) and WebKit (53.6s), focused C01 through C06 smoke passed on Chromium (55.0s) and WebKit (1.1m), focused D01 smoke passed on Chromium (25.2s) and WebKit (30.6s), focused D01/D02 smoke passed on Chromium (24.6s), and focused D01/D02/D03 smoke passed on Chromium (36.6s), focused D01/D02/D03/D04 smoke passed on Chromium (45.7s) focused D01/D02/D03/D04/D05 smoke passed on Chromium (45.1s) and focused D01/D02/D03/D04/D05/D06 smoke passed on Chromium (49.4s); full Chromium, Firefox and WebKit suites passed 54/54 each after D06 on 2026-12-19 (3.9m, 6.5m and 4.9m); full suites not rerun for D01, D02, D03, D04 or D05; physical devices not reviewed (OI-031) |

## G31 — Functional Excel and TypeScript casting (AMD-011)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G31.01 | Independent optional navigation, prerequisite links and persistence work | `/en/excel`, the 15-module list and the XL04 slice exist; the page stores no extension work | PARTIAL |
| G31.02 | No extension activity changes core grade, mastery, unlocking or counts | `EXCEL_MODULES` is separate from `COURSE_MODULES`; tests check the 150 target; no course count changed | PARTIAL: no end-to-end assertion yet |
| G31.03 | 15 modules and at least 150 distinct practice items exist, with solutions | 15 modules and the 150 target exist; the items do not | NOT VERIFIED |
| G31.04 | Bilingual content, provenance and accessible UI meet prior requirements | Titles and UI are bilingual; the slice has no manifest source record | NOT VERIFIED |
| G31.05 | Four capability profiles and their limits are documented and tested | Modern, legacy, Office Scripts and VBA generators exist with limits; no target test | PARTIAL |
| G31.06 | IR integration preserves semantics and traceability | A typed model feeds the generator; there is no canonical IR node link | PARTIAL |
| G31.07 | Supported translations are deterministic and pass positive and negative tests | 14 core tests cover all profiles, the exact strings and an invalid model | PASS |
| G31.08 | Unsupported translations produce precise diagnostics and no false success | A non-finite model returns `invalid-model` and no code | PARTIAL: one negative case only |
| G31.09 | Modern formulas pass actual Excel execution tests | No Excel runtime; every artifact says `not-run` | BLOCKED |
| G31.10 | Legacy formulas pass actual Excel execution tests | No Excel runtime | BLOCKED |
| G31.11 | Office Scripts adapters pass target execution tests | No Office Scripts environment | BLOCKED |
| G31.12 | VBA artifacts compile and run in an authorized environment | No macro-capable Excel environment | BLOCKED |
| G31.13 | Type, shape, missing-value and error contracts survive translation | The Office Script adapter rejects a non-number; no product or coproduct model | PARTIAL |
| G31.14 | Numerical equivalence, dates and rounding pass independent cases | Four hand-written cases cover 5, 0, -3 and 2.5; no date or rounding case | PARTIAL |
| G31.15 | Six applied laboratories are complete and verified | None exists | NOT VERIFIED |
| G31.16 | Exports preserve source, metadata and workbook integrity | No export exists | NOT VERIFIED |
| G31.17 | Visuals, static alternatives and reduced motion meet AMD-004 and AMD-010 | The slice has no visual or motion | NOT VERIFIED |
| G31.18 | Offline operation, persistence, security and zero paid dependencies are preserved | The page is local, stores nothing and adds no dependency | PARTIAL: offline build not checked |
| G31.19 | All applicable G01–G30 requirements and regression tests pass without weakened criteria | The four checks pass; G01–G30 are not all passing | PARTIAL |

## G32 — Controlled exercise randomization and reproducible mastery (AMD-012)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G32.01 | Fixed examples remain stable across runs; explicit new-run and attempt triggers follow the lifecycle table. | `packages/course-core/src/courseRun.ts` defines the run, chapter-cycle, attempt and assignment records and tests their transitions; the fixed worked examples are unchanged. The app starts a run with a stored seed on first load and resumes the same run on reload; Settings restarts the course with a new run id and seed after confirmation; the chapter page resets a chapter into a new cycle after confirmation. No interface assigns a selector set or starts a run attempt yet | PARTIAL |
| G32.02 | Identical versioned inputs produce identical assignments and parameter values across supported runtimes. | `random.ts` holds a documented PRNG with test vectors, and the selector test shows the same inputs give the same item ids; no second runtime and no versioned selector manifest exists | PARTIAL |
| G32.03 | Refresh, navigation, browser closure, language/theme changes and orientation changes preserve active assignments and drafts. | No assignment is written to storage; progress, the active run and code drafts persist today. The active run survives a reload and the dashboard lists runs with dates; language and theme changes do not redraw anything | NOT STARTED |
| G32.04 | Selector enforces prerequisites, verified status, objectives, difficulty, domain and environment constraints. | `selector.ts` filters on verified status, permitted concepts, blueprint difficulty strata and required codes, with tests; the bank holds twelve verified M13 and M14 items, but the assessment page uses its reviewed parts directly and no real selector assignment runs | PARTIAL |
| G32.05 | Complete assessment sets satisfy the versioned blueprint and existing grading/critical-error rules. | The selector checks the blueprint count, the permitted difficulty levels, objective coverage and no repeat, with fixture sets; it does not enforce a per-stratum minimum. The M13 and M14 assessments grade six bank items each as fixed reviewed sets | PARTIAL |
| G32.06 | Authored bank minima and provenance remain valid; generated instances do not inflate counts. | `npm run check:bank` passes in CI and `npm run report:bank` counts authored items only; the bank holds 12 of 1,025 items, so no group minimum is met | PARTIAL |
| G32.07 | Template constraints, boundary cases, reference solutions and independent oracle checks pass. | No parameterized template, parameter domain, reference oracle or boundary fixture exists | NOT VERIFIED |
| G32.08 | Selection avoids within-attempt duplication and prefers novelty across retries and runs where eligible supply permits. | `selector.test.ts` proves one assignment never repeats an id and the full novelty order with a fixture bank: unseen, then an unattempted variant of an attempted family, then the least recently seen. The selector reads the seen and attempted id lists as inputs; no run stores either list yet | PARTIAL |
| G32.09 | Exhausted, invalid or insufficient banks produce bounded, explicit recovery or blocking behavior. | The selector returns an explicit `insufficient-bank` result and the tests cover it; the reviewed M13 and M14 pages read their bank items directly, and the interface shows no selector message | PARTIAL |
| G32.10 | Retrying creates a distinct attempt and preserves prior results; an interrupted attempt resumes unchanged. | Attempt records carry their own id and attempt number, and tests keep the prior attempts; nothing stores an interrupted attempt in the app | PARTIAL |
| G32.11 | Chapter reset archives history, re-evaluates dependent mastery and preserves all software artifacts. | `resetChapterProgress` in `progress.ts` closes the open cycle for the chapter, starts the next cycle, and archives and clears current module and capstone progress for the chapter and every transitive dependent (`chapterResetScope`); unrelated progress, run history and preferences stay. The chapter page shows a confirmation that lists the affected modules and capstones, moves focus to the confirm button, returns focus on Escape or Cancel, shows the result notice and moves focus to it when the trigger is removed, and cancel leaves the record unchanged. Core tests cover the scope, archived module and capstone mastery, derived `LOCKED` status, the second reset and invalid archive references, including unknown chapter ids, unknown run ids, non-archived run ids and archived modules or capstones outside the named chapter's reset scope; jsdom and Chromium tests cover cancel, Escape, focus, confirm, the result message and the archived history after reload. The dashboard run history shows archived progress newest first with the kind, time, explicit chapter id, module passes, completed lessons, attempt scores, capstone evidence and attempts; links read the stored ids, not timestamps. Archived progress keeps the newest two entries, dropping the oldest when a new archive is recorded, and the transition refuses a record over the 1 MB import limit; archived passes require their reviewed assessments; software drafts live in a separate store and are not touched | PARTIAL |
| G32.12 | Course restart creates a new run, archives the previous run and preserves projects, history and preferences. | Settings restarts the course after a confirmation that names the archived run, moves focus to the confirm button and returns it on Escape or Cancel. Progress schema 6 archives the active run and all current module and capstone progress, closes open chapter cycles with the archived run, adds a new run id and seed and clears current mastery; run history, closed chapter cycles, run attempts, language and theme stay, and code drafts live in a separate store. The dashboard run history lists runs with their dates and archived progress newest first, with explicit chapter or run ids, module passes, completed lessons, attempt scores, capstone evidence and attempts; links read those stored ids, not timestamps, and a restart refuses a record with no active run. Core, provider, jsdom and Chromium tests cover restart, the archived run id and the archived history; archived progress keeps the newest two entries, dropping the oldest when a new archive is recorded, and the transition refuses a record over the 1 MB import limit. Archived passes require their reviewed assessments. Per-run grouping of outcomes and artifact links are not shown yet | PARTIAL |
| G32.13 | Reset cancellation, duplicate events, concurrent-tab conflicts and interrupted persistence have tested safe behavior. | The Settings restart and chapter reset confirmations move focus to the confirm button; Escape or Cancel closes the confirmation and returns focus to the trigger; a handler ref ignores a repeated call in the same tick, and a jsdom test double-clicks each confirm button in one tick. jsdom and Chromium tests cover cancel, Escape, focus movement to the confirm button and back to the trigger or result notice, and confirm for both actions. There is no concurrent-tab conflict detection or interrupted-write recovery test | PARTIAL |
| G32.14 | Additional practice targets eligible weak concepts without changing grades or bypassing mastery. | No practice selection or weak-concept policy exists | NOT STARTED |
| G32.15 | English and Spanish use equivalent assignments, rubrics, feedback and stable IDs. | Bank items carry both languages by schema; no assignment, rubric or feedback is compared across languages | NOT STARTED |
| G32.16 | Export/import and versioned migrations preserve assignments and historical evidence; incompatible versions fail visibly. | Progress schema 6 adds explicit chapter and run ids to archived module and capstone progress on top of schema 5; schema 5 added archived progress, and schema 4 added runs, an active run, chapter cycles, run attempts with assignment snapshots, and capstones with attempt history and pass evidence, with migrations from versions 1 to 5, a strict parse and round trips. Version 5 archive entries gain ids derived once from their stored chapter cycle or archived run; archived module ownership resolves colliding chapter timestamps, an unmatchable or ambiguous version 5 archive fails migration, and unknown chapter ids, unknown run ids, non-archived run ids and chapter-reset modules or capstones outside the named chapter's reset scope fail validation. Archived entries are validated for authored lessons, attempt history, reviewed assessments, pass dates, evidence and their explicit chapter or run id; at most two entries are kept, dropping the oldest when a new archive is recorded, and transitions refuse a candidate over the 1 MB import limit. The app writes runs and archives progress on restart and chapter reset, shows archived entries in the dashboard run history, and exports carry them; assignments are drawn for the reviewed M13 and M14 blueprints, and C01, C02, C03, C04, C05 and C06 are reviewed required checks-only pilots and optional D01, D02, D03, D04, D05 and D06 are reviewed pilots (ADR 0021, ADR 0022, ADR 0023, ADR 0024, ADR 0025, ADR 0026) whose passes and attempts can be exported | PARTIAL |
| G32.17 | Manual review establishes reasonable content and difficulty equivalence across representative graded variants. | No graded variant exists, so no review can run | NOT VERIFIED |
| G32.18 | Hosted and offline distributions support the same essential lifecycle without mandatory network, Workers, WASM or LLM dependencies. | The hosted and offline builds share the same app and now create, resume and restart runs with no network; no selector assignment lifecycle exists yet | PARTIAL |
| G32.19 | AMD-011 remains optional and ungraded; randomization does not affect its separation from core mastery. | `EXCEL_MODULES` stays outside `COURSE_MODULES` and `CAPSTONES`, and no selector input includes Excel; no end-to-end assertion exists | PARTIAL |
| G32.20 | End-to-end tests complete a representative course path, retry, resume, reset and restart with reproducible evidence; full curriculum assignment coverage is checked separately. | A fresh browser test passes M13 with no seed: it follows the dashboard start card and chapter assessment link, checks the open form, completes one lesson, checks all 20 self-check boxes, submits wrong and blank exact answers for 0/100 `CRITICAL_ERROR` with reference answers hidden, retries with ten exact answers for 20/20 parts and a pending pass, completes the last lesson and reads the reconciled `passedAt`; the M13 pass unlocks M14. A second test checks the locked M14 page, passes M13 through the interface, then passes M14 the same way. A third fresh M13 test checks three attempts expose reference answers only after the third; a forged-import test confirms current progress is unchanged. Dashboard tests check the next incomplete lesson link, the assessment link when all written lessons in a reviewed module are done, the empty M15 skip after an M14 pass and the clear state when no written module remains. Run start and resume, chapter reset and course restart have jsdom tests in `ProgressContext.test.tsx` and `RunControls.test.tsx`; Chromium tests cover Settings restart and chapter reset with cancel, Escape, focus, result messages, stored archive fields and archived progress in the dashboard run history after reload. Selector assignments and full curriculum coverage have no end-to-end path | PARTIAL |
| G32.21 | All existing mandatory gates and regression tests pass without weakened criteria. | The four checks pass; G01–G31 are not all passing | PARTIAL |

## G33 — Certificate of completion and minimal issuance logging (AMD-013)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G33.01 | Authoritative completion predicate prevents normal UI issuance before all mandatory work passes. | `completion.ts` holds one pure rule: all written modules + C01 to C06. `tests/e2e/completion.spec.ts` reaches it from fresh progress | PARTIAL |
| G33.02 | First completion opens the three-field name dialog; dismissal and resume work. | No dialog, pending claim state or resume action exists | NOT STARTED |
| G33.03 | Name validation supports accented and compound names and rejects unsafe input. | No name entry or validator exists | NOT STARTED |
| G33.04 | Optional Excel work has no effect on eligibility. | The predicate reads `COURSE_MODULES` and the six required `CAPSTONES` only, and `excel.test.ts` keeps the track separate; no completion test carries Excel work | PARTIAL |
| G33.05 | Approved tessellated artwork is used, with no owner or learner signature blank, no placeholder leakage and correct mathematical ornament. | The artwork file is not in the repository; the design exists only in the owner's message | NOT STARTED |
| G33.06 | English and Spanish print views have equivalent semantics and accessible text. | No print view exists | NOT STARTED |
| G33.07 | Letter landscape print-to-PDF produces one legible page; A4 fit and long names are tested. | No print view and no PDF sample exist | NOT STARTED |
| G33.08 | Secure UUID generation and canonical ID format are tested. | No certificate id generator exists | NOT PLANNED (ADR 0027) |
| G33.09 | Reprint, reload, import, language change and retry preserve the original ID, date and version. | No certificate record exists | NOT PLANNED (ADR 0027) |
| G33.10 | New completed runs receive new IDs; previous certificates and projects survive resets. | Run records, an active run, archived runs and archived progress with explicit chapter and run ids from course restart are in progress schema 6, with restart and chapter reset controls; no certificate exists | NOT PLANNED (ADR 0027) |
| G33.11 | Persistence, export/import, migration and storage failure recovery pass. | No certificate is stored, exported or migrated | NOT PLANNED (ADR 0027) |
| G33.12 | Notification requires explicit consent and sends only date, version and certificate ID. | No consent control and no notification request exist | NOT PLANNED (ADR 0027) |
| G33.13 | Vercel is the only endpoint host; server secrets and recipient are not exposed to clients. | `vercel.json` deploys the static app and no endpoint exists; the tree holds no secret | NOT STARTED |
| G33.14 | Endpoint rejects invalid methods, payloads, extra fields, injection and recipient overrides. | No endpoint exists to test | NOT STARTED |
| G33.15 | Rate limits, provider quota behavior and duplicate mitigation are tested; limitations documented. | No endpoint, idempotency state or quota record exists | NOT STARTED |
| G33.16 | Actual authorized test email arrives in the configured owner's inbox with exact permitted fields; distinguish acceptance from delivery. | No endpoint, recipient, key or owner authorization exists, and a mock test would not prove delivery | BLOCKED |
| G33.17 | Offline certificate generation has zero network requests; notification failure does not block printing or mastery. | No certificate exists in either build | NOT PLANNED (ADR 0027) |
| G33.18 | No paid dependency, upgrade, domain purchase or automatic billing is required; current plan eligibility is documented. | The tree uses no paid dependency and `vercel.json` targets the static app; plan eligibility and provider terms are not documented | PARTIAL |
| G33.19 | Certificate and log make no accreditation, independent authentication or tamper-proof claims. | No certificate text or notice exists to review | NOT PLANNED (ADR 0027) |
| G33.20 | Existing gates G01–G32 and regression tests remain intact; no weakening of grading or offline behavior. | The four checks pass; G01–G32 are not all passing | PARTIAL |
| G33.21 | Passing requirements are visible in both languages before assessment, in results and in certificate eligibility; the display uses the authoritative grading configuration. | `policy.ts` builds the numbers from `GRADING_THRESHOLD`, `MAX_SCORE`, every module and the six required capstones; `PassingPolicy` shows them in both languages on the assessment page (form and results) and the dashboard, with a component test for each language. There is no certificate eligibility screen yet, because no certificate screen exists | PARTIAL |
| G33.22 | Eligibility checklist identifies outstanding mandatory work; boundary scores below 90% fail, 90% passes when other conditions are satisfied, critical errors block passing, and optional Excel work does not affect eligibility. | `eligibility` in `policy.ts` derives five items from the completion predicate and lists outstanding module, capstone and critical-error ids; `policy.test.ts` covers 89 failing, 90 passing, a critical error, the optional capstones and a complete record, and `PassingPolicy.test.tsx` shows met and outstanding states. No checklist item links to its own work, and the certificate screen does not exist | PARTIAL |
| G33.23 | Direct PDF download creates a valid one-page Letter landscape personalized PDF; print-to-PDF remains available as a fallback. | No certificate screen, renderer or PDF encoder exists; no PDF sample exists | NOT PLANNED (ADR 0027) |
| G33.24 | Direct PNG download creates a valid 3300 × 2550 personalized PNG; visual inspection confirms readable text, correct artwork and no clipping or placeholder leakage. | No canvas renderer and no artwork file exist | NOT STARTED |
| G33.25 | PDF and PNG contain identical certificate metadata, preserve the ID across reloads and archived exports, and do not trigger notification. Verify long and accented names in both languages. | No certificate record, export or name rule exists | NOT PLANNED (ADR 0027) |
| G33.26 | Both export formats work offline with zero network requests; errors and unsupported browser download behavior are explicit; no paid service or mandatory new backend is introduced. | The offline build makes no request today; it has no certificate export, so the offline export check cannot run | NOT PLANNED (ADR 0027) |

## G34 — Pedagogical writing, narrative continuity and learner engagement (AMD-014)

| Subgate | Criterion | Evidence in this tree | Status |
|---|---|---|---|
| G34.01 | Canonical skill installed, versioned and referenced in agent instructions. | `skills/categorical-pedagogy/` holds `SKILL.md` at v1.0 and its six references; `AGENTS.md` names the path, the version and the rules that the specification wins a conflict and that the skill is development-time only | PASS |
| G34.02 | Complete content inventory maps learner-facing items to editorial review evidence. | `docs/editorial-inventory.json` covers every learner-facing item that exists: the draft lessons, the glossary terms, both UI dictionaries, the Excel slice and the visual captions; `npm run check:editorial` fails on a missing lesson entry. The other modules have no content, so the inventory cannot cover the finished course | PARTIAL |
| G34.03 | Controlled English is concise, natural and technically precise. | Every item has a passing separate-agent review: the 15 earlier items in the full sweep on 2026-12-12, lessons 2.1 and 2.2 in their own rounds, lessons 3.1 to 3.3 after their fixes, lessons 4.1 and 4.2 after their fixes, and M10.L1 and M10.L2 on 2026-12-13. The reviewers are agents, not human editors; the other modules have no content | PARTIAL |
| G34.04 | Spanish is idiomatic and semantically equivalent, with equivalent assessments and feedback. | Separate-agent reviews on 2026-12-12 covered both languages of every earlier item in several rounds. The UI-es and shared dictionary defects were fixed, and the M02, M03 and M04 reviews fixed the Spanish in lessons 2.1 to 4.2. The M10 Spanish review on 2026-12-13 fixed one Spanish practice question and two comments. No Spanish reader or certification exists | PARTIAL |
| G34.05 | Major constructions retain engineering motivation, alternatives and demonstrable improvement. | Lessons 1.1, 1.2, 2.1, 2.2, 3.1 to 3.3 and 4.1 to 4.2 have an engineering-need opening. Lesson 8.1 states the pension job and the one-large-function alternative before the definition. Lessons 9.1, 9.2, 10.1 and 10.2 open with a pension question before the formal rule. The other modules have no content | PARTIAL |
| G34.06 | Prerequisite order and conceptual continuity remain valid. | Lesson schema prerequisites, `validateCurriculum` and the content tests pass; the pass checked the order M01.L1 → M01.L2, M03.L1 → M03.L2 → M03.L3, M04.L1 → M04.L2, the M07 → M08 link, and the M13 pilot entry (no module or lesson prerequisite in M13.L1; M13.L2 needs M13.L1; M12.L2 stays as background and the concept registry keeps C-NEVER-UNIT earlier). No lesson-rank check exists for the planned concepts | PARTIAL |
| G34.07 | Definitions, notation, assumptions, equations and code contracts remain correct. | The content and provenance checks pass. The Identity and Product glossary defects and the M08.L1 type/value ambiguity were fixed, and separate-agent reviews passed every item. The M10 reviews fixed an overbroad extra-field sentence and a JSON typing comment; the exact code compiles and the 11 tests pass. The other modules have no content | PARTIAL |
| G34.08 | Diagrams, captions, code and prose agree; dynamic media retain accessible equivalents. | The composition visual reads one typed model and has 9 tests, and the lessons carry static text alternatives. The caption now matches the step states and passed the final review. No microvideo exists | PARTIAL |
| G34.09 | Hints and feedback explain errors without prematurely revealing answers. | The lessons have no hint field; the practice answers sit behind Show answer. No check enforces a hint rule. The M01.L2 exercise prompt and its accepted forms now agree | PARTIAL |
| G34.10 | Sources, licenses and fictional-domain labels remain accurate and traceable. | `sources/manifest.json` holds every record with its licence and hash, `validate:provenance` passes, and the fixtures are labelled fictional (R-A03). No published domain formula exists whose label could be checked (R-K07) | PARTIAL |
| G34.11 | All changed executable examples and assessment oracles pass applicable verification. | The exact M09.L1 and M09.L2 examples compiled with TypeScript 7.0.2, and the seven L2 tests pass. The exact M10.L1 and M10.L2 examples also compiled, and the 11 product and record tests pass. The page has no browser compiler (OI-035), and no automated check executes the lesson code | PARTIAL |
| G34.12 | Existing IDs, progress and optional-material status are preserved or migrated correctly. | Lesson ids, exercise ids and answers are unchanged; progress schema 6 migrates versions 1 to 5 with tests, version 4 adds an empty archive, version 5 archived entries gain explicit chapter and run ids derived once from stored cycles and runs, and old version 3 capstone passes become empty attempt lists that the shared gate rejects; the Excel track stays separate and ungraded. Historical eligibility and the certificate are not built | PARTIAL |
| G34.13 | Manual editorial review identifies no unresolved material defects; reviewer identity/type and scope are recorded. | Separate-agent reviews on 2026-12-12 covered every earlier learner-facing item and recorded the reviewer type and scope. The earlier rounds found material defects in 13 items; after the fixes, the final sweeps passed those items. Lessons 3.1 to 3.3 each had a first-round review with five material defects. Lesson 4.1 had six and lesson 4.2 had nine; all were fixed. A post-fix verification passed 4.1 and found two more technical defects in 4.2; both were fixed and passed a second verification. M10.L1 and M10.L2 had two separate reviews on 2026-12-13 with eight material defects in total; all were fixed, and the post-fix recheck passed. The reviewers are agents, not people, and share the conversation, so the review is not human or blind. Minor notes remain and are not material | PASS |
| G34.14 | No runtime AI dependency, paid service or unauthorized architectural change is introduced. | The tree holds no LLM, provider SDK, API key or paid service, and `package.json` gains no runtime dependency for the skill; the skill is seven Markdown files | PASS |
| G34.15 | All applicable G01–G33 and existing regression checks pass without weakened criteria. | The four checks pass; G01–G33 are not all passing | PARTIAL |

## What this means for content

Lessons 1.1, 1.2, 2.1, 2.2, 3.1, 3.2, 3.3, 4.1, 4.2, 8.1, 9.1, 9.2, 10.1 and 10.2 are
pending drafts. `docs/CURRENT-STATE.md` gives the reference count. The provenance pipeline exists:
the manifest and snapshots, `npm run validate:provenance`, the weekly monitor job and the Sources
panel in both languages. The modules without content stay on hold until each claim has a source
record, because AMD-002 requires the record before the text, not a citation after it.
