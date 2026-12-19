# ADR 0026 — D06 optional capstone uses the same checks-only pilot gate

Date: 2026-12-19
Status: Accepted
Owner decision: 2026-12-19, owner asked the agent to author and register D06 with the same
checks-only pilot format as C01–C06 and D01–D05.

## Context

C01 through C06 are reviewed required checks-only capstone pilots under ADR 0015 to ADR 0020.
D01, "Claims and reserve pipeline", D02, "Bond cash-flow and duration engine", D03,
"Double-entry ledger balancing", D04, "Seeded simulation and regression", and D05, "Relational
integrity engine", are the five reviewed optional domain capstones under ADR 0021 to ADR 0025.
D06, "Dimensional mechanics and thermodynamics", is the sixth and last optional domain capstone
and opens after M13 and M14. Until this decision it had no authored brief or reviewed assessment,
so its workspace stayed review-pending and recorded no pass. The browser still has no TypeScript
compiler or execution sandbox (ADR 0014).

The owner asked the agent to author and register D06 with the same checks-only pilot format:
matching English and Spanish briefs, reference tests, browser coverage and updated docs.

## Decision

1. Register D06 as a **reviewed optional pilot** with five parts, four five-point rubric criteria
   and two exact-answer checks per part. The answers and derivations follow the synthetic
   2026-12-19 brief for the fictional Brindlemoor dimensional mechanics and thermodynamics engine,
   with a readonly quantity, thermal and mechanical model, strict plain-object quantity row
   parsing and normalization, dimension algebra and consistency checks, thermal balance and bench
   heat-limit checks, synthetic mechanical energy score and limit checks, and a registry audit.
2. Reuse the **checks-only gate** from ADR 0015 without change. The engine checks the ten exact
   answers, the five evidence fields, the capstone notes (within the 2,000-character limit) and
   the three-attempt limit. The rubric remains a self-check guide and adds no points. The browser
   does not compile or execute the project.
3. State the limit in both languages on the capstone page (through the shared reviewed notice)
   and in both briefs. The learner runs `npx tsc --noEmit` and their own tests and records the
   commands and results in the evidence notes.
4. Record the review as an owner-delegated author review dated 2026-12-19 (not a separate-agent
   or human review, and not Spanish certification) with the scope, reference checks and
   remaining limits in `docs/capstones/D06-review.md`.
5. Resolve the last review-pending capstone: all six required capstones (C01 to C06) and all six
   optional domain capstones (D01 to D06) now have reviewed assessments. Course completion
   remains unreachable because modules other than M13 and M14 have no reviewed assessment and
   cannot pass.

## Consequences

- Optional D06 opens after M13 and M14 pass. The workspace stores D06 drafts, records failed
  attempts and a pass with exact answers and notes, and keeps the D06 pass on reload.
- A D06 pass is evidence of the exact answers and written notes, not proof that the learner's
  dimensional mechanics and thermodynamics library, tests or TypeScript project compiles or
  passes. D06 is fictional; its benches, quantities, runs, states, limits, tolerances, units,
  scores, formulas and rules are synthetic course data, not real engineering, physics,
  thermodynamics, mechanics, safety, environmental, industrial, metrology, legal or regulatory
  data, advice or a real tool.
- The registry now holds twelve reviewed assessments (C01 through C06, D01, D02, D03, D04, D05
  and D06), content tests pin all ten D06 answers and the pilot part shape/leak checks, and the
  focused D01/D02/D03/D04/D05/D06 smoke test covers D06 locked until M13 and M14, opening after
  the prerequisites, source and notes draft persistence, blank-notes refusal, a wrong-answer
  critical error, a passing variant 2 attempt, reload persistence and 390 px fit on Chromium
  (49.4s). The full Chromium, Firefox and WebKit suites then passed 54/54 each on 2026-12-19
  (3.9m, 6.5m and 4.9m).
- Browser compilation and isolated execution remain governed by ADR 0014 and OI-006/OI-007.
- OI-041 stays open for the missing reviewed assessments in the other modules; its final
  capstone blocker (D06) is resolved.
