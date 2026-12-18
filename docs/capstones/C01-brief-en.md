# C01 — Larkspur eligible-service and vesting engine (fictional)

Status: reviewed pilot brief, 2026-12-18. The five-part assessment is registered as
`reviewed` in `apps/web/src/content/capstone-assessments.json`. The review record and limits
are in [`C01-review.md`](C01-review.md). Spanish: [`C01-brief-es.md`](C01-brief-es.md).

## Fictional-domain notice

All plan names, people, numbers, dates and rules in this draft are synthetic. The rules are
**fictional course rules for Categorical TypeScript C01**, written on 2026-12-17. They are not
legal, tax, actuarial or plan-administration rules. No real plan, statute, regulation or
participant record is described or cited. This English brief is paired with the Spanish brief in
[`C01-brief-es.md`](C01-brief-es.md); both are learner-facing and must keep equal meaning.

## Project brief

### Title

C01 — Larkspur eligible-service and vesting engine (fictional)

### Situation

The fictional Larkspur plan office decides retirement eligibility and vesting in spreadsheets.
Different sheets hardcode age limits, count missing service as zero and disagree on which tag
wins when a participant meets more than one condition. The office needs one small TypeScript
core that is deterministic, easy to test and honest about what it does not calculate.

You build a pure library. A boundary parser turns untrusted input into validated `Facts`.
Pure functions compute vesting and eligibility. Plan thresholds are explicit data, and one
curried function configures the decision from plan rules. The app workspace keeps your source
and notes only; you run TypeScript in your own terminal or editor.

### Scope

In scope:

- Domain types with literal unions and readonly fields.
- Strict validation of participant facts with accumulated errors.
- The six-band vesting schedule as a pure, total function.
- Eligibility rules with an explicit priority order and plan thresholds supplied as data.
- Decision projection and an exhaustive match over every eligibility tag.
- Generic currying and uncurrying maps, and a configured eligibility rule.
- Type check, deterministic tests and written verification evidence.

Out of scope:

- Benefit amounts, accrual rates, early-reduction factors, actuarial equivalence, cost-of-living
  adjustments, survivors, taxes, payment dates and present values.
- Dates, time zones, leap years and calendar conversion. The engine receives a snapshot already
  reduced to completed years and credited whole months.
- Persistence, React, storage, browser APIs, network calls, randomness and reading the clock.
- Parsing untrusted plan rules. `PlanRules` is trusted typed configuration for C01.

### Facts and bounds

`Facts` describes one participant at one snapshot:

| Field | Type and bound | Meaning |
|---|---|---|
| `ageYears` | integer, 0 to 120 inclusive | Completed years of age at the snapshot. |
| `serviceMonths` | integer, 0 to 600 inclusive | Credited whole months of service at the snapshot. |
| `status` | `'active' \| 'terminated'` | Employment status at the snapshot. |

A raw object has exactly these three keys. Missing keys and extra keys are validation errors.
The bounds are inclusive. Validated `Facts` values form a finite set, so finite counts use
product cardinality.

### Plan rules

`PlanRules` holds four trusted thresholds:

| Field | Valid value | Larkspur value |
|---|---|---|
| `normalAgeYears` | integer 1 to 120 | 65 |
| `earlyAgeYears` | integer 0 to 119, below `normalAgeYears` | 55 |
| `earlyServiceMonths` | integer 0 to 600, at least `vestingThresholdMonths` | 360 |
| `vestingThresholdMonths` | integer 1 to 600 | 60 |

`LARKSPUR_RULES` is
`{ normalAgeYears: 65, earlyAgeYears: 55, earlyServiceMonths: 360, vestingThresholdMonths: 60 }`.
Decision functions must read these fields; they must not hardcode 65, 55, 360 or 60.

### Validation contract

`parseFacts(raw: unknown)` returns
`{ ok: true; value: Facts }` or `{ ok: false; errors: readonly ValidationError[] }`.
It never throws for bad input.

If `raw` is not a plain object (including `null`, arrays and primitives), return one error with
field `$` and code `NOT_A_RECORD`.

For a plain object, check the three fields in this order and append every independent error:

| Condition | Code |
|---|---|
| `ageYears` missing | `AGE_REQUIRED` |
| `ageYears` present but not a finite integer | `AGE_NOT_INTEGER` |
| `ageYears` an integer outside 0 to 120 | `AGE_OUT_OF_RANGE` |
| `serviceMonths` missing | `SERVICE_REQUIRED` |
| `serviceMonths` present but not a finite integer | `SERVICE_NOT_INTEGER` |
| `serviceMonths` an integer outside 0 to 600 | `SERVICE_OUT_OF_RANGE` |
| `status` missing | `STATUS_REQUIRED` |
| `status` not `'active'` or `'terminated'` | `STATUS_UNKNOWN` |
| each extra key | `UNKNOWN_FIELD` |

A field produces at most one error. Extra-key errors follow the three field checks in ascending
key order, one per extra key. Unknown or missing fields are not replaced by defaults. A failed
parse returns no `Facts` value.

### Vesting schedule

`vestingPercent(serviceMonths: number): VestingPercent` is pure and total over `number`. It
returns 0 for any non-finite value (`NaN`, `Infinity`, `-Infinity`) or any value below 60.
Otherwise the bands are:

| Credited service months (`m`) | `VestingPercent` |
|---|---|
| non-finite or `m < 60` | 0 |
| `60 <= m < 120` | 20 |
| `120 <= m < 180` | 40 |
| `180 <= m < 240` | 60 |
| `240 <= m < 300` | 80 |
| `m >= 300` | 100 |

Validated `Facts` always supply whole months from 0 to 600. Negative finite values are below
60 and return 0. `VestingPercent` is the literal union `0 | 20 | 40 | 60 | 80 | 100`, not
`number`.

### Eligibility rules and precedence

`eligibility(rules: PlanRules, facts: Facts): Eligibility` checks the rules in this exact order.
The first match wins.

| Priority | Tag | Condition |
|---|---|---|
| 1 | `normal` | `facts.ageYears >= rules.normalAgeYears` and `facts.serviceMonths >= rules.vestingThresholdMonths` |
| 2 | `early` | `facts.ageYears >= rules.earlyAgeYears` and `facts.ageYears < rules.normalAgeYears` and `facts.serviceMonths >= rules.earlyServiceMonths` |
| 3 | `deferred-vested` | `facts.status === 'terminated'` and `facts.serviceMonths >= rules.vestingThresholdMonths` |
| 4 | `not-eligible` | otherwise |

`Eligibility` is `'normal' | 'early' | 'deferred-vested' | 'not-eligible'`.
Terminated status never bypasses an earlier rule. For example, a terminated participant at
age 65 with 360 months matches `normal` first; a terminated participant aged 55 to 64 with 360
months matches `early` before `deferred-vested`.

`Decision` is the product `{ readonly eligibility: Eligibility; readonly vestingPercent: VestingPercent }`.
`project(rules, facts)` returns both fields from the same validated facts.

`matchEligibility<A>(eligibility: Eligibility, cases: Readonly<Record<Eligibility, A>>): A`
maps each tag to the value in its branch. `Record<Eligibility, A>` requires all four keys, so a
missing branch fails to compile. Implement the body with a `switch` over all four tags and a
default `assertNever(value: never): never`; the `never` parameter rejects an unhandled tag if the
union grows.

### Currying and the exponential view

`eligibility` is a two-argument map `PlanRules × Facts → Eligibility`. Currying turns it into
`PlanRules → (Facts → Eligibility)`, the type of a rule configured once per plan and reused for
many participants.

Required generic maps:

```ts
export function toCurried<A, B, C>(
  fn: (a: A, b: B) => C,
): (a: A) => (b: B) => C;

export function fromCurried<A, B, C>(
  fn: (a: A) => (b: B) => C,
): (a: A, b: B) => C;

export const makeEligibilityRule = toCurried(eligibility);
```

`toCurried` and `fromCurried` satisfy two round-trip equations for every input:

- `fromCurried(toCurried(f))(a, b) = f(a, b)`
- `toCurried(fromCurried(g))(a)(b) = g(a)(b)`

Let `eval(rule, facts) = rule(facts)`. With `toCurried(g): A → (B → C)`, the universal
property is `eval ∘ (toCurried(g) × id_B) = g`. `makeEligibilityRule` must call
`toCurried(eligibility)` and must not duplicate the eligibility branches.

The types `(A × B) → C` and `A → (B → C)` are isomorphic. For finite sets their cardinalities
agree: `|C|^(|A| × |B|) = (|C|^|B|)^|A|`.

### Required API and file layout

The project is a TypeScript library with at least these exports (file split is your choice; a
small split by concern is recommended):

```ts
export type EmploymentStatus = 'active' | 'terminated';
export type VestingPercent = 0 | 20 | 40 | 60 | 80 | 100;
export type Eligibility = 'normal' | 'early' | 'deferred-vested' | 'not-eligible';

export type Facts = {
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: EmploymentStatus;
};

export type PlanRules = {
  readonly normalAgeYears: number;
  readonly earlyAgeYears: number;
  readonly earlyServiceMonths: number;
  readonly vestingThresholdMonths: number;
};

export type Decision = {
  readonly eligibility: Eligibility;
  readonly vestingPercent: VestingPercent;
};

export type ValidationErrorCode =
  | 'NOT_A_RECORD'
  | 'AGE_REQUIRED'
  | 'AGE_NOT_INTEGER'
  | 'AGE_OUT_OF_RANGE'
  | 'SERVICE_REQUIRED'
  | 'SERVICE_NOT_INTEGER'
  | 'SERVICE_OUT_OF_RANGE'
  | 'STATUS_REQUIRED'
  | 'STATUS_UNKNOWN'
  | 'UNKNOWN_FIELD';

export type ValidationError =
  | { readonly field: 'ageYears'; readonly code: 'AGE_REQUIRED' | 'AGE_NOT_INTEGER' | 'AGE_OUT_OF_RANGE' }
  | { readonly field: 'serviceMonths'; readonly code: 'SERVICE_REQUIRED' | 'SERVICE_NOT_INTEGER' | 'SERVICE_OUT_OF_RANGE' }
  | { readonly field: 'status'; readonly code: 'STATUS_REQUIRED' | 'STATUS_UNKNOWN' }
  | { readonly field: '$'; readonly code: 'NOT_A_RECORD' }
  | { readonly field: string; readonly code: 'UNKNOWN_FIELD' };

export type ValidationResult =
  | { readonly ok: true; readonly value: Facts }
  | { readonly ok: false; readonly errors: readonly ValidationError[] };

export const LARKSPUR_RULES: PlanRules = {
  normalAgeYears: 65,
  earlyAgeYears: 55,
  earlyServiceMonths: 360,
  vestingThresholdMonths: 60,
};

export function parseFacts(raw: unknown): ValidationResult;
export function vestingPercent(serviceMonths: number): VestingPercent;
export function eligibility(rules: PlanRules, facts: Facts): Eligibility;
export function project(rules: PlanRules, facts: Facts): Decision;
export function matchEligibility<A>(
  eligibility: Eligibility,
  cases: Readonly<Record<Eligibility, A>>,
): A;
export function toCurried<A, B, C>(
  fn: (a: A, b: B) => C,
): (a: A) => (b: B) => C;
export function fromCurried<A, B, C>(
  fn: (a: A) => (b: B) => C,
): (a: A, b: B) => C;
export const makeEligibilityRule: (rules: PlanRules) => (facts: Facts) => Eligibility;
```

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with `strict` enabled and Node.js from the course
baseline. No `any`, no unchecked casts and no unexpected or uncommented suppressed errors. If
you use `@ts-expect-error` for a negative compile test, each directive must be active, commented
and justified.

Run `npx tsc --noEmit`, then the test command in your own project. Record the actual command
and exit status. Tests must cover:

- Validation: valid bounds 0 and 120 for age, 0 and 600 for service, both statuses, missing
  keys, extra keys, non-integer values, out-of-range values, unknown status and multiple errors
  accumulated in field order. Invalid inputs return a result and never throw.
- Vesting: both sides of every threshold (59/60, 119/120, 179/180, 239/240, 299/300), 0 and 600,
  and non-finite values.
- Eligibility: every tag, precedence cases, threshold equality and a second valid `PlanRules`
  set with different numbers that changes at least one result.
- Projection and matching: `project` agrees with `eligibility` and `vestingPercent`;
  `matchEligibility` returns each branch and rejects a missing branch in a compile-only test.
- Currying: both round trips on at least two rules and facts samples; both directions agree
  with the direct call; configure-once calls each use only their own facts.
- Purity and scope: repeated calls with frozen inputs return the same result, inputs are not
  mutated, and the library imports no React, storage, browser, network, clock or random API.

The compiler checks the declared types. It does not prove that a function is total or pure for
every input, and tests check samples, not every value. C01 does not calculate benefit amounts,
actuarial equivalence, payment dates, taxes, cost-of-living adjustments or legal entitlement.
The browser build has no TypeScript compiler or execution sandbox, so all execution evidence
comes from your terminal or editor.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types and API exist with readonly fields, literal `Eligibility` and `VestingPercent` unions, no `any`, and no unchecked type assertion that bypasses validation. |
| AC-02 | `LARKSPUR_RULES` equals the four values in the brief. `PlanRules` values satisfy the stated invariants (`earlyAgeYears < normalAgeYears`, `vestingThresholdMonths <= earlyServiceMonths`, and the numeric bounds); decision functions use the rule fields instead of hardcoded Larkspur numbers. |
| AC-03 | `parseFacts` implements the exact-key, integer, range and status rules; returns a typed success or failure without throwing; emits the listed error codes with typed fields and literal codes in the `ValidationError` union; and accumulates age, service, status and extra-key errors in the stated order. |
| AC-04 | `parseFacts` rejects missing keys, extra keys, non-integers (including fractions, `NaN` and `Infinity`), out-of-range integers and unknown status values, and accepts both inclusive bounds and both statuses. |
| AC-05 | `vestingPercent` implements all six bands with exact thresholds, returns only one of the six literal values, returns 0 for non-finite values and values below 60, and is pure and total over `number`. |
| AC-06 | `eligibility` applies normal, early, deferred-vested and not-eligible in that exact priority order, uses `PlanRules` thresholds and returns only the four tags. A second valid rule set must be shown to change a result. |
| AC-07 | `project` returns `{ eligibility, vestingPercent }` from the same validated facts without duplicating the rule thresholds. `matchEligibility` uses a `switch` over all four tags with an `assertNever` default; a missing branch or a new unhandled tag fails to compile. |
| AC-08 | Generic `toCurried` and `fromCurried` compile with the declared types; `makeEligibilityRule = toCurried(eligibility)`; both round-trip equations are stated and checked on samples in both directions. The evidence names the universal-property equation and distinguishes the definition proof from sample tests. |
| AC-09 | The evidence analyses reachability in `Eligibility × VestingPercent` under `LARKSPUR_RULES`, distinguishes reachable from unreachable pairs with reasons, and does not assume the full product is reachable. |
| AC-10 | The library is deterministic and pure: no input mutation, no `Date`, `Math.random`, I/O, network, React, browser or storage APIs; repeated calls with frozen inputs return equal results. |
| AC-11 | The project passes `npx tsc --noEmit` under TypeScript 7.0.2 with `strict`; no error is suppressed without an explicit, active negative-test directive and a comment. |
| AC-12 | Deterministic tests cover validation (AC-03, AC-04), every vesting boundary (AC-05), every eligibility tag and precedence case plus a second rule set (AC-06), projection and exhaustive matching (AC-07), both curry round trips (AC-08) and purity (AC-10). The evidence records the actual test command and result. |
| AC-13 | The evidence notes fit within the 2,000-character capstone limit and the five part evidence fields are non-blank. They list files, commands, observed results, the key design decisions, the reachability analysis and the limits. They do not claim results that did not occur. |
| AC-14 | All data and rules are labelled fictional with the source and date above. The project stays inside C01 scope: no benefit amounts, actuarial calculations, real plan rules or personal data, and no runtime dependency beyond TypeScript and Node. |

