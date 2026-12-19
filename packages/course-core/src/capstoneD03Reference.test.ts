import { describe, expect, it } from 'vitest';

/**
 * D03 reference solution and independent answer verification.
 *
 * These are synthetic course data and rules for D03 (2026-12-19). They are not real
 * accounting, bookkeeping, double-entry, audit, tax, financial-reporting, legal or regulatory
 * data, rules or advice, and the units are fictional ledger units, not money. The test file
 * keeps the reference implementation local so the course core does not export capstone answer
 * code.
 */

type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
type NormalSide = 'debit' | 'credit';
type EntrySide = 'debit' | 'credit';

type Account = {
  readonly accountId: string;
  readonly accountType: AccountType;
  readonly openingDebitUnits: number;
  readonly openingCreditUnits: number;
};

type JournalLine = {
  readonly accountId: string;
  readonly side: EntrySide;
  readonly amountUnits: number;
};

type JournalEntry = {
  readonly entryId: string;
  readonly period: number;
  readonly lines: readonly JournalLine[];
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
  | { readonly ok: true; readonly entry: JournalEntry }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };

type EntryTotals = {
  readonly debitUnits: number;
  readonly creditUnits: number;
  readonly differenceUnits: number;
};

type AccountBalance = {
  readonly accountId: string;
  readonly accountType: AccountType;
  readonly normalSide: NormalSide;
  readonly openingDebitUnits: number;
  readonly openingCreditUnits: number;
  readonly debitMovementUnits: number;
  readonly creditMovementUnits: number;
  readonly closingDebitUnits: number;
  readonly closingCreditUnits: number;
  readonly normalBalanceUnits: number;
};

type PostingCode = 'unknown-account' | 'duplicate-entry' | 'unbalanced';

type PostingIssue = {
  readonly path: string;
  readonly code: PostingCode;
};

type PostingResult =
  | {
      readonly ok: true;
      readonly balances: readonly AccountBalance[];
      readonly entryCount: number;
    }
  | { readonly ok: false; readonly errors: readonly PostingIssue[] };

type TrialBalance = {
  readonly accountCount: number;
  readonly totalDebitUnits: number;
  readonly totalCreditUnits: number;
  readonly differenceUnits: number;
  readonly balanced: boolean;
};

type AccountTypeBalances = Readonly<Record<AccountType, number>>;

type LedgerSummary = {
  readonly accountCount: number;
  readonly entryCount: number;
  readonly lineCount: number;
  readonly totalDebitUnits: number;
  readonly totalCreditUnits: number;
  readonly differenceUnits: number;
  readonly balanced: boolean;
  readonly typeNormalBalanceUnits: AccountTypeBalances;
  readonly accountingEquationDifferenceUnits: number;
};

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

const ENTRY_ID_PATTERN = /^JE-\d{3}$/;
const ACCOUNT_ID_PATTERN = /^AC-\d{3}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function pushIssue(issues: ParseIssue[], path: string, code: ParseCode): void {
  issues.push({ path, code });
}

function isEntrySide(value: unknown): value is EntrySide {
  return value === 'debit' || value === 'credit';
}

function parseJournalEntry(raw: unknown): ParseResult {
  if (!isRecord(raw)) {
    return { ok: false, errors: [{ path: '$', code: 'not-object' }] };
  }
  const issues: ParseIssue[] = [];

  let entryId = '';
  const entryIdValue = raw.entryId;
  if (entryIdValue === undefined) {
    pushIssue(issues, 'entryId', 'missing-field');
  } else if (typeof entryIdValue !== 'string') {
    pushIssue(issues, 'entryId', 'invalid-type');
  } else {
    const normalized = entryIdValue.trim().toUpperCase();
    if (!ENTRY_ID_PATTERN.test(normalized)) {
      pushIssue(issues, 'entryId', 'invalid-id');
    } else {
      entryId = normalized;
    }
  }

  let period: number | null = null;
  const periodValue = raw.period;
  if (periodValue === undefined) {
    pushIssue(issues, 'period', 'missing-field');
  } else if (typeof periodValue !== 'number' || !Number.isFinite(periodValue)) {
    pushIssue(issues, 'period', 'invalid-type');
  } else if (!Number.isInteger(periodValue)) {
    pushIssue(issues, 'period', 'not-integer');
  } else if (periodValue < 1 || periodValue > 12) {
    pushIssue(issues, 'period', 'out-of-range');
  } else {
    period = periodValue;
  }

  let lines: JournalLine[] = [];
  const linesValue = raw.lines;
  if (linesValue === undefined) {
    pushIssue(issues, 'lines', 'missing-field');
  } else if (!Array.isArray(linesValue)) {
    pushIssue(issues, 'lines', 'invalid-type');
  } else {
    if (linesValue.length < 2 || linesValue.length > 20) {
      pushIssue(issues, 'lines', 'out-of-range');
    }
    const parsedLines: JournalLine[] = [];
    const knownLine = new Set(['accountId', 'side', 'amountUnits']);
    for (let index = 0; index < linesValue.length; index += 1) {
      const rawLine: unknown = linesValue[index];
      const prefix = `lines[${index}]`;
      if (!isRecord(rawLine)) {
        pushIssue(issues, prefix, 'not-object');
        continue;
      }

      let accountId = '';
      const accountIdValue = rawLine.accountId;
      if (accountIdValue === undefined) {
        pushIssue(issues, `${prefix}.accountId`, 'missing-field');
      } else if (typeof accountIdValue !== 'string') {
        pushIssue(issues, `${prefix}.accountId`, 'invalid-type');
      } else {
        const normalized = accountIdValue.trim().toUpperCase();
        if (!ACCOUNT_ID_PATTERN.test(normalized)) {
          pushIssue(issues, `${prefix}.accountId`, 'invalid-id');
        } else {
          accountId = normalized;
        }
      }

      let side: EntrySide | null = null;
      const sideValue = rawLine.side;
      if (sideValue === undefined) {
        pushIssue(issues, `${prefix}.side`, 'missing-field');
      } else if (typeof sideValue !== 'string') {
        pushIssue(issues, `${prefix}.side`, 'invalid-type');
      } else if (!isEntrySide(sideValue)) {
        pushIssue(issues, `${prefix}.side`, 'invalid-option');
      } else {
        side = sideValue;
      }

      let amountUnits: number | null = null;
      const amountValue = rawLine.amountUnits;
      if (amountValue === undefined) {
        pushIssue(issues, `${prefix}.amountUnits`, 'missing-field');
      } else if (typeof amountValue !== 'number' || !Number.isFinite(amountValue)) {
        pushIssue(issues, `${prefix}.amountUnits`, 'invalid-type');
      } else if (!Number.isInteger(amountValue)) {
        pushIssue(issues, `${prefix}.amountUnits`, 'not-integer');
      } else if (amountValue < 1 || amountValue > 100000) {
        pushIssue(issues, `${prefix}.amountUnits`, 'out-of-range');
      } else {
        amountUnits = amountValue;
      }

      const lineExtraKeys = Object.keys(rawLine)
        .filter((key) => !knownLine.has(key))
        .sort();
      for (const key of lineExtraKeys) {
        pushIssue(issues, `${prefix}.${key}`, 'unknown-key');
      }

      if (side !== null && amountUnits !== null) {
        parsedLines.push({ accountId, side, amountUnits });
      }
    }
    lines = parsedLines;
  }

  const knownTop = new Set(['entryId', 'period', 'lines']);
  const topExtraKeys = Object.keys(raw)
    .filter((key) => !knownTop.has(key))
    .sort();
  for (const key of topExtraKeys) {
    pushIssue(issues, key, 'unknown-key');
  }

  if (issues.length > 0) return { ok: false, errors: issues };
  if (period === null) {
    throw new Error('valid entry fields must be present');
  }
  return { ok: true, entry: { entryId, period, lines } };
}

function normalSide(accountType: AccountType): NormalSide {
  switch (accountType) {
    case 'asset':
    case 'expense':
      return 'debit';
    case 'liability':
    case 'equity':
    case 'revenue':
      return 'credit';
    default:
      return assertNever(accountType);
  }
}

function lineSignedUnits(line: JournalLine): number {
  switch (line.side) {
    case 'debit':
      return line.amountUnits;
    case 'credit':
      return -line.amountUnits;
    default:
      return assertNever(line.side);
  }
}

function entryTotals(entry: JournalEntry): EntryTotals {
  let debitUnits = 0;
  let creditUnits = 0;
  for (const line of entry.lines) {
    switch (line.side) {
      case 'debit':
        debitUnits += line.amountUnits;
        break;
      case 'credit':
        creditUnits += line.amountUnits;
        break;
      default:
        assertNever(line.side);
    }
  }
  return { debitUnits, creditUnits, differenceUnits: debitUnits - creditUnits };
}

function isEntryBalanced(entry: JournalEntry): boolean {
  return entryTotals(entry).differenceUnits === 0;
}

function postEntries(
  accounts: readonly Account[],
  entries: readonly JournalEntry[],
): PostingResult {
  const accountIds = new Set(accounts.map((account) => account.accountId));
  const issues: PostingIssue[] = [];
  const seenEntryIds = new Set<string>();

  entries.forEach((entry, entryIndex) => {
    entry.lines.forEach((line, lineIndex) => {
      if (!accountIds.has(line.accountId)) {
        issues.push({
          path: `entries[${entryIndex}].lines[${lineIndex}].accountId`,
          code: 'unknown-account',
        });
      }
    });
    if (seenEntryIds.has(entry.entryId)) {
      issues.push({ path: `entries[${entryIndex}].entryId`, code: 'duplicate-entry' });
    } else {
      seenEntryIds.add(entry.entryId);
    }
    if (!isEntryBalanced(entry)) {
      issues.push({ path: `entries[${entryIndex}]`, code: 'unbalanced' });
    }
  });

  if (issues.length > 0) return { ok: false, errors: issues };

  const balances = accounts.map((account): AccountBalance => {
    let debitMovementUnits = 0;
    let creditMovementUnits = 0;
    for (const entry of entries) {
      for (const line of entry.lines) {
        if (line.accountId !== account.accountId) continue;
        switch (line.side) {
          case 'debit':
            debitMovementUnits += line.amountUnits;
            break;
          case 'credit':
            creditMovementUnits += line.amountUnits;
            break;
          default:
            assertNever(line.side);
        }
      }
    }
    const closingDebitUnits = account.openingDebitUnits + debitMovementUnits;
    const closingCreditUnits = account.openingCreditUnits + creditMovementUnits;
    const side = normalSide(account.accountType);
    const normalBalanceUnits =
      side === 'debit'
        ? closingDebitUnits - closingCreditUnits
        : closingCreditUnits - closingDebitUnits;
    return {
      accountId: account.accountId,
      accountType: account.accountType,
      normalSide: side,
      openingDebitUnits: account.openingDebitUnits,
      openingCreditUnits: account.openingCreditUnits,
      debitMovementUnits,
      creditMovementUnits,
      closingDebitUnits,
      closingCreditUnits,
      normalBalanceUnits,
    };
  });

  return { ok: true, balances, entryCount: entries.length };
}

function entriesInPeriod(
  entries: readonly JournalEntry[],
  period: number,
): readonly JournalEntry[] {
  return entries.filter((entry) => entry.period === period);
}

function trialBalance(balances: readonly AccountBalance[]): TrialBalance {
  let totalDebitUnits = 0;
  let totalCreditUnits = 0;
  for (const balance of balances) {
    totalDebitUnits += balance.closingDebitUnits;
    totalCreditUnits += balance.closingCreditUnits;
  }
  const differenceUnits = totalDebitUnits - totalCreditUnits;
  return {
    accountCount: balances.length,
    totalDebitUnits,
    totalCreditUnits,
    differenceUnits,
    balanced: differenceUnits === 0,
  };
}

function typeNormalBalanceUnits(balances: readonly AccountBalance[]): AccountTypeBalances {
  const totals: Record<AccountType, number> = {
    asset: 0,
    liability: 0,
    equity: 0,
    revenue: 0,
    expense: 0,
  };
  for (const balance of balances) {
    totals[balance.accountType] += balance.normalBalanceUnits;
  }
  return totals;
}

function accountingEquationDifferenceUnits(typeBalances: AccountTypeBalances): number {
  return (
    typeBalances.asset -
    typeBalances.liability -
    typeBalances.equity -
    typeBalances.revenue +
    typeBalances.expense
  );
}

function summarizeLedger(
  balances: readonly AccountBalance[],
  entries: readonly JournalEntry[],
): LedgerSummary {
  const trial = trialBalance(balances);
  const typeBalances = typeNormalBalanceUnits(balances);
  let lineCount = 0;
  for (const entry of entries) {
    lineCount += entry.lines.length;
  }
  return {
    accountCount: balances.length,
    entryCount: entries.length,
    lineCount,
    totalDebitUnits: trial.totalDebitUnits,
    totalCreditUnits: trial.totalCreditUnits,
    differenceUnits: trial.differenceUnits,
    balanced: trial.balanced,
    typeNormalBalanceUnits: typeBalances,
    accountingEquationDifferenceUnits: accountingEquationDifferenceUnits(typeBalances),
  };
}

const SAMPLE_ACCOUNTS: readonly Account[] = [
  { accountId: 'AC-101', accountType: 'asset', openingDebitUnits: 1200, openingCreditUnits: 0 },
  { accountId: 'AC-102', accountType: 'asset', openingDebitUnits: 300, openingCreditUnits: 0 },
  {
    accountId: 'AC-201',
    accountType: 'liability',
    openingDebitUnits: 0,
    openingCreditUnits: 700,
  },
  { accountId: 'AC-301', accountType: 'equity', openingDebitUnits: 0, openingCreditUnits: 800 },
  { accountId: 'AC-401', accountType: 'revenue', openingDebitUnits: 0, openingCreditUnits: 0 },
  { accountId: 'AC-501', accountType: 'expense', openingDebitUnits: 0, openingCreditUnits: 0 },
];

const SAMPLE_ENTRIES: readonly JournalEntry[] = [
  {
    entryId: 'JE-101',
    period: 1,
    lines: [
      { accountId: 'AC-102', side: 'debit', amountUnits: 250 },
      { accountId: 'AC-201', side: 'credit', amountUnits: 250 },
    ],
  },
  {
    entryId: 'JE-102',
    period: 1,
    lines: [
      { accountId: 'AC-101', side: 'debit', amountUnits: 600 },
      { accountId: 'AC-401', side: 'credit', amountUnits: 600 },
    ],
  },
  {
    entryId: 'JE-103',
    period: 1,
    lines: [
      { accountId: 'AC-501', side: 'debit', amountUnits: 180 },
      { accountId: 'AC-101', side: 'credit', amountUnits: 180 },
    ],
  },
  {
    entryId: 'JE-104',
    period: 2,
    lines: [
      { accountId: 'AC-201', side: 'debit', amountUnits: 300 },
      { accountId: 'AC-101', side: 'credit', amountUnits: 300 },
    ],
  },
  {
    entryId: 'JE-105',
    period: 2,
    lines: [
      { accountId: 'AC-101', side: 'debit', amountUnits: 420 },
      { accountId: 'AC-401', side: 'credit', amountUnits: 420 },
    ],
  },
  {
    entryId: 'JE-106',
    period: 3,
    lines: [
      { accountId: 'AC-102', side: 'debit', amountUnits: 40 },
      { accountId: 'AC-501', side: 'debit', amountUnits: 35 },
      { accountId: 'AC-201', side: 'credit', amountUnits: 75 },
    ],
  },
];

const RAW_VALID_ENTRY: unknown = {
  entryId: '  je-301  ',
  period: 4,
  lines: [
    { accountId: ' ac-101 ', side: 'debit', amountUnits: 125 },
    { accountId: 'AC-201', side: 'credit', amountUnits: 125 },
  ],
};

const RAW_INVALID_ENTRY: unknown = {
  entryId: '  ',
  period: 13,
  lines: [
    { accountId: 'bad-id', side: 'debit', amountUnits: 0 },
    { accountId: 'AC-101', side: 'middle', amountUnits: 12.5 },
    { accountId: 'AC-102', side: 'credit', amountUnits: 100, memo: true },
  ],
  alpha: 1,
  zeta: 2,
};

const INVALID_POSTING_ENTRIES: readonly JournalEntry[] = [
  {
    entryId: 'JE-201',
    period: 1,
    lines: [
      { accountId: 'AC-101', side: 'debit', amountUnits: 100 },
      { accountId: 'AC-999', side: 'credit', amountUnits: 100 },
    ],
  },
  {
    entryId: 'JE-201',
    period: 1,
    lines: [
      { accountId: 'AC-501', side: 'debit', amountUnits: 50 },
      { accountId: 'AC-101', side: 'credit', amountUnits: 40 },
    ],
  },
];

function sampleEntry(entryId: string): JournalEntry {
  const row = SAMPLE_ENTRIES.find((entry) => entry.entryId === entryId);
  if (row === undefined) throw new Error(`${entryId} must exist`);
  return row;
}

function freezeEntry(entry: JournalEntry): JournalEntry {
  return Object.freeze({
    ...entry,
    lines: Object.freeze(entry.lines.map((line) => Object.freeze({ ...line }))),
  });
}

describe('D03 reference solution', () => {
  it('derives the sample accounts, entries, line count and entry totals', () => {
    expect(SAMPLE_ACCOUNTS).toHaveLength(6);
    expect(new Set(SAMPLE_ACCOUNTS.map((account) => account.accountId)).size).toBe(6);
    expect(SAMPLE_ACCOUNTS.map((account) => account.accountId)).toEqual([
      'AC-101',
      'AC-102',
      'AC-201',
      'AC-301',
      'AC-401',
      'AC-501',
    ]);
    expect(
      SAMPLE_ACCOUNTS.reduce((sum, account) => sum + account.openingDebitUnits, 0),
    ).toBe(1500);
    expect(
      SAMPLE_ACCOUNTS.reduce((sum, account) => sum + account.openingCreditUnits, 0),
    ).toBe(1500);
    expect(
      SAMPLE_ACCOUNTS.every(
        (account) =>
          Number.isInteger(account.openingDebitUnits) &&
          account.openingDebitUnits >= 0 &&
          Number.isInteger(account.openingCreditUnits) &&
          account.openingCreditUnits >= 0,
      ),
    ).toBe(true);

    expect(SAMPLE_ENTRIES).toHaveLength(6);
    expect(new Set(SAMPLE_ENTRIES.map((entry) => entry.entryId)).size).toBe(6);
    expect(SAMPLE_ENTRIES.map((entry) => entry.entryId)).toEqual([
      'JE-101',
      'JE-102',
      'JE-103',
      'JE-104',
      'JE-105',
      'JE-106',
    ]);
    expect(SAMPLE_ENTRIES.map((entry) => entry.lines.length)).toEqual([2, 2, 2, 2, 2, 3]);
    expect(SAMPLE_ENTRIES.reduce((sum, entry) => sum + entry.lines.length, 0)).toBe(13);
    expect(SAMPLE_ENTRIES.every((entry) => isEntryBalanced(entry))).toBe(true);
    expect(entryTotals(sampleEntry('JE-106'))).toEqual({
      debitUnits: 75,
      creditUnits: 75,
      differenceUnits: 0,
    });
  });

  it('parses valid entries with normalization and rejects the invalid sample in order', () => {
    const valid = parseJournalEntry(RAW_VALID_ENTRY);
    expect(valid).toEqual({
      ok: true,
      entry: {
        entryId: 'JE-301',
        period: 4,
        lines: [
          { accountId: 'AC-101', side: 'debit', amountUnits: 125 },
          { accountId: 'AC-201', side: 'credit', amountUnits: 125 },
        ],
      },
    });

    const invalid = parseJournalEntry(RAW_INVALID_ENTRY);
    expect(invalid.ok).toBe(false);
    if (invalid.ok) throw new Error('the invalid sample must fail');
    expect(invalid.errors).toHaveLength(9);
    expect(invalid.errors).toEqual([
      { path: 'entryId', code: 'invalid-id' },
      { path: 'period', code: 'out-of-range' },
      { path: 'lines[0].accountId', code: 'invalid-id' },
      { path: 'lines[0].amountUnits', code: 'out-of-range' },
      { path: 'lines[1].side', code: 'invalid-option' },
      { path: 'lines[1].amountUnits', code: 'not-integer' },
      { path: 'lines[2].memo', code: 'unknown-key' },
      { path: 'alpha', code: 'unknown-key' },
      { path: 'zeta', code: 'unknown-key' },
    ]);
    expect('entry' in invalid).toBe(false);

    for (const badObject of [null, [], new Date(0), new Map(), 7, 'entry']) {
      expect(parseJournalEntry(badObject)).toEqual({
        ok: false,
        errors: [{ path: '$', code: 'not-object' }],
      });
    }
    class LedgerBox {
      readonly entryId = 'JE-999';
    }
    expect(parseJournalEntry(new LedgerBox())).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });

    expect(parseJournalEntry({})).toEqual({
      ok: false,
      errors: [
        { path: 'entryId', code: 'missing-field' },
        { path: 'period', code: 'missing-field' },
        { path: 'lines', code: 'missing-field' },
      ],
    });

    expect(
      parseJournalEntry({ entryId: undefined, period: undefined, lines: undefined }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'entryId', code: 'missing-field' },
        { path: 'period', code: 'missing-field' },
        { path: 'lines', code: 'missing-field' },
      ],
    });

    expect(
      parseJournalEntry({
        entryId: 5,
        period: Number.NaN,
        lines: 'two',
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'entryId', code: 'invalid-type' },
        { path: 'period', code: 'invalid-type' },
        { path: 'lines', code: 'invalid-type' },
      ],
    });

    expect(
      parseJournalEntry({
        entryId: 'JE-302',
        period: 1.5,
        lines: [],
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'period', code: 'not-integer' },
        { path: 'lines', code: 'out-of-range' },
      ],
    });

    expect(
      parseJournalEntry({
        entryId: 'JE-303',
        period: 1,
        lines: [{ accountId: 'AC-101', side: 'debit', amountUnits: 5 }],
      }),
    ).toEqual({
      ok: false,
      errors: [{ path: 'lines', code: 'out-of-range' }],
    });

    const tooManyLines = Array.from({ length: 21 }, () => ({
      accountId: 'AC-101',
      side: 'debit',
      amountUnits: 1,
    }));
    expect(
      parseJournalEntry({ entryId: 'JE-304', period: 1, lines: tooManyLines }),
    ).toEqual({
      ok: false,
      errors: [{ path: 'lines', code: 'out-of-range' }],
    });

    expect(
      parseJournalEntry({
        entryId: 'JE-305',
        period: 1,
        lines: [null, { accountId: 'AC-101', side: 'debit', amountUnits: 5 }],
      }),
    ).toEqual({
      ok: false,
      errors: [{ path: 'lines[0]', code: 'not-object' }],
    });

    expect(
      parseJournalEntry({
        entryId: 'JE-306',
        period: 1,
        lines: [
          { accountId: 5, side: 6, amountUnits: '5', zeta: 1, alpha: 2 },
          { accountId: 'AC-101', side: 'debit', amountUnits: 5 },
        ],
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'lines[0].accountId', code: 'invalid-type' },
        { path: 'lines[0].side', code: 'invalid-type' },
        { path: 'lines[0].amountUnits', code: 'invalid-type' },
        { path: 'lines[0].alpha', code: 'unknown-key' },
        { path: 'lines[0].zeta', code: 'unknown-key' },
      ],
    });

    expect(
      parseJournalEntry({
        entryId: 'JE-307',
        period: 0,
        lines: [
          { accountId: undefined, side: 'debit', amountUnits: 1 },
          { accountId: 'AC-101', side: 'credit', amountUnits: 100001 },
        ],
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'period', code: 'out-of-range' },
        { path: 'lines[0].accountId', code: 'missing-field' },
        { path: 'lines[1].amountUnits', code: 'out-of-range' },
      ],
    });

    expect(
      parseJournalEntry({
        entryId: 'JE-308',
        period: 1,
        lines: [
          { accountId: 'AC-101', side: 'debit', amountUnits: Number.POSITIVE_INFINITY },
          { accountId: 'AC-101', side: 'credit', amountUnits: 1 },
        ],
      }),
    ).toEqual({
      ok: false,
      errors: [{ path: 'lines[0].amountUnits', code: 'invalid-type' }],
    });

    expect(
      parseJournalEntry({
        zeta: 1,
        entryId: 'JE-309',
        middle: true,
        period: 12,
        alpha: 2,
        lines: [
          { zeta: 1, accountId: 'AC-101', side: 'debit', amountUnits: 1, alpha: 2 },
          { accountId: 'AC-102', side: 'credit', amountUnits: 1 },
        ],
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'lines[0].alpha', code: 'unknown-key' },
        { path: 'lines[0].zeta', code: 'unknown-key' },
        { path: 'alpha', code: 'unknown-key' },
        { path: 'middle', code: 'unknown-key' },
        { path: 'zeta', code: 'unknown-key' },
      ],
    });

    expect(
      parseJournalEntry({
        entryId: 'JE-310',
        period: 1,
        lines: [
          { accountId: 'AC-101', side: 'debit', amountUnits: 100000 },
          { accountId: 'AC-201', side: 'credit', amountUnits: 100000 },
        ],
      }),
    ).toEqual({
      ok: true,
      entry: {
        entryId: 'JE-310',
        period: 1,
        lines: [
          { accountId: 'AC-101', side: 'debit', amountUnits: 100000 },
          { accountId: 'AC-201', side: 'credit', amountUnits: 100000 },
        ],
      },
    });

    expect(
      parseJournalEntry({
        entryId: 'JE-312',
        period: 1,
        lines: [
          { accountId: 'AC-101', side: 'debit', amountUnits: 1 },
          { accountId: 'AC-102', side: 'credit', amountUnits: 1 },
        ],
      }),
    ).toEqual({
      ok: true,
      entry: {
        entryId: 'JE-312',
        period: 1,
        lines: [
          { accountId: 'AC-101', side: 'debit', amountUnits: 1 },
          { accountId: 'AC-102', side: 'credit', amountUnits: 1 },
        ],
      },
    });

    const frozenRaw = Object.freeze({
      entryId: 'je-311',
      period: 6,
      lines: Object.freeze([
        Object.freeze({ accountId: 'ac-102', side: 'debit', amountUnits: 8 }),
        Object.freeze({ accountId: 'ac-201', side: 'credit', amountUnits: 8 }),
      ]),
    });
    expect(parseJournalEntry(frozenRaw)).toEqual({
      ok: true,
      entry: {
        entryId: 'JE-311',
        period: 6,
        lines: [
          { accountId: 'AC-102', side: 'debit', amountUnits: 8 },
          { accountId: 'AC-201', side: 'credit', amountUnits: 8 },
        ],
      },
    });
  });

  it('computes normal sides, signed line units and entry totals', () => {
    expect(normalSide('asset')).toBe('debit');
    expect(normalSide('expense')).toBe('debit');
    expect(normalSide('liability')).toBe('credit');
    expect(normalSide('equity')).toBe('credit');
    expect(normalSide('revenue')).toBe('credit');
    expect(lineSignedUnits({ accountId: 'AC-101', side: 'debit', amountUnits: 125 })).toBe(
      125,
    );
    expect(lineSignedUnits({ accountId: 'AC-201', side: 'credit', amountUnits: 125 })).toBe(
      -125,
    );
    expect(entryTotals(sampleEntry('JE-106'))).toEqual({
      debitUnits: 75,
      creditUnits: 75,
      differenceUnits: 0,
    });
    expect(isEntryBalanced(sampleEntry('JE-106'))).toBe(true);
    expect(
      entryTotals({
        entryId: 'JE-900',
        period: 1,
        lines: [
          { accountId: 'AC-501', side: 'debit', amountUnits: 50 },
          { accountId: 'AC-101', side: 'credit', amountUnits: 40 },
        ],
      }),
    ).toEqual({ debitUnits: 50, creditUnits: 40, differenceUnits: 10 });
    expect(isEntryBalanced({ entryId: 'JE-901', period: 1, lines: [] })).toBe(true);
    expect(entryTotals({ entryId: 'JE-901', period: 1, lines: [] })).toEqual({
      debitUnits: 0,
      creditUnits: 0,
      differenceUnits: 0,
    });

    const frozen = freezeEntry(sampleEntry('JE-106'));
    const before = JSON.stringify(frozen);
    expect(entryTotals(frozen).debitUnits).toBe(75);
    expect(isEntryBalanced(frozen)).toBe(true);
    expect(JSON.stringify(frozen)).toBe(before);
  });

  it('validates posting issues in order and computes closing balances', () => {
    const posted = postEntries(SAMPLE_ACCOUNTS, SAMPLE_ENTRIES);
    expect(posted.ok).toBe(true);
    if (!posted.ok) throw new Error('the sample posting must succeed');
    expect(posted.entryCount).toBe(6);
    expect(posted.balances).toEqual([
      {
        accountId: 'AC-101',
        accountType: 'asset',
        normalSide: 'debit',
        openingDebitUnits: 1200,
        openingCreditUnits: 0,
        debitMovementUnits: 1020,
        creditMovementUnits: 480,
        closingDebitUnits: 2220,
        closingCreditUnits: 480,
        normalBalanceUnits: 1740,
      },
      {
        accountId: 'AC-102',
        accountType: 'asset',
        normalSide: 'debit',
        openingDebitUnits: 300,
        openingCreditUnits: 0,
        debitMovementUnits: 290,
        creditMovementUnits: 0,
        closingDebitUnits: 590,
        closingCreditUnits: 0,
        normalBalanceUnits: 590,
      },
      {
        accountId: 'AC-201',
        accountType: 'liability',
        normalSide: 'credit',
        openingDebitUnits: 0,
        openingCreditUnits: 700,
        debitMovementUnits: 300,
        creditMovementUnits: 325,
        closingDebitUnits: 300,
        closingCreditUnits: 1025,
        normalBalanceUnits: 725,
      },
      {
        accountId: 'AC-301',
        accountType: 'equity',
        normalSide: 'credit',
        openingDebitUnits: 0,
        openingCreditUnits: 800,
        debitMovementUnits: 0,
        creditMovementUnits: 0,
        closingDebitUnits: 0,
        closingCreditUnits: 800,
        normalBalanceUnits: 800,
      },
      {
        accountId: 'AC-401',
        accountType: 'revenue',
        normalSide: 'credit',
        openingDebitUnits: 0,
        openingCreditUnits: 0,
        debitMovementUnits: 0,
        creditMovementUnits: 1020,
        closingDebitUnits: 0,
        closingCreditUnits: 1020,
        normalBalanceUnits: 1020,
      },
      {
        accountId: 'AC-501',
        accountType: 'expense',
        normalSide: 'debit',
        openingDebitUnits: 0,
        openingCreditUnits: 0,
        debitMovementUnits: 215,
        creditMovementUnits: 0,
        closingDebitUnits: 215,
        closingCreditUnits: 0,
        normalBalanceUnits: 215,
      },
    ]);

    const invalid = postEntries(SAMPLE_ACCOUNTS, INVALID_POSTING_ENTRIES);
    expect(invalid.ok).toBe(false);
    if (invalid.ok) throw new Error('the invalid posting sample must fail');
    expect(invalid.errors).toEqual([
      { path: 'entries[0].lines[1].accountId', code: 'unknown-account' },
      { path: 'entries[1].entryId', code: 'duplicate-entry' },
      { path: 'entries[1]', code: 'unbalanced' },
    ]);
    expect('balances' in invalid).toBe(false);

    const ordered = postEntries(SAMPLE_ACCOUNTS, [
      {
        entryId: 'JE-210',
        period: 1,
        lines: [
          { accountId: 'AC-101', side: 'debit', amountUnits: 10 },
          { accountId: 'AC-201', side: 'credit', amountUnits: 10 },
        ],
      },
      {
        entryId: 'JE-210',
        period: 2,
        lines: [
          { accountId: 'AC-998', side: 'debit', amountUnits: 10 },
          { accountId: 'AC-999', side: 'credit', amountUnits: 8 },
        ],
      },
    ]);
    expect(ordered).toEqual({
      ok: false,
      errors: [
        { path: 'entries[1].lines[0].accountId', code: 'unknown-account' },
        { path: 'entries[1].lines[1].accountId', code: 'unknown-account' },
        { path: 'entries[1].entryId', code: 'duplicate-entry' },
        { path: 'entries[1]', code: 'unbalanced' },
      ],
    });

    const openingOnly = postEntries(SAMPLE_ACCOUNTS, []);
    expect(openingOnly.ok).toBe(true);
    if (!openingOnly.ok) throw new Error('the opening posting must succeed');
    expect(openingOnly.entryCount).toBe(0);
    expect(openingOnly.balances.map((balance) => balance.normalBalanceUnits)).toEqual([
      1200, 300, 700, 800, 0, 0,
    ]);
    expect(openingOnly.balances.every((balance) => balance.debitMovementUnits === 0)).toBe(
      true,
    );
    expect(openingOnly.balances.every((balance) => balance.creditMovementUnits === 0)).toBe(
      true,
    );

    const frozenAccounts = Object.freeze(SAMPLE_ACCOUNTS.map((account) => Object.freeze(account)));
    const frozenEntries = Object.freeze(SAMPLE_ENTRIES.map(freezeEntry));
    const beforeAccounts = JSON.stringify(frozenAccounts);
    const beforeEntries = JSON.stringify(frozenEntries);
    expect(postEntries(frozenAccounts, frozenEntries)).toEqual(posted);
    expect(JSON.stringify(frozenAccounts)).toBe(beforeAccounts);
    expect(JSON.stringify(frozenEntries)).toBe(beforeEntries);
  });

  it('filters entries by period and builds the trial balance', () => {
    const period1 = entriesInPeriod(SAMPLE_ENTRIES, 1);
    expect(period1.map((entry) => entry.entryId)).toEqual(['JE-101', 'JE-102', 'JE-103']);
    expect(period1.reduce((sum, entry) => sum + entryTotals(entry).debitUnits, 0)).toBe(1030);

    const period2 = entriesInPeriod(SAMPLE_ENTRIES, 2);
    expect(period2.map((entry) => entry.entryId)).toEqual(['JE-104', 'JE-105']);
    expect(period2.reduce((sum, entry) => sum + entryTotals(entry).debitUnits, 0)).toBe(720);

    const period3 = entriesInPeriod(SAMPLE_ENTRIES, 3);
    expect(period3.map((entry) => entry.entryId)).toEqual(['JE-106']);
    expect(period3.reduce((sum, entry) => sum + entryTotals(entry).debitUnits, 0)).toBe(75);
    expect(entriesInPeriod(SAMPLE_ENTRIES, 9)).toEqual([]);

    const frozenEntries = Object.freeze(SAMPLE_ENTRIES.map(freezeEntry));
    expect(entriesInPeriod(frozenEntries, 2)).toHaveLength(2);
    expect(frozenEntries).toHaveLength(6);

    const posted = postEntries(SAMPLE_ACCOUNTS, SAMPLE_ENTRIES);
    if (!posted.ok) throw new Error('the sample posting must succeed');
    expect(trialBalance(posted.balances)).toEqual({
      accountCount: 6,
      totalDebitUnits: 3325,
      totalCreditUnits: 3325,
      differenceUnits: 0,
      balanced: true,
    });
    expect(trialBalance([])).toEqual({
      accountCount: 0,
      totalDebitUnits: 0,
      totalCreditUnits: 0,
      differenceUnits: 0,
      balanced: true,
    });

    const frozenBalances = Object.freeze(posted.balances.map((balance) => Object.freeze(balance)));
    const oneUnitOff = Object.freeze([
      Object.freeze({ ...frozenBalances[0]!, closingDebitUnits: frozenBalances[0]!.closingDebitUnits + 1 }),
      ...frozenBalances.slice(1),
    ]);
    expect(trialBalance(oneUnitOff)).toEqual({
      accountCount: 6,
      totalDebitUnits: 3326,
      totalCreditUnits: 3325,
      differenceUnits: 1,
      balanced: false,
    });
    expect(frozenBalances[0]!.closingDebitUnits).toBe(2220);
  });

  it('computes type normal balances and the ledger summary', () => {
    const posted = postEntries(SAMPLE_ACCOUNTS, SAMPLE_ENTRIES);
    if (!posted.ok) throw new Error('the sample posting must succeed');
    const typeBalances = typeNormalBalanceUnits(posted.balances);
    expect(typeBalances).toEqual({
      asset: 2330,
      liability: 725,
      equity: 800,
      revenue: 1020,
      expense: 215,
    });
    expect(typeNormalBalanceUnits([])).toEqual({
      asset: 0,
      liability: 0,
      equity: 0,
      revenue: 0,
      expense: 0,
    });
    expect(accountingEquationDifferenceUnits(typeBalances)).toBe(0);
    expect(
      accountingEquationDifferenceUnits({
        asset: 100,
        liability: 40,
        equity: 30,
        revenue: 20,
        expense: 0,
      }),
    ).toBe(10);

    expect(summarizeLedger(posted.balances, SAMPLE_ENTRIES)).toEqual({
      accountCount: 6,
      entryCount: 6,
      lineCount: 13,
      totalDebitUnits: 3325,
      totalCreditUnits: 3325,
      differenceUnits: 0,
      balanced: true,
      typeNormalBalanceUnits: {
        asset: 2330,
        liability: 725,
        equity: 800,
        revenue: 1020,
        expense: 215,
      },
      accountingEquationDifferenceUnits: 0,
    });
    expect(summarizeLedger([], [])).toEqual({
      accountCount: 0,
      entryCount: 0,
      lineCount: 0,
      totalDebitUnits: 0,
      totalCreditUnits: 0,
      differenceUnits: 0,
      balanced: true,
      typeNormalBalanceUnits: {
        asset: 0,
        liability: 0,
        equity: 0,
        revenue: 0,
        expense: 0,
      },
      accountingEquationDifferenceUnits: 0,
    });

    const frozenBalances = Object.freeze(posted.balances.map((balance) => Object.freeze(balance)));
    const frozenEntries = Object.freeze(SAMPLE_ENTRIES.map(freezeEntry));
    const beforeBalances = JSON.stringify(frozenBalances);
    const beforeEntries = JSON.stringify(frozenEntries);
    expect(summarizeLedger(frozenBalances, frozenEntries)).toEqual(
      summarizeLedger(posted.balances, SAMPLE_ENTRIES),
    );
    expect(JSON.stringify(frozenBalances)).toBe(beforeBalances);
    expect(JSON.stringify(frozenEntries)).toBe(beforeEntries);
  });

  it('is deterministic on repeated calls and derives the ten pinned answers', () => {
    const posted = postEntries(SAMPLE_ACCOUNTS, SAMPLE_ENTRIES);
    if (!posted.ok) throw new Error('the sample posting must succeed');
    const invalidEntry = parseJournalEntry(RAW_INVALID_ENTRY);
    if (invalidEntry.ok) throw new Error('the invalid entry sample must fail');
    const validEntry = parseJournalEntry(RAW_VALID_ENTRY);
    if (!validEntry.ok) throw new Error('the valid entry sample must parse');
    const invalidPosting = postEntries(SAMPLE_ACCOUNTS, INVALID_POSTING_ENTRIES);
    if (invalidPosting.ok) throw new Error('the invalid posting sample must fail');
    const summary = summarizeLedger(posted.balances, SAMPLE_ENTRIES);
    const cash = posted.balances.find((balance) => balance.accountId === 'AC-101');
    if (cash === undefined) throw new Error('AC-101 must exist');
    const period2DebitUnits = entriesInPeriod(SAMPLE_ENTRIES, 2).reduce(
      (sum, entry) => sum + entryTotals(entry).debitUnits,
      0,
    );
    const lineCount = SAMPLE_ENTRIES.reduce((sum, entry) => sum + entry.lines.length, 0);

    const answers = {
      'd03-sample-account-count': String(SAMPLE_ACCOUNTS.length),
      'd03-invalid-entry-issue-count': String(invalidEntry.errors.length),
      'd03-sample-entry-count': String(SAMPLE_ENTRIES.length),
      'd03-je-106-debit-units': String(entryTotals(sampleEntry('JE-106')).debitUnits),
      'd03-invalid-posting-issue-count': String(invalidPosting.errors.length),
      'd03-total-line-count': String(lineCount),
      'd03-period-2-debit-units': String(period2DebitUnits),
      'd03-closing-total-debit-units': String(trialBalance(posted.balances).totalDebitUnits),
      'd03-cash-normal-balance-units': String(cash.normalBalanceUnits),
      'd03-equation-difference-units': String(summary.accountingEquationDifferenceUnits),
    };
    expect(validEntry.entry.entryId).toBe('JE-301');
    expect(validEntry.entry.lines[0]?.accountId).toBe('AC-101');
    expect(answers).toEqual({
      'd03-sample-account-count': '6',
      'd03-invalid-entry-issue-count': '9',
      'd03-sample-entry-count': '6',
      'd03-je-106-debit-units': '75',
      'd03-invalid-posting-issue-count': '3',
      'd03-total-line-count': '13',
      'd03-period-2-debit-units': '720',
      'd03-closing-total-debit-units': '3325',
      'd03-cash-normal-balance-units': '1740',
      'd03-equation-difference-units': '0',
    });

    expect(postEntries(SAMPLE_ACCOUNTS, SAMPLE_ENTRIES)).toEqual(posted);
    expect(parseJournalEntry(RAW_VALID_ENTRY)).toEqual(validEntry);
    expect(parseJournalEntry(RAW_INVALID_ENTRY)).toEqual(invalidEntry);
    expect(summarizeLedger(posted.balances, SAMPLE_ENTRIES)).toEqual(summary);
    expect(entriesInPeriod(SAMPLE_ENTRIES, 2)).toEqual(
      entriesInPeriod(SAMPLE_ENTRIES, 2),
    );
  });
});
