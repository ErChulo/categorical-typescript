# ADR 0025 — D05 optional capstone uses the same checks-only pilot gate

Date: 2026-12-19
Status: Accepted
Owner decision: 2026-12-19, owner asked the agent to author and register D05 with the same
checks-only pilot format as C01–C06 and D01–D04.

## Context

C01 through C06 are reviewed required checks-only capstone pilots under ADR 0015 to ADR 0020.
D01, "Claims and reserve pipeline", D02, "Bond cash-flow and duration engine", D03,
"Double-entry ledger balancing", and D04, "Seeded simulation and regression", are the first
four reviewed optional domain capstones under ADR 0021, ADR 0022, ADR 0023 and ADR 0024. D05,
"Relational integrity engine", is the fifth optional domain capstone and opens after M13 and
M14. Until this decision it had no authored brief or reviewed assessment, so its workspace
stayed review-pending and recorded no pass. The browser still has no TypeScript compiler or
execution sandbox (ADR 0014).

The owner asked the agent to author and register D05 with the same checks-only pilot format:
matching English and Spanish briefs, reference tests, browser coverage and updated docs.

## Decision

1. Register D05 as a **reviewed optional pilot** with five parts, four five-point rubric
   criteria and two exact-answer checks per part. The answers and derivations follow the
   synthetic 2026-12-19 brief for the fictional Oakhollow relational integrity engine, with a
   readonly department, employee and assignment registry model, strict plain-object employee
   row parsing and normalization, primary and composite unique key validation, foreign-key and
   department budget checks, restricted or cascading delete planning, and a registry audit.
2. Reuse the **checks-only gate** from ADR 0015 without change. The engine checks the ten exact
   answers, the five evidence fields, the capstone notes (within the 2,000-character limit) and
   the three-attempt limit. The rubric remains a self-check guide and adds no points. The
   browser does not compile or execute the project.
3. State the limit in both languages on the capstone page (through the shared reviewed notice)
   and in both briefs. The learner runs `npx tsc --noEmit` and their own tests and records the
   commands and results in the evidence notes.
4. Record the review as an owner-delegated author review dated 2026-12-19 (not a
   separate-agent or human review, and not Spanish certification) with the scope, reference
   checks and remaining limits in `docs/capstones/D05-review.md`.
5. Keep the remaining optional domain capstone D06 review-pending. All six required capstones
   (C01 to C06) and optional D01, D02, D03, D04 and D05 now have reviewed assessments; course
   completion remains unreachable because modules other than M13 and M14 have no reviewed
   assessment and cannot pass.

## Consequences

- Optional D05 opens after M13 and M14 pass. The workspace stores D05 drafts, records failed
  attempts and a pass with exact answers and notes, and records the D05 workspace pass with
  reload persistence.
- A D05 pass is evidence of the exact answers and written notes, not proof that the learner's
  relational integrity library, tests or TypeScript project compiles or passes. D05 is
  fictional; its registry, identifiers, budgets, salaries and hours are synthetic course data,
  not real database, human-resources, payroll, budgeting, audit, accounting, financial, legal,
  regulatory or compliance data, advice or a real tool.
- The registry now holds eleven reviewed assessments (C01 through C06, D01, D02, D03, D04 and
  D05), content tests pin all ten D05 answers and the pilot part shape/leak checks, and the
  focused D01/D02/D03/D04/D05 smoke test covers D05 locked until M13 and M14, opening after the
  prerequisites, source and notes draft persistence, blank-notes refusal, a wrong-answer
  critical error, a passing variant 2 attempt, reload persistence, 390 px fit and the open D06
  workspace refusing a pass as review-pending on Chromium (45.1s). The full Chromium, Firefox
  and WebKit suites were not rerun for D05.
- Browser compilation and isolated execution remain governed by ADR 0014 and OI-006/OI-007.
- OI-041 stays open for the remaining optional domain capstone D06 and for the missing reviewed
  assessments in the other modules; its D05 blocker is resolved.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
