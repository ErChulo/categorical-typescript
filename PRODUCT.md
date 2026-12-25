# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers who already write code and are moving into defined-benefit pension or insurance
software work. They study alone, at their own pace, in English or Spanish. They need the domain
(actuarial rules, money, periods), the language discipline (types, functional programming) and the
modelling instrument (category theory) in one path, because their work asks for all three at once.

Not a beginner audience: the course starts at the shell but expects a working developer.

## Product Purpose

Teach TypeScript, functional programming, type theory and applied category theory as one skill, so
the learner can turn a written business rule into typed, tested code. The path starts at the
terminal and ends with a working actuarial software project.

Success: the learner completes the modules, passes the module assessments (10 of 10
exact answers) and builds the capstone projects. Nothing reaches PASSED without assessment evidence.
Capabilities and Constraints lists what exists today.

## Positioning

A single bilingual path that ties type-level thinking and category theory to pension and insurance
code, with citations tied to versioned source records and local snapshots. The neighbour products
either teach category theory with no domain, or teach the domain with untyped code. This one
refuses both, and it keeps the learner's data local: no account, no LLM, no telemetry, works
offline.

## Operating Context

- A hosted static single-page application is the first delivery form. The single offline HTML file
  is the fallback for offices with no internet. New content ships on the web first.
- Learners work in restricted offices: no external API, no runtime CDN, no sign-in.
- Progress lives in the browser. A learner may move between the hosted site and the offline file,
  so export and import must stay compatible.
- Every written lesson is open. Prerequisites gate the pass of a module or a capstone. A module
  cannot pass without a graded attempt.
- The course is self-study. No instructor sets the pace and no group reports exist.
- The original specification, SPEC-v1, is lost; `docs/REQUIREMENTS.md` is the baseline. Owner amendments AMD-001 to AMD-014 take precedence over
  it where they conflict.

## Capabilities and Constraints

- 43 modules in eight phases, then 12 capstones: six required pension projects and six optional
  domain projects.
- Seven approved application domains only: defined-benefit pensions, insurance, finance,
  accounting, statistical analysis, database theory, physics.
- English and Spanish are required to carry equal meaning in content, navigation and settings.
  The shell, settings and authored lessons are bilingual; full content parity awaits the remaining
  modules.
- All domain data is synthetic and all business rules are fictional and labelled. The product is
  not a certified actuarial system and must not claim to be.
- No backend, no LLM, no API key, no provider SDK, no telemetry, no runtime CDN.
- Lesson bodies are versioned JSON in a strict schema, checked at build time and at app start.
- TypeScript is pinned to 7.1.2. A version manifest, feature inventory, bilingual version panel,
  version consistency check and documented upgrade procedure exist (AMD-001, gate G21). The
  workbench loads the pinned compiler in the page (ADR 0030). Version overrides for one exercise are not
  built.
- Content must be source-grounded (G22) and each exercise classified (G23). The provenance
  pipeline exists with versioned source records, local snapshots and lesson references. A new
  claim needs a source record first.
- Authored content: 87 draft lessons across modules 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42 and 43.
  Each of these modules has one assessment. Agents wrote all of it. A second agent
  reviewed it. No human review or Spanish certification is claimed.
- An assessment has five parts and 10 exact answers. A pass needs 10 of 10 and written evidence in
  each part. A learner has three attempts for each cycle. Practice sets store no grades.
- Course completion = all written modules + C01 to C06, and it is reachable. No certificate exists.
- All 12 capstones have a brief in both languages on their page, also offline, and an assessment. A
  pass means: answers checked, code not verified. C01 has a test file for download.
- The workbench has seven stages: requirement, annotations, predicates, model, types, functions and
  tests. The hosted page can load the TypeScript compiler, check the program and run it in a sandbox
  (ADR 0030). The offline file cannot. Lessons, assessments and capstones run no TypeScript in the page.
- Progress storage is IndexedDB, with a `localStorage` fallback and memory as the last resort
  (ADR 0006). The gated core mutations (attempts, lessons, module passes, runs, cycles, run
  attempts, archives and capstone attempts and passes), import, export/import round trips,
  storage load and save, fallback mirror reads, reference-answer unlock share
  strict shape and semantic validation and reject forged or inconsistent records. Progress
  schema 7 adds the waived prerequisites and the earlier practice of a learner from an older course
  revision. Schema 6 adds explicit chapter and run ids to archived entries and migrates version 5 records by
  deriving each id once from its stored chapter cycle or archived run; colliding chapter cycle
  timestamps resolve by archived module ownership, and a missing or ambiguous match fails
  migration. Version 4 records migrate with an empty archive, version 3 capstone passes migrate
  with an empty attempt list that the shared gate rejects, and versions 1 and 2 migrate to
  empty capstones. Archived chapter ids, archived run ids, non-archived run ids and chapter-reset
  module and capstone scope are validated. The static client bundles answers and runs every check
  in the browser: it stops invalid states and casual tampering, but it cannot stop a user who
  controls the client from reading bundled answers or building a fully consistent forged record.
  No backend or tamper-proof guarantee is claimed. The dashboard run history shows archived
  progress from chapter resets and course restarts with the explicit chapter or run id,
  module passes, completed lessons, attempts, capstone evidence and attempt scores; links use
  those stored ids, not timestamps.
- No gate passes in full; `docs/ACCEPTANCE-GATES.md` gives each subgate.

## Brand Commitments

- Name: Categorical TypeScript. Subtitle: "From Natural Language to Executable Code through
  Category Theory", with the Spanish form "Del lenguaje natural al código ejecutable mediante la
  teoría de categorías".
- Voice: direct, concrete, honest about limits. State what a check did not verify.
- The fiction label on domain content is permanent.

## Evidence on Hand

None. There are no testimonials, customers, case studies, benchmarks, pricing, licences, press or
deployment records. Future work must not invent them.

The only evidence available is the repository itself: the curriculum graph, the lesson files, the
requirements register, the gate register and the amendments. `docs/CURRENT-STATE.md` gives the
current counts.

## Product Principles

1. The learner must be able to say what a command, type or rule does before using it.
2. Every claim about TypeScript traces to an official source, and every exercise says whether it is
   adapted or original. Never invent an attribution.
3. Synthetic data and fictional rules are labelled as such, always. Never present a fictional rule
   as law or as a certified calculation.
4. The product works offline, keeps data local, and never hides a failure behind a blank screen.
5. Bilingual parity is a requirement of the content model, not a translation pass at the end.
6. Progress is earned. Reviewed assessment evidence, complete authored lessons and passed
   prerequisites gate a module pass. Reference answers stay locked until a pass or
   three attempts. Lessons and previews are open. Local checks reject forged or inconsistent records, and the product states
   their client-side limits plainly.

## Accessibility & Inclusion

Keyboard focus is visible, every control has a label, and status is never shown by colour alone
(R-C04). Dark and light themes must meet contrast requirements, and reduced motion is respected
(R-C03). Spanish text must not clip at any supported width (R-C05). Automated WCAG AA contrast and DOM
checks pass in Chromium, Firefox and WebKit (`tests/e2e/a11y.spec.ts`, `docs/A11Y-AUDIT.md`,
`docs/CROSS-BROWSER.md`), and mobile text-fit checks cover 320 px and 390 px in both languages
(`tests/e2e/text-fit.spec.ts`). The full audit (G18) remains open pending a physical
screen-reader pass.
