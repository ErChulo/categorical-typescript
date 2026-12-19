# D06 — Brindlemoor dimensional mechanics and thermodynamics engine (fictional)

Status: reviewed optional pilot brief, 2026-12-19. The five-part assessment is registered as
`reviewed` in `apps/web/src/content/capstone-assessments.json`. The review record and limits
are in [`D06-review.md`](D06-review.md). Spanish: [`D06-brief-es.md`](D06-brief-es.md).

## Fictional-domain notice

All bench names, identifiers, dimensions, quantity kinds, values, limits, tolerances, units,
formulas, checks and rules in this brief are synthetic. The data, formulas, checks and rules are
**fictional course data for Categorical TypeScript D06**, written on 2026-12-19. They are not
real engineering, physics, thermodynamics, mechanics, safety, environmental, industrial, legal,
regulatory or metrology data, rules or advice. No real organisation, test bench, device,
material, physical constant, unit system, standard, law or record is described or cited. Values
use synthetic `milli-units` and synthetic `energyUnits` scores, not SI units, measured quantities
or real physical constants. This English brief is paired with the Spanish brief in
[`D06-brief-es.md`](D06-brief-es.md); both are learner-facing and must keep equal meaning.

## Project brief

### Title

D06 — Brindlemoor dimensional mechanics and thermodynamics engine (fictional): typed quantities,
strict row intake, dimension algebra, thermal balance checks, mechanical energy scores, audit

### Situation

The fictional Brindlemoor Test Bench needs one small, dependable TypeScript library for its
synthetic dimensional mechanics and thermodynamics exercises. The bench holds quantity rows,
thermal benches and runs, and mechanical states. The library validates untrusted quantity rows,
checks dimension consistency, checks thermal balance and bench heat limits, checks mechanical
energy scores and limits, and reports one complete registry audit. Reviewers need exact rules
they can test without a laboratory, instrument, network connection, real measurement data or
external service.

You build a **pure functional TypeScript library**. It owns the readonly dimensional model,
strict quantity row intake, dimension algebra and checks, thermal checks, mechanical energy
checks and the registry audit. It uses no React, browser APIs, storage, network, clock, random
calls, `any`, unchecked type assertion or unexpected suppressed error. The app workspace in this
course keeps your source and notes only; you run TypeScript and tests in your own terminal or
editor. D06 is an optional domain capstone, independent of C01 to C06 and D01 to D05, and opens
after the reviewed pilot modules M13 and M14. It does not depend on a laboratory device,
instrument driver, numerical simulation package, unit library, physics engine, engineering
standard or real data source.

### Scope

In scope:

- A typed, readonly quantity, thermal and mechanical model, parse result, dimension result,
  thermal result, mechanical result, integrity issue and integrity report with literal unions
  for base dimensions, quantity kinds and all issue codes.
- A strict `parseQuantityRow` function for untrusted values with accumulated issues in a fixed
  order, identifier normalization, scalar checks, option checks, integer checks, range checks
  and extra-key checks.
- Dimension algebra with exponent maps and deterministic equality, formatting, expected
  dimensions for every quantity kind and stored-order dimension checks.
- Deterministic thermal run checks for unknown benches, energy residual imbalance and bench heat
  limits, with strict and inclusive boundary rules stated below.
- Deterministic mechanical state checks for duplicate state identifiers and synthetic total
  energy scores above the stated limit.
- A registry audit that collects dimension, thermal and mechanical issues in a fixed section
  order and always reports counts, totals, issue count and `ok`.
- Finite sample quantities, thermal benches, thermal runs and mechanical states, invalid
  fixtures, a derivation table, deterministic unit tests and written evidence.

Out of scope:

- A real physics engine, thermodynamics simulator, unit conversion system, laboratory
  instrument, data-acquisition system, engineering design tool, safety analysis, control system
  or production calculator. The library works on synthetic arrays and integer arithmetic only.
- Real engineering, physics, thermodynamics, mechanics, safety, environmental, industrial,
  metrology, legal or regulatory rules, advice or decisions. The rows, formulas and scores are
  arithmetic course exercises with synthetic units and constants.
- A backend, database server, accounts, sign-in, server storage, cloud sync, file import/export,
  e-mail, telemetry, analytics, an LLM, an API key, a provider SDK or a runtime CDN.
- Editing learner code, compiling or executing learner code in the course browser (ADR 0014).
- Tamper-proof enforcement or a security claim. C01 to C06 and D01 to D05 already cover a
  checks-only capstone gate; D06 reuses that gate without changing it.
- Real engineering, physics, safety, environmental or regulatory compliance, accessibility
  certification or Spanish certification. Automated checks and author review are evidence, not
  certification.

### Model and sample data

Define these types with readonly fields and literal unions. Exports in your library must include
every type named here.

```ts
export type BaseDimension = 'L' | 'M' | 'T' | 'K';

export type Dimension = {
  readonly L: number;
  readonly M: number;
  readonly T: number;
  readonly K: number;
};

export type QuantityKind =
  | 'length'
  | 'mass'
  | 'time'
  | 'temperature'
  | 'velocity'
  | 'acceleration'
  | 'force'
  | 'energy'
  | 'power';

export type Quantity = {
  readonly quantityId: string;
  readonly benchId: string;
  readonly kind: QuantityKind;
  readonly dimension: Dimension;
  readonly valueMilli: number;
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
  | { readonly ok: true; readonly quantity: Quantity }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };

export type DimensionIssueCode = 'duplicate-quantity-id' | 'dimension-mismatch';

export type DimensionIssue = {
  readonly path: string;
  readonly code: DimensionIssueCode;
};

export type DimensionResult =
  | {
      readonly ok: true;
      readonly quantityCount: number;
      readonly mechanicalCount: number;
      readonly thermalCount: number;
      readonly totalValueMilli: number;
    }
  | { readonly ok: false; readonly errors: readonly DimensionIssue[] };

export type ThermalBench = {
  readonly benchId: string;
  readonly heatLimitMilli: number;
};

export type ThermalRun = {
  readonly runId: string;
  readonly benchId: string;
  readonly heatInMilli: number;
  readonly workInMilli: number;
  readonly heatOutMilli: number;
  readonly workOutMilli: number;
};

export type ThermalIssueCode = 'unknown-bench' | 'energy-imbalance' | 'heat-limit-exceeded';

export type ThermalIssue = {
  readonly path: string;
  readonly code: ThermalIssueCode;
};

export type ThermalResult =
  | {
      readonly ok: true;
      readonly benchCount: number;
      readonly runCount: number;
      readonly totalHeatInMilli: number;
      readonly totalWorkOutMilli: number;
    }
  | { readonly ok: false; readonly errors: readonly ThermalIssue[] };

export type MechanicalState = {
  readonly stateId: string;
  readonly benchId: string;
  readonly massUnits: number;
  readonly speedUnits: number;
  readonly heightUnits: number;
};

export type MechanicalIssueCode = 'duplicate-state-id' | 'energy-over-limit';

export type MechanicalIssue = {
  readonly path: string;
  readonly code: MechanicalIssueCode;
};

export type MechanicalResult =
  | {
      readonly ok: true;
      readonly stateCount: number;
      readonly totalKineticUnits: number;
      readonly totalPotentialUnits: number;
      readonly totalEnergyUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly MechanicalIssue[] };

export type IntegrityIssueCode = DimensionIssueCode | ThermalIssueCode | MechanicalIssueCode;

export type IntegrityIssue = {
  readonly path: string;
  readonly code: IntegrityIssueCode;
};

export type IntegrityReport = {
  readonly ok: boolean;
  readonly quantityCount: number;
  readonly benchCount: number;
  readonly runCount: number;
  readonly stateCount: number;
  readonly totalValueMilli: number;
  readonly totalHeatInMilli: number;
  readonly totalWorkOutMilli: number;
  readonly totalEnergyUnits: number;
  readonly issueCount: number;
  readonly issues: readonly IntegrityIssue[];
};
```

A trusted `Quantity` has a `quantityId` matching `/^QT-\d{3}$/`, a `benchId` matching
`/^BN-\d{3}$/`, a valid `QuantityKind`, integer dimension exponents from `-3` to `3` and an
integer `valueMilli` from `100` to `90000`. A trusted `ThermalBench` has a `benchId` matching
`/^BN-\d{3}$/` and an integer `heatLimitMilli` from `100` to `90000`. A trusted `ThermalRun`
has a `runId` matching `/^TR-\d{3}$/`, a `benchId` matching `/^BN-\d{3}$/`, and integer
`heatInMilli`, `workInMilli`, `heatOutMilli` and `workOutMilli` values from `0` to `90000`. A
trusted `MechanicalState` has a `stateId` matching `/^MS-\d{3}$/`, a `benchId` matching
`/^BN-\d{3}$/`, and integer `massUnits`, `speedUnits` and `heightUnits` values from `1` to
`100`. Trusted constants and parsed quantities follow these field rules. Trusted lists used as
inputs have unique identifiers and are not parsed again.

Use this exact sample quantity list:

```ts
export const SAMPLE_QUANTITIES: readonly Quantity[] = [
  {
    quantityId: 'QT-101',
    benchId: 'BN-101',
    kind: 'length',
    dimension: { L: 1, M: 0, T: 0, K: 0 },
    valueMilli: 1200,
  },
  {
    quantityId: 'QT-102',
    benchId: 'BN-101',
    kind: 'mass',
    dimension: { L: 0, M: 1, T: 0, K: 0 },
    valueMilli: 3500,
  },
  {
    quantityId: 'QT-103',
    benchId: 'BN-102',
    kind: 'time',
    dimension: { L: 0, M: 0, T: 1, K: 0 },
    valueMilli: 2500,
  },
  {
    quantityId: 'QT-104',
    benchId: 'BN-102',
    kind: 'temperature',
    dimension: { L: 0, M: 0, T: 0, K: 1 },
    valueMilli: 4000,
  },
  {
    quantityId: 'QT-105',
    benchId: 'BN-102',
    kind: 'velocity',
    dimension: { L: 1, M: 0, T: -1, K: 0 },
    valueMilli: 6000,
  },
  {
    quantityId: 'QT-106',
    benchId: 'BN-103',
    kind: 'energy',
    dimension: { L: 2, M: 1, T: -2, K: 0 },
    valueMilli: 7500,
  },
];
```

### Quantity row intake validation and normalization

`parseQuantityRow(raw: unknown): ParseResult` validates one untrusted value.

- If `raw` is not a plain object, return `{ ok: false, errors: [{ path: '$', code: 'not-object' }] }`.
  A plain object has `Object.prototype` or `null` as its prototype. Reject `null`, arrays,
  `Date`, `Map`, `Set`, class instances and functions.
- Otherwise validate the eight scalar fields in this exact order: `quantityId`, `benchId`,
  `kind`, `exponentL`, `exponentM`, `exponentT`, `exponentK`, `valueMilli`.
- Each scalar field produces at most one issue. Treat an explicit `undefined` like an absent
  field: `missing-field`. A value with the wrong type produces `invalid-type`.
- For `quantityId` and `benchId`: a string is normalized with `trim()` and `toUpperCase()`;
  the normalized value must match `/^QT-\d{3}$/` or `/^BN-\d{3}$/`; otherwise report
  `invalid-id` at that field.
- For `kind`: a string must equal one of the nine `QuantityKind` values exactly; otherwise
  report `invalid-option` at `kind`. Do not trim or change case.
- For `exponentL`, `exponentM`, `exponentT` and `exponentK`: require a finite number, then an
  integer (`not-integer`), then a value from `-3` to `3` (`out-of-range`).
- For `valueMilli`: require a finite number, then an integer (`not-integer`), then a value from
  `100` to `90000` (`out-of-range`).
- After all scalar fields, list every top-level key other than the eight known keys, sort those
  key names with default JavaScript string sort, and append one `{ path: key, code: 'unknown-key' }`
  issue for each key in that order.
- If any issue exists, return only `{ ok: false, errors }` with no partial quantity. Otherwise
  return `{ ok: true, quantity }` with normalized `quantityId` and `benchId` and a new
  `dimension: { L: exponentL, M: exponentM, T: exponentT, K: exponentK }` object. Never mutate
  `raw`.

Use this exact valid fixture and this exact invalid fixture in your tests:

```ts
export const RAW_VALID_QUANTITY: unknown = {
  quantityId: '  qt-307 ',
  benchId: ' bn-102 ',
  kind: 'energy',
  exponentL: 2,
  exponentM: 1,
  exponentT: -2,
  exponentK: 0,
  valueMilli: 4200,
};

export const RAW_INVALID_QUANTITY: unknown = {
  quantityId: 'QT-7',
  benchId: 'bad',
  kind: 'force-ish',
  exponentL: 2,
  exponentM: 1,
  exponentT: -2,
  exponentK: 9,
  valueMilli: 12.5,
  alpha: true,
  zeta: 1,
};
```

`RAW_VALID_QUANTITY` parses to `quantityId: 'QT-307'`, `benchId: 'BN-102'`, `kind: 'energy'`,
`dimension: { L: 2, M: 1, T: -2, K: 0 }` and `valueMilli: 4200`.
`parseQuantityRow(RAW_INVALID_QUANTITY)` returns `ok: false` with `7` issues in this exact order:

- `quantityId` (`invalid-id`)
- `benchId` (`invalid-id`)
- `kind` (`invalid-option`)
- `exponentK` (`out-of-range`)
- `valueMilli` (`not-integer`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

### Dimension algebra and consistency checks

Define `DIMENSIONLESS: Dimension` as `{ L: 0, M: 0, T: 0, K: 0 }`. Exponent algebra works on the
four base components only:

- `multiplyDimensions(a, b)` returns component-wise sums `a.L + b.L`, `a.M + b.M`, `a.T + b.T`
  and `a.K + b.K`.
- `divideDimensions(a, b)` returns component-wise differences `a.L - b.L`, `a.M - b.M`,
  `a.T - b.T` and `a.K - b.K`.
- `equalDimensions(a, b)` is `true` only when all four exponent fields are equal.
- `formatDimension(dimension)` returns the string `` `L${dimension.L}M${dimension.M}T${dimension.T}K${dimension.K}` ``
  with no separators. For example, `formatDimension({ L: 1, M: 1, T: -2, K: 0 })` is
  `L1M1T-2K0`.
- `expectedDimension(kind)` returns a fresh `Dimension` object for the kind using this exact map:

```ts
export const DIMENSIONLESS: Dimension = { L: 0, M: 0, T: 0, K: 0 };

const KIND_DIMENSIONS: Readonly<Record<QuantityKind, Dimension>> = {
  length: { L: 1, M: 0, T: 0, K: 0 },
  mass: { L: 0, M: 1, T: 0, K: 0 },
  time: { L: 0, M: 0, T: 1, K: 0 },
  temperature: { L: 0, M: 0, T: 0, K: 1 },
  velocity: { L: 1, M: 0, T: -1, K: 0 },
  acceleration: { L: 1, M: 0, T: -2, K: 0 },
  force: { L: 1, M: 1, T: -2, K: 0 },
  energy: { L: 2, M: 1, T: -2, K: 0 },
  power: { L: 2, M: 1, T: -3, K: 0 },
};

export function multiplyDimensions(a: Dimension, b: Dimension): Dimension;
export function divideDimensions(a: Dimension, b: Dimension): Dimension;
export function equalDimensions(a: Dimension, b: Dimension): boolean;
export function formatDimension(dimension: Dimension): string;
export function expectedDimension(kind: QuantityKind): Dimension;
```

`validateDimensions(quantities: readonly Quantity[]): DimensionResult` checks trusted quantities
in stored order:

- For each row at index `i`, first check the primary identifier. If `quantityId` was seen before,
  append `{ path: `quantities[${i}].quantityId`, code: 'duplicate-quantity-id' }`; otherwise record
  it as seen. Record the first occurrence even when the row has another issue.
- Then compare `row.dimension` with `expectedDimension(row.kind)` using `equalDimensions`. If they
  differ, append `{ path: `quantities[${i}].dimension`, code: 'dimension-mismatch' }`.
- If any issue exists, return `{ ok: false, errors }` with no counts or partial totals.
- On success, return:
  - `quantityCount`: number of input rows.
  - `mechanicalCount`: number of rows with `dimension.K === 0`.
  - `thermalCount`: number of rows with `dimension.K !== 0`.
  - `totalValueMilli`: sum of every row's `valueMilli`.
- Empty input returns `ok: true` with every count and total equal to zero. Never mutate inputs.

Use this exact invalid fixture in your tests:

```ts
export const INVALID_DIMENSION_QUANTITIES: readonly Quantity[] = [
  {
    quantityId: 'QT-201',
    benchId: 'BN-101',
    kind: 'length',
    dimension: { L: 1, M: 0, T: 0, K: 0 },
    valueMilli: 1000,
  },
  {
    quantityId: 'QT-201',
    benchId: 'BN-101',
    kind: 'mass',
    dimension: { L: 0, M: 1, T: 0, K: 0 },
    valueMilli: 2000,
  },
  {
    quantityId: 'QT-202',
    benchId: 'BN-101',
    kind: 'velocity',
    dimension: { L: 1, M: 0, T: 0, K: 0 },
    valueMilli: 3000,
  },
  {
    quantityId: 'QT-203',
    benchId: 'BN-102',
    kind: 'force',
    dimension: { L: 2, M: 1, T: -2, K: 0 },
    valueMilli: 4000,
  },
  {
    quantityId: 'QT-204',
    benchId: 'BN-102',
    kind: 'energy',
    dimension: { L: 2, M: 1, T: -2, K: 1 },
    valueMilli: 5000,
  },
  {
    quantityId: 'QT-205',
    benchId: 'BN-102',
    kind: 'power',
    dimension: { L: 2, M: 1, T: -2, K: 0 },
    valueMilli: 6000,
  },
];
```

`validateDimensions(INVALID_DIMENSION_QUANTITIES)` returns `ok: false` with `5` issues in this
exact order: `quantities[1].quantityId` (`duplicate-quantity-id`),
`quantities[2].dimension` (`dimension-mismatch`), `quantities[3].dimension`
(`dimension-mismatch`), `quantities[4].dimension` (`dimension-mismatch`) and
`quantities[5].dimension` (`dimension-mismatch`). Row `2` is a velocity with `T: 0` instead of
`T: -1`; row `3` is a force with `L: 2` instead of `L: 1`; row `4` is an energy row with `K: 1`
instead of `K: 0`; row `5` is a power row with `T: -2` instead of `T: -3`.

### Thermal balance, run checks and bench heat limits

Export `BALANCE_TOLERANCE_MILLI = 25`. Define the synthetic residual of a run as:

```text
residualMilli = heatInMilli + workInMilli - heatOutMilli - workOutMilli
```

`checkThermalRuns(benches: readonly ThermalBench[], runs: readonly ThermalRun[]): ThermalResult`
checks trusted benches and runs:

- First, in stored run order, report `{ path: `runs[${i}].benchId`, code: 'unknown-bench' }` when
  `run.benchId` does not match any bench identifier.
- Second, in stored run order, compute the residual and report
  `{ path: `runs[${i}].residualMilli`, code: 'energy-imbalance' }` only when
  `Math.abs(residualMilli) > BALANCE_TOLERANCE_MILLI`. An absolute residual equal to the
  tolerance is balanced.
- Third, in stored bench order, sum `heatInMilli` over runs whose `benchId` equals that bench's
  `benchId`. An unknown bench identifier matches no bench and contributes to no bench total.
  Report `{ path: `benches[${i}].heatLimitMilli`, code: 'heat-limit-exceeded' }` only when the sum
  is strictly greater than `heatLimitMilli`. A sum equal to the limit is allowed.
- If any issue exists, return `{ ok: false, errors }` with no counts or partial totals.
- On success, return:
  - `benchCount`: number of input benches.
  - `runCount`: number of input runs.
  - `totalHeatInMilli`: sum of every run's `heatInMilli`.
  - `totalWorkOutMilli`: sum of every run's `workOutMilli`.
- Empty inputs return `ok: true` with every count and total equal to zero. Never mutate inputs.

Use these exact sample benches and runs:

```ts
export const BALANCE_TOLERANCE_MILLI = 25;

export const SAMPLE_THERMAL_BENCHES: readonly ThermalBench[] = [
  { benchId: 'BN-101', heatLimitMilli: 6000 },
  { benchId: 'BN-102', heatLimitMilli: 5000 },
  { benchId: 'BN-103', heatLimitMilli: 4000 },
  { benchId: 'BN-104', heatLimitMilli: 3000 },
];

export const SAMPLE_THERMAL_RUNS: readonly ThermalRun[] = [
  {
    runId: 'TR-101',
    benchId: 'BN-101',
    heatInMilli: 3000,
    workInMilli: 400,
    heatOutMilli: 2400,
    workOutMilli: 1000,
  },
  {
    runId: 'TR-102',
    benchId: 'BN-101',
    heatInMilli: 1800,
    workInMilli: 200,
    heatOutMilli: 1500,
    workOutMilli: 490,
  },
  {
    runId: 'TR-103',
    benchId: 'BN-102',
    heatInMilli: 2500,
    workInMilli: 100,
    heatOutMilli: 2000,
    workOutMilli: 580,
  },
  {
    runId: 'TR-104',
    benchId: 'BN-102',
    heatInMilli: 1600,
    workInMilli: 50,
    heatOutMilli: 1200,
    workOutMilli: 470,
  },
  {
    runId: 'TR-105',
    benchId: 'BN-103',
    heatInMilli: 3500,
    workInMilli: 150,
    heatOutMilli: 2700,
    workOutMilli: 925,
  },
];
```

For the sample runs, the residuals are `0`, `10`, `20`, `-20` and `25`, so all runs are balanced.
Bench heat totals are `BN-101: 3000+1800=4800` at limit `6000`, `BN-102: 2500+1600=4100` at
limit `5000`, `BN-103: 3500` at limit `4000`, and `BN-104: 0` at limit `3000`.
`checkThermalRuns(SAMPLE_THERMAL_BENCHES, SAMPLE_THERMAL_RUNS)` returns `ok: true` with
`benchCount: 4`, `runCount: 5`, `totalHeatInMilli: 12400` and
`totalWorkOutMilli: 3465`.

Use this exact invalid fixture in your tests:

```ts
export const INVALID_THERMAL_BENCHES: readonly ThermalBench[] = [
  { benchId: 'BN-201', heatLimitMilli: 2000 },
  { benchId: 'BN-202', heatLimitMilli: 2500 },
  { benchId: 'BN-203', heatLimitMilli: 2500 },
];

export const INVALID_THERMAL_RUNS: readonly ThermalRun[] = [
  {
    runId: 'TR-201',
    benchId: 'BN-201',
    heatInMilli: 1500,
    workInMilli: 100,
    heatOutMilli: 1200,
    workOutMilli: 400,
  },
  {
    runId: 'TR-202',
    benchId: 'BN-999',
    heatInMilli: 500,
    workInMilli: 50,
    heatOutMilli: 400,
    workOutMilli: 150,
  },
  {
    runId: 'TR-203',
    benchId: 'BN-202',
    heatInMilli: 1800,
    workInMilli: 200,
    heatOutMilli: 1500,
    workOutMilli: 474,
  },
  {
    runId: 'TR-204',
    benchId: 'BN-202',
    heatInMilli: 1000,
    workInMilli: 0,
    heatOutMilli: 900,
    workOutMilli: 100,
  },
  {
    runId: 'TR-205',
    benchId: 'BN-203',
    heatInMilli: 2600,
    workInMilli: 100,
    heatOutMilli: 2200,
    workOutMilli: 520,
  },
  {
    runId: 'TR-206',
    benchId: 'BN-998',
    heatInMilli: 300,
    workInMilli: 0,
    heatOutMilli: 300,
    workOutMilli: 0,
  },
];
```

`checkThermalRuns(INVALID_THERMAL_BENCHES, INVALID_THERMAL_RUNS)` returns `ok: false` with `5`
issues in this exact order:

- `runs[1].benchId` (`unknown-bench`) for `BN-999`.
- `runs[5].benchId` (`unknown-bench`) for `BN-998`.
- `runs[2].residualMilli` (`energy-imbalance`) because `1800+200-1500-474=26`, greater than `25`.
- `benches[1].heatLimitMilli` (`heat-limit-exceeded`) because `BN-202` receives
  `1800+1000=2800`, greater than limit `2500`.
- `benches[2].heatLimitMilli` (`heat-limit-exceeded`) because `BN-203` receives `2600`, greater
  than limit `2500`.

`BN-201` receives `1500` at limit `2000`, and `TR-205` has residual `2600+100-2200-520=-20`, so
neither adds an issue.

### Mechanical energy scores and state checks

The mechanical rules use synthetic course scores, not real physical energy formulas. Export
`HEIGHT_ENERGY_FACTOR = 10` and `MECHANICAL_LIMIT_UNITS = 20000`. For a state:

```text
kineticScore = massUnits * speedUnits * speedUnits
potentialScore = massUnits * heightUnits * HEIGHT_ENERGY_FACTOR
totalEnergyScore = kineticScore + potentialScore
```

`checkMechanics(states: readonly MechanicalState[]): MechanicalResult` checks trusted states in
stored order:

- For each state at index `i`, first check `stateId` in a seen set. If it was seen before,
  append `{ path: `states[${i}].stateId`, code: 'duplicate-state-id' }`; otherwise record it as
  seen. Record the first occurrence even when the row is over the limit.
- Then compute `totalEnergyScore` with the formulas above and append
  `{ path: `states[${i}].energyUnits`, code: 'energy-over-limit' }` only when the score is
  strictly greater than `MECHANICAL_LIMIT_UNITS`. A score equal to the limit is allowed.
- If any issue exists, return `{ ok: false, errors }` with no counts or partial totals.
- On success, return `stateCount`, `totalKineticUnits`, `totalPotentialUnits` and
  `totalEnergyUnits` computed with integer arithmetic over all states.
- Empty input returns `ok: true` with every count and total equal to zero. Never mutate inputs.

Use these exact constants and sample states:

```ts
export const HEIGHT_ENERGY_FACTOR = 10;
export const MECHANICAL_LIMIT_UNITS = 20000;

export const SAMPLE_MECHANICAL_STATES: readonly MechanicalState[] = [
  { stateId: 'MS-101', benchId: 'BN-101', massUnits: 2, speedUnits: 10, heightUnits: 5 },
  { stateId: 'MS-102', benchId: 'BN-101', massUnits: 3, speedUnits: 20, heightUnits: 10 },
  { stateId: 'MS-103', benchId: 'BN-102', massUnits: 4, speedUnits: 15, heightUnits: 20 },
  { stateId: 'MS-104', benchId: 'BN-103', massUnits: 5, speedUnits: 10, heightUnits: 25 },
  { stateId: 'MS-105', benchId: 'BN-103', massUnits: 2, speedUnits: 30, heightUnits: 5 },
];
```

For the sample states, the kinetic scores are `200`, `1200`, `900`, `500` and `1800`; the
potential scores are `100`, `300`, `800`, `1250` and `100`; the totals are `300`, `1500`, `1700`,
`1750` and `1900`. Every score is at most `20000`.
`checkMechanics(SAMPLE_MECHANICAL_STATES)` returns `ok: true` with `stateCount: 5`,
`totalKineticUnits: 4600`, `totalPotentialUnits: 2550` and `totalEnergyUnits: 7150`.

Use this exact invalid fixture in your tests:

```ts
export const INVALID_MECHANICAL_STATES: readonly MechanicalState[] = [
  { stateId: 'MS-201', benchId: 'BN-101', massUnits: 2, speedUnits: 10, heightUnits: 5 },
  { stateId: 'MS-201', benchId: 'BN-101', massUnits: 3, speedUnits: 20, heightUnits: 10 },
  { stateId: 'MS-202', benchId: 'BN-101', massUnits: 6, speedUnits: 50, heightUnits: 50 },
  { stateId: 'MS-203', benchId: 'BN-101', massUnits: 8, speedUnits: 50, heightUnits: 50 },
  { stateId: 'MS-204', benchId: 'BN-102', massUnits: 9, speedUnits: 50, heightUnits: 50 },
  { stateId: 'MS-205', benchId: 'BN-102', massUnits: 10, speedUnits: 50, heightUnits: 50 },
];
```

`checkMechanics(INVALID_MECHANICAL_STATES)` returns `ok: false` with `4` issues in this exact
order:

- `states[1].stateId` (`duplicate-state-id`) because `MS-201` repeats.
- `states[3].energyUnits` (`energy-over-limit`) because `MS-203` scores
  `8*50*50 + 8*50*10 = 20000 + 4000 = 24000`.
- `states[4].energyUnits` (`energy-over-limit`) because `MS-204` scores
  `9*50*50 + 9*50*10 = 22500 + 4500 = 27000`.
- `states[5].energyUnits` (`energy-over-limit`) because `MS-205` scores
  `10*50*50 + 10*50*10 = 25000 + 5000 = 30000`.

`MS-202` scores `6*50*50 + 6*50*10 = 15000 + 3000 = 18000`, so it has no energy issue, and the
duplicate `MS-201` row scores `1500`, so it has only the duplicate issue.

### Registry audit

`auditRegistry(quantities, benches, runs, states)` combines the three checks in this fixed
section order:

1. Every `validateDimensions` issue, in its order.
2. Every `checkThermalRuns` issue, in its order.
3. Every `checkMechanics` issue, in its order.

Always return a new `IntegrityReport`, even when issues exist. It contains:

- `ok`: `true` when `issues.length === 0`, otherwise `false`.
- `quantityCount`, `benchCount`, `runCount` and `stateCount`: the input list lengths.
- `totalValueMilli`: sum of every quantity `valueMilli`.
- `totalHeatInMilli`: sum of every run `heatInMilli`.
- `totalWorkOutMilli`: sum of every run `workOutMilli`.
- `totalEnergyUnits`: sum of every state `totalEnergyScore`.
- `issueCount`: `issues.length`.
- `issues`: the collected issues in exact order.

Compute every total and count even when issues exist. Empty lists give `ok: true`, zero counts,
zero totals, `issueCount: 0` and `issues: []`. Never mutate inputs or their elements.

Use these exact invalid registry fixtures in your tests:

```ts
export const INVALID_REGISTRY_QUANTITIES: readonly Quantity[] = [
  {
    quantityId: 'QT-301',
    benchId: 'BN-301',
    kind: 'length',
    dimension: { L: 1, M: 0, T: 0, K: 0 },
    valueMilli: 1000,
  },
  {
    quantityId: 'QT-301',
    benchId: 'BN-301',
    kind: 'mass',
    dimension: { L: 0, M: 1, T: 0, K: 0 },
    valueMilli: 2000,
  },
  {
    quantityId: 'QT-302',
    benchId: 'BN-301',
    kind: 'velocity',
    dimension: { L: 1, M: 0, T: 0, K: 0 },
    valueMilli: 3000,
  },
];

export const INVALID_REGISTRY_BENCHES: readonly ThermalBench[] = [
  { benchId: 'BN-301', heatLimitMilli: 3000 },
  { benchId: 'BN-302', heatLimitMilli: 2500 },
];
```

```ts
export const INVALID_REGISTRY_RUNS: readonly ThermalRun[] = [
  {
    runId: 'TR-301',
    benchId: 'BN-301',
    heatInMilli: 1000,
    workInMilli: 0,
    heatOutMilli: 1000,
    workOutMilli: 0,
  },
  {
    runId: 'TR-302',
    benchId: 'BN-999',
    heatInMilli: 500,
    workInMilli: 0,
    heatOutMilli: 500,
    workOutMilli: 0,
  },
  {
    runId: 'TR-303',
    benchId: 'BN-302',
    heatInMilli: 2200,
    workInMilli: 0,
    heatOutMilli: 2000,
    workOutMilli: 100,
  },
];

export const INVALID_REGISTRY_STATES: readonly MechanicalState[] = [
  { stateId: 'MS-301', benchId: 'BN-301', massUnits: 2, speedUnits: 10, heightUnits: 5 },
  { stateId: 'MS-301', benchId: 'BN-301', massUnits: 1, speedUnits: 1, heightUnits: 1 },
  { stateId: 'MS-302', benchId: 'BN-101', massUnits: 8, speedUnits: 50, heightUnits: 50 },
];
```

Call `auditRegistry` with those four invalid fixtures. It returns `ok: false` with
`quantityCount: 3`, `benchCount: 2`, `runCount: 3`, `stateCount: 3`, `totalValueMilli: 6000`,
`totalHeatInMilli: 3700`, `totalWorkOutMilli: 100`, `totalEnergyUnits: 24311`,
`issueCount: 6` and these issues in this exact order:

- `quantities[1].quantityId` (`duplicate-quantity-id`)
- `quantities[2].dimension` (`dimension-mismatch`)
- `runs[1].benchId` (`unknown-bench`)
- `runs[2].residualMilli` (`energy-imbalance`)
- `states[1].stateId` (`duplicate-state-id`)
- `states[2].energyUnits` (`energy-over-limit`)

The totals come from `1000+2000+3000=6000` for values, `1000+500+2200=3700` for heat input,
`0+0+100=100` for work output, and `300+11+24000=24311` for energy: `MS-301` row `0` scores
`2*10*10 + 2*5*10 = 200+100=300`; the duplicate `MS-301` row scores
`1*1*1 + 1*1*10 = 1+10=11`; and `MS-302` scores `8*50*50 + 8*50*10 = 20000+4000=24000`.
`TR-303` has residual `2200+0-2000-100=100`, and `BN-302` receives `2200` at limit `2500`, so
there is no heat-limit issue. For the sample registry, `auditRegistry` returns `ok: true`, counts
`6`, `4`, `5` and `5`, totals `24700`, `12400`, `3465` and `7150`, `issueCount: 0` and
`issues: []`.

### Required API and file layout

The library must export at least every type from the model block and these value and function
names with the declared types and signatures. File split is your choice; a small split by
concern is recommended. Keep the module pure and free of React, browser APIs, storage, network,
clock and random calls.

```ts
export const DIMENSIONLESS: Dimension;
export const BALANCE_TOLERANCE_MILLI = 25;
export const HEIGHT_ENERGY_FACTOR = 10;
export const MECHANICAL_LIMIT_UNITS = 20000;
export const SAMPLE_QUANTITIES: readonly Quantity[];
export const RAW_VALID_QUANTITY: unknown;
export const RAW_INVALID_QUANTITY: unknown;
export const INVALID_DIMENSION_QUANTITIES: readonly Quantity[];
export const SAMPLE_THERMAL_BENCHES: readonly ThermalBench[];
export const SAMPLE_THERMAL_RUNS: readonly ThermalRun[];
export const INVALID_THERMAL_BENCHES: readonly ThermalBench[];
export const INVALID_THERMAL_RUNS: readonly ThermalRun[];
export const SAMPLE_MECHANICAL_STATES: readonly MechanicalState[];
export const INVALID_MECHANICAL_STATES: readonly MechanicalState[];
export const INVALID_REGISTRY_QUANTITIES: readonly Quantity[];
export const INVALID_REGISTRY_BENCHES: readonly ThermalBench[];
export const INVALID_REGISTRY_RUNS: readonly ThermalRun[];
export const INVALID_REGISTRY_STATES: readonly MechanicalState[];
export function multiplyDimensions(a: Dimension, b: Dimension): Dimension;
export function divideDimensions(a: Dimension, b: Dimension): Dimension;
export function equalDimensions(a: Dimension, b: Dimension): boolean;
export function formatDimension(dimension: Dimension): string;
export function expectedDimension(kind: QuantityKind): Dimension;
export function parseQuantityRow(raw: unknown): ParseResult;
export function validateDimensions(quantities: readonly Quantity[]): DimensionResult;
export function checkThermalRuns(
  benches: readonly ThermalBench[],
  runs: readonly ThermalRun[],
): ThermalResult;
export function checkMechanics(states: readonly MechanicalState[]): MechanicalResult;
export function auditRegistry(
  quantities: readonly Quantity[],
  benches: readonly ThermalBench[],
  runs: readonly ThermalRun[],
  states: readonly MechanicalState[],
): IntegrityReport;
```

### Sample derivations

| Check | Value | Derivation |
|---|---|---|
| Sample quantity count | `6` | `SAMPLE_QUANTITIES` has six rows, `QT-101` to `QT-106`. |
| Invalid quantity issue count | `7` | `RAW_INVALID_QUANTITY` gives `quantityId` (`invalid-id`), `benchId` (`invalid-id`), `kind` (`invalid-option`), `exponentK` (`out-of-range`), `valueMilli` (`not-integer`), `alpha` (`unknown-key`) and `zeta` (`unknown-key`). |
| Sample total value milli | `24700` | `1200+3500+2500+4000+6000+7500=24700`. |
| Invalid dimension issue count | `5` | `INVALID_DIMENSION_QUANTITIES` gives `quantities[1].quantityId` (`duplicate-quantity-id`) and mismatches at `quantities[2].dimension`, `quantities[3].dimension`, `quantities[4].dimension` and `quantities[5].dimension`. |
| Sample bench count | `4` | `SAMPLE_THERMAL_BENCHES` has four rows, `BN-101` to `BN-104`. |
| Invalid thermal issue count | `5` | `INVALID_THERMAL_BENCHES` and `INVALID_THERMAL_RUNS` give `runs[1].benchId` (`unknown-bench`), `runs[5].benchId` (`unknown-bench`), `runs[2].residualMilli` (`energy-imbalance`), `benches[1].heatLimitMilli` (`heat-limit-exceeded`) and `benches[2].heatLimitMilli` (`heat-limit-exceeded`). |
| Sample mechanical state count | `5` | `SAMPLE_MECHANICAL_STATES` has five rows, `MS-101` to `MS-105`. |
| Invalid mechanical issue count | `4` | `INVALID_MECHANICAL_STATES` gives `states[1].stateId` (`duplicate-state-id`) and `energy-over-limit` at `states[3].energyUnits`, `states[4].energyUnits` and `states[5].energyUnits`. |
| Sample total energy units | `7150` | Kinetic scores are `200+1200+900+500+1800=4600`; potential scores are `100+300+800+1250+100=2550`; total `4600+2550=7150`. |
| Audit issue count | `6` | `INVALID_REGISTRY_*` gives `quantities[1].quantityId` (`duplicate-quantity-id`), `quantities[2].dimension` (`dimension-mismatch`), `runs[1].benchId` (`unknown-bench`), `runs[2].residualMilli` (`energy-imbalance`), `states[1].stateId` (`duplicate-state-id`) and `states[2].energyUnits` (`energy-over-limit`). |

The sample registry has zero integrity issues. The invalid fixtures are field-valid rows whose
problems are dimension, balance, limit or audit rules, as stated in each section.

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with `strict` enabled and Node.js from the course
baseline. Run `npx tsc --noEmit`, then your test command in your own terminal or editor. Record
each actual command and exit status. Tests must cover:

- Model and sample data: readonly fields, literal unions, unique ids, valid ranges, exact sample
  rows, total counts, total value, total energy and trusted-call boundaries.
- Quantity intake: every parse code, scalar order, identifier normalization, exact option
  matching, every scalar and type rule, boundary values, extra keys anywhere with sorted order,
  plain-object rejection, no partial quantity, no thrown error on bad input and no mutation of
  frozen raw input.
- Dimensions: dimension algebra laws over the stated kinds, formatting, every expected kind
  mapping, duplicate identifiers, mismatches, first-occurrence recording, empty lists, failure
  ordering, no partial counts or totals on failure, success counts and totals and frozen inputs.
- Thermal checks: unknown benches, residual arithmetic, inclusive balance tolerance, strict
  heat-limit rule, bench heat sums, failure ordering, no partial totals on failure, success
  counts and totals and frozen inputs.
- Mechanical checks: synthetic kinetic, potential and total scores, duplicate states, strict
  energy limit, failure ordering, no partial totals on failure, success counts and totals and
  frozen inputs.
- Audit and evidence: every dimension, thermal and mechanical issue in exact order, totals on
  success and failure, `ok`, `issueCount`, empty lists, deterministic repeated calls, the ten
  exact answers derived in tests, and evidence that records files, design decisions, commands,
  exit statuses, derivations and limits.

The compiler checks the declared types. It does not prove that a function is pure for every
input or that every test covers every value. Every bench, quantity, run, state, limit, tolerance,
score and unit is synthetic and applies only to the sample. D06 is a deterministic course
exercise; it makes no real engineering, physics, thermodynamics, mechanics, safety,
environmental, industrial, metrology, legal or regulatory decision or advice, and it does not
describe or validate a real instrument, unit system or engineering standard. The course app
does not compile or run your project source (ADR 0014). The course checks-only gate checks your
exact answers, five part evidence fields and notes; it does not verify your library code or
tests for you. Automated checks and author review are not human review, Spanish certification or
regulatory compliance.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types, constants and API exist with readonly fields, literal unions and no `any`, unchecked type assertion or unexpected suppressed errors. |
| AC-02 | `SAMPLE_QUANTITIES`, `SAMPLE_THERMAL_BENCHES`, `SAMPLE_THERMAL_RUNS` and `SAMPLE_MECHANICAL_STATES` match the brief exactly with unique valid identifiers; functions read fields and never hardcode sample values. |
| AC-03 | `parseQuantityRow` rejects non-plain objects, validates scalar fields in the stated order with at most one issue per scalar field, normalizes both identifiers, matches `kind` exactly, accumulates every independent issue, never throws for bad input and returns no partial quantity. |
| AC-04 | `parseQuantityRow` enforces every type, integer, option, identifier, exponent and value rule, appends sorted top-level extra-key issues last, applies boundaries and returns a new normalized quantity without mutation. |
| AC-05 | Dimension algebra functions use component-wise exponents, structural equality, canonical formatting and the exact kind map; `validateDimensions` reports duplicate identifiers and kind mismatches in the stated order, records first occurrences, returns no partial totals on failure, returns exact counts and total value on success and handles empty and frozen inputs. |
| AC-06 | `checkThermalRuns` reports unknown benches, imbalance over the tolerance and over-limit heat in the stated order with inclusive tolerance and strict heat-limit comparison, returns no partial totals on failure, returns exact counts and totals on success and never mutates inputs. |
| AC-07 | `checkMechanics` computes synthetic kinetic, potential and total scores, reports duplicate states and energy over the limit in the stated order with strict greater-than comparison, returns no partial totals on failure, returns exact counts and totals on success and never mutates inputs. |
| AC-08 | `auditRegistry` collects every dimension, thermal and mechanical issue in the stated order, always returns `ok`, counts, totals, `issueCount` and issues, computes totals on success and failure and never mutates inputs. |
| AC-09 | Deterministic tests derive every sample value, including the ten exact answers with intermediate arithmetic and row-level reasoning. |
| AC-10 | Tests cover every parse code, every dimension, thermal and mechanical issue code, boundary values, empty lists, sorted extra keys, duplicate identifiers, frozen inputs, repeated calls and all ten answers. |
| AC-11 | All functions are pure: no React, browser, storage, network, clock, `Math.random` call, `eval`, `new Function` or generated source; repeated calls with equal inputs give equal results; the library stays inside D06 scope without real engineering, physics or safety claims. |
| AC-12 | The required API compiles with the declared signatures; each of the five part evidence fields is non-blank; the capstone notes fit within the 2,000-character limit; the evidence lists files, commands, exit statuses, design decisions, all sample derivations and limits, labels all data and rules fictional with source and date above, and claims no real engineering, physics, thermodynamics, safety, environmental, legal or regulatory result, human review or Spanish certification. |
