# C01 review record

Date: 2026-12-18
Status: reviewed pilot; registered in `apps/web/src/content/capstone-assessments.json`
Reviewer type: owner-delegated author review (the coding agent in this workspace). This is
**not** a separate-agent review, **not** human review, and the Spanish text is **not**
ASD-STE100 certified.

## Owner decision and checks-only gate

On 2026-12-18 the repository owner instructed the agent to solve the blocked items and accepted
all recommendations, delegating the required product choices ("I will accept all your
recommendations. I cant help you on these at all."). The accepted recommendation for C01 is a
**checks-only pilot gate**, recorded as ADR 0015.

The browser engine checks the ten exact answers, the five evidence fields, the capstone notes
and the three-attempt limit. It does not compile or execute the learner's TypeScript project.
The workspace stores the source draft and notes; the learner runs `npx tsc --noEmit` and the
project tests in their own terminal or editor and records the commands and observed results in
the notes. This limit is stated in the brief and in the capstone UI. A pass therefore records
that the learner answered the checks and wrote non-blank evidence; it does not by itself prove
that the project code exists or passes. C01 is a fictional course pilot, not a credential.

## Scope reviewed

- English brief: [C01-brief-en.md](C01-brief-en.md).
- Spanish brief: [C01-brief-es.md](C01-brief-es.md), compared section by section for equal
  rules, bounds, API, tables, acceptance criteria and limits.
- Five assessment parts, each with four five-point rubric criteria and two exact-answer checks
  (ten answers total, answers only in `apps/web/src/content/capstone-assessments.json`).
- Reference implementation and tests:
  `packages/course-core/src/capstoneC01Reference.test.ts`. The tests derive all ten answers,
  the six vesting bands, validation precedence, the second rule set, both currying round trips,
  the 64 and 4096 function counts and the 17 reachable decision pairs.

## Review outcome

Pass after fixes, with no known material defect in the pilot. Fixes made during the review:

- Added the full learner-facing Spanish brief and acceptance criteria.
- Kept every threshold, error code, API type and check answer identical in both languages.
- Verified the reference answers independently: error count `3`; valid facts `145442`; vesting
  at 299 months `80`; smallest month count for 100 percent `300`; sequence
  `normal, early, deferred-vested, not-eligible`; second-rule tag `early`; function counts `64`
  and `4096`; reachable pairs `17`; the tag never below 100 percent is `early`.
- Verified the reference implementation with the pinned TypeScript 7.0.2 strict configuration
  and the test suites: `npm run typecheck` exited 0; `npm test` exited 0 with 573 core tests
  (including the 7 C01 reference tests) and 143 web tests; `npm run validate:content` exited 0;
  and `npm run build` exited 0. Browser results and commands are in `docs/CROSS-BROWSER.md`,
  `docs/TEST-PLAN.md` and `docs/CURRENT-STATE.md`.

## Limits that remain

- No separate-agent review, human review or Spanish certification is claimed.
- No browser TypeScript compiler or execution sandbox exists (ADR 0014); project source and
  tests are not executed by the app.
- At the time of this review the other 11 capstones remained review-pending without briefs or
  assessments (OI-041); C02, C03, C04, C05 and C06 were reviewed later under ADR 0016, ADR 0017,
  ADR 0018, ADR 0019 and ADR 0020, optional D01 was reviewed later under ADR 0021, optional D02
  under ADR 0022, optional D03 under ADR 0023, optional D04 under ADR 0024 and optional D05
  under ADR 0025; the remaining optional domain capstone D06 stays review-pending. Course
  completion remains unreachable
  because modules other than M13 and M14 have no reviewed assessment and cannot pass (OI-026,
  OI-041).

Later status (2026-12-19): optional D06 was reviewed under ADR 0026, so all twelve capstones
(C01 to C06 and D01 to D06) have reviewed pilot assessments and no capstone remains
review-pending. OI-041 stays open only for the missing reviewed assessments in the other
modules.
