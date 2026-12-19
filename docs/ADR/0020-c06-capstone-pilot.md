# ADR 0020 — C06 capstone uses the same checks-only pilot gate

Date: 2026-12-18
Status: Accepted
Owner decision: 2026-12-18, owner asked the agent to author and register C06 with the same
checks-only pilot format as C01–C05.

## Context

C01, C02, C03, C04 and C05 are reviewed checks-only capstone pilots under ADR 0015, ADR 0016,
ADR 0017, ADR 0018 and ADR 0019. C06, "Complete offline actuarial SPA", is the sixth and last
required pension capstone and opens after C05. Until this decision it had no authored brief or
reviewed assessment, so its workspace stayed review-pending and recorded no pass. The browser
still has no TypeScript compiler or execution sandbox (ADR 0014).

The owner asked the agent to author and register C06 with the same checks-only pilot format:
matching English and Spanish briefs, reference tests, browser coverage and updated docs.

## Decision

1. Register C06 as a **reviewed pilot** with five parts, four five-point rubric criteria and two
   exact-answer checks per part. The answers and derivations follow the synthetic 2026-12-18
   brief for the fictional Larkspur offline actuarial workbench, with trusted C04/C05 case
   rows, a versioned workspace model, reducer and selectors, strict import issues, version 1
   migration, canonical export, bilingual accessible UI, storage fallback and offline builds.
2. Reuse the **checks-only gate** from ADR 0015 without change. The engine checks the ten exact
   answers, the five evidence fields, the capstone notes (within the 2,000-character limit) and
   the three-attempt limit. The rubric remains a self-check guide and adds no points. The
   browser does not compile or execute the project.
3. State the limit in both languages on the capstone page (through the shared reviewed notice)
   and in both briefs. The learner runs `npx tsc --noEmit`, their own tests, `npm run build`
   and `npm run build:offline` and records the commands and results in the evidence notes.
4. Record the review as an owner-delegated author review dated 2026-12-18 (not a
   separate-agent or human review, and not Spanish certification) with the scope, reference
   checks and remaining limits in `docs/capstones/C06-review.md`.
5. Keep the six optional domain capstones D01 to D06 review-pending. All six required
   capstones (C01 to C06) now have reviewed assessments; course completion remains unreachable
   because modules other than M13 and M14 have no reviewed assessment and cannot pass. (Later
   status: optional D01 was reviewed under ADR 0021, optional D02 under ADR 0022, optional D03
   under ADR 0023, optional D04 under ADR 0024 and optional D05 under ADR 0025; only optional
   D06 remains review-pending.)

## Consequences

- C06 opens after C05 passes; C05 opens after C04 passes; C04 opens after C03 passes; C03 opens
  after C02 passes; C02 opens after C01 passes; C01 opens after M13 and M14 pass. The workspace
  stores C06 drafts, records failed attempts and a pass with exact answers and notes, and
  records the C06 workspace pass with reload persistence.
- A C06 pass is evidence of the exact answers and written notes, not proof that the learner's
  offline SPA, tests, persistence or offline builds compile or pass.
- The registry now holds six reviewed assessments (C01 through C06), content tests pin all six
  sets of exact answers and the pilot part shape/leak checks, and the combined C01 through C06
  smoke test covers C06 locked until C05, opening after C05, source draft persistence,
  blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt and reload
  persistence on Chromium (55.0s) and WebKit (1.1m); the full Chromium suite passed on the
  C01 through C06 tree (54 passed, 5.9m).
- Browser compilation and isolated execution remain governed by ADR 0014 and OI-006/OI-007.
- OI-041 stays open for the remaining optional domain capstone D06 after optional D01, D02,
  D03, D04 and D05 were reviewed under ADR 0021, ADR 0022, ADR 0023, ADR 0024 and ADR 0025,
  and for the missing reviewed assessments in the other modules; its C06 blocker is resolved,
  and C06 no longer blocks course completion.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
