# C02 review record

Date: 2026-12-18
Status: reviewed pilot; registered in `apps/web/src/content/capstone-assessments.json`
Reviewer type: owner-delegated author review (the coding agent in this workspace). This is
**not** a separate-agent review, **not** human review, and the Spanish text is **not**
ASD-STE100 certified.

## Owner decision and checks-only gate

On 2026-12-18 the repository owner instructed the agent to author and register C02 with the
same checks-only pilot format as C01. ADR 0016 records C02 as the second reviewed pilot and
reuses the ADR 0015 gate unchanged: five parts, four five-point rubric criteria per part, two
exact-answer checks per part (ten answers total), five part evidence fields, non-blank notes
and a three-attempt limit.

The browser engine checks the ten exact answers, the five evidence fields, the capstone notes
and the three-attempt limit. It does not compile or execute the learner's TypeScript project.
The workspace stores the source draft and notes; the learner runs `npx tsc --noEmit` and the
project tests in their own terminal or editor and records the commands and observed results in
the notes. This limit is stated in the brief and in the capstone UI. A pass therefore records
that the learner answered the checks and wrote non-blank evidence; it does not by itself prove
that the project code exists or passes. C02 is a fictional course pilot, not a credential.

## Scope reviewed

- English brief: [C02-brief-en.md](C02-brief-en.md).
- Spanish brief: [C02-brief-es.md](C02-brief-es.md), compared section by section for equal
  rules, bounds, API, tables, acceptance criteria and limits.
- Five assessment parts (`basis-and-values`, `curried-valuation`, `sum-and-product-maps`,
  `options-and-partitions`, `relative-equivalence-and-verification`), each with four five-point
  rubric criteria and two exact-answer checks (ten answers total, answers only in
  `apps/web/src/content/capstone-assessments.json`).
- Reference implementation and tests:
  `packages/course-core/src/capstoneC02Reference.test.ts`. The tests derive all ten answers,
  both synthetic bases, exact integer values, basis-relative equivalence, both currying round
  trips, both handler round trips, both projection round trips, exhaustive option matching,
  the finite universe partition and frozen-input determinism.
- Capstone registration, prerequisite chain (C02 opens after C01), workspace flows and browser
  coverage extended in the existing C01/C02 smoke test.

## Review outcome

Pass after fixes, with no known material defect in the pilot. Fixes made during the review:

- Added the full learner-facing Spanish brief and acceptance criteria matching the English
  brief.
- Kept every threshold, domain bound, API type, table and check answer identical in both
  languages.
- Removed an explicit check-7 answer from the part-4 prompt so the learner derives it. The
  content test now pins four five-point rubric criteria and two exact-answer checks per pilot
  part, requires one accepted answer per C02 check, and guards C02 rubrics and the part-5 prompt
  against exact-answer disclosure.
- Verified the reference answers independently: `S = [100, 200, 300, 400]` under `BASIS_A`
  is `2000`; `S` under `BASIS_B` is `3000`; reversed `R = [400, 300, 200, 100]` under
  `BASIS_B` is `2000`; the curried valuation function count is `15625` (`5^6`); the
  sum-handler function count is `3125` (`5^(2+3)`); the paired-projection function count is
  `36` (`(3*2)^2`); the level option equivalent to `S` under `BASIS_B` is `300` annual units;
  the number of equivalence classes in the 81-stream universe under `BASIS_A` is `21`; the
  class of `[200, 0, 0, 200]` under `BASIS_A` has size `7`; and a level option of `200` annual
  units is equivalent to `R` only under `basis-b`.
- Verified the reference implementation with the pinned TypeScript 7.0.2 strict configuration
  and the test suites: `npm run typecheck` exited 0; `npm test` exited 0 with 580 core tests
  (including the 7 C02 reference tests) and 143 web tests; `npm run validate:content` exited
  0; and `npm run build` exited 0. Browser results and commands are in
  `docs/CROSS-BROWSER.md`, `docs/TEST-PLAN.md` and `docs/CURRENT-STATE.md`.
- Browser checks after C02 registration: the combined C01/C02 smoke test passed on Chromium
  (27.7s) and WebKit (28.5s); the full Chromium suite passed on the C01/C02 tree (54 passed,
  4.9m). The full Firefox and WebKit runs predate C02 and were not rerun for this change.

## Limits that remain

- No separate-agent review, human review or Spanish certification is claimed.
- No browser TypeScript compiler or execution sandbox exists (ADR 0014); project source and
  tests are not executed by the app. The checks-only gate does not independently verify that
  the learner's library compiles, passes tests, or stays pure.
- C02 is fictional: its bases, weights, streams and rules are synthetic course rules, not
  actuarial, mortality, discount, legal, tax or plan-administration rules, and no real plan or
  table is cited.
- At the time of this review C01 and C02 were the only reviewed capstone pilots. C03, C04, C05
  and C06 were reviewed later under ADR 0017, ADR 0018, ADR 0019 and ADR 0020, and optional D01,
  D02, D03, D04 and D05 were reviewed later under ADR 0021, ADR 0022, ADR 0023, ADR 0024 and
  ADR 0025; the remaining optional domain capstone D06 remains review-pending without a brief
  or assessment (OI-041).
  Course completion remains unreachable because modules other than M13 and M14 have no reviewed
  assessment and cannot pass (OI-026, OI-041).
- C02 was registered after the accessibility contrast audit in `docs/A11Y-AUDIT.md`; none of
  the reviewed C01 through C06, D01, D02, D03, D04 and D05 workspaces was part of that audit.
  Physical
  devices and screen readers were not tested.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
