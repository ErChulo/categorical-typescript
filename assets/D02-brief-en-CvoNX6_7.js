const e=`# D02 — Alder Basin bond cash-flow and duration engine (fictional)

Status: agent-written and agent-reviewed brief. No human expert reviewed it.

## Fictional-domain notice

Nothing in this project is real. The bonds, the issuers, the spreads, the yields and every formula are made up. They're **fictional course data for Categorical TypeScript D02**, written on 2026-12-19. The way of discounting here is a simplification that no bank would use, and none of this is advice on investments. The units aren't money.

## Project brief

### Title

D02 — Alder Basin bond cash-flow and duration engine (fictional): typed bond intake,
cash-flow schedules, present value, duration and portfolio summary

### Situation

You lend somebody 1000. In return they promise you 40 every year, and after four years you get your 1000 back. That's a bond. Now a neighbor offers to buy this promise from you today. How much should they pay?

Less than 1160, obviously, because most of the money is far off, and it's better to have it sooner. But how much less? And if tomorrow somebody else offers better terms, your promise is suddenly worth less, although not a word in it has changed. The Alder Basin bond desk is asked questions like that all day.

You're going to build the library that answers them: it reads a bond, writes down the calendar of payments, says what each payment is worth today, and how long on average you'll be waiting for your money. And then it does the same for a whole portfolio, and once more for a day on which the market yield has gone up.

This project is optional, and you don't need any of the others for it. Modules 13 and 14 are enough. You write and run the code on your own computer. This app keeps your notes and answers, and can't run your project for you.

### Where to start

The rest of the page is exact, down to each rounding. Use it to look things up. A good order:

1. The types and the sample bonds. Then \`periodsPerYear\` and \`couponPerPeriodUnits\`.
2. \`buildCashFlows\`. Print the list for one bond and look at it. Can you see the calendar?
3. \`periodYieldBps\` and \`discountFactorTenThousandths\`, and then \`presentValueUnits\`. Do the shortest sample bond on paper first.
4. \`durationMilliYears\`, \`priceClass\` and \`valueBond\`.
5. The portfolio, and finally the doorkeeper \`parseBondTerms\`.

One thing here is confusing: the many zeros. A basis point is one hundredth of a percent, so 450 basis points are 4.5 percent. And the factors are given in ten-thousandths, so 10000 means "the whole amount". We do that so that everything stays a whole number. And round down exactly where the page says so. If you add first and round afterwards, you'll get something that's nearly right, and that's the hardest sort of wrong to find.

### Scope

In scope:

- A typed, readonly bond terms, cash-flow and valuation model with literal unions for coupon
  frequency, credit tier and price class.
- A strict \`parseBondTerms\` function for untrusted values with accumulated issues in a fixed
  order, identifier normalization and extra-key checks.
- Deterministic periods per year, credit spreads, period yields, coupon per period, cash-flow
  schedule and integer discount factor.
- Present value, duration in years for the linear factor, price classification and
  deterministic valuation at a base market yield and after a synthetic +100 basis-point shift.
- Portfolio valuation in stored order and a summary with counts, totals and present-value
  weighted durations.
- Finite sample bonds, a table of the results that you derive, deterministic unit tests and written evidence.

Out of scope:

- Real bonds, bond pricing, yield curves, duration, interest rates, credit risk, markets,
  investments, accounting, tax, billing or legal rules; money, currency, compounding powers,
  day-count conventions, accrued interest, default, prepayment, calls, inflation or trading.
- A backend, database, accounts, sign-in, server storage, cloud sync, market data feed, file
  import/export, e-mail, telemetry, analytics, an LLM, an API key, a provider SDK or a runtime
  CDN.
- Editing learner code, compiling or executing learner code in the course browser (ADR 0014).
- Tamper-proof enforcement or a security claim. C01 to C06 already cover a checks-only capstone
  gate; D02 reuses that gate without changing it.
- Real financial, investment or regulatory compliance, accessibility certification or Spanish
  certification. Automated checks and agent review are evidence, not certification.

### Model and sample bonds

Define these types with readonly fields and literal unions:

\`\`\`ts
export type CouponFrequency = 'annual' | 'semiannual' | 'quarterly';
export type CreditTier = 'prime' | 'seasoned' | 'speculative';
export type PriceClass = 'premium' | 'par' | 'discount';

export type BondTerms = {
  readonly bondId: string;
  readonly issuerId: string;
  readonly frequency: CouponFrequency;
  readonly creditTier: CreditTier;
  readonly faceUnits: number;
  readonly couponRateBps: number;
  readonly yearsToMaturity: number;
};

export type CashFlow = {
  readonly period: number;
  readonly couponUnits: number;
  readonly principalUnits: number;
  readonly totalUnits: number;
};

export type BondValuation = {
  readonly terms: BondTerms;
  readonly cashFlows: readonly CashFlow[];
  readonly periodYieldBps: number;
  readonly undiscountedUnits: number;
  readonly presentValueUnits: number;
  readonly durationMilliYears: number;
  readonly priceClass: PriceClass;
};
\`\`\`

A \`BondTerms\` is valid in memory when its bond identifier matches \`/^AB-\\d{3}$/\`, its issuer
identifier matches \`/^IS-\\d{4}$/\`, its frequency and credit tier are valid literals,
\`faceUnits\` is an integer from 100 to 100000, \`couponRateBps\` is an integer from 0 to 2000 and
\`yearsToMaturity\` is an integer from 1 to 30. Trusted valuation calls use a non-negative integer
\`marketYieldBps\` from 0 to 2000, such as the base market yield constant below. Trusted \`BondTerms\`
values never come from unvalidated input.

Define this exact fictional sample bond list and base market yield:

\`\`\`ts
export const BASE_MARKET_YIELD_BPS = 450;

export const SAMPLE_BONDS: readonly BondTerms[] = [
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
\`\`\`

The bonds use bond ids \`AB-101\` to \`AB-106\`, unique inside the sample. They are synthetic
course rows and are not derived from a real bond, issuer or market.

### Intake validation and normalization

An imported or parsed bond term sheet is untrusted. Define:

\`\`\`ts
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
  | { readonly ok: true; readonly terms: BondTerms }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
\`\`\`

Write:

\`\`\`ts
export function parseBondTerms(raw: unknown): ParseResult;
\`\`\`

\`parseBondTerms(raw)\` never throws for bad input. It returns \`ok: false\` with every independent
issue and no partial terms, or \`ok: true\` with the normalized terms. Follow this exact order and
these rules:

1. If \`raw\` is not a plain object (so \`null\`, an array, a primitive, a function, a \`Date\`, a
   \`Map\` or a class instance fails), return one issue at path \`$\` with code \`not-object\` and
   stop.
2. Validate fields in this order: \`bondId\`, \`issuerId\`, \`frequency\`, \`creditTier\`, \`faceUnits\`,
   \`couponRateBps\`, \`yearsToMaturity\`. Each scalar field produces at most one issue.
3. Any extra key (a key other than the seven known fields), wherever it appears in the input
   object, gives \`unknown-key\` at the key name. Extra keys are sorted in ascending default
   JavaScript string order (\`sort()\`) and appended after all scalar-field issues.
4. \`bondId\`: absent or \`undefined\` gives \`missing-field\`; a non-string gives \`invalid-type\`;
   otherwise trim surrounding whitespace and convert to upper case. If the normalized value
   does not match \`/^AB-\\d{3}$/\`, give \`invalid-id\`; otherwise keep the normalized value.
5. \`issuerId\`: absent or \`undefined\` gives \`missing-field\`; a non-string gives \`invalid-type\`;
   otherwise trim surrounding whitespace and convert to upper case. If the normalized value
   does not match \`/^IS-\\d{4}$/\`, give \`invalid-id\`; otherwise keep the normalized value.
6. \`frequency\`: absent or \`undefined\` gives \`missing-field\`; a non-string gives \`invalid-type\`;
   a string other than \`'annual'\`, \`'semiannual'\` or \`'quarterly'\` gives \`invalid-option\`.
7. \`creditTier\`: absent or \`undefined\` gives \`missing-field\`; a non-string gives \`invalid-type\`;
   a string other than \`'prime'\`, \`'seasoned'\` or \`'speculative'\` gives \`invalid-option\`.
8. \`faceUnits\`: absent or \`undefined\` gives \`missing-field\`; a non-number or non-finite number
   gives \`invalid-type\`; a finite non-integer gives \`not-integer\`; a value below 100 or above
   100000 gives \`out-of-range\`.
9. \`couponRateBps\`: absent or \`undefined\` gives \`missing-field\`; a non-number or non-finite
   number gives \`invalid-type\`; a finite non-integer gives \`not-integer\`; a value below 0 or
   above 2000 gives \`out-of-range\`.
10. \`yearsToMaturity\`: absent or \`undefined\` gives \`missing-field\`; a non-number or non-finite
    number gives \`invalid-type\`; a finite non-integer gives \`not-integer\`; a value below 1 or
    above 30 gives \`out-of-range\`.
11. If any issue exists, return \`ok: false\` with every issue in exactly the order above.
    Otherwise return \`ok: true\` and the normalized \`BondTerms\`.

Use these two exact fixtures in your tests:

\`\`\`ts
const RAW_VALID_BOND = {
  bondId: '  ab-107  ',
  issuerId: ' is-2030 ',
  frequency: 'quarterly',
  creditTier: 'seasoned',
  faceUnits: 1200,
  couponRateBps: 450,
  yearsToMaturity: 2,
};

const RAW_INVALID_BOND = {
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
\`\`\`

\`parseBondTerms(RAW_VALID_BOND)\` returns \`ok: true\` with bond id \`AB-107\` and issuer id
\`IS-2030\`. \`parseBondTerms(RAW_INVALID_BOND)\` returns \`ok: false\`. Derive every issue and
its position in the order from the rules above.

### Coupon schedule, credit spreads and discount factors

Define these helpers and functions:

\`\`\`ts
export function periodsPerYear(frequency: CouponFrequency): number;
export function creditSpreadBps(tier: CreditTier): number;
export function couponPerPeriodUnits(terms: BondTerms): number;
export function periodYieldBps(terms: BondTerms, marketYieldBps: number): number;
export function buildCashFlows(terms: BondTerms): readonly CashFlow[];
export function discountFactorTenThousandths(period: number, periodYieldBps: number): number;
\`\`\`

Use exhaustive \`switch\` with a default branch \`assertNever(value: never): never\` over each
literal union in \`periodsPerYear\` and \`creditSpreadBps\`. Do not use an unchecked cast or silent
fallback. The exact fictional rules are synthetic:

- \`periodsPerYear(frequency)\`: \`'annual'\` gives \`1\`; \`'semiannual'\` gives \`2\`; \`'quarterly'\`
  gives \`4\`.
- \`creditSpreadBps(tier)\`: \`'prime'\` gives \`25\`; \`'seasoned'\` gives \`75\`; \`'speculative'\`
  gives \`160\`.
- \`couponPerPeriodUnits(terms)\` is
  \`Math.floor((terms.faceUnits * terms.couponRateBps) / (10000 * periodsPerYear(terms.frequency)))\`.
- \`periodYieldBps(terms, marketYieldBps)\` is
  \`Math.floor((marketYieldBps + creditSpreadBps(terms.creditTier)) / periodsPerYear(terms.frequency))\`.
  Use integer arithmetic in that order; do not round half up.
- \`buildCashFlows(terms)\` returns a new list with one flow for each period from \`1\` to
  \`terms.yearsToMaturity * periodsPerYear(terms.frequency)\` in ascending order. Every flow has
  \`couponUnits: couponPerPeriodUnits(terms)\` and \`principalUnits: terms.faceUnits\` in the final
  period and \`principalUnits: 0\` in every earlier period. \`totalUnits\` is
  \`couponUnits + principalUnits\`. It never mutates \`terms\`.
- \`discountFactorTenThousandths(period, periodYieldBps)\` is
  \`Math.max(10000 - period * periodYieldBps, 1000)\`. This is a fictional straight-line discount
  factor in ten-thousandths with a floor of \`1000\`, not a compounding formula.

### Present value, duration and yield scenarios

Define these functions:

\`\`\`ts
export function presentValueUnits(flows: readonly CashFlow[], periodYieldBps: number): number;
export function durationMilliYears(
  flows: readonly CashFlow[],
  periodYieldBps: number,
  periodsPerYear: number,
): number;
export function priceClass(presentValueUnits: number, faceUnits: number): PriceClass;
export function valueBond(terms: BondTerms, marketYieldBps: number): BondValuation;
\`\`\`

The semantics are exact:

- For one flow, the discounted units are
  \`Math.floor((flow.totalUnits * discountFactorTenThousandths(flow.period, periodYieldBps)) / 10000)\`.
- \`presentValueUnits(flows, periodYieldBps)\` sums the discounted units of every flow in order
  and returns \`0\` for an empty list. It never mutates \`flows\`.
- \`durationMilliYears(flows, periodYieldBps, periodsPerYear)\` measures the share of the present
  value that one unit of annual yield removes, \`D = sum((t / m) * CF) / PV\`. Here \`t\` is the
  period, \`m\` is \`periodsPerYear\` and \`CF\` is \`flow.totalUnits\`. Let \`totalPresentValue\` be
  \`presentValueUnits(flows, periodYieldBps)\`. If it is \`0\`, return \`0\`. Let \`weighted\` be the sum
  of \`flow.period * flow.totalUnits * 1000\` over the flows whose discount factor is above the
  floor \`1000\`. Return \`Math.floor(weighted / (periodsPerYear * totalPresentValue))\`.
- Why this formula: the factor is a straight line, \`1 - t * y / m\`, so its slope in the annual
  yield \`y\` is \`-t / m\`. A division by \`1 + y / m\` belongs to a compounding factor. It is wrong
  here.
- The factor floor: a flow at the floor keeps the same value when the yield rises. It adds \`0\` to
  \`weighted\` and it stays in \`totalPresentValue\`. If every flow is at the floor, the duration is
  \`0\`.
- Check your formula before the floors: \`D * PV * 0.01\` must be close to the present value that a
  +100 basis-point change removes. This is a first-order estimate, not an equality, because each
  discounted flow and each period yield is rounded down.
- \`priceClass(presentValue, faceUnits)\` returns \`'premium'\` when \`presentValue > faceUnits\`,
  \`'par'\` when they are equal and \`'discount'\` when \`presentValue < faceUnits\`.
- \`valueBond(terms, marketYieldBps)\` builds the cash flows with \`buildCashFlows(terms)\`, computes
  \`periodYieldBps(terms, marketYieldBps)\`, the present value, the duration and the price
  class, and returns a \`BondValuation\` with the input \`terms\`, the new \`cashFlows\`, the period
  yield, \`undiscountedUnits\` as the sum of every \`flow.totalUnits\`, the present value, the
  duration and the price class. It never mutates \`terms\`.
- A synthetic +100 basis-point yield scenario values the same terms at
  \`marketYieldBps + 100\`. For example, the sample scenario uses \`BASE_MARKET_YIELD_BPS\` and
  \`BASE_MARKET_YIELD_BPS + 100\`.

### Portfolio valuation and summary

Define these types and functions:

\`\`\`ts
export type FrequencyCounts = Readonly<Record<CouponFrequency, number>>;
export type CreditTierCounts = Readonly<Record<CreditTier, number>>;
export type PriceClassCounts = Readonly<Record<PriceClass, number>>;

export type PortfolioSummary = {
  readonly bondCount: number;
  readonly frequencyCounts: FrequencyCounts;
  readonly tierCounts: CreditTierCounts;
  readonly priceClassCounts: PriceClassCounts;
  readonly totalFaceUnits: number;
  readonly totalUndiscountedUnits: number;
  readonly totalPresentValueUnits: number;
  readonly weightedDurationMilliYears: number;
};

export function valuePortfolio(
  bonds: readonly BondTerms[],
  marketYieldBps: number,
): readonly BondValuation[];
export function portfolioSummary(valuations: readonly BondValuation[]): PortfolioSummary;
\`\`\`

The semantics are exact:

- \`valuePortfolio(bonds, marketYieldBps)\` maps \`bonds\` to \`valueBond(terms, marketYieldBps)\` in
  stored order and never mutates \`bonds\`.
- \`portfolioSummary(valuations)\` returns:
  - \`bondCount\`: the number of valuations.
  - \`frequencyCounts\`: zero for \`annual\`, \`semiannual\` and \`quarterly\`, then one count per
    \`valuation.terms.frequency\`.
  - \`tierCounts\`: zero for \`prime\`, \`seasoned\` and \`speculative\`, then one count per
    \`valuation.terms.creditTier\`.
  - \`priceClassCounts\`: zero for \`premium\`, \`par\` and \`discount\`, then one count per
    \`valuation.priceClass\`.
  - \`totalFaceUnits\`: the sum of \`valuation.terms.faceUnits\`.
  - \`totalUndiscountedUnits\`: the sum of \`valuation.undiscountedUnits\`.
  - \`totalPresentValueUnits\`: the sum of \`valuation.presentValueUnits\`.
  - \`weightedDurationMilliYears\`: \`0\` when \`totalPresentValueUnits\` is \`0\`; otherwise
    \`Math.floor((sum over valuations of durationMilliYears * presentValueUnits) / totalPresentValueUnits)\`.
  - An empty valuation list returns all counts, totals, durations and \`bondCount\` as \`0\`.

The sample portfolio starts with \`valuePortfolio(SAMPLE_BONDS, BASE_MARKET_YIELD_BPS)\`, is
summarized with \`portfolioSummary\`, and is valued again at
\`BASE_MARKET_YIELD_BPS + 100\` to compare total present value before and after the synthetic
yield shock.

### Required API and file layout

The library must export at least these names with the declared types and signatures. File split
is your choice; a small split by concern is recommended. Keep the module pure and free of
React, browser APIs, storage, network, clock and random calls.

\`\`\`ts
export type CouponFrequency = 'annual' | 'semiannual' | 'quarterly';
export type CreditTier = 'prime' | 'seasoned' | 'speculative';
export type PriceClass = 'premium' | 'par' | 'discount';
export type BondTerms = {
  readonly bondId: string;
  readonly issuerId: string;
  readonly frequency: CouponFrequency;
  readonly creditTier: CreditTier;
  readonly faceUnits: number;
  readonly couponRateBps: number;
  readonly yearsToMaturity: number;
};
export type CashFlow = {
  readonly period: number;
  readonly couponUnits: number;
  readonly principalUnits: number;
  readonly totalUnits: number;
};
export type BondValuation = {
  readonly terms: BondTerms;
  readonly cashFlows: readonly CashFlow[];
  readonly periodYieldBps: number;
  readonly undiscountedUnits: number;
  readonly presentValueUnits: number;
  readonly durationMilliYears: number;
  readonly priceClass: PriceClass;
};
export type FrequencyCounts = Readonly<Record<CouponFrequency, number>>;
export type CreditTierCounts = Readonly<Record<CreditTier, number>>;
export type PriceClassCounts = Readonly<Record<PriceClass, number>>;
export type PortfolioSummary = {
  readonly bondCount: number;
  readonly frequencyCounts: FrequencyCounts;
  readonly tierCounts: CreditTierCounts;
  readonly priceClassCounts: PriceClassCounts;
  readonly totalFaceUnits: number;
  readonly totalUndiscountedUnits: number;
  readonly totalPresentValueUnits: number;
  readonly weightedDurationMilliYears: number;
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
  | { readonly ok: true; readonly terms: BondTerms }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
export const BASE_MARKET_YIELD_BPS: number;
export const SAMPLE_BONDS: readonly BondTerms[];
export function parseBondTerms(raw: unknown): ParseResult;
export function periodsPerYear(frequency: CouponFrequency): number;
export function creditSpreadBps(tier: CreditTier): number;
export function couponPerPeriodUnits(terms: BondTerms): number;
export function periodYieldBps(terms: BondTerms, marketYieldBps: number): number;
export function discountFactorTenThousandths(period: number, periodYieldBps: number): number;
export function buildCashFlows(terms: BondTerms): readonly CashFlow[];
export function presentValueUnits(flows: readonly CashFlow[], periodYieldBps: number): number;
export function durationMilliYears(
  flows: readonly CashFlow[],
  periodYieldBps: number,
  periodsPerYear: number,
): number;
export function priceClass(presentValueUnits: number, faceUnits: number): PriceClass;
export function valueBond(terms: BondTerms, marketYieldBps: number): BondValuation;
export function valuePortfolio(
  bonds: readonly BondTerms[],
  marketYieldBps: number,
): readonly BondValuation[];
export function portfolioSummary(valuations: readonly BondValuation[]): PortfolioSummary;
\`\`\`

### Check your results

The assessment asks for some results of the sample data. Derive each value by hand from the
rules above. Then compare it with the output of your code. This brief does not list the values.
If the two results differ, find the rule that you read or coded in a different way.

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with \`strict\` enabled and Node.js from the course
baseline. Run \`npx tsc --noEmit\`, then your test command in your own terminal or editor. Record
each actual command and exit status. Tests must cover:

- Model and sample bonds: readonly fields, literal unions, unique ids, valid ranges, exact
  sample rows, base yield constant and trusted-call boundaries.
- Intake parsing: every issue code, field order, extra-key order, plain-object rejection,
  normalization, boundary values, no partial terms and no thrown error on bad input.
- Coupon schedule: exhaustive frequency and tier helpers, coupon floor, period yield floor,
  credit spreads, schedule length, coupon and principal placement, total units, discount factor
  floor and input immutability.
- Valuation and duration: per-flow floor, empty inputs, price classes, base and +100 present
  values, the duration floor, a flow at the factor floor, the zero present-value guard and frozen
  inputs.
- Portfolio: stored order, frequency/tier/price-class counts, face/undiscounted/PV totals,
  present-value weighted durations, empty summary and no mutation.
- Determinism and evidence: repeated calls with equal or frozen inputs return equal results, the
  ten exact answers are derived in tests, and the evidence records files, design decisions,
  commands, exit statuses, derivations and limits.

The compiler checks the declared types. It does not prove that a function is pure for every
input or that every test covers every value. Every bond, issuer, price, spread, factor, number
and unit is synthetic and applies only to the sample. D02 makes no real bond, market,
investment, financial, accounting, tax or legal decision or advice. The course app does not
compile or run your project source (ADR 0014). The course checks-only gate checks your exact
answers, five part evidence fields and notes; it does not verify your library code or tests for
you.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types, constants and API exist with readonly fields, literal unions and no \`any\`, unchecked type assertion or unexpected suppressed errors. |
| AC-02 | \`SAMPLE_BONDS\` and \`BASE_MARKET_YIELD_BPS\` match the brief exactly; functions read fields and never hardcode sample values. |
| AC-03 | \`parseBondTerms\` validates every field in the stated order, rejects non-plain objects, normalizes identifiers, sorts extra keys, accumulates every independent issue and never throws or returns partial terms. |
| AC-04 | \`periodsPerYear\` and \`creditSpreadBps\` use exhaustive \`switch\` with \`assertNever\`; \`couponPerPeriodUnits\`, \`periodYieldBps\`, \`discountFactorTenThousandths\` and \`buildCashFlows\` match the exact integer arithmetic, floors, schedule placement and immutability rules. |
| AC-05 | \`presentValueUnits\` discounts each flow with the exact factor and floor, sums flows in order, returns zero for empty flows and never mutates inputs. |
| AC-06 | \`durationMilliYears\` implements the exact year-weighted sum, factor-floor rule, integer floor and zero guard; \`valueBond\` returns every declared valuation field without mutating terms. |
| AC-07 | \`priceClass\` distinguishes premium, par and discount exactly; \`valuePortfolio\` preserves stored order and \`portfolioSummary\` returns every count, total and present-value weighted duration, including zeros for an empty list. |
| AC-08 | Deterministic tests derive every sample value, including the base and +100 present values, price-class sequence, weighted duration, undiscounted total and present-value drop, with intermediate arithmetic. |
| AC-09 | Tests cover every parse code, every helper branch, boundary values, price classes, insufficient or empty inputs, frozen inputs, repeated calls and portfolio purity. |
| AC-10 | All functions are pure: no React, browser, storage, network, clock, random call, \`eval\`, \`new Function\` or generated source; repeated calls with equal inputs give equal results. |
| AC-11 | The required API compiles with the declared signatures and the library stays inside D02 scope without real financial, investment, accounting, tax or legal rules or advice. |
| AC-12 | Each of the five part evidence fields is non-blank, the capstone notes fit within the 2,000-character limit, the evidence lists files, commands, exit statuses, design decisions, all sample derivations and limits, labels all data and rules fictional with source and date above, and claims no real financial compliance, human review or Spanish certification. |
`;export{e as default};
//# sourceMappingURL=D02-brief-en-CvoNX6_7.js.map
