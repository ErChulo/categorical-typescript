# D02 review record

Date: 2026-12-19
Status: reviewed optional pilot; registered in `apps/web/src/content/capstone-assessments.json`
Reviewer type: owner-delegated author review (the coding agent in this workspace). This is
**not** a separate-agent review, **not** human review, and the Spanish text is **not**
ASD-STE100 certified.

## Owner decision and checks-only gate

On 2026-12-19 the repository owner instructed the agent to author and register D02, the second
optional domain capstone, with the same checks-only pilot format as C01–C06 and D01. ADR 0022
records D02 as the eighth reviewed pilot and reuses the ADR 0015 gate unchanged: five parts,
four five-point rubric criteria per part, two exact-answer checks per part (ten answers total),
five part evidence fields, non-blank notes and a three-attempt limit.

The browser engine checks the ten exact answers, the five evidence fields, the capstone notes
and the three-attempt limit. It does not compile or execute the learner's bond library or
TypeScript project. The workspace stores the source draft and notes; the learner runs
`npx tsc --noEmit` and their own tests in their own terminal or editor and records the actual
commands and observed results in the notes. This limit is stated in both briefs and in the
capstone UI. A pass therefore records that the learner answered the checks and wrote non-blank
evidence; it does not by itself prove that the library or its tests exist or pass. D02 is a
fictional course pilot, not a credential or financial advice.

## Scope reviewed

- English brief: [D02-brief-en.md](D02-brief-en.md).
- Spanish brief: [D02-brief-es.md](D02-brief-es.md), compared section by section for equal
  fictional-domain notice, model types, sample bonds, base market yield, parser rules, coupon
  schedule, spreads, discount factor, present-value and duration rules, portfolio summary, API,
  sample derivations, verification limits and acceptance criteria.
- Five assessment parts (`bond-model-and-intake`, `coupon-schedule-and-discounting`,
  `present-value-and-yield-scenarios`, `duration-and-portfolio-summary`,
  `verification-purity-and-limits`), each with four five-point rubric criteria and two
  exact-answer checks (ten answers total, with accepted answers in
  `apps/web/src/content/capstone-assessments.json`; the learner-facing briefs include the
  derivation table at that time. It is now in `DERIVATIONS.md`).
- Reference implementation and tests: `packages/course-core/src/capstoneD02Reference.test.ts`.
  The tests cover the fictional Alder Basin bond terms, normalization, every parse code and
  validation-order edge, plain-object rejection, extra-key sorting, boundary values, exhaustive
  frequency and credit-tier helpers, coupon and period-yield floors, discount factor floor,
  cash-flow schedules, per-flow present-value floors, the duration in years of the linear factor and its floor,
  the zero present-value guard, premium/par/discount classes, portfolio counts and totals,
  present-value weighted durations, explicit empty inputs, frozen-input purity, the +100
  basis-point scenario and all ten sample derivations. The content test separately validates the
  registered D02 assessment and its pinned answers.
- Capstone registration, prerequisite chain (optional D02 opens after M13 and M14) and browser
  coverage extended in the focused D01/D02 smoke test.

## Review outcome

Pass after fixes, with no known material defect in the pilot. Work and fixes made during this
review:

- Added the full learner-facing Spanish brief and acceptance criteria matching the English
  brief, including the paired-brief notice, fictional-domain notice and identical code blocks,
  sample, tables and limits.
- Kept every identifier, sample value, validation order, issue code, API type, table and check
  answer identical in both languages. D02 uses synthetic course units and basis points, not
  money or market rates; its formulas and rules are fictional and are not real bond pricing,
  duration, yield, investment, accounting, tax, legal or regulatory data, formulas or advice.
- Added D02 to the registry test that pins four five-point rubric criteria and two exact-answer
  checks per part, one accepted answer per check and no exact-answer leaks in the part text.
- Verified the reference answers independently from the fictional Alder Basin samples:
  - `d02-sample-bond-count` is `6`: `SAMPLE_BONDS` has six rows, `AB-101` to `AB-106`.
  - `d02-invalid-issue-count` is `8`: `RAW_INVALID_BOND` gives `bondId` (`invalid-id`),
    `frequency` (`invalid-type`), `creditTier` (`invalid-option`), `faceUnits` (`out-of-range`),
    `couponRateBps` (`not-integer`), `yearsToMaturity` (`out-of-range`), `alpha` (`unknown-key`)
    and `zeta` (`unknown-key`).
  - `d02-period-count-sequence` is `4,6,8,2,4,4`: years times periods per year for the six rows
    (`4*1`, `3*2`, `2*4`, `2*1`, `2*2`, `1*4`).
  - `d02-total-coupon-units` is `864`: coupon per period `40,30,40,0,37,14` times periods
    `4,6,8,2,4,4` gives `160+180+320+0+148+56=864`.
  - `d02-ab-103-present-value-base` is `2050`: discount yield `450+160=610`, period yield
    `floor(610/4)=152`, coupon `40`, final flow `2040`, factors
    `9848,9696,9544,9392,9240,9088,8936,8784`, discounted flows
    `39,38,38,37,36,36,35,1791`, sum `2050`.
  - `d02-ab-103-present-value-up100` is `2008`: market yield `550`, discount yield `710`,
    period yield `floor(710/4)=177`, factors `9823,9646,9469,9292,9115,8938,8761,8584`,
    discounted flows `39,38,37,37,36,35,35,1751`, sum `2008`.
  - `d02-price-class-sequence` is `discount,premium,premium,discount,discount,premium`: base
    present values `950,1004,2050,447,1496,810` compared with faces
    `1000,1000,2000,500,1500,800`.
  - `d02-weighted-modified-duration` is `2529` (the check id is historical; the value is
    `weightedDurationMilliYears`). Year-weighted flows `4400,3315,4360,1000,3185,835` divided by
    present values `950,1004,2050,447,1496,810` give row durations
    `4631,3301,2126,2237,2129,1030` milli-years; weighted sum `17091177`, total present value
    `6757`, `floor(17091177/6757)=2529`. Check before floors: the year-weighted sum is `17095`,
    `17095/6757 = 2.530`, so +100 basis points removes `170.95`; the engine loses `171`.
    The earlier answer `4972` mixed periods of different lengths and divided by `1 + y`, which
    does not match a linear factor (owner decision, ADR 0027).
  - `d02-total-undiscounted-units` is `7664`: face total `6800` plus coupon total `864`, or row
    totals `1160+1180+2320+500+1648+856`.
  - `d02-total-value-drop-up100` is `171`: base total present value
    `950+1004+2050+447+1496+810=6757`; +100 total `905+972+2008+437+1462+802=6586`;
    `6757-6586=171`.
- Updated D02 content, the dashboard copy in both languages and the curriculum comments to show
  C01 through C06, optional D01 and optional D02 as reviewed checks-only pilots and leave D03 to
  D06 review-pending. The focused D01/D02 smoke test covers D02 locked until M13 and M14 on a
  fresh record, opening after both prerequisites, checks-only notice, source draft persistence,
  notes draft persistence, blank-notes refusal, a wrong exact answer as an 80-point
  critical-error variant 1 attempt, a passing variant 2 attempt at 100 points with evidence
  notes, reload persistence and no horizontal overflow at 390 px; it keeps the D01 flow and also
  opens D03 at 390 px, confirms the no-reviewed-assessment notice and refuses its evidence-only
  pass without storing one.
- Updated the registry and traceability docs: eight capstone pilots are registered and reviewed
  (required C01 through C06 and optional D01 and D02); the four optional domain capstones D03 to
  D06 stay review-pending; course completion stays unreachable because modules other than M13
  and M14 have no reviewed assessment and cannot pass (OI-026, OI-041), not because of D02.
- Verified the reference implementation and checks with the pinned TypeScript 7.0.2 strict
  configuration and the test suites: `npm run test -w @ct/course-core --
  src/capstoneD02Reference.test.ts` passed 7 tests; `npm run typecheck` exited 0; `npm test` exited 0 with
  765 unit tests (622 core, including the 7 D02 reference tests, and 143 web);
  `npm run validate:content` exited 0; and `npm run build` exited 0. Browser results and commands
  are in `docs/CROSS-BROWSER.md`, `docs/TEST-PLAN.md` and `docs/CURRENT-STATE.md`.
- Browser checks after D02 registration: the focused D01/D02 smoke test passed on Chromium
  (24.6s). The full Chromium suite and the Firefox and WebKit suites were not rerun for D02.

## Limits that remain

- No separate-agent review, human review or Spanish certification is claimed.
- No browser TypeScript compiler or execution sandbox exists (ADR 0014); project source and
  tests are not executed or inspected by the app. The checks-only gate does not independently
  verify that the learner's library compiles, passes tests or meets every acceptance criterion.
- D02 is fictional: its desk name, bond identifiers, issuer identifiers, frequencies, credit
  tiers, prices, numbers, spreads, yields, factors, floors and rules are synthetic Alder Basin
  course data, not real bond, pricing, duration, yield, investment, accounting, tax, legal or
  regulatory data, formulas or advice. Its units are synthetic course units, not money.
- At the time of this review C01, C02, C03, C04, C05 and C06 are the six reviewed required
  capstone pilots and D01 and D02 are the first two reviewed optional domain pilots. Later
  status (2026-12-19): optional D03 was reviewed under ADR 0023, optional D04 under ADR 0024 and
  optional D05 under ADR 0025; the remaining optional domain capstone D06 remains review-pending
  without a brief or assessment (OI-041). Course completion remains unreachable because modules other than M13
  and M14 have no reviewed assessment and cannot pass (OI-026, OI-041).
- C06, D01, D02, D03, D04 and D05 were registered after the accessibility contrast audit in
  `docs/A11Y-AUDIT.md`; none of the reviewed capstone workspaces was part of that audit.
  Physical devices and screen readers were not tested.
- The full Firefox and WebKit suites predate D02, D03, D04 and D05 registration and were not
  rerun for these changes; the focused D01/D02 smoke test passed on Chromium (24.6s), the focused
  D01/D02/D03 smoke test passed on Chromium (36.6s), the focused D01/D02/D03/D04 smoke test
  passed on Chromium (45.7s) and the focused D01/D02/D03/D04/D05 smoke test passed on Chromium
  (45.1s). The full Chromium suite was not rerun for D02, D03, D04 or D05 either.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
