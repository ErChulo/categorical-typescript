# D04 — Fernhill seeded simulation and regression engine (fictional)

Status: agent-written and agent-reviewed brief. No human expert reviewed it.

## Fictional-domain notice

Nothing in this project is real. The Fernhill studio, its requests, its points and all the numbers are made up. They're **fictional course data for Categorical TypeScript D04**, written on 2026-12-19. They aren't measurements, and no conclusion can be drawn from them. The generator only plays at chance: never use it for passwords, security, lotteries or real simulations. Values ending in `MilliUnits` or `Milli` are given in thousandths.

## Project brief

### Title

D04 — Fernhill seeded simulation and regression engine (fictional): typed simulation intake,
deterministic draws, linear regression fit and diagnostic summary

### Situation

"My simulation gave 1,734 yesterday, and today it gives 902." Is there a mistake in it, or was it only chance? Nobody can say, and that's the end of any test. The Fernhill Statistical Studio has had enough of that. It wants chance that you can rewind: give it the same **seed**, and you'll get the same numbers, today, tomorrow, and on any other computer.

The studio has a second wish. It has pairs of numbers, and if you draw them as points, they lie more or less along a line. Which line? And how well does it fit? You've certainly seen something like it in a spreadsheet, at the click of a button. This time you build the button.

So your library has two halves: a dice machine that repeats itself, and a line that misses the points by as little as possible. And in between there's a check that says when a line makes no sense.

This project is optional, and you don't need any of the others for it. Modules 13 and 14 are enough. You write and run the code on your own computer. This app keeps your notes and answers, and can't run your project for you.

### Where to start

The rest of this page is exact, because two people with the same seed must get the same numbers. A good order:

1. The types and the samples. Then `nextSeedState`, which is one line for each channel.
2. `drawUnits` and `summarizeSample`. There's a worked example on this page, `SIM-103`. If your code gives the same draws, you're on the right path.
3. `validateObservationBatch`. Ask before you calculate.
4. `fitRegression`. Write down the four sums first and check them by hand. The rest follows from the formulas, line by line.
5. `predictYMilliUnits`, `summarizeStudy`, and then the doorkeeper `parseSimulationRequest`.

Two places where people get stuck. In the generator, you move the state on before you draw, so the seed itself is never drawn. And for the line, don't round in between. Calculate with everything you've got, and round only what you give out.

Don't be put off by the formulas. You needn't be able to derive them. It's enough if you can say what each sum is.

### Scope

In scope:

- A typed, readonly simulation request, request parse result, sample summary, observation,
  observation batch result, regression fit, regression result, study summary and result model
  with literal unions for channel and error codes.
- A strict `parseSimulationRequest` function for untrusted values with accumulated issues in a
  fixed order, run identifier normalization, scalar checks, weight checks and extra-key checks.
- A deterministic seeded generator with two channels, weight cycling and an exact draw rule.
- Deterministic batch validation for duplicate pair identifiers, too few observations and zero
  x variance, and a linear regression fit with exact ordinary least-squares formulas, scaled
  rounded diagnostics and prediction.
- Finite sample simulation requests and observations, a table of the results that you derive, deterministic unit
  tests and written evidence.

Out of scope:

- Real simulation, sampling, statistical analysis, regression software, forecasting, causal
  inference, hypothesis tests, confidence intervals, prediction quality claims, scientific
  claims, financial advice or investment advice. The fit is a synthetic arithmetic exercise.
- Real random-number generation, cryptographic generators, seeding for security, unbiased
  sampling, Monte Carlo integration, validation of real data sets or replacement of a
  statistics package.
- A backend, database, accounts, sign-in, server storage, cloud sync, file import/export,
  e-mail, telemetry, analytics, an LLM, an API key, a provider SDK or a runtime CDN.
- Editing learner code, compiling or executing learner code in the course browser (ADR 0014).
- Tamper-proof enforcement or a security claim. C01 to C06 already cover a checks-only capstone
  gate; D04 reuses that gate without changing it.
- Real statistical, scientific, financial or regulatory compliance, accessibility certification
  or Spanish certification. Automated checks and agent review are evidence, not certification.

### Model and sample data

Define these types with readonly fields and literal unions:

```ts
export type Channel = 'baseline' | 'stress';

export type SimulationRequest = {
  readonly runId: string;
  readonly channel: Channel;
  readonly seed: number;
  readonly drawCount: number;
  readonly offsetUnits: number;
  readonly weights: readonly number[];
};

export type Observation = {
  readonly pairId: string;
  readonly xUnits: number;
  readonly yUnits: number;
};
```

A trusted `SimulationRequest` has a `runId` matching `/^SIM-\d{3}$/`, a valid `Channel`, an
integer `seed` from 1 to 999, an integer `drawCount` from 1 to 12, an integer `offsetUnits`
from 0 to 100, and 2 to 4 `weights` that are each integers from 1 to 100. Trusted constants and
parsed requests follow these rules; untrusted input goes through `parseSimulationRequest`.
Trusted requests have unique run identifiers.

A trusted `Observation` has a `pairId` matching `/^OB-\d{3}$/`, an integer `xUnits` from 0 to
100 and an integer `yUnits` from 0 to 1000. A valid observation batch has at least 3
observations, unique pair identifiers and at least two different `xUnits` values. Trusted
observations and constants follow these rules; `validateObservationBatch` checks the batch
rules that depend on the whole list.

Define this exact fictional sample request list and sample observation list:

```ts
export const SAMPLE_REQUESTS: readonly SimulationRequest[] = [
  {
    runId: 'SIM-101',
    channel: 'baseline',
    seed: 7,
    drawCount: 4,
    offsetUnits: 10,
    weights: [5, 15],
  },
  {
    runId: 'SIM-102',
    channel: 'stress',
    seed: 42,
    drawCount: 5,
    offsetUnits: 20,
    weights: [1, 9, 4],
  },
  {
    runId: 'SIM-103',
    channel: 'baseline',
    seed: 900,
    drawCount: 3,
    offsetUnits: 0,
    weights: [10, 20, 30, 40],
  },
];

export const SAMPLE_OBSERVATIONS: readonly Observation[] = [
  { pairId: 'OB-101', xUnits: 1, yUnits: 6 },
  { pairId: 'OB-102', xUnits: 2, yUnits: 5 },
  { pairId: 'OB-103', xUnits: 3, yUnits: 10 },
  { pairId: 'OB-104', xUnits: 4, yUnits: 12 },
  { pairId: 'OB-105', xUnits: 5, yUnits: 11 },
  { pairId: 'OB-106', xUnits: 6, yUnits: 16 },
];
```

The sample requests use run ids `SIM-101` to `SIM-103` and draw counts `4, 5, 3`. The sample
observations use pair ids `OB-101` to `OB-106`. Both lists are synthetic course rows and are
not derived from a real experiment, population, sample or data set.

### Request intake validation and normalization

An incoming simulation request is untrusted. Define:

```ts
export type ParseCode =
  | 'not-object'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key';

export type ParseIssue = {
  readonly path: string;
  readonly code: ParseCode;
};

export type ParseResult =
  | { readonly ok: true; readonly request: SimulationRequest }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };

export function parseSimulationRequest(raw: unknown): ParseResult;
```

`parseSimulationRequest(raw)` never throws for bad input. It returns `ok: false` with every
independent issue and no partial request, or `ok: true` with a new normalized request. It never
mutates `raw`. Follow this exact order and these rules:

1. If `raw` is not a plain object (so `null`, an array, a primitive, a function, a `Date`, a
   `Map` or a class instance fails), return one issue at path `$` with code `not-object` and
   stop.
2. Validate top-level scalar fields in this order: `runId`, `channel`, `seed`, `drawCount`,
   `offsetUnits`. Each scalar field produces at most one issue at path `field`.
3. Validate `weights`. If it is absent or `undefined`, give `weights` (`missing-field`). If it
   is not an array, give `weights` (`invalid-type`). If it is an array, first check its element
   count: fewer than 2 or more than 4 elements gives `weights` (`out-of-range`). Then validate
   every present element in index order even when the count is out of range. For each weight at
   index `i`, path `weights[i]`: an `undefined` element (including a hole in a sparse array)
   gives `missing-field`; a non-number or non-finite number gives `invalid-type`; a finite
   non-integer gives `not-integer`; a value below 1 or above 100 gives `out-of-range`; otherwise
   keep the value.
4. After `weights` and every weight are checked, extra keys on the top-level object (keys other
   than `runId`, `channel`, `seed`, `drawCount`, `offsetUnits` and `weights`), wherever they
   appear, give `unknown-key` at the key name in ascending default JavaScript string order
   (`sort()`), appended after all weight issues.
5. `runId`: absent or `undefined` gives `missing-field`; a non-string gives `invalid-type`;
   otherwise trim surrounding whitespace and convert to upper case. If the normalized value
   does not match `/^SIM-\d{3}$/`, give `invalid-id`; otherwise keep the normalized value.
6. `channel`: absent or `undefined` gives `missing-field`; a non-string gives `invalid-type`; a
   string other than `'baseline'` or `'stress'` gives `invalid-option`; otherwise keep the
   value. Do not trim or change case.
7. `seed`: absent or `undefined` gives `missing-field`; a non-number or non-finite number gives
   `invalid-type`; a finite non-integer gives `not-integer`; a value below 1 or above 999 gives
   `out-of-range`; otherwise keep the value.
8. `drawCount`: absent or `undefined` gives `missing-field`; a non-number or non-finite number
   gives `invalid-type`; a finite non-integer gives `not-integer`; a value below 1 or above 12
   gives `out-of-range`; otherwise keep the value.
9. `offsetUnits`: absent or `undefined` gives `missing-field`; a non-number or non-finite number
   gives `invalid-type`; a finite non-integer gives `not-integer`; a value below 0 or above 100
   gives `out-of-range`; otherwise keep the value.
10. If any issue exists, return `ok: false` with every issue in exactly the order above and no
    partial request. Otherwise return `ok: true` and the new normalized `SimulationRequest` with
    normalized `runId`, unchanged `channel`, `seed`, `drawCount` and `offsetUnits`, and a new
    `weights` array. The parsed result is not mutated and the input is not changed.

Use these two exact fixtures in your tests:

```ts
const RAW_VALID_REQUEST = {
  runId: '  sim-301 ',
  channel: 'stress',
  seed: 15,
  drawCount: 2,
  offsetUnits: 5,
  weights: [4, 8],
};

const RAW_INVALID_REQUEST = {
  runId: '  ',
  channel: 'turbo',
  seed: 1000,
  drawCount: 2.5,
  offsetUnits: 25,
  weights: [0, 'heavy', 101],
  alpha: 1,
  zeta: 2,
};
```

`parseSimulationRequest(RAW_VALID_REQUEST)` returns `ok: true` with run id `SIM-301`, channel
`stress`, seed `15`, draw count `2`, offset `5` and weights `[4, 8]`.
`parseSimulationRequest(RAW_INVALID_REQUEST)` returns `ok: false`. Derive every issue and
its position in the order from the rules above.

### Seeded draws and sample totals

Define these functions and type:

```ts
export type SampleSummary = {
  readonly drawCount: number;
  readonly totalUnits: number;
  readonly minUnits: number;
  readonly maxUnits: number;
  readonly meanMilliUnits: number;
  readonly rangeUnits: number;
};

export function nextSeedState(seed: number, channel: Channel): number;
export function drawUnits(request: SimulationRequest): readonly number[];
export function summarizeSample(request: SimulationRequest): SampleSummary;
```

Use an exhaustive `switch` with a default branch `assertNever(value: never): never` over
`Channel` where a switch is used. Do not use an unchecked cast or silent fallback. The exact
fictional rules, with synthetic constants chosen only for this course exercise, are:

- `nextSeedState(seed, channel)` accepts a trusted integer state from 0 to 999 and returns an
  integer from 0 to 999. For `'baseline'`, return `(seed * 17 + 29) % 1000`. For `'stress'`,
  return `(seed * 23 + 41) % 1000`.
- `drawUnits(request)` starts with `state = request.seed`. For each index `i` from `0` to
  `request.drawCount - 1`, first set `state = nextSeedState(state, request.channel)`, then take
  `weight = request.weights[i % request.weights.length]`, then append
  `(state + request.offsetUnits + weight) % 1000` to a new list. Return the new list. Weights
  cycle from index 0 when the draw count is larger than the weight count. Never mutate the
  request or its weights.
- `summarizeSample(request)` calls `drawUnits(request)` and returns a new summary with
  `drawCount` equal to the number of draws, `totalUnits` equal to their sum, `minUnits` and
  `maxUnits` equal to the smallest and largest draws, `meanMilliUnits` equal to
  `Math.round((totalUnits * 1000) / drawCount)`, and `rangeUnits` equal to
  `maxUnits - minUnits`. `Math.round` rounds halves toward positive infinity, and a rounded zero
  is returned as `0`. A trusted request has at least one draw. Never mutate the request.
- `drawUnits` and `summarizeSample` read fields from the request. Do not hardcode sample values.

This is one worked sequence. For `SIM-103`, the baseline states are `329, 622, 603`, the offset is
`0`, the first three weights are `10, 20, 30`, and the draws are `339, 642, 633`. Their sum is
`1614`. The smallest draw is `339` and the largest is `642`, so the range is `303`. The mean is
`538000` milli-units. Derive the other two sample requests in the same way.

### Observation model and batch validation

Define these types and function:

```ts
export type BatchCode = 'too-few-observations' | 'duplicate-pair' | 'zero-x-variance';

export type BatchIssue = {
  readonly path: string;
  readonly code: BatchCode;
};

export type BatchResult =
  | {
      readonly ok: true;
      readonly observationCount: number;
      readonly xSumUnits: number;
      readonly ySumUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };

export function validateObservationBatch(
  observations: readonly Observation[],
): BatchResult;
```

The semantics are exact:

- Validate every observation in stored order before building any totals. Collect every
  independent issue. For each observation at index `i`: if its `pairId` was already seen in an
  earlier observation, add `{ path: 'observations[i].pairId', code: 'duplicate-pair' }`. Record
  each pair id on its first occurrence regardless of other issues.
- After the duplicate-pair pass, if `observations.length` is less than 3, add
  `{ path: 'observations', code: 'too-few-observations' }`. Otherwise, if every observation has
  the same `xUnits` as the first observation, add
  `{ path: 'observations', code: 'zero-x-variance' }`.
- If any issue exists, return `ok: false` with every error in that exact order and no
  `observationCount`, `xSumUnits` or `ySumUnits` property. Do not compute or return partial
  totals.
- Otherwise return `ok: true` with `observationCount: observations.length`, `xSumUnits` equal
  to the sum of all `xUnits` and `ySumUnits` equal to the sum of all `yUnits`. Never mutate
  `observations` or its elements.
- An empty list gives `ok: false` with one `too-few-observations` issue. A list with fewer than
  3 observations gives `too-few-observations` and does not also give `zero-x-variance`.

Use this exact invalid batch fixture in your tests:

```ts
const INVALID_OBSERVATION_BATCH: readonly Observation[] = [
  { pairId: 'OB-201', xUnits: 5, yUnits: 10 },
  { pairId: 'OB-201', xUnits: 5, yUnits: 11 },
  { pairId: 'OB-201', xUnits: 5, yUnits: 12 },
];
```

`validateObservationBatch(INVALID_OBSERVATION_BATCH)` returns `ok: false`. Derive every issue and
its position in the order from the rules above.

### Linear regression fit and diagnostics

Define these types and functions:

```ts
export type RegressionFit = {
  readonly observationCount: number;
  readonly xSumUnits: number;
  readonly ySumUnits: number;
  readonly xMeanMilliUnits: number;
  readonly yMeanMilliUnits: number;
  readonly slopeMilliUnits: number;
  readonly interceptMilliUnits: number;
  readonly residualSumMilliUnits: number;
  readonly residualSquaresMilliUnits: number;
  readonly totalSquaresMilliUnits: number;
  readonly rSquaredMilli: number;
};

export type RegressionResult =
  | { readonly ok: true; readonly fit: RegressionFit }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };

export function fitRegression(observations: readonly Observation[]): RegressionResult;
export function predictYMilliUnits(fit: RegressionFit, xUnits: number): number;
```

The semantics are exact:

- `fitRegression(observations)` first applies the same validation as
  `validateObservationBatch`. If the batch fails, return `ok: false` with the same errors in the
  same order and no `fit` property.
- Otherwise let `n` be the observation count and compute `sumX`, `sumY`, `sumXX` and `sumXY`
  over the observations in stored order. Compute `meanX = sumX / n` and `meanY = sumY / n`.
  Compute `numerator = n * sumXY - sumX * sumY` and
  `denominator = n * sumXX - sumX * sumX`. A valid batch has a non-zero denominator. Set
  `slope = numerator / denominator` and `intercept = meanY - slope * meanX`.
- For each observation in stored order, compute `predicted = slope * xUnits + intercept` and
  `residual = yUnits - predicted`. Sum the residuals into `residualSum`, their squares into
  `residualSquares`, and the squares of `yUnits - meanY` into `totalSquares`.
- Define `roundWhole(value)` as `Math.round(value)` with a rounded zero returned as `0` (never
  `-0`). Define `roundMilli(value)` as `roundWhole(value * 1000)`. `Math.round` rounds halves
  toward positive infinity.
- On success return `ok: true` with a new `RegressionFit` containing:
  - `observationCount`: `n`.
  - `xSumUnits`: `sumX`; `ySumUnits`: `sumY`.
  - `xMeanMilliUnits`: `roundMilli(meanX)`; `yMeanMilliUnits`: `roundMilli(meanY)`.
  - `slopeMilliUnits`: `roundMilli(slope)`; `interceptMilliUnits`: `roundMilli(intercept)`.
  - `residualSumMilliUnits`: `roundMilli(residualSum)`.
  - `residualSquaresMilliUnits`: `roundMilli(residualSquares)`.
  - `totalSquaresMilliUnits`: `roundMilli(totalSquares)`.
  - `rSquaredMilli`: `1000` when `totalSquares === 0`; otherwise
    `roundWhole((1 - residualSquares / totalSquares) * 1000)`.
- `predictYMilliUnits(fit, xUnits)` returns
  `fit.slopeMilliUnits * xUnits + fit.interceptMilliUnits`. It uses the rounded fit fields and
  never mutates `fit`. The trusted `xUnits` argument is an integer from 0 to 100.
- `fitRegression` never mutates `observations` or its elements.

Derive the fit of `SAMPLE_OBSERVATIONS` from these formulas. As a small check of the formulas, the
points `(0, 1)`, `(1, 4)` and `(2, 7)` lie on a line. Their slope is `3000` milli-units, their
intercept is `1000` milli-units, their residual squares are `0` and their R-squared is `1000` milli.

### Study summary

Define these types and function:

```ts
export type StudySummary = {
  readonly runId: string;
  readonly drawCount: number;
  readonly drawTotalUnits: number;
  readonly drawMeanMilliUnits: number;
  readonly drawRangeUnits: number;
  readonly observationCount: number;
  readonly slopeMilliUnits: number;
  readonly interceptMilliUnits: number;
  readonly residualSquaresMilliUnits: number;
  readonly rSquaredMilli: number;
};

export type StudySummaryResult =
  | { readonly ok: true; readonly summary: StudySummary }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };

export function summarizeStudy(
  request: SimulationRequest,
  observations: readonly Observation[],
): StudySummaryResult;
```

The semantics are exact:

- `summarizeStudy(request, observations)` calls `summarizeSample(request)` and
  `fitRegression(observations)`. If the regression fails, return `ok: false` with the same
  errors and no `summary` property.
- Otherwise return `ok: true` with a new `StudySummary` containing:
  - `runId`: `request.runId`.
  - `drawCount`, `drawTotalUnits`, `drawMeanMilliUnits` and `drawRangeUnits`: the matching
    `drawCount`, `totalUnits`, `meanMilliUnits` and `rangeUnits` values from
    `summarizeSample(request)`.
  - `observationCount`, `slopeMilliUnits`, `interceptMilliUnits`,
    `residualSquaresMilliUnits` and `rSquaredMilli`: the matching fields from the regression
    fit.
- Never mutate `request`, `observations` or their elements.

### Required API and file layout

The library must export at least these names with the declared types and signatures. File split
is your choice; a small split by concern is recommended. Keep the module pure and free of
React, browser APIs, storage, network, clock and random calls.

```ts
export type Channel = 'baseline' | 'stress';
export type SimulationRequest = {
  readonly runId: string;
  readonly channel: Channel;
  readonly seed: number;
  readonly drawCount: number;
  readonly offsetUnits: number;
  readonly weights: readonly number[];
};
export type Observation = {
  readonly pairId: string;
  readonly xUnits: number;
  readonly yUnits: number;
};
export type ParseCode =
  | 'not-object'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key';
export type ParseIssue = {
  readonly path: string;
  readonly code: ParseCode;
};
export type ParseResult =
  | { readonly ok: true; readonly request: SimulationRequest }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
export type SampleSummary = {
  readonly drawCount: number;
  readonly totalUnits: number;
  readonly minUnits: number;
  readonly maxUnits: number;
  readonly meanMilliUnits: number;
  readonly rangeUnits: number;
};
export type BatchCode = 'too-few-observations' | 'duplicate-pair' | 'zero-x-variance';
export type BatchIssue = {
  readonly path: string;
  readonly code: BatchCode;
};
export type BatchResult =
  | {
      readonly ok: true;
      readonly observationCount: number;
      readonly xSumUnits: number;
      readonly ySumUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };
export type RegressionFit = {
  readonly observationCount: number;
  readonly xSumUnits: number;
  readonly ySumUnits: number;
  readonly xMeanMilliUnits: number;
  readonly yMeanMilliUnits: number;
  readonly slopeMilliUnits: number;
  readonly interceptMilliUnits: number;
  readonly residualSumMilliUnits: number;
  readonly residualSquaresMilliUnits: number;
  readonly totalSquaresMilliUnits: number;
  readonly rSquaredMilli: number;
};
export type RegressionResult =
  | { readonly ok: true; readonly fit: RegressionFit }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };
export type StudySummary = {
  readonly runId: string;
  readonly drawCount: number;
  readonly drawTotalUnits: number;
  readonly drawMeanMilliUnits: number;
  readonly drawRangeUnits: number;
  readonly observationCount: number;
  readonly slopeMilliUnits: number;
  readonly interceptMilliUnits: number;
  readonly residualSquaresMilliUnits: number;
  readonly rSquaredMilli: number;
};
export type StudySummaryResult =
  | { readonly ok: true; readonly summary: StudySummary }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };
export const SAMPLE_REQUESTS: readonly SimulationRequest[];
export const SAMPLE_OBSERVATIONS: readonly Observation[];
export function parseSimulationRequest(raw: unknown): ParseResult;
export function nextSeedState(seed: number, channel: Channel): number;
export function drawUnits(request: SimulationRequest): readonly number[];
export function summarizeSample(request: SimulationRequest): SampleSummary;
export function validateObservationBatch(
  observations: readonly Observation[],
): BatchResult;
export function fitRegression(observations: readonly Observation[]): RegressionResult;
export function predictYMilliUnits(fit: RegressionFit, xUnits: number): number;
export function summarizeStudy(
  request: SimulationRequest,
  observations: readonly Observation[],
): StudySummaryResult;
```

### Check your results

The assessment asks for some results of the sample data. Derive each value by hand from the
rules above. Then compare it with the output of your code. This brief does not list the values.
If the two results differ, find the rule that you read or coded in a different way.

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with `strict` enabled and Node.js from the course
baseline. Run `npx tsc --noEmit`, then your test command in your own terminal or editor. Record
each actual command and exit status. Tests must cover:

- Model and sample data: readonly fields, literal unions, unique ids, valid ranges, exact sample
  rows and requests, draw-count total and trusted-call boundaries.
- Request intake: every parse code, top-level scalar order, weights count boundaries 2 and 4,
  holes and explicit `undefined` in weights, every scalar and weight rule, extra keys anywhere
  with sorted order, identifier normalization, channel exact matching, boundary values, no
  partial request, no thrown error on bad input and no mutation of frozen raw input.
- Seeded draws: both channel formulas, exhaustive switch, weight cycling, sample draw
  sequences, totals, minimum, maximum, rounded mean, range and frozen inputs.
- Observation validation: duplicate pair order, too-few lists including empty, zero x variance,
  failure ordering and no partial totals on failure, success sums and frozen inputs.
- Regression: invalid batch propagation, exact sum, mean, slope, intercept, residual sum,
  residual squares, total squares, rounding of halves and negative zero, zero total-squares
  R-squared rule, prediction from the rounded fit, fractional rounding behavior and frozen
  inputs.
- Study summary and evidence: every summary field on both sample runs, invalid observations
  with no summary, deterministic repeated calls, the ten exact answers derived in tests, and
  evidence that records files, design decisions, commands, exit statuses, derivations and
  limits.

The compiler checks the declared types. It does not prove that a function is pure for every
input or that every test covers every value. Every request, observation, draw, coordinate,
fit value and unit is synthetic and applies only to the sample. D04 is a deterministic course
exercise; it makes no real simulation, sampling, statistical, regression, forecasting,
scientific, financial or investment decision or advice. The synthetic generator is not a real
random-number standard and must not be used for security or unbiased sampling. The course app
does not compile or run your project source (ADR 0014). The course checks-only gate checks your
exact answers, five part evidence fields and notes; it does not verify your library code or
tests for you. Automated checks and agent review are not human review, Spanish certification
or statistical compliance.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types, constants and API exist with readonly fields, literal unions and no `any`, unchecked type assertion or unexpected suppressed errors. |
| AC-02 | `SAMPLE_REQUESTS` and `SAMPLE_OBSERVATIONS` match the brief exactly with unique valid identifiers; functions read fields and never hardcode sample values. |
| AC-03 | `parseSimulationRequest` rejects non-plain objects, validates scalar fields in order with at most one issue per scalar field, normalizes `runId`, accumulates every independent issue, never throws for bad input and returns no partial request. |
| AC-04 | `parseSimulationRequest` validates the weights array count and each weight in index order including holes and `undefined`, enforces every range and type, and appends sorted top-level extra-key issues last. |
| AC-05 | `nextSeedState` uses exhaustive `switch` with `assertNever` for both channels; `drawUnits` cycles weights and returns the exact draws; `summarizeSample` returns the exact draw count, totals, minimum, maximum, rounded mean and range without mutation. |
| AC-06 | `validateObservationBatch` reports duplicate pair ids in stored order, then `too-few-observations` for fewer than 3 observations, then `zero-x-variance` for at least 3 equal x values, returns no partial totals on failure, returns exact sums on success and never mutates inputs. |
| AC-07 | `fitRegression` reuses batch validation, computes the exact ordinary least-squares slope, intercept, residual sum, residual squares, total squares and rounded diagnostic fields with ties toward positive infinity and zero normalized to `0`, applies the zero total-squares R-squared rule, returns no `fit` on failure and never mutates inputs. |
| AC-08 | `predictYMilliUnits` uses the rounded slope and intercept; `summarizeStudy` combines sample and fit fields, propagates batch errors without a summary and never mutates its inputs. |
| AC-09 | Deterministic tests derive every sample value, including the ten exact answers with intermediate arithmetic and row-level reasoning. |
| AC-10 | Tests cover every parse code, every channel branch, weight cycling, count and range boundaries, holes, extra keys sorted, duplicate, short and zero-x-variance batches, rounding, prediction, empty and frozen inputs and repeated calls. |
| AC-11 | All functions are pure: no React, browser, storage, network, clock, `Math.random` call, `eval`, `new Function` or generated source; repeated calls with equal inputs give equal results; the library stays inside D04 scope without real statistical or forecasting claims. |
| AC-12 | The required API compiles with the declared signatures; each of the five part evidence fields is non-blank; the capstone notes fit within the 2,000-character limit; the evidence lists files, commands, exit statuses, design decisions, all sample derivations and limits, labels all data and rules fictional with source and date above, and claims no real statistical, scientific or financial compliance, human review or Spanish certification. |
