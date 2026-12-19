# D03 — Briar Cove double-entry ledger balancing engine (fictional)

Status: reviewed optional pilot brief, 2026-12-19. The five-part assessment is registered as
`reviewed` in `apps/web/src/content/capstone-assessments.json`. The review record and limits
are in [`D03-review.md`](D03-review.md). Spanish: [`D03-brief-es.md`](D03-brief-es.md).

## Fictional-domain notice

All office names, account identifiers, entry identifiers, period numbers, amounts, units,
thresholds, checks and rules in this brief are synthetic. The data, formulas, checks and rules
are **fictional course data for Categorical TypeScript D03**, written on 2026-12-19. They are
not real accounting, bookkeeping, double-entry, audit, tax, financial-reporting, legal or
regulatory data, rules or advice. No real business, ledger, account, accounting standard,
statute, regulation or record is described or cited. `amountUnits`, opening balances, movement
totals, closing balances and summary values are synthetic ledger units, not money. Period
numbers 1 to 12 are synthetic course period labels, not months, quarters or dates. This
English brief is paired with the Spanish brief in [`D03-brief-es.md`](D03-brief-es.md); both are
learner-facing and must keep equal meaning.

## Project brief

### Title

D03 — Briar Cove double-entry ledger balancing engine (fictional): typed ledger intake,
balanced-entry posting, trial balance and summary

### Situation

The fictional Briar Cove accounting studio needs one small, dependable TypeScript library for
its synthetic ledger. The studio records a small chart of accounts with opening debit and
credit balances, posts synthetic journal entries with two or more debit and credit lines, and
checks that each entry balances. It needs exact rules for validating and normalizing untrusted
entries, computing account balances, filtering entries by period, building a trial balance and
summarizing the ledger by account type. Reviewers need exact rules they can test without a
network connection, real accounting system or external data.

You build a **pure functional TypeScript library**. It owns the readonly model, strict intake
parsing, entry checks, posting, period filtering, trial balance and summary. It uses no React,
browser APIs, storage, network, clock, random calls, `any`, unchecked type assertion or
unexpected suppressed error. The app workspace in this course keeps your source and notes only;
you run TypeScript and tests in your own terminal or editor. D03 is an optional domain capstone,
independent of C01 to C06, D01 and D02, and opens after the reviewed pilot modules M13 and M14.
It does not depend on a pension library, claims library, bond library or a real accounting
system.

### Scope

In scope:

- A typed, readonly account, journal line, journal entry, balance, posting, trial balance and
  summary model with literal unions for account type and entry side.
- A strict `parseJournalEntry` function for untrusted values with accumulated issues in a fixed
  order, identifier normalization, line checks and extra-key checks.
- Exhaustive normal-side and signed-line helpers, entry totals and a balance check.
- Deterministic posting validation in a fixed issue order and account balances in chart order.
- Period filtering, a trial balance, account-type normal balance totals and a synthetic
  accounting-equation check.
- Finite sample accounts and entries, a verification table, deterministic unit tests and
  written evidence.

Out of scope:

- Real accounting, bookkeeping, double-entry bookkeeping, audit, tax, financial reporting,
  accounting standards, currency, money, rounding conventions, tax rates, journal approval,
  posting reversals, adjustments, depreciation, inventory, consolidation or legal rules.
- A backend, database, accounts, sign-in, server storage, cloud sync, import from a real
  ledger system, file import/export, e-mail, telemetry, analytics, an LLM, an API key, a
  provider SDK or a runtime CDN.
- Editing learner code, compiling or executing learner code in the course browser (ADR 0014).
- Tamper-proof enforcement or a security claim. C01 to C06 already cover a checks-only capstone
  gate; D03 reuses that gate without changing it.
- Real accounting, audit or regulatory compliance, accessibility certification or Spanish
  certification. Automated checks and author review are evidence, not certification.

### Model and sample ledger

Define these types with readonly fields and literal unions:

```ts
export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
export type NormalSide = 'debit' | 'credit';
export type EntrySide = 'debit' | 'credit';

export type Account = {
  readonly accountId: string;
  readonly accountType: AccountType;
  readonly openingDebitUnits: number;
  readonly openingCreditUnits: number;
};

export type JournalLine = {
  readonly accountId: string;
  readonly side: EntrySide;
  readonly amountUnits: number;
};

export type JournalEntry = {
  readonly entryId: string;
  readonly period: number;
  readonly lines: readonly JournalLine[];
};
```

A trusted `Account` has an account identifier that matches `/^AC-\d{3}$/`, a valid
`AccountType`, and non-negative integer `openingDebitUnits` and `openingCreditUnits`. A trusted
`JournalEntry` has an entry identifier that matches `/^JE-\d{3}$/`, an integer `period` from 1
to 12, and between 2 and 20 lines. Each trusted line has an account identifier that matches
`/^AC-\d{3}$/`, a valid entry side and an integer `amountUnits` from 1 to 100000. Trusted
constants and parsed entries follow these rules; untrusted input goes through
`parseJournalEntry`. Trusted `Account` values have unique account identifiers. Trusted
`JournalEntry` values never come from unvalidated input.

Define this exact fictional sample chart and sample journal:

```ts
export const SAMPLE_ACCOUNTS: readonly Account[] = [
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

export const SAMPLE_ENTRIES: readonly JournalEntry[] = [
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
```

The chart uses account ids `AC-101` to `AC-501`; the journal uses entry ids `JE-101` to
`JE-106`. Both lists are synthetic course rows and are not derived from a real business, ledger
or accounting record. Opening debits total `1200 + 300 = 1500` and opening credits total
`700 + 800 = 1500`.

### Entry intake validation and normalization

An incoming journal entry is untrusted. Define:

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
  | { readonly ok: true; readonly entry: JournalEntry }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
```

Write:

```ts
export function parseJournalEntry(raw: unknown): ParseResult;
```

`parseJournalEntry(raw)` never throws for bad input. It returns `ok: false` with every
independent issue and no partial entry, or `ok: true` with a new normalized entry. It never
mutates `raw`. Follow this exact order and these rules:

1. If `raw` is not a plain object (so `null`, an array, a primitive, a function, a `Date`, a
   `Map` or a class instance fails), return one issue at path `$` with code `not-object` and
   stop.
2. Validate top-level scalar fields in this order: `entryId`, `period`. Each scalar field
   produces at most one issue.
3. Validate `lines`. If it is absent or `undefined`, give `lines` (`missing-field`). If it is
   not an array, give `lines` (`invalid-type`). If it is an array, first check its element
   count: fewer than 2 or more than 20 elements gives `lines` (`out-of-range`). Then validate
   every present element in index order even when the count is out of range.
4. For each line at index `i`, path prefix `lines[i]`: if the element is not a plain object,
   give one issue at `lines[i]` with code `not-object` and skip its fields. Otherwise validate
   its scalar fields in this order: `accountId`, `side`, `amountUnits`. Each scalar field
   produces at most one issue at path `lines[i].field`. Then extra keys in that line object
   (keys other than those three known fields), wherever they appear, give `unknown-key` at
   `lines[i].key` in ascending default JavaScript string order (`sort()`), appended after that
   line's scalar-field issues.
5. After every line is checked, extra keys on the top-level object (keys other than `entryId`,
   `period` and `lines`), wherever they appear, give `unknown-key` at the key name in ascending
   default JavaScript string order (`sort()`), appended after all line issues.
6. `entryId`: absent or `undefined` gives `missing-field`; a non-string gives `invalid-type`;
   otherwise trim surrounding whitespace and convert to upper case. If the normalized value
   does not match `/^JE-\d{3}$/`, give `invalid-id`; otherwise keep the normalized value.
7. `period`: absent or `undefined` gives `missing-field`; a non-number or non-finite number
   gives `invalid-type`; a finite non-integer gives `not-integer`; a value below 1 or above 12
   gives `out-of-range`; otherwise keep the value.
8. Line `accountId`: absent or `undefined` gives `missing-field`; a non-string gives
   `invalid-type`; otherwise trim surrounding whitespace and convert to upper case. If the
   normalized value does not match `/^AC-\d{3}$/`, give `invalid-id`; otherwise keep the
   normalized value.
9. Line `side`: absent or `undefined` gives `missing-field`; a non-string gives `invalid-type`;
   a string other than `'debit'` or `'credit'` gives `invalid-option`; otherwise keep the value.
10. Line `amountUnits`: absent or `undefined` gives `missing-field`; a non-number or non-finite
    number gives `invalid-type`; a finite non-integer gives `not-integer`; a value below 1 or
    above 100000 gives `out-of-range`; otherwise keep the value.
11. If any issue exists, return `ok: false` with every issue in exactly the order above and no
    partial entry. Otherwise return `ok: true` and the new normalized `JournalEntry` with
    normalized `entryId`, `period` and new line objects with normalized `accountId`s. The
    parsed result is not mutated and the input is not changed.

Use these two exact fixtures in your tests:

```ts
const RAW_VALID_ENTRY = {
  entryId: '  je-301  ',
  period: 4,
  lines: [
    { accountId: ' ac-101 ', side: 'debit', amountUnits: 125 },
    { accountId: 'AC-201', side: 'credit', amountUnits: 125 },
  ],
};

const RAW_INVALID_ENTRY = {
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
```

`parseJournalEntry(RAW_VALID_ENTRY)` returns `ok: true` with entry id `JE-301`, account ids
`AC-101` and `AC-201`, period `4` and unchanged sides and amounts.
`parseJournalEntry(RAW_INVALID_ENTRY)` returns `ok: false` with these nine issues in this exact
order:

- `entryId` (`invalid-id`)
- `period` (`out-of-range`)
- `lines[0].accountId` (`invalid-id`)
- `lines[0].amountUnits` (`out-of-range`)
- `lines[1].side` (`invalid-option`)
- `lines[1].amountUnits` (`not-integer`)
- `lines[2].memo` (`unknown-key`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

### Normal sides, signed lines and entry totals

Define these functions and type:

```ts
export function normalSide(accountType: AccountType): NormalSide;
export function lineSignedUnits(line: JournalLine): number;
export type EntryTotals = {
  readonly debitUnits: number;
  readonly creditUnits: number;
  readonly differenceUnits: number;
};
export function entryTotals(entry: JournalEntry): EntryTotals;
export function isEntryBalanced(entry: JournalEntry): boolean;
```

Use exhaustive `switch` with a default branch `assertNever(value: never): never` over
`AccountType`, `EntrySide` and the line side where a switch is used. Do not use an unchecked
cast or silent fallback. The exact fictional rules are synthetic:

- `normalSide(accountType)`: `'asset'` and `'expense'` give `'debit'`; `'liability'`, `'equity'`
  and `'revenue'` give `'credit'`.
- `lineSignedUnits(line)` is `line.amountUnits` for `'debit'` and `-line.amountUnits` for
  `'credit'`.
- `entryTotals(entry)` sums `debitUnits` from all `'debit'` lines and `creditUnits` from all
  `'credit'` lines in order, then returns `differenceUnits: debitUnits - creditUnits`. An entry
  with no lines returns zeros for all three fields. It never mutates `entry`.
- `isEntryBalanced(entry)` is `entryTotals(entry).differenceUnits === 0`. It never mutates
  `entry`.

### Posting validation and account balances

Define these types and function:

```ts
export type AccountBalance = {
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

export type PostingCode = 'unknown-account' | 'duplicate-entry' | 'unbalanced';

export type PostingIssue = {
  readonly path: string;
  readonly code: PostingCode;
};

export type PostingResult =
  | {
      readonly ok: true;
      readonly balances: readonly AccountBalance[];
      readonly entryCount: number;
    }
  | { readonly ok: false; readonly errors: readonly PostingIssue[] };

export function postEntries(
  accounts: readonly Account[],
  entries: readonly JournalEntry[],
): PostingResult;
```

The semantics are exact:

- `postEntries(accounts, entries)` validates every entry in stored order before it builds any
  balance. It collects every issue. For each entry at index `i`:
  - For each line at index `j` whose `accountId` is not present in `accounts`, add
    `{ path: 'entries[i].lines[j].accountId', code: 'unknown-account' }` in line order.
  - If the entry id was already seen in an earlier entry, add
    `{ path: 'entries[i].entryId', code: 'duplicate-entry' }`. Record the entry id on its first
    occurrence regardless of other issues.
  - If `isEntryBalanced(entry)` is false, add `{ path: 'entries[i]', code: 'unbalanced' }`.
- For one entry, issues appear in this order: unknown-account issues in line order, then a
  duplicate-entry issue, then an unbalanced issue. Issues appear in entry order.
- If any issue exists, return `ok: false` with every error in that exact order and no
  `balances` or partial balances.
- Otherwise build one `AccountBalance` for each account in `accounts` order and return
  `ok: true` with those balances and `entryCount: entries.length`. Never mutate `accounts` or
  `entries`. For each account:
  - `openingDebitUnits` and `openingCreditUnits` are copied from the account.
  - `debitMovementUnits` and `creditMovementUnits` are the sums of the posted line
    `amountUnits` for that account on each side.
  - `closingDebitUnits = openingDebitUnits + debitMovementUnits`.
  - `closingCreditUnits = openingCreditUnits + creditMovementUnits`.
  - `normalSide` is `normalSide(account.accountType)`.
  - `normalBalanceUnits` is `closingDebitUnits - closingCreditUnits` when `normalSide` is
    `'debit'`, and `closingCreditUnits - closingDebitUnits` when `normalSide` is `'credit'`.
- An empty entry list returns the opening balances in chart order, zero movements and
  `entryCount: 0`.

Use this exact invalid posting fixture in your tests:

```ts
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
```

`postEntries(SAMPLE_ACCOUNTS, INVALID_POSTING_ENTRIES)` returns `ok: false` with these three
issues in this exact order:

- `entries[0].lines[1].accountId` (`unknown-account`)
- `entries[1].entryId` (`duplicate-entry`)
- `entries[1]` (`unbalanced`)

### Period filters and trial balance

Define these types and functions:

```ts
export type TrialBalance = {
  readonly accountCount: number;
  readonly totalDebitUnits: number;
  readonly totalCreditUnits: number;
  readonly differenceUnits: number;
  readonly balanced: boolean;
};

export function entriesInPeriod(
  entries: readonly JournalEntry[],
  period: number,
): readonly JournalEntry[];
export function trialBalance(balances: readonly AccountBalance[]): TrialBalance;
```

The semantics are exact:

- `entriesInPeriod(entries, period)` returns a new list with every entry whose `entry.period`
  equals `period`, in stored order. It returns an empty list when none match and never mutates
  `entries`.
- `trialBalance(balances)` sums `closingDebitUnits` into `totalDebitUnits` and
  `closingCreditUnits` into `totalCreditUnits` in list order, sets
  `differenceUnits: totalDebitUnits - totalCreditUnits`, sets `balanced` to
  `differenceUnits === 0` and sets `accountCount` to `balances.length`. An empty list returns
  `accountCount: 0`, all totals and difference `0`, and `balanced: true`. It never mutates
  `balances`.

### Ledger summary, type balances and equation check

Define these types and functions:

```ts
export type AccountTypeBalances = Readonly<Record<AccountType, number>>;

export type LedgerSummary = {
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

export function typeNormalBalanceUnits(
  balances: readonly AccountBalance[],
): AccountTypeBalances;
export function accountingEquationDifferenceUnits(
  typeNormalBalanceUnits: AccountTypeBalances,
): number;
export function summarizeLedger(
  balances: readonly AccountBalance[],
  entries: readonly JournalEntry[],
): LedgerSummary;
```

The semantics are exact:

- `typeNormalBalanceUnits(balances)` starts with zero for each of `asset`, `liability`,
  `equity`, `revenue` and `expense`, then adds each `balance.normalBalanceUnits` to the entry
  for its `balance.accountType`. An empty list returns all five keys with zero. It never mutates
  `balances`.
- `accountingEquationDifferenceUnits(typeBalances)` returns the synthetic course check
  `asset - liability - equity - revenue + expense`. This is a fictional arithmetic check for
  the sample ledger, not a real accounting standard or reporting rule. It never mutates its
  argument.
- `summarizeLedger(balances, entries)` returns a `LedgerSummary` with:
  - `accountCount`: the number of balances.
  - `entryCount`: the number of entries.
  - `lineCount`: the sum of `entry.lines.length` over all entries in order.
  - `totalDebitUnits`, `totalCreditUnits`, `differenceUnits` and `balanced`: the values from
    `trialBalance(balances)`.
  - `typeNormalBalanceUnits`: the value from `typeNormalBalanceUnits(balances)`.
  - `accountingEquationDifferenceUnits`: the value from
    `accountingEquationDifferenceUnits(typeNormalBalanceUnits(balances))`.
  - Empty balances and entries return all counts, totals, type balances, difference and
    equation difference as `0` with `balanced: true`. It never mutates its inputs.

### Required API and file layout

The library must export at least these names with the declared types and signatures. File split
is your choice; a small split by concern is recommended. Keep the module pure and free of
React, browser APIs, storage, network, clock and random calls.

```ts
export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
export type NormalSide = 'debit' | 'credit';
export type EntrySide = 'debit' | 'credit';
export type Account = {
  readonly accountId: string;
  readonly accountType: AccountType;
  readonly openingDebitUnits: number;
  readonly openingCreditUnits: number;
};
export type JournalLine = {
  readonly accountId: string;
  readonly side: EntrySide;
  readonly amountUnits: number;
};
export type JournalEntry = {
  readonly entryId: string;
  readonly period: number;
  readonly lines: readonly JournalLine[];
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
  | { readonly ok: true; readonly entry: JournalEntry }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
export type EntryTotals = {
  readonly debitUnits: number;
  readonly creditUnits: number;
  readonly differenceUnits: number;
};
export type AccountBalance = {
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
export type PostingCode = 'unknown-account' | 'duplicate-entry' | 'unbalanced';
export type PostingIssue = {
  readonly path: string;
  readonly code: PostingCode;
};
export type PostingResult =
  | {
      readonly ok: true;
      readonly balances: readonly AccountBalance[];
      readonly entryCount: number;
    }
  | { readonly ok: false; readonly errors: readonly PostingIssue[] };
export type TrialBalance = {
  readonly accountCount: number;
  readonly totalDebitUnits: number;
  readonly totalCreditUnits: number;
  readonly differenceUnits: number;
  readonly balanced: boolean;
};
export type AccountTypeBalances = Readonly<Record<AccountType, number>>;
export type LedgerSummary = {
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
export const SAMPLE_ACCOUNTS: readonly Account[];
export const SAMPLE_ENTRIES: readonly JournalEntry[];
export function parseJournalEntry(raw: unknown): ParseResult;
export function normalSide(accountType: AccountType): NormalSide;
export function lineSignedUnits(line: JournalLine): number;
export function entryTotals(entry: JournalEntry): EntryTotals;
export function isEntryBalanced(entry: JournalEntry): boolean;
export function postEntries(
  accounts: readonly Account[],
  entries: readonly JournalEntry[],
): PostingResult;
export function entriesInPeriod(
  entries: readonly JournalEntry[],
  period: number,
): readonly JournalEntry[];
export function trialBalance(balances: readonly AccountBalance[]): TrialBalance;
export function typeNormalBalanceUnits(
  balances: readonly AccountBalance[],
): AccountTypeBalances;
export function accountingEquationDifferenceUnits(
  typeNormalBalanceUnits: AccountTypeBalances,
): number;
export function summarizeLedger(
  balances: readonly AccountBalance[],
  entries: readonly JournalEntry[],
): LedgerSummary;
```

### Sample derivations

| Check | Value | Derivation |
|---|---|---|
| Sample account count | `6` | `SAMPLE_ACCOUNTS` has six rows, `AC-101` to `AC-501`. |
| Invalid entry issue count | `9` | `RAW_INVALID_ENTRY` gives `entryId` (`invalid-id`), `period` (`out-of-range`), `lines[0].accountId` (`invalid-id`), `lines[0].amountUnits` (`out-of-range`), `lines[1].side` (`invalid-option`), `lines[1].amountUnits` (`not-integer`), `lines[2].memo` (`unknown-key`), `alpha` (`unknown-key`) and `zeta` (`unknown-key`). |
| Sample entry count | `6` | `SAMPLE_ENTRIES` has six rows, `JE-101` to `JE-106`. |
| JE-106 debit units | `75` | Lines debit `AC-102` for `40` and `AC-501` for `35`, so `40 + 35 = 75`; credit `AC-201` for `75`; difference `0`. |
| Invalid posting issue count | `3` | `INVALID_POSTING_ENTRIES` gives `entries[0].lines[1].accountId` (`unknown-account`), `entries[1].entryId` (`duplicate-entry`) and `entries[1]` (`unbalanced`). |
| Total journal line count | `13` | Entry line counts are `2,2,2,2,2,3`: `2+2+2+2+2+3 = 13`. |
| Period 2 debit units | `720` | `entriesInPeriod(SAMPLE_ENTRIES, 2)` returns `JE-104` (debit `300`) and `JE-105` (debit `420`): `300 + 420 = 720`. |
| Closing trial-balance debit total | `3325` | Closing debits are `2220,590,300,0,0,215`: `2220+590+300+0+0+215 = 3325`; closing credits are `480,0,1025,800,1020,0 = 3325`. |
| Cash closing normal balance | `1740` | `AC-101` is an asset with normal side debit: opening debit `1200`, debit movement `600+420=1020`, credit movement `180+300=480`, so `1200 + 1020 - 480 = 1740`. |
| Accounting-equation difference | `0` | Type normal balances are asset `1740+590=2330`, liability `725`, equity `800`, revenue `1020` and expense `215`; `2330 - 725 - 800 - 1020 + 215 = 0`. |

Per-account sample table after posting `SAMPLE_ENTRIES` to `SAMPLE_ACCOUNTS`:

| Account | Type | Normal side | Opening debit | Opening credit | Debit movement | Credit movement | Closing debit | Closing credit | Normal balance |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| `AC-101` | `asset` | `debit` | 1200 | 0 | 1020 | 480 | 2220 | 480 | 1740 |
| `AC-102` | `asset` | `debit` | 300 | 0 | 290 | 0 | 590 | 0 | 590 |
| `AC-201` | `liability` | `credit` | 0 | 700 | 300 | 325 | 300 | 1025 | 725 |
| `AC-301` | `equity` | `credit` | 0 | 800 | 0 | 0 | 0 | 800 | 800 |
| `AC-401` | `revenue` | `credit` | 0 | 0 | 0 | 1020 | 0 | 1020 | 1020 |
| `AC-501` | `expense` | `debit` | 0 | 0 | 215 | 0 | 215 | 0 | 215 |

`postEntries(SAMPLE_ACCOUNTS, SAMPLE_ENTRIES)` returns `ok: true` with `entryCount: 6` and
the six balances above in chart order. `trialBalance` gives `accountCount: 6`,
`totalDebitUnits: 3325`, `totalCreditUnits: 3325`, `differenceUnits: 0` and `balanced: true`.
`typeNormalBalanceUnits` gives the five type normal balances above (`asset` 2330, `liability`
725, `equity` 800, `revenue` 1020, `expense` 215). `summarizeLedger` gives `accountCount: 6`, `entryCount: 6`, `lineCount: 13`,
`totalDebitUnits: 3325`, `totalCreditUnits: 3325`, `differenceUnits: 0`, `balanced: true`,
those type normal balances and `accountingEquationDifferenceUnits: 0`.

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with `strict` enabled and Node.js from the course
baseline. Run `npx tsc --noEmit`, then your test command in your own terminal or editor. Record
each actual command and exit status. Tests must cover:

- Model and sample ledger: readonly fields, literal unions, unique ids, valid ranges, exact
  sample rows and entries, opening debit and credit totals and trusted-call boundaries.
- Entry intake: every parse code, top-level field order, line count boundaries 2 and 20,
  non-plain top-level values and lines, every line field rule, explicit `undefined`, extra keys
  anywhere in top-level and line objects with sorted order, identifier normalization, boundary
  amounts, no partial entry, no thrown error on bad input and no mutation of frozen raw input.
- Normal sides and totals: exhaustive helpers, signed line units, `entryTotals` sums and
  difference, empty entry zeros, `isEntryBalanced` and frozen inputs.
- Posting: unknown-account, duplicate-entry and unbalanced issue order, accumulation across
  entries, no partial balances on failure, empty entry list, chart order, every balance field,
  normal-balance signs and frozen inputs.
- Period filters and trial balance: stored-order filtering, empty period, period debit sums,
  balanced and unbalanced trial balances, empty trial balance and frozen inputs.
- Summary and evidence: type normal balances, all five zero keys on an empty list, synthetic
  accounting-equation difference, every summary field on sample and empty inputs, determinism
  on repeated calls, the ten exact answers derived in tests, and evidence that records files,
  design decisions, commands, exit statuses, derivations and limits.

The compiler checks the declared types. It does not prove that a function is pure for every
input or that every test covers every value. Every account, entry, period, amount, balance and
unit is synthetic and applies only to the sample. D03 makes no real accounting, bookkeeping,
audit, tax, financial-reporting or legal decision or advice. The course app does not compile or
run your project source (ADR 0014). The course checks-only gate checks your exact answers, five
part evidence fields and notes; it does not verify your library code or tests for you. Automated
checks and author review are not human review, Spanish certification or accounting compliance.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types, constants and API exist with readonly fields, literal unions and no `any`, unchecked type assertion or unexpected suppressed errors. |
| AC-02 | `SAMPLE_ACCOUNTS` and `SAMPLE_ENTRIES` match the brief exactly with unique valid identifiers; functions read fields and never hardcode sample values. |
| AC-03 | `parseJournalEntry` rejects non-plain objects, validates top-level fields in order, validates line count boundaries, normalizes identifiers, accumulates every independent issue, never throws for bad input and returns no partial entry. |
| AC-04 | Line parsing rejects non-plain line objects, validates `accountId`, `side` and `amountUnits` in order, and appends sorted extra-key issues for each line before sorted top-level extra-key issues. |
| AC-05 | `normalSide` and the entry-side logic use exhaustive `switch` with `assertNever`; `lineSignedUnits`, `entryTotals` and `isEntryBalanced` match the exact sums, difference, empty behavior and immutability rules. |
| AC-06 | `postEntries` validates unknown accounts in line order, duplicate entry ids and unbalanced entries in that exact per-entry order, accumulates every issue across entries and returns no partial balances when any issue exists. |
| AC-07 | `postEntries` returns balances in chart order with every opening, movement, closing, normal-side and normal-balance field; `trialBalance` returns the exact totals, difference, balance flag, account count and empty-list behavior. |
| AC-08 | `entriesInPeriod` preserves stored order; `typeNormalBalanceUnits` returns every account-type key including zeros; `accountingEquationDifferenceUnits` and `summarizeLedger` match every declared field and empty-input rule. |
| AC-09 | Deterministic tests derive every sample value, including the ten exact answers with intermediate arithmetic, row-level reasoning and the synthetic accounting-equation difference. |
| AC-10 | Tests cover every parse code, every helper branch, line-count and amount boundaries, extra keys in any position, posting issue ordering, period filters, empty and frozen inputs and repeated calls. |
| AC-11 | All functions are pure: no React, browser, storage, network, clock, random call, `eval`, `new Function` or generated source; repeated calls with equal inputs give equal results; the library stays inside D03 scope without real accounting rules or advice. |
| AC-12 | The required API compiles with the declared signatures; each of the five part evidence fields is non-blank; the capstone notes fit within the 2,000-character limit; the evidence lists files, commands, exit statuses, design decisions, all sample derivations and limits, labels all data and rules fictional with source and date above, and claims no real accounting compliance, human review or Spanish certification. |
