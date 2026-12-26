const e=`# C04 — Larkspur benefit classification and weighting exercise (fictional)

Status: agent-written and agent-reviewed brief. No human expert reviewed it.

## Fictional-domain notice

Nothing in this project is real. The people, both bases, the weights, the ages and every formula are made up. They're **fictional course rules for Categorical TypeScript C04**, written on 2026-12-18. The payment weights aren't discount factors or chances of survival, and the weighted totals aren't present values. The units aren't money. This is an exercise in programming, and nobody should value a pension with it.

## Project brief

### Title

C04 — Larkspur benefit classification and weighting exercise (fictional)

### Situation

Two people at the Larkspur office calculate the pension of the same participant, and they get two different numbers. They go through it together, line by line, and neither has made a mistake. They've only assumed different things: how quickly a pension grows, when somebody counts as old enough, how much it costs to go early. But those assumptions are somewhere in the depths of a spreadsheet, and nobody sees them.

So this time the assumptions come first. You'll put all of them into one record, a **basis**, and hand it to every function. Then you can ask "what would come out if…" just by handing over another basis. The library works out what somebody has earned, puts them in one of four boxes, adjusts the amount, and draws up a list for the whole office.

You begin where C03 left off: the participants have been checked, and you may trust them. Here you don't check anything again.

You write and run the code on your own computer. This app keeps your notes and answers, and can't run your project for you.

### Where to start

The rest of this page is exact, because your numbers have to come out exactly. Use it to look things up. A good order:

1. The two bases, copied from this page. Then \`accruedAnnualUnits\`. Take a pencil and work out one person first.
2. \`classify\`. You know this from C01: the first rule that fits wins.
3. \`weighParticipant\`. Take one box after the other, beginning with \`normal\`, where nothing is adjusted.
4. \`weightedUnits\`, \`weighPortfolio\` and \`summarizeBenefits\`. If the rest is right, these are nearly finished.

What goes wrong most often is rounding. In each formula, there's just one place where you round down, right at the end of the step. If you round anywhere before that, you'll often be off by one, and you'll be looking for it all evening. And if you catch yourself typing 65 into a function, stop: that number lives in the basis.

### Scope

In scope:

- Trusted readonly participant records matching the C03 \`Participant\` shape and two explicit
  fictional benefit bases with integer fields and four-year payment weights.
- Exact integer accrual with one stated integer-floor step, basis-relative retirement
  classification with a fixed priority order, and tagged benefit outcomes with early and
  deferred adjustments.
- Exhaustive matching over every outcome tag with \`assertNever\`.
- A four-year level payment stream, an exact integer weighted sum, a portfolio sorted
  by identifier, and a summary of counts and totals.
- Your own derivations of the sample results, deterministic tests and written evidence.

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

\`\`\`ts
export type BasisId = 'larkspur-a' | 'larkspur-b';

export type Status = 'active' | 'terminated';

export type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};

export type BenefitBasis = {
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
\`\`\`

\`Participant\` has the same five readonly fields as the C03 record. Inputs are trusted,
validated values from C03 or equivalent test fixtures: canonical identifiers such as \`LK-101\`,
integer ages from 0 to 120, integer service months from 0 to 720, both statuses and integer
\`annualUnits\` from 0 to 1000. C04 does not parse unknown values, emit validation issues or guess
missing values. Callers pass a list with unique canonical identifiers where a portfolio is
expected. \`annualUnits\` are synthetic course units, not money.

A benefit basis is trusted configuration. Its fields obey these invariants:

- \`earlyAgeYears < normalAgeYears\`.
- \`vestingThresholdMonths <= earlyServiceMonths\`.
- \`accrualPermille\` and \`deferredAugmentationPermille\` are non-negative integers.
- \`earlyReductionPermillePerMonth\` is a non-negative integer and
  \`earlyReductionPermillePerMonth * 12 * (normalAgeYears - earlyAgeYears) <= 1000\`, so an early
  reduction factor stays from 0 to 1000 permille.
- \`paymentWeights\` has four non-negative integer weights.

A permille is one thousandth (1/1000). Define these two exact fictional bases:

\`\`\`ts
export const BASIS_A: BenefitBasis = {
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

export const BASIS_B: BenefitBasis = {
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
\`\`\`

The two bases are different synthetic assumptions. The result is always relative to the stated
basis; the library must read the basis fields and must not hardcode the Larkspur numbers.

### Sample roster

Use this synthetic validated roster for the finite derivations:

\`\`\`ts
const SAMPLE_ROSTER: readonly Participant[] = [
  { participantId: 'LK-101', ageYears: 67, serviceMonths: 420, status: 'active', annualUnits: 800 },
  { participantId: 'LK-102', ageYears: 58, serviceMonths: 372, status: 'active', annualUnits: 720 },
  { participantId: 'LK-103', ageYears: 52, serviceMonths: 240, status: 'terminated', annualUnits: 500 },
  { participantId: 'LK-104', ageYears: 60, serviceMonths: 360, status: 'terminated', annualUnits: 600 },
  { participantId: 'LK-105', ageYears: 40, serviceMonths: 24, status: 'active', annualUnits: 900 },
  { participantId: 'LK-106', ageYears: 65, serviceMonths: 180, status: 'terminated', annualUnits: 600 },
];
\`\`\`

### Accrued annual units

\`accruedAnnualUnits(participant: Participant, basis: BenefitBasis): number\` computes one
accrued synthetic annual amount with exact integer arithmetic:

\`\`\`text
floor(participant.annualUnits * participant.serviceMonths * basis.accrualPermille / 12000)
\`\`\`

Implement it with \`Math.floor\` around that exact product divided by 12000. The divisor combines
12 months and 1000 permille. All inputs are non-negative integers and the product fits exactly
in a safe JavaScript integer. This single integer floor is the only rounding step. The result
does not depend on array order, the clock or hidden state. The function does not mutate its
arguments.

### Retirement classification and priority order

\`RetirementTag\` is \`'normal' | 'early' | 'deferred' | 'not-eligible'\`.

\`classify(participant: Participant, basis: BenefitBasis): RetirementTag\` checks the rules in
this exact order. The first match wins:

| Priority | Tag | Condition |
|---|---|---|
| 1 | \`normal\` | \`participant.ageYears >= basis.normalAgeYears\` and \`participant.serviceMonths >= basis.vestingThresholdMonths\` |
| 2 | \`early\` | \`participant.ageYears >= basis.earlyAgeYears\` and \`participant.ageYears < basis.normalAgeYears\` and \`participant.serviceMonths >= basis.earlyServiceMonths\` |
| 3 | \`deferred\` | \`participant.status === 'terminated'\` and \`participant.serviceMonths >= basis.vestingThresholdMonths\` |
| 4 | \`not-eligible\` | otherwise |

Thresholds are inclusive as written. Status never bypasses an earlier rule: a terminated
participant who satisfies \`normal\` or \`early\` gets that earlier tag. The function reads every
age and service threshold from the basis and returns only one of the four literal tags. A
participant can receive a different tag under a different basis when the basis thresholds
differ.

### Outcomes, adjustments and exhaustive matching

Define the four outcome variants and their sum with readonly fields:

\`\`\`ts
export type NormalOutcome = {
  readonly tag: 'normal';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
};

export type EarlyOutcome = {
  readonly tag: 'early';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly earlyMonths: number;
  readonly reductionPermille: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
};

export type DeferredOutcome = {
  readonly tag: 'deferred';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly augmentationPermille: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
};

export type NotEligibleOutcome = {
  readonly tag: 'not-eligible';
  readonly participantId: string;
};

export type BenefitOutcome =
  | NormalOutcome
  | EarlyOutcome
  | DeferredOutcome
  | NotEligibleOutcome;
\`\`\`

\`weighParticipant(participant: Participant, basis: BenefitBasis): BenefitOutcome\` uses
\`classify\` and \`accruedAnnualUnits\` and applies exactly these rules:

- \`normal\`: \`accruedAnnualUnits\` is the accrued amount, \`annualUnits\` equals
  \`accruedAnnualUnits\`, and \`weightedUnits\` is the weighted total of \`levelStream(annualUnits)\`
  under the basis.
- \`early\`: \`accruedAnnualUnits\` is the accrued amount,
  \`earlyMonths = (basis.normalAgeYears - participant.ageYears) * 12\`,
  \`reductionPermille = earlyMonths * basis.earlyReductionPermillePerMonth\`,
  \`annualUnits = Math.floor((accruedAnnualUnits * (1000 - reductionPermille)) / 1000)\`, and
  \`weightedUnits\` is the weighted total of \`levelStream(annualUnits)\` under the basis. The
  basis invariant keeps \`1000 - reductionPermille\` from 0 to 1000.
- \`deferred\`: \`accruedAnnualUnits\` is the accrued amount,
  \`augmentationPermille = basis.deferredAugmentationPermille\`,
  \`annualUnits = Math.floor((accruedAnnualUnits * (1000 + augmentationPermille)) / 1000)\`, and
  \`weightedUnits\` is the weighted total of \`levelStream(annualUnits)\` under the basis.
- \`not-eligible\`: return \`{ tag: 'not-eligible', participantId: participant.participantId }\`;
  it has no annual units and no weighted units.

Each floor above is applied once at the stated step; do not round intermediate values
elsewhere. The function never mutates its arguments.

\`matchBenefit<A>(outcome, cases)\` takes one outcome and a readonly handler object:

\`\`\`ts
export function matchBenefit<A>(
  outcome: BenefitOutcome,
  cases: {
    readonly normal: (outcome: NormalOutcome) => A;
    readonly early: (outcome: EarlyOutcome) => A;
    readonly deferred: (outcome: DeferredOutcome) => A;
    readonly notEligible: (outcome: NotEligibleOutcome) => A;
  },
): A;
\`\`\`

Implement it with an exhaustive \`switch\` over the four tagged outcomes, pass the narrowed
outcome to the matching handler and use a default branch \`assertNever(value: never): never\`. A
missing handler or a new unhandled tag must fail to compile. Do not use an unchecked cast or a
silent fallback. The \`not-eligible\` tag uses the \`notEligible\` handler key.

### Weighted total and sorted portfolio

A \`PaymentStream\` is a readonly tuple of four synthetic integer annual payments:

\`\`\`ts
export type PaymentStream = readonly [number, number, number, number];

export function levelStream(annualUnits: number): PaymentStream;
export function weightedUnits(basis: BenefitBasis, stream: PaymentStream): number;
\`\`\`

\`levelStream(annualUnits)\` returns \`[annualUnits, annualUnits, annualUnits, annualUnits]\`.

\`weightedUnits(basis, stream)\` returns the exact integer weighted sum
\`stream[0] * basis.paymentWeights[0] + stream[1] * basis.paymentWeights[1] + stream[2] * basis.paymentWeights[2] + stream[3] * basis.paymentWeights[3]\`.
It uses no floating point and no rounding. The weights belong to the basis; do not hardcode
them.

\`weighPortfolio(participants: readonly Participant[], basis: BenefitBasis): readonly BenefitOutcome[]\`
takes trusted validated participants with unique canonical identifiers and returns exactly one
outcome for each participant, sorted by \`participantId\` in ascending default JavaScript string
sort order (UTF-16 code units; do not use locale-dependent comparison). Compute each outcome
with \`weighParticipant\`. The result must not depend on input array order: reversing the input
returns an equal sorted list. Return an empty list for empty input. Do not validate, deduplicate
or mutate the input, and do not change the outcome when the same input is passed again.

### Summary

Define the readonly summary and function:

\`\`\`ts
export type BenefitSummary = {
  readonly normal: number;
  readonly early: number;
  readonly deferred: number;
  readonly notEligible: number;
  readonly total: number;
  readonly totalAnnualUnits: number;
  readonly totalWeightedUnits: number;
};

export function summarizeBenefits(
  entries: readonly BenefitOutcome[],
): BenefitSummary;
\`\`\`

\`summarizeBenefits(entries)\` traverses every entry with \`matchBenefit\` exhaustively. It
counts entries for each of the four tags and sets \`total\` to the number of entries.
\`totalAnnualUnits\` adds \`annualUnits\` once for each \`normal\`, \`early\` and \`deferred\` entry, and
adds zero for a \`not-eligible\` entry. \`totalWeightedUnits\` adds \`weightedUnits\` once for
each \`normal\`, \`early\` and \`deferred\` entry, and adds zero for a \`not-eligible\` entry. Do not
double-count, do not count ineligible entries in the units totals, and do not mutate \`entries\`.
An empty list returns all zeros.

### Required API and file layout

The project is a TypeScript library with at least these exports (file split is your choice; a
small split by concern is recommended):

\`\`\`ts
export type BasisId = 'larkspur-a' | 'larkspur-b';
export type Status = 'active' | 'terminated';
export type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};
export type BenefitBasis = {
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
export const BASIS_A: BenefitBasis;
export const BASIS_B: BenefitBasis;

export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
export type PaymentStream = readonly [number, number, number, number];

export function accruedAnnualUnits(participant: Participant, basis: BenefitBasis): number;
export function classify(participant: Participant, basis: BenefitBasis): RetirementTag;
export function levelStream(annualUnits: number): PaymentStream;
export function weightedUnits(basis: BenefitBasis, stream: PaymentStream): number;

export type NormalOutcome = {
  readonly tag: 'normal';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
};
export type EarlyOutcome = {
  readonly tag: 'early';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly earlyMonths: number;
  readonly reductionPermille: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
};
export type DeferredOutcome = {
  readonly tag: 'deferred';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly augmentationPermille: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
};
export type NotEligibleOutcome = {
  readonly tag: 'not-eligible';
  readonly participantId: string;
};
export type BenefitOutcome =
  | NormalOutcome
  | EarlyOutcome
  | DeferredOutcome
  | NotEligibleOutcome;

export function weighParticipant(
  participant: Participant,
  basis: BenefitBasis,
): BenefitOutcome;
export function matchBenefit<A>(
  outcome: BenefitOutcome,
  cases: {
    readonly normal: (outcome: NormalOutcome) => A;
    readonly early: (outcome: EarlyOutcome) => A;
    readonly deferred: (outcome: DeferredOutcome) => A;
    readonly notEligible: (outcome: NotEligibleOutcome) => A;
  },
): A;
export function weighPortfolio(
  participants: readonly Participant[],
  basis: BenefitBasis,
): readonly BenefitOutcome[];

export type BenefitSummary = {
  readonly normal: number;
  readonly early: number;
  readonly deferred: number;
  readonly notEligible: number;
  readonly total: number;
  readonly totalAnnualUnits: number;
  readonly totalWeightedUnits: number;
};
export function summarizeBenefits(
  entries: readonly BenefitOutcome[],
): BenefitSummary;
\`\`\`

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with \`strict\` enabled and Node.js from the course
baseline. No \`any\`, no unchecked casts and no unexpected or uncommented suppressed errors. If
you use \`@ts-expect-error\` for a negative compile test, each directive must be active, commented
and justified.

Run \`npx tsc --noEmit\`, then the test command in your own project. Record the actual command
and exit status. Tests must cover:

- Accrual: exact product and integer-floor division, non-exact division cases, both bases, the
  sample accrual derivations and no mutation.
- Classification: every tag, every inclusive threshold boundary, the rule that status does not
  bypass an earlier band, both statuses, both bases and a sample whose tag changes with the
  basis.
- Outcomes and adjustments: normal, early and deferred formulas and fields, early months,
  reduction permille, deferred augmentation, both floor steps, the not-eligible outcome and
  every sample derivation.
- Weighted total and portfolio: \`PaymentStream\`, \`levelStream\`, weighted sum with both bases,
  weighted totals for every weighted tag, sorted identifiers, reverse-order independence, one
  entry per participant, empty input, the sample entry count and no mutation.
- Exhaustive matching: every handler, the narrowed handler value, a missing-handler compile-only
  test and \`assertNever\`.
- Summary: counts for every tag, \`total\`, annual and weighted totals, empty input, no
  double counting, exclusion of not-eligible units and the sample summary values.
- Purity and scope: repeated calls with frozen inputs return equal results, inputs are not
  mutated, and the library imports no React, storage, browser, network, clock or random API.

The compiler checks the declared types. It does not prove that a function is total or pure for
every input, and tests check samples, not every value. Every weighting rule, threshold and
weight in this brief is synthetic and applies only to the samples above. C04 does not calculate
real pensions, liabilities, contributions, funding, payments, tax, actuarial gains or losses,
or any plan-administration result, and its weighted totals are not present values. The
browser build has no TypeScript compiler or execution sandbox, so all execution evidence comes
from your terminal or editor.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types, constants and API exist with readonly fields, literal unions, tagged sums, no \`any\` and no unchecked type assertion. |
| AC-02 | \`BASIS_A\` and \`BASIS_B\` match the brief exactly and obey the basis invariants; accrual, classification and weighting read basis fields instead of hardcoding Larkspur numbers. |
| AC-03 | \`accruedAnnualUnits\` computes the stated exact integer product with one integer-floor division by 12000, returns synthetic whole annual units, does not mutate inputs and matches the sample derivations under both bases. |
| AC-04 | \`classify\` applies \`normal\`, \`early\`, \`deferred\` and \`not-eligible\` in the exact priority order, treats thresholds as inclusive, does not let status bypass an earlier band, uses the basis thresholds and handles both bases. |
| AC-05 | \`PaymentStream\`, \`levelStream\` and \`weightedUnits\` match the brief; \`weightedUnits\` uses exact integer weighted sums with basis weights, no floating point and no hidden rounding. |
| AC-06 | \`NormalOutcome\`, \`EarlyOutcome\`, \`DeferredOutcome\`, \`NotEligibleOutcome\` and \`BenefitOutcome\` match the brief; \`weighParticipant\` uses \`classify\` and \`accruedAnnualUnits\`, applies the stated adjustment and floor steps, computes weighted totals for weighted tags, omits value fields for \`not-eligible\` and does not mutate inputs. |
| AC-07 | The evidence derives the early reduction permille, early annual units, deferred augmentation, normal values, not-eligible absence of value and weighted totals from the sample roster; the derivations agree with the assessment checks. |
| AC-08 | \`weighPortfolio\` returns exactly one outcome per trusted participant sorted by ascending default JavaScript string identifier order, is independent of input order, returns an empty list for empty input, does not validate or deduplicate and does not mutate inputs. |
| AC-09 | \`matchBenefit\` compiles with the declared generic handler type, uses an exhaustive \`switch\` over all four tags with \`assertNever\`, passes the narrowed outcome to the handler, and rejects a missing handler or new tag at compile time without unchecked casts or silent fallback. |
| AC-10 | \`summarizeBenefits\` uses \`matchBenefit\` exhaustively, counts each tag, sets \`total\` to the number of entries, adds annual and weighted units once for weighted outcomes, adds zero for \`not-eligible\`, handles empty input and does not mutate inputs. |
| AC-11 | The library is deterministic and pure: no input mutation, no \`Date\`, \`Math.random\`, I/O, network, React, browser or storage APIs; repeated calls with frozen inputs return equal results. |
| AC-12 | The project passes \`npx tsc --noEmit\` under TypeScript 7.0.2 with \`strict\`; no error is suppressed without an explicit, active negative-test directive and a comment. |
| AC-13 | Deterministic tests cover AC-03 to AC-11, including both bases, every tag, all handlers, boundary values, both floor steps, sorting, order independence, empty input, all sample derivations and the negative compile check; the evidence records the actual test command and result. |
| AC-14 | The required API exports compile with the declared signatures and any helper files stay inside the pure library scope. The evidence notes fit within the 2,000-character capstone limit and the five part evidence fields are non-blank. They list files, actual commands, observed results, design decisions, all derivations and limits, do not claim results that did not occur, label all data and rules fictional with the source and date above, and stay inside C04 scope. |
`;export{e as default};
//# sourceMappingURL=C04-brief-en-Bsh44QLp.js.map
