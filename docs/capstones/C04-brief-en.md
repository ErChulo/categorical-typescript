# C04 — Larkspur defined-benefit valuation engine (fictional)

Status: reviewed pilot brief, 2026-12-18. The five-part assessment is registered as
`reviewed` in `apps/web/src/content/capstone-assessments.json`. The review record and limits
are in [`C04-review.md`](C04-review.md). Spanish: [`C04-brief-es.md`](C04-brief-es.md).

## Fictional-domain notice

All participant records, basis values, payment weights, pension formulas, ages, numbers, dates
and rules in this brief are synthetic. The rules are **fictional course rules for Categorical
TypeScript C04**, written on 2026-12-18. They are not actuarial, pension, mortality, interest,
discount, inflation, funding, accounting, legal, tax or plan-administration rules. No real
plan, table, statute, regulation, employer or participant record is described or cited. The
valuation units, annual units and present-value units are synthetic course units, not money.
The payment weights are synthetic valuation factors, not discount factors, survival
probabilities or present-value factors from a real table. This English brief is paired with the
Spanish brief in [`C04-brief-es.md`](C04-brief-es.md); both are learner-facing and must keep
equal meaning.

## Project brief

### Title

C04 — Larkspur defined-benefit valuation engine (fictional)

### Situation

The fictional Larkspur plan office values defined-benefit pensions in spreadsheets. Each sheet
hides its accrual rate, retirement-age thresholds, reduction and augmentation factors, and
payment weights, so two sheets can give different numbers for the same participant. The office
needs one small pure TypeScript library where every valuation basis assumption is explicit data,
every step is deterministic, and a missing case cannot fall through silently.

You build a pure library that takes trusted validated participant records and a valuation basis,
computes accrued synthetic annual units, classifies the retirement outcome, applies the stated
adjustment, computes a four-year present value, builds a sorted portfolio of tagged outcomes and
summarizes it. The app workspace keeps your source and notes only; you run TypeScript in your own
terminal or editor. C03 is the prerequisite capstone: C04 takes the validated, reconciled
participant shape from C03 (canonical `participantId`, `ageYears`, `serviceMonths`, `status` and
`annualUnits`) and trusts it. C04 does not validate untrusted input or reconcile conflicting
records.

### Scope

In scope:

- Trusted readonly participant records matching the C03 `Participant` shape and two explicit
  fictional valuation bases with integer fields and four-year payment weights.
- Exact integer accrual with one stated integer-floor step, basis-relative retirement
  classification with a fixed priority order, and tagged valuation outcomes with early and
  deferred adjustments.
- Exhaustive matching over every outcome tag with `assertNever`.
- A four-year level payment stream, an exact integer weighted present value, a portfolio sorted
  by identifier, and a summary of counts and totals.
- Finite sample derivations, a verification table, deterministic tests and written evidence.

Out of scope:

- Parsing, validating, deduplicating or reconciling untrusted records. That is C03.
- Real actuarial or pension assumptions: mortality tables, interest or discount rates,
  inflation, salary projection, funding, liabilities, accounting, tax, legal entitlement or plan
  administration.
- Money, currency, fractional units or rounding beyond the one stated integer floor.
- A configurable business-rule engine (C05) or a complete offline actuarial SPA (C06).
- Dates, time zones, calendars, reading the clock, CSV, files, forms, storage, network,
  React, browser APIs and randomness.
- Compiling or running learner code in the browser (ADR 0014).

### Trusted records, bases and invariants

Define these types with readonly fields and literal unions:

```ts
export type BasisId = 'larkspur-a' | 'larkspur-b';

export type Status = 'active' | 'terminated';

export type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};

export type ValuationBasis = {
  readonly id: BasisId;
  readonly normalAgeYears: number;
  readonly earlyAgeYears: number;
  readonly vestingThresholdMonths: number;
  readonly earlyServiceMonths: number;
  readonly accrualPermille: number;
  readonly earlyReductionPermillePerMonth: number;
  readonly deferredAugmentationPermille: number;
  readonly paymentWeights: readonly [number, number, number, number];
};
```

`Participant` has the same five readonly fields as the C03 record. Inputs are trusted,
validated values from C03 or equivalent test fixtures: canonical identifiers such as `LK-101`,
integer ages from 0 to 120, integer service months from 0 to 720, both statuses and integer
`annualUnits` from 0 to 1000. C04 does not parse unknown values, emit validation issues or guess
missing values. Callers pass a list with unique canonical identifiers where a portfolio is
expected. `annualUnits` are synthetic course units, not money.

A valuation basis is trusted configuration. Its fields obey these invariants:

- `earlyAgeYears < normalAgeYears`.
- `vestingThresholdMonths <= earlyServiceMonths`.
- `accrualPermille` and `deferredAugmentationPermille` are non-negative integers.
- `earlyReductionPermillePerMonth` is a non-negative integer and
  `earlyReductionPermillePerMonth * 12 * (normalAgeYears - earlyAgeYears) <= 1000`, so an early
  reduction factor stays from 0 to 1000 permille.
- `paymentWeights` has four non-negative integer weights.

A permille is one thousandth (1/1000). Define these two exact fictional bases:

```ts
export const BASIS_A: ValuationBasis = {
  id: 'larkspur-a',
  normalAgeYears: 65,
  earlyAgeYears: 55,
  vestingThresholdMonths: 60,
  earlyServiceMonths: 360,
  accrualPermille: 20,
  earlyReductionPermillePerMonth: 5,
  deferredAugmentationPermille: 50,
  paymentWeights: [4, 3, 2, 1],
};

export const BASIS_B: ValuationBasis = {
  id: 'larkspur-b',
  normalAgeYears: 66,
  earlyAgeYears: 56,
  vestingThresholdMonths: 60,
  earlyServiceMonths: 360,
  accrualPermille: 25,
  earlyReductionPermillePerMonth: 4,
  deferredAugmentationPermille: 80,
  paymentWeights: [3, 2, 1, 1],
};
```

The two bases are different synthetic assumptions. Valuation is always relative to the stated
basis; the engine must read the basis fields and must not hardcode the Larkspur numbers.

### Sample roster

Use this synthetic validated roster for the finite derivations:

```ts
const SAMPLE_ROSTER: readonly Participant[] = [
  { participantId: 'LK-101', ageYears: 67, serviceMonths: 420, status: 'active', annualUnits: 800 },
  { participantId: 'LK-102', ageYears: 58, serviceMonths: 372, status: 'active', annualUnits: 720 },
  { participantId: 'LK-103', ageYears: 52, serviceMonths: 240, status: 'terminated', annualUnits: 500 },
  { participantId: 'LK-104', ageYears: 60, serviceMonths: 360, status: 'terminated', annualUnits: 600 },
  { participantId: 'LK-105', ageYears: 40, serviceMonths: 24, status: 'active', annualUnits: 900 },
  { participantId: 'LK-106', ageYears: 65, serviceMonths: 180, status: 'terminated', annualUnits: 600 },
];
```

### Accrued annual units

`accruedAnnualUnits(participant: Participant, basis: ValuationBasis): number` computes one
accrued synthetic annual amount with exact integer arithmetic:

```text
floor(participant.annualUnits * participant.serviceMonths * basis.accrualPermille / 12000)
```

Implement it with `Math.floor` around that exact product divided by 12000. The divisor combines
12 months and 1000 permille. All inputs are non-negative integers and the product fits exactly
in a safe JavaScript integer. This single integer floor is the only rounding step. The result
does not depend on array order, the clock or hidden state. The function does not mutate its
arguments.

### Retirement classification and priority order

`RetirementTag` is `'normal' | 'early' | 'deferred' | 'not-eligible'`.

`classify(participant: Participant, basis: ValuationBasis): RetirementTag` checks the rules in
this exact order. The first match wins:

| Priority | Tag | Condition |
|---|---|---|
| 1 | `normal` | `participant.ageYears >= basis.normalAgeYears` and `participant.serviceMonths >= basis.vestingThresholdMonths` |
| 2 | `early` | `participant.ageYears >= basis.earlyAgeYears` and `participant.ageYears < basis.normalAgeYears` and `participant.serviceMonths >= basis.earlyServiceMonths` |
| 3 | `deferred` | `participant.status === 'terminated'` and `participant.serviceMonths >= basis.vestingThresholdMonths` |
| 4 | `not-eligible` | otherwise |

Thresholds are inclusive as written. Status never bypasses an earlier rule: a terminated
participant who satisfies `normal` or `early` gets that earlier tag. The function reads every
age and service threshold from the basis and returns only one of the four literal tags. A
participant can receive a different tag under a different basis when the basis thresholds
differ.

### Outcomes, adjustments and exhaustive matching

Define the four outcome variants and their sum with readonly fields:

```ts
export type NormalOutcome = {
  readonly tag: 'normal';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};

export type EarlyOutcome = {
  readonly tag: 'early';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly earlyMonths: number;
  readonly reductionPermille: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};

export type DeferredOutcome = {
  readonly tag: 'deferred';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly augmentationPermille: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};

export type NotEligibleOutcome = {
  readonly tag: 'not-eligible';
  readonly participantId: string;
};

export type ValuationOutcome =
  | NormalOutcome
  | EarlyOutcome
  | DeferredOutcome
  | NotEligibleOutcome;
```

`valueParticipant(participant: Participant, basis: ValuationBasis): ValuationOutcome` uses
`classify` and `accruedAnnualUnits` and applies exactly these rules:

- `normal`: `accruedAnnualUnits` is the accrued amount, `annualUnits` equals
  `accruedAnnualUnits`, and `presentValueUnits` is the present value of `levelStream(annualUnits)`
  under the basis.
- `early`: `accruedAnnualUnits` is the accrued amount,
  `earlyMonths = (basis.normalAgeYears - participant.ageYears) * 12`,
  `reductionPermille = earlyMonths * basis.earlyReductionPermillePerMonth`,
  `annualUnits = Math.floor((accruedAnnualUnits * (1000 - reductionPermille)) / 1000)`, and
  `presentValueUnits` is the present value of `levelStream(annualUnits)` under the basis. The
  basis invariant keeps `1000 - reductionPermille` from 0 to 1000.
- `deferred`: `accruedAnnualUnits` is the accrued amount,
  `augmentationPermille = basis.deferredAugmentationPermille`,
  `annualUnits = Math.floor((accruedAnnualUnits * (1000 + augmentationPermille)) / 1000)`, and
  `presentValueUnits` is the present value of `levelStream(annualUnits)` under the basis.
- `not-eligible`: return `{ tag: 'not-eligible', participantId: participant.participantId }`;
  it has no annual units and no present value units.

Each floor above is applied once at the stated step; do not round intermediate values
elsewhere. The function never mutates its arguments.

`matchValuation<A>(outcome, cases)` takes one outcome and a readonly handler object:

```ts
export function matchValuation<A>(
  outcome: ValuationOutcome,
  cases: {
    readonly normal: (outcome: NormalOutcome) => A;
    readonly early: (outcome: EarlyOutcome) => A;
    readonly deferred: (outcome: DeferredOutcome) => A;
    readonly notEligible: (outcome: NotEligibleOutcome) => A;
  },
): A;
```

Implement it with an exhaustive `switch` over the four tagged outcomes, pass the narrowed
outcome to the matching handler and use a default branch `assertNever(value: never): never`. A
missing handler or a new unhandled tag must fail to compile. Do not use an unchecked cast or a
silent fallback. The `not-eligible` tag uses the `notEligible` handler key.

### Present value and sorted portfolio

A `PaymentStream` is a readonly tuple of four synthetic integer annual payments:

```ts
export type PaymentStream = readonly [number, number, number, number];

export function levelStream(annualUnits: number): PaymentStream;
export function presentValueUnits(basis: ValuationBasis, stream: PaymentStream): number;
```

`levelStream(annualUnits)` returns `[annualUnits, annualUnits, annualUnits, annualUnits]`.

`presentValueUnits(basis, stream)` returns the exact integer weighted sum
`stream[0] * basis.paymentWeights[0] + stream[1] * basis.paymentWeights[1] + stream[2] * basis.paymentWeights[2] + stream[3] * basis.paymentWeights[3]`.
It uses no floating point and no rounding. The weights belong to the basis; do not hardcode
them.

`valuePortfolio(participants: readonly Participant[], basis: ValuationBasis): readonly ValuationOutcome[]`
takes trusted validated participants with unique canonical identifiers and returns exactly one
outcome for each participant, sorted by `participantId` in ascending default JavaScript string
sort order (UTF-16 code units; do not use locale-dependent comparison). Compute each outcome
with `valueParticipant`. The result must not depend on input array order: reversing the input
returns an equal sorted list. Return an empty list for empty input. Do not validate, deduplicate
or mutate the input, and do not change the outcome when the same input is passed again.

### Summary

Define the readonly summary and function:

```ts
export type ValuationSummary = {
  readonly normal: number;
  readonly early: number;
  readonly deferred: number;
  readonly notEligible: number;
  readonly total: number;
  readonly totalAnnualUnits: number;
  readonly totalPresentValueUnits: number;
};

export function summarizeValuation(
  entries: readonly ValuationOutcome[],
): ValuationSummary;
```

`summarizeValuation(entries)` traverses every entry with `matchValuation` exhaustively. It
counts entries for each of the four tags and sets `total` to the number of entries.
`totalAnnualUnits` adds `annualUnits` once for each `normal`, `early` and `deferred` entry, and
adds zero for a `not-eligible` entry. `totalPresentValueUnits` adds `presentValueUnits` once for
each `normal`, `early` and `deferred` entry, and adds zero for a `not-eligible` entry. Do not
double-count, do not count ineligible entries in the units totals, and do not mutate `entries`.
An empty list returns all zeros.

### Required API and file layout

The project is a TypeScript library with at least these exports (file split is your choice; a
small split by concern is recommended):

```ts
export type BasisId = 'larkspur-a' | 'larkspur-b';
export type Status = 'active' | 'terminated';
export type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};
export type ValuationBasis = {
  readonly id: BasisId;
  readonly normalAgeYears: number;
  readonly earlyAgeYears: number;
  readonly vestingThresholdMonths: number;
  readonly earlyServiceMonths: number;
  readonly accrualPermille: number;
  readonly earlyReductionPermillePerMonth: number;
  readonly deferredAugmentationPermille: number;
  readonly paymentWeights: readonly [number, number, number, number];
};
export const BASIS_A: ValuationBasis;
export const BASIS_B: ValuationBasis;

export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
export type PaymentStream = readonly [number, number, number, number];

export function accruedAnnualUnits(participant: Participant, basis: ValuationBasis): number;
export function classify(participant: Participant, basis: ValuationBasis): RetirementTag;
export function levelStream(annualUnits: number): PaymentStream;
export function presentValueUnits(basis: ValuationBasis, stream: PaymentStream): number;

export type NormalOutcome = {
  readonly tag: 'normal';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};
export type EarlyOutcome = {
  readonly tag: 'early';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly earlyMonths: number;
  readonly reductionPermille: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};
export type DeferredOutcome = {
  readonly tag: 'deferred';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly augmentationPermille: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};
export type NotEligibleOutcome = {
  readonly tag: 'not-eligible';
  readonly participantId: string;
};
export type ValuationOutcome =
  | NormalOutcome
  | EarlyOutcome
  | DeferredOutcome
  | NotEligibleOutcome;

export function valueParticipant(
  participant: Participant,
  basis: ValuationBasis,
): ValuationOutcome;
export function matchValuation<A>(
  outcome: ValuationOutcome,
  cases: {
    readonly normal: (outcome: NormalOutcome) => A;
    readonly early: (outcome: EarlyOutcome) => A;
    readonly deferred: (outcome: DeferredOutcome) => A;
    readonly notEligible: (outcome: NotEligibleOutcome) => A;
  },
): A;
export function valuePortfolio(
  participants: readonly Participant[],
  basis: ValuationBasis,
): readonly ValuationOutcome[];

export type ValuationSummary = {
  readonly normal: number;
  readonly early: number;
  readonly deferred: number;
  readonly notEligible: number;
  readonly total: number;
  readonly totalAnnualUnits: number;
  readonly totalPresentValueUnits: number;
};
export function summarizeValuation(
  entries: readonly ValuationOutcome[],
): ValuationSummary;
```

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with `strict` enabled and Node.js from the course
baseline. No `any`, no unchecked casts and no unexpected or uncommented suppressed errors. If
you use `@ts-expect-error` for a negative compile test, each directive must be active, commented
and justified.

Run `npx tsc --noEmit`, then the test command in your own project. Record the actual command
and exit status. Tests must cover:

- Accrual: exact product and integer-floor division, non-exact division cases, both bases, the
  sample accrual derivations and no mutation.
- Classification: every tag, every inclusive threshold boundary, the rule that status does not
  bypass an earlier band, both statuses, both bases and a sample whose tag changes with the
  basis.
- Outcomes and adjustments: normal, early and deferred formulas and fields, early months,
  reduction permille, deferred augmentation, both floor steps, the not-eligible outcome and
  every sample derivation.
- Present value and portfolio: `PaymentStream`, `levelStream`, weighted sum with both bases,
  present values for every valued tag, sorted identifiers, reverse-order independence, one
  entry per participant, empty input, the sample entry count and no mutation.
- Exhaustive matching: every handler, the narrowed handler value, a missing-handler compile-only
  test and `assertNever`.
- Summary: counts for every tag, `total`, annual and present-value totals, empty input, no
  double counting, exclusion of not-eligible units and the sample summary values.
- Purity and scope: repeated calls with frozen inputs return equal results, inputs are not
  mutated, and the library imports no React, storage, browser, network, clock or random API.

The compiler checks the declared types. It does not prove that a function is total or pure for
every input, and tests check samples, not every value. Every valuation rule, threshold and
weight in this brief is synthetic and applies only to the samples above. C04 does not calculate
real pensions, liabilities, contributions, funding, payments, tax, actuarial gains or losses,
or any plan-administration result, and its present values are not real present values. The
browser build has no TypeScript compiler or execution sandbox, so all execution evidence comes
from your terminal or editor.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types, constants and API exist with readonly fields, literal unions, tagged sums, no `any` and no unchecked type assertion. |
| AC-02 | `BASIS_A` and `BASIS_B` match the brief exactly and obey the basis invariants; accrual, classification and valuation read basis fields instead of hardcoding Larkspur numbers. |
| AC-03 | `accruedAnnualUnits` computes the stated exact integer product with one integer-floor division by 12000, returns synthetic whole annual units, does not mutate inputs and matches the sample derivations under both bases. |
| AC-04 | `classify` applies `normal`, `early`, `deferred` and `not-eligible` in the exact priority order, treats thresholds as inclusive, does not let status bypass an earlier band, uses the basis thresholds and handles both bases. |
| AC-05 | `PaymentStream`, `levelStream` and `presentValueUnits` match the brief; `presentValueUnits` uses exact integer weighted sums with basis weights, no floating point and no hidden rounding. |
| AC-06 | `NormalOutcome`, `EarlyOutcome`, `DeferredOutcome`, `NotEligibleOutcome` and `ValuationOutcome` match the brief; `valueParticipant` uses `classify` and `accruedAnnualUnits`, applies the stated adjustment and floor steps, computes present values for valued tags, omits value fields for `not-eligible` and does not mutate inputs. |
| AC-07 | The evidence derives the early reduction permille, early annual units, deferred augmentation, normal values, not-eligible absence of value and present values from the sample roster; the derivations agree with the assessment checks. |
| AC-08 | `valuePortfolio` returns exactly one outcome per trusted participant sorted by ascending default JavaScript string identifier order, is independent of input order, returns an empty list for empty input, does not validate or deduplicate and does not mutate inputs. |
| AC-09 | `matchValuation` compiles with the declared generic handler type, uses an exhaustive `switch` over all four tags with `assertNever`, passes the narrowed outcome to the handler, and rejects a missing handler or new tag at compile time without unchecked casts or silent fallback. |
| AC-10 | `summarizeValuation` uses `matchValuation` exhaustively, counts each tag, sets `total` to the number of entries, adds annual and present-value units once for valued outcomes, adds zero for `not-eligible`, handles empty input and does not mutate inputs. |
| AC-11 | The library is deterministic and pure: no input mutation, no `Date`, `Math.random`, I/O, network, React, browser or storage APIs; repeated calls with frozen inputs return equal results. |
| AC-12 | The project passes `npx tsc --noEmit` under TypeScript 7.0.2 with `strict`; no error is suppressed without an explicit, active negative-test directive and a comment. |
| AC-13 | Deterministic tests cover AC-03 to AC-11, including both bases, every tag, all handlers, boundary values, both floor steps, sorting, order independence, empty input, all sample derivations and the negative compile check; the evidence records the actual test command and result. |
| AC-14 | The required API exports compile with the declared signatures and any helper files stay inside the pure library scope. The evidence notes fit within the 2,000-character capstone limit and the five part evidence fields are non-blank. They list files, actual commands, observed results, design decisions, all derivations and limits, do not claim results that did not occur, label all data and rules fictional with the source and date above, and stay inside C04 scope. |
