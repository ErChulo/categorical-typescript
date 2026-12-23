# D01 review record

Date: 2026-12-19
Status: reviewed optional pilot; registered in `apps/web/src/content/capstone-assessments.json`
Reviewer type: owner-delegated author review (the coding agent in this workspace). This is
**not** a separate-agent review, **not** human review, and the Spanish text is **not**
ASD-STE100 certified.

## Owner decision and checks-only gate

On 2026-12-19 the repository owner instructed the agent to author and register D01, the first
optional domain capstone, with the same checks-only pilot format as C01–C06. ADR 0021 records
D01 as the seventh reviewed pilot and reuses the ADR 0015 gate unchanged: five parts, four
five-point rubric criteria per part, two exact-answer checks per part (ten answers total), five
part evidence fields, non-blank notes and a three-attempt limit.

The browser engine checks the ten exact answers, the five evidence fields, the capstone notes
and the three-attempt limit. It does not compile or execute the learner's claims library or
TypeScript project. The workspace stores the source draft and notes; the learner runs
`npx tsc --noEmit` and their own tests in their own terminal or editor and records the actual
commands and observed results in the notes. This limit is stated in both briefs and in the
capstone UI. A pass therefore records that the learner answered the checks and wrote non-blank
evidence; it does not by itself prove that the library or its tests exist or pass. D01 is a
fictional course pilot, not a credential.

## Scope reviewed

- English brief: [D01-brief-en.md](D01-brief-en.md).
- Spanish brief: [D01-brief-es.md](D01-brief-es.md), compared section by section for equal
  fictional-domain notice, model types, sample notices and payments, parser rules, reserve
  rules, payment allocation, reducer, batch processing, summary, API, sample derivations,
  verification limits and acceptance criteria.
- Five assessment parts (`claim-model-and-intake`,
  `reserve-bands-and-initial-reserve`, `payment-waterfall-and-claim-reducer`,
  `batch-payments-and-pipeline-summary`, `verification-purity-and-limits`), each with four
  five-point rubric criteria and two exact-answer checks (ten answers total, with accepted
  answers in `apps/web/src/content/capstone-assessments.json`; the learner-facing briefs include
  the derivation table at that time. It is now in `DERIVATIONS.md`).
- Reference implementation and tests: `packages/course-core/src/capstoneD01Reference.test.ts`.
  The tests cover the fictional Juniper Ridge notice model, normalization, every parse code and
  validation-order edge, plain-object rejection, extra-key sorting, reserve bands, tier
  deductibles, band factors, channel fees, row and total initial reserves, deductible-first
  payment allocation, excess, a partial-paid claim below its deductible where remaining reserve
  and remaining payable differ, explicit skipping of settled and closed claims in a batch,
  every reducer action and guard, no-op identity, frozen-input purity, batch ordering, ignored
  instructions, empty inputs and all ten sample derivations.
  The content test separately validates the registered D01 assessment and its pinned answers.
- Capstone registration, prerequisite chain (optional D01 opens after M13 and M14) and browser
  coverage extended in the focused D01 smoke test.

## Review outcome

Pass after fixes, with no known material defect in the pilot. Work and fixes made during this
review:

- Added the full learner-facing Spanish brief and acceptance criteria matching the English
  brief, including the paired-brief notice, fictional-domain notice and identical code blocks,
  sample, tables and limits.
- Kept every identifier, sample value, validation order, issue code, API type, table and check
  answer identical in both languages. D01 uses synthetic course units, not money; it is not
  insurance, claims, underwriting, reserve, actuarial, accounting, tax, billing, legal or
  regulatory data or rules.
- Added D01 to the registry test that pins four five-point rubric criteria and two exact-answer
  checks per part, one accepted answer per check and no exact-answer leaks in the part text.
- Verified the reference answers independently from the fictional Juniper Ridge samples:
  - `d01-sample-claim-count` is `6`: `SAMPLE_NOTICES` has six rows, `JR-101` to `JR-106`.
  - `d01-invalid-issue-count` is `7`: `RAW_INVALID_NOTICE` gives `claimId` (`invalid-id`),
    `channel` (`invalid-type`), `coverageTier` (`invalid-option`), `reportedLagDays`
    (`not-integer`), `claimedUnits` (`out-of-range`), `alpha` (`unknown-key`) and `zeta`
    (`unknown-key`).
  - `d01-band-sequence` is `small,medium,medium,large,medium,small`: thresholds `<= 500`
    small, `<= 2000` medium, then large over `400, 900, 1500, 2600, 650, 500`.
  - `d01-total-initial-reserve` is `6672`: row reserves `240 + 885 + 1540 + 3072 + 590 + 345`.
  - `d01-jr-102-reserve-allocation` is `885`: payment 1000 on approved `JR-102` fills the
    deductible 40 and reserve 885, with 75 excess and 925 applied.
  - `d01-jr-104-excess-units` is `88`: payment 3200 on approved `JR-104` applies 40 deductible
    plus 3072 reserve, leaving `3200 - 3112 = 88` excess.
  - `d01-settled-count-after-payments` is `3`: `JR-102`, `JR-104` and `JR-106` settle;
    `JR-101`, `JR-103` and `JR-105` stay partial-paid.
  - `d01-remaining-reserve-after-payments` is `1820`: `JR-101` has 190 left, `JR-103` has 1040,
    `JR-105` paid only its deductible so its reserve stays 590; `190 + 1040 + 590 = 1820`.
  - `d01-total-applied-units-after-payments` is `5232`:
    `150 + 925 + 500 + 3112 + 100 + 445`.
  - `d01-total-excess-units-after-payments` is `218`: `0 + 75 + 0 + 88 + 0 + 55`.
- Updated D01 content, the dashboard copy in both languages and the curriculum comments to
  show C01 through C06 and optional D01 as reviewed checks-only pilots and leave D02 to D06
  review-pending. The focused D01 smoke test covers D01 locked until M13 and M14, opening after
  both prerequisites, checks-only notice, source draft persistence, notes draft persistence,
  blank-notes refusal, a wrong exact answer as an 80-point critical-error variant 1 attempt, a
  passing variant 2 attempt at 100 points with evidence notes, reload persistence, absence of the
  former review-pending notice and no horizontal overflow at 390 px; it also opens D02 at 390 px,
  confirms the no-reviewed-assessment notice and refuses its evidence-only pass without storing
  one.
- Updated the registry and traceability docs: seven capstone pilots are registered and reviewed
  (required C01 through C06 and optional D01); the five optional domain capstones D02 to D06
  stay review-pending; course completion stays unreachable because modules other than M13 and
  M14 have no reviewed assessment and cannot pass (OI-026, OI-041), not because of D01.
- Verified the reference implementation and checks with the pinned TypeScript 7.0.2 strict
  configuration and the test suites: `npx vitest run src/capstoneD01Reference.test.ts` in
  `packages/course-core` passed 7 tests; `npm run typecheck` exited 0; `npm test` exited 0 with
  758 unit tests (615 core, including the 7 D01 reference tests, and 143 web);
  `npm run validate:content` exited 0; and `npm run build` exited 0. Browser results and commands
  are in `docs/CROSS-BROWSER.md`, `docs/TEST-PLAN.md` and `docs/CURRENT-STATE.md`.
- Browser checks after D01 registration: the focused D01 smoke test passed on Chromium (25.2s)
  and WebKit (30.6s). The full browser suites were not rerun for D01.

## Limits that remain

- No separate-agent review, human review or Spanish certification is claimed.
- No browser TypeScript compiler or execution sandbox exists (ADR 0014); project source and
  tests are not executed or inspected by the app. The checks-only gate does not independently
  verify that the learner's library compiles, passes tests or meets every acceptance criterion.
- D01 is fictional: its office name, claim identifiers, policy identifiers, channels, coverage
  tiers, bands, numbers, factors, fees, bounds and rules are synthetic Juniper Ridge course
  data, not insurance, claims, underwriting, reserve, actuarial, accounting, tax, billing,
  legal or regulatory data or rules. Its units are synthetic course units, not money.
- At the time of this review C01, C02, C03, C04, C05 and C06 are the six reviewed required
  capstone pilots and D01 is the first reviewed optional domain pilot. Later status (2026-12-19):
  optional D02 was reviewed under ADR 0022, optional D03 under ADR 0023, optional D04 under ADR
  0024 and optional D05 under ADR 0025; the remaining optional domain capstone D06 remains
  review-pending without a brief or assessment (OI-041). Course completion remains unreachable because modules other than M13
  and M14 have no reviewed assessment and cannot pass (OI-026, OI-041).
- C06, D01, D02, D03, D04 and D05 were registered after the accessibility contrast audit in
  `docs/A11Y-AUDIT.md`; none of the reviewed capstone workspaces was part of that audit.
  Physical devices and screen readers were not tested.
- The full Firefox and WebKit suites predate D01, D02, D03, D04 and D05 registration and were
  not rerun for these changes; the focused D01 smoke test passed on Chromium (25.2s) and WebKit
  (30.6s), the focused D01/D02 smoke test passed on Chromium (24.6s), the focused D01/D02/D03
  smoke test passed on Chromium (36.6s), the focused D01/D02/D03/D04 smoke test passed on
  Chromium (45.7s) and the focused D01/D02/D03/D04/D05 smoke test passed on Chromium (45.1s).
  The full Chromium suite was not rerun for D01, D02, D03, D04 or D05 either.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
