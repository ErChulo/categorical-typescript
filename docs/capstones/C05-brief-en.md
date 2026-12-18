# C05 — Larkspur configurable business-rule engine (fictional)

Status: reviewed pilot brief, 2026-12-18. The five-part assessment is registered as
`reviewed` in `apps/web/src/content/capstone-assessments.json`. The review record and limits
are in [`C05-review.md`](C05-review.md). Spanish: [`C05-brief-es.md`](C05-brief-es.md).

## Fictional-domain notice

All case records, rule identifiers, priorities, thresholds, effects, values, numbers, dates
and rules in this brief are synthetic. The rules are **fictional course rules for Categorical
TypeScript C05**, written on 2026-12-18. They are not pension, claims, underwriting, billing,
tax, legal, accounting or plan-administration rules. No real plan, policy, table, statute,
regulation, employer or case record is described or cited. The annual units and present-value
units are synthetic course units, not money. The rule identifiers and rule set are synthetic
examples, not a real rule language or vendor product. This English brief is paired with the
Spanish brief in [`C05-brief-es.md`](C05-brief-es.md); both are learner-facing and must keep
equal meaning.

## Project brief

### Title

C05 — Larkspur configurable business-rule engine (fictional)

### Situation

The fictional Larkspur plan office changes its pension adjustment rules often. Each change
currently edits code inside several functions, so reviewers cannot see the whole rule set in
one place and two copies can disagree. The office needs a small pure TypeScript engine that
reads rules as data, evaluates explicit conditions with no hidden fallback, orders matching
rules deterministically and records every effect it applies. Rules are data only: the engine
never uses `eval`, `new Function`, generated source or dynamic property names to run them.

You build a pure library that takes a trusted rule set and trusted case facts, evaluates
conditions, selects enabled matching rules in priority order, applies exact integer effects
with stated floors and returns a trace of every decision. The app workspace keeps your source
and notes only; you run TypeScript in your own terminal or editor. C04 is the prerequisite
capstone: C05 takes trusted case facts mapped from a C04 valuation outcome and its participant
record, plus a trusted rule set. The mapping reads `participantId` as `caseId`, the outcome
`tag` as `retirementTag`, the participant `serviceMonths` as `serviceMonths`, and the outcome
`annualUnits` and `presentValueUnits` as the same fields (use 0 for `not-eligible`, whose
outcome has neither field). `dependentCount` is an additional trusted synthetic input from the
case fixture, not a C04 valuation field. C05 defines no C04 converter and does not validate
untrusted input, classify retirement, compute accrued units, or calculate present values.

### Scope

In scope:

- Trusted readonly case facts with a `RetirementTag` from C04, a canonical case identifier,
  integer service months, annual units, present-value units and dependent count.
- A trusted rule-set configuration: readonly rules with a unique identifier, non-negative
  integer priority, enabled flag, tagged condition and tagged effect.
- Tagged conditions with exact tags, inclusive numeric comparisons, `all`, `any` and `not`
  combinators, and exhaustive matching over every condition and effect variant.
- Deterministic selection of enabled matching rules by ascending priority, then ascending
  identifier in default JavaScript string order.
- Exact integer effects with one stated floor step for scaling, a full decision trace and
  ordered review reasons.
- Finite sample derivations, a verification table, deterministic tests and written evidence.

Out of scope:

- Parsing, validating or repairing untrusted JSON, user forms or rule files. The rule set and
  case facts are trusted configuration with the invariants in this brief.
- Evaluating arbitrary expressions, property paths, regular expressions, scripts, JSON rules
  with dynamic keys, `eval`, `new Function` or any generated code.
- Real pension, claims, underwriting, billing, tax, legal, accounting or plan-administration
  rules, rates, limits or decisions.
- Money, currency, fractional units or rounding beyond the one stated integer floor.
- C04 valuation formulas (C04), a complete offline actuarial SPA (C06), persistence, React,
  browser APIs, dates, clocks, network or randomness.
- Compiling or running learner code in the browser (ADR 0014).

### Trusted case facts and rule model

Define these types with readonly fields and literal unions:

```ts
export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';

export type NumericField =
  | 'serviceMonths'
  | 'annualUnits'
  | 'presentValueUnits'
  | 'dependentCount';

export type CaseFacts = {
  readonly caseId: string;
  readonly retirementTag: RetirementTag;
  readonly serviceMonths: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
  readonly dependentCount: number;
};

export type Condition =
  | { readonly kind: 'tag-is'; readonly tag: RetirementTag }
  | { readonly kind: 'at-least'; readonly field: NumericField; readonly value: number }
  | { readonly kind: 'at-most'; readonly field: NumericField; readonly value: number }
  | { readonly kind: 'all'; readonly conditions: readonly Condition[] }
  | { readonly kind: 'any'; readonly conditions: readonly Condition[] }
  | { readonly kind: 'not'; readonly condition: Condition };

export type ReviewReason = 'low-service' | 'large-adjustment' | 'manual-review';

export type AddUnitsEffect = { readonly kind: 'add-units'; readonly amount: number };
export type CapUnitsEffect = { readonly kind: 'cap-units'; readonly maximum: number };
export type ScalePermilleEffect = { readonly kind: 'scale-permille'; readonly permille: number };
export type FlagReviewEffect = { readonly kind: 'flag-review'; readonly reason: ReviewReason };

export type RuleEffect =
  | AddUnitsEffect
  | CapUnitsEffect
  | ScalePermilleEffect
  | FlagReviewEffect;

export type Rule = {
  readonly id: string;
  readonly priority: number;
  readonly enabled: boolean;
  readonly when: Condition;
  readonly then: RuleEffect;
};

export type RuleSet = {
  readonly id: string;
  readonly rules: readonly Rule[];
};
```

Case facts are trusted validated values mapped from a C04 valuation outcome and participant
record, or equivalent test fixtures. `caseId` is the C04 `participantId`, a canonical
non-empty identifier such as `LK-102`; `retirementTag` is one of the four C04 outcome tags;
`serviceMonths` comes from the trusted participant record and is an integer from 0 to 720;
`annualUnits` and `presentValueUnits` come from the C04 outcome (use 0 for `not-eligible`) and
are integers from 0 to 2000 and 0 to 20000; and `dependentCount` is an additional trusted
synthetic fixture input that C04 does not produce, an integer from 0 to 10. A `not-eligible` case is allowed and normally has zero annual and present-value units. C05
does not parse unknown values, emit validation issues or guess missing values. `annualUnits`
and `presentValueUnits` are synthetic course units, not money.

A rule set is trusted configuration. Its fields obey these invariants:

- The rule-set `id` and every rule `id` are non-empty strings, and rule identifiers are unique
  inside the rule set.
- `priority` is a non-negative integer. A smaller priority runs earlier.
- `enabled` is a boolean. A disabled rule is never selected, even when its condition matches.
- For `at-least`, `at-most`, `add-units` and `cap-units`, every number is a non-negative
  integer. For `scale-permille`, `permille` is an integer from 0 to 1000 inclusive.
- A `Condition` is one of the six tagged variants. `all` and `any` hold zero or more child
  conditions. A `RuleEffect` is one of the four tagged variants. No variant carries extra
  unknown fields.
- All values are trusted. The engine does not validate, normalize or repair a rule set at run
  time, and it does not mutate the rule set or the case facts.

A permille is one thousandth (1/1000). Define this exact fictional sample case and rule set:

```ts
export const SAMPLE_CASE: CaseFacts = {
  caseId: 'LK-102',
  retirementTag: 'early',
  serviceMonths: 372,
  annualUnits: 258,
  presentValueUnits: 2580,
  dependentCount: 2,
};

export const SAMPLE_RULES: RuleSet = {
  id: 'larkspur-rules-2026-12-18',
  rules: [
    {
      id: 'R01',
      priority: 10,
      enabled: true,
      when: { kind: 'tag-is', tag: 'normal' },
      then: { kind: 'add-units', amount: 40 },
    },
    {
      id: 'R02',
      priority: 20,
      enabled: true,
      when: {
        kind: 'all',
        conditions: [
          { kind: 'tag-is', tag: 'early' },
          { kind: 'at-least', field: 'serviceMonths', value: 360 },
        ],
      },
      then: { kind: 'scale-permille', permille: 900 },
    },
    {
      id: 'R03',
      priority: 25,
      enabled: true,
      when: {
        kind: 'any',
        conditions: [
          { kind: 'tag-is', tag: 'not-eligible' },
          { kind: 'at-least', field: 'dependentCount', value: 3 },
        ],
      },
      then: { kind: 'flag-review', reason: 'manual-review' },
    },
    {
      id: 'R04',
      priority: 30,
      enabled: true,
      when: { kind: 'not', condition: { kind: 'tag-is', tag: 'not-eligible' } },
      then: { kind: 'add-units', amount: 30 },
    },
    {
      id: 'R05',
      priority: 40,
      enabled: true,
      when: { kind: 'at-most', field: 'presentValueUnits', value: 3000 },
      then: { kind: 'cap-units', maximum: 280 },
    },
    {
      id: 'R06',
      priority: 40,
      enabled: true,
      when: { kind: 'at-least', field: 'dependentCount', value: 2 },
      then: { kind: 'flag-review', reason: 'low-service' },
    },
    {
      id: 'R07',
      priority: 50,
      enabled: true,
      when: { kind: 'at-least', field: 'annualUnits', value: 200 },
      then: { kind: 'cap-units', maximum: 250 },
    },
    {
      id: 'R08',
      priority: 5,
      enabled: false,
      when: { kind: 'tag-is', tag: 'early' },
      then: { kind: 'add-units', amount: 999 },
    },
    {
      id: 'R09',
      priority: 60,
      enabled: true,
      when: { kind: 'tag-is', tag: 'deferred' },
      then: { kind: 'scale-permille', permille: 500 },
    },
  ],
};
```

### Condition evaluation and exact boundaries

Write:

```ts
export function matches(condition: Condition, facts: CaseFacts): boolean;
```

Use an exhaustive `switch` over the six `kind` values and a default branch
`assertNever(value: never): never`. Do not use an unchecked cast or a silent fallback. The
semantics are exact:

- `tag-is` is true when `facts.retirementTag` equals the literal `tag`.
- `at-least` is true when `facts[field] >= value`. The boundary is inclusive.
- `at-most` is true when `facts[field] <= value`. The boundary is inclusive.
- `all` is true when every child condition is true. An empty `all` is true.
- `any` is true when at least one child condition is true. An empty `any` is false.
- `not` is true when its child condition is false.

Numeric comparisons read only the named `NumericField` and never compare strings or tags as
numbers. `matches` does not mutate `condition` or `facts`, and repeated calls with the same
inputs return the same boolean.

### Rule selection and priority order

Write:

```ts
export function selectRules(ruleSet: RuleSet, facts: CaseFacts): readonly Rule[];
```

`selectRules` returns only rules whose `enabled` is true and whose `when` condition matches the
facts. Sort the selected rules by ascending numeric `priority`; when two rules have the same
priority, sort by ascending `id` in default JavaScript string order (UTF-16 code units; do not
use locale-dependent comparison). The result must not depend on the order of `ruleSet.rules`:
reversing the input returns the same selected rule identifiers. Return an empty list when no
rule matches. Do not validate, deduplicate rules, repair the configuration or mutate the rule
set or facts.

### Effects, exhaustive matching and exact floors

Define the effect handler and effect functions:

```ts
export function matchEffect<A>(
  effect: RuleEffect,
  handlers: {
    readonly addUnits: (effect: AddUnitsEffect) => A;
    readonly capUnits: (effect: CapUnitsEffect) => A;
    readonly scalePermille: (effect: ScalePermilleEffect) => A;
    readonly flagReview: (effect: FlagReviewEffect) => A;
  },
): A;

export function applyEffect(effect: RuleEffect, units: number): number;
```

`matchEffect` compiles with the declared generic handler type, uses an exhaustive `switch` over
the four `kind` values with a default branch `assertNever`, passes the narrowed effect to the
matching handler and rejects a missing handler or new tag at compile time without unchecked
casts or silent fallback.

`applyEffect(effect, units)` takes non-negative integer `units` and returns an exact
non-negative integer:

- `add-units`: returns `units + effect.amount`.
- `cap-units`: returns `Math.min(units, effect.maximum)`.
- `scale-permille`: returns `Math.floor((units * effect.permille) / 1000)`. This single integer
  floor is the only rounding step.
- `flag-review`: returns `units` unchanged.

The function does not mutate its arguments. For example, scaling 258 by 900 permille gives
`Math.floor(232.2) = 232`, and scaling 5 by 333 permille gives `Math.floor(1.665) = 1`.

### Run trace and deterministic execution

Define the decision, run and run functions:

```ts
export type RuleDecision = {
  readonly ruleId: string;
  readonly priority: number;
  readonly effect: RuleEffect;
  readonly unitsBefore: number;
  readonly unitsAfter: number;
};

export type RuleRun = {
  readonly caseId: string;
  readonly ruleSetId: string;
  readonly initialUnits: number;
  readonly decisions: readonly RuleDecision[];
  readonly finalUnits: number;
  readonly reviewReasons: readonly ReviewReason[];
};

export function runRules(ruleSet: RuleSet, facts: CaseFacts): RuleRun;
```

`runRules(ruleSet, facts)` selects the rules with `selectRules`, starts with
`initialUnits = facts.annualUnits` and applies each selected rule in order. For each rule it
records `ruleId`, `priority`, the applied effect, `unitsBefore` and `unitsAfter`. When the
effect is `flag-review`, units do not change and the reason is appended to `reviewReasons` in
decision order; duplicate reasons are kept if two decisions flag the same reason. `finalUnits`
is the last `unitsAfter`, or `initialUnits` when there are no decisions. With no selected rules,
`decisions` and `reviewReasons` are empty and `finalUnits` equals `initialUnits`. Use
`matchEffect` or an exhaustive `switch` with `assertNever` for every effect. The run does not
mutate `ruleSet` or `facts`; repeated calls with equal or frozen inputs return equal results,
and reversing `ruleSet.rules` returns the same run.

For `SAMPLE_CASE`, only `R02`, `R04`, `R05`, `R06`, `R07` and `R08` have matching conditions.
`R08` is disabled, so five rules run in this order: `R02` (priority 20), `R04` (30), `R05`
(40), `R06` (40) and `R07` (50). `R05` runs before `R06` because `R05` is lexicographically
smaller. The units trace is 258 → 232 (scale by 900 permille) → 262 (add 30) → 262 (cap at 280)
→ 262 (flag `low-service`) → 250 (cap at 250).

### Sample derivations

| Check | Value | Derivation |
|---|---|---|
| Rule count | `9` | `SAMPLE_RULES.rules` has nine entries (`R01` to `R09`). |
| Enabled rule count | `8` | Only `R08` has `enabled: false`. |
| Condition match count | `6` | `R02`, `R04`, `R05`, `R06`, `R07` and `R08` match `SAMPLE_CASE`, including disabled `R08`. |
| Smallest matching priority | `5` | Disabled `R08` has priority `5`; it still counts because its condition matches. |
| Selected rule identifiers | `R02,R04,R05,R06,R07` | Enabled matches sorted by priority then identifier. |
| Equal-priority order | `R05,R06` | Both have priority `40`; `R05` is before `R06`. |
| Units after scaling | `232` | `Math.floor((258 * 900) / 1000) = Math.floor(232.2)`. |
| Units after adding | `262` | `232 + 30`. |
| Decision count | `5` | The five selected rules each add one decision. |
| Final units | `250` | `262` stays `262` at cap `280`, flag-review changes no units, then cap `250` returns `250`. |
| Review reasons | `low-service` | Only `R06` flags a review (`R03` does not match). |

### Required API and file layout

The project is a TypeScript library with at least these exports (file split is your choice; a
small split by concern is recommended):

```ts
export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
export type NumericField =
  | 'serviceMonths'
  | 'annualUnits'
  | 'presentValueUnits'
  | 'dependentCount';
export type CaseFacts = {
  readonly caseId: string;
  readonly retirementTag: RetirementTag;
  readonly serviceMonths: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
  readonly dependentCount: number;
};
export type Condition =
  | { readonly kind: 'tag-is'; readonly tag: RetirementTag }
  | { readonly kind: 'at-least'; readonly field: NumericField; readonly value: number }
  | { readonly kind: 'at-most'; readonly field: NumericField; readonly value: number }
  | { readonly kind: 'all'; readonly conditions: readonly Condition[] }
  | { readonly kind: 'any'; readonly conditions: readonly Condition[] }
  | { readonly kind: 'not'; readonly condition: Condition };
export type ReviewReason = 'low-service' | 'large-adjustment' | 'manual-review';
export type AddUnitsEffect = { readonly kind: 'add-units'; readonly amount: number };
export type CapUnitsEffect = { readonly kind: 'cap-units'; readonly maximum: number };
export type ScalePermilleEffect = { readonly kind: 'scale-permille'; readonly permille: number };
export type FlagReviewEffect = { readonly kind: 'flag-review'; readonly reason: ReviewReason };
export type RuleEffect =
  | AddUnitsEffect
  | CapUnitsEffect
  | ScalePermilleEffect
  | FlagReviewEffect;
export type Rule = {
  readonly id: string;
  readonly priority: number;
  readonly enabled: boolean;
  readonly when: Condition;
  readonly then: RuleEffect;
};
export type RuleSet = {
  readonly id: string;
  readonly rules: readonly Rule[];
};
export type RuleDecision = {
  readonly ruleId: string;
  readonly priority: number;
  readonly effect: RuleEffect;
  readonly unitsBefore: number;
  readonly unitsAfter: number;
};
export type RuleRun = {
  readonly caseId: string;
  readonly ruleSetId: string;
  readonly initialUnits: number;
  readonly decisions: readonly RuleDecision[];
  readonly finalUnits: number;
  readonly reviewReasons: readonly ReviewReason[];
};
export const SAMPLE_CASE: CaseFacts;
export const SAMPLE_RULES: RuleSet;
export function matches(condition: Condition, facts: CaseFacts): boolean;
export function selectRules(ruleSet: RuleSet, facts: CaseFacts): readonly Rule[];
export function matchEffect<A>(
  effect: RuleEffect,
  handlers: {
    readonly addUnits: (effect: AddUnitsEffect) => A;
    readonly capUnits: (effect: CapUnitsEffect) => A;
    readonly scalePermille: (effect: ScalePermilleEffect) => A;
    readonly flagReview: (effect: FlagReviewEffect) => A;
  },
): A;
export function applyEffect(effect: RuleEffect, units: number): number;
export function runRules(ruleSet: RuleSet, facts: CaseFacts): RuleRun;
```

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with `strict` enabled and Node.js from the course
baseline. No `any`, no unchecked casts and no unexpected or uncommented suppressed errors. If
you use `@ts-expect-error` for a negative compile test, each directive must be active, commented
and justified.

Run `npx tsc --noEmit`, then the test command in your own project. Record the actual command
and exit status. Tests must cover:

- Model and configuration: all readonly types, sample rule count, enabled rule count, unique
  identifiers, integer bounds and no extra fields assumed by the engine.
- Condition evaluation: every condition kind, inclusive numeric boundaries, exact tag matches,
  empty `all` true, empty `any` false, nested combinators and `assertNever`.
- Rule selection: enabled-only filtering, priority order, identifier tie-break, reversed input
  order, empty rule sets and no mutation.
- Effects: all four handlers, narrowed effect values, add, cap, exact scale floors including
  non-exact division and flag-review unchanged units, with no silent fallback.
- Run trace: decisions, priorities, before and after units, review reasons in decision order,
  duplicate reasons, no-match runs and repeated frozen calls.
- Purity and scope: repeated calls with frozen inputs return equal results, inputs are not
  mutated, and the library imports no React, storage, browser, network, clock, random API,
  `eval` or `new Function`.

The compiler checks the declared types. It does not prove that a function is total or pure for
every input, and tests check samples, not every value. Every rule, threshold, priority, effect
and unit in this brief is synthetic and applies only to the samples above. C05 does not make
real pension, claims, underwriting, billing, tax, legal or plan-administration decisions, and
its units are not money. The browser build has no TypeScript compiler or execution sandbox, so
all execution evidence comes from your terminal or editor.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types, constants and API exist with readonly fields, literal unions, tagged sums, no `any` and no unchecked type assertion. |
| AC-02 | `SAMPLE_CASE` and `SAMPLE_RULES` match the brief exactly and obey the case and rule-set invariants; functions read their fields instead of hardcoding Larkspur numbers. |
| AC-03 | `matches` uses an exhaustive `switch` over all six condition kinds with `assertNever`, implements exact tag matching, inclusive numeric comparisons, `all`, `any` and `not`, and handles empty `all` and empty `any` as stated. |
| AC-04 | `selectRules` returns only enabled rules whose conditions match, sorts by ascending priority then ascending identifier in default JavaScript string order, is independent of input order and returns an empty list when none match. |
| AC-05 | `AddUnitsEffect`, `CapUnitsEffect`, `ScalePermilleEffect`, `FlagReviewEffect` and `RuleEffect` match the brief, and `RuleEffect` is a discriminated union over the four tagged variants. |
| AC-06 | `matchEffect` compiles with the declared generic handler type, uses an exhaustive `switch` with `assertNever`, passes the narrowed effect to the handler and rejects a missing handler or new tag at compile time. |
| AC-07 | `applyEffect` implements add, cap, exact scale with one integer floor division by 1000, and flag-review with unchanged units; it returns non-negative integers and matches the sample derivations. |
| AC-08 | `runRules` selects rules with `selectRules`, starts at `facts.annualUnits`, applies effects in order, records `ruleId`, `priority`, effect, `unitsBefore` and `unitsAfter`, and computes `finalUnits`. |
| AC-09 | `RuleDecision` and `RuleRun` match the brief; `reviewReasons` lists one reason per flag-review decision in order, duplicates are kept, and no-match runs have empty decisions and reasons with unchanged units. |
| AC-10 | The engine is deterministic and pure: no mutation of rules or facts, no `eval`, `new Function`, generated code, I/O, network, React, browser, storage, clock or random API; frozen inputs return equal results. |
| AC-11 | The evidence derives all sample values in the verification table, including condition match count, minimum matching priority, selected order, identifier tie order, both scale and add units, decision count and final units, and agrees with the assessment checks. |
| AC-12 | The project passes `npx tsc --noEmit` under TypeScript 7.0.2 with `strict`; no error is suppressed without an explicit, active negative-test directive and a comment. |
| AC-13 | Deterministic tests cover AC-03 to AC-11, including every condition and effect variant, boundaries, empty combinators, tie-breaks, reversed input, no matches, all sample derivations and the negative compile check; the evidence records the actual test command and result. |
| AC-14 | The required API exports compile with the declared signatures and helper files stay inside the pure library scope. The evidence notes fit within the 2,000-character capstone limit and the five part evidence fields are non-blank. They list files, actual commands, observed results, design decisions, all derivations and limits, do not claim results that did not occur, label all data and rules fictional with the source and date above, and stay inside C05 scope. |
