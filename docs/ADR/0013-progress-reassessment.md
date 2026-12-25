# ADR 0013 — A rewritten lesson asks for reassessment, it does not silently keep a pass

Date: 2026-12-10
Status: Superseded by ADR 0027 (an earlier pass stays valid after a rewrite)
Owner decision: D02 of AMD-004 Phase 0

## Context

Lesson 1.1 will be rewritten to introduce visual modeling from the first lesson. Its id stays
`M01.L1`, so a stored record that marks it complete would survive a change of substance. AMD-004
D02 asks for a versioned progress migration that keeps unaffected progress and requires reassessment
only for objectives that materially changed.

## Decision

1. Each lesson in the curriculum carries an `objectivesHash`: a stable hash of its objective ids and
   their English text. The hash is content, not progress.
2. The progress record gains the hash it was completed against, per lesson. Progress schema becomes
   **3**.
3. On load or import, a version 2 record migrates to 3 with no hash recorded, and `schemaVersion`
   becomes 3. A record with no hash keeps its completion: the learner did not see a changed lesson
   yet.
4. When a completed lesson's stored hash differs from the curriculum's current hash, the lesson is
   marked for reassessment: `completed` stays `false` for that lesson, a `reassess` flag is set, and
   the module returns to `IN_PROGRESS`. Every other module, attempt and preference is kept exactly.
5. A lesson whose hash matches keeps its completion. An unpassed module never gains a pass.
6. A test covers each path: matching hash, changed hash, missing hash, a version 2 file, and a file
   with an unknown version, which is rejected.

## Consequences

- A rewrite cannot quietly certify a learner for material they never saw.
- Progress survives the rewrite for every lesson that did not change.
- The hash must be derived from content that the curriculum already holds, so no new authoring step
  appears.
- R-I14 and G21.13 improve only when the migration and its tests exist. Until then they keep their
  current status.
