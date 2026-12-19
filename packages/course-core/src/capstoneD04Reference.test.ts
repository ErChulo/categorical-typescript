import { describe, expect, it } from 'vitest';

/**
 * D04 reference solution and independent answer verification.
 *
 * These are synthetic course data and rules for D04 (2026-12-19). They are not real
 * simulation, sampling, statistical, regression, forecasting, scientific, financial or
 * investment data, rules or advice, and the units are fictional simulation units. The test
 * file keeps the reference implementation local so the course core does not export capstone
 * answer code.
 */

type Channel = 'baseline' | 'stress';

type SimulationRequest = {
  readonly runId: string;
  readonly channel: Channel;
  readonly seed: number;
  readonly drawCount: number;
  readonly offsetUnits: number;
  readonly weights: readonly number[];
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
  | { readonly ok: true; readonly request: SimulationRequest }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };

type SampleSummary = {
  readonly drawCount: number;
  readonly totalUnits: number;
  readonly minUnits: number;
  readonly maxUnits: number;
  readonly meanMilliUnits: number;
  readonly rangeUnits: number;
};

type Observation = {
  readonly pairId: string;
  readonly xUnits: number;
  readonly yUnits: number;
};

type BatchCode = 'too-few-observations' | 'duplicate-pair' | 'zero-x-variance';

type BatchIssue = {
  readonly path: string;
  readonly code: BatchCode;
};

type BatchResult =
  | {
      readonly ok: true;
      readonly observationCount: number;
      readonly xSumUnits: number;
      readonly ySumUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };

type RegressionFit = {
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

type RegressionResult =
  | { readonly ok: true; readonly fit: RegressionFit }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };

type StudySummary = {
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

type StudySummaryResult =
  | { readonly ok: true; readonly summary: StudySummary }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

const RUN_ID_PATTERN = /^SIM-\d{3}$/;
const PAIR_ID_PATTERN = /^OB-\d{3}$/;
const STATE_MODULUS = 1000;

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isChannel(value: unknown): value is Channel {
  return value === 'baseline' || value === 'stress';
}

function parseSimulationRequest(raw: unknown): ParseResult {
  if (!isRecord(raw)) {
    return { ok: false, errors: [{ path: '$', code: 'not-object' }] };
  }
  const issues: ParseIssue[] = [];

  let runId = '';
  const runIdValue = raw.runId;
  if (runIdValue === undefined) {
    issues.push({ path: 'runId', code: 'missing-field' });
  } else if (typeof runIdValue !== 'string') {
    issues.push({ path: 'runId', code: 'invalid-type' });
  } else {
    const normalized = runIdValue.trim().toUpperCase();
    if (!RUN_ID_PATTERN.test(normalized)) {
      issues.push({ path: 'runId', code: 'invalid-id' });
    } else {
      runId = normalized;
    }
  }

  let channel: Channel | null = null;
  const channelValue = raw.channel;
  if (channelValue === undefined) {
    issues.push({ path: 'channel', code: 'missing-field' });
  } else if (typeof channelValue !== 'string') {
    issues.push({ path: 'channel', code: 'invalid-type' });
  } else if (!isChannel(channelValue)) {
    issues.push({ path: 'channel', code: 'invalid-option' });
  } else {
    channel = channelValue;
  }

  let seed: number | null = null;
  const seedValue = raw.seed;
  if (seedValue === undefined) {
    issues.push({ path: 'seed', code: 'missing-field' });
  } else if (typeof seedValue !== 'number' || !Number.isFinite(seedValue)) {
    issues.push({ path: 'seed', code: 'invalid-type' });
  } else if (!Number.isInteger(seedValue)) {
    issues.push({ path: 'seed', code: 'not-integer' });
  } else if (seedValue < 1 || seedValue > 999) {
    issues.push({ path: 'seed', code: 'out-of-range' });
  } else {
    seed = seedValue;
  }

  let drawCount: number | null = null;
  const drawCountValue = raw.drawCount;
  if (drawCountValue === undefined) {
    issues.push({ path: 'drawCount', code: 'missing-field' });
  } else if (typeof drawCountValue !== 'number' || !Number.isFinite(drawCountValue)) {
    issues.push({ path: 'drawCount', code: 'invalid-type' });
  } else if (!Number.isInteger(drawCountValue)) {
    issues.push({ path: 'drawCount', code: 'not-integer' });
  } else if (drawCountValue < 1 || drawCountValue > 12) {
    issues.push({ path: 'drawCount', code: 'out-of-range' });
  } else {
    drawCount = drawCountValue;
  }

  let offsetUnits: number | null = null;
  const offsetValue = raw.offsetUnits;
  if (offsetValue === undefined) {
    issues.push({ path: 'offsetUnits', code: 'missing-field' });
  } else if (typeof offsetValue !== 'number' || !Number.isFinite(offsetValue)) {
    issues.push({ path: 'offsetUnits', code: 'invalid-type' });
  } else if (!Number.isInteger(offsetValue)) {
    issues.push({ path: 'offsetUnits', code: 'not-integer' });
  } else if (offsetValue < 0 || offsetValue > 100) {
    issues.push({ path: 'offsetUnits', code: 'out-of-range' });
  } else {
    offsetUnits = offsetValue;
  }

  let weights: number[] = [];
  const weightsValue = raw.weights;
  if (weightsValue === undefined) {
    issues.push({ path: 'weights', code: 'missing-field' });
  } else if (!Array.isArray(weightsValue)) {
    issues.push({ path: 'weights', code: 'invalid-type' });
  } else {
    if (weightsValue.length < 2 || weightsValue.length > 4) {
      issues.push({ path: 'weights', code: 'out-of-range' });
    }
    const parsedWeights: number[] = [];
    for (let index = 0; index < weightsValue.length; index += 1) {
      const weightValue: unknown = weightsValue[index];
      const path = `weights[${index}]`;
      if (weightValue === undefined) {
        issues.push({ path, code: 'missing-field' });
      } else if (typeof weightValue !== 'number' || !Number.isFinite(weightValue)) {
        issues.push({ path, code: 'invalid-type' });
      } else if (!Number.isInteger(weightValue)) {
        issues.push({ path, code: 'not-integer' });
      } else if (weightValue < 1 || weightValue > 100) {
        issues.push({ path, code: 'out-of-range' });
      } else {
        parsedWeights.push(weightValue);
      }
    }
    weights = parsedWeights;
  }

  const knownTop = new Set(['runId', 'channel', 'seed', 'drawCount', 'offsetUnits', 'weights']);
  const extraKeys = Object.keys(raw)
    .filter((key) => !knownTop.has(key))
    .sort();
  for (const key of extraKeys) {
    issues.push({ path: key, code: 'unknown-key' });
  }

  if (issues.length > 0) return { ok: false, errors: issues };
  if (channel === null || seed === null || drawCount === null || offsetUnits === null) {
    throw new Error('valid request fields must be present');
  }
  return { ok: true, request: { runId, channel, seed, drawCount, offsetUnits, weights } };
}

function nextSeedState(seed: number, channel: Channel): number {
  switch (channel) {
    case 'baseline':
      return (seed * 17 + 29) % STATE_MODULUS;
    case 'stress':
      return (seed * 23 + 41) % STATE_MODULUS;
    default:
      return assertNever(channel);
  }
}

function drawUnits(request: SimulationRequest): readonly number[] {
  const draws: number[] = [];
  let state = request.seed;
  for (let index = 0; index < request.drawCount; index += 1) {
    state = nextSeedState(state, request.channel);
    const weight = request.weights[index % request.weights.length];
    if (weight === undefined) throw new Error('a trusted request must have weights');
    draws.push((state + request.offsetUnits + weight) % STATE_MODULUS);
  }
  return draws;
}

function summarizeSample(request: SimulationRequest): SampleSummary {
  const draws = drawUnits(request);
  let totalUnits = 0;
  let minUnits = draws[0] ?? 0;
  let maxUnits = draws[0] ?? 0;
  for (const draw of draws) {
    totalUnits += draw;
    if (draw < minUnits) minUnits = draw;
    if (draw > maxUnits) maxUnits = draw;
  }
  return {
    drawCount: draws.length,
    totalUnits,
    minUnits,
    maxUnits,
    meanMilliUnits: Math.round((totalUnits * 1000) / draws.length),
    rangeUnits: maxUnits - minUnits,
  };
}

function validateObservationBatch(observations: readonly Observation[]): BatchResult {
  const issues: BatchIssue[] = [];
  const seenPairIds = new Set<string>();
  observations.forEach((observation, index) => {
    if (seenPairIds.has(observation.pairId)) {
      issues.push({ path: `observations[${index}].pairId`, code: 'duplicate-pair' });
    } else {
      seenPairIds.add(observation.pairId);
    }
  });
  if (observations.length < 3) {
    issues.push({ path: 'observations', code: 'too-few-observations' });
  } else {
    const firstX = observations[0]?.xUnits;
    if (observations.every((observation) => observation.xUnits === firstX)) {
      issues.push({ path: 'observations', code: 'zero-x-variance' });
    }
  }
  if (issues.length > 0) return { ok: false, errors: issues };
  let xSumUnits = 0;
  let ySumUnits = 0;
  for (const observation of observations) {
    xSumUnits += observation.xUnits;
    ySumUnits += observation.yUnits;
  }
  return { ok: true, observationCount: observations.length, xSumUnits, ySumUnits };
}

function roundWhole(value: number): number {
  const rounded = Math.round(value);
  return rounded === 0 ? 0 : rounded;
}

function roundMilli(value: number): number {
  return roundWhole(value * 1000);
}

function fitRegression(observations: readonly Observation[]): RegressionResult {
  const validation = validateObservationBatch(observations);
  if (!validation.ok) return { ok: false, errors: validation.errors };
  const observationCount = observations.length;
  let sumX = 0;
  let sumY = 0;
  let sumXX = 0;
  let sumXY = 0;
  for (const observation of observations) {
    sumX += observation.xUnits;
    sumY += observation.yUnits;
    sumXX += observation.xUnits * observation.xUnits;
    sumXY += observation.xUnits * observation.yUnits;
  }
  const meanX = sumX / observationCount;
  const meanY = sumY / observationCount;
  const numerator = observationCount * sumXY - sumX * sumY;
  const denominator = observationCount * sumXX - sumX * sumX;
  const slope = numerator / denominator;
  const intercept = meanY - slope * meanX;
  let residualSum = 0;
  let residualSquares = 0;
  let totalSquares = 0;
  for (const observation of observations) {
    const predicted = slope * observation.xUnits + intercept;
    const residual = observation.yUnits - predicted;
    const centered = observation.yUnits - meanY;
    residualSum += residual;
    residualSquares += residual * residual;
    totalSquares += centered * centered;
  }
  const rSquaredMilli =
    totalSquares === 0
      ? 1000
      : roundWhole((1 - residualSquares / totalSquares) * 1000);
  return {
    ok: true,
    fit: {
      observationCount,
      xSumUnits: sumX,
      ySumUnits: sumY,
      xMeanMilliUnits: roundMilli(meanX),
      yMeanMilliUnits: roundMilli(meanY),
      slopeMilliUnits: roundMilli(slope),
      interceptMilliUnits: roundMilli(intercept),
      residualSumMilliUnits: roundMilli(residualSum),
      residualSquaresMilliUnits: roundMilli(residualSquares),
      totalSquaresMilliUnits: roundMilli(totalSquares),
      rSquaredMilli,
    },
  };
}

function predictYMilliUnits(fit: RegressionFit, xUnits: number): number {
  return fit.slopeMilliUnits * xUnits + fit.interceptMilliUnits;
}

function summarizeStudy(
  request: SimulationRequest,
  observations: readonly Observation[],
): StudySummaryResult {
  const sample = summarizeSample(request);
  const regression = fitRegression(observations);
  if (!regression.ok) return { ok: false, errors: regression.errors };
  return {
    ok: true,
    summary: {
      runId: request.runId,
      drawCount: sample.drawCount,
      drawTotalUnits: sample.totalUnits,
      drawMeanMilliUnits: sample.meanMilliUnits,
      drawRangeUnits: sample.rangeUnits,
      observationCount: regression.fit.observationCount,
      slopeMilliUnits: regression.fit.slopeMilliUnits,
      interceptMilliUnits: regression.fit.interceptMilliUnits,
      residualSquaresMilliUnits: regression.fit.residualSquaresMilliUnits,
      rSquaredMilli: regression.fit.rSquaredMilli,
    },
  };
}

const SAMPLE_REQUESTS: readonly SimulationRequest[] = [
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

const SAMPLE_OBSERVATIONS: readonly Observation[] = [
  { pairId: 'OB-101', xUnits: 1, yUnits: 6 },
  { pairId: 'OB-102', xUnits: 2, yUnits: 5 },
  { pairId: 'OB-103', xUnits: 3, yUnits: 10 },
  { pairId: 'OB-104', xUnits: 4, yUnits: 12 },
  { pairId: 'OB-105', xUnits: 5, yUnits: 11 },
  { pairId: 'OB-106', xUnits: 6, yUnits: 16 },
];

const RAW_VALID_REQUEST: unknown = {
  runId: '  sim-301 ',
  channel: 'stress',
  seed: 15,
  drawCount: 2,
  offsetUnits: 5,
  weights: [4, 8],
};

const RAW_INVALID_REQUEST: unknown = {
  runId: '  ',
  channel: 'turbo',
  seed: 1000,
  drawCount: 2.5,
  offsetUnits: 25,
  weights: [0, 'heavy', 101],
  alpha: 1,
  zeta: 2,
};

const INVALID_OBSERVATION_BATCH: readonly Observation[] = [
  { pairId: 'OB-201', xUnits: 5, yUnits: 10 },
  { pairId: 'OB-201', xUnits: 5, yUnits: 11 },
  { pairId: 'OB-201', xUnits: 5, yUnits: 12 },
];

function sampleRequest(runId: string): SimulationRequest {
  const row = SAMPLE_REQUESTS.find((request) => request.runId === runId);
  if (row === undefined) throw new Error(`${runId} must exist`);
  return row;
}

function freezeRequest(request: SimulationRequest): SimulationRequest {
  return Object.freeze({ ...request, weights: Object.freeze([...request.weights]) });
}

describe('D04 reference solution', () => {
  it('derives the sample requests, observations and draw totals', () => {
    expect(SAMPLE_REQUESTS).toHaveLength(3);
    expect(new Set(SAMPLE_REQUESTS.map((request) => request.runId)).size).toBe(3);
    expect(SAMPLE_REQUESTS.map((request) => request.runId)).toEqual([
      'SIM-101',
      'SIM-102',
      'SIM-103',
    ]);
    expect(SAMPLE_REQUESTS.map((request) => request.drawCount)).toEqual([4, 5, 3]);
    expect(SAMPLE_REQUESTS.reduce((sum, request) => sum + request.drawCount, 0)).toBe(12);
    expect(SAMPLE_REQUESTS.every((request) => RUN_ID_PATTERN.test(request.runId))).toBe(true);
    expect(
      SAMPLE_REQUESTS.every(
        (request) =>
          Number.isInteger(request.seed) &&
          request.seed >= 1 &&
          request.seed <= 999 &&
          Number.isInteger(request.drawCount) &&
          request.drawCount >= 1 &&
          request.drawCount <= 12 &&
          Number.isInteger(request.offsetUnits) &&
          request.offsetUnits >= 0 &&
          request.offsetUnits <= 100 &&
          request.weights.length >= 2 &&
          request.weights.length <= 4 &&
          request.weights.every(
            (weight) => Number.isInteger(weight) && weight >= 1 && weight <= 100,
          ),
      ),
    ).toBe(true);

    expect(drawUnits(sampleRequest('SIM-101'))).toEqual([163, 570, 309, 52]);
    expect(drawUnits(sampleRequest('SIM-102'))).toEqual([28, 231, 711, 863, 436]);
    expect(drawUnits(sampleRequest('SIM-103'))).toEqual([339, 642, 633]);
    expect(summarizeSample(sampleRequest('SIM-101'))).toEqual({
      drawCount: 4,
      totalUnits: 1094,
      minUnits: 52,
      maxUnits: 570,
      meanMilliUnits: 273500,
      rangeUnits: 518,
    });
    expect(summarizeSample(sampleRequest('SIM-102'))).toEqual({
      drawCount: 5,
      totalUnits: 2269,
      minUnits: 28,
      maxUnits: 863,
      meanMilliUnits: 453800,
      rangeUnits: 835,
    });
    expect(summarizeSample(sampleRequest('SIM-103'))).toEqual({
      drawCount: 3,
      totalUnits: 1614,
      minUnits: 339,
      maxUnits: 642,
      meanMilliUnits: 538000,
      rangeUnits: 303,
    });

    expect(SAMPLE_OBSERVATIONS).toHaveLength(6);
    expect(new Set(SAMPLE_OBSERVATIONS.map((observation) => observation.pairId)).size).toBe(6);
    expect(SAMPLE_OBSERVATIONS.map((observation) => observation.pairId)).toEqual([
      'OB-101',
      'OB-102',
      'OB-103',
      'OB-104',
      'OB-105',
      'OB-106',
    ]);
    expect(SAMPLE_OBSERVATIONS.every((observation) => PAIR_ID_PATTERN.test(observation.pairId))).toBe(
      true,
    );
    expect(
      SAMPLE_OBSERVATIONS.every(
        (observation) =>
          Number.isInteger(observation.xUnits) &&
          observation.xUnits >= 0 &&
          observation.xUnits <= 100 &&
          Number.isInteger(observation.yUnits) &&
          observation.yUnits >= 0 &&
          observation.yUnits <= 1000,
      ),
    ).toBe(true);
  });

  it('parses valid requests with normalization and rejects the invalid sample in order', () => {
    expect(parseSimulationRequest(RAW_VALID_REQUEST)).toEqual({
      ok: true,
      request: {
        runId: 'SIM-301',
        channel: 'stress',
        seed: 15,
        drawCount: 2,
        offsetUnits: 5,
        weights: [4, 8],
      },
    });

    const invalid = parseSimulationRequest(RAW_INVALID_REQUEST);
    expect(invalid.ok).toBe(false);
    if (invalid.ok) throw new Error('the invalid request must fail');
    expect(invalid.errors).toHaveLength(9);
    expect(invalid.errors).toEqual([
      { path: 'runId', code: 'invalid-id' },
      { path: 'channel', code: 'invalid-option' },
      { path: 'seed', code: 'out-of-range' },
      { path: 'drawCount', code: 'not-integer' },
      { path: 'weights[0]', code: 'out-of-range' },
      { path: 'weights[1]', code: 'invalid-type' },
      { path: 'weights[2]', code: 'out-of-range' },
      { path: 'alpha', code: 'unknown-key' },
      { path: 'zeta', code: 'unknown-key' },
    ]);
    expect('request' in invalid).toBe(false);

    for (const badObject of [null, [], new Date(0), new Map(), 7, 'request']) {
      expect(parseSimulationRequest(badObject)).toEqual({
        ok: false,
        errors: [{ path: '$', code: 'not-object' }],
      });
    }
    class RequestBox {
      readonly runId = 'SIM-999';
    }
    expect(parseSimulationRequest(new RequestBox())).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });

    expect(parseSimulationRequest({})).toEqual({
      ok: false,
      errors: [
        { path: 'runId', code: 'missing-field' },
        { path: 'channel', code: 'missing-field' },
        { path: 'seed', code: 'missing-field' },
        { path: 'drawCount', code: 'missing-field' },
        { path: 'offsetUnits', code: 'missing-field' },
        { path: 'weights', code: 'missing-field' },
      ],
    });
    expect(
      parseSimulationRequest({
        runId: undefined,
        channel: undefined,
        seed: undefined,
        drawCount: undefined,
        offsetUnits: undefined,
        weights: undefined,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'runId', code: 'missing-field' },
        { path: 'channel', code: 'missing-field' },
        { path: 'seed', code: 'missing-field' },
        { path: 'drawCount', code: 'missing-field' },
        { path: 'offsetUnits', code: 'missing-field' },
        { path: 'weights', code: 'missing-field' },
      ],
    });

    expect(
      parseSimulationRequest({
        runId: 5,
        channel: 6,
        seed: Number.NaN,
        drawCount: Number.POSITIVE_INFINITY,
        offsetUnits: '5',
        weights: 'two',
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'runId', code: 'invalid-type' },
        { path: 'channel', code: 'invalid-type' },
        { path: 'seed', code: 'invalid-type' },
        { path: 'drawCount', code: 'invalid-type' },
        { path: 'offsetUnits', code: 'invalid-type' },
        { path: 'weights', code: 'invalid-type' },
      ],
    });

    expect(
      parseSimulationRequest({
        runId: 'SIM-302',
        channel: 'baseline',
        seed: 1.5,
        drawCount: 13,
        offsetUnits: 1.5,
        weights: [],
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'seed', code: 'not-integer' },
        { path: 'drawCount', code: 'out-of-range' },
        { path: 'offsetUnits', code: 'not-integer' },
        { path: 'weights', code: 'out-of-range' },
      ],
    });

    expect(
      parseSimulationRequest({
        runId: 'SIM-303',
        channel: 'stress',
        seed: 0,
        drawCount: 0,
        offsetUnits: -1,
        weights: [1, 2, 3, 4, 5],
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'seed', code: 'out-of-range' },
        { path: 'drawCount', code: 'out-of-range' },
        { path: 'offsetUnits', code: 'out-of-range' },
        { path: 'weights', code: 'out-of-range' },
      ],
    });

    expect(
      parseSimulationRequest({
        runId: 'SIM-304',
        channel: 'stress',
        seed: 10,
        drawCount: 1,
        offsetUnits: 0,
        weights: [undefined, 5],
      }),
    ).toEqual({
      ok: false,
      errors: [{ path: 'weights[0]', code: 'missing-field' }],
    });

    const sparseWeights = new Array<number>(2);
    sparseWeights[1] = 5;
    expect(0 in sparseWeights).toBe(false);
    expect(
      parseSimulationRequest({
        runId: 'SIM-304',
        channel: 'stress',
        seed: 10,
        drawCount: 1,
        offsetUnits: 0,
        weights: sparseWeights,
      }),
    ).toEqual({
      ok: false,
      errors: [{ path: 'weights[0]', code: 'missing-field' }],
    });

    expect(
      parseSimulationRequest({
        runId: 'SIM-305',
        channel: 'baseline',
        seed: 10,
        drawCount: 1,
        offsetUnits: 0,
        weights: [1, null, 'x', 2.5],
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'weights[1]', code: 'invalid-type' },
        { path: 'weights[2]', code: 'invalid-type' },
        { path: 'weights[3]', code: 'not-integer' },
      ],
    });

    expect(
      parseSimulationRequest({
        runId: 'SIM-306',
        channel: 'baseline',
        seed: 10,
        drawCount: 1,
        offsetUnits: 0,
        weights: [0, 101],
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'weights[0]', code: 'out-of-range' },
        { path: 'weights[1]', code: 'out-of-range' },
      ],
    });

    expect(
      parseSimulationRequest({
        zeta: 1,
        runId: 'sim-309',
        middle: true,
        channel: 'stress',
        seed: 12,
        drawCount: 1,
        offsetUnits: 0,
        alpha: 2,
        weights: [4, 5],
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'alpha', code: 'unknown-key' },
        { path: 'middle', code: 'unknown-key' },
        { path: 'zeta', code: 'unknown-key' },
      ],
    });

    expect(
      parseSimulationRequest({
        runId: 'SIM-310',
        channel: 'baseline',
        seed: 1,
        drawCount: 12,
        offsetUnits: 0,
        weights: [1, 100],
      }),
    ).toEqual({
      ok: true,
      request: {
        runId: 'SIM-310',
        channel: 'baseline',
        seed: 1,
        drawCount: 12,
        offsetUnits: 0,
        weights: [1, 100],
      },
    });

    expect(
      parseSimulationRequest({
        runId: 'SIM-311',
        channel: 'stress',
        seed: 999,
        drawCount: 1,
        offsetUnits: 100,
        weights: [100, 1],
      }),
    ).toEqual({
      ok: true,
      request: {
        runId: 'SIM-311',
        channel: 'stress',
        seed: 999,
        drawCount: 1,
        offsetUnits: 100,
        weights: [100, 1],
      },
    });

    const frozenRaw = Object.freeze({
      runId: 'sim-312',
      channel: 'baseline',
      seed: 8,
      drawCount: 2,
      offsetUnits: 10,
      weights: Object.freeze([5, 15]),
    });
    expect(parseSimulationRequest(frozenRaw)).toEqual({
      ok: true,
      request: {
        runId: 'SIM-312',
        channel: 'baseline',
        seed: 8,
        drawCount: 2,
        offsetUnits: 10,
        weights: [5, 15],
      },
    });
  });

  it('advances both channel generators and summarizes draws without mutation', () => {
    expect(nextSeedState(7, 'baseline')).toBe(148);
    expect(nextSeedState(148, 'baseline')).toBe(545);
    expect(nextSeedState(42, 'stress')).toBe(7);
    expect(nextSeedState(7, 'stress')).toBe(202);
    expect(drawUnits(sampleRequest('SIM-101'))).toEqual([163, 570, 309, 52]);
    expect(drawUnits(sampleRequest('SIM-102'))).toEqual([28, 231, 711, 863, 436]);
    expect(summarizeSample(sampleRequest('SIM-101')).totalUnits).toBe(1094);
    expect(summarizeSample(sampleRequest('SIM-102')).totalUnits).toBe(2269);

    const weightCycle: SimulationRequest = {
      runId: 'SIM-320',
      channel: 'baseline',
      seed: 7,
      drawCount: 3,
      offsetUnits: 10,
      weights: [5, 15],
    };
    expect(drawUnits(weightCycle)).toEqual([163, 570, 309]);

    const frozen = freezeRequest(sampleRequest('SIM-101'));
    const before = JSON.stringify(frozen);
    expect(drawUnits(frozen)).toEqual([163, 570, 309, 52]);
    expect(summarizeSample(frozen).totalUnits).toBe(1094);
    expect(JSON.stringify(frozen)).toBe(before);
  });

  it('validates observation batches and rejects duplicates, short lists and zero x variance', () => {
    expect(validateObservationBatch(SAMPLE_OBSERVATIONS)).toEqual({
      ok: true,
      observationCount: 6,
      xSumUnits: 21,
      ySumUnits: 60,
    });

    const invalid = validateObservationBatch(INVALID_OBSERVATION_BATCH);
    expect(invalid.ok).toBe(false);
    if (invalid.ok) throw new Error('the invalid batch must fail');
    expect(invalid.errors).toHaveLength(3);
    expect(invalid.errors).toEqual([
      { path: 'observations[1].pairId', code: 'duplicate-pair' },
      { path: 'observations[2].pairId', code: 'duplicate-pair' },
      { path: 'observations', code: 'zero-x-variance' },
    ]);
    expect('observationCount' in invalid).toBe(false);

    expect(validateObservationBatch([])).toEqual({
      ok: false,
      errors: [{ path: 'observations', code: 'too-few-observations' }],
    });
    expect(
      validateObservationBatch([
        { pairId: 'OB-301', xUnits: 1, yUnits: 2 },
        { pairId: 'OB-302', xUnits: 2, yUnits: 3 },
      ]),
    ).toEqual({
      ok: false,
      errors: [{ path: 'observations', code: 'too-few-observations' }],
    });
    expect(
      validateObservationBatch([
        { pairId: 'OB-301', xUnits: 4, yUnits: 2 },
        { pairId: 'OB-302', xUnits: 4, yUnits: 3 },
        { pairId: 'OB-303', xUnits: 4, yUnits: 4 },
      ]),
    ).toEqual({
      ok: false,
      errors: [{ path: 'observations', code: 'zero-x-variance' }],
    });
    expect(
      validateObservationBatch([
        { pairId: 'OB-301', xUnits: 4, yUnits: 2 },
        { pairId: 'OB-301', xUnits: 4, yUnits: 3 },
        { pairId: 'OB-301', xUnits: 4, yUnits: 4 },
      ]),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'observations[1].pairId', code: 'duplicate-pair' },
        { path: 'observations[2].pairId', code: 'duplicate-pair' },
        { path: 'observations', code: 'zero-x-variance' },
      ],
    });

    const frozen = Object.freeze(SAMPLE_OBSERVATIONS.map((observation) => Object.freeze(observation)));
    const before = JSON.stringify(frozen);
    expect(validateObservationBatch(frozen)).toEqual({
      ok: true,
      observationCount: 6,
      xSumUnits: 21,
      ySumUnits: 60,
    });
    expect(JSON.stringify(frozen)).toBe(before);
  });

  it('fits the regression, rounds diagnostics and predicts from the rounded fit', () => {
    const fitted = fitRegression(SAMPLE_OBSERVATIONS);
    expect(fitted.ok).toBe(true);
    if (!fitted.ok) throw new Error('the sample regression must fit');
    expect(fitted.fit).toEqual({
      observationCount: 6,
      xSumUnits: 21,
      ySumUnits: 60,
      xMeanMilliUnits: 3500,
      yMeanMilliUnits: 10000,
      slopeMilliUnits: 2000,
      interceptMilliUnits: 3000,
      residualSumMilliUnits: 0,
      residualSquaresMilliUnits: 12000,
      totalSquaresMilliUnits: 82000,
      rSquaredMilli: 854,
    });
    expect(predictYMilliUnits(fitted.fit, 5)).toBe(13000);
    expect(predictYMilliUnits(fitted.fit, 0)).toBe(3000);

    const invalid = fitRegression(INVALID_OBSERVATION_BATCH);
    expect(invalid.ok).toBe(false);
    if (invalid.ok) throw new Error('the invalid regression must fail');
    expect(invalid.errors).toEqual([
      { path: 'observations[1].pairId', code: 'duplicate-pair' },
      { path: 'observations[2].pairId', code: 'duplicate-pair' },
      { path: 'observations', code: 'zero-x-variance' },
    ]);
    expect('fit' in invalid).toBe(false);

    const constantY = fitRegression([
      { pairId: 'OB-401', xUnits: 0, yUnits: 7 },
      { pairId: 'OB-402', xUnits: 1, yUnits: 7 },
      { pairId: 'OB-403', xUnits: 2, yUnits: 7 },
    ]);
    expect(constantY.ok).toBe(true);
    if (!constantY.ok) throw new Error('the constant response regression must fit');
    expect(constantY.fit).toEqual({
      observationCount: 3,
      xSumUnits: 3,
      ySumUnits: 21,
      xMeanMilliUnits: 1000,
      yMeanMilliUnits: 7000,
      slopeMilliUnits: 0,
      interceptMilliUnits: 7000,
      residualSumMilliUnits: 0,
      residualSquaresMilliUnits: 0,
      totalSquaresMilliUnits: 0,
      rSquaredMilli: 1000,
    });

    const fractional = fitRegression([
      { pairId: 'OB-411', xUnits: 0, yUnits: 1 },
      { pairId: 'OB-412', xUnits: 1, yUnits: 2 },
      { pairId: 'OB-413', xUnits: 2, yUnits: 4 },
    ]);
    expect(fractional.ok).toBe(true);
    if (!fractional.ok) throw new Error('the fractional regression must fit');
    expect(fractional.fit).toEqual({
      observationCount: 3,
      xSumUnits: 3,
      ySumUnits: 7,
      xMeanMilliUnits: 1000,
      yMeanMilliUnits: 2333,
      slopeMilliUnits: 1500,
      interceptMilliUnits: 833,
      residualSumMilliUnits: 0,
      residualSquaresMilliUnits: 167,
      totalSquaresMilliUnits: 4667,
      rSquaredMilli: 964,
    });
    expect(predictYMilliUnits(fractional.fit, 2)).toBe(3833);

    expect(roundWhole(2.5)).toBe(3);
    expect(roundWhole(-2.5)).toBe(-2);
    expect(Object.is(roundWhole(-0.5), 0)).toBe(true);
    expect(roundMilli(0.0004)).toBe(0);
    expect(roundMilli(0.0006)).toBe(1);

    const frozen = Object.freeze(SAMPLE_OBSERVATIONS.map((observation) => Object.freeze(observation)));
    const before = JSON.stringify(frozen);
    expect(fitRegression(frozen)).toEqual(fitted);
    expect(JSON.stringify(frozen)).toBe(before);
  });

  it('builds the study summary and rejects invalid observations without partial output', () => {
    const result = summarizeStudy(sampleRequest('SIM-101'), SAMPLE_OBSERVATIONS);
    expect(result).toEqual({
      ok: true,
      summary: {
        runId: 'SIM-101',
        drawCount: 4,
        drawTotalUnits: 1094,
        drawMeanMilliUnits: 273500,
        drawRangeUnits: 518,
        observationCount: 6,
        slopeMilliUnits: 2000,
        interceptMilliUnits: 3000,
        residualSquaresMilliUnits: 12000,
        rSquaredMilli: 854,
      },
    });

    const second = summarizeStudy(sampleRequest('SIM-102'), SAMPLE_OBSERVATIONS);
    expect(second).toEqual({
      ok: true,
      summary: {
        runId: 'SIM-102',
        drawCount: 5,
        drawTotalUnits: 2269,
        drawMeanMilliUnits: 453800,
        drawRangeUnits: 835,
        observationCount: 6,
        slopeMilliUnits: 2000,
        interceptMilliUnits: 3000,
        residualSquaresMilliUnits: 12000,
        rSquaredMilli: 854,
      },
    });

    const invalid = summarizeStudy(sampleRequest('SIM-101'), INVALID_OBSERVATION_BATCH);
    expect(invalid).toEqual({
      ok: false,
      errors: [
        { path: 'observations[1].pairId', code: 'duplicate-pair' },
        { path: 'observations[2].pairId', code: 'duplicate-pair' },
        { path: 'observations', code: 'zero-x-variance' },
      ],
    });
    expect('summary' in invalid).toBe(false);

    const frozenRequest = freezeRequest(sampleRequest('SIM-101'));
    const frozenObservations = Object.freeze(
      SAMPLE_OBSERVATIONS.map((observation) => Object.freeze(observation)),
    );
    const beforeRequest = JSON.stringify(frozenRequest);
    const beforeObservations = JSON.stringify(frozenObservations);
    expect(summarizeStudy(frozenRequest, frozenObservations)).toEqual(result);
    expect(JSON.stringify(frozenRequest)).toBe(beforeRequest);
    expect(JSON.stringify(frozenObservations)).toBe(beforeObservations);
  });

  it('is deterministic on repeated calls and derives the ten pinned answers', () => {
    const fitted = fitRegression(SAMPLE_OBSERVATIONS);
    if (!fitted.ok) throw new Error('the sample regression must fit');
    const invalidRequest = parseSimulationRequest(RAW_INVALID_REQUEST);
    if (invalidRequest.ok) throw new Error('the invalid request sample must fail');
    const invalidBatch = validateObservationBatch(INVALID_OBSERVATION_BATCH);
    if (invalidBatch.ok) throw new Error('the invalid batch sample must fail');
    const validRequest = parseSimulationRequest(RAW_VALID_REQUEST);
    if (!validRequest.ok) throw new Error('the valid request sample must parse');
    const summary = summarizeStudy(sampleRequest('SIM-101'), SAMPLE_OBSERVATIONS);
    if (!summary.ok) throw new Error('the sample study summary must succeed');

    const answers = {
      'd04-sample-run-count': String(SAMPLE_REQUESTS.length),
      'd04-invalid-request-issue-count': String(invalidRequest.errors.length),
      'd04-run-101-draw-total-units': String(summarizeSample(sampleRequest('SIM-101')).totalUnits),
      'd04-run-102-draw-total-units': String(summarizeSample(sampleRequest('SIM-102')).totalUnits),
      'd04-sample-observation-count': String(SAMPLE_OBSERVATIONS.length),
      'd04-invalid-batch-issue-count': String(invalidBatch.errors.length),
      'd04-regression-slope-milli-units': String(fitted.fit.slopeMilliUnits),
      'd04-regression-sse-milli-units': String(fitted.fit.residualSquaresMilliUnits),
      'd04-prediction-at-x-5-milli-units': String(predictYMilliUnits(fitted.fit, 5)),
      'd04-r-squared-milli': String(fitted.fit.rSquaredMilli),
    };
    expect(validRequest.request.runId).toBe('SIM-301');
    expect(answers).toEqual({
      'd04-sample-run-count': '3',
      'd04-invalid-request-issue-count': '9',
      'd04-run-101-draw-total-units': '1094',
      'd04-run-102-draw-total-units': '2269',
      'd04-sample-observation-count': '6',
      'd04-invalid-batch-issue-count': '3',
      'd04-regression-slope-milli-units': '2000',
      'd04-regression-sse-milli-units': '12000',
      'd04-prediction-at-x-5-milli-units': '13000',
      'd04-r-squared-milli': '854',
    });

    expect(summarizeSample(sampleRequest('SIM-101'))).toEqual(
      summarizeSample(sampleRequest('SIM-101')),
    );
    expect(summarizeStudy(sampleRequest('SIM-101'), SAMPLE_OBSERVATIONS)).toEqual(summary);
    expect(parseSimulationRequest(RAW_VALID_REQUEST)).toEqual(validRequest);
    expect(parseSimulationRequest(RAW_INVALID_REQUEST)).toEqual(invalidRequest);
    expect(fitRegression(SAMPLE_OBSERVATIONS)).toEqual(fitted);
    expect(validateObservationBatch(SAMPLE_OBSERVATIONS)).toEqual(
      validateObservationBatch(SAMPLE_OBSERVATIONS),
    );
  });
});
