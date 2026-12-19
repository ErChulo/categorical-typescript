# ADR 0015 — C01 capstone pilot uses a checks-only gate

Date: 2026-12-18
Status: Accepted
Owner decision: 2026-12-18, owner delegated blocked-item decisions and accepted all agent
recommendations.

## Context

C01 has a fictional brief, acceptance criteria and a five-part assessment draft, but no
reviewed capstone assessment is registered (`CAPSTONE_ASSESSMENTS` is empty). The capstone
gate refuses every attempt and pass, so the capstone workspace cannot record progress. The
draft also records an honest-progress problem: the browser has no TypeScript compiler or
execution sandbox (ADR 0014), so a reviewed-attempt engine can grade exact answers and
non-blank evidence but cannot compile or run the learner's project source.

The owner asked the agent to solve the blocked items and accepted all recommendations. The
remaining blocking decisions are product and review decisions, not missing code.

## Decision

1. Register C01 as a **reviewed pilot** with five parts, four five-point rubric criteria and two
   exact-answer checks per part. The answers and derivations follow the synthetic 2026-12-17
   brief.
2. Use a **checks-only gate** for C01. The engine checks exact answers, the five evidence
   fields, the capstone notes (within the 2,000-character limit) and the three-attempt limit.
   The rubric remains a self-check guide and adds no points. The browser does not compile or
   execute the project.
3. State this limit in both languages on the capstone page and in the briefs. The learner
   records the actual `npx tsc --noEmit` command and test result in the evidence notes.
4. Record the review as an owner-delegated author review dated 2026-12-18 (not a separate-agent
   or human review) with the scope, reference checks and remaining limits in
   `docs/capstones/C01-review.md`. Do not claim human review or Spanish certification.
5. Keep the other eleven capstones review-pending. Course completion stays unreachable until
   all six required capstones have reviewed assessments and passing evidence. (Later status:
   C02 through C06 were reviewed under ADR 0016 to ADR 0020, optional D01 under ADR 0021,
   optional D02 under ADR 0022, optional D03 under ADR 0023, optional D04 under ADR 0024 and
   optional D05 under ADR 0025; only optional D06 remains review-pending, and completion now
   waits on modules other than M13 and M14.)

## Consequences

- C01 opens after M13 and M14 pass, accepts a reviewed five-part attempt, stores its history
  and can record a pass when the checks and notes pass.
- A C01 pass is evidence of the exact answers and written notes, not proof that the learner's
  project source compiles or passes its own tests.
- Browser compilation and isolated execution remain governed by ADR 0014 and OI-006/OI-007.
- OI-041 remains open for the capstones not yet reviewed (C02, C03, C04, C05 and C06 were
  reviewed later under ADR 0016, ADR 0017, ADR 0018, ADR 0019 and ADR 0020; optional D01 was
  reviewed later under ADR 0021, optional D02 under ADR 0022, optional D03 under ADR 0023,
  optional D04 under ADR 0024 and optional D05 under ADR 0025, and only optional D06 still
  needs a brief and assessment); its C01 blocker is resolved.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
