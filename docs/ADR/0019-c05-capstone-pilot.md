# ADR 0019 — C05 capstone uses the same checks-only pilot gate

Date: 2026-12-18
Status: Accepted
Owner decision: 2026-12-18, owner asked the agent to author and register C05 with the same
checks-only pilot format as C01–C04.

## Context

C01, C02, C03 and C04 are reviewed checks-only capstone pilots under ADR 0015, ADR 0016, ADR
0017 and ADR 0018. C05 is the next required pension capstone, "Configurable business-rule
engine", and opens after C04. Until this decision it had no authored brief or reviewed
assessment, so its workspace stayed review-pending and recorded no pass. The browser still has
no TypeScript compiler or execution sandbox (ADR 0014).

The owner asked the agent to author and register C05 with the same checks-only pilot format:
matching English and Spanish briefs, reference tests, browser coverage and updated docs.

## Decision

1. Register C05 as a **reviewed pilot** with five parts, four five-point rubric criteria and two
   exact-answer checks per part. The answers and derivations follow the synthetic 2026-12-18
   brief for the fictional Larkspur configurable business-rule engine, with trusted case facts
   and rule sets, six condition variants, four effect variants, deterministic priority and
   identifier ordering, exact integer floors and a decision trace.
2. Reuse the **checks-only gate** from ADR 0015 without change. The engine checks the ten exact
   answers, the five evidence fields, the capstone notes (within the 2,000-character limit) and
   the three-attempt limit. The rubric remains a self-check guide and adds no points. The
   browser does not compile or execute the project.
3. State the limit in both languages on the capstone page (through the shared reviewed notice)
   and in both briefs. The learner runs `npx tsc --noEmit` and their own tests and records the
   commands and results in the evidence notes.
4. Record the review as an owner-delegated author review dated 2026-12-18 (not a
   separate-agent or human review, and not Spanish certification) with the scope, reference
   checks and remaining limits in `docs/capstones/C05-review.md`.
5. Keep the other seven capstones review-pending. Required C06 still needs a brief and
   reviewed assessment; course completion stays unreachable until all six required capstones
   are reviewed and passed. (Later status: C06 was reviewed under ADR 0020, optional D01 under ADR 0021, optional D02
   under ADR 0022, optional D03 under ADR 0023, optional D04 under ADR 0024 and optional D05 under ADR 0025; only
   optional D06 remains review-pending, and completion now waits on modules other than M13 and M14, not on the capstones.)

## Consequences

- C05 opens after C04 passes; C04 opens after C03 passes; C03 opens after C02 passes; C02 opens
  after C01 passes; C01 opens after M13 and M14 pass. The workspace stores C05 drafts, records
  failed attempts and a pass with exact answers and notes, and keeps C06 locked until C05
  passes.
- A C05 pass is evidence of the exact answers and written notes, not proof that the learner's
  project source compiles or passes its own tests.
- The registry now holds five reviewed assessments (C01 to C05), content tests pin all five
  sets of exact answers and the pilot part shape/leak checks, and the C01/C02/C03/C04/C05 smoke
  test covers C06 locked until C05, C05 locking, opening after C04, source draft persistence,
  blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt, reload
  persistence and C06 opening after the C05 pass on Chromium (46.2s) and WebKit (53.6s); the
  full Chromium suite passed on the C01/C02/C03/C04/C05 tree (54 passed, 5.0m).
- Browser compilation and isolated execution remain governed by ADR 0014 and OI-006/OI-007.
- OI-041 stays open for the remaining optional domain capstone D06 after optional D01, D02, D03,
  D04 and D05 were reviewed under ADR 0021, ADR 0022, ADR 0023, ADR 0024 and ADR 0025, while C06 was reviewed later under ADR 0020; its C05 blocker
  is resolved. Course completion still needs reviewed assessments
  and passes for the modules other than M13 and M14.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
