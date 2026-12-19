# D01 — Juniper Ridge claims and reserve pipeline (fictional)

Status: reviewed optional pilot brief, 2026-12-19. The five-part assessment is registered as
`reviewed` in `apps/web/src/content/capstone-assessments.json`. The review record and limits
are in [`D01-review.md`](D01-review.md). Spanish: [`D01-brief-es.md`](D01-brief-es.md).

## Fictional-domain notice

All office names, claim identifiers, policy identifiers, channels, coverage tiers, reserve bands,
numbers, dates, factors, fees, bounds and rules in this brief are synthetic. The data and
rules are **fictional course data for Categorical TypeScript D01**, written on 2026-12-19. They
are not insurance, claims, underwriting, reserve, actuarial, accounting, tax, billing, legal
or regulatory data or rules. No real insurer, policy, claimant, claim, reserve table, statute,
regulation, office or record is described or cited. `claimedUnits`, `reserveUnits`,
`paidUnits`, `deductibleUnits`, `payableUnits`, `appliedUnits` and `excessUnits` are synthetic
course units, not money. This English brief is paired with the Spanish brief in
[`D01-brief-es.md`](D01-brief-es.md); both are learner-facing and must keep equal meaning.

## Project brief

### Title

D01 — Juniper Ridge claims and reserve pipeline (fictional): typed claim intake, reserve and
payment pipeline

### Situation

The fictional Juniper Ridge claims office needs one small, dependable TypeScript library for
its synthetic claim notices. The office receives claim notices from three channels. It must
normalize and validate each notice, classify the claim into a reserve band, calculate an
initial reserve, apply payments across a deductible and a reserve until the claim settles, and
summarize a batch of claims. Reviewers need exact rules they can test without a network
connection or a real claims system.

You build a **pure functional TypeScript library**. It owns the readonly model, validation,
reserve rules, payment allocation, claim reducer, batch processor and summary. It uses no
React, browser APIs, storage, network, clock, random calls, `any`, unchecked type assertion or
unexpected suppressed error. The app workspace in this course keeps your source and notes
only; you run TypeScript and tests in your own terminal or editor. D01 is an optional domain
capstone, independent of C01 to C06, and opens after the reviewed pilot modules M13 and M14.
It does not depend on a pension library or a claims system.

### Scope

In scope:

- A typed, readonly claim notice and claim record model with literal unions for channel,
  coverage tier, reserve band, status and action kind.
- A strict `parseClaimNotice` function for untrusted values with accumulated issues in a fixed
  order, identifier normalization and extra-key checks.
- Deterministic reserve band thresholds, tier deductibles, band factors, channel fees and an
  initial reserve formula.
- Pure payment allocation across deductible, reserve and excess, with a claim reducer that
  enforces legal status changes and returns the same state for a no-op.
- A batch payment processor that skips unknown, closed or non-payable instructions, preserves
  claim order and sums applied and excess units.
- A pipeline summary with claim count, band counts, status counts, reserve, payable, paid and
  remaining totals and a settled count.
- Finite sample notices, sample payments, a verification table, deterministic unit tests and
  written evidence.

Out of scope:

- Real insurance, claims, underwriting, reserve, actuarial, accounting, tax, billing or legal
  rules, money, currency, interest, loss ratios, mortality, premium or policy data.
- A backend, database, accounts, sign-in, server storage, cloud sync, file import/export,
  e-mail, telemetry, analytics, an LLM, an API key, a provider SDK or a runtime CDN.
- Editing learner code, compiling or executing learner code in the course browser (ADR 0014).
- Tamper-proof enforcement or a security claim. C01 to C06 already cover a checks-only capstone
  gate; D01 reuses that gate without changing it.
- Real regulatory compliance, accessibility certification or Spanish certification. Automated
  checks and author review are evidence, not certification.

### Model and sample notices

Define these types with readonly fields and literal unions:

```ts
export type ClaimChannel = 'web' | 'phone' | 'broker';
export type CoverageTier = 'basic' | 'extended' | 'catastrophe';
export type ReserveBand = 'small' | 'medium' | 'large';
export type ClaimStatus =
  | 'intake'
  | 'review'
  | 'approved'
  | 'partial-paid'
  | 'settled'
  | 'closed'
  | 'denied';

export type ClaimNotice = {
  readonly claimId: string;
  readonly policyId: string;
  readonly channel: ClaimChannel;
  readonly coverageTier: CoverageTier;
  readonly reportedLagDays: number;
  readonly claimedUnits: number;
};

export type ClaimRecord = {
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

export type ClaimAction =
  | { readonly kind: 'start-review' }
  | { readonly kind: 'approve' }
  | { readonly kind: 'deny' }
  | { readonly kind: 'apply-payment'; readonly paymentUnits: number }
  | { readonly kind: 'close' }
  | { readonly kind: 'reopen' };

export type PaymentInstruction = {
  readonly claimId: string;
  readonly paymentUnits: number;
};
```

A `ClaimNotice` is valid in memory when its identifiers match the canonical patterns used by
the parser, its channel and coverage tier are valid literals, `reportedLagDays` is an integer
from 0 to 365 and `claimedUnits` is an integer from 1 to 50000. `ClaimRecord` adds
`reserveUnits`, `paidUnits` and `status`. Trusted records obey the transition rules below and
never come from unvalidated input.

Define this exact fictional sample notice list:

```ts
export const SAMPLE_NOTICES: readonly ClaimNotice[] = [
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
```

The six notices use claim ids `JR-101` to `JR-106`, unique inside the sample. They are
synthetic course rows and are not derived from a real insurer or policy.

### Intake validation and normalization

An imported or parsed notice is untrusted. Define:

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
  | { readonly ok: true; readonly notice: ClaimNotice }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
```

Write:

```ts
export function parseClaimNotice(raw: unknown): ParseResult;
```

`parseClaimNotice(raw)` never throws for bad input. It returns `ok: false` with every
independent issue and no partial notice, or `ok: true` with the normalized notice. Follow
this exact order and these rules:

1. If `raw` is not a plain object (so `null`, an array, a primitive, a function, a `Date`, a
   `Map` or a class instance fails), return one issue at path `$` with code `not-object` and
   stop.
2. Validate fields in this order: `claimId`, `policyId`, `channel`, `coverageTier`,
   `reportedLagDays`, `claimedUnits`. Each scalar field produces at most one issue.
3. Extra keys at any position after the six known fields give `unknown-key` at the key name,
   in ascending default JavaScript string order (`sort()`).
4. `claimId`: absent or `undefined` gives `missing-field`; a non-string gives `invalid-type`;
   otherwise trim surrounding whitespace and convert to upper case. If the normalized value
   does not match `/^JR-\d{3}$/`, give `invalid-id`; otherwise keep the normalized value.
5. `policyId`: absent or `undefined` gives `missing-field`; a non-string gives
   `invalid-type`; otherwise trim surrounding whitespace and convert to upper case. If the
   normalized value does not match `/^PL-\d{4}$/`, give `invalid-id`; otherwise keep the
   normalized value.
6. `channel`: absent or `undefined` gives `missing-field`; a non-string gives `invalid-type`;
   a string other than `'web'`, `'phone'` or `'broker'` gives `invalid-option`.
7. `coverageTier`: absent or `undefined` gives `missing-field`; a non-string gives
   `invalid-type`; a string other than `'basic'`, `'extended'` or `'catastrophe'` gives
   `invalid-option`.
8. `reportedLagDays`: absent or `undefined` gives `missing-field`; a non-number or non-finite
   number gives `invalid-type`; a finite non-integer gives `not-integer`; a value below 0 or
   above 365 gives `out-of-range`.
9. `claimedUnits`: absent or `undefined` gives `missing-field`; a non-number or non-finite
   number gives `invalid-type`; a finite non-integer gives `not-integer`; a value below 1 or
   above 50000 gives `out-of-range`.
10. If any issue exists, return `ok: false` with every issue in exactly the order above.
    Otherwise return `ok: true` and the normalized `ClaimNotice`.

Use these two exact fixtures in your tests:

```ts
const RAW_VALID_NOTICE = {
  claimId: '  jr-107  ',
  policyId: ' pl-2030 ',
  channel: 'broker',
  coverageTier: 'extended',
  reportedLagDays: 10,
  claimedUnits: 750,
};

const RAW_INVALID_NOTICE = {
  claimId: '  ',
  policyId: 'PL-2026',
  channel: 7,
  coverageTier: 'platinum',
  reportedLagDays: 12.5,
  claimedUnits: 60000,
  zeta: true,
  alpha: 1,
};
```

`parseClaimNotice(RAW_VALID_NOTICE)` returns `ok: true` with claim id `JR-107` and policy id
`PL-2030`. `parseClaimNotice(RAW_INVALID_NOTICE)` returns `ok: false` with these seven issues
in this exact order:

- `claimId` (`invalid-id`)
- `channel` (`invalid-type`)
- `coverageTier` (`invalid-option`)
- `reportedLagDays` (`not-integer`)
- `claimedUnits` (`out-of-range`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

### Reserve bands, deductibles and initial reserve

Define these helper types and functions:

```ts
export type PaymentAllocation = {
  readonly deductibleUnits: number;
  readonly reserveUnits: number;
  readonly excessUnits: number;
  readonly appliedUnits: number;
  readonly nextPaidUnits: number;
};

export function deductibleUnits(tier: CoverageTier): number;
export function bandFactorPermille(band: ReserveBand): number;
export function channelFeeUnits(channel: ClaimChannel): number;
export function claimBand(claimedUnits: number): ReserveBand;
export function initialReserveUnits(notice: ClaimNotice): number;
export function toClaimRecord(notice: ClaimNotice): ClaimRecord;
```

Use exhaustive `switch` with a default branch `assertNever(value: never): never` over each
literal union in `deductibleUnits`, `bandFactorPermille` and `channelFeeUnits`. Do not use an
unchecked cast or silent fallback. The exact monotone reserve rules are synthetic:

- `claimBand(claimedUnits)`: `'small'` when `claimedUnits <= 500`; `'medium'` when
  `claimedUnits > 500` and `claimedUnits <= 2000`; `'large'` when `claimedUnits > 2000`.
- `deductibleUnits(tier)`: `'basic'` gives `100`; `'extended'` gives `40`; `'catastrophe'`
  gives `0`.
- `bandFactorPermille(band)`: `'small'` gives `800`; `'medium'` gives `1000`; `'large'` gives
  `1200`.
- `channelFeeUnits(channel)`: `'web'` gives `0`; `'phone'` gives `25`; `'broker'` gives `40`.
- `initialReserveUnits(notice)` is
  `Math.floor((Math.max(notice.claimedUnits - deductibleUnits(notice.coverageTier), 0) * bandFactorPermille(claimBand(notice.claimedUnits))) / 1000) + channelFeeUnits(notice.channel)`.
  Use integer arithmetic in that order; do not round half up or use floating point division
  other than the stated `Math.floor`.
- `toClaimRecord(notice)` returns a new record with the same notice fields, `reserveUnits`
  set to `initialReserveUnits(notice)`, `paidUnits: 0` and `status: 'intake'`. It never
  mutates `notice`.

### Payment allocation, claim reducer and batch processing

Define these types and functions:

```ts
export type ClaimStatusCounts = Readonly<Record<ClaimStatus, number>>;

export type PipelineSummary = {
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

export type BatchResult = {
  readonly claims: readonly ClaimRecord[];
  readonly appliedUnits: number;
  readonly excessUnits: number;
  readonly ignoredPaymentCount: number;
};

export function payableUnits(claim: ClaimRecord): number;
export function remainingReserveUnits(claim: ClaimRecord): number;
export function remainingPayableUnits(claim: ClaimRecord): number;
export function allocatePayment(claim: ClaimRecord, paymentUnits: number): PaymentAllocation;
export function reduceClaim(claim: ClaimRecord, action: ClaimAction): ClaimRecord;
export function processPayments(
  claims: readonly ClaimRecord[],
  payments: readonly PaymentInstruction[],
): BatchResult;
export function pipelineSummary(claims: readonly ClaimRecord[]): PipelineSummary;
```

The semantics are exact:

- `payableUnits(claim)` is `deductibleUnits(claim.coverageTier) + claim.reserveUnits`.
- `remainingReserveUnits(claim)` is
  `Math.max(claim.reserveUnits - Math.max(claim.paidUnits - deductibleUnits(claim.coverageTier), 0), 0)`.
  The deductible is covered first; only paid units above the deductible reduce the reserve.
- `remainingPayableUnits(claim)` is
  `Math.max(payableUnits(claim) - claim.paidUnits, 0)`.
- `allocatePayment(claim, paymentUnits)` returns zeros for `deductibleUnits`,
  `reserveUnits`, `excessUnits` and `appliedUnits` and `nextPaidUnits: claim.paidUnits` when
  `paymentUnits` is not a positive integer. Otherwise:
  - `deductibleRemaining = Math.max(deductibleUnits(claim.coverageTier) - claim.paidUnits, 0)`.
  - `toDeductible = Math.min(paymentUnits, deductibleRemaining)`.
  - `afterDeductible = paymentUnits - toDeductible`.
  - `toReserve = Math.min(afterDeductible, remainingReserveUnits(claim))`.
  - `excessUnits = afterDeductible - toReserve`.
  - `appliedUnits = toDeductible + toReserve`.
  - `nextPaidUnits = claim.paidUnits + appliedUnits`.
  - Return those fields as `deductibleUnits`, `reserveUnits`, `excessUnits`, `appliedUnits`
    and `nextPaidUnits`. Allocation does not check status; `reduceClaim` does.
- `reduceClaim(claim, action)` uses an exhaustive `switch` over `action.kind` with default
  `assertNever(action)`. It returns a new record when a change happens, returns the same
  `claim` value for every no-op and invalid action, and never mutates `claim`:
  - `'start-review'` sets `status: 'review'` only from `'intake'`.
  - `'approve'` sets `status: 'approved'` only from `'review'`.
  - `'deny'` sets `status: 'denied'` only from `'intake'` or `'review'`.
  - `'apply-payment'` acts only from `'approved'` or `'partial-paid'`. It calls
    `allocatePayment`; when `appliedUnits` is 0, returns the same claim. Otherwise it sets
    `paidUnits` to `nextPaidUnits` and sets `status` to `'settled'` when `nextPaidUnits >= payableUnits(claim)`,
    else `'partial-paid'`.
  - `'close'` sets `status: 'closed'` only from `'settled'`.
  - `'reopen'` sets `status: 'review'` only from `'closed'` or `'denied'` and keeps
    `reserveUnits` and `paidUnits` unchanged.
- `processPayments(claims, payments)` never mutates its inputs. Start with a copy of the
  claim list and visit `payments` in order. For each instruction, find the first claim with
  the matching `claimId`. When no claim exists, or its status is not `'approved'` or
  `'partial-paid'`, or `allocatePayment` returns `appliedUnits: 0`, count the instruction in
  `ignoredPaymentCount` and continue. Otherwise apply the payment through `reduceClaim`,
  replace that claim in place in the copied list, add the allocation's `appliedUnits` and
  `excessUnits` to the batch totals, and continue. Return `claims` in stored order,
  `appliedUnits`, `excessUnits` and `ignoredPaymentCount`.
- `pipelineSummary(claims)` returns total fields over all given claims:
  - `claimCount` is the number of claims.
  - `bandCounts` initializes `small`, `medium` and `large` to 0 and counts each claim with
    `claimBand(claim.claimedUnits)`.
  - `statusCounts` initializes every `ClaimStatus` key (`intake`, `review`, `approved`,
    `partial-paid`, `settled`, `closed`, `denied`) to 0 and counts each claim status.
  - `totalReserveUnits` sums `reserveUnits`; `totalPaidUnits` sums `paidUnits`;
    `totalPayableUnits` sums `payableUnits(claim)`.
  - `remainingReserveUnits` sums `remainingReserveUnits(claim)`;
    `remainingPayableUnits` sums `remainingPayableUnits(claim)`.
  - `settledCount` counts claims whose status is `'settled'` or `'closed'`.
  - An empty claim list returns all zeros.

Define the exact fictional sample payment instructions:

```ts
export const SAMPLE_PAYMENTS: readonly PaymentInstruction[] = [
  { claimId: 'JR-101', paymentUnits: 150 },
  { claimId: 'JR-102', paymentUnits: 1000 },
  { claimId: 'JR-103', paymentUnits: 500 },
  { claimId: 'JR-104', paymentUnits: 3200 },
  { claimId: 'JR-105', paymentUnits: 100 },
  { claimId: 'JR-106', paymentUnits: 500 },
];
```

The sample batch starts by converting `SAMPLE_NOTICES` with `toClaimRecord`, then dispatches
`'start-review'` and `'approve'` to each claim, then calls
`processPayments(approvedClaims, SAMPLE_PAYMENTS)`. The resulting claims are summarized with
`pipelineSummary`.

### Required API and file layout

The library must export at least these names with the declared types and signatures. File split
is your choice; a small split by concern is recommended. Keep the module pure and free of
React, browser APIs, storage, network, clock and random calls.

```ts
export type ClaimChannel = 'web' | 'phone' | 'broker';
export type CoverageTier = 'basic' | 'extended' | 'catastrophe';
export type ReserveBand = 'small' | 'medium' | 'large';
export type ClaimStatus =
  | 'intake'
  | 'review'
  | 'approved'
  | 'partial-paid'
  | 'settled'
  | 'closed'
  | 'denied';
export type ClaimNotice = {
  readonly claimId: string;
  readonly policyId: string;
  readonly channel: ClaimChannel;
  readonly coverageTier: CoverageTier;
  readonly reportedLagDays: number;
  readonly claimedUnits: number;
};
export type ClaimRecord = {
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
export type ClaimAction =
  | { readonly kind: 'start-review' }
  | { readonly kind: 'approve' }
  | { readonly kind: 'deny' }
  | { readonly kind: 'apply-payment'; readonly paymentUnits: number }
  | { readonly kind: 'close' }
  | { readonly kind: 'reopen' };
export type PaymentInstruction = {
  readonly claimId: string;
  readonly paymentUnits: number;
};
export type PaymentAllocation = {
  readonly deductibleUnits: number;
  readonly reserveUnits: number;
  readonly excessUnits: number;
  readonly appliedUnits: number;
  readonly nextPaidUnits: number;
};
export type ClaimStatusCounts = Readonly<Record<ClaimStatus, number>>;
export type PipelineSummary = {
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
export type BatchResult = {
  readonly claims: readonly ClaimRecord[];
  readonly appliedUnits: number;
  readonly excessUnits: number;
  readonly ignoredPaymentCount: number;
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
  | { readonly ok: true; readonly notice: ClaimNotice }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
export const SAMPLE_NOTICES: readonly ClaimNotice[];
export const SAMPLE_PAYMENTS: readonly PaymentInstruction[];
export function parseClaimNotice(raw: unknown): ParseResult;
export function deductibleUnits(tier: CoverageTier): number;
export function bandFactorPermille(band: ReserveBand): number;
export function channelFeeUnits(channel: ClaimChannel): number;
export function claimBand(claimedUnits: number): ReserveBand;
export function initialReserveUnits(notice: ClaimNotice): number;
export function toClaimRecord(notice: ClaimNotice): ClaimRecord;
export function payableUnits(claim: ClaimRecord): number;
export function remainingReserveUnits(claim: ClaimRecord): number;
export function remainingPayableUnits(claim: ClaimRecord): number;
export function allocatePayment(claim: ClaimRecord, paymentUnits: number): PaymentAllocation;
export function reduceClaim(claim: ClaimRecord, action: ClaimAction): ClaimRecord;
export function processPayments(
  claims: readonly ClaimRecord[],
  payments: readonly PaymentInstruction[],
): BatchResult;
export function pipelineSummary(claims: readonly ClaimRecord[]): PipelineSummary;
```

### Sample derivations

| Check | Value | Derivation |
|---|---|---|
| Sample notice count | `6` | `SAMPLE_NOTICES` has six rows, `JR-101` to `JR-106`. |
| Invalid notice issue count | `7` | `RAW_INVALID_NOTICE` gives `claimId` (`invalid-id`), `channel` (`invalid-type`), `coverageTier` (`invalid-option`), `reportedLagDays` (`not-integer`), `claimedUnits` (`out-of-range`), `alpha` (`unknown-key`) and `zeta` (`unknown-key`). |
| Band sequence | `small,medium,medium,large,medium,small` | Thresholds `<= 500` small, `<= 2000` medium, then large over `400, 900, 1500, 2600, 650, 500`. |
| Initial reserves by row | `240, 885, 1540, 3072, 590, 345` | `JR-101`: `floor((400-100)*800/1000)+0=240`; `JR-102`: `floor((900-40)*1000/1000)+25=885`; `JR-103`: `floor((1500-0)*1000/1000)+40=1540`; `JR-104`: `floor((2600-40)*1200/1000)+0=3072`; `JR-105`: `floor((650-100)*1000/1000)+40=590`; `JR-106`: `floor((500-100)*800/1000)+25=345`. |
| Total initial reserve | `6672` | `240 + 885 + 1540 + 3072 + 590 + 345 = 6672`. |
| Total payable | `7052` | Deductibles are `100 + 40 + 0 + 40 + 100 + 100 = 380`; `6672 + 380 = 7052`. |
| JR-102 reserve allocation | `885` | Approved `JR-102` has deductible 40, reserve 885 and payable 925. A payment of 1000 fills the deductible (40), fills the reserve (885) and leaves 75 excess; reserve allocation is 885. |
| JR-104 excess units | `88` | Approved `JR-104` has deductible 40, reserve 3072 and payable 3112. A payment of 3200 applies 3112 and leaves `3200 - 3112 = 88` excess. |
| Settled count after payments | `3` | The sample batch fully pays `JR-102`, `JR-104` and `JR-106`; `JR-101`, `JR-103` and `JR-105` stay partial-paid. |
| Remaining reserve after payments | `1820` | `JR-101` has `240 - 50 = 190` left; `JR-103` has `1540 - 500 = 1040`; `JR-105` paid only its 100 deductible so its reserve is unchanged at 590; `190 + 1040 + 590 = 1820`. |
| Total applied units after payments | `5232` | `150 + 925 + 500 + 3112 + 100 + 445 = 5232`. |
| Total excess units after payments | `218` | `0 + 75 + 0 + 88 + 0 + 55 = 218`. |

Sample payment table:

| Claim | Payment | Deductible allocated | Reserve allocated | Excess | Applied | Next paid | Next status |
|---|---:|---:|---:|---:|---:|---:|---|
| `JR-101` | 150 | 100 | 50 | 0 | 150 | 150 | `partial-paid` |
| `JR-102` | 1000 | 40 | 885 | 75 | 925 | 925 | `settled` |
| `JR-103` | 500 | 0 | 500 | 0 | 500 | 500 | `partial-paid` |
| `JR-104` | 3200 | 40 | 3072 | 88 | 3112 | 3112 | `settled` |
| `JR-105` | 100 | 100 | 0 | 0 | 100 | 100 | `partial-paid` |
| `JR-106` | 500 | 100 | 345 | 55 | 445 | 445 | `settled` |

The sample batch summary has `claimCount: 6`, `bandCounts: { small: 2, medium: 3, large: 1 }`,
`statusCounts: { intake: 0, review: 0, approved: 0, 'partial-paid': 3, settled: 3, closed: 0, denied: 0 }`,
`totalReserveUnits: 6672`, `totalPayableUnits: 7052`, `totalPaidUnits: 5232`,
`remainingReserveUnits: 1820`, `remainingPayableUnits: 1820` and `settledCount: 3`.

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with `strict` enabled and Node.js from the course
baseline. Run `npx tsc --noEmit`, then your test command in your own terminal or editor. Record
each actual command and exit status. Tests must cover:

- Model and sample notices: readonly fields, literal unions, unique ids, valid ranges, exact
  sample rows and trusted-record boundaries.
- Intake parsing: every issue code, field order, extra-key order, plain-object rejection,
  normalization, boundary values, no partial notice and no thrown error on bad input.
- Reserve rules: band boundaries, every tier deductible, every band factor, every channel fee,
  initial reserves per sample row, `toClaimRecord` immutability and total initial reserve.
- Payments and reducer: every action kind, legal and illegal transitions, no-op identity,
  deductible-then-reserve allocation, overpayment excess, partial and settled states, closed
  and denied reopening, frozen inputs and purity.
- Batch processing: sample applied and excess totals, ignored unknown and non-payable
  instructions, stored claim order, sequential instructions, empty batch and no mutation.
- Summary: band counts, all seven status counts, totals, remaining reserve and payable,
  settled count and empty summary.
- Determinism and evidence: repeated calls with equal or frozen inputs return equal results,
  the ten exact answers are derived in tests, and the evidence records files, design
  decisions, commands, exit statuses, derivations and limits.

The compiler checks the declared types. It does not prove that a function is pure for every
input or that every test covers every value. Every notice, policy, claim, tier, factor, fee,
number and unit is synthetic and applies only to the sample. D01 makes no real insurance,
claims, underwriting, reserve, actuarial, accounting, tax, billing or legal decision. The
course app does not compile or run your project source (ADR 0014). The course checks-only gate
checks your exact answers, five part evidence fields and notes; it does not verify your
library code or tests for you.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types, constants and API exist with readonly fields, literal unions, tagged unions, no `any`, no unchecked type assertion and no unexpected suppressed errors. |
| AC-02 | `SAMPLE_NOTICES` and `SAMPLE_PAYMENTS` match the brief exactly; functions read fields and never hardcode sample values. |
| AC-03 | `parseClaimNotice` validates every field in the stated order, rejects non-plain objects, normalizes identifiers, sorts extra keys, accumulates every independent issue and never throws or returns a partial notice. |
| AC-04 | `claimBand`, `deductibleUnits`, `bandFactorPermille`, `channelFeeUnits`, `initialReserveUnits` and `toClaimRecord` match the exact thresholds, factors, fees, integer arithmetic and immutability rules; the sample row reserves and total reserve are derived. |
| AC-05 | `allocatePayment` applies payments to the deductible first, then the reserve, reports excess, returns zeros for non-positive or non-integer payments and does not mutate the claim. |
| AC-06 | `reduceClaim` handles every action kind with exhaustive `switch` and `assertNever`, enforces the exact status transitions, returns the same value for no-ops and invalid actions and never mutates the input. |
| AC-07 | `payableUnits`, `remainingReserveUnits` and `remainingPayableUnits` implement the stated rules for partial and settled claims; the shortfall boundaries are covered by tests. |
| AC-08 | `processPayments` visits instructions in order, skips unknown or non-payable claims, preserves claim order, accumulates applied and excess totals and never mutates inputs. |
| AC-09 | `pipelineSummary` returns claim counts, all band and status counts, reserve, payable, paid and remaining totals and settled count, including zero values for an empty list. |
| AC-10 | Deterministic tests cover AC-02 to AC-09, including every parse code, every action kind, boundary values, frozen inputs, no-op identity and all sample derivations. |
| AC-11 | All functions are pure: no React, browser, storage, network, clock, random call, `eval`, `new Function` or generated source; repeated calls with equal inputs give equal results. |
| AC-12 | The required API compiles with the declared signatures, each of the five part evidence fields is non-blank, the capstone notes fit within the 2,000-character limit, the evidence lists files, commands, exit statuses, design decisions, all sample derivations and limits, labels all data and rules fictional with source and date above, and claims no real insurance or claims compliance, human review or Spanish certification. |
