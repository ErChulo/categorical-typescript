# C06 review record

Date: 2026-12-18
Status: reviewed pilot; registered in `apps/web/src/content/capstone-assessments.json`
Reviewer type: owner-delegated author review (the coding agent in this workspace). This is
**not** a separate-agent review, **not** human review, and the Spanish text is **not**
ASD-STE100 certified.

## Owner decision and checks-only gate

On 2026-12-18 the repository owner instructed the agent to author and register C06, the last
required capstone, with the same checks-only pilot format as C01–C05. ADR 0020 records C06 as
the sixth reviewed pilot and reuses the ADR 0015 gate unchanged: five parts, four five-point
rubric criteria per part, two exact-answer checks per part (ten answers total), five part
evidence fields, non-blank notes and a three-attempt limit.

The browser engine checks the ten exact answers, the five evidence fields, the capstone notes
and the three-attempt limit. It does not compile or execute the learner's offline SPA or
TypeScript project. The workspace stores the source draft and notes; the learner runs
`npx tsc --noEmit`, tests, `npm run build` and `npm run build:offline` in their own terminal
or editor and records the actual commands and observed results in the notes. This limit is
stated in both briefs and in the capstone UI. A pass therefore records that the learner
answered the checks and wrote non-blank evidence; it does not by itself prove that the
application, its persistence or its offline build exists or passes. C06 is a fictional
course pilot, not a credential.

## Scope reviewed

- English brief: [C06-brief-en.md](C06-brief-en.md).
- Spanish brief: [C06-brief-es.md](C06-brief-es.md), compared section by section for equal
  fictional-domain notice, trusted-row scope, model types, sample workspace, helpers, import
  rules, migration, serialization, UI and storage requirements, offline delivery, API, sample
  derivations, verification limits and acceptance criteria.
- Five assessment parts (`application-shell-and-workbench-model`,
  `state-reducer-and-selection`, `versioned-import-migration-and-export`,
  `accessible-bilingual-workbench-ui`, `offline-persistence-build-and-verification`), each
  with four five-point rubric criteria and two exact-answer checks (ten answers total, with
  accepted answers in `apps/web/src/content/capstone-assessments.json`; the learner-facing
  briefs include the derivation table at that time. It is now in `DERIVATIONS.md`).
- Reference implementation and tests:
  `packages/course-core/src/capstoneC06Reference.test.ts`. The tests cover the workbench model
  and trusted-row invariants, the sample workspace, every filter and action, selection repair,
  review clearing and restoring, status counts and view model, empty states, frozen-input
  purity, every import issue code and validation-order edge, failed-row identifier
  registration, duplicate review reason acceptance, version 1 migration, version 2 round trip,
  canonical serialization and sample derivations. The content test separately validates the
  registered C06 assessment and its pinned answers.
- Capstone registration, prerequisite chain (C06 opens after C05) and browser coverage
  extended in the existing combined C01 through C06 smoke test.

## Review outcome

Pass after fixes, with no known material defect in the pilot. Work and fixes made during
this review:

- Added the full learner-facing Spanish brief and acceptance criteria matching the English
  brief, including the paired-brief notice, fictional-domain notice and identical code blocks,
  sample, tables and limits.
- Kept every identifier, sample value, validation order, issue code, API type, table and check
  answer identical in both languages. C06 explicitly treats trusted C04 weighting rows and
  trusted C05 rule-run results as case rows; it does not recompute valuations or rules, validate
  raw participant records or run rule sets.
- Guarded every C06 prompt and rubric against exact-answer disclosure, and added C06 to the
  registry test that pins four five-point rubric criteria and two exact-answer checks per part,
  one accepted answer per check and no exact-answer leaks in the part text.
- Tightened the reference import check to accept only plain objects and reject `Date`, `Map`
  and class instances as `not-object`, matching the brief; extended the existing seven tests
  to exercise all twelve import issue codes, sorted extra keys, reference-map edge cases and
  duplicate review reason acceptance without changing the test count.
- Verified the reference answers independently from the synthetic Larkspur samples:
  - `c06-case-count` is `6`: `SAMPLE_WORKSPACE.cases` has six rows, `LK-101` to `LK-106`.
  - `c06-review-reason-count` is `4`: `LK-102` has one reason, `LK-105` has one and `LK-106`
    has two; the other rows have none.
  - `c06-review-filter-ids` is `LK-102,LK-105,LK-106`: those are the cases with review reasons
    in stored order while `clearedReviewIds` is empty.
  - `c06-next-selection-after-clear` is `LK-105`: clearing the initially selected `LK-102`
    under the review filter hides it, so the first remaining visible case is `LK-105`.
  - `c06-invalid-issue-count` is `7`: `workspaceId` (`invalid-id`), `cases.1.extra`
    (`unknown-key`), `cases.2.caseId` (`duplicate-id`), `cases.2.retirementTag`
    (`invalid-option`), `clearedReviewIds.1` (`duplicate-id`), `clearedReviewIds.2`
    (`unknown-case`) and `extra` (`unknown-key`).
  - `c06-migrated-case-count` is `3`: `RAW_V1_IMPORT` has valid rows `LK-101`, `LK-102` and
    `LK-103`; migration sets `filter: 'all'`, `clearedReviewIds: []`, `version: 2` and
    `migratedFrom: 1`.
  - `c06-review-visible-units` is `500`: `250 + 0 + 250` over the review filter rows.
  - `c06-empty-state-value` is `no-review-matches`: clearing all review rows under the review
    filter leaves no visible case while `filter` stays `'review'`.
  - `c06-total-final-units` is `1120`: `250 + 250 + 120 + 250 + 0 + 250`.
  - `c06-export-char-count` is `956`: the compact JSON of
    `serializeWorkspace(SAMPLE_WORKSPACE)` has 956 UTF-16 code units.
- Updated C06 content, the dashboard copy in both languages and the curriculum comments to
  show C01 through C06 as the six reviewed required pilots and leave the six optional domain
  capstones D01–D06 review-pending. The combined smoke test now covers C06 locked until C05,
  opening after C05, checks-only notices, source draft persistence across reload, blank-notes
  refusal, a wrong exact answer as an 80-point critical-error variant 1 attempt, a passing
  variant 2 attempt at 100 points with evidence notes, reload persistence and the absence of
  the former review-pending notice. The separate small-screen D01 test still confirms that an
  optional unreviewed capstone refuses a pass.
- Updated the registry and traceability docs: all six C01–C06 pilots are registered and
  reviewed; course completion stays unreachable because modules other than M13 and M14 have no
  reviewed assessment and cannot pass (OI-026, OI-041), not because C06 is unreviewed.
- Verified the reference implementation and checks with the pinned TypeScript 7.0.2 strict
  configuration and the test suites: `npx vitest run src/capstoneC06Reference.test.ts` in
  `packages/course-core` passed 7 tests; `npm run typecheck` exited 0; `npm test` exited 0
  with 751 unit tests (608 core, including the 7 C06 reference tests, and 143 web);
  `npm run validate:content` exited 0; and `npm run build` exited 0. Browser results and
  commands are in `docs/CROSS-BROWSER.md`, `docs/TEST-PLAN.md` and `docs/CURRENT-STATE.md`.
- Browser checks after C06 registration: the combined C01 through C06 smoke test passed on
  Chromium (55.0s) and WebKit (1.1m), and the full Chromium suite passed (54 passed, 5.9m,
  354s).

## Limits that remain

- No separate-agent review, human review or Spanish certification is claimed.
- No browser TypeScript compiler or execution sandbox exists (ADR 0014); project source,
  tests and the learner's offline builds are not executed or inspected by the app. The
  checks-only gate does not independently verify that the learner's SPA compiles, passes
  tests, persists data, meets accessibility requirements or builds offline.
- C06 is fictional: its workspace identifiers, case identifiers, tags, units, review reasons,
  numbers, dates and rules are synthetic Larkspur course data, not pension, actuarial, claims,
  underwriting, billing, tax, legal, accounting, plan-administration or real plan data or
  rules. Its units are synthetic course units, not money. Local browser storage is not
  tamper-proof and no security certification is claimed.
- At the time of this review C01, C02, C03, C04, C05 and C06 were the only reviewed capstone
  pilots. Later status (2026-12-19): optional D01 was reviewed under ADR 0021, optional D02 under
  ADR 0022, optional D03 under ADR 0023, optional D04 under ADR 0024 and optional D05 under ADR
  0025; the remaining optional domain capstone D06 remains review-pending without a brief or
  assessment (OI-041). Course
  completion remains unreachable because modules other than M13 and M14 have no reviewed
  assessment and cannot pass (OI-026, OI-041).
- C06 was registered after the accessibility contrast audit in `docs/A11Y-AUDIT.md`; none of
  the reviewed C01 through C06, D01, D02, D03, D04 and D05 workspaces was part of that audit.
  Physical
  devices and screen readers were not tested.
- The full Firefox and WebKit suites predate C06 registration and were not rerun for this
  change; the focused C01 through C06 smoke test passed on Chromium (55.0s) and WebKit (1.1m)
  and the full Chromium suite passed (54 passed, 5.9m).

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
