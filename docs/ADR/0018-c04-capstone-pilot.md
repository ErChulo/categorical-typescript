# ADR 0018 — C04 capstone uses the same checks-only pilot gate

Date: 2026-12-18
Status: Accepted
Owner decision: 2026-12-18, owner asked the agent to author and register C04 with the same
checks-only pilot format as C01, C02 and C03.

## Context

C01, C02 and C03 are reviewed checks-only capstone pilots under ADR 0015, ADR 0016 and ADR 0017.
C04 is the next required pension capstone, "Larkspur defined-benefit valuation engine", and opens
after C03. Until this decision it had no authored brief or reviewed assessment, so its workspace
stayed review-pending and recorded no pass. The browser still has no TypeScript compiler or
execution sandbox (ADR 0014).

The owner asked the agent to author and register C04 with the same checks-only pilot format:
matching English and Spanish briefs, reference tests, browser coverage and updated docs.

## Decision

1. Register C04 as a **reviewed pilot** with five parts, four five-point rubric criteria and two
   exact-answer checks per part. The answers and derivations follow the synthetic 2026-12-18
   brief for the fictional Larkspur defined-benefit valuation engine with the two explicit
   fictional bases (`BASIS_A`, `BASIS_B`), exact integer accrual and stated floors, fixed
   classification priority, early and deferred adjustments, four-year payment streams, sorted
   portfolio and summary.
2. Reuse the **checks-only gate** from ADR 0015 without change. The engine checks the ten exact
   answers, the five evidence fields, the capstone notes (within the 2,000-character limit) and
   the three-attempt limit. The rubric remains a self-check guide and adds no points. The
   browser does not compile or execute the project.
3. State the limit in both languages on the capstone page (through the shared reviewed notice)
   and in both briefs. The learner runs `npx tsc --noEmit` and their own tests and records the
   commands and results in the evidence notes.
4. Record the review as an owner-delegated author review dated 2026-12-18 (not a
   separate-agent or human review, and not Spanish certification) with the scope, reference
   checks and remaining limits in `docs/capstones/C04-review.md`.
5. Keep the other eight capstones review-pending. Required C05 to C06 still need briefs and
   reviewed assessments; course completion stays unreachable until all six required capstones
   are reviewed and passed. (Later status: C05 and C06 were reviewed under ADR 0019 and ADR
   0020, optional D01 under ADR 0021, optional D02 under ADR 0022, optional D03 under ADR 0023,
   optional D04 under ADR 0024 and optional D05 under ADR 0025; only optional D06 remains
   review-pending.)

## Consequences

- C04 opens after C03 passes; C03 opens after C02 passes; C02 opens after C01 passes; C01 opens
  after M13 and M14 pass. The workspace stores C04 drafts, records failed attempts and a pass
  with exact answers and notes, and keeps C05 locked until C04 passes.
- A C04 pass is evidence of the exact answers and written notes, not proof that the learner's
  project source compiles or passes its own tests.
- The registry now holds four reviewed assessments (C01, C02, C03 and C04), content tests pin
  all four sets of exact answers and the pilot part shape/leak checks, and the
  C01/C02/C03/C04 smoke test covers C04 locking, opening after C03, source draft persistence,
  blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt and reload
  persistence on Chromium (44.4s) and WebKit (56.9s); the full Chromium suite passed on the
  C01/C02/C03/C04 tree (54 passed, 5.1m).
- Browser compilation and isolated execution remain governed by ADR 0014 and OI-006/OI-007.
- OI-041 stays open for the unreviewed capstones (C05 and C06 were reviewed later under ADR 0019
  and ADR 0020; optional D01 was reviewed later under ADR 0021, optional D02 under ADR 0022,
  optional D03 under ADR 0023, optional D04 under ADR 0024 and optional D05 under ADR 0025; only
  optional D06 remains); its C04 blocker is resolved.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
