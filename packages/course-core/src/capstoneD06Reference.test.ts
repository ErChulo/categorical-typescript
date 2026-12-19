import { describe, expect, it } from 'vitest';

/**
 * D06 reference solution and independent answer verification.
 *
 * These are synthetic course data and rules for D06 (2026-12-19). They are not real
 * engineering, physics, thermodynamics, safety, environmental or regulatory data, rules or
 * advice, and the units are fictional course units. The test file keeps the reference implementation
 * local so the course core does not export capstone answer code.
 */

type Dimension = {
  readonly L: number;
  readonly M: number;
  readonly T: number;
  readonly K: number;
};

type QuantityKind =
  | 'length'
  | 'mass'
  | 'time'
  | 'temperature'
  | 'velocity'
  | 'acceleration'
  | 'force'
  | 'energy'
  | 'power';

type Quantity = {
  readonly quantityId: string;
  readonly benchId: string;
  readonly kind: QuantityKind;
  readonly dimension: Dimension;
  readonly valueMilli: number;
};

type ParseCode =
  | 'not-object'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key';

type ParseIssue = {
  readonly path: string;
  readonly code: ParseCode;
};

type ParseResult =
  | { readonly ok: true; readonly quantity: Quantity }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };

type DimensionIssueCode = 'duplicate-quantity-id' | 'dimension-mismatch';

type DimensionIssue = {
  readonly path: string;
  readonly code: DimensionIssueCode;
};

type DimensionResult =
  | {
      readonly ok: true;
      readonly quantityCount: number;
      readonly mechanicalCount: number;
      readonly thermalCount: number;
      readonly totalValueMilli: number;
    }
  | { readonly ok: false; readonly errors: readonly DimensionIssue[] };

type ThermalBench = {
  readonly benchId: string;
  readonly heatLimitMilli: number;
};

type ThermalRun = {
  readonly runId: string;
  readonly benchId: string;
  readonly heatInMilli: number;
  readonly workInMilli: number;
  readonly heatOutMilli: number;
  readonly workOutMilli: number;
};

type ThermalIssueCode = 'unknown-bench' | 'energy-imbalance' | 'heat-limit-exceeded';

type ThermalIssue = {
  readonly path: string;
  readonly code: ThermalIssueCode;
};

type ThermalResult =
  | {
      readonly ok: true;
      readonly benchCount: number;
      readonly runCount: number;
      readonly totalHeatInMilli: number;
      readonly totalWorkOutMilli: number;
    }
  | { readonly ok: false; readonly errors: readonly ThermalIssue[] };

type MechanicalState = {
  readonly stateId: string;
  readonly benchId: string;
  readonly massUnits: number;
  readonly speedUnits: number;
  readonly heightUnits: number;
};

type MechanicalIssueCode = 'duplicate-state-id' | 'energy-over-limit';

type MechanicalIssue = {
  readonly path: string;
  readonly code: MechanicalIssueCode;
};

type MechanicalResult =
  | {
      readonly ok: true;
      readonly stateCount: number;
      readonly totalKineticUnits: number;
      readonly totalPotentialUnits: number;
      readonly totalEnergyUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly MechanicalIssue[] };

type IntegrityIssueCode = DimensionIssueCode | ThermalIssueCode | MechanicalIssueCode;

type IntegrityIssue = {
  readonly path: string;
  readonly code: IntegrityIssueCode;
};

type IntegrityReport = {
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

const DIMENSIONLESS: Dimension = { L: 0, M: 0, T: 0, K: 0 };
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
const QUANTITY_KINDS: readonly QuantityKind[] = [
  'length',
  'mass',
  'time',
  'temperature',
  'velocity',
  'acceleration',
  'force',
  'energy',
  'power',
];
const BALANCE_TOLERANCE_MILLI = 25;
const MECHANICAL_LIMIT_UNITS = 20000;
const HEIGHT_ENERGY_FACTOR = 10;

const QUANTITY_ID_PATTERN = /^QT-\d{3}$/;
const BENCH_ID_PATTERN = /^BN-\d{3}$/;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isQuantityKind(value: unknown): value is QuantityKind {
  return typeof value === 'string' && (QUANTITY_KINDS as readonly string[]).includes(value);
}

function multiplyDimensions(a: Dimension, b: Dimension): Dimension {
  return { L: a.L + b.L, M: a.M + b.M, T: a.T + b.T, K: a.K + b.K };
}

function divideDimensions(a: Dimension, b: Dimension): Dimension {
  return { L: a.L - b.L, M: a.M - b.M, T: a.T - b.T, K: a.K - b.K };
}

function equalDimensions(a: Dimension, b: Dimension): boolean {
  return a.L === b.L && a.M === b.M && a.T === b.T && a.K === b.K;
}

function expectedDimension(kind: QuantityKind): Dimension {
  const dimension = KIND_DIMENSIONS[kind];
  return { ...dimension };
}

function formatDimension(dimension: Dimension): string {
  return `L${dimension.L}M${dimension.M}T${dimension.T}K${dimension.K}`;
}

function parseExponent(
  raw: Record<string, unknown>,
  field: 'exponentL' | 'exponentM' | 'exponentT' | 'exponentK',
  issues: ParseIssue[],
): number | null {
  const value = raw[field];
  if (value === undefined) {
    issues.push({ path: field, code: 'missing-field' });
    return null;
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    issues.push({ path: field, code: 'invalid-type' });
    return null;
  }
  if (!Number.isInteger(value)) {
    issues.push({ path: field, code: 'not-integer' });
    return null;
  }
  if (value < -3 || value > 3) {
    issues.push({ path: field, code: 'out-of-range' });
    return null;
  }
  return value;
}

function parseQuantityRow(raw: unknown): ParseResult {
  if (!isPlainRecord(raw)) {
    return { ok: false, errors: [{ path: '$', code: 'not-object' }] };
  }
  const issues: ParseIssue[] = [];

  let quantityId = '';
  const quantityIdValue = raw.quantityId;
  if (quantityIdValue === undefined) {
    issues.push({ path: 'quantityId', code: 'missing-field' });
  } else if (typeof quantityIdValue !== 'string') {
    issues.push({ path: 'quantityId', code: 'invalid-type' });
  } else {
    const normalized = quantityIdValue.trim().toUpperCase();
    if (!QUANTITY_ID_PATTERN.test(normalized)) {
      issues.push({ path: 'quantityId', code: 'invalid-id' });
    } else {
      quantityId = normalized;
    }
  }

  let benchId = '';
  const benchIdValue = raw.benchId;
  if (benchIdValue === undefined) {
    issues.push({ path: 'benchId', code: 'missing-field' });
  } else if (typeof benchIdValue !== 'string') {
    issues.push({ path: 'benchId', code: 'invalid-type' });
  } else {
    const normalized = benchIdValue.trim().toUpperCase();
    if (!BENCH_ID_PATTERN.test(normalized)) {
      issues.push({ path: 'benchId', code: 'invalid-id' });
    } else {
      benchId = normalized;
    }
  }

  let kind: QuantityKind | null = null;
  const kindValue = raw.kind;
  if (kindValue === undefined) {
    issues.push({ path: 'kind', code: 'missing-field' });
  } else if (typeof kindValue !== 'string') {
    issues.push({ path: 'kind', code: 'invalid-type' });
  } else if (!isQuantityKind(kindValue)) {
    issues.push({ path: 'kind', code: 'invalid-option' });
  } else {
    kind = kindValue;
  }

  const L = parseExponent(raw, 'exponentL', issues);
  const M = parseExponent(raw, 'exponentM', issues);
  const T = parseExponent(raw, 'exponentT', issues);
  const K = parseExponent(raw, 'exponentK', issues);

  let valueMilli: number | null = null;
  const valueMilliValue = raw.valueMilli;
  if (valueMilliValue === undefined) {
    issues.push({ path: 'valueMilli', code: 'missing-field' });
  } else if (typeof valueMilliValue !== 'number' || !Number.isFinite(valueMilliValue)) {
    issues.push({ path: 'valueMilli', code: 'invalid-type' });
  } else if (!Number.isInteger(valueMilliValue)) {
    issues.push({ path: 'valueMilli', code: 'not-integer' });
  } else if (valueMilliValue < 100 || valueMilliValue > 90000) {
    issues.push({ path: 'valueMilli', code: 'out-of-range' });
  } else {
    valueMilli = valueMilliValue;
  }

  const knownKeys = new Set([
    'quantityId',
    'benchId',
    'kind',
    'exponentL',
    'exponentM',
    'exponentT',
    'exponentK',
    'valueMilli',
  ]);
  const extraKeys = Object.keys(raw)
    .filter((key) => !knownKeys.has(key))
    .sort();
  for (const key of extraKeys) {
    issues.push({ path: key, code: 'unknown-key' });
  }

  if (issues.length > 0) return { ok: false, errors: issues };
  if (kind === null || L === null || M === null || T === null || K === null || valueMilli === null) {
    throw new Error('valid quantity fields must be present');
  }
  return {
    ok: true,
    quantity: {
      quantityId,
      benchId,
      kind,
      dimension: { L, M, T, K },
      valueMilli,
    },
  };
}

function validateDimensions(quantities: readonly Quantity[]): DimensionResult {
  const issues: DimensionIssue[] = [];
  const seenIds = new Set<string>();
  quantities.forEach((quantity, index) => {
    if (seenIds.has(quantity.quantityId)) {
      issues.push({
        path: `quantities[${index}].quantityId`,
        code: 'duplicate-quantity-id',
      });
    } else {
      seenIds.add(quantity.quantityId);
    }
    if (!equalDimensions(quantity.dimension, expectedDimension(quantity.kind))) {
      issues.push({
        path: `quantities[${index}].dimension`,
        code: 'dimension-mismatch',
      });
    }
  });
  if (issues.length > 0) return { ok: false, errors: issues };

  let mechanicalCount = 0;
  let thermalCount = 0;
  let totalValueMilli = 0;
  for (const quantity of quantities) {
    if (quantity.dimension.K === 0) mechanicalCount += 1;
    else thermalCount += 1;
    totalValueMilli += quantity.valueMilli;
  }
  return {
    ok: true,
    quantityCount: quantities.length,
    mechanicalCount,
    thermalCount,
    totalValueMilli,
  };
}

function thermalResidualMilli(run: ThermalRun): number {
  return run.heatInMilli + run.workInMilli - run.heatOutMilli - run.workOutMilli;
}

function checkThermalRuns(
  benches: readonly ThermalBench[],
  runs: readonly ThermalRun[],
): ThermalResult {
  const issues: ThermalIssue[] = [];
  const benchIds = new Set(benches.map((bench) => bench.benchId));

  runs.forEach((run, index) => {
    if (!benchIds.has(run.benchId)) {
      issues.push({ path: `runs[${index}].benchId`, code: 'unknown-bench' });
    }
  });
  runs.forEach((run, index) => {
    if (Math.abs(thermalResidualMilli(run)) > BALANCE_TOLERANCE_MILLI) {
      issues.push({ path: `runs[${index}].residualMilli`, code: 'energy-imbalance' });
    }
  });
  benches.forEach((bench, index) => {
    let heatTotal = 0;
    for (const run of runs) {
      if (run.benchId === bench.benchId) heatTotal += run.heatInMilli;
    }
    if (heatTotal > bench.heatLimitMilli) {
      issues.push({
        path: `benches[${index}].heatLimitMilli`,
        code: 'heat-limit-exceeded',
      });
    }
  });
  if (issues.length > 0) return { ok: false, errors: issues };

  let totalHeatInMilli = 0;
  let totalWorkOutMilli = 0;
  for (const run of runs) {
    totalHeatInMilli += run.heatInMilli;
    totalWorkOutMilli += run.workOutMilli;
  }
  return {
    ok: true,
    benchCount: benches.length,
    runCount: runs.length,
    totalHeatInMilli,
    totalWorkOutMilli,
  };
}

function kineticScore(state: MechanicalState): number {
  return state.massUnits * state.speedUnits * state.speedUnits;
}

function potentialScore(state: MechanicalState): number {
  return state.massUnits * state.heightUnits * HEIGHT_ENERGY_FACTOR;
}

function totalEnergyScore(state: MechanicalState): number {
  return kineticScore(state) + potentialScore(state);
}

function checkMechanics(states: readonly MechanicalState[]): MechanicalResult {
  const issues: MechanicalIssue[] = [];
  const seenIds = new Set<string>();
  states.forEach((state, index) => {
    if (seenIds.has(state.stateId)) {
      issues.push({ path: `states[${index}].stateId`, code: 'duplicate-state-id' });
    } else {
      seenIds.add(state.stateId);
    }
    if (totalEnergyScore(state) > MECHANICAL_LIMIT_UNITS) {
      issues.push({ path: `states[${index}].energyUnits`, code: 'energy-over-limit' });
    }
  });
  if (issues.length > 0) return { ok: false, errors: issues };

  let totalKineticUnits = 0;
  let totalPotentialUnits = 0;
  for (const state of states) {
    totalKineticUnits += kineticScore(state);
    totalPotentialUnits += potentialScore(state);
  }
  return {
    ok: true,
    stateCount: states.length,
    totalKineticUnits,
    totalPotentialUnits,
    totalEnergyUnits: totalKineticUnits + totalPotentialUnits,
  };
}

function auditRegistry(
  quantities: readonly Quantity[],
  benches: readonly ThermalBench[],
  runs: readonly ThermalRun[],
  states: readonly MechanicalState[],
): IntegrityReport {
  const issues: IntegrityIssue[] = [];
  const dimensions = validateDimensions(quantities);
  if (!dimensions.ok) issues.push(...dimensions.errors);
  const thermal = checkThermalRuns(benches, runs);
  if (!thermal.ok) issues.push(...thermal.errors);
  const mechanics = checkMechanics(states);
  if (!mechanics.ok) issues.push(...mechanics.errors);

  let totalValueMilli = 0;
  for (const quantity of quantities) totalValueMilli += quantity.valueMilli;
  let totalHeatInMilli = 0;
  let totalWorkOutMilli = 0;
  for (const run of runs) {
    totalHeatInMilli += run.heatInMilli;
    totalWorkOutMilli += run.workOutMilli;
  }
  let totalEnergyUnits = 0;
  for (const state of states) totalEnergyUnits += totalEnergyScore(state);

  return {
    ok: issues.length === 0,
    quantityCount: quantities.length,
    benchCount: benches.length,
    runCount: runs.length,
    stateCount: states.length,
    totalValueMilli,
    totalHeatInMilli,
    totalWorkOutMilli,
    totalEnergyUnits,
    issueCount: issues.length,
    issues,
  };
}

const RAW_VALID_QUANTITY: unknown = {
  quantityId: '  qt-307 ',
  benchId: ' bn-102 ',
  kind: 'energy',
  exponentL: 2,
  exponentM: 1,
  exponentT: -2,
  exponentK: 0,
  valueMilli: 4200,
};

const RAW_INVALID_QUANTITY: unknown = {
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

const SAMPLE_QUANTITIES: readonly Quantity[] = [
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

const INVALID_DIMENSION_QUANTITIES: readonly Quantity[] = [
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

const SAMPLE_THERMAL_BENCHES: readonly ThermalBench[] = [
  { benchId: 'BN-101', heatLimitMilli: 6000 },
  { benchId: 'BN-102', heatLimitMilli: 5000 },
  { benchId: 'BN-103', heatLimitMilli: 4000 },
  { benchId: 'BN-104', heatLimitMilli: 3000 },
];

const SAMPLE_THERMAL_RUNS: readonly ThermalRun[] = [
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

const INVALID_THERMAL_BENCHES: readonly ThermalBench[] = [
  { benchId: 'BN-201', heatLimitMilli: 2000 },
  { benchId: 'BN-202', heatLimitMilli: 2500 },
  { benchId: 'BN-203', heatLimitMilli: 2500 },
];

const INVALID_THERMAL_RUNS: readonly ThermalRun[] = [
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

const SAMPLE_MECHANICAL_STATES: readonly MechanicalState[] = [
  { stateId: 'MS-101', benchId: 'BN-101', massUnits: 2, speedUnits: 10, heightUnits: 5 },
  { stateId: 'MS-102', benchId: 'BN-101', massUnits: 3, speedUnits: 20, heightUnits: 10 },
  { stateId: 'MS-103', benchId: 'BN-102', massUnits: 4, speedUnits: 15, heightUnits: 20 },
  { stateId: 'MS-104', benchId: 'BN-103', massUnits: 5, speedUnits: 10, heightUnits: 25 },
  { stateId: 'MS-105', benchId: 'BN-103', massUnits: 2, speedUnits: 30, heightUnits: 5 },
];

const INVALID_MECHANICAL_STATES: readonly MechanicalState[] = [
  { stateId: 'MS-201', benchId: 'BN-101', massUnits: 2, speedUnits: 10, heightUnits: 5 },
  { stateId: 'MS-201', benchId: 'BN-101', massUnits: 3, speedUnits: 20, heightUnits: 10 },
  { stateId: 'MS-202', benchId: 'BN-101', massUnits: 6, speedUnits: 50, heightUnits: 50 },
  { stateId: 'MS-203', benchId: 'BN-101', massUnits: 8, speedUnits: 50, heightUnits: 50 },
  { stateId: 'MS-204', benchId: 'BN-102', massUnits: 9, speedUnits: 50, heightUnits: 50 },
  { stateId: 'MS-205', benchId: 'BN-102', massUnits: 10, speedUnits: 50, heightUnits: 50 },
];

const INVALID_REGISTRY_QUANTITIES: readonly Quantity[] = [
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

const INVALID_REGISTRY_BENCHES: readonly ThermalBench[] = [
  { benchId: 'BN-301', heatLimitMilli: 3000 },
  { benchId: 'BN-302', heatLimitMilli: 2500 },
];

const INVALID_REGISTRY_RUNS: readonly ThermalRun[] = [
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

const INVALID_REGISTRY_STATES: readonly MechanicalState[] = [
  { stateId: 'MS-301', benchId: 'BN-301', massUnits: 2, speedUnits: 10, heightUnits: 5 },
  { stateId: 'MS-301', benchId: 'BN-301', massUnits: 1, speedUnits: 1, heightUnits: 1 },
  { stateId: 'MS-302', benchId: 'BN-101', massUnits: 8, speedUnits: 50, heightUnits: 50 },
];

describe('D06 reference solution', () => {
  it('derives the sample dimensions, dimension algebra and valid raw row', () => {
    expect(SAMPLE_QUANTITIES).toHaveLength(6);
    expect(new Set(SAMPLE_QUANTITIES.map((row) => row.quantityId)).size).toBe(6);
    expect(new Set(SAMPLE_QUANTITIES.map((row) => row.benchId))).toEqual(
      new Set(['BN-101', 'BN-102', 'BN-103']),
    );
    for (const row of SAMPLE_QUANTITIES) {
      expect(QUANTITY_ID_PATTERN.test(row.quantityId)).toBe(true);
      expect(BENCH_ID_PATTERN.test(row.benchId)).toBe(true);
      expect(Number.isInteger(row.valueMilli)).toBe(true);
      expect(row.valueMilli).toBeGreaterThanOrEqual(100);
      expect(row.valueMilli).toBeLessThanOrEqual(90000);
      for (const exponent of [row.dimension.L, row.dimension.M, row.dimension.T, row.dimension.K]) {
        expect(Number.isInteger(exponent)).toBe(true);
        expect(Math.abs(exponent)).toBeLessThanOrEqual(3);
      }
      expect(equalDimensions(row.dimension, expectedDimension(row.kind))).toBe(true);
    }
    expect(formatDimension(DIMENSIONLESS)).toBe('L0M0T0K0');
    expect(formatDimension(expectedDimension('force'))).toBe('L1M1T-2K0');
    expect(formatDimension(expectedDimension('power'))).toBe('L2M1T-3K0');

    const velocity = expectedDimension('velocity');
    const time = expectedDimension('time');
    const acceleration = divideDimensions(velocity, time);
    expect(equalDimensions(acceleration, expectedDimension('acceleration'))).toBe(true);
    expect(formatDimension(acceleration)).toBe('L1M0T-2K0');
    expect(equalDimensions(multiplyDimensions(acceleration, expectedDimension('mass')), expectedDimension('force'))).toBe(true);
    const energy = multiplyDimensions(expectedDimension('force'), expectedDimension('length'));
    expect(equalDimensions(energy, expectedDimension('energy'))).toBe(true);
    expect(equalDimensions(divideDimensions(energy, time), expectedDimension('power'))).toBe(true);
    expect(formatDimension(multiplyDimensions(DIMENSIONLESS, expectedDimension('temperature')))).toBe(
      'L0M0T0K1',
    );
    expect(equalDimensions(DIMENSIONLESS, expectedDimension('length'))).toBe(false);

    const rawBefore = JSON.stringify(RAW_VALID_QUANTITY);
    const valid = parseQuantityRow(RAW_VALID_QUANTITY);
    if (!valid.ok) throw new Error('the valid quantity sample must parse');
    expect(valid.quantity).toEqual({
      quantityId: 'QT-307',
      benchId: 'BN-102',
      kind: 'energy',
      dimension: { L: 2, M: 1, T: -2, K: 0 },
      valueMilli: 4200,
    });
    expect(JSON.stringify(RAW_VALID_QUANTITY)).toBe(rawBefore);
  });

  it('parses valid quantity rows and rejects the invalid sample in exact order', () => {
    expect(parseQuantityRow(null)).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseQuantityRow([])).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseQuantityRow(new Date('2026-12-19T00:00:00.000Z'))).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    class Row {
      quantityId = 'QT-100';
    }
    expect(parseQuantityRow(new Row())).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    for (const nonPlain of [new Map(), new Set(), () => undefined]) {
      expect(parseQuantityRow(nonPlain)).toEqual({
        ok: false,
        errors: [{ path: '$', code: 'not-object' }],
      });
    }
    const nullPrototype = Object.assign(Object.create(null) as Record<string, unknown>, RAW_VALID_QUANTITY as Record<string, unknown>);
    expect(parseQuantityRow(nullPrototype)).toEqual(parseQuantityRow(RAW_VALID_QUANTITY));

    const invalid = parseQuantityRow(RAW_INVALID_QUANTITY);
    if (invalid.ok) throw new Error('the invalid quantity sample must fail');
    expect(invalid.errors).toEqual([
      { path: 'quantityId', code: 'invalid-id' },
      { path: 'benchId', code: 'invalid-id' },
      { path: 'kind', code: 'invalid-option' },
      { path: 'exponentK', code: 'out-of-range' },
      { path: 'valueMilli', code: 'not-integer' },
      { path: 'alpha', code: 'unknown-key' },
      { path: 'zeta', code: 'unknown-key' },
    ]);

    const empty = parseQuantityRow({});
    expect(empty).toEqual({
      ok: false,
      errors: [
        { path: 'quantityId', code: 'missing-field' },
        { path: 'benchId', code: 'missing-field' },
        { path: 'kind', code: 'missing-field' },
        { path: 'exponentL', code: 'missing-field' },
        { path: 'exponentM', code: 'missing-field' },
        { path: 'exponentT', code: 'missing-field' },
        { path: 'exponentK', code: 'missing-field' },
        { path: 'valueMilli', code: 'missing-field' },
      ],
    });
    const explicitUndefined = parseQuantityRow({ ...(RAW_VALID_QUANTITY as Record<string, unknown>), quantityId: undefined });
    expect(explicitUndefined).toEqual({
      ok: false,
      errors: [{ path: 'quantityId', code: 'missing-field' }],
    });

    const wrongTypes = parseQuantityRow({
      quantityId: 1,
      benchId: true,
      kind: [],
      exponentL: '1',
      exponentM: Infinity,
      exponentT: NaN,
      exponentK: {},
      valueMilli: '4200',
    });
    expect(wrongTypes).toEqual({
      ok: false,
      errors: [
        { path: 'quantityId', code: 'invalid-type' },
        { path: 'benchId', code: 'invalid-type' },
        { path: 'kind', code: 'invalid-type' },
        { path: 'exponentL', code: 'invalid-type' },
        { path: 'exponentM', code: 'invalid-type' },
        { path: 'exponentT', code: 'invalid-type' },
        { path: 'exponentK', code: 'invalid-type' },
        { path: 'valueMilli', code: 'invalid-type' },
      ],
    });

    const nonIntegers = parseQuantityRow({
      quantityId: 'qt-100',
      benchId: 'bn-100',
      kind: 'length',
      exponentL: 1.5,
      exponentM: 0,
      exponentT: 0,
      exponentK: 0,
      valueMilli: 100.5,
    });
    expect(nonIntegers).toEqual({
      ok: false,
      errors: [
        { path: 'exponentL', code: 'not-integer' },
        { path: 'valueMilli', code: 'not-integer' },
      ],
    });

    const outOfRange = parseQuantityRow({
      quantityId: 'qt-100',
      benchId: 'bn-100',
      kind: 'length',
      exponentL: 4,
      exponentM: -4,
      exponentT: 0,
      exponentK: 0,
      valueMilli: 99,
    });
    expect(outOfRange).toEqual({
      ok: false,
      errors: [
        { path: 'exponentL', code: 'out-of-range' },
        { path: 'exponentM', code: 'out-of-range' },
        { path: 'valueMilli', code: 'out-of-range' },
      ],
    });
    const tooHigh = parseQuantityRow({
      quantityId: 'qt-100',
      benchId: 'bn-100',
      kind: 'length',
      exponentL: 1,
      exponentM: 0,
      exponentT: 0,
      exponentK: 0,
      valueMilli: 90001,
    });
    expect(tooHigh).toEqual({
      ok: false,
      errors: [{ path: 'valueMilli', code: 'out-of-range' }],
    });

    const lowerBoundary = parseQuantityRow({
      quantityId: '  qt-100  ',
      benchId: '\tbn-100\n',
      kind: 'temperature',
      exponentL: -3,
      exponentM: -3,
      exponentT: -3,
      exponentK: -3,
      valueMilli: 100,
    });
    expect(lowerBoundary).toEqual({
      ok: true,
      quantity: {
        quantityId: 'QT-100',
        benchId: 'BN-100',
        kind: 'temperature',
        dimension: { L: -3, M: -3, T: -3, K: -3 },
        valueMilli: 100,
      },
    });
    const upperBoundary = parseQuantityRow({
      quantityId: 'qt-999',
      benchId: 'bn-999',
      kind: 'power',
      exponentL: 3,
      exponentM: 3,
      exponentT: 3,
      exponentK: 3,
      valueMilli: 90000,
      '10': 1,
      '2': 1,
      extra: 1,
    });
    expect(upperBoundary).toEqual({
      ok: false,
      errors: [
        { path: '10', code: 'unknown-key' },
        { path: '2', code: 'unknown-key' },
        { path: 'extra', code: 'unknown-key' },
      ],
    });
    const upperValid = parseQuantityRow({
      quantityId: 'qt-999',
      benchId: 'bn-999',
      kind: 'power',
      exponentL: 3,
      exponentM: 3,
      exponentT: 3,
      exponentK: 3,
      valueMilli: 90000,
    });
    expect(upperValid).toEqual({
      ok: true,
      quantity: {
        quantityId: 'QT-999',
        benchId: 'BN-999',
        kind: 'power',
        dimension: { L: 3, M: 3, T: 3, K: 3 },
        valueMilli: 90000,
      },
    });

    for (const id of ['QT-10', 'QT-1000', 'QT100']) {
      const badId = parseQuantityRow({ ...(RAW_VALID_QUANTITY as Record<string, unknown>), quantityId: id });
      expect(badId).toEqual({ ok: false, errors: [{ path: 'quantityId', code: 'invalid-id' }] });
    }
    for (const id of ['BN-10', 'BN-1000', 'BN100']) {
      const badId = parseQuantityRow({ ...(RAW_VALID_QUANTITY as Record<string, unknown>), benchId: id });
      expect(badId).toEqual({ ok: false, errors: [{ path: 'benchId', code: 'invalid-id' }] });
    }
    for (const kind of ['Energy', 'momentum', '']) {
      const badKind = parseQuantityRow({ ...(RAW_VALID_QUANTITY as Record<string, unknown>), kind });
      expect(badKind).toEqual({ ok: false, errors: [{ path: 'kind', code: 'invalid-option' }] });
    }
    for (const kind of QUANTITY_KINDS) {
      const parsed = parseQuantityRow({
        quantityId: 'qt-500',
        benchId: 'bn-500',
        kind,
        exponentL: 0,
        exponentM: 0,
        exponentT: 0,
        exponentK: 0,
        valueMilli: 1000,
      });
      if (!parsed.ok) throw new Error(`valid kind ${kind} must parse`);
      expect(parsed.quantity.kind).toBe(kind);
    }
  });

  it('validates duplicate quantity ids and kind dimensions in stored order', () => {
    const sample = validateDimensions(SAMPLE_QUANTITIES);
    expect(sample).toEqual({
      ok: true,
      quantityCount: 6,
      mechanicalCount: 5,
      thermalCount: 1,
      totalValueMilli: 24700,
    });

    const invalid = validateDimensions(INVALID_DIMENSION_QUANTITIES);
    if (invalid.ok) throw new Error('the invalid dimension fixture must fail');
    expect(invalid.errors).toEqual([
      { path: 'quantities[1].quantityId', code: 'duplicate-quantity-id' },
      { path: 'quantities[2].dimension', code: 'dimension-mismatch' },
      { path: 'quantities[3].dimension', code: 'dimension-mismatch' },
      { path: 'quantities[4].dimension', code: 'dimension-mismatch' },
      { path: 'quantities[5].dimension', code: 'dimension-mismatch' },
    ]);
    expect('quantityCount' in invalid).toBe(false);

    const both = validateDimensions([
      SAMPLE_QUANTITIES[0]!,
      { ...SAMPLE_QUANTITIES[0]!, dimension: { L: 1, M: 1, T: 0, K: 0 } },
    ]);
    expect(both).toEqual({
      ok: false,
      errors: [
        { path: 'quantities[1].quantityId', code: 'duplicate-quantity-id' },
        { path: 'quantities[1].dimension', code: 'dimension-mismatch' },
      ],
    });

    const dimensionless = validateDimensions([
      {
        quantityId: 'QT-401',
        benchId: 'BN-401',
        kind: 'length',
        dimension: { L: 0, M: 0, T: 0, K: 0 },
        valueMilli: 100,
      },
    ]);
    expect(dimensionless).toEqual({
      ok: false,
      errors: [{ path: 'quantities[0].dimension', code: 'dimension-mismatch' }],
    });

    const empty = validateDimensions([]);
    expect(empty).toEqual({
      ok: true,
      quantityCount: 0,
      mechanicalCount: 0,
      thermalCount: 0,
      totalValueMilli: 0,
    });

    const frozen = Object.freeze(
      SAMPLE_QUANTITIES.map((row) =>
        Object.freeze({
          ...row,
          dimension: Object.freeze({ ...row.dimension }),
        }),
      ),
    ) as readonly Quantity[];
    const before = JSON.stringify(frozen);
    expect(validateDimensions(frozen)).toEqual(sample);
    expect(JSON.stringify(frozen)).toBe(before);
  });

  it('checks thermal balance, unknown benches and bench heat limits', () => {
    const sample = checkThermalRuns(SAMPLE_THERMAL_BENCHES, SAMPLE_THERMAL_RUNS);
    expect(sample).toEqual({
      ok: true,
      benchCount: 4,
      runCount: 5,
      totalHeatInMilli: 12400,
      totalWorkOutMilli: 3465,
    });

    const invalid = checkThermalRuns(INVALID_THERMAL_BENCHES, INVALID_THERMAL_RUNS);
    if (invalid.ok) throw new Error('the invalid thermal fixture must fail');
    expect(invalid.errors).toEqual([
      { path: 'runs[1].benchId', code: 'unknown-bench' },
      { path: 'runs[5].benchId', code: 'unknown-bench' },
      { path: 'runs[2].residualMilli', code: 'energy-imbalance' },
      { path: 'benches[1].heatLimitMilli', code: 'heat-limit-exceeded' },
      { path: 'benches[2].heatLimitMilli', code: 'heat-limit-exceeded' },
    ]);
    expect('runCount' in invalid).toBe(false);

    const bench = { benchId: 'BN-501', heatLimitMilli: 1000 };
    const boundaryRun = (residual: number): ThermalRun => ({
      runId: 'TR-501',
      benchId: 'BN-501',
      heatInMilli: 1000,
      workInMilli: 0,
      heatOutMilli: 1000 - residual,
      workOutMilli: 0,
    });
    expect(checkThermalRuns([bench], [boundaryRun(25)])).toEqual({
      ok: true,
      benchCount: 1,
      runCount: 1,
      totalHeatInMilli: 1000,
      totalWorkOutMilli: 0,
    });
    expect(checkThermalRuns([bench], [boundaryRun(-25)])).toEqual({
      ok: true,
      benchCount: 1,
      runCount: 1,
      totalHeatInMilli: 1000,
      totalWorkOutMilli: 0,
    });
    expect(checkThermalRuns([bench], [boundaryRun(26)])).toEqual({
      ok: false,
      errors: [{ path: 'runs[0].residualMilli', code: 'energy-imbalance' }],
    });
    expect(checkThermalRuns([bench], [boundaryRun(-26)])).toEqual({
      ok: false,
      errors: [{ path: 'runs[0].residualMilli', code: 'energy-imbalance' }],
    });
    expect(
      checkThermalRuns(
        [{ benchId: 'BN-502', heatLimitMilli: 1000 }],
        [{ ...boundaryRun(0), benchId: 'BN-502' }],
      ),
    ).toMatchObject({ ok: true });
    expect(
      checkThermalRuns(
        [{ benchId: 'BN-502', heatLimitMilli: 999 }],
        [{ ...boundaryRun(0), benchId: 'BN-502' }],
      ),
    ).toEqual({
      ok: false,
      errors: [{ path: 'benches[0].heatLimitMilli', code: 'heat-limit-exceeded' }],
    });
    expect(
      checkThermalRuns([bench], [{ ...boundaryRun(0), benchId: 'BN-999' }]),
    ).toEqual({
      ok: false,
      errors: [{ path: 'runs[0].benchId', code: 'unknown-bench' }],
    });
    expect(
      checkThermalRuns(
        [{ benchId: 'BN-503', heatLimitMilli: 1000 }],
        [{ ...boundaryRun(0), benchId: 'BN-503', workInMilli: 100, workOutMilli: 100 }],
      ),
    ).toMatchObject({ ok: true });

    expect(checkThermalRuns([], [])).toEqual({
      ok: true,
      benchCount: 0,
      runCount: 0,
      totalHeatInMilli: 0,
      totalWorkOutMilli: 0,
    });
    const frozenBenches = Object.freeze(SAMPLE_THERMAL_BENCHES.map((item) => Object.freeze({ ...item })));
    const frozenRuns = Object.freeze(SAMPLE_THERMAL_RUNS.map((item) => Object.freeze({ ...item })));
    const beforeBenches = JSON.stringify(frozenBenches);
    const beforeRuns = JSON.stringify(frozenRuns);
    expect(checkThermalRuns(frozenBenches, frozenRuns)).toEqual(sample);
    expect(JSON.stringify(frozenBenches)).toBe(beforeBenches);
    expect(JSON.stringify(frozenRuns)).toBe(beforeRuns);
  });

  it('checks mechanical state duplicates, energy limits and totals', () => {
    const sample = checkMechanics(SAMPLE_MECHANICAL_STATES);
    expect(sample).toEqual({
      ok: true,
      stateCount: 5,
      totalKineticUnits: 4600,
      totalPotentialUnits: 2550,
      totalEnergyUnits: 7150,
    });
    expect(
      SAMPLE_MECHANICAL_STATES.map((state) => kineticScore(state)),
    ).toEqual([200, 1200, 900, 500, 1800]);
    expect(
      SAMPLE_MECHANICAL_STATES.map((state) => potentialScore(state)),
    ).toEqual([100, 300, 800, 1250, 100]);
    expect(
      SAMPLE_MECHANICAL_STATES.map((state) => totalEnergyScore(state)),
    ).toEqual([300, 1500, 1700, 1750, 1900]);

    const invalid = checkMechanics(INVALID_MECHANICAL_STATES);
    if (invalid.ok) throw new Error('the invalid mechanical fixture must fail');
    expect(invalid.errors).toEqual([
      { path: 'states[1].stateId', code: 'duplicate-state-id' },
      { path: 'states[3].energyUnits', code: 'energy-over-limit' },
      { path: 'states[4].energyUnits', code: 'energy-over-limit' },
      { path: 'states[5].energyUnits', code: 'energy-over-limit' },
    ]);
    expect('stateCount' in invalid).toBe(false);

    const exactLimit: MechanicalState = {
      stateId: 'MS-401',
      benchId: 'BN-401',
      massUnits: 8,
      speedUnits: 50,
      heightUnits: 0,
    };
    expect(totalEnergyScore(exactLimit)).toBe(20000);
    expect(checkMechanics([exactLimit])).toEqual({
      ok: true,
      stateCount: 1,
      totalKineticUnits: 20000,
      totalPotentialUnits: 0,
      totalEnergyUnits: 20000,
    });
    const overLimit = { ...exactLimit, stateId: 'MS-402', heightUnits: 1 };
    expect(checkMechanics([overLimit])).toEqual({
      ok: false,
      errors: [{ path: 'states[0].energyUnits', code: 'energy-over-limit' }],
    });
    const duplicateAndOver = checkMechanics([exactLimit, overLimit, { ...overLimit }]);
    expect(duplicateAndOver).toEqual({
      ok: false,
      errors: [
        { path: 'states[1].energyUnits', code: 'energy-over-limit' },
        { path: 'states[2].stateId', code: 'duplicate-state-id' },
        { path: 'states[2].energyUnits', code: 'energy-over-limit' },
      ],
    });

    expect(checkMechanics([])).toEqual({
      ok: true,
      stateCount: 0,
      totalKineticUnits: 0,
      totalPotentialUnits: 0,
      totalEnergyUnits: 0,
    });
    const frozen = Object.freeze(SAMPLE_MECHANICAL_STATES.map((item) => Object.freeze({ ...item })));
    const before = JSON.stringify(frozen);
    expect(checkMechanics(frozen)).toEqual(sample);
    expect(JSON.stringify(frozen)).toBe(before);
  });

  it('audits the registry, collects every issue and always reports totals', () => {
    const sample = auditRegistry(
      SAMPLE_QUANTITIES,
      SAMPLE_THERMAL_BENCHES,
      SAMPLE_THERMAL_RUNS,
      SAMPLE_MECHANICAL_STATES,
    );
    expect(sample).toEqual({
      ok: true,
      quantityCount: 6,
      benchCount: 4,
      runCount: 5,
      stateCount: 5,
      totalValueMilli: 24700,
      totalHeatInMilli: 12400,
      totalWorkOutMilli: 3465,
      totalEnergyUnits: 7150,
      issueCount: 0,
      issues: [],
    });

    const invalid = auditRegistry(
      INVALID_REGISTRY_QUANTITIES,
      INVALID_REGISTRY_BENCHES,
      INVALID_REGISTRY_RUNS,
      INVALID_REGISTRY_STATES,
    );
    expect(invalid).toEqual({
      ok: false,
      quantityCount: 3,
      benchCount: 2,
      runCount: 3,
      stateCount: 3,
      totalValueMilli: 6000,
      totalHeatInMilli: 3700,
      totalWorkOutMilli: 100,
      totalEnergyUnits: 24311,
      issueCount: 6,
      issues: [
        { path: 'quantities[1].quantityId', code: 'duplicate-quantity-id' },
        { path: 'quantities[2].dimension', code: 'dimension-mismatch' },
        { path: 'runs[1].benchId', code: 'unknown-bench' },
        { path: 'runs[2].residualMilli', code: 'energy-imbalance' },
        { path: 'states[1].stateId', code: 'duplicate-state-id' },
        { path: 'states[2].energyUnits', code: 'energy-over-limit' },
      ],
    });

    const onlyThermal = auditRegistry(
      SAMPLE_QUANTITIES,
      INVALID_REGISTRY_BENCHES,
      INVALID_REGISTRY_RUNS,
      SAMPLE_MECHANICAL_STATES,
    );
    expect(onlyThermal.ok).toBe(false);
    expect(onlyThermal.issueCount).toBe(2);
    expect(onlyThermal.issues).toEqual([
      { path: 'runs[1].benchId', code: 'unknown-bench' },
      { path: 'runs[2].residualMilli', code: 'energy-imbalance' },
    ]);
    expect(onlyThermal.totalValueMilli).toBe(24700);
    expect(onlyThermal.totalEnergyUnits).toBe(7150);

    const onlyDimensions = auditRegistry(
      INVALID_REGISTRY_QUANTITIES,
      SAMPLE_THERMAL_BENCHES,
      SAMPLE_THERMAL_RUNS,
      SAMPLE_MECHANICAL_STATES,
    );
    expect(onlyDimensions.issueCount).toBe(2);
    expect(onlyDimensions.totalValueMilli).toBe(6000);

    const onlyMechanics = auditRegistry(
      SAMPLE_QUANTITIES,
      SAMPLE_THERMAL_BENCHES,
      SAMPLE_THERMAL_RUNS,
      INVALID_REGISTRY_STATES,
    );
    expect(onlyMechanics.issueCount).toBe(2);
    expect(onlyMechanics.totalEnergyUnits).toBe(24311);

    const empty = auditRegistry([], [], [], []);
    expect(empty).toEqual({
      ok: true,
      quantityCount: 0,
      benchCount: 0,
      runCount: 0,
      stateCount: 0,
      totalValueMilli: 0,
      totalHeatInMilli: 0,
      totalWorkOutMilli: 0,
      totalEnergyUnits: 0,
      issueCount: 0,
      issues: [],
    });

    const frozenQuantities = Object.freeze(
      SAMPLE_QUANTITIES.map((row) =>
        Object.freeze({ ...row, dimension: Object.freeze({ ...row.dimension }) }),
      ),
    ) as readonly Quantity[];
    const frozenBenches = Object.freeze(SAMPLE_THERMAL_BENCHES.map((item) => Object.freeze({ ...item })));
    const frozenRuns = Object.freeze(SAMPLE_THERMAL_RUNS.map((item) => Object.freeze({ ...item })));
    const frozenStates = Object.freeze(SAMPLE_MECHANICAL_STATES.map((item) => Object.freeze({ ...item })));
    const before = JSON.stringify([frozenQuantities, frozenBenches, frozenRuns, frozenStates]);
    expect(auditRegistry(frozenQuantities, frozenBenches, frozenRuns, frozenStates)).toEqual(sample);
    expect(JSON.stringify([frozenQuantities, frozenBenches, frozenRuns, frozenStates])).toBe(before);
  });

  it('is deterministic on repeated calls and derives the ten pinned answers', () => {
    const valid = parseQuantityRow(RAW_VALID_QUANTITY);
    if (!valid.ok) throw new Error('the valid quantity sample must parse');
    const invalidQuantity = parseQuantityRow(RAW_INVALID_QUANTITY);
    if (invalidQuantity.ok) throw new Error('the invalid quantity sample must fail');
    const dimensions = validateDimensions(SAMPLE_QUANTITIES);
    if (!dimensions.ok) throw new Error('the sample dimensions must be valid');
    const invalidDimensions = validateDimensions(INVALID_DIMENSION_QUANTITIES);
    if (invalidDimensions.ok) throw new Error('the invalid dimensions must fail');
    const thermal = checkThermalRuns(SAMPLE_THERMAL_BENCHES, SAMPLE_THERMAL_RUNS);
    if (!thermal.ok) throw new Error('the sample thermal runs must be valid');
    const invalidThermal = checkThermalRuns(INVALID_THERMAL_BENCHES, INVALID_THERMAL_RUNS);
    if (invalidThermal.ok) throw new Error('the invalid thermal runs must fail');
    const mechanics = checkMechanics(SAMPLE_MECHANICAL_STATES);
    if (!mechanics.ok) throw new Error('the sample mechanical states must be valid');
    const invalidMechanics = checkMechanics(INVALID_MECHANICAL_STATES);
    if (invalidMechanics.ok) throw new Error('the invalid mechanical states must fail');
    const sampleAudit = auditRegistry(
      SAMPLE_QUANTITIES,
      SAMPLE_THERMAL_BENCHES,
      SAMPLE_THERMAL_RUNS,
      SAMPLE_MECHANICAL_STATES,
    );
    const invalidAudit = auditRegistry(
      INVALID_REGISTRY_QUANTITIES,
      INVALID_REGISTRY_BENCHES,
      INVALID_REGISTRY_RUNS,
      INVALID_REGISTRY_STATES,
    );

    const answers = {
      'd06-sample-quantity-count': String(SAMPLE_QUANTITIES.length),
      'd06-invalid-quantity-issue-count': String(invalidQuantity.errors.length),
      'd06-sample-total-value-milli': String(dimensions.totalValueMilli),
      'd06-invalid-dimension-issue-count': String(invalidDimensions.errors.length),
      'd06-sample-bench-count': String(thermal.benchCount),
      'd06-invalid-thermal-issue-count': String(invalidThermal.errors.length),
      'd06-sample-mechanical-state-count': String(mechanics.stateCount),
      'd06-invalid-mechanical-issue-count': String(invalidMechanics.errors.length),
      'd06-sample-total-energy-units': String(sampleAudit.totalEnergyUnits),
      'd06-audit-issue-count': String(invalidAudit.issueCount),
    };
    expect(valid.quantity.quantityId).toBe('QT-307');
    expect(dimensions.mechanicalCount).toBe(5);
    expect(thermal.totalHeatInMilli).toBe(12400);
    expect(mechanics.totalKineticUnits).toBe(4600);
    expect(sampleAudit.totalValueMilli).toBe(24700);
    expect(answers).toEqual({
      'd06-sample-quantity-count': '6',
      'd06-invalid-quantity-issue-count': '7',
      'd06-sample-total-value-milli': '24700',
      'd06-invalid-dimension-issue-count': '5',
      'd06-sample-bench-count': '4',
      'd06-invalid-thermal-issue-count': '5',
      'd06-sample-mechanical-state-count': '5',
      'd06-invalid-mechanical-issue-count': '4',
      'd06-sample-total-energy-units': '7150',
      'd06-audit-issue-count': '6',
    });

    expect(parseQuantityRow(RAW_VALID_QUANTITY)).toEqual(valid);
    expect(parseQuantityRow(RAW_INVALID_QUANTITY)).toEqual(invalidQuantity);
    expect(validateDimensions(SAMPLE_QUANTITIES)).toEqual(dimensions);
    expect(validateDimensions(INVALID_DIMENSION_QUANTITIES)).toEqual(invalidDimensions);
    expect(checkThermalRuns(SAMPLE_THERMAL_BENCHES, SAMPLE_THERMAL_RUNS)).toEqual(thermal);
    expect(checkThermalRuns(INVALID_THERMAL_BENCHES, INVALID_THERMAL_RUNS)).toEqual(
      invalidThermal,
    );
    expect(checkMechanics(SAMPLE_MECHANICAL_STATES)).toEqual(mechanics);
    expect(checkMechanics(INVALID_MECHANICAL_STATES)).toEqual(invalidMechanics);
    expect(
      auditRegistry(
        SAMPLE_QUANTITIES,
        SAMPLE_THERMAL_BENCHES,
        SAMPLE_THERMAL_RUNS,
        SAMPLE_MECHANICAL_STATES,
      ),
    ).toEqual(sampleAudit);
    expect(
      auditRegistry(
        INVALID_REGISTRY_QUANTITIES,
        INVALID_REGISTRY_BENCHES,
        INVALID_REGISTRY_RUNS,
        INVALID_REGISTRY_STATES,
      ),
    ).toEqual(invalidAudit);
  });
});
