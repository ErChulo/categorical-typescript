# D03 review record

Date: 2026-12-19
Status: reviewed optional pilot; registered in `apps/web/src/content/capstone-assessments.json`
Reviewer type: owner-delegated author review (the coding agent in this workspace). This is
**not** a separate-agent review, **not** human review, and the Spanish text is **not**
ASD-STE100 certified.

## Owner decision and checks-only gate

On 2026-12-19 the repository owner instructed the agent to author and register D03, the third
optional domain capstone, with the same checks-only pilot format as C01–C06, D01 and D02.
ADR 0023 records D03 as the ninth reviewed pilot and reuses the ADR 0015 gate unchanged: five
parts, four five-point rubric criteria per part, two exact-answer checks per part (ten answers
total), five part evidence fields, non-blank notes and a three-attempt limit.

The browser engine checks the ten exact answers, the five evidence fields, the capstone notes
and the three-attempt limit. It does not compile or execute the learner's ledger library or
TypeScript project. The workspace stores the source draft and notes; the learner runs
`npx tsc --noEmit` and their own tests in their own terminal or editor and records the actual
commands and observed results in the notes. This limit is stated in both briefs and in the
capstone UI. A pass therefore records that the learner answered the checks and wrote non-blank
evidence; it does not by itself prove that the library or its tests exist or pass. D03 is a
fictional course pilot, not a credential, accounting advice or an accounting standard.

## Scope reviewed

- English brief: [D03-brief-en.md](D03-brief-en.md).
- Spanish brief: [D03-brief-es.md](D03-brief-es.md), compared section by section for equal
  fictional-domain notice, model types, sample accounts and entries, parser rules, normal-side
  and signed-line rules, entry totals, posting validation and balance semantics, period filter,
  trial balance, summary and equation check, API, sample derivations, verification limits and
  acceptance criteria.
- Five assessment parts (`ledger-model-and-entry-intake`,
  `normal-sides-and-entry-totals`, `validation-and-posting`, `trial-balance-and-periods`,
  `ledger-summary-and-limits`), each with four five-point rubric criteria and two exact-answer
  checks (ten answers total, with accepted answers in
  `apps/web/src/content/capstone-assessments.json`; the learner-facing briefs include the
  derivation table at that time. It is now in `DERIVATIONS.md`).
- Reference implementation and tests: `packages/course-core/src/capstoneD03Reference.test.ts`.
  The tests cover the fictional Briar Cove ledger model, normalization, every parse code and
  validation-order edge, plain-object rejection, extra-key sorting for lines and top-level
  objects, line count and amount boundaries, explicit `undefined`, exhaustive normal-side and
  entry-side helpers, signed lines, entry totals and balanced-entry checks, posting issue order
  (unknown accounts in line order, then duplicate-entry, then unbalanced), accumulation across
  entries, no partial balances on failure, empty entry lists, chart-order balances with every
  opening, movement, closing, normal-side and normal-balance field, period filtering in stored
  order, balanced and unbalanced trial balances, empty trial balance, type normal balances,
  summary fields, the synthetic accounting-equation check, frozen-input purity, repeated calls
  and all ten sample derivations. The content test separately validates the registered D03
  assessment and its pinned answers.
- Capstone registration, prerequisite chain (optional D03 opens after M13 and M14) and browser
  coverage extended in the focused D01/D02/D03 smoke test.

## Review outcome

Pass after fixes, with no known material defect in the pilot. Work and fixes made during this
review:

- Added the full learner-facing Spanish brief and acceptance criteria matching the English
  brief, including the paired-brief notice, fictional-domain notice and identical code blocks,
  sample, tables and limits.
- Kept every identifier, sample value, validation order, issue code, API type, table and check
  answer identical in both languages. D03 uses synthetic ledger units, not money; its accounts,
  entries, periods, balances, formulas and rules are fictional Briar Cove course data, not real
  accounting, bookkeeping, double-entry, audit, tax, financial-reporting, legal or regulatory
  data, rules or advice.
- Added D03 to the registry test that pins four five-point rubric criteria and two exact-answer
  checks per part, one accepted answer per check and no exact-answer leaks in the part text.
- Verified the reference answers independently from the fictional Briar Cove samples:
  - `d03-sample-account-count` is `6`: `SAMPLE_ACCOUNTS` has six rows, `AC-101` to `AC-501`.
  - `d03-invalid-entry-issue-count` is `9`: `RAW_INVALID_ENTRY` gives `entryId`
    (`invalid-id`), `period` (`out-of-range`), `lines[0].accountId` (`invalid-id`),
    `lines[0].amountUnits` (`out-of-range`), `lines[1].side` (`invalid-option`),
    `lines[1].amountUnits` (`not-integer`), `lines[2].memo` (`unknown-key`), `alpha`
    (`unknown-key`) and `zeta` (`unknown-key`).
  - `d03-sample-entry-count` is `6`: `SAMPLE_ENTRIES` has six rows, `JE-101` to `JE-106`.
  - `d03-je-106-debit-units` is `75`: debit lines `40` on `AC-102` and `35` on `AC-501` give
    `40 + 35 = 75`; credit `AC-201` is `75`; difference `0`.
  - `d03-invalid-posting-issue-count` is `3`: `INVALID_POSTING_ENTRIES` gives
    `entries[0].lines[1].accountId` (`unknown-account`), `entries[1].entryId`
    (`duplicate-entry`) and `entries[1]` (`unbalanced`).
  - `d03-total-line-count` is `13`: entry line counts are `2,2,2,2,2,3`, so
    `2+2+2+2+2+3 = 13`.
  - `d03-period-2-debit-units` is `720`: period 2 entries are `JE-104` (debit `300`) and
    `JE-105` (debit `420`), so `300 + 420 = 720`.
  - `d03-closing-total-debit-units` is `3325`: closing debits are `2220,590,300,0,0,215`, so
    `2220+590+300+0+0+215 = 3325`; closing credits are `480,0,1025,800,1020,0 = 3325`.
  - `d03-cash-normal-balance-units` is `1740`: `AC-101` is an asset with normal side debit;
    opening debit `1200`, debit movement `600+420=1020`, credit movement `180+300=480`, so
    `1200 + 1020 - 480 = 1740`.
  - `d03-equation-difference-units` is `0`: type normal balances are asset `1740+590=2330`,
    liability `725`, equity `800`, revenue `1020` and expense `215`; the synthetic check
    `2330 - 725 - 800 - 1020 + 215 = 0`.
- Updated D03 content, the dashboard copy in both languages and the curriculum comments to show
  C01 through C06 and optional D01, D02 and D03 as reviewed checks-only pilots and leave D04 to
  D06 review-pending. The focused D01/D02/D03 smoke test covers D03 locked until M13 and M14 on
  a fresh record, opening after both prerequisites, checks-only notice, source draft
  persistence, notes draft persistence, blank-notes refusal, a wrong exact answer as an
  80-point critical-error variant 1 attempt, a passing variant 2 attempt at 100 points with
  evidence notes, reload persistence and no horizontal overflow at 390 px; it keeps the D01
  and D02 flows and also opens D04 at 390 px, confirms the no-reviewed-assessment notice and
  refuses its evidence-only pass without storing one.
- Updated the registry and traceability docs: nine capstone pilots are registered and reviewed
  (required C01 through C06 and optional D01, D02 and D03); the three optional domain capstones
  D04 to D06 stay review-pending; course completion stays unreachable because modules other
  than M13 and M14 have no reviewed assessment and cannot pass (OI-026, OI-041), not because of
  D03.
- Verified the reference implementation and checks with the pinned TypeScript 7.0.2 strict
  configuration and the test suites: `npm run test -w @ct/course-core --
  src/capstoneD03Reference.test.ts` passed 7 tests; `npm run typecheck` exited 0; `npm test`
  exited 0 with 772 unit tests (629 core, including the 7 D03 reference tests, and 143 web);
  `npm run validate:content` exited 0; and `npm run build` exited 0. Browser results and
  commands are in `docs/CROSS-BROWSER.md`, `docs/TEST-PLAN.md` and `docs/CURRENT-STATE.md`.
- Browser checks after D03 registration: the focused D01/D02/D03 smoke test passed on Chromium
  (36.6s). The full Chromium suite and the Firefox and WebKit suites were not rerun for D03.

## Limits that remain

- No separate-agent review, human review or Spanish certification is claimed.
- No browser TypeScript compiler or execution sandbox exists (ADR 0014); project source and
  tests are not executed or inspected by the app. The checks-only gate does not independently
  verify that the learner's library compiles, passes tests or meets every acceptance criterion.
- D03 is fictional: its studio name, account identifiers, entry identifiers, period labels,
  amounts, units, balances, formulas, thresholds, issue codes and rules are synthetic Briar
  Cove course data, not real accounting, bookkeeping, double-entry, audit, tax,
  financial-reporting, legal or regulatory data, formulas, rules or advice. Its units are
  synthetic ledger units, not money, and its periods are labels, not dates or accounting
  periods of a real entity.
- At the time of this review C01, C02, C03, C04, C05 and C06 are the six reviewed required
  capstone pilots and D01, D02 and D03 are the first three reviewed optional domain pilots.
  Later status (2026-12-19): optional D04 was reviewed under ADR 0024 and optional D05 under ADR
  0025; the remaining optional domain capstone D06 remains review-pending without a brief or
  assessment (OI-041). Course completion remains unreachable because modules other than M13 and M14 have
  no reviewed assessment and cannot pass (OI-026, OI-041).
- C06, D01, D02, D03, D04 and D05 were registered after the accessibility contrast audit in
  `docs/A11Y-AUDIT.md`; none of the reviewed capstone workspaces was part of that audit.
  Physical devices and screen readers were not tested.
- The full Firefox and WebKit suites predate D03, D04 and D05 registration and were not rerun
  for these changes; the focused D01/D02/D03 smoke test passed on Chromium (36.6s), the focused
  D01/D02/D03/D04 smoke test passed on Chromium (45.7s) and the focused D01/D02/D03/D04/D05
  smoke test passed on Chromium (45.1s). The full Chromium suite was not rerun for D03, D04 or
  D05 either.

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
