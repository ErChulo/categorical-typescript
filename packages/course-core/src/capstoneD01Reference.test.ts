import { describe, expect, it } from 'vitest';

/**
 * D01 reference solution and independent answer verification.
 *
 * These are synthetic course data and rules for D01 (2026-12-19); they are not real insurance,
 * claims, underwriting, reserve, accounting, tax or legal data or rules, and the units are
 * fictional course units, not money. The test file keeps the reference implementation local so
 * the course core does not export capstone answer code.
 */

type ClaimChannel = 'web' | 'phone' | 'broker';
type CoverageTier = 'basic' | 'extended' | 'catastrophe';
type ReserveBand = 'small' | 'medium' | 'large';
type ClaimStatus =
  | 'intake'
  | 'review'
  | 'approved'
  | 'partial-paid'
  | 'settled'
  | 'closed'
  | 'denied';

type ClaimNotice = {
  readonly claimId: string;
  readonly policyId: string;
  readonly channel: ClaimChannel;
  readonly coverageTier: CoverageTier;
  readonly reportedLagDays: number;
  readonly claimedUnits: number;
};

type ClaimRecord = {
  readonly claimId: string;
  readonly policyId: string;
  readonly channel: ClaimChannel;
  readonly coverageTier: CoverageTier;
  readonly reportedLagDays: number;
  readonly claimedUnits: number;
  readonly reserveUnits: number;
  readonly paidUnits: number;
  readonly status: ClaimStatus;
};

type ClaimAction =
  | { readonly kind: 'start-review' }
  | { readonly kind: 'approve' }
  | { readonly kind: 'deny' }
  | { readonly kind: 'apply-payment'; readonly paymentUnits: number }
  | { readonly kind: 'close' }
  | { readonly kind: 'reopen' };

type PaymentAllocation = {
  readonly deductibleUnits: number;
  readonly reserveUnits: number;
  readonly excessUnits: number;
  readonly appliedUnits: number;
  readonly nextPaidUnits: number;
};

type PaymentInstruction = {
  readonly claimId: string;
  readonly paymentUnits: number;
};

type ClaimStatusCounts = Readonly<Record<ClaimStatus, number>>;

type PipelineSummary = {
  readonly claimCount: number;
  readonly bandCounts: Readonly<Record<ReserveBand, number>>;
  readonly statusCounts: ClaimStatusCounts;
  readonly totalReserveUnits: number;
  readonly totalPayableUnits: number;
  readonly totalPaidUnits: number;
  readonly remainingReserveUnits: number;
  readonly remainingPayableUnits: number;
  readonly settledCount: number;
};

type BatchResult = {
  readonly claims: readonly ClaimRecord[];
  readonly appliedUnits: number;
  readonly excessUnits: number;
  readonly ignoredPaymentCount: number;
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
  | { readonly ok: true; readonly notice: ClaimNotice }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

const CLAIM_ID_PATTERN = /^JR-\d{3}$/;
const POLICY_ID_PATTERN = /^PL-\d{4}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isClaimChannel(value: unknown): value is ClaimChannel {
  return value === 'web' || value === 'phone' || value === 'broker';
}

function isCoverageTier(value: unknown): value is CoverageTier {
  return value === 'basic' || value === 'extended' || value === 'catastrophe';
}

function pushIssue(issues: ParseIssue[], path: string, code: ParseCode): void {
  issues.push({ path, code });
}

function parseClaimNotice(raw: unknown): ParseResult {
  if (!isRecord(raw)) {
    return { ok: false, errors: [{ path: '$', code: 'not-object' }] };
  }
  const issues: ParseIssue[] = [];

  let claimId = '';
  const claimIdValue = raw.claimId;
  if (claimIdValue === undefined) {
    pushIssue(issues, 'claimId', 'missing-field');
  } else if (typeof claimIdValue !== 'string') {
    pushIssue(issues, 'claimId', 'invalid-type');
  } else {
    const normalized = claimIdValue.trim().toUpperCase();
    if (!CLAIM_ID_PATTERN.test(normalized)) {
      pushIssue(issues, 'claimId', 'invalid-id');
    } else {
      claimId = normalized;
    }
  }

  let policyId = '';
  const policyIdValue = raw.policyId;
  if (policyIdValue === undefined) {
    pushIssue(issues, 'policyId', 'missing-field');
  } else if (typeof policyIdValue !== 'string') {
    pushIssue(issues, 'policyId', 'invalid-type');
  } else {
    const normalized = policyIdValue.trim().toUpperCase();
    if (!POLICY_ID_PATTERN.test(normalized)) {
      pushIssue(issues, 'policyId', 'invalid-id');
    } else {
      policyId = normalized;
    }
  }

  let channel: ClaimChannel | null = null;
  const channelValue = raw.channel;
  if (channelValue === undefined) {
    pushIssue(issues, 'channel', 'missing-field');
  } else if (typeof channelValue !== 'string') {
    pushIssue(issues, 'channel', 'invalid-type');
  } else if (!isClaimChannel(channelValue)) {
    pushIssue(issues, 'channel', 'invalid-option');
  } else {
    channel = channelValue;
  }

  let coverageTier: CoverageTier | null = null;
  const tierValue = raw.coverageTier;
  if (tierValue === undefined) {
    pushIssue(issues, 'coverageTier', 'missing-field');
  } else if (typeof tierValue !== 'string') {
    pushIssue(issues, 'coverageTier', 'invalid-type');
  } else if (!isCoverageTier(tierValue)) {
    pushIssue(issues, 'coverageTier', 'invalid-option');
  } else {
    coverageTier = tierValue;
  }

  let reportedLagDays: number | null = null;
  const lagValue = raw.reportedLagDays;
  if (lagValue === undefined) {
    pushIssue(issues, 'reportedLagDays', 'missing-field');
  } else if (typeof lagValue !== 'number' || !Number.isFinite(lagValue)) {
    pushIssue(issues, 'reportedLagDays', 'invalid-type');
  } else if (!Number.isInteger(lagValue)) {
    pushIssue(issues, 'reportedLagDays', 'not-integer');
  } else if (lagValue < 0 || lagValue > 365) {
    pushIssue(issues, 'reportedLagDays', 'out-of-range');
  } else {
    reportedLagDays = lagValue;
  }

  let claimedUnits: number | null = null;
  const claimedValue = raw.claimedUnits;
  if (claimedValue === undefined) {
    pushIssue(issues, 'claimedUnits', 'missing-field');
  } else if (typeof claimedValue !== 'number' || !Number.isFinite(claimedValue)) {
    pushIssue(issues, 'claimedUnits', 'invalid-type');
  } else if (!Number.isInteger(claimedValue)) {
    pushIssue(issues, 'claimedUnits', 'not-integer');
  } else if (claimedValue < 1 || claimedValue > 50000) {
    pushIssue(issues, 'claimedUnits', 'out-of-range');
  } else {
    claimedUnits = claimedValue;
  }

  const known = new Set([
    'claimId',
    'policyId',
    'channel',
    'coverageTier',
    'reportedLagDays',
    'claimedUnits',
  ]);
  const extraKeys = Object.keys(raw)
    .filter((key) => !known.has(key))
    .sort();
  for (const key of extraKeys) {
    pushIssue(issues, key, 'unknown-key');
  }

  if (issues.length > 0) return { ok: false, errors: issues };
  if (
    channel === null ||
    coverageTier === null ||
    reportedLagDays === null ||
    claimedUnits === null
  ) {
    throw new Error('valid notice fields must be present');
  }
  return {
    ok: true,
    notice: {
      claimId,
      policyId,
      channel,
      coverageTier,
      reportedLagDays,
      claimedUnits,
    },
  };
}

function deductibleUnits(tier: CoverageTier): number {
  switch (tier) {
    case 'basic':
      return 100;
    case 'extended':
      return 40;
    case 'catastrophe':
      return 0;
    default:
      return assertNever(tier);
  }
}

function bandFactorPermille(band: ReserveBand): number {
  switch (band) {
    case 'small':
      return 800;
    case 'medium':
      return 1000;
    case 'large':
      return 1200;
    default:
      return assertNever(band);
  }
}

function channelFeeUnits(channel: ClaimChannel): number {
  switch (channel) {
    case 'web':
      return 0;
    case 'phone':
      return 25;
    case 'broker':
      return 40;
    default:
      return assertNever(channel);
  }
}

function claimBand(claimedUnits: number): ReserveBand {
  if (claimedUnits <= 500) return 'small';
  if (claimedUnits <= 2000) return 'medium';
  return 'large';
}

function initialReserveUnits(notice: ClaimNotice): number {
  const deductible = deductibleUnits(notice.coverageTier);
  const base = Math.max(notice.claimedUnits - deductible, 0);
  const factor = bandFactorPermille(claimBand(notice.claimedUnits));
  return Math.floor((base * factor) / 1000) + channelFeeUnits(notice.channel);
}

function toClaimRecord(notice: ClaimNotice): ClaimRecord {
  return {
    ...notice,
    reserveUnits: initialReserveUnits(notice),
    paidUnits: 0,
    status: 'intake',
  };
}

function payableUnits(claim: ClaimRecord): number {
  return deductibleUnits(claim.coverageTier) + claim.reserveUnits;
}

function remainingReserveUnits(claim: ClaimRecord): number {
  const deductible = deductibleUnits(claim.coverageTier);
  const paidTowardReserve = Math.max(claim.paidUnits - deductible, 0);
  return Math.max(claim.reserveUnits - paidTowardReserve, 0);
}

function remainingPayableUnits(claim: ClaimRecord): number {
  return Math.max(payableUnits(claim) - claim.paidUnits, 0);
}

function allocatePayment(claim: ClaimRecord, paymentUnits: number): PaymentAllocation {
  if (!Number.isInteger(paymentUnits) || paymentUnits <= 0) {
    return {
      deductibleUnits: 0,
      reserveUnits: 0,
      excessUnits: 0,
      appliedUnits: 0,
      nextPaidUnits: claim.paidUnits,
    };
  }
  const deductible = deductibleUnits(claim.coverageTier);
  const deductibleRemaining = Math.max(deductible - claim.paidUnits, 0);
  const toDeductible = Math.min(paymentUnits, deductibleRemaining);
  const afterDeductible = paymentUnits - toDeductible;
  const reserveRemaining = remainingReserveUnits(claim);
  const toReserve = Math.min(afterDeductible, reserveRemaining);
  const excess = afterDeductible - toReserve;
  const applied = toDeductible + toReserve;
  return {
    deductibleUnits: toDeductible,
    reserveUnits: toReserve,
    excessUnits: excess,
    appliedUnits: applied,
    nextPaidUnits: claim.paidUnits + applied,
  };
}

function reduceClaim(claim: ClaimRecord, action: ClaimAction): ClaimRecord {
  switch (action.kind) {
    case 'start-review':
      return claim.status === 'intake' ? { ...claim, status: 'review' } : claim;
    case 'approve':
      return claim.status === 'review' ? { ...claim, status: 'approved' } : claim;
    case 'deny':
      return claim.status === 'intake' || claim.status === 'review'
        ? { ...claim, status: 'denied' }
        : claim;
    case 'apply-payment': {
      if (claim.status !== 'approved' && claim.status !== 'partial-paid') return claim;
      const allocation = allocatePayment(claim, action.paymentUnits);
      if (allocation.appliedUnits === 0) return claim;
      return {
        ...claim,
        paidUnits: allocation.nextPaidUnits,
        status:
          allocation.nextPaidUnits >= payableUnits(claim) ? 'settled' : 'partial-paid',
      };
    }
    case 'close':
      return claim.status === 'settled' ? { ...claim, status: 'closed' } : claim;
    case 'reopen':
      return claim.status === 'closed' || claim.status === 'denied'
        ? { ...claim, status: 'review' }
        : claim;
    default:
      return assertNever(action);
  }
}

function processPayments(
  claims: readonly ClaimRecord[],
  payments: readonly PaymentInstruction[],
): BatchResult {
  let current = [...claims];
  let appliedUnits = 0;
  let excessUnits = 0;
  let ignoredPaymentCount = 0;

  for (const payment of payments) {
    const index = current.findIndex((claim) => claim.claimId === payment.claimId);
    if (index < 0) {
      ignoredPaymentCount += 1;
      continue;
    }
    const claim = current[index];
    if (claim === undefined) {
      ignoredPaymentCount += 1;
      continue;
    }
    if (claim.status !== 'approved' && claim.status !== 'partial-paid') {
      ignoredPaymentCount += 1;
      continue;
    }
    const allocation = allocatePayment(claim, payment.paymentUnits);
    if (allocation.appliedUnits === 0) {
      ignoredPaymentCount += 1;
      continue;
    }
    const updated = reduceClaim(claim, {
      kind: 'apply-payment',
      paymentUnits: payment.paymentUnits,
    });
    if (updated === claim) {
      ignoredPaymentCount += 1;
      continue;
    }
    current = current.map((item, position) => (position === index ? updated : item));
    appliedUnits += allocation.appliedUnits;
    excessUnits += allocation.excessUnits;
  }

  return { claims: current, appliedUnits, excessUnits, ignoredPaymentCount };
}

function emptyStatusCounts(): Record<ClaimStatus, number> {
  return {
    intake: 0,
    review: 0,
    approved: 0,
    'partial-paid': 0,
    settled: 0,
    closed: 0,
    denied: 0,
  };
}

function pipelineSummary(claims: readonly ClaimRecord[]): PipelineSummary {
  const bandCounts: Record<ReserveBand, number> = { small: 0, medium: 0, large: 0 };
  const statusCounts = emptyStatusCounts();
  let totalReserveUnits = 0;
  let totalPayable = 0;
  let totalPaidUnits = 0;
  let remainingReserve = 0;
  let remainingPayable = 0;
  let settledCount = 0;

  for (const claim of claims) {
    bandCounts[claimBand(claim.claimedUnits)] += 1;
    statusCounts[claim.status] += 1;
    totalReserveUnits += claim.reserveUnits;
    totalPayable += payableUnits(claim);
    totalPaidUnits += claim.paidUnits;
    remainingReserve += remainingReserveUnits(claim);
    remainingPayable += remainingPayableUnits(claim);
    if (claim.status === 'settled' || claim.status === 'closed') settledCount += 1;
  }

  return {
    claimCount: claims.length,
    bandCounts,
    statusCounts,
    totalReserveUnits,
    totalPayableUnits: totalPayable,
    totalPaidUnits,
    remainingReserveUnits: remainingReserve,
    remainingPayableUnits: remainingPayable,
    settledCount,
  };
}

const SAMPLE_NOTICES: readonly ClaimNotice[] = [
  {
    claimId: 'JR-101',
    policyId: 'PL-2026',
    channel: 'web',
    coverageTier: 'basic',
    reportedLagDays: 3,
    claimedUnits: 400,
  },
  {
    claimId: 'JR-102',
    policyId: 'PL-2026',
    channel: 'phone',
    coverageTier: 'extended',
    reportedLagDays: 12,
    claimedUnits: 900,
  },
  {
    claimId: 'JR-103',
    policyId: 'PL-2027',
    channel: 'broker',
    coverageTier: 'catastrophe',
    reportedLagDays: 45,
    claimedUnits: 1500,
  },
  {
    claimId: 'JR-104',
    policyId: 'PL-2027',
    channel: 'web',
    coverageTier: 'extended',
    reportedLagDays: 1,
    claimedUnits: 2600,
  },
  {
    claimId: 'JR-105',
    policyId: 'PL-2028',
    channel: 'broker',
    coverageTier: 'basic',
    reportedLagDays: 120,
    claimedUnits: 650,
  },
  {
    claimId: 'JR-106',
    policyId: 'PL-2028',
    channel: 'phone',
    coverageTier: 'basic',
    reportedLagDays: 7,
    claimedUnits: 500,
  },
];

const SAMPLE_PAYMENTS: readonly PaymentInstruction[] = [
  { claimId: 'JR-101', paymentUnits: 150 },
  { claimId: 'JR-102', paymentUnits: 1000 },
  { claimId: 'JR-103', paymentUnits: 500 },
  { claimId: 'JR-104', paymentUnits: 3200 },
  { claimId: 'JR-105', paymentUnits: 100 },
  { claimId: 'JR-106', paymentUnits: 500 },
];

const RAW_VALID_NOTICE: unknown = {
  claimId: '  jr-107  ',
  policyId: ' pl-2030 ',
  channel: 'broker',
  coverageTier: 'extended',
  reportedLagDays: 10,
  claimedUnits: 750,
};

const RAW_INVALID_NOTICE: unknown = {
  claimId: '  ',
  policyId: 'PL-2026',
  channel: 7,
  coverageTier: 'platinum',
  reportedLagDays: 12.5,
  claimedUnits: 60000,
  zeta: true,
  alpha: 1,
};

function approvedClaims(notices: readonly ClaimNotice[]): readonly ClaimRecord[] {
  return notices.map((notice) => {
    const review = reduceClaim(toClaimRecord(notice), { kind: 'start-review' });
    return reduceClaim(review, { kind: 'approve' });
  });
}

function freezeClaim(claim: ClaimRecord): ClaimRecord {
  return Object.freeze({ ...claim });
}

describe('D01 reference solution', () => {
  it('derives the sample notices, bands and initial reserve totals', () => {
    expect(SAMPLE_NOTICES).toHaveLength(6);
    expect(new Set(SAMPLE_NOTICES.map((notice) => notice.claimId)).size).toBe(6);
    expect(SAMPLE_NOTICES.map((notice) => notice.claimId)).toEqual([
      'JR-101',
      'JR-102',
      'JR-103',
      'JR-104',
      'JR-105',
      'JR-106',
    ]);
    for (const notice of SAMPLE_NOTICES) {
      expect(notice.claimId).toMatch(CLAIM_ID_PATTERN);
      expect(notice.policyId).toMatch(POLICY_ID_PATTERN);
      expect(Number.isInteger(notice.reportedLagDays)).toBe(true);
      expect(notice.reportedLagDays).toBeGreaterThanOrEqual(0);
      expect(notice.reportedLagDays).toBeLessThanOrEqual(365);
      expect(Number.isInteger(notice.claimedUnits)).toBe(true);
      expect(notice.claimedUnits).toBeGreaterThanOrEqual(1);
      expect(notice.claimedUnits).toBeLessThanOrEqual(50000);
      expect(isClaimChannel(notice.channel)).toBe(true);
      expect(isCoverageTier(notice.coverageTier)).toBe(true);
    }
    expect(SAMPLE_NOTICES.map((notice) => claimBand(notice.claimedUnits))).toEqual([
      'small',
      'medium',
      'medium',
      'large',
      'medium',
      'small',
    ]);
    expect(SAMPLE_NOTICES.map((notice) => initialReserveUnits(notice))).toEqual([
      240, 885, 1540, 3072, 590, 345,
    ]);
    expect(SAMPLE_NOTICES.reduce((sum, notice) => sum + initialReserveUnits(notice), 0)).toBe(
      6672,
    );
    const summary = pipelineSummary(SAMPLE_NOTICES.map(toClaimRecord));
    expect(summary.claimCount).toBe(6);
    expect(summary.bandCounts).toEqual({ small: 2, medium: 3, large: 1 });
    expect(summary.statusCounts.intake).toBe(6);
    expect(summary.totalReserveUnits).toBe(6672);
    expect(summary.totalPayableUnits).toBe(7052);
    expect(summary.totalPaidUnits).toBe(0);
    expect(summary.remainingReserveUnits).toBe(6672);
    expect(summary.remainingPayableUnits).toBe(7052);
    expect(summary.settledCount).toBe(0);
  });

  it('parses valid notices with normalization and rejects the invalid sample in order', () => {
    const valid = parseClaimNotice(RAW_VALID_NOTICE);
    expect(valid).toEqual({
      ok: true,
      notice: {
        claimId: 'JR-107',
        policyId: 'PL-2030',
        channel: 'broker',
        coverageTier: 'extended',
        reportedLagDays: 10,
        claimedUnits: 750,
      },
    });

    const invalid = parseClaimNotice(RAW_INVALID_NOTICE);
    expect(invalid.ok).toBe(false);
    if (invalid.ok) throw new Error('the invalid sample must fail');
    expect(invalid.errors).toHaveLength(7);
    expect(invalid.errors).toEqual([
      { path: 'claimId', code: 'invalid-id' },
      { path: 'channel', code: 'invalid-type' },
      { path: 'coverageTier', code: 'invalid-option' },
      { path: 'reportedLagDays', code: 'not-integer' },
      { path: 'claimedUnits', code: 'out-of-range' },
      { path: 'alpha', code: 'unknown-key' },
      { path: 'zeta', code: 'unknown-key' },
    ]);

    expect(parseClaimNotice(null)).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseClaimNotice([])).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseClaimNotice(new Date(0))).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseClaimNotice(new Map())).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    class NoticeBox {
      readonly claimId = 'JR-999';
    }
    expect(parseClaimNotice(new NoticeBox())).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseClaimNotice({})).toEqual({
      ok: false,
      errors: [
        { path: 'claimId', code: 'missing-field' },
        { path: 'policyId', code: 'missing-field' },
        { path: 'channel', code: 'missing-field' },
        { path: 'coverageTier', code: 'missing-field' },
        { path: 'reportedLagDays', code: 'missing-field' },
        { path: 'claimedUnits', code: 'missing-field' },
      ],
    });
    expect(
      parseClaimNotice({
        claimId: 5,
        policyId: 'bad-policy',
        channel: 'fax',
        coverageTier: 'gold',
        reportedLagDays: Number.NaN,
        claimedUnits: Number.POSITIVE_INFINITY,
        extra: true,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'claimId', code: 'invalid-type' },
        { path: 'policyId', code: 'invalid-id' },
        { path: 'channel', code: 'invalid-option' },
        { path: 'coverageTier', code: 'invalid-option' },
        { path: 'reportedLagDays', code: 'invalid-type' },
        { path: 'claimedUnits', code: 'invalid-type' },
        { path: 'extra', code: 'unknown-key' },
      ],
    });
    expect(
      parseClaimNotice({
        claimId: 'JR-200',
        policyId: 'PL-2000',
        channel: 'web',
        coverageTier: 'basic',
        reportedLagDays: 0,
        claimedUnits: 1,
      }),
    ).toEqual({
      ok: true,
      notice: {
        claimId: 'JR-200',
        policyId: 'PL-2000',
        channel: 'web',
        coverageTier: 'basic',
        reportedLagDays: 0,
        claimedUnits: 1,
      },
    });
    expect(
      parseClaimNotice({
        claimId: 'JR-201',
        policyId: 'PL-2001',
        channel: 'phone',
        coverageTier: 'catastrophe',
        reportedLagDays: 365,
        claimedUnits: 50000,
      }),
    ).toEqual({
      ok: true,
      notice: {
        claimId: 'JR-201',
        policyId: 'PL-2001',
        channel: 'phone',
        coverageTier: 'catastrophe',
        reportedLagDays: 365,
        claimedUnits: 50000,
      },
    });
    expect(
      parseClaimNotice({
        claimId: 'JR-202',
        policyId: 'PL-2002',
        channel: 'web',
        coverageTier: 'extended',
        reportedLagDays: -1,
        claimedUnits: 0,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'reportedLagDays', code: 'out-of-range' },
        { path: 'claimedUnits', code: 'out-of-range' },
      ],
    });
    expect(
      parseClaimNotice({
        claimId: 'JR-203',
        policyId: 'PL-2003',
        channel: 'web',
        coverageTier: 'extended',
        reportedLagDays: 1.5,
        claimedUnits: 2.5,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'reportedLagDays', code: 'not-integer' },
        { path: 'claimedUnits', code: 'not-integer' },
      ],
    });
  });

  it('allocates payments across the deductible and reserve and reports excess', () => {
    expect(deductibleUnits('basic')).toBe(100);
    expect(deductibleUnits('extended')).toBe(40);
    expect(deductibleUnits('catastrophe')).toBe(0);
    expect(bandFactorPermille('small')).toBe(800);
    expect(bandFactorPermille('medium')).toBe(1000);
    expect(bandFactorPermille('large')).toBe(1200);
    expect(channelFeeUnits('web')).toBe(0);
    expect(channelFeeUnits('phone')).toBe(25);
    expect(channelFeeUnits('broker')).toBe(40);
    expect(claimBand(500)).toBe('small');
    expect(claimBand(501)).toBe('medium');
    expect(claimBand(2000)).toBe('medium');
    expect(claimBand(2001)).toBe('large');

    const approved = approvedClaims(SAMPLE_NOTICES);
    const jr102 = approved[1];
    const jr104 = approved[3];
    if (jr102 === undefined || jr104 === undefined) throw new Error('sample rows must exist');
    expect(payableUnits(jr102)).toBe(925);
    expect(remainingReserveUnits(jr102)).toBe(885);
    expect(payableUnits(jr104)).toBe(3112);
    expect(remainingReserveUnits(jr104)).toBe(3072);

    expect(allocatePayment(jr102, 1000)).toEqual({
      deductibleUnits: 40,
      reserveUnits: 885,
      excessUnits: 75,
      appliedUnits: 925,
      nextPaidUnits: 925,
    });
    expect(allocatePayment(jr104, 3200)).toEqual({
      deductibleUnits: 40,
      reserveUnits: 3072,
      excessUnits: 88,
      appliedUnits: 3112,
      nextPaidUnits: 3112,
    });
    expect(allocatePayment(jr102, 0)).toEqual({
      deductibleUnits: 0,
      reserveUnits: 0,
      excessUnits: 0,
      appliedUnits: 0,
      nextPaidUnits: 0,
    });
    expect(allocatePayment(jr102, 10.5)).toEqual({
      deductibleUnits: 0,
      reserveUnits: 0,
      excessUnits: 0,
      appliedUnits: 0,
      nextPaidUnits: 0,
    });

    const partial = reduceClaim(jr101(approved), { kind: 'apply-payment', paymentUnits: 150 });
    expect(partial.paidUnits).toBe(150);
    expect(partial.status).toBe('partial-paid');
    expect(remainingReserveUnits(partial)).toBe(190);
    expect(remainingPayableUnits(partial)).toBe(190);
    const belowDeductible = reduceClaim(jr101(approved), {
      kind: 'apply-payment',
      paymentUnits: 20,
    });
    expect(allocatePayment(jr101(approved), 20)).toEqual({
      deductibleUnits: 20,
      reserveUnits: 0,
      excessUnits: 0,
      appliedUnits: 20,
      nextPaidUnits: 20,
    });
    expect(belowDeductible.status).toBe('partial-paid');
    expect(belowDeductible.paidUnits).toBe(20);
    expect(remainingReserveUnits(belowDeductible)).toBe(240);
    expect(remainingPayableUnits(belowDeductible)).toBe(320);
    const settled = reduceClaim(partial, { kind: 'apply-payment', paymentUnits: 190 });
    expect(settled.paidUnits).toBe(340);
    expect(settled.status).toBe('settled');
    expect(remainingPayableUnits(settled)).toBe(0);
  });

  it('reduces claim actions with exhaustive guards, immutability and no-op identity', () => {
    const frozen = freezeClaim(toClaimRecord(SAMPLE_NOTICES[0]!));
    expect(reduceClaim(frozen, { kind: 'approve' })).toBe(frozen);
    expect(reduceClaim(frozen, { kind: 'deny' }).status).toBe('denied');
    expect(reduceClaim(frozen, { kind: 'deny' }).status).toBe('denied');
    expect(reduceClaim(frozen, { kind: 'close' })).toBe(frozen);
    expect(reduceClaim(frozen, { kind: 'reopen' })).toBe(frozen);
    expect(reduceClaim(frozen, { kind: 'apply-payment', paymentUnits: 10 })).toBe(frozen);

    const review = reduceClaim(frozen, { kind: 'start-review' });
    expect(review.status).toBe('review');
    expect(frozen.status).toBe('intake');
    expect(reduceClaim(review, { kind: 'start-review' })).toBe(review);
    expect(reduceClaim(review, { kind: 'apply-payment', paymentUnits: 10 })).toBe(review);

    const approved = reduceClaim(review, { kind: 'approve' });
    expect(approved.status).toBe('approved');
    expect(reduceClaim(approved, { kind: 'approve' })).toBe(approved);
    expect(reduceClaim(approved, { kind: 'deny' })).toBe(approved);
    expect(reduceClaim(approved, { kind: 'close' })).toBe(approved);
    expect(reduceClaim(approved, { kind: 'apply-payment', paymentUnits: 0 })).toBe(approved);
    expect(reduceClaim(approved, { kind: 'apply-payment', paymentUnits: -5 })).toBe(approved);
    expect(reduceClaim(approved, { kind: 'apply-payment', paymentUnits: 1.5 })).toBe(approved);

    const paid = reduceClaim(approved, { kind: 'apply-payment', paymentUnits: 150 });
    expect(paid.status).toBe('partial-paid');
    expect(paid).not.toBe(approved);
    expect(reduceClaim(paid, { kind: 'start-review' })).toBe(paid);
    expect(reduceClaim(paid, { kind: 'approve' })).toBe(paid);
    expect(reduceClaim(paid, { kind: 'deny' })).toBe(paid);
    expect(reduceClaim(paid, { kind: 'close' })).toBe(paid);
    expect(reduceClaim(paid, { kind: 'reopen' })).toBe(paid);

    const settled = reduceClaim(paid, { kind: 'apply-payment', paymentUnits: 500 });
    expect(settled.status).toBe('settled');
    expect(reduceClaim(settled, { kind: 'apply-payment', paymentUnits: 10 })).toBe(settled);
    expect(reduceClaim(settled, { kind: 'reopen' })).toBe(settled);
    const closed = reduceClaim(settled, { kind: 'close' });
    expect(closed.status).toBe('closed');
    expect(reduceClaim(closed, { kind: 'close' })).toBe(closed);
    const reopened = reduceClaim(closed, { kind: 'reopen' });
    expect(reopened.status).toBe('review');
    expect(reopened.paidUnits).toBe(340);

    const denied = reduceClaim(review, { kind: 'deny' });
    expect(denied.status).toBe('denied');
    const reopenedDenied = reduceClaim(denied, { kind: 'reopen' });
    expect(reopenedDenied.status).toBe('review');
    expect(reopenedDenied.paidUnits).toBe(0);
  });

  it('runs the sample payment batch and derives settled and remaining totals', () => {
    const batch = processPayments(approvedClaims(SAMPLE_NOTICES), SAMPLE_PAYMENTS);
    expect(batch.ignoredPaymentCount).toBe(0);
    expect(batch.appliedUnits).toBe(5232);
    expect(batch.excessUnits).toBe(218);
    expect(batch.claims.map((claim) => claim.claimId)).toEqual([
      'JR-101',
      'JR-102',
      'JR-103',
      'JR-104',
      'JR-105',
      'JR-106',
    ]);
    expect(batch.claims.map((claim) => claim.status)).toEqual([
      'partial-paid',
      'settled',
      'partial-paid',
      'settled',
      'partial-paid',
      'settled',
    ]);
    expect(batch.claims.map((claim) => claim.paidUnits)).toEqual([150, 925, 500, 3112, 100, 445]);

    const summary = pipelineSummary(batch.claims);
    expect(summary.claimCount).toBe(6);
    expect(summary.bandCounts).toEqual({ small: 2, medium: 3, large: 1 });
    expect(summary.statusCounts).toEqual({
      intake: 0,
      review: 0,
      approved: 0,
      'partial-paid': 3,
      settled: 3,
      closed: 0,
      denied: 0,
    });
    expect(summary.totalReserveUnits).toBe(6672);
    expect(summary.totalPayableUnits).toBe(7052);
    expect(summary.totalPaidUnits).toBe(5232);
    expect(summary.remainingReserveUnits).toBe(1820);
    expect(summary.remainingPayableUnits).toBe(1820);
    expect(summary.settledCount).toBe(3);
  });

  it('ignores invalid batch instructions and keeps claims and payments immutable', () => {
    const approved = approvedClaims(SAMPLE_NOTICES);
    const before = approved.map((claim) => ({ ...claim }));
    const frozen = Object.freeze(approved.map(freezeClaim));
    const batch = processPayments(frozen, [
      { claimId: 'JR-101', paymentUnits: 50 },
      { claimId: 'JR-999', paymentUnits: 100 },
      { claimId: 'JR-101', paymentUnits: 0 },
      { claimId: 'JR-101', paymentUnits: 100 },
      { claimId: 'JR-102', paymentUnits: 10 },
    ]);
    expect(batch.ignoredPaymentCount).toBe(2);
    expect(batch.appliedUnits).toBe(160);
    expect(batch.excessUnits).toBe(0);
    const jr101 = batch.claims[0];
    expect(jr101?.paidUnits).toBe(150);
    expect(jr101?.status).toBe('partial-paid');
    expect(approved).toEqual(before);
    expect(Object.isFrozen(frozen)).toBe(true);
    expect(Object.isFrozen(frozen[0])).toBe(true);

    const intake = SAMPLE_NOTICES.map(toClaimRecord);
    const ignoredIntake = processPayments(intake, SAMPLE_PAYMENTS);
    expect(ignoredIntake.appliedUnits).toBe(0);
    expect(ignoredIntake.ignoredPaymentCount).toBe(6);
    expect(ignoredIntake.claims).toEqual(intake);

    const approvedAgain = approvedClaims(SAMPLE_NOTICES);
    const settledRow = reduceClaim(approvedAgain[0]!, {
      kind: 'apply-payment',
      paymentUnits: 340,
    });
    const closedRow = reduceClaim(
      reduceClaim(approvedAgain[1]!, { kind: 'apply-payment', paymentUnits: 925 }),
      { kind: 'close' },
    );
    expect(settledRow.status).toBe('settled');
    expect(closedRow.status).toBe('closed');
    const terminal = processPayments(
      [settledRow, closedRow],
      [
        { claimId: 'JR-101', paymentUnits: 50 },
        { claimId: 'JR-102', paymentUnits: 50 },
        { claimId: 'JR-101', paymentUnits: 0 },
      ],
    );
    expect(terminal.appliedUnits).toBe(0);
    expect(terminal.excessUnits).toBe(0);
    expect(terminal.ignoredPaymentCount).toBe(3);
    expect(terminal.claims).toEqual([settledRow, closedRow]);

    const empty = processPayments([], [{ claimId: 'JR-101', paymentUnits: 10 }]);
    expect(empty.appliedUnits).toBe(0);
    expect(empty.excessUnits).toBe(0);
    expect(empty.ignoredPaymentCount).toBe(1);
    expect(empty.claims).toEqual([]);
    expect(pipelineSummary([])).toEqual({
      claimCount: 0,
      bandCounts: { small: 0, medium: 0, large: 0 },
      statusCounts: {
        intake: 0,
        review: 0,
        approved: 0,
        'partial-paid': 0,
        settled: 0,
        closed: 0,
        denied: 0,
      },
      totalReserveUnits: 0,
      totalPayableUnits: 0,
      totalPaidUnits: 0,
      remainingReserveUnits: 0,
      remainingPayableUnits: 0,
      settledCount: 0,
    });
  });

  it('is deterministic on repeated calls and derives the ten pinned answers', () => {
    const first = processPayments(approvedClaims(SAMPLE_NOTICES), SAMPLE_PAYMENTS);
    const second = processPayments(approvedClaims(SAMPLE_NOTICES), SAMPLE_PAYMENTS);
    expect(second).toEqual(first);
    expect(pipelineSummary(first.claims)).toEqual(pipelineSummary(second.claims));
    expect(JSON.stringify(first)).toBe(JSON.stringify(second));

    const invalid = parseClaimNotice(RAW_INVALID_NOTICE);
    if (invalid.ok) throw new Error('the invalid sample must fail');
    const valid = parseClaimNotice(RAW_VALID_NOTICE);
    if (!valid.ok) throw new Error('the valid sample must parse');
    const summary = pipelineSummary(first.claims);

    const answers = {
      'd01-sample-claim-count': String(SAMPLE_NOTICES.length),
      'd01-invalid-issue-count': String(invalid.errors.length),
      'd01-band-sequence': SAMPLE_NOTICES.map((notice) => claimBand(notice.claimedUnits)).join(','),
      'd01-total-initial-reserve': String(
        SAMPLE_NOTICES.reduce((sum, notice) => sum + initialReserveUnits(notice), 0),
      ),
      'd01-jr-102-reserve-allocation': String(
        allocatePayment(approvedClaims(SAMPLE_NOTICES)[1]!, 1000).reserveUnits,
      ),
      'd01-jr-104-excess-units': String(
        allocatePayment(approvedClaims(SAMPLE_NOTICES)[3]!, 3200).excessUnits,
      ),
      'd01-settled-count-after-payments': String(summary.settledCount),
      'd01-remaining-reserve-after-payments': String(summary.remainingReserveUnits),
      'd01-total-applied-units-after-payments': String(first.appliedUnits),
      'd01-total-excess-units-after-payments': String(first.excessUnits),
    };
    expect(valid.notice.claimId).toBe('JR-107');
    expect(valid.notice.policyId).toBe('PL-2030');
    expect(answers).toEqual({
      'd01-sample-claim-count': '6',
      'd01-invalid-issue-count': '7',
      'd01-band-sequence': 'small,medium,medium,large,medium,small',
      'd01-total-initial-reserve': '6672',
      'd01-jr-102-reserve-allocation': '885',
      'd01-jr-104-excess-units': '88',
      'd01-settled-count-after-payments': '3',
      'd01-remaining-reserve-after-payments': '1820',
      'd01-total-applied-units-after-payments': '5232',
      'd01-total-excess-units-after-payments': '218',
    });
  });
});

function jr101(claims: readonly ClaimRecord[]): ClaimRecord {
  const row = claims.find((claim) => claim.claimId === 'JR-101');
  if (row === undefined) throw new Error('JR-101 must exist');
  return row;
}
