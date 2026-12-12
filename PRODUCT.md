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

## Positioning

A single bilingual path that ties type-level thinking and category theory to pension and insurance
code, with every claim traced to an official source. The neighbour products either teach category
theory with no domain, or teach the domain with untyped code. This one refuses both, and it keeps
the learner's data local: no account, no LLM, no telemetry, works offline.

## Operating Context

- A hosted static single-page application is the first delivery form. The single offline HTML file
  is the fallback for offices with no internet. New content ships on the web first.
- Learners work in restricted offices: no external API, no runtime CDN, no sign-in.
- Progress lives in the browser. A learner may move between the hosted site and the offline file,
  so export and import must stay compatible.
- Modules unlock in a prerequisite chain. Lessons can be marked complete before an assessment
  runs; a module cannot pass without a graded attempt.
- The course is self-study. No instructor sets the pace and no group reports exist.
- The owner specification is SPEC-v1. Three owner amendments (AMD-001, AMD-002, AMD-003) take
  precedence over it where they conflict.

## Capabilities and Constraints

- 43 modules in eight phases, then 12 capstones: six required pension projects and six optional
  domain projects.
- Seven approved application domains only: defined-benefit pensions, insurance, finance,
  accounting, statistical analysis, database theory, physics.
- English and Spanish carry equal meaning in content, navigation and settings.
- All domain data is synthetic and all business rules are fictional and labelled. The product is
  not a certified actuarial system and must not claim to be.
- No backend, no LLM, no API key, no provider SDK, no telemetry, no runtime CDN.
- Lesson bodies are versioned JSON in a strict schema, checked at build time and at app start.
- TypeScript is pinned to an exact version. A version manifest, a feature inventory and an upgrade
  procedure are required (G21) and not built yet.
- Content must be source-grounded (G22) and each exercise classified (G23). The provenance
  pipeline exists, so lesson 1.3 and later content stay on hold (OI-014) until each claim has a
  source record.
- Published content: module 01 lessons 1.1 and 1.2, module 02 lessons 2.1 and 2.2, module 03 lessons
  3.1 to 3.3, and module 08 lesson 8.1. The assessment screen stores practice
  attempts but cannot unlock a module while the items are drafts. The workbench stores a
  requirement and annotations. No TypeScript laboratory, execution sandbox, diagram editor or
  typed requirements model.
- Progress storage is IndexedDB, with a `localStorage` fallback and memory as the last resort
  (ADR 0006).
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

## Accessibility & Inclusion

Keyboard focus is visible, every control has a label, and status is never shown by colour alone
(R-C04). Dark and light themes must meet contrast requirements, and reduced motion is respected
(R-C03). Spanish text must not clip at any supported width (R-C05). The full accessibility audit
(G18) is open.
