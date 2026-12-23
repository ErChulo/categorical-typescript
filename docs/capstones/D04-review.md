# D04 review record

Date: 2026-12-19
Status: reviewed optional pilot; registered in `apps/web/src/content/capstone-assessments.json`
Reviewer type: owner-delegated author review (the coding agent in this workspace). This is
**not** a separate-agent review, **not** human review, and the Spanish text is **not**
ASD-STE100 certified.

## Owner decision and checks-only gate

On 2026-12-19 the repository owner instructed the agent to author and register D04, the fourth
optional domain capstone, with the same checks-only pilot format as C01–C06 and D01–D03.
ADR 0024 records D04 as the tenth reviewed pilot and reuses the ADR 0015 gate unchanged: five
parts, four five-point rubric criteria per part, two exact-answer checks per part (ten answers
total), five part evidence fields, non-blank notes and a three-attempt limit.

The browser engine checks the ten exact answers, the five evidence fields, the capstone notes
and the three-attempt limit. It does not compile or execute the learner's simulation and
regression library or TypeScript project. The workspace stores the source draft and notes; the
learner runs `npx tsc --noEmit` and their own tests in their own terminal or editor and records
the actual commands and observed results in the notes. This limit is stated in both briefs and
in the capstone UI. A pass therefore records that the learner answered the checks and wrote
non-blank evidence; it does not by itself prove that the library or its tests exist or pass.
D04 is a fictional course pilot, not a credential, statistical advice, forecasting advice or a
real random-number standard.

## Scope reviewed

- English brief: [D04-brief-en.md](D04-brief-en.md).
- Spanish brief: [D04-brief-es.md](D04-brief-es.md), compared section by section for equal
  fictional-domain notice, model types, sample requests and observations, parser rules,
  channel formulas, draw and summary rules, observation batch validation, regression formulas
  and rounding, prediction, study summary, API, sample derivations, verification limits and
  acceptance criteria. The paired briefs have 11 identical code blocks, matching heading
  structure, matching table shapes and no wrapped inline-code spans.
- Five assessment parts (`simulation-model-and-request-intake`,
  `seeded-draws-and-sample-totals`, `observation-model-and-batch-validation`,
  `linear-regression-fit-and-diagnostics`, `study-summary-and-limits`), each with four
  five-point rubric criteria and two exact-answer checks (ten answers total, with accepted
  answers in `apps/web/src/content/capstone-assessments.json`; the learner-facing briefs include
  the derivation table at that time. It is now in `DERIVATIONS.md`).
- Reference implementation and tests: `packages/course-core/src/capstoneD04Reference.test.ts`.
  The tests cover the fictional Fernhill model, `runId` normalization, plain-object rejection,
  every parse code and validation-order edge, explicit `undefined`, weight holes and extra-key
  sorting, count and range boundaries, exhaustive channel helpers, both generator constants,
  weight cycling, draw sequences and totals, rounded means, ranges, duplicate-pair and
  batch-rule ordering, short and empty batches, zero x variance, exact ordinary least-squares
  sums, slope, intercept, residual sum, residual squares, total squares, fractional and half-tie
  rounding, normalization of negative zero, the zero total-squares R-squared rule, prediction
  from the rounded fit, study-summary fields, frozen-input purity, repeated calls and all ten sample
  derivations. The content test separately validates the registered D04 assessment and its
  pinned answers.
- Capstone registration, prerequisite chain (optional D04 opens after M13 and M14) and browser
  coverage extended in the focused D01/D02/D03/D04 smoke test.

## Review outcome

Pass after fixes, with no known material defect in the pilot. Work and fixes made during this
review:

- Added the full learner-facing Spanish brief and acceptance criteria matching the English
  brief, including the paired-brief notice, fictional-domain notice and identical code blocks,
  sample, tables and limits.
- Kept every identifier, sample value, validation order, issue code, API type, table and check
  answer identical in both languages. D04 uses synthetic simulation units, not money or
  measured quantities; its studio, runs, observations, formulas and rules are fictional
  Fernhill course data, not real simulation, sampling, statistical, regression, forecasting,
  scientific, financial or investment data, rules or advice. The generator constants are
  synthetic course constants, not a real random-number standard, and are not suitable for
  security or unbiased sampling.
- Added D04 to the registry test that pins four five-point rubric criteria and two exact-answer
  checks per part, one accepted answer per check and no exact-answer leaks in the part text.
- Verified the reference answers independently from the fictional Fernhill samples:
  - `d04-sample-run-count` is `3`: `SAMPLE_REQUESTS` has three rows, `SIM-101` to `SIM-103`.
  - `d04-invalid-request-issue-count` is `9`: `RAW_INVALID_REQUEST` gives `runId`
    (`invalid-id`), `channel` (`invalid-option`), `seed` (`out-of-range`), `drawCount`
    (`not-integer`), `weights[0]` (`out-of-range`), `weights[1]` (`invalid-type`),
    `weights[2]` (`out-of-range`), `alpha` (`unknown-key`) and `zeta` (`unknown-key`).
  - `d04-run-101-draw-total-units` is `1094`: baseline states `148, 545, 294, 27` with weights
    `5, 15, 5, 15` and offset `10` give draws `163, 570, 309, 52`; their sum is
    `163+570+309+52=1094`.
  - `d04-run-102-draw-total-units` is `2269`: stress states `7, 202, 687, 842, 407` with
    weights `1, 9, 4, 1, 9` and offset `20` give draws `28, 231, 711, 863, 436`; their sum is
    `28+231+711+863+436=2269`.
  - `d04-sample-observation-count` is `6`: `SAMPLE_OBSERVATIONS` has six rows, `OB-101` to
    `OB-106`.
  - `d04-invalid-batch-issue-count` is `3`: `INVALID_OBSERVATION_BATCH` gives
    `observations[1].pairId` (`duplicate-pair`), `observations[2].pairId` (`duplicate-pair`)
    and `observations` (`zero-x-variance`).
  - `d04-regression-slope-milli-units` is `2000`: with `n=6`, `sumX=21`, `sumY=60`, `sumXX=91`
    and `sumXY=245`, numerator `6*245-21*60=210`, denominator `6*91-21*21=105`, slope
    `210/105=2`, so `2*1000=2000`.
  - `d04-regression-sse-milli-units` is `12000`: predictions `5, 7, 9, 11, 13, 15` give
    residuals `1, -2, 1, 1, -2, 1`; squares sum to `1+4+1+1+4+1=12`, so `12*1000=12000`.
  - `d04-prediction-at-x-5-milli-units` is `13000`: intercept is `10-2*3.5=3` (`3000`
    milli-units), so `2000*5+3000=10000+3000=13000`.
  - `d04-r-squared-milli` is `854`: total squares are `16+25+0+4+1+36=82`, so
    `1-12/82=70/82≈0.8536585`, rounded to `854` milli.
- Updated D04 content, the dashboard copy in both languages and the curriculum comments to show
  C01 through C06 and optional D01, D02, D03 and D04 as reviewed checks-only pilots and leave
  D05 and D06 review-pending. The focused D01/D02/D03/D04 smoke test covers D04 locked until
  M13 and M14 on a fresh record, opening after both prerequisites, checks-only notice, source
  draft persistence, notes draft persistence, blank-notes refusal, a wrong exact answer as an
  80-point critical-error variant 1 attempt, a passing variant 2 attempt at 100 points with
  evidence notes, reload persistence and no horizontal overflow at 390 px; it keeps the D01,
  D02 and D03 flows and also opens D05 at 390 px, confirms the no-reviewed-assessment notice and
  refuses its evidence-only pass without storing one.
- Updated the registry and traceability docs: ten capstone pilots are registered and reviewed
  (required C01 through C06 and optional D01, D02, D03 and D04); the two optional domain
  capstones D05 and D06 stay review-pending; course completion stays unreachable because
  modules other than M13 and M14 have no reviewed assessment and cannot pass (OI-026, OI-041),
  not because of D04.
- Verified the reference implementation and checks with the pinned TypeScript 7.0.2 strict
  configuration and the test suites: `npm run test -w @ct/course-core --
  src/capstoneD04Reference.test.ts` passed 7 tests; `npm run typecheck` exited 0; `npm test`
  exited 0 with 779 unit tests (636 core, including the 7 D04 reference tests, and 143 web);
  `npm run validate:content` exited 0; and `npm run build` exited 0. Browser results and
  commands are in `docs/CROSS-BROWSER.md`, `docs/TEST-PLAN.md` and `docs/CURRENT-STATE.md`.
- Browser checks after D04 registration: the focused D01/D02/D03/D04 smoke test passed on
  Chromium (45.7s). The full Chromium suite and the Firefox and WebKit suites were not rerun
  for D04.

## Limits that remain

- No separate-agent review, human review or Spanish certification is claimed.
- No browser TypeScript compiler or execution sandbox exists (ADR 0014); project source and
  tests are not executed or inspected by the app. The checks-only gate does not independently
  verify that the learner's library compiles, passes tests or meets every acceptance criterion.
- D04 is fictional: its studio name, run identifiers, pair identifiers, seeds, weights,
  offsets, draws, coordinates, units, formulas, thresholds, issue codes and rules are synthetic
  Fernhill course data, not real simulation, sampling, statistical, regression, forecasting,
  scientific, financial or investment data, formulas, rules or advice. The generator uses
  synthetic course constants, is not a real random-number standard and must not be used for
  cryptography, security, lotteries or unbiased sampling. `MilliUnits` and `Milli` values are
  scaled by 1,000 and rounded by the stated rules.
- At the time of this review C01, C02, C03, C04, C05 and C06 are the six reviewed required
  capstone pilots and D01, D02, D03 and D04 are the first four reviewed optional domain pilots.
  Later status (2026-12-19): optional D05 was reviewed under ADR 0025; the remaining optional
  domain capstone D06 remains review-pending without a brief or assessment (OI-041). Course
  completion remains unreachable because modules other than M13 and M14 have no reviewed
  assessment and cannot pass (OI-026, OI-041).
- C06, D01, D02, D03, D04 and D05 were registered after the accessibility contrast audit in
  `docs/A11Y-AUDIT.md`; none of the reviewed capstone workspaces was part of that audit.
  Physical devices and screen readers were not tested.
- The full Firefox and WebKit suites predate D04 and D05 registration and were not rerun for
  these changes; the focused D01/D02/D03/D04 smoke test passed on Chromium (45.7s) and the
  focused D01/D02/D03/D04/D05 smoke test passed on Chromium (45.1s). The full Chromium suite was
  not rerun for D04 or D05 either.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
