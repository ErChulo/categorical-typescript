# ADR 0032: refocus the course on functional TypeScript modeling

Date: 2026-12-27. Status: accepted. The owner accepted it on 2026-12-27.

## Context

The course has 43 modules, 87 lessons, 12 capstones, 31 ADRs, 14 amendments and 11 gap registers.
The core package has about 35k lines. Each lesson carries an `instructionalContract` (IC01 to IC16),
where each entry is `present` with a free-text evidence string. These entries are self-attested.
Reviews are written by agents that share the same conversation. No human reviewed the English or the
Spanish text.

Most of the growth is process. The teaching path does not match the stated purpose: a learner who
should become an expert TypeScript modeler in the functional tradition. The course starts at the
terminal, then mixes pension examples with many topics in one track.

ADR 0031 accepted English and Spanish together, module by module. This ADR overrides that point for
the language decision only.

## Decision

| Question | Decision of the owner, 2026-12-27 |
|---|---|
| Scope | Refocus the course on a short functional-modeling spine |
| Running example | Keep the fictional pension rule. Every formula is labelled fictional, with its source and date |
| Language | English first. Spanish is deferred to a later step, not deleted |
| Removals | Allowed through this ADR. Each removal is listed below with its reason |

## Requirements affected

Each row names a requirement in `docs/REQUIREMENTS.md` or an earlier decision. The text of the
requirement stays in place until the change is made. Then, the status changes from
"required" to "changed by ADR 0032" or "deferred by ADR 0032".

| Item | Earlier source | Change | Reason |
|---|---|---|---|
| Bilingual lessons, English and Spanish together | ADR 0031, AMD-014 | Deferred. English first | Spanish text has no human review. Two languages double the upkeep |
| IC01 to IC16 instructional contract field | AMD-006 to AMD-014 | Removed from lesson schema | Self-attested. A `present` value is a claim with no external check |
| Gate registers G18 to G34 as completion conditions | REQUIREMENTS H, A to V | Kept as a register. Not a completion condition | Gates depend on agent review. Only the provenance check stays hard |
| Certificate-free completion UI | ADR 0027 | Kept | No change |
| Capstones C01 to C06, D01 to D06 | ADR 0015 to 0026 | Deferred. Pages kept, not on the spine | The spine comes first |
| Excel track | AMD-011, OI-036, OI-037 | Deferred | Excel was never run |
| 43-module path | ADR 0027, V1-PLAN | Replaced by a 10 to 12 module spine in `docs/SPINE.md` | Narrower path, one question per module |

Not changed by this ADR: the pure core rule (ADR 0001), the source manifest and snapshots (AMD-002),
the provenance gate `npm run validate:provenance`, TypeScript version pinning (AMD-001), and the
rule that no learner code runs in the main realm (ADR 0030).

## Consequences

- `docs/SPINE.md` lists the new path. It is written in Phase 1, after acceptance.
- Each module of the spine has one question, one simple solution, one abstraction, compiled code,
  one expected compiler error and, where relevant, one failing counterexample.
- Every code block compiles under the strict configuration of `tsconfig.base.json` with TypeScript
  7.1.2.
- Stored progress from the 43-module course stays readable. Migration is a separate step with its
  own ADR.
- Lessons outside the spine move to `docs/archive/`. They are not deleted.
- Quality claims are labelled "agent-written, unreviewed by a human" until a learner test is recorded.

## Verification

1. `npm run typecheck`
2. `npm test`
3. `npm run validate:content` (on the reduced set; counts by `npm run report:counts`)
4. `npm run build`
5. Compile check of every spine code block (strict, TypeScript 7.1.2)
6. Learner test: one reader completes the first four modules without agent help. Record time and
   stuck points.

Nothing is pushed, merged or deployed without owner authorization.

## Risks

- Removing gates can let unverified claims pass. The provenance check stays the single hard gate.
- A short spine raises the cost of a missed prerequisite.
- Agent-written examples converge on one style. Vary them on purpose.
- The pension domain can hide the category theory behind actuarial detail. Keep each formula short.

## Open points, found after acceptance

The accepted table above does not decide these points. Each one stays as before until the owner
decides it. The draft also said "four gap registers"; the correct count is 11.

| Item | Conflict | Latest phase to decide |
|---|---|---|
| R-B01: 85 baseline modules covered, with a crosswalk | A short spine does not cover 85 modules | Phase 3, before a lesson moves to the archive |
| Completion rule of ADR 0027: all written modules and C01 to C06 | C01 to C06 are deferred | Phase 4 |
| R-B06: seven applied domains | The spine uses the pension domain | Phase 3 |
| Run history and archived progress | The plan defers them; the table above does not list them | Phase 4 |
