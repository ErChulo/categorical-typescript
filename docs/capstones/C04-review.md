# C04 review record

Date: 2026-12-18
Status: reviewed pilot; registered in `apps/web/src/content/capstone-assessments.json`
Reviewer type: owner-delegated author review (the coding agent in this workspace). This is
**not** a separate-agent review, **not** human review, and the Spanish text is **not**
ASD-STE100 certified.

## Owner decision and checks-only gate

On 2026-12-18 the repository owner instructed the agent to author and register C04 with the
same checks-only pilot format as C01, C02 and C03. ADR 0018 records C04 as the fourth reviewed
pilot and reuses the ADR 0015 gate unchanged: five parts, four five-point rubric criteria per
part, two exact-answer checks per part (ten answers total), five part evidence fields,
non-blank notes and a three-attempt limit.

The browser engine checks the ten exact answers, the five evidence fields, the capstone notes
and the three-attempt limit. It does not compile or execute the learner's TypeScript project.
The workspace stores the source draft and notes; the learner runs `npx tsc --noEmit` and the
project tests in their own terminal or editor and records the commands and observed results in
the notes. This limit is stated in the brief and in the capstone UI. A pass therefore records
that the learner answered the checks and wrote non-blank evidence; it does not by itself prove
that the project code exists or passes. C04 is a fictional course pilot, not a credential.

## Scope reviewed

- English brief: [C04-brief-en.md](C04-brief-en.md).
- Spanish brief: [C04-brief-es.md](C04-brief-es.md), compared section by section for equal
  rules, bases, API, formulas, tables, acceptance criteria and limits.
- Five assessment parts (`basis-and-accrual`, `retirement-classification`,
  `adjustments-and-matching`, `present-value-and-portfolio`, `summary-and-verification`), each
  with four five-point rubric criteria and two exact-answer checks (ten answers total, answers
  only in `apps/web/src/content/capstone-assessments.json`).
- Reference implementation and tests:
  `packages/course-core/src/capstoneC04Reference.test.ts`. The tests derive all ten answers,
  exact integer accrual and adjustment floors under both fictional bases, fixed-priority
  classification, tagged outcomes, exhaustive `matchValuation` handlers, level streams and
  weighted present values, sorted portfolio order, both-base summaries and frozen-input
  determinism.
- Capstone registration, prerequisite chain (C04 opens after C03), workspace flows and browser
  coverage extended in the existing C01/C02/C03/C04 smoke test.

## Review outcome

Pass after fixes, with no known material defect in the pilot. Fixes made during the review:

- Added the full learner-facing Spanish brief and acceptance criteria matching the English
  brief, including the paired-brief notice and the fictional-domain notice.
- Kept every threshold, basis value, API type, table and check answer identical in both
  languages.
- Guarded C04 rubrics and the part-5 prompt against exact-answer disclosure, and added C04 to
  the registry test that pins four five-point rubric criteria and two exact-answer checks per
  part and one accepted answer per C04 check.
- Verified the reference answers independently from the synthetic Larkspur samples:
  - `c04-accrual-a` is `560`: `LK-101` under `BASIS_A` gives
    `floor(800 * 420 * 20 / 12000) = 560`.
  - `c04-accrual-b` is `700`: `LK-101` under `BASIS_B` gives
    `floor(800 * 420 * 25 / 12000) = 700`.
  - `c04-precedence-tag` is `early`: `LK-104` (age 60, service 360, terminated) fails `normal`
    under `BASIS_A` because age is below 65, then matches `early` (age 55 to 64, service at
    least 360) before the lower-priority `deferred` rule.
  - `c04-not-eligible-count` is `1`: under `BASIS_A` only `LK-105` (age 40, service 24,
    active) matches no rule.
  - `c04-early-reduction-permille` is `420`: `LK-102` (age 58) under `BASIS_A` has
    `earlyMonths = (65 - 58) * 12 = 84` and `reductionPermille = 84 * 5 = 420`.
  - `c04-early-annual-units` is `258`: `LK-102` accrues `floor(720 * 372 * 20 / 12000) =
    floor(446.4) = 446`, then floors `floor(446 * (1000 - 420) / 1000) = floor(258.68) = 258`.
  - `c04-entry-count` is `6`: `valuePortfolio` returns all six sorted entries `LK-101` to
    `LK-106`; reversed input gives the same order.
  - `c04-early-present-value` is `2580`: `levelStream(258)` weighted by `[4, 3, 2, 1]` gives
    `258 * 10 = 2580`.
  - `c04-total-annual-units` is `1460`: under `BASIS_A`, normal entries add `560 + 180 = 740`,
    early entries add `258 + 252 = 510`, deferred adds `210` and not-eligible adds `0`.
  - `c04-total-present-value` is `14600`: under `BASIS_A` the four weights sum to 10, so the
    level streams give `1460 * 10 = 14600`.
- Verified the reference implementation with the pinned TypeScript 7.0.2 strict configuration
  and the test suites: `npm run typecheck` exited 0; `npm test` exited 0 with 737 unit tests
  (594 core, including the 7 C04 reference tests, and 143 web); `npm run validate:content`
  exited 0; and `npm run build` exited 0. Browser results and commands are in
  `docs/CROSS-BROWSER.md`, `docs/TEST-PLAN.md` and `docs/CURRENT-STATE.md`.
- Browser checks after C04 registration: the combined C01/C02/C03/C04 smoke test passed on
  Chromium (44.4s) and WebKit (56.9s); the full Chromium suite passed on the
  C01/C02/C03/C04 tree (54 passed, 5.1m).

## Limits that remain

- No separate-agent review, human review or Spanish certification is claimed.
- No browser TypeScript compiler or execution sandbox exists (ADR 0014); project source and
  tests are not executed by the app. The checks-only gate does not independently verify that
  the learner's library compiles, passes tests, or stays pure.
- C04 is fictional: its participant identifiers, bases, accrual and adjustment rules, payment
  weights and valuation units are synthetic Larkspur course rules, not actuarial, pension,
  mortality, interest, discount, inflation, funding, accounting, legal, tax or
  plan-administration rules, and no real plan, table, statute or rule is cited.
- At the time of this review C01, C02, C03 and C04 were the only reviewed capstone pilots. C05
  and C06 were reviewed later under ADR 0019 and ADR 0020, and optional D01, D02, D03, D04 and
  D05 were reviewed later under ADR 0021, ADR 0022, ADR 0023, ADR 0024 and ADR 0025; the
  remaining optional domain capstone D06 remains review-pending without a brief or assessment
  (OI-041). Course
  completion
  remains unreachable because modules other than M13 and M14 have no reviewed assessment and
  cannot pass (OI-026, OI-041).
- C04 was registered after the accessibility contrast audit in `docs/A11Y-AUDIT.md`; none of
  the reviewed C01 through C06, D01, D02, D03, D04 and D05 workspaces was part of that audit.
  Physical
  devices and screen readers were not tested.
- The full Firefox and WebKit suites predate C04 registration and were not rerun for this
  change; the focused C01/C02/C03/C04 smoke test passed on Chromium (44.4s) and WebKit (56.9s)
  and the full Chromium suite passed (54 passed, 5.1m).

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
