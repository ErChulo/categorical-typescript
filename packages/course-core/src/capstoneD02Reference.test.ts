import { describe, expect, it } from 'vitest';

/**
 * D02 reference solution and independent answer verification.
 *
 * These are synthetic course data and rules for D02 (2026-12-19). They are not real bond,
 * pricing, duration, yield, investment, accounting, tax or legal data, formulas or advice, and
 * the units are fictional course units, not money. The test file keeps the reference
 * implementation local so the course core does not export capstone answer code.
 */

type CouponFrequency = 'annual' | 'semiannual' | 'quarterly';
type CreditTier = 'prime' | 'seasoned' | 'speculative';
type PriceClass = 'premium' | 'par' | 'discount';

type BondTerms = {
  readonly bondId: string;
  readonly issuerId: string;
  readonly frequency: CouponFrequency;
  readonly creditTier: CreditTier;
  readonly faceUnits: number;
  readonly couponRateBps: number;
  readonly yearsToMaturity: number;
};

type CashFlow = {
  readonly period: number;
  readonly couponUnits: number;
  readonly principalUnits: number;
  readonly totalUnits: number;
};

type BondValuation = {
  readonly terms: BondTerms;
  readonly cashFlows: readonly CashFlow[];
  readonly periodYieldBps: number;
  readonly undiscountedUnits: number;
  readonly presentValueUnits: number;
  readonly durationMilliYears: number;
  readonly priceClass: PriceClass;
};

type FrequencyCounts = Readonly<Record<CouponFrequency, number>>;
type CreditTierCounts = Readonly<Record<CreditTier, number>>;
type PriceClassCounts = Readonly<Record<PriceClass, number>>;

type PortfolioSummary = {
  readonly bondCount: number;
  readonly frequencyCounts: FrequencyCounts;
  readonly tierCounts: CreditTierCounts;
  readonly priceClassCounts: PriceClassCounts;
  readonly totalFaceUnits: number;
  readonly totalUndiscountedUnits: number;
  readonly totalPresentValueUnits: number;
  readonly weightedDurationMilliYears: number;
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
  | { readonly ok: true; readonly terms: BondTerms }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

const BOND_ID_PATTERN = /^AB-\d{3}$/;
const ISSUER_ID_PATTERN = /^IS-\d{4}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isCouponFrequency(value: unknown): value is CouponFrequency {
  return value === 'annual' || value === 'semiannual' || value === 'quarterly';
}

function isCreditTier(value: unknown): value is CreditTier {
  return value === 'prime' || value === 'seasoned' || value === 'speculative';
}

function pushIssue(issues: ParseIssue[], path: string, code: ParseCode): void {
  issues.push({ path, code });
}

function parseBondTerms(raw: unknown): ParseResult {
  if (!isRecord(raw)) {
    return { ok: false, errors: [{ path: '$', code: 'not-object' }] };
  }
  const issues: ParseIssue[] = [];

  let bondId = '';
  const bondIdValue = raw.bondId;
  if (bondIdValue === undefined) {
    pushIssue(issues, 'bondId', 'missing-field');
  } else if (typeof bondIdValue !== 'string') {
    pushIssue(issues, 'bondId', 'invalid-type');
  } else {
    const normalized = bondIdValue.trim().toUpperCase();
    if (!BOND_ID_PATTERN.test(normalized)) {
      pushIssue(issues, 'bondId', 'invalid-id');
    } else {
      bondId = normalized;
    }
  }

  let issuerId = '';
  const issuerIdValue = raw.issuerId;
  if (issuerIdValue === undefined) {
    pushIssue(issues, 'issuerId', 'missing-field');
  } else if (typeof issuerIdValue !== 'string') {
    pushIssue(issues, 'issuerId', 'invalid-type');
  } else {
    const normalized = issuerIdValue.trim().toUpperCase();
    if (!ISSUER_ID_PATTERN.test(normalized)) {
      pushIssue(issues, 'issuerId', 'invalid-id');
    } else {
      issuerId = normalized;
    }
  }

  let frequency: CouponFrequency | null = null;
  const frequencyValue = raw.frequency;
  if (frequencyValue === undefined) {
    pushIssue(issues, 'frequency', 'missing-field');
  } else if (typeof frequencyValue !== 'string') {
    pushIssue(issues, 'frequency', 'invalid-type');
  } else if (!isCouponFrequency(frequencyValue)) {
    pushIssue(issues, 'frequency', 'invalid-option');
  } else {
    frequency = frequencyValue;
  }

  let creditTier: CreditTier | null = null;
  const tierValue = raw.creditTier;
  if (tierValue === undefined) {
    pushIssue(issues, 'creditTier', 'missing-field');
  } else if (typeof tierValue !== 'string') {
    pushIssue(issues, 'creditTier', 'invalid-type');
  } else if (!isCreditTier(tierValue)) {
    pushIssue(issues, 'creditTier', 'invalid-option');
  } else {
    creditTier = tierValue;
  }

  let faceUnits: number | null = null;
  const faceValue = raw.faceUnits;
  if (faceValue === undefined) {
    pushIssue(issues, 'faceUnits', 'missing-field');
  } else if (typeof faceValue !== 'number' || !Number.isFinite(faceValue)) {
    pushIssue(issues, 'faceUnits', 'invalid-type');
  } else if (!Number.isInteger(faceValue)) {
    pushIssue(issues, 'faceUnits', 'not-integer');
  } else if (faceValue < 100 || faceValue > 100000) {
    pushIssue(issues, 'faceUnits', 'out-of-range');
  } else {
    faceUnits = faceValue;
  }

  let couponRateBps: number | null = null;
  const rateValue = raw.couponRateBps;
  if (rateValue === undefined) {
    pushIssue(issues, 'couponRateBps', 'missing-field');
  } else if (typeof rateValue !== 'number' || !Number.isFinite(rateValue)) {
    pushIssue(issues, 'couponRateBps', 'invalid-type');
  } else if (!Number.isInteger(rateValue)) {
    pushIssue(issues, 'couponRateBps', 'not-integer');
  } else if (rateValue < 0 || rateValue > 2000) {
    pushIssue(issues, 'couponRateBps', 'out-of-range');
  } else {
    couponRateBps = rateValue;
  }

  let yearsToMaturity: number | null = null;
  const yearsValue = raw.yearsToMaturity;
  if (yearsValue === undefined) {
    pushIssue(issues, 'yearsToMaturity', 'missing-field');
  } else if (typeof yearsValue !== 'number' || !Number.isFinite(yearsValue)) {
    pushIssue(issues, 'yearsToMaturity', 'invalid-type');
  } else if (!Number.isInteger(yearsValue)) {
    pushIssue(issues, 'yearsToMaturity', 'not-integer');
  } else if (yearsValue < 1 || yearsValue > 30) {
    pushIssue(issues, 'yearsToMaturity', 'out-of-range');
  } else {
    yearsToMaturity = yearsValue;
  }

  const known = new Set([
    'bondId',
    'issuerId',
    'frequency',
    'creditTier',
    'faceUnits',
    'couponRateBps',
    'yearsToMaturity',
  ]);
  const extraKeys = Object.keys(raw)
    .filter((key) => !known.has(key))
    .sort();
  for (const key of extraKeys) {
    pushIssue(issues, key, 'unknown-key');
  }

  if (issues.length > 0) return { ok: false, errors: issues };
  if (
    frequency === null ||
    creditTier === null ||
    faceUnits === null ||
    couponRateBps === null ||
    yearsToMaturity === null
  ) {
    throw new Error('valid bond fields must be present');
  }
  return {
    ok: true,
    terms: {
      bondId,
      issuerId,
      frequency,
      creditTier,
      faceUnits,
      couponRateBps,
      yearsToMaturity,
    },
  };
}

function periodsPerYear(frequency: CouponFrequency): number {
  switch (frequency) {
    case 'annual':
      return 1;
    case 'semiannual':
      return 2;
    case 'quarterly':
      return 4;
    default:
      return assertNever(frequency);
  }
}

function creditSpreadBps(tier: CreditTier): number {
  switch (tier) {
    case 'prime':
      return 25;
    case 'seasoned':
      return 75;
    case 'speculative':
      return 160;
    default:
      return assertNever(tier);
  }
}

function couponPerPeriodUnits(terms: BondTerms): number {
  return Math.floor(
    (terms.faceUnits * terms.couponRateBps) / (10000 * periodsPerYear(terms.frequency)),
  );
}

function periodYieldBps(terms: BondTerms, marketYieldBps: number): number {
  return Math.floor(
    (marketYieldBps + creditSpreadBps(terms.creditTier)) / periodsPerYear(terms.frequency),
  );
}

function discountFactorTenThousandths(period: number, periodYieldBpsValue: number): number {
  return Math.max(10000 - period * periodYieldBpsValue, 1000);
}

function buildCashFlows(terms: BondTerms): readonly CashFlow[] {
  const count = terms.yearsToMaturity * periodsPerYear(terms.frequency);
  const coupon = couponPerPeriodUnits(terms);
  const flows: CashFlow[] = [];
  for (let period = 1; period <= count; period += 1) {
    const principalUnits = period === count ? terms.faceUnits : 0;
    flows.push({
      period,
      couponUnits: coupon,
      principalUnits,
      totalUnits: coupon + principalUnits,
    });
  }
  return flows;
}

function discountedFlowUnits(flow: CashFlow, periodYieldBpsValue: number): number {
  return Math.floor(
    (flow.totalUnits * discountFactorTenThousandths(flow.period, periodYieldBpsValue)) / 10000,
  );
}

function presentValueUnits(flows: readonly CashFlow[], periodYieldBpsValue: number): number {
  let total = 0;
  for (const flow of flows) {
    total += discountedFlowUnits(flow, periodYieldBpsValue);
  }
  return total;
}

/**
 * Duration in milli-years, D = sum((t / m) * CF) / PV, for the linear discount factor.
 *
 * The factor of period t is 1 - t * y / m. Its derivative in the annual yield y is -t / m, so
 * the value lost per unit of yield is sum((t / m) * CF). There is no 1 / (1 + y) term: that
 * term belongs to a compounding factor. A flow at the factor floor does not react to a higher
 * yield, so it adds nothing to the sum.
 */
function durationMilliYears(
  flows: readonly CashFlow[],
  periodYieldBpsValue: number,
  periodsPerYearValue: number,
): number {
  const totalPresentValue = presentValueUnits(flows, periodYieldBpsValue);
  if (totalPresentValue === 0) return 0;
  let weighted = 0;
  for (const flow of flows) {
    if (discountFactorTenThousandths(flow.period, periodYieldBpsValue) === 1000) continue;
    weighted += flow.period * flow.totalUnits * 1000;
  }
  return Math.floor(weighted / (periodsPerYearValue * totalPresentValue));
}

function priceClass(presentValue: number, faceUnits: number): PriceClass {
  if (presentValue > faceUnits) return 'premium';
  if (presentValue < faceUnits) return 'discount';
  return 'par';
}

function valueBond(terms: BondTerms, marketYieldBps: number): BondValuation {
  const cashFlows = buildCashFlows(terms);
  const yieldBps = periodYieldBps(terms, marketYieldBps);
  const presentValue = presentValueUnits(cashFlows, yieldBps);
  let undiscountedUnits = 0;
  for (const flow of cashFlows) {
    undiscountedUnits += flow.totalUnits;
  }
  return {
    terms,
    cashFlows,
    periodYieldBps: yieldBps,
    undiscountedUnits,
    presentValueUnits: presentValue,
    durationMilliYears: durationMilliYears(cashFlows, yieldBps, periodsPerYear(terms.frequency)),
    priceClass: priceClass(presentValue, terms.faceUnits),
  };
}

function valuePortfolio(
  bonds: readonly BondTerms[],
  marketYieldBps: number,
): readonly BondValuation[] {
  return bonds.map((terms) => valueBond(terms, marketYieldBps));
}

function emptyFrequencyCounts(): Record<CouponFrequency, number> {
  return { annual: 0, semiannual: 0, quarterly: 0 };
}

function emptyTierCounts(): Record<CreditTier, number> {
  return { prime: 0, seasoned: 0, speculative: 0 };
}

function emptyPriceClassCounts(): Record<PriceClass, number> {
  return { premium: 0, par: 0, discount: 0 };
}

function portfolioSummary(valuations: readonly BondValuation[]): PortfolioSummary {
  const frequencyCounts = emptyFrequencyCounts();
  const tierCounts = emptyTierCounts();
  const priceClassCounts = emptyPriceClassCounts();
  let totalFaceUnits = 0;
  let totalUndiscountedUnits = 0;
  let totalPresentValueUnits = 0;
  let durationWeighted = 0;

  for (const valuation of valuations) {
    frequencyCounts[valuation.terms.frequency] += 1;
    tierCounts[valuation.terms.creditTier] += 1;
    priceClassCounts[valuation.priceClass] += 1;
    totalFaceUnits += valuation.terms.faceUnits;
    totalUndiscountedUnits += valuation.undiscountedUnits;
    totalPresentValueUnits += valuation.presentValueUnits;
    durationWeighted += valuation.durationMilliYears * valuation.presentValueUnits;
  }

  return {
    bondCount: valuations.length,
    frequencyCounts,
    tierCounts,
    priceClassCounts,
    totalFaceUnits,
    totalUndiscountedUnits,
    totalPresentValueUnits,
    weightedDurationMilliYears:
      totalPresentValueUnits === 0 ? 0 : Math.floor(durationWeighted / totalPresentValueUnits),
  };
}

const BASE_MARKET_YIELD_BPS = 450;

const SAMPLE_BONDS: readonly BondTerms[] = [
  {
    bondId: 'AB-101',
    issuerId: 'IS-2026',
    frequency: 'annual',
    creditTier: 'prime',
    faceUnits: 1000,
    couponRateBps: 400,
    yearsToMaturity: 4,
  },
  {
    bondId: 'AB-102',
    issuerId: 'IS-2026',
    frequency: 'semiannual',
    creditTier: 'seasoned',
    faceUnits: 1000,
    couponRateBps: 600,
    yearsToMaturity: 3,
  },
  {
    bondId: 'AB-103',
    issuerId: 'IS-2027',
    frequency: 'quarterly',
    creditTier: 'speculative',
    faceUnits: 2000,
    couponRateBps: 800,
    yearsToMaturity: 2,
  },
  {
    bondId: 'AB-104',
    issuerId: 'IS-2027',
    frequency: 'annual',
    creditTier: 'seasoned',
    faceUnits: 500,
    couponRateBps: 0,
    yearsToMaturity: 2,
  },
  {
    bondId: 'AB-105',
    issuerId: 'IS-2028',
    frequency: 'semiannual',
    creditTier: 'prime',
    faceUnits: 1500,
    couponRateBps: 500,
    yearsToMaturity: 2,
  },
  {
    bondId: 'AB-106',
    issuerId: 'IS-2028',
    frequency: 'quarterly',
    creditTier: 'seasoned',
    faceUnits: 800,
    couponRateBps: 700,
    yearsToMaturity: 1,
  },
];

const RAW_VALID_BOND: unknown = {
  bondId: '  ab-107  ',
  issuerId: ' is-2030 ',
  frequency: 'quarterly',
  creditTier: 'seasoned',
  faceUnits: 1200,
  couponRateBps: 450,
  yearsToMaturity: 2,
};

const RAW_INVALID_BOND: unknown = {
  bondId: '  ',
  issuerId: 'IS-2030',
  frequency: 4,
  creditTier: 'gold',
  faceUnits: 99,
  couponRateBps: 12.5,
  yearsToMaturity: 40,
  zeta: true,
  alpha: 1,
};

function sampleBond(bondId: string): BondTerms {
  const row = SAMPLE_BONDS.find((bond) => bond.bondId === bondId);
  if (row === undefined) throw new Error(`${bondId} must exist`);
  return row;
}

function freezeBond(terms: BondTerms): BondTerms {
  return Object.freeze({ ...terms });
}

describe('D02 reference solution', () => {
  it('derives the sample bonds, coupon totals and cash-flow schedules', () => {
    expect(SAMPLE_BONDS).toHaveLength(6);
    expect(new Set(SAMPLE_BONDS.map((bond) => bond.bondId)).size).toBe(6);
    expect(SAMPLE_BONDS.map((bond) => bond.bondId)).toEqual([
      'AB-101',
      'AB-102',
      'AB-103',
      'AB-104',
      'AB-105',
      'AB-106',
    ]);
    for (const bond of SAMPLE_BONDS) {
      expect(bond.bondId).toMatch(BOND_ID_PATTERN);
      expect(bond.issuerId).toMatch(ISSUER_ID_PATTERN);
      expect(isCouponFrequency(bond.frequency)).toBe(true);
      expect(isCreditTier(bond.creditTier)).toBe(true);
      expect(Number.isInteger(bond.faceUnits)).toBe(true);
      expect(bond.faceUnits).toBeGreaterThanOrEqual(100);
      expect(bond.faceUnits).toBeLessThanOrEqual(100000);
      expect(Number.isInteger(bond.couponRateBps)).toBe(true);
      expect(bond.couponRateBps).toBeGreaterThanOrEqual(0);
      expect(bond.couponRateBps).toBeLessThanOrEqual(2000);
      expect(Number.isInteger(bond.yearsToMaturity)).toBe(true);
      expect(bond.yearsToMaturity).toBeGreaterThanOrEqual(1);
      expect(bond.yearsToMaturity).toBeLessThanOrEqual(30);
    }

    expect(
      SAMPLE_BONDS.map((bond) => bond.yearsToMaturity * periodsPerYear(bond.frequency)),
    ).toEqual([4, 6, 8, 2, 4, 4]);
    expect(SAMPLE_BONDS.map(couponPerPeriodUnits)).toEqual([40, 30, 40, 0, 37, 14]);
    expect(
      SAMPLE_BONDS.map(
        (bond) =>
          couponPerPeriodUnits(bond) *
          bond.yearsToMaturity *
          periodsPerYear(bond.frequency),
      ),
    ).toEqual([160, 180, 320, 0, 148, 56]);
    expect(
      SAMPLE_BONDS.reduce(
        (sum, bond) =>
          sum +
          couponPerPeriodUnits(bond) *
            bond.yearsToMaturity *
            periodsPerYear(bond.frequency),
        0,
      ),
    ).toBe(864);
    expect(SAMPLE_BONDS.map((bond) => buildCashFlows(bond).length)).toEqual([4, 6, 8, 2, 4, 4]);
    expect(
      SAMPLE_BONDS.map((bond) =>
        buildCashFlows(bond).reduce((sum, flow) => sum + flow.totalUnits, 0),
      ),
    ).toEqual([1160, 1180, 2320, 500, 1648, 856]);
    expect(
      SAMPLE_BONDS.reduce(
        (sum, bond) =>
          sum + buildCashFlows(bond).reduce((inner, flow) => inner + flow.totalUnits, 0),
        0,
      ),
    ).toBe(7664);

    const flows101 = buildCashFlows(sampleBond('AB-101'));
    expect(flows101[0]).toEqual({
      period: 1,
      couponUnits: 40,
      principalUnits: 0,
      totalUnits: 40,
    });
    expect(flows101[3]).toEqual({
      period: 4,
      couponUnits: 40,
      principalUnits: 1000,
      totalUnits: 1040,
    });
    expect(buildCashFlows(sampleBond('AB-104'))).toEqual([
      { period: 1, couponUnits: 0, principalUnits: 0, totalUnits: 0 },
      { period: 2, couponUnits: 0, principalUnits: 500, totalUnits: 500 },
    ]);
  });

  it('parses valid bond terms with normalization and rejects the invalid sample in order', () => {
    const valid = parseBondTerms(RAW_VALID_BOND);
    expect(valid).toEqual({
      ok: true,
      terms: {
        bondId: 'AB-107',
        issuerId: 'IS-2030',
        frequency: 'quarterly',
        creditTier: 'seasoned',
        faceUnits: 1200,
        couponRateBps: 450,
        yearsToMaturity: 2,
      },
    });

    const invalid = parseBondTerms(RAW_INVALID_BOND);
    expect(invalid.ok).toBe(false);
    if (invalid.ok) throw new Error('the invalid sample must fail');
    expect(invalid.errors).toHaveLength(8);
    expect(invalid.errors).toEqual([
      { path: 'bondId', code: 'invalid-id' },
      { path: 'frequency', code: 'invalid-type' },
      { path: 'creditTier', code: 'invalid-option' },
      { path: 'faceUnits', code: 'out-of-range' },
      { path: 'couponRateBps', code: 'not-integer' },
      { path: 'yearsToMaturity', code: 'out-of-range' },
      { path: 'alpha', code: 'unknown-key' },
      { path: 'zeta', code: 'unknown-key' },
    ]);

    expect(parseBondTerms(null)).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseBondTerms([])).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseBondTerms(new Date(0))).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseBondTerms(new Map())).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    class BondBox {
      readonly bondId = 'AB-999';
    }
    expect(parseBondTerms(new BondBox())).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseBondTerms({})).toEqual({
      ok: false,
      errors: [
        { path: 'bondId', code: 'missing-field' },
        { path: 'issuerId', code: 'missing-field' },
        { path: 'frequency', code: 'missing-field' },
        { path: 'creditTier', code: 'missing-field' },
        { path: 'faceUnits', code: 'missing-field' },
        { path: 'couponRateBps', code: 'missing-field' },
        { path: 'yearsToMaturity', code: 'missing-field' },
      ],
    });
    expect(
      parseBondTerms({
        bondId: 5,
        issuerId: 'bad-issuer',
        frequency: 'monthly',
        creditTier: 'gold',
        faceUnits: Number.NaN,
        couponRateBps: Number.POSITIVE_INFINITY,
        yearsToMaturity: '4',
        extra: true,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'bondId', code: 'invalid-type' },
        { path: 'issuerId', code: 'invalid-id' },
        { path: 'frequency', code: 'invalid-option' },
        { path: 'creditTier', code: 'invalid-option' },
        { path: 'faceUnits', code: 'invalid-type' },
        { path: 'couponRateBps', code: 'invalid-type' },
        { path: 'yearsToMaturity', code: 'invalid-type' },
        { path: 'extra', code: 'unknown-key' },
      ],
    });
    expect(
      parseBondTerms({
        bondId: 'AB-200',
        issuerId: 'IS-2000',
        frequency: 'annual',
        creditTier: 'prime',
        faceUnits: 100,
        couponRateBps: 0,
        yearsToMaturity: 1,
      }),
    ).toEqual({
      ok: true,
      terms: {
        bondId: 'AB-200',
        issuerId: 'IS-2000',
        frequency: 'annual',
        creditTier: 'prime',
        faceUnits: 100,
        couponRateBps: 0,
        yearsToMaturity: 1,
      },
    });
    expect(
      parseBondTerms({
        bondId: 'AB-201',
        issuerId: 'IS-2001',
        frequency: 'quarterly',
        creditTier: 'speculative',
        faceUnits: 100000,
        couponRateBps: 2000,
        yearsToMaturity: 30,
      }),
    ).toEqual({
      ok: true,
      terms: {
        bondId: 'AB-201',
        issuerId: 'IS-2001',
        frequency: 'quarterly',
        creditTier: 'speculative',
        faceUnits: 100000,
        couponRateBps: 2000,
        yearsToMaturity: 30,
      },
    });
    expect(
      parseBondTerms({
        bondId: 'AB-202',
        issuerId: 'IS-2002',
        frequency: 'annual',
        creditTier: 'prime',
        faceUnits: 99,
        couponRateBps: 2001,
        yearsToMaturity: 31,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'faceUnits', code: 'out-of-range' },
        { path: 'couponRateBps', code: 'out-of-range' },
        { path: 'yearsToMaturity', code: 'out-of-range' },
      ],
    });
    expect(
      parseBondTerms({
        bondId: 'AB-203',
        issuerId: 'IS-2003',
        frequency: 'annual',
        creditTier: 'prime',
        faceUnits: 100000.5,
        couponRateBps: -1,
        yearsToMaturity: 0,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'faceUnits', code: 'not-integer' },
        { path: 'couponRateBps', code: 'out-of-range' },
        { path: 'yearsToMaturity', code: 'out-of-range' },
      ],
    });
    expect(
      parseBondTerms({
        zeta: 1,
        bondId: 'AB-300',
        middle: true,
        issuerId: 'IS-3000',
        alpha: 2,
        frequency: 'annual',
        creditTier: 'prime',
        faceUnits: 100,
        couponRateBps: 0,
        yearsToMaturity: 1,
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
      parseBondTerms({
        bondId: 'AB-301',
        issuerId: undefined,
        frequency: 'annual',
        creditTier: 'prime',
        faceUnits: 100,
        couponRateBps: 0,
        yearsToMaturity: 1,
      }),
    ).toEqual({
      ok: false,
      errors: [{ path: 'issuerId', code: 'missing-field' }],
    });
  });

  it('computes period yields, discount factors and present values', () => {
    expect(periodsPerYear('annual')).toBe(1);
    expect(periodsPerYear('semiannual')).toBe(2);
    expect(periodsPerYear('quarterly')).toBe(4);
    expect(creditSpreadBps('prime')).toBe(25);
    expect(creditSpreadBps('seasoned')).toBe(75);
    expect(creditSpreadBps('speculative')).toBe(160);
    expect(SAMPLE_BONDS.map(couponPerPeriodUnits)).toEqual([40, 30, 40, 0, 37, 14]);
    expect(
      SAMPLE_BONDS.map((bond) => periodYieldBps(bond, BASE_MARKET_YIELD_BPS)),
    ).toEqual([475, 262, 152, 525, 237, 131]);
    expect(discountFactorTenThousandths(1, 152)).toBe(9848);
    expect(discountFactorTenThousandths(8, 152)).toBe(8784);
    expect(discountFactorTenThousandths(100, 500)).toBe(1000);
    expect(presentValueUnits([], 100)).toBe(0);

    const frozen = freezeBond(sampleBond('AB-103'));
    expect(periodYieldBps(frozen, BASE_MARKET_YIELD_BPS)).toBe(152);
    expect(buildCashFlows(frozen)).toHaveLength(8);
    expect(frozen).toEqual(sampleBond('AB-103'));

    const baseValuations = valuePortfolio(SAMPLE_BONDS, BASE_MARKET_YIELD_BPS);
    const upValuations = valuePortfolio(SAMPLE_BONDS, BASE_MARKET_YIELD_BPS + 100);
    expect(baseValuations.map((valuation) => valuation.presentValueUnits)).toEqual([
      950, 1004, 2050, 447, 1496, 810,
    ]);
    expect(upValuations.map((valuation) => valuation.presentValueUnits)).toEqual([
      905, 972, 2008, 437, 1462, 802,
    ]);
    expect(
      baseValuations.reduce((sum, valuation) => sum + valuation.presentValueUnits, 0),
    ).toBe(6757);
    expect(
      upValuations.reduce((sum, valuation) => sum + valuation.presentValueUnits, 0),
    ).toBe(6586);
    expect(baseValuations.map((valuation) => valuation.undiscountedUnits)).toEqual([
      1160, 1180, 2320, 500, 1648, 856,
    ]);

    const ab103 = valueBond(sampleBond('AB-103'), BASE_MARKET_YIELD_BPS);
    expect(ab103.periodYieldBps).toBe(152);
    expect(ab103.cashFlows).toHaveLength(8);
    expect(ab103.cashFlows[7]).toEqual({
      period: 8,
      couponUnits: 40,
      principalUnits: 2000,
      totalUnits: 2040,
    });
    expect(ab103.presentValueUnits).toBe(2050);
    const ab103Up = valueBond(sampleBond('AB-103'), BASE_MARKET_YIELD_BPS + 100);
    expect(ab103Up.periodYieldBps).toBe(177);
    expect(ab103Up.presentValueUnits).toBe(2008);
  });

  it('computes the duration in years of the linear discount factor', () => {
    expect(durationMilliYears([], 100, 1)).toBe(0);

    const baseValuations = valuePortfolio(SAMPLE_BONDS, BASE_MARKET_YIELD_BPS);
    // floor(1000 * yearWeighted / PV): 4400/950, 3315/1004, 4360/2050, 1000/447, 3185/1496, 835/810.
    expect(baseValuations.map((valuation) => valuation.durationMilliYears)).toEqual([
      4631, 3301, 2126, 2237, 2129, 1030,
    ]);

    const frozenFlows = Object.freeze(
      buildCashFlows(sampleBond('AB-103')).map((flow) => Object.freeze({ ...flow })),
    );
    expect(presentValueUnits(frozenFlows, 152)).toBe(2050);
    expect(durationMilliYears(frozenFlows, 152, 4)).toBe(2126);
  });

  it('agrees with the value that a +100 basis-point change removes', () => {
    // Before floors: sum((t / m) * CF) over the sample is 17095 and PV is 6757.
    const yearWeighted = SAMPLE_BONDS.flatMap((bond) =>
      buildCashFlows(bond).map(
        (flow) => (flow.period * flow.totalUnits) / periodsPerYear(bond.frequency),
      ),
    ).reduce((sum, value) => sum + value, 0);
    expect(yearWeighted).toBe(17095);
    const total = (marketYield: number): number =>
      portfolioSummary(valuePortfolio(SAMPLE_BONDS, marketYield)).totalPresentValueUnits;
    const base = total(BASE_MARKET_YIELD_BPS);
    expect(yearWeighted / base).toBeCloseTo(2.53, 3);
    // D * PV * 0.01 = 170.95 units. The rounded engine loses 171 units.
    expect((yearWeighted / base) * base * 0.01).toBeCloseTo(170.95, 10);
    expect(base - total(BASE_MARKET_YIELD_BPS + 100)).toBe(171);
  });

  it('gives a flow at the factor floor no weight', () => {
    const flows: readonly CashFlow[] = [
      { period: 1, couponUnits: 100, principalUnits: 0, totalUnits: 100 },
      { period: 30, couponUnits: 100, principalUnits: 1000, totalUnits: 1100 },
    ];
    // Period yield 300: factors 9700 and max(10000 - 9000, 1000) = 1000, at the floor.
    // PV = 97 + 110 = 207. Only the first flow reacts: floor(1 * 100 * 1000 / 207) = 483.
    expect(presentValueUnits(flows, 300)).toBe(207);
    expect(durationMilliYears(flows, 300, 1)).toBe(483);
    // The floored flow keeps its value when the yield rises, so the loss is 1 unit for +100 bps.
    expect(presentValueUnits(flows, 400)).toBe(206);
    // Every flow at the floor: the value does not react and the duration is 0.
    expect(durationMilliYears(flows, 9500, 1)).toBe(0);
  });

  it('classifies prices and summarizes the sample portfolio', () => {
    expect(priceClass(1001, 1000)).toBe('premium');
    expect(priceClass(1000, 1000)).toBe('par');
    expect(priceClass(999, 1000)).toBe('discount');

    const valuations = valuePortfolio(SAMPLE_BONDS, BASE_MARKET_YIELD_BPS);
    expect(valuations.map((valuation) => valuation.terms.bondId)).toEqual([
      'AB-101',
      'AB-102',
      'AB-103',
      'AB-104',
      'AB-105',
      'AB-106',
    ]);
    expect(valuations.map((valuation) => valuation.priceClass)).toEqual([
      'discount',
      'premium',
      'premium',
      'discount',
      'discount',
      'premium',
    ]);
    expect(portfolioSummary(valuations)).toEqual({
      bondCount: 6,
      frequencyCounts: { annual: 2, semiannual: 2, quarterly: 2 },
      tierCounts: { prime: 2, seasoned: 3, speculative: 1 },
      priceClassCounts: { premium: 3, par: 0, discount: 3 },
      totalFaceUnits: 6800,
      totalUndiscountedUnits: 7664,
      totalPresentValueUnits: 6757,
      weightedDurationMilliYears: 2529,
    });
    expect(portfolioSummary([])).toEqual({
      bondCount: 0,
      frequencyCounts: { annual: 0, semiannual: 0, quarterly: 0 },
      tierCounts: { prime: 0, seasoned: 0, speculative: 0 },
      priceClassCounts: { premium: 0, par: 0, discount: 0 },
      totalFaceUnits: 0,
      totalUndiscountedUnits: 0,
      totalPresentValueUnits: 0,
      weightedDurationMilliYears: 0,
    });
  });

  it('is pure, preserves frozen inputs and supports the +100 bps scenario', () => {
    const bonds = Object.freeze(SAMPLE_BONDS.map(freezeBond));
    const first = valuePortfolio(bonds, BASE_MARKET_YIELD_BPS);
    const second = valuePortfolio(bonds, BASE_MARKET_YIELD_BPS);
    expect(second).toEqual(first);
    expect(JSON.stringify(second)).toBe(JSON.stringify(first));
    expect(Object.isFrozen(bonds)).toBe(true);
    expect(Object.isFrozen(bonds[0])).toBe(true);
    expect(bonds).toEqual(SAMPLE_BONDS);

    const firstFrozen = Object.freeze(first.map((valuation) => Object.freeze({ ...valuation })));
    expect(portfolioSummary(firstFrozen)).toEqual(portfolioSummary(first));

    const baseTotal = portfolioSummary(first).totalPresentValueUnits;
    const upSummary = portfolioSummary(valuePortfolio(bonds, BASE_MARKET_YIELD_BPS + 100));
    expect(baseTotal).toBe(6757);
    expect(upSummary.totalPresentValueUnits).toBe(6586);
    expect(baseTotal - upSummary.totalPresentValueUnits).toBe(171);

    const extraBond = freezeBond({
      bondId: 'AB-201',
      issuerId: 'IS-2030',
      frequency: 'annual',
      creditTier: 'speculative',
      faceUnits: 2500,
      couponRateBps: 0,
      yearsToMaturity: 1,
    });
    const extra = valueBond(extraBond, BASE_MARKET_YIELD_BPS);
    expect(extra.periodYieldBps).toBe(610);
    expect(extra.presentValueUnits).toBe(2347);
    expect(extra.priceClass).toBe('discount');
    expect(extra.durationMilliYears).toBe(1065);
    expect(extraBond).toEqual({
      bondId: 'AB-201',
      issuerId: 'IS-2030',
      frequency: 'annual',
      creditTier: 'speculative',
      faceUnits: 2500,
      couponRateBps: 0,
      yearsToMaturity: 1,
    });
  });

  it('is deterministic on repeated calls and derives the ten pinned answers', () => {
    const baseValuations = valuePortfolio(SAMPLE_BONDS, BASE_MARKET_YIELD_BPS);
    const upValuations = valuePortfolio(SAMPLE_BONDS, BASE_MARKET_YIELD_BPS + 100);
    const summary = portfolioSummary(baseValuations);
    const invalid = parseBondTerms(RAW_INVALID_BOND);
    if (invalid.ok) throw new Error('the invalid sample must fail');
    const valid = parseBondTerms(RAW_VALID_BOND);
    if (!valid.ok) throw new Error('the valid sample must parse');
    const ab103 = valueBond(sampleBond('AB-103'), BASE_MARKET_YIELD_BPS);
    const ab103Up = valueBond(sampleBond('AB-103'), BASE_MARKET_YIELD_BPS + 100);
    const baseTotal = summary.totalPresentValueUnits;
    const upTotal = portfolioSummary(upValuations).totalPresentValueUnits;

    const answers = {
      'd02-sample-bond-count': String(SAMPLE_BONDS.length),
      'd02-invalid-issue-count': String(invalid.errors.length),
      'd02-period-count-sequence': SAMPLE_BONDS.map((bond) =>
        String(bond.yearsToMaturity * periodsPerYear(bond.frequency)),
      ).join(','),
      'd02-total-coupon-units': String(
        SAMPLE_BONDS.reduce(
          (sum, bond) =>
            sum +
            couponPerPeriodUnits(bond) *
              bond.yearsToMaturity *
              periodsPerYear(bond.frequency),
          0,
        ),
      ),
      'd02-ab-103-present-value-base': String(ab103.presentValueUnits),
      'd02-ab-103-present-value-up100': String(ab103Up.presentValueUnits),
      'd02-price-class-sequence': baseValuations
        .map((valuation) => valuation.priceClass)
        .join(','),
      'd02-weighted-modified-duration': String(summary.weightedDurationMilliYears),
      'd02-total-undiscounted-units': String(summary.totalUndiscountedUnits),
      'd02-total-value-drop-up100': String(baseTotal - upTotal),
    };
    expect(valid.terms.bondId).toBe('AB-107');
    expect(valid.terms.issuerId).toBe('IS-2030');
    expect(answers).toEqual({
      'd02-sample-bond-count': '6',
      'd02-invalid-issue-count': '8',
      'd02-period-count-sequence': '4,6,8,2,4,4',
      'd02-total-coupon-units': '864',
      'd02-ab-103-present-value-base': '2050',
      'd02-ab-103-present-value-up100': '2008',
      'd02-price-class-sequence': 'discount,premium,premium,discount,discount,premium',
      'd02-weighted-modified-duration': '2529',
      'd02-total-undiscounted-units': '7664',
      'd02-total-value-drop-up100': '171',
    });
  });
});
