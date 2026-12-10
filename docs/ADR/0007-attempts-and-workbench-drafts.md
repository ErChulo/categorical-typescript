# ADR 0007 — Attempts live in the progress record; drafts cannot unlock a module

Date: 2026-12-10
Status: Accepted

## Context

Phase 4 put the grading rules in `packages/course-core/src/grading.ts`, but no screen ran them and
the progress record kept no attempt history (OI-026). R-E04 asks for attempt history, hints and
retries. Phase 6 adds the assessment screen and the first two workbench stages.

Every published lesson is still a draft (`reviewStatus: draft`). R-J14 says a draft cannot count
toward a mastery gate. The course also has no exercise bank, no reference solutions and no
critical-error catalogue yet.

## Decision

1. `progress.ts` moves to schema **2**. Each module record gains `attempts: readonly Attempt[]`.
   `addAttempt` appends one validated attempt and keeps the order. `attemptsFor` reads the list.
2. `schema.ts` validates the attempt shape strictly on import: five parts of 20 points, variant 1
   to 3, a known status, whole points. A **version 1** file is migrated on import: every module
   gets `attempts: []` and `schemaVersion` becomes 2. Any other version is rejected.
3. `ProgressProvider.submitAttempt` grades with `recordAttempt` against the stored history, so the
   retry limit, the variant reuse rule and the no-attempt-after-a-pass rule apply in the browser.
4. The screen asks for five written answers and a self-mark per part (0, 10 or 20) against the
   rubric. The screen says that the learner marks their own work. The engine still decides the
   status, the missing-evidence rule and the critical-error rule.
5. A passed practice attempt is stored but **does not** call `markModulePassed`. While the
   assessment rests on draft lessons, no module changes state. The screen states this, and the
   dashboard says the same. When a reviewed assessment exists, the one call already exists and is
   tested in `progress.test.ts`.
6. The workbench project is stored in the same IndexedDB database, store `workbench`, key
   `ct.workbench.v1`. The text is validated by `parseWorkbenchText` on every load, so a corrupted
   record is reported and never rendered.

## Consequences

- R-E04 is met: every attempt, its score, its hints and its variant are stored with the progress
  record and survive a reload and an export.
- R-I14 improves: a version 1 file migrates, and attempts survive. There is still no migration
  beyond 1 to 2.
- OI-026 narrows to the exercise bank and the reviewed assessment.
- The workbench owns two of the seven stages. Predicates, model, types, code, tests, prompt
  generation and import are still open (OI-009).
- Self-marking is weaker evidence than an automatic check. The label is explicit, and the design
  does not claim otherwise.
