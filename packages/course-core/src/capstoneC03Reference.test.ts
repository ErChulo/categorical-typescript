import { describe, expect, it } from 'vitest';

/**
 * C03 reference solution and independent answer verification.
 *
 * These are synthetic course rules for C03 (2026-12-18); they are not real participant,
 * payroll, pension, privacy, identity, legal or plan-administration rules. The test file keeps
 * the reference implementation local so the course core does not export capstone answer code.
 */

type Status = 'active' | 'terminated';

type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};

type ValidationCode =
  | 'not-object'
  | 'not-array'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key'
  | 'duplicate-id';

type ValidationIssue = {
  readonly path: string;
  readonly code: ValidationCode;
};

type ValidationResult<A> =
  | { readonly ok: true; readonly value: A }
  | { readonly ok: false; readonly errors: readonly ValidationIssue[] };

type ConflictField = 'ageYears' | 'serviceMonths' | 'status' | 'annualUnits';

type MatchedEntry = {
  readonly tag: 'matched';
  readonly participant: Participant;
};

type ConflictEntry = {
  readonly tag: 'conflict';
  readonly participantId: string;
  readonly roster: Participant;
  readonly payroll: Participant;
  readonly fields: readonly ConflictField[];
};

type RosterOnlyEntry = {
  readonly tag: 'roster-only';
  readonly participant: Participant;
};

type PayrollOnlyEntry = {
  readonly tag: 'payroll-only';
  readonly participant: Participant;
};

type Reconciliation = MatchedEntry | ConflictEntry | RosterOnlyEntry | PayrollOnlyEntry;

type ReconciliationSummary = {
  readonly matched: number;
  readonly conflicts: number;
  readonly rosterOnly: number;
  readonly payrollOnly: number;
  readonly total: number;
  readonly confirmedAnnualUnits: number;
};

const ID_PATTERN = /^LK-\d{3}$/;
const KNOWN_KEYS: readonly string[] = [
  'participantId',
  'ageYears',
  'serviceMonths',
  'status',
  'annualUnits',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

function parseParticipant(raw: unknown): ValidationResult<Participant> {
  if (!isRecord(raw)) {
    return { ok: false, errors: [{ path: '$', code: 'not-object' }] };
  }
  const errors: ValidationIssue[] = [];
  const has = (key: string): boolean => Object.prototype.hasOwnProperty.call(raw, key);

  let participantId: string | undefined;
  if (!has('participantId') || raw['participantId'] === undefined) {
    errors.push({ path: 'participantId', code: 'missing-field' });
  } else {
    const value = raw['participantId'];
    if (typeof value !== 'string') {
      errors.push({ path: 'participantId', code: 'invalid-type' });
    } else {
      const normalized = value.trim().toUpperCase();
      if (!ID_PATTERN.test(normalized)) errors.push({ path: 'participantId', code: 'invalid-id' });
      else participantId = normalized;
    }
  }

  const readInteger = (
    field: 'ageYears' | 'serviceMonths' | 'annualUnits',
    minimum: number,
    maximum: number,
  ): number | undefined => {
    if (!has(field) || raw[field] === undefined) {
      errors.push({ path: field, code: 'missing-field' });
      return undefined;
    }
    const value = raw[field];
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      errors.push({ path: field, code: 'invalid-type' });
      return undefined;
    }
    if (!Number.isInteger(value)) {
      errors.push({ path: field, code: 'not-integer' });
      return undefined;
    }
    if (value < minimum || value > maximum) {
      errors.push({ path: field, code: 'out-of-range' });
      return undefined;
    }
    return value;
  };

  const ageYears = readInteger('ageYears', 0, 120);
  const serviceMonths = readInteger('serviceMonths', 0, 720);

  let status: Status | undefined;
  if (!has('status') || raw['status'] === undefined) {
    errors.push({ path: 'status', code: 'missing-field' });
  } else {
    const value = raw['status'];
    if (typeof value !== 'string') {
      errors.push({ path: 'status', code: 'invalid-type' });
    } else if (value !== 'active' && value !== 'terminated') {
      errors.push({ path: 'status', code: 'invalid-option' });
    } else {
      status = value;
    }
  }

  const annualUnits = readInteger('annualUnits', 0, 1000);

  const unknownKeys = Object.keys(raw)
    .filter((key) => !KNOWN_KEYS.includes(key))
    .sort();
  for (const key of unknownKeys) {
    errors.push({ path: key, code: 'unknown-key' });
  }

  if (
    errors.length > 0 ||
    participantId === undefined ||
    ageYears === undefined ||
    serviceMonths === undefined ||
    status === undefined ||
    annualUnits === undefined
  ) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: { participantId, ageYears, serviceMonths, status, annualUnits },
  };
}

function parseParticipants(raw: unknown): ValidationResult<readonly Participant[]> {
  if (!Array.isArray(raw)) {
    return { ok: false, errors: [{ path: '$', code: 'not-array' }] };
  }
  const errors: ValidationIssue[] = [];
  const value: Participant[] = [];
  const seen = new Set<string>();
  for (let index = 0; index < raw.length; index += 1) {
    const parsed = parseParticipant(raw[index]);
    if (!parsed.ok) {
      for (const issue of parsed.errors) {
        errors.push({ path: `${index}.${issue.path}`, code: issue.code });
      }
      continue;
    }
    if (seen.has(parsed.value.participantId)) {
      errors.push({ path: `${index}.participantId`, code: 'duplicate-id' });
      continue;
    }
    seen.add(parsed.value.participantId);
    value.push(parsed.value);
  }
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value };
}

function reconcile(
  roster: readonly Participant[],
  payroll: readonly Participant[],
): readonly Reconciliation[] {
  const rosterById = new Map(roster.map((participant) => [participant.participantId, participant]));
  const payrollById = new Map(
    payroll.map((participant) => [participant.participantId, participant]),
  );
  const ids = [
    ...new Set<string>([...rosterById.keys(), ...payrollById.keys()]),
  ].sort();
  const entries: Reconciliation[] = [];
  for (const participantId of ids) {
    const rosterParticipant = rosterById.get(participantId);
    const payrollParticipant = payrollById.get(participantId);
    if (rosterParticipant !== undefined && payrollParticipant !== undefined) {
      const fields: ConflictField[] = [];
      if (rosterParticipant.ageYears !== payrollParticipant.ageYears) fields.push('ageYears');
      if (rosterParticipant.serviceMonths !== payrollParticipant.serviceMonths) {
        fields.push('serviceMonths');
      }
      if (rosterParticipant.status !== payrollParticipant.status) fields.push('status');
      if (rosterParticipant.annualUnits !== payrollParticipant.annualUnits) {
        fields.push('annualUnits');
      }
      if (fields.length === 0) {
        entries.push({ tag: 'matched', participant: rosterParticipant });
      } else {
        entries.push({
          tag: 'conflict',
          participantId,
          roster: rosterParticipant,
          payroll: payrollParticipant,
          fields,
        });
      }
    } else if (rosterParticipant !== undefined) {
      entries.push({ tag: 'roster-only', participant: rosterParticipant });
    } else if (payrollParticipant !== undefined) {
      entries.push({ tag: 'payroll-only', participant: payrollParticipant });
    }
  }
  return entries;
}

function matchReconciliation<A>(
  entry: Reconciliation,
  cases: {
    readonly matched: (entry: MatchedEntry) => A;
    readonly conflict: (entry: ConflictEntry) => A;
    readonly rosterOnly: (entry: RosterOnlyEntry) => A;
    readonly payrollOnly: (entry: PayrollOnlyEntry) => A;
  },
): A {
  switch (entry.tag) {
    case 'matched':
      return cases.matched(entry);
    case 'conflict':
      return cases.conflict(entry);
    case 'roster-only':
      return cases.rosterOnly(entry);
    case 'payroll-only':
      return cases.payrollOnly(entry);
    default:
      return assertNever(entry);
  }
}

function summarizeReconciliation(
  entries: readonly Reconciliation[],
): ReconciliationSummary {
  const totals = entries.reduce(
    (current, entry) => {
      const part = matchReconciliation(entry, {
        matched: (value) => ({
          matched: 1,
          conflicts: 0,
          rosterOnly: 0,
          payrollOnly: 0,
          confirmedAnnualUnits: value.participant.annualUnits,
        }),
        conflict: () => ({
          matched: 0,
          conflicts: 1,
          rosterOnly: 0,
          payrollOnly: 0,
          confirmedAnnualUnits: 0,
        }),
        rosterOnly: (value) => ({
          matched: 0,
          conflicts: 0,
          rosterOnly: 1,
          payrollOnly: 0,
          confirmedAnnualUnits: value.participant.annualUnits,
        }),
        payrollOnly: (value) => ({
          matched: 0,
          conflicts: 0,
          rosterOnly: 0,
          payrollOnly: 1,
          confirmedAnnualUnits: value.participant.annualUnits,
        }),
      });
      return {
        matched: current.matched + part.matched,
        conflicts: current.conflicts + part.conflicts,
        rosterOnly: current.rosterOnly + part.rosterOnly,
        payrollOnly: current.payrollOnly + part.payrollOnly,
        confirmedAnnualUnits: current.confirmedAnnualUnits + part.confirmedAnnualUnits,
      };
    },
    { matched: 0, conflicts: 0, rosterOnly: 0, payrollOnly: 0, confirmedAnnualUnits: 0 },
  );
  return { ...totals, total: entries.length };
}

const RAW_MALFORMED = {
  participantId: '   ',
  ageYears: 121,
  serviceMonths: 120,
  status: 'retired',
  source: 'roster',
} as const;

const RAW_BATCH: readonly unknown[] = [
  {
    participantId: ' lk-007 ',
    ageYears: 34,
    serviceMonths: 48,
    status: 'active',
    annualUnits: 120,
  },
  {
    participantId: 'LK-002',
    ageYears: '47',
    serviceMonths: 180,
    status: 'active',
    annualUnits: 240,
    note: 'late',
  },
  {
    participantId: 'lk-007',
    ageYears: 34,
    serviceMonths: 48,
    status: 'active',
    annualUnits: 120,
  },
  {
    participantId: 'LK-003',
    ageYears: 58,
    serviceMonths: 420,
    status: 'terminated',
    annualUnits: 360,
  },
];

const ROSTER: readonly Participant[] = [
  { participantId: 'LK-001', ageYears: 34, serviceMonths: 48, status: 'active', annualUnits: 120 },
  { participantId: 'LK-002', ageYears: 47, serviceMonths: 180, status: 'active', annualUnits: 240 },
  {
    participantId: 'LK-003',
    ageYears: 58,
    serviceMonths: 420,
    status: 'terminated',
    annualUnits: 360,
  },
  { participantId: 'LK-004', ageYears: 29, serviceMonths: 24, status: 'active', annualUnits: 60 },
  { participantId: 'LK-006', ageYears: 61, serviceMonths: 486, status: 'active', annualUnits: 480 },
];

const PAYROLL: readonly Participant[] = [
  { participantId: 'LK-001', ageYears: 34, serviceMonths: 48, status: 'active', annualUnits: 120 },
  { participantId: 'LK-002', ageYears: 47, serviceMonths: 180, status: 'active', annualUnits: 240 },
  { participantId: 'LK-003', ageYears: 58, serviceMonths: 420, status: 'active', annualUnits: 420 },
  { participantId: 'LK-005', ageYears: 39, serviceMonths: 96, status: 'active', annualUnits: 180 },
  { participantId: 'LK-006', ageYears: 61, serviceMonths: 486, status: 'active', annualUnits: 480 },
];

const entryId = (entry: Reconciliation): string =>
  entry.tag === 'conflict' ? entry.participantId : entry.participant.participantId;

describe('C03 reference solution', () => {
  it('normalizes identifiers and accepts the stated integer bounds', () => {
    const lower = parseParticipant({
      participantId: ' lk-001 ',
      ageYears: 34,
      serviceMonths: 48,
      status: 'active',
      annualUnits: 120,
    });
    expect(lower).toEqual({
      ok: true,
      value: {
        participantId: 'LK-001',
        ageYears: 34,
        serviceMonths: 48,
        status: 'active',
        annualUnits: 120,
      },
    });
    expect(
      parseParticipant({
        participantId: 'LK-999',
        ageYears: 0,
        serviceMonths: 0,
        status: 'active',
        annualUnits: 0,
      }).ok,
    ).toBe(true);
    expect(
      parseParticipant({
        participantId: 'LK-998',
        ageYears: 120,
        serviceMonths: 720,
        status: 'terminated',
        annualUnits: 1000,
      }).ok,
    ).toBe(true);
  });

  it('accumulates single-record issues in order and derives the first code', () => {
    const parsed = parseParticipant(RAW_MALFORMED);
    if (parsed.ok) throw new Error('the malformed example must fail');
    expect(parsed.errors.map((issue) => issue.path)).toEqual([
      'participantId',
      'ageYears',
      'status',
      'annualUnits',
      'source',
    ]);
    expect(parsed.errors.map((issue) => issue.code)).toEqual([
      'invalid-id',
      'out-of-range',
      'invalid-option',
      'missing-field',
      'unknown-key',
    ]);
    expect(parsed.errors).toHaveLength(5);
    expect(parsed.errors[0]?.code).toBe('invalid-id');
    for (const raw of [null, [], 'record', 1]) {
      expect(parseParticipant(raw)).toEqual({
        ok: false,
        errors: [{ path: '$', code: 'not-object' }],
      });
    }
  });

  it('accumulates batch issues, detects duplicate ids and derives the canonical first id', () => {
    const parsed = parseParticipants(RAW_BATCH);
    if (parsed.ok) throw new Error('the malformed batch must fail');
    expect(parsed.errors).toEqual([
      { path: '1.ageYears', code: 'invalid-type' },
      { path: '1.note', code: 'unknown-key' },
      { path: '2.participantId', code: 'duplicate-id' },
    ]);
    expect(parsed.errors).toHaveLength(3);
    const first = parseParticipant(RAW_BATCH[0]);
    if (!first.ok) throw new Error('the first batch element must be valid');
    expect(first.value.participantId).toBe('LK-007');
    expect(parseParticipants([])).toEqual({ ok: true, value: [] });
    expect(parseParticipants('not-an-array')).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-array' }],
    });
  });

  it('reconciles the sample arrays in sorted order and derives conflict fields', () => {
    const entries = reconcile(ROSTER, PAYROLL);
    expect(entries.map((entry) => [entryId(entry), entry.tag])).toEqual([
      ['LK-001', 'matched'],
      ['LK-002', 'matched'],
      ['LK-003', 'conflict'],
      ['LK-004', 'roster-only'],
      ['LK-005', 'payroll-only'],
      ['LK-006', 'matched'],
    ]);
    expect(entries).toHaveLength(6);
    expect(entries.filter((entry) => entry.tag === 'matched')).toHaveLength(3);
    const conflict = entries.find((entry) => entry.tag === 'conflict');
    if (conflict === undefined || conflict.tag !== 'conflict') {
      throw new Error('the sample needs one conflict');
    }
    expect(conflict.fields).toEqual(['status', 'annualUnits']);
    expect(conflict.fields).toHaveLength(2);
    expect(conflict.fields.join(',')).toBe('status,annualUnits');
    expect(reconcile([...ROSTER].reverse(), [...PAYROLL].reverse())).toEqual(entries);
  });

  it('summarizes the sample reconciliation and matches every tag exhaustively', () => {
    const entries = reconcile(ROSTER, PAYROLL);
    const summary = summarizeReconciliation(entries);
    expect(summary).toEqual({
      matched: 3,
      conflicts: 1,
      rosterOnly: 1,
      payrollOnly: 1,
      total: 6,
      confirmedAnnualUnits: 1080,
    });
    expect(summary.confirmedAnnualUnits).toBe(1080);
    expect(summary.conflicts).toBe(1);
    const tags = entries.map((entry) =>
      matchReconciliation(entry, {
        matched: () => 'matched',
        conflict: () => 'conflict',
        rosterOnly: () => 'roster-only',
        payrollOnly: () => 'payroll-only',
      }),
    );
    expect(tags).toEqual([
      'matched',
      'matched',
      'conflict',
      'roster-only',
      'payroll-only',
      'matched',
    ]);
    // @ts-expect-error - matchReconciliation requires every handler, including payrollOnly.
    const missingBranch = matchReconciliation(entries[0]!, {
      matched: () => 'matched',
      conflict: () => 'conflict',
      rosterOnly: () => 'roster-only',
    });
    expect(missingBranch).toBe('matched');
  });

  it('sorts unknown keys and keeps empty inputs deterministic', () => {
    const parsed = parseParticipant({
      participantId: 'LK-010',
      ageYears: 40,
      serviceMonths: 100,
      status: 'active',
      annualUnits: 200,
      zeta: true,
      alpha: true,
    });
    if (parsed.ok) throw new Error('unknown keys must fail');
    expect(parsed.errors).toEqual([
      { path: 'alpha', code: 'unknown-key' },
      { path: 'zeta', code: 'unknown-key' },
    ]);
    expect(reconcile([], [])).toEqual([]);
    expect(summarizeReconciliation([])).toEqual({
      matched: 0,
      conflicts: 0,
      rosterOnly: 0,
      payrollOnly: 0,
      total: 0,
      confirmedAnnualUnits: 0,
    });
  });

  it('uses field issue precedence and keeps frozen inputs unchanged', () => {
    const base = {
      participantId: 'LK-020',
      ageYears: 40,
      serviceMonths: 100,
      status: 'active',
      annualUnits: 200,
    };
    const issueOf = (raw: unknown): readonly ValidationIssue[] => {
      const result = parseParticipant(raw);
      if (result.ok) throw new Error('expected a validation issue');
      return result.errors;
    };
    expect(issueOf({ ...base, ageYears: '40' })[0]).toEqual({
      path: 'ageYears',
      code: 'invalid-type',
    });
    expect(issueOf({ ...base, serviceMonths: 12.5 })[0]).toEqual({
      path: 'serviceMonths',
      code: 'not-integer',
    });
    expect(issueOf({ ...base, annualUnits: 1001 })[0]).toEqual({
      path: 'annualUnits',
      code: 'out-of-range',
    });
    expect(issueOf({ ...base, status: 1 })[0]).toEqual({ path: 'status', code: 'invalid-type' });
    expect(issueOf({ ...base, participantId: 7 })[0]).toEqual({
      path: 'participantId',
      code: 'invalid-type',
    });
    expect(issueOf({ ...base, participantId: 'XX-001' })[0]).toEqual({
      path: 'participantId',
      code: 'invalid-id',
    });
    expect(issueOf({ ...base, ageYears: Number.NaN })[0]).toEqual({
      path: 'ageYears',
      code: 'invalid-type',
    });
    expect(issueOf({ ...base, ageYears: Number.POSITIVE_INFINITY })[0]).toEqual({
      path: 'ageYears',
      code: 'invalid-type',
    });

    const frozenRoster = Object.freeze(ROSTER.map((participant) => Object.freeze({ ...participant })));
    const before = JSON.stringify(frozenRoster);
    const first = reconcile(frozenRoster, PAYROLL);
    const second = reconcile(frozenRoster, PAYROLL);
    expect(first).toEqual(second);
    expect(JSON.stringify(frozenRoster)).toBe(before);
    expect(Object.isFrozen(frozenRoster)).toBe(true);
    expect(JSON.stringify(summarizeReconciliation(first))).toBe(
      JSON.stringify(summarizeReconciliation(second)),
    );
  });
});
