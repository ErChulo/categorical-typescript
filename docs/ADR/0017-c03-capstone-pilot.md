# ADR 0017 — C03 capstone uses the same checks-only pilot gate

Date: 2026-12-18
Status: Accepted
Owner decision: 2026-12-18, owner asked the agent to author and register C03 with the same
checks-only pilot format as C01 and C02.

## Context

C01 and C02 are reviewed checks-only capstone pilots under ADR 0015 and ADR 0016. C03 is the
next required pension capstone, "Participant data validation and reconciliation", and opens
after C02. Until this decision it had no authored brief or reviewed assessment, so its
workspace stayed review-pending and recorded no pass. The browser still has no TypeScript
compiler or execution sandbox (ADR 0014).

The owner asked the agent to author and register C03 with the same checks-only pilot format:
matching English and Spanish briefs, reference tests, browser coverage and updated docs.

## Decision

1. Register C03 as a **reviewed pilot** with five parts, four five-point rubric criteria and two
   exact-answer checks per part. The answers and derivations follow the synthetic 2026-12-18
   brief for the fictional Larkspur participant data validation and reconciliation library.
2. Reuse the **checks-only gate** from ADR 0015 without change. The engine checks the ten exact
   answers, the five evidence fields, the capstone notes (within the 2,000-character limit) and
   the three-attempt limit. The rubric remains a self-check guide and adds no points. The
   browser does not compile or execute the project.
3. State the limit in both languages on the capstone page (through the shared reviewed notice)
   and in both briefs. The learner runs `npx tsc --noEmit` and their own tests and records the
   commands and results in the evidence notes.
4. Record the review as an owner-delegated author review dated 2026-12-18 (not a
   separate-agent or human review, and not Spanish certification) with the scope, reference
   checks and remaining limits in `docs/capstones/C03-review.md`.
5. Keep the other nine capstones review-pending. Required C04 to C06 still need briefs and
   reviewed assessments; course completion stays unreachable until all six required capstones
   are reviewed and passed. (Later status: C04 through C06 were reviewed under ADR 0018 to ADR
   0020, optional D01 under ADR 0021, optional D02 under ADR 0022, optional D03 under ADR 0023,
   optional D04 under ADR 0024 and optional D05 under ADR 0025; only optional D06 remains
   review-pending.)

## Consequences

- C03 opens after C02 passes; C02 opens after C01 passes; C01 opens after M13 and M14 pass. The
  workspace stores C03 drafts, records failed attempts and a pass with exact answers and notes,
  and keeps C04 locked until C03 passes.
- A C03 pass is evidence of the exact answers and written notes, not proof that the learner's
  project source compiles or passes its own tests.
- The registry now holds three reviewed assessments (C01, C02 and C03), content tests pin all
  three sets of exact answers and the pilot part shape/leak checks, and the C01/C02/C03 smoke
  test covers C03 locking, opening after C02, source draft persistence, blank-notes refusal, a
  wrong-answer critical error, a passing variant 2 attempt and reload persistence on Chromium
  and WebKit.
- Browser compilation and isolated execution remain governed by ADR 0014 and OI-006/OI-007.
- OI-041 stays open for the unreviewed capstones (C04, C05 and C06 were reviewed later under
  ADR 0018, ADR 0019 and ADR 0020; optional D01 was reviewed later under ADR 0021, optional
  D02 under ADR 0022, optional D03 under ADR 0023, optional D04 under ADR 0024 and optional D05
  under ADR 0025; only optional D06 remains); its C03 blocker is resolved.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
