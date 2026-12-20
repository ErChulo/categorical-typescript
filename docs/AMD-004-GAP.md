# AMD-004 gap matrix

Baseline: AMD-004 revision 1.0, gate G24. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-L01 to R-L14 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-10 at commit `8fce8b4`.
Updated 2026-12-17: the Chromium Playwright suite now includes three tests in
`tests/e2e/workbench.spec.ts` for a populated predicate card at 1440, 390 and 320 px widths
(long identifiers at all three widths; touch taps, 44 px controls and alert wrapping at 390
and 320 px). Updated 2026-12-19: the responsive suite has 25 tests (15-size matrix across 18
routes in English and Spanish, light and dark; composition panel keyboard, pointer and touch
checks through the dev-only harness; drawer, resize, state and reduced-motion tests) and the
hosted-vs-offline layout comparison is in `tests/offline/offline-layout.spec.ts`. The full
suites passed 62/62 in Chromium (7.2m), Firefox (15.5m) and WebKit (12.5m) on 2026-12-19
(Firefox and WebKit ran alongside each other).

## Summary

- 43 course modules and 12 capstones are listed; 2 lessons are authored, both about the shell.
- At the 2026-12-10 baseline the requirements workbench stored two of seven stages: the
  requirement text and its annotations.
- The core holds the canonical diagram IR for six model kinds, with 36 fixture tests. There was
  no diagram editor or browser compiler, and the Playwright suite did not exist.
- 2 of 14 subgates have evidence: G24.03 (the fixtures pass) and G24.13 (the four checks pass).
  Every other subgate is `NOT VERIFIED`.
- Every approved decision is recorded: ADR 0008 (IR), 0009 (rendering), 0010 (generation limits),
  0012 (language and kind), 0013 (reassessment).

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G24.01 | Lessons 1.1 and 1.2 (`apps/web/src/content/lessons/`), text and commands only | A diagram in lesson 1.1, a graded visual exercise, a worked spec-to-code example | D02 rewrite of 1.1; needs the schema extension (ADR 0012) and a source record for the diagram claim (AMD-002) |
| G24.02 | `docs/CURRICULUM-COVERAGE.md` section 9 lists the 15 techniques and the module for each | Lesson, exercise and test for each technique | Author content module by module; the matrix is a plan, not evidence |
| G24.03 | `packages/course-core/src/diagram.ts`: versioned IR for typed graph, commutative diagram, string diagram, entity relationship, state machine and functor. `diagram.test.ts` has 36 fixtures | Natural-transformation and adjunction documents, which arrive with M24 and M30; no editor draws the IR yet | Add each model kind with its fixtures when its module is written |
| G24.04 | `WorkbenchPage.tsx` edits text and annotations; `tests/e2e/workbench.spec.ts` has three Chromium tests for a populated predicate card at 1440, 390 and 320 px widths; styling has both themes | Graph editor, keyboard editing, undo/redo, accessible text view and browser tests for the diagram editor | ADR 0009 (React Flow plus SVG), then editor tests and Playwright coverage for the diagram editor (OI-031) |
| G24.05 | `docs/TYPESCRIPT-VERSIONS.md` pins the compiler; `npm run verify:version` guards the pin | Compiler in the browser (OI-006), IR-to-TypeScript generator, compile fixtures | OI-006 before the generation phase (D03) |
| G24.06 | `staleAnnotations` links a term to the two requirement texts, with a test | Diagram, code and test links, and an end-to-end fixture | Follows the IR and the generator |
| G24.07 | `packages/course-core/src/grading.ts` grades five written parts with a self-mark | Structural grading, equivalence rules, an explicit indeterminate result | Follows the IR |
| G24.08 | `APPROVED_DOMAINS` lists the seven domains in `content.ts` | One verified example per domain with provenance and assumptions | Content work; needs a source record per claim |
| G24.09 | Two lessons carry both languages in one file | Bilingual labels, feedback and assessment for visual work | Follows the editor |
| G24.10 | `npm run build:offline` writes one self-contained HTML file | Visual editing, grading, generation and export inside that file, with network off | Follows the features; test with network and Workers disabled |
| G24.11 | The diagram document schema is versioned and strict: an unknown version, an extra field and a malformed id are rejected, and a JSON round trip keeps the verdict. Progress export and import are strict and tested | A diagram export and import in the app, and a migration for a later schema version | Add the export with the workbench, then a migration test |
| G24.12 | `sources/manifest.json` holds 16 GNU shell records with hashes | A category theory record and a TypeScript record, with locators | Source retrieval, then a manifest record; also blocks G22.01 |
| G24.13 | The four checks passed at `59d3491` and on CI runs 48648859417 and 48652623125 | Diagram, editor, browser and offline suites | Grows with each phase; must never weaken an earlier gate |
| G24.14 | Nothing | An independent audit with commit, commands, exit codes and limits | Last, after all other subgates have evidence |

## Dependency chain

1. The language and kind extension (ADR 0012) and the progress reassessment rule (ADR 0013).
2. Canonical IR with fixtures (ADR 0008), pure core.
3. Visual workbench (ADR 0009), plus the Playwright harness across three browsers.
4. Compiler in the browser (OI-006), then generation (ADR 0010).
5. Structural grading and equivalence rules.
6. Bilingual content: lesson 1.1, then one example per approved domain.
7. Offline and JSON round-trip proof, then the audit.

## Rules this file obeys

- A row is not `PASS` because a document describes the work. Only a command with its exit code, a
  named test, or an inspectable artifact counts.
- A test that greps for colour is not evidence of token classification (AMD-005 §4 says the same
  for its own gate).
- Layout never changes semantics, so a rendering test cannot stand in for a semantic fixture.
