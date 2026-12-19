# ADR 0024 — D04 optional capstone uses the same checks-only pilot gate

Date: 2026-12-19
Status: Accepted
Owner decision: 2026-12-19, owner asked the agent to author and register D04 with the same
checks-only pilot format as C01–C06 and D01–D03.

## Context

C01 through C06 are reviewed required checks-only capstone pilots under ADR 0015 to ADR 0020.
D01, "Claims and reserve pipeline", D02, "Bond cash-flow and duration engine", and D03,
"Double-entry ledger balancing", are the first three reviewed optional domain capstones under
ADR 0021, ADR 0022 and ADR 0023. D04, "Seeded simulation and regression", is the fourth optional
domain capstone and opens after M13 and M14. Until this decision it had no authored brief or
reviewed assessment, so its workspace stayed review-pending and recorded no pass. The browser
still has no TypeScript compiler or execution sandbox (ADR 0014).

The owner asked the agent to author and register D04 with the same checks-only pilot format:
matching English and Spanish briefs, reference tests, browser coverage and updated docs.

## Decision

1. Register D04 as a **reviewed optional pilot** with five parts, four five-point rubric
   criteria and two exact-answer checks per part. The answers and derivations follow the
   synthetic 2026-12-19 brief for the fictional Fernhill seeded simulation and regression
   engine, with a readonly simulation request, parse result, sample summary, observation, batch
   result, regression fit, regression result, study summary and result model, strict request
   validation and normalization, a deterministic two-channel generator with weight cycling,
   summary statistics, observation batch validation, linear regression fit with scaled rounded
   diagnostics, prediction and a combined study summary.
2. Reuse the **checks-only gate** from ADR 0015 without change. The engine checks the ten exact
   answers, the five evidence fields, the capstone notes (within the 2,000-character limit) and
   the three-attempt limit. The rubric remains a self-check guide and adds no points. The
   browser does not compile or execute the project.
3. State the limit in both languages on the capstone page (through the shared reviewed notice)
   and in both briefs. The learner runs `npx tsc --noEmit` and their own tests and records the
   commands and results in the evidence notes.
4. Record the review as an owner-delegated author review dated 2026-12-19 (not a
   separate-agent or human review, and not Spanish certification) with the scope, reference
   checks and remaining limits in `docs/capstones/D04-review.md`.
5. Keep the two other optional domain capstones D05 and D06 review-pending. All six required
   capstones (C01 to C06) and optional D01, D02, D03 and D04 now have reviewed assessments;
   course completion remains unreachable because modules other than M13 and M14 have no
   reviewed assessment and cannot pass. (Later status: optional D05 was reviewed under ADR
   0025; only optional D06 remains review-pending.)

## Consequences

- Optional D04 opens after M13 and M14 pass. The workspace stores D04 drafts, records failed
  attempts and a pass with exact answers and notes, and records the D04 workspace pass with
  reload persistence.
- A D04 pass is evidence of the exact answers and written notes, not proof that the learner's
  simulation and regression library, tests or TypeScript project compiles or passes. D04 is
  fictional; its synthetic generator is not a real random-number standard and is not suitable
  for security or unbiased sampling. D04 makes no real simulation, statistical, regression,
  forecasting, scientific or financial decision or advice.
- The registry now holds ten reviewed assessments (C01 through C06, D01, D02, D03 and D04),
  content tests pin all ten D04 answers and the pilot part shape/leak checks, and the focused
  D01/D02/D03/D04 smoke test covers D04 locked until M13 and M14, opening after the
  prerequisites, source and notes draft persistence, blank-notes refusal, a wrong-answer
  critical error, a passing variant 2 attempt, reload persistence, 390 px fit and the open D05
  workspace refusing a pass as review-pending on Chromium (45.7s). The full Chromium, Firefox
  and WebKit suites were not rerun for D04. (Later status: the registry holds eleven reviewed
  assessments after D05; the focused D01/D02/D03/D04/D05 smoke test passed on Chromium (45.1s)
  under ADR 0025, and only optional D06 remains review-pending.)
- Browser compilation and isolated execution remain governed by ADR 0014 and OI-006/OI-007.
- OI-041 stays open for the remaining optional domain capstone D06 and for the missing
  reviewed assessments in the other modules; its D04 blocker is resolved. (Later status:
  optional D05 was reviewed under ADR 0025; its D05 blocker is resolved.)

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
