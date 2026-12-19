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

Success: the learner completes the modules, passes the module assessments (90/100, no critical
error) and builds the capstone projects. Nothing reaches PASSED without assessment evidence.
This is the product goal. The current build is an early slice; Capabilities and Constraints lists
what exists today.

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
- Modules unlock in a prerequisite chain. Lessons can be marked complete before an assessment
  runs; a module cannot pass without a graded attempt.
- The course is self-study. No instructor sets the pace and no group reports exist.
- The owner specification is SPEC-v1. Owner amendments AMD-001 to AMD-014 take precedence over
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
- TypeScript is pinned to 7.0.2. A version manifest, feature inventory, bilingual version panel,
  version consistency check and documented upgrade procedure exist (AMD-001, gate G21). The
  browser compiler and per-exercise version overrides are not built (OI-006, OI-035).
- Content must be source-grounded (G22) and each exercise classified (G23). The provenance
  pipeline exists with versioned source records, local snapshots and lesson references. Later
  unpublished content stays on hold (OI-014) until each claim has a source record.
- Authored content: 22 draft lessons across modules 01, 02, 03, 04, 08, 09, 10, 11, 12, 13 and 14.
  All authored lessons are pending drafts, not published. Modules 13 and 14 have the only
  reviewed assessments and module pass gates. M13 is the pilot entry with no module prerequisite;
  M14 requires M13 passed. Each reviewed module also requires its authored lessons complete.
  Draft assessments record practice attempts only and cannot unlock a module (R-J14). Reference
  answers appear only after a pass or three attempts. Each reviewed M13/M14 assessment opens one
  stored selector assignment (six verified bank items) before the form, reuses it on reload and
  closes it on submit; practice sets draw three verified non-graded items and store no grades.
  No human review or Spanish certification is claimed. The workbench stores a requirement and annotations. No TypeScript laboratory,
  execution sandbox, diagram editor or typed requirements model exists yet.
- A capstone workspace is reachable at `/:lang/capstone/:capstoneId`. The pilot entry C01 opens
  after the reviewed pilot modules M13 and M14 pass; C02 opens after C01, C03 opens after C02,
  C04 opens after C03, C05 opens after C04, C06 chains after C05, and the optional domain
  projects open after the same reviewed pilot modules. The
  workspace stores TypeScript source and evidence notes as `<id>.PROJECT` and `<id>.NOTES`
  drafts in the existing code store, so reload and export preserve them. `CapstonePage` opens
  the reviewed C01 through C06 pilots and the optional D01, D02, D03 and D04 pilots after their prerequisites. C01
  through C06 are the six reviewed required capstone projects and D01, D02, D03 and D04 are the first four
  reviewed optional domain pilots (ADR 0015, ADR 0016, ADR 0017, ADR 0018, ADR 0019, ADR 0020, ADR 0021, ADR 0022, ADR 0023, ADR 0024):
  `docs/capstones/` holds matching English and Spanish briefs, acceptance criteria and
  owner-delegated author review records (not separate-agent or human review, and not Spanish
  certification);   `CAPSTONE_ASSESSMENTS` holds all ten five-part assessments with 20 self-check
  rubric criteria and 10 exact-answer checks each. The pilots
  use a checks-only gate: the browser checks the exact answers, five part evidence fields and
  notes, and does not compile or run the learner's TypeScript project; the briefs and page tell
  learners to run `npx tsc --noEmit` and their own tests and record the results in notes.
  Progress schema 6 stores capstone attempt history and
  pass evidence, and one shared core gate (`capstoneGateProblems`) is read by the pass
  transition, import validation and storage. A pass requires a reviewed
  `CapstoneAssessmentDefinition`, a stored passing capstone attempt for that capstone, passed
  prerequisites, a pass date not before the record, the prerequisite passes or the passing
  attempt, and non-blank evidence within the raw 2000-character schema limit; whitespace padding
  cannot bypass the limit, and copied module attempts or wrong part sets fail.
  `ProgressProvider.submitCapstoneAttempt` recomputes reviewed exact answers, records the attempt
  with `addCapstoneAttempt`, and when the attempt passes calls `markCapstonePassed` with the
  evidence in the same step; if the pass gate refuses, no attempt or pass is stored. A capstone
  with no reviewed assessment keeps the evidence-only `submitCapstone` path, which calls
  `markCapstonePassed` without a second prerequisite check. `AssessmentPage` and
  `CapstonePage` share one reviewed five-part form and attempt history
  (`ReviewedAttempt.tsx`), which grades only on submit and renders no part score or credit before
  an attempt is stored. The other 2 capstones (optional D05 and D06) stay review-pending with no
  briefs or assessments, so an attempt there shows the refusal (`Capstone D05 has no reviewed
  capstone assessment.`, or the matching capstone id) and stores nothing. TypeScript cannot run
  in the browser build (OI-006, OI-035), so Run is disabled. Course completion cannot be reached
  in the app yet because modules other than M13 and M14 have no reviewed assessment and cannot
  pass, even though all six required capstone pilots are reviewed (OI-026, OI-041). Certificates
  are not built.
- Progress storage is IndexedDB, with a `localStorage` fallback and memory as the last resort
  (ADR 0006). The gated core mutations (attempts, lessons, module passes, runs, cycles, run
  attempts, archives and capstone attempts and passes), import, export/import round trips,
  storage load and save, fallback mirror reads, preview gating and reference-answer unlock share
  strict shape and semantic validation and reject forged or inconsistent records. Progress
  schema 6 adds explicit chapter and run ids to archived entries and migrates version 5 records by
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
   prerequisites gate a module pass. Reference answers and previews stay locked until their
   conditions hold. Local checks reject forged or inconsistent records, and the product states
   their client-side limits plainly.

## Accessibility & Inclusion

Keyboard focus is visible, every control has a label, and status is never shown by colour alone
(R-C04). Dark and light themes must meet contrast requirements, and reduced motion is respected
(R-C03). Spanish text must not clip at any supported width (R-C05). Automated WCAG AA contrast and DOM
checks pass in Chromium, Firefox and WebKit (`tests/e2e/a11y.spec.ts`, `docs/A11Y-AUDIT.md`,
`docs/CROSS-BROWSER.md`), and mobile text-fit checks cover 320 px and 390 px in both languages
(`tests/e2e/text-fit.spec.ts`). The full audit (G18) remains open pending a physical
screen-reader pass.
