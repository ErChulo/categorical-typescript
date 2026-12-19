# C05 review record

Date: 2026-12-18
Status: reviewed pilot; registered in `apps/web/src/content/capstone-assessments.json`
Reviewer type: owner-delegated author review (the coding agent in this workspace). This is
**not** a separate-agent review, **not** human review, and the Spanish text is **not**
ASD-STE100 certified.

## Owner decision and checks-only gate

On 2026-12-18 the repository owner instructed the agent to author and register C05 with the
same checks-only pilot format as C01–C04. ADR 0019 records C05 as the fifth reviewed pilot and
reuses the ADR 0015 gate unchanged: five parts, four five-point rubric criteria per part, two
exact-answer checks per part (ten answers total), five part evidence fields, non-blank notes
and a three-attempt limit.

The browser engine checks the ten exact answers, the five evidence fields, the capstone notes
and the three-attempt limit. It does not compile or execute the learner's TypeScript project.
The workspace stores the source draft and notes; the learner runs `npx tsc --noEmit` and the
project tests in their own terminal or editor and records the commands and observed results in
the notes. This limit is stated in the brief and in the capstone UI. A pass therefore records
that the learner answered the checks and wrote non-blank evidence; it does not by itself prove
that the project code exists or passes. C05 is a fictional course pilot, not a credential.

## Scope reviewed

- English brief: [C05-brief-en.md](C05-brief-en.md).
- Spanish brief: [C05-brief-es.md](C05-brief-es.md), compared section by section for equal
  rules, sample configuration, API, formulas, tables, acceptance criteria and limits.
- Five assessment parts (`rule-model-and-configuration`, `condition-evaluation`,
  `rule-selection-and-priority`, `effects-and-exact-floors`, `run-trace-and-verification`),
  each with four five-point rubric criteria and two exact-answer checks (ten answers total,
  answers only in `apps/web/src/content/capstone-assessments.json`).
- Reference implementation and tests:
  `packages/course-core/src/capstoneC05Reference.test.ts`. The tests derive all ten answers,
  trusted case and rule-set invariants, all condition kinds and boundaries, inclusive
  comparisons, empty combinators, deterministic priority and identifier sorting, all effect
  handlers and exact scale floors, decision traces, review reasons, empty and disabled rule
  cases, and frozen-input purity.
- Capstone registration, prerequisite chain (C05 opens after C04 and the C05 pass opens C06),
  workspace flows and browser coverage extended in the existing C01/C02/C03/C04/C05 smoke test.

## Review outcome

Pass after fixes, with no known material defect in the pilot. Fixes made during the review:

- Added the full learner-facing Spanish brief and acceptance criteria matching the English
  brief, including the paired-brief notice and the fictional-domain notice.
- Kept every threshold, sample rule, case value, API type, table and check answer identical in
  both languages.
- Guarded C05 rubrics and the part-5 prompt against exact-answer disclosure, and added C05 to
  the registry test that pins four five-point rubric criteria and two exact-answer checks per
  part and one accepted answer per C05 check.
- Verified the reference answers independently from the synthetic Larkspur samples:
  - `c05-rule-count` is `9`: `SAMPLE_RULES.rules` has nine rules (`R01` to `R09`).
  - `c05-enabled-rule-count` is `8`: only `R08` has `enabled: false`.
  - `c05-condition-match-count` is `6`: `R02`, `R04`, `R05`, `R06`, `R07` and `R08` match
    `SAMPLE_CASE`, including disabled `R08`; `R01`, `R03` and `R09` do not match.
  - `c05-matching-min-priority` is `5`: matching disabled `R08` has priority `5`, the smallest
    among matching rules.
  - `c05-selected-rule-ids` is `R02,R04,R05,R06,R07`: enabled matches sorted by ascending
    priority, then ascending identifier.
  - `c05-priority-40-order` is `R05,R06`: both rules have priority `40`, and `R05` sorts before
    `R06`.
  - `c05-scaled-units` is `232`: `R02` scales 258 by 900 permille, giving
    `Math.floor(232.2) = 232`.
  - `c05-after-add-units` is `262`: `R04` adds 30 to 232.
  - `c05-decision-count` is `5`: the five selected rules each add one decision.
  - `c05-final-units` is `250`: cap 280 leaves 262, flag-review `low-service` leaves 262, and
    cap 250 gives 250.
- Clarified in both briefs and the part 1 rubric that C05 maps C04's `participantId` to
  `caseId`, reads `serviceMonths` from the trusted participant record, uses 0 for `not-eligible`
  outcome units, and adds `dependentCount` as an extra synthetic fixture field; made `runRules`
  delegate effect arithmetic to `applyEffect`; and added browser checks that C06 is locked
  until C05 passes and opens after the C05 pass.
- Verified the reference implementation with the pinned TypeScript 7.0.2 strict configuration
  and the test suites: `npm run typecheck` exited 0; `npm test` exited 0 with 744 unit tests
  (601 core, including the 7 C05 reference tests, and 143 web); `npm run validate:content`
  exited 0; and `npm run build` exited 0. Browser results and commands are in
  `docs/CROSS-BROWSER.md`, `docs/TEST-PLAN.md` and `docs/CURRENT-STATE.md`.
- Browser checks after C05 registration: the combined C01/C02/C03/C04/C05 smoke test passed on
  Chromium (46.2s) and WebKit (53.6s), covering C06 locked until C05, C05 locked until C04,
  opening after prerequisites, drafts, blank-notes refusal, wrong-answer rejection, pass,
  reload persistence and C06 opening after the C05 pass; the full Chromium suite passed on the
  C01/C02/C03/C04/C05 tree (54 passed, 5.0m).

## Limits that remain

- No separate-agent review, human review or Spanish certification is claimed.
- No browser TypeScript compiler or execution sandbox exists (ADR 0014); project source and
  tests are not executed by the app. The checks-only gate does not independently verify that
  the learner's engine compiles, passes tests, or stays pure.
- C05 is fictional: its case identifiers, rule identifiers, priorities, thresholds, effects,
  unit values and sample configuration are synthetic Larkspur course rules, not pension,
  claims, underwriting, billing, tax, legal, accounting or plan-administration rules, and no
  real plan, policy, table, statute or rule is cited. Rules are data only and use no `eval`,
  `new Function` or generated code.
- At the time of this review C01, C02, C03, C04 and C05 were the only reviewed capstone pilots;
  C06 was reviewed later under ADR 0020, and optional D01, D02, D03, D04 and D05 were reviewed
  later under ADR 0021, ADR 0022, ADR 0023, ADR 0024 and ADR 0025. The remaining optional domain
  capstone D06 remains review-pending without a brief or assessment (OI-041). Course completion remains
  unreachable
  because modules other than M13 and M14 have no reviewed assessment and cannot pass (OI-026,
  OI-041).
- C05 was registered after the accessibility contrast audit in `docs/A11Y-AUDIT.md`; none of
  the reviewed C01 through C06, D01, D02, D03, D04 and D05 workspaces was part of that audit.
  Physical
  devices and screen readers were not tested.
- The full Firefox and WebKit suites predate C05 registration and were not rerun for this
  change; the focused C01/C02/C03/C04/C05 smoke test passed on Chromium (46.2s) and WebKit
  (53.6s) and the full Chromium suite passed (54 passed, 5.0m).

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
