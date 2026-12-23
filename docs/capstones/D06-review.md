# D06 review record

Date: 2026-12-19
Status: reviewed optional pilot; registered in `apps/web/src/content/capstone-assessments.json`
Reviewer type: owner-delegated author review (the coding agent in this workspace). This is
**not** a separate-agent review, **not** human review, and the Spanish text is **not**
ASD-STE100 certified.

## Owner decision and checks-only gate

On 2026-12-19 the repository owner instructed the agent to author and register D06, the sixth
and last optional domain capstone, with the same checks-only pilot format as C01–C06 and
D01–D05. ADR 0026 records D06 as the twelfth reviewed pilot and reuses the ADR 0015 gate
unchanged: five parts, four five-point rubric criteria per part, two exact-answer checks per
part (ten answers total), five part evidence fields, non-blank notes and a three-attempt limit.

The browser engine checks the ten exact answers, the five evidence fields, the capstone notes
and the three-attempt limit. It does not compile or execute the learner's dimensional mechanics
and thermodynamics library or TypeScript project. The workspace stores the source draft and
notes; the learner runs `npx tsc --noEmit` and their own tests in their own terminal or editor
and records the actual commands and observed results in the notes. This limit is stated in both
briefs and in the capstone UI. A pass therefore records that the learner answered the checks and
wrote non-blank evidence; it does not by itself prove that the library or its tests exist or
pass. D06 is a fictional course pilot, not a real engineering, physics, thermodynamics,
mechanics, safety, environmental, industrial, metrology, legal or regulatory tool or advice.

## Scope reviewed

- English brief: [D06-brief-en.md](D06-brief-en.md).
- Spanish brief: [D06-brief-es.md](D06-brief-es.md), compared section by section for equal
  fictional-domain notice, registry model types, sample quantities, benches, thermal runs and
  mechanical states, quantity row parsing and issue order, dimension algebra and expected
  dimensions, thermal balance tolerance and bench heat limits, synthetic mechanical scores and
  limits, registry audit, API, sample derivations, verification limits and acceptance criteria.
  The paired briefs have 14 identical code blocks, 16 matching headings each, matching table
  shapes (two tables each) and no wrapped inline-code spans.
- Five assessment parts (`quantity-model-and-row-intake`,
  `dimension-consistency-checks`, `thermal-balance-and-heat-limits`,
  `mechanical-energy-and-state-checks`, `registry-audit-evidence-and-limits`), each with four
  five-point rubric criteria and two exact-answer checks (ten answers total, with accepted
  answers in `apps/web/src/content/capstone-assessments.json`; the learner-facing briefs include
  the derivation table at that time. It is now in `DERIVATIONS.md`).
- Reference implementation and tests: `packages/course-core/src/capstoneD06Reference.test.ts`.
  The tests cover the fictional Brindlemoor model, readonly types and API, plain-object
  rejection, quantity row validation order, identifier normalization, exact option matching,
  exponent and value range and integer rules, explicit `undefined`, top-level extra-key sorting,
  dimension multiplication, division, equality, formatting and expected dimensions, duplicate
  quantity checks, kind-dimension checks, thermal residual tolerance boundaries, unknown-bench
  checks, bench heat-limit checks, synthetic kinetic, potential and total energy scores,
  mechanical limit boundaries and duplicate states, registry audit issue order, report totals on
  success and failure, frozen input purity, repeated sample calls and all ten sample
  derivations. The content test separately validates the registered D06 assessment and its
  pinned answers.
- Capstone registration, prerequisite chain (optional D06 opens after M13 and M14) and browser
  coverage extended in the focused D01/D02/D03/D04/D05/D06 smoke test.

## Review outcome

Pass after fixes, with no known material defect in the pilot. Work and fixes made during this
review:

- Added the full learner-facing Spanish brief and acceptance criteria matching the English
  brief, including the paired-brief notice, fictional-domain notice and identical code blocks,
  sample, tables and limits.
- Kept every identifier, sample value, validation order, issue code, API type, table and check
  answer identical in both languages. D06 uses synthetic quantity, bench, run and state units,
  not real measurements or engineering records; its quantities, benches, runs, states, limits,
  tolerances, units, scores, formulas and rules are fictional Brindlemoor course data, not real
  engineering, physics, thermodynamics, mechanics, safety, environmental, industrial,
  metrology, legal or regulatory data, rules or advice.
- Added D06 to the registry test that pins four five-point rubric criteria and two exact-answer
  checks per part, one accepted answer per check and no exact-answer leaks in the part text.
- Shortened long inline-code prompts in the D06 assessment to avoid horizontal overflow at
  390 px; the focused smoke test then passed its 390 px fit check.
- Verified the reference answers independently from the fictional Brindlemoor samples:
  - `d06-sample-quantity-count` is `6`: `SAMPLE_QUANTITIES` has six rows, `QT-101` to `QT-106`.
  - `d06-invalid-quantity-issue-count` is `7`: `RAW_INVALID_QUANTITY` gives `quantityId`
    (`invalid-id`), `benchId` (`invalid-id`), `kind` (`invalid-option`), `exponentK`
    (`out-of-range`), `valueMilli` (`not-integer`), `alpha` (`unknown-key`) and `zeta`
    (`unknown-key`).
  - `d06-sample-total-value-milli` is `24700`: sample quantities are
    `1200+3500+2500+4000+6000+7500=24700`.
  - `d06-invalid-dimension-issue-count` is `5`: `INVALID_DIMENSION_QUANTITIES` gives
    `quantities[1].quantityId` (`duplicate-quantity-id`),
    `quantities[2].dimension` (`dimension-mismatch`; declared `L1M0T0K0` for velocity),
    `quantities[3].dimension` (`dimension-mismatch`; declared `L2M1T-2K0` for force),
    `quantities[4].dimension` (`dimension-mismatch`; declared `L2M1T-2K1` for energy) and
    `quantities[5].dimension` (`dimension-mismatch`; declared `L2M1T-2K0` for power).
  - `d06-sample-bench-count` is `4`: `SAMPLE_THERMAL_BENCHES` has four rows, `BN-101` to
    `BN-104`.
  - `d06-invalid-thermal-issue-count` is `5`: `INVALID_THERMAL_RUNS` gives
    `runs[1].benchId` (`unknown-bench`, `BN-999`), `runs[5].benchId` (`unknown-bench`,
    `BN-998`), `runs[2].residualMilli` (`energy-imbalance`;
    `1800+200-1500-474=26`), `benches[1].heatLimitMilli` (`heat-limit-exceeded`;
    `BN-202` heat total `1800+1000=2800` against `2500`) and `benches[2].heatLimitMilli`
    (`heat-limit-exceeded`; `BN-203` heat total `2600` against `2500`).
  - `d06-sample-mechanical-state-count` is `5`: `SAMPLE_MECHANICAL_STATES` has five rows,
    `MS-101` to `MS-105`.
  - `d06-invalid-mechanical-issue-count` is `4`: `INVALID_MECHANICAL_STATES` gives
    `states[1].stateId` (`duplicate-state-id`) and over-limit errors at `states[3]`, `states[4]`
    and `states[5]` (`24000`, `27000` and `30000` energy units against the `20000` limit).
  - `d06-sample-total-energy-units` is `7150`: kinetic scores are
    `200+1200+900+500+1800=4600`, potential scores are `100+300+800+1250+100=2550` and the
    total is `4600+2550=7150`.
  - `d06-audit-issue-count` is `6`: `INVALID_REGISTRY_*` gives
    `quantities[1].quantityId` (`duplicate-quantity-id`),
    `quantities[2].dimension` (`dimension-mismatch`),
    `runs[1].benchId` (`unknown-bench`),
    `runs[2].residualMilli` (`energy-imbalance`; `2200-2000-100=100`),
    `states[1].stateId` (`duplicate-state-id`) and
    `states[2].energyUnits` (`energy-over-limit`; `24000` units). `BN-302` heat input is
    `2200` against its `2500` limit, so no bench limit issue occurs.
- Updated D06 content, the dashboard copy in both languages and the curriculum comments to show
  C01 through C06 and optional D01, D02, D03, D04, D05 and D06 as reviewed checks-only pilots.
  The focused D01/D02/D03/D04/D05/D06 smoke test covers D01 through D06 locked on a fresh
  record and their reviewed flows; for D06 it covers locked until M13 and M14, opening after
  both prerequisites, checks-only notice, source draft persistence, notes draft persistence,
  blank-notes refusal, a wrong exact answer as an 80-point critical-error variant 1 attempt, a
  passing variant 2 attempt at 100 points with evidence notes, reload persistence and no
  horizontal overflow at 390 px.
- Updated the registry and traceability docs: twelve capstone pilots are registered and reviewed
  (required C01 through C06 and optional D01, D02, D03, D04, D05 and D06); no capstone remains
  review-pending; course completion stays unreachable because modules other than M13 and M14
  have no reviewed assessment and cannot pass (OI-026, OI-041).
- Verified the reference implementation and checks with the pinned TypeScript 7.0.2 strict
  configuration and the test suites: `npm run test -w @ct/course-core --
  src/capstoneD06Reference.test.ts` passed 7 tests; `npm run typecheck` exited 0; `npm test`
  exited 0 with 793 unit tests (650 core, including the 7 D06 reference tests, and 143 web);
  `npm run validate:content` exited 0; and `npm run build` exited 0. Browser results and
  commands are in `docs/CROSS-BROWSER.md`, `docs/TEST-PLAN.md` and `docs/CURRENT-STATE.md`.
- Browser checks after D06 registration: the focused D01/D02/D03/D04/D05/D06 smoke test passed on
  Chromium (49.4s). The full Chromium, Firefox and WebKit suites then passed 54/54 each on
  2026-12-19 (Chromium 3.9m, Firefox 6.5m, WebKit 4.9m).

## Limits that remain

- No separate-agent review, human review or Spanish certification is claimed.
- No browser TypeScript compiler or execution sandbox exists (ADR 0014); project source and
  tests are not executed or inspected by the app. The checks-only gate does not independently
  verify that the learner's library compiles, passes tests or meets every acceptance criterion.
- D06 is fictional: its Brindlemoor name, quantity, bench, run and state identifiers, kinds,
  dimensions, value units, heat and work inputs and outputs, tolerance, limits, factors, scores,
  formulas, issue codes and rules are synthetic course data, not real engineering, physics,
  thermodynamics, mechanics, safety, environmental, industrial, metrology, legal or regulatory
  data, formulas, rules or advice. The registry and its checks are course exercises only and are
  not suitable for real engineering, laboratory, safety or regulatory decisions.
- All twelve capstone pilots are now reviewed: C01, C02, C03, C04, C05 and C06 are the six
  reviewed required capstone pilots and D01, D02, D03, D04, D05 and D06 are the six reviewed
  optional domain pilots. No capstone remains review-pending; course completion remains
  unreachable because modules other than M13 and M14 have no reviewed assessment and cannot
  pass (OI-026, OI-041).
- C06, D01, D02, D03, D04, D05 and D06 were registered after the accessibility contrast audit in
  `docs/A11Y-AUDIT.md`; none of the reviewed capstone workspaces was part of that audit.
  Physical devices and screen readers were not tested.
- The full Chromium, Firefox and WebKit suites ran in this VM after D06 registration on
  2026-12-19 and each passed 54/54 (Chromium 3.9m, Firefox 6.5m, WebKit 4.9m); the focused
  D01/D02/D03/D04/D05/D06 smoke test also passed on Chromium (49.4s). These are automated
  browser-engine runs in this VM, not physical-device, human-review or Spanish-certification
  evidence.
