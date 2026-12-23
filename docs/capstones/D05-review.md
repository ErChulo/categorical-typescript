# D05 review record

Date: 2026-12-19
Status: reviewed optional pilot; registered in `apps/web/src/content/capstone-assessments.json`
Reviewer type: owner-delegated author review (the coding agent in this workspace). This is
**not** a separate-agent review, **not** human review, and the Spanish text is **not**
ASD-STE100 certified.

## Owner decision and checks-only gate

On 2026-12-19 the repository owner instructed the agent to author and register D05, the fifth
optional domain capstone, with the same checks-only pilot format as C01–C06 and D01–D04.
ADR 0025 records D05 as the eleventh reviewed pilot and reuses the ADR 0015 gate unchanged:
five parts, four five-point rubric criteria per part, two exact-answer checks per part (ten
answers total), five part evidence fields, non-blank notes and a three-attempt limit.

The browser engine checks the ten exact answers, the five evidence fields, the capstone notes
and the three-attempt limit. It does not compile or execute the learner's relational integrity
library or TypeScript project. The workspace stores the source draft and notes; the learner
runs `npx tsc --noEmit` and their own tests in their own terminal or editor and records the
actual commands and observed results in the notes. This limit is stated in both briefs and in
the capstone UI. A pass therefore records that the learner answered the checks and wrote
non-blank evidence; it does not by itself prove that the library or its tests exist or pass.
D05 is a fictional course pilot, not a real database, human-resources, payroll, budgeting,
audit, accounting, financial, legal, regulatory or compliance tool or advice.

## Scope reviewed

- English brief: [D05-brief-en.md](D05-brief-en.md).
- Spanish brief: [D05-brief-es.md](D05-brief-es.md), compared section by section for equal
  fictional-domain notice, registry model types, sample departments, employees and assignments,
  employee row parsing and issue order, key validation rules, foreign-key and budget checks,
  delete plans, registry audit, API, sample derivations, verification limits and acceptance
  criteria. The paired briefs have 12 identical code blocks, matching heading structure,
  matching table shapes and no wrapped inline-code spans.
- Five assessment parts (`relational-model-and-row-intake`,
  `primary-and-unique-keys`, `foreign-keys-and-department-budget`,
  `referential-actions-and-delete-plans`, `integrity-report-and-limits`), each with four
  five-point rubric criteria and two exact-answer checks (ten answers total, with accepted
  answers in `apps/web/src/content/capstone-assessments.json`; the learner-facing briefs include
  the derivation table at that time. It is now in `DERIVATIONS.md`).
- Reference implementation and tests: `packages/course-core/src/capstoneD05Reference.test.ts`.
  The tests cover the fictional Oakhollow model, readonly types and API, plain-object rejection,
  scalar field validation order, identifier normalization, exact option matching, range and
  integer rules, explicit `undefined`, top-level extra-key sorting, primary key order,
  composite `(employeeId, projectCode)` unique keys, first-occurrence recording, foreign-key
  issue order, department salary sums, strictly-over-budget rule, delete target lookup,
  dependent discovery and `blockingIds` order, restrict and cascade plans, exhaustive target
  handling with `assertNever`, audit issue order, report totals on success and failure, frozen
  input purity, repeated sample calls and all ten sample derivations. The content test separately
  validates the registered D05 assessment and its pinned answers.
- Capstone registration, prerequisite chain (optional D05 opens after M13 and M14) and browser
  coverage extended in the focused D01/D02/D03/D04/D05 smoke test.

## Review outcome

Pass after fixes, with no known material defect in the pilot. Work and fixes made during this
review:

- Added the full learner-facing Spanish brief and acceptance criteria matching the English
  brief, including the paired-brief notice, fictional-domain notice and identical code blocks,
  sample, tables and limits.
- Kept every identifier, sample value, validation order, issue code, API type, table and check
  answer identical in both languages. D05 uses synthetic registry units, not real money or
  measured records; its departments, employees, assignments, projects, budgets, salaries,
  hours, formulas and rules are fictional Oakhollow course data, not real database,
  human-resources, payroll, budgeting, audit, accounting, financial, legal, regulatory or
  compliance data, rules or advice.
- Added D05 to the registry test that pins four five-point rubric criteria and two exact-answer
  checks per part, one accepted answer per check and no exact-answer leaks in the part text.
- Reworded the assignment composite-key rubric criterion to avoid a long unwrapped path token
  that caused a 15 px horizontal overflow at 390 px in the D05 workspace; the focused smoke
  test then passed its 390 px fit check.
- Verified the reference answers independently from the fictional Oakhollow samples:
  - `d05-sample-employee-count` is `6`: `SAMPLE_EMPLOYEES` has six rows, `EM-101` to `EM-106`.
  - `d05-invalid-employee-issue-count` is `7`: `RAW_INVALID_EMPLOYEE` gives `employeeId`
    (`invalid-id`), `departmentId` (`invalid-id`), `status` (`invalid-option`), `grade`
    (`out-of-range`), `salaryUnits` (`not-integer`), `alpha` (`unknown-key`) and `zeta`
    (`unknown-key`).
  - `d05-sample-assignment-count` is `7`: `SAMPLE_ASSIGNMENTS` has seven rows, `AS-101` to
    `AS-107`.
  - `d05-invalid-key-issue-count` is `5`: `INVALID_KEY_*` gives
    `departments[2].departmentId` (`duplicate-primary-key`), `employees[1].employeeId`
    (`duplicate-primary-key`), `assignments[1].assignmentId` (`duplicate-primary-key`),
    `assignments[2].employeeId+projectCode` (`duplicate-unique-key`) and
    `assignments[3].employeeId+projectCode` (`duplicate-unique-key`).
  - `d05-sample-department-count` is `4`: `SAMPLE_DEPARTMENTS` has four rows, `DP-101` to
    `DP-104`.
  - `d05-reference-issue-count` is `5`: `INVALID_REFERENCE_*` gives
    `employees[2].departmentId` (`unknown-department`), `assignments[1].employeeId`
    (`unknown-employee`), `assignments[3].employeeId` (`unknown-employee`),
    `departments[0].departmentId` (`department-over-budget`) and
    `departments[1].departmentId` (`department-over-budget`).
  - `d05-restrict-blocking-id-count` is `5`: deleting `DP-102` with `restrict` blocks on
    employees `EM-103`, `EM-105` and assignments `AS-104`, `AS-105`, `AS-107`, so `2+3=5`.
  - `d05-cascade-remaining-hours-units` is `170`: deleting `DP-102` with `cascade` removes
    `AS-104`, `AS-105` and `AS-107`; remaining hours are `40+25+60+45=170`.
  - `d05-sample-total-hours-units` is `235`: sample assignment hours are
    `40+25+60+30+20+45+15=235`.
  - `d05-audit-issue-count` is `6`: `INVALID_REGISTRY_*` gives
    `employees[3].employeeId` (`duplicate-primary-key`), `assignments[2].assignmentId`
    (`duplicate-primary-key`), `assignments[3].employeeId+projectCode`
    (`duplicate-unique-key`), `employees[2].departmentId` (`unknown-department`),
    `assignments[4].employeeId` (`unknown-employee`) and `departments[1].departmentId`
    (`department-over-budget`).
- Updated D05 content, the dashboard copy in both languages and the curriculum comments to show
  C01 through C06 and optional D01, D02, D03, D04 and D05 as reviewed checks-only pilots and
  leave D06 review-pending. The focused D01/D02/D03/D04/D05 smoke test covers D05 locked until
  M13 and M14 on a fresh record, opening after both prerequisites, checks-only notice, source
  draft persistence, notes draft persistence, blank-notes refusal, a wrong exact answer as an
  80-point critical-error variant 1 attempt, a passing variant 2 attempt at 100 points with
  evidence notes, reload persistence and no horizontal overflow at 390 px; it keeps the D01,
  D02, D03 and D04 flows and also opens D06 at 390 px, confirms the no-reviewed-assessment
  notice and refuses its evidence-only pass without storing one.
- Updated the registry and traceability docs: eleven capstone pilots are registered and reviewed
  (required C01 through C06 and optional D01, D02, D03, D04 and D05); the remaining optional
  domain capstone D06 stays review-pending; course completion stays unreachable because modules
  other than M13 and M14 have no reviewed assessment and cannot pass (OI-026, OI-041), not
  because of D05.
- Verified the reference implementation and checks with the pinned TypeScript 7.0.2 strict
  configuration and the test suites: `npm run test -w @ct/course-core --
  src/capstoneD05Reference.test.ts` passed 7 tests; `npm run typecheck` exited 0; `npm test`
  exited 0 with 786 unit tests (643 core, including the 7 D05 reference tests, and 143 web);
  `npm run validate:content` exited 0; and `npm run build` exited 0. Browser results and
  commands are in `docs/CROSS-BROWSER.md`, `docs/TEST-PLAN.md` and `docs/CURRENT-STATE.md`.
- Browser checks after D05 registration: the focused D01/D02/D03/D04/D05 smoke test passed on
  Chromium (45.1s). The full Chromium suite and the Firefox and WebKit suites were not rerun
  for D05.

## Limits that remain

- No separate-agent review, human review or Spanish certification is claimed.
- No browser TypeScript compiler or execution sandbox exists (ADR 0014); project source and
  tests are not executed or inspected by the app. The checks-only gate does not independently
  verify that the learner's library compiles, passes tests or meets every acceptance criterion.
- D05 is fictional: its registry name, department, employee, assignment and project
  identifiers, regions, status options, grades, budgets, salaries, hours, formulas, thresholds,
  issue codes and rules are synthetic Oakhollow course data, not real database,
  human-resources, payroll, budgeting, audit, accounting, financial, legal, regulatory or
  compliance data, formulas, rules or advice. The registry and its checks are course exercises
  only and are not suitable for real personnel, payroll, budget or compliance decisions.
- At the time of this review C01, C02, C03, C04, C05 and C06 are the six reviewed required
  capstone pilots and D01, D02, D03, D04 and D05 are the first five reviewed optional domain
  pilots. The remaining optional domain capstone D06 remains review-pending without a brief or
  assessment (OI-041). Course completion remains unreachable because modules other than M13 and
  M14 have no reviewed assessment and cannot pass (OI-026, OI-041).
- C06, D01, D02, D03, D04 and D05 were registered after the accessibility contrast audit in
  `docs/A11Y-AUDIT.md`; none of the reviewed capstone workspaces was part of that audit.
  Physical devices and screen readers were not tested.
- The full Firefox and WebKit suites predate D05 registration and were not rerun for this
  change; the focused D01/D02/D03/D04/D05 smoke test passed on Chromium (45.1s). The full
  Chromium suite was not rerun for D05 either.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
