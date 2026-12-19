# C03 review record

Date: 2026-12-18
Status: reviewed pilot; registered in `apps/web/src/content/capstone-assessments.json`
Reviewer type: owner-delegated author review (the coding agent in this workspace). This is
**not** a separate-agent review, **not** human review, and the Spanish text is **not**
ASD-STE100 certified.

## Owner decision and checks-only gate

On 2026-12-18 the repository owner instructed the agent to author and register C03 with the
same checks-only pilot format as C01 and C02. ADR 0017 records C03 as the third reviewed pilot
and reuses the ADR 0015 gate unchanged: five parts, four five-point rubric criteria per part,
two exact-answer checks per part (ten answers total), five part evidence fields, non-blank
notes and a three-attempt limit.

The browser engine checks the ten exact answers, the five evidence fields, the capstone notes
and the three-attempt limit. It does not compile or execute the learner's TypeScript project.
The workspace stores the source draft and notes; the learner runs `npx tsc --noEmit` and the
project tests in their own terminal or editor and records the commands and observed results in
the notes. This limit is stated in the brief and in the capstone UI. A pass therefore records
that the learner answered the checks and wrote non-blank evidence; it does not by itself prove
that the project code exists or passes. C03 is a fictional course pilot, not a credential.

## Scope reviewed

- English brief: [C03-brief-en.md](C03-brief-en.md).
- Spanish brief: [C03-brief-es.md](C03-brief-es.md), compared section by section for equal
  rules, bounds, API, tables, acceptance criteria and limits.
- Five assessment parts (`validation-boundary`, `normalization-and-batch`,
  `reconciliation-tags`, `reconcile-partition`, `summary-and-verification`), each with four
  five-point rubric criteria and two exact-answer checks (ten answers total, answers only in
  `apps/web/src/content/capstone-assessments.json`).
- Reference implementation and tests:
  `packages/course-core/src/capstoneC03Reference.test.ts`. The tests derive all ten answers,
  strict object validation and issue accumulation, canonical identifiers, batch duplicate
  detection, tagged reconciliation entries, sorted field order, exhaustive matching, summary
  counts and units, and frozen-input determinism.
- Capstone registration, prerequisite chain (C03 opens after C02), workspace flows and browser
  coverage extended in the existing C01/C02/C03 smoke test.

## Review outcome

Pass after fixes, with no known material defect in the pilot. Fixes made during the review:

- Added the full learner-facing Spanish brief and acceptance criteria matching the English
  brief, including the paired-brief notice and the fictional-domain notice.
- Kept every threshold, domain bound, API type, table and check answer identical in both
  languages.
- Guarded C03 rubrics and the part-5 prompt against exact-answer disclosure, and added C03 to
  the registry test that pins four five-point rubric criteria and two exact-answer checks per
  part and one accepted answer per C03 check.
- Verified the reference answers independently from the synthetic Larkspur samples:
  - `c03-parse-issue-count` is `5`: the malformed object yields issues at `participantId`
    (`invalid-id`), `ageYears` (`out-of-range`), `status` (`invalid-option`), `annualUnits`
    (`missing-field`) and `source` (`unknown-key`); `serviceMonths` is valid.
  - `c03-first-error-code` is `invalid-id`: issues accumulate in field order with
    `participantId` first.
  - `c03-normalized-id` is `LK-007`: `' lk-007 '` is trimmed and uppercased.
  - `c03-batch-issue-count` is `3`: index 1 has `ageYears` (`invalid-type`) and `note`
    (`unknown-key`); index 2 has `duplicate-id` after canonicalization to `LK-007`; indices 0
    and 3 are valid.
  - `c03-conflict-field-count` is `2`: `LK-003` differs in `status` and `annualUnits`, while
    `ageYears` and `serviceMonths` match.
  - `c03-conflict-fields` is `status,annualUnits`: conflict fields follow the fixed field
    order.
  - `c03-entry-count` is `6`: the sorted union of roster and payroll identifiers is
    `LK-001` to `LK-006`.
  - `c03-matched-count` is `3`: `LK-001`, `LK-002` and `LK-006` match.
  - `c03-confirmed-units` is `1080`: matched units `120 + 240 + 480 = 840`, roster-only
    `LK-004` adds `60`, payroll-only `LK-005` adds `180`, and the conflict adds `0`.
  - `c03-conflict-count` is `1`: only `LK-003` conflicts.
- Verified the reference implementation with the pinned TypeScript 7.0.2 strict configuration
  and the test suites: `npm run typecheck` exited 0; `npm test` exited 0 with 730 unit tests
  (587 core, including the 7 C03 reference tests, and 143 web); `npm run validate:content`
  exited 0; and `npm run build` exited 0. Browser results and commands are in
  `docs/CROSS-BROWSER.md`, `docs/TEST-PLAN.md` and `docs/CURRENT-STATE.md`.
- Browser checks after C03 registration: the combined C01/C02/C03 smoke test passed on
  Chromium (28.7s) and WebKit (36.8s); the full Chromium suite passed on the C01/C02/C03 tree
  (54 passed, 4.3m).

## Limits that remain

- No separate-agent review, human review or Spanish certification is claimed.
- No browser TypeScript compiler or execution sandbox exists (ADR 0014); project source and
  tests are not executed by the app. The checks-only gate does not independently verify that
  the learner's library compiles, passes tests, or stays pure.
- C03 is fictional: its participant identifiers, offices, units, bounds and reconciliation
  rules are synthetic Larkspur course rules, not participant-registry, payroll, pension,
  privacy, identity, legal or plan-administration rules, and no real plan, table or rule is
  cited.
- At the time of this review C01, C02 and C03 were the only reviewed capstone pilots. C04, C05
  and C06 were reviewed later under ADR 0018, ADR 0019 and ADR 0020, and optional D01, D02, D03,
  D04 and D05 were reviewed later under ADR 0021, ADR 0022, ADR 0023, ADR 0024 and ADR 0025;
  the remaining optional domain capstone D06 remains review-pending without a brief or
  assessment (OI-041).
  Course
  completion remains unreachable because modules other than M13 and M14 have no reviewed
  assessment and cannot pass (OI-026, OI-041).
- C03 was registered after the accessibility contrast audit in `docs/A11Y-AUDIT.md`; none of
  the reviewed C01 through C06, D01, D02, D03, D04 and D05 workspaces was part of that audit.
  Physical
  devices and screen readers were not tested.
- The full Firefox and WebKit suites predate C03 registration and were not rerun for this
  change.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
