const e=`# C05 — Larkspur configurable business-rule engine (fictional)

Status: agent-written and agent-reviewed brief. No human expert reviewed it.

## Fictional-domain notice

Nothing in this project is real. The case, the rules, the priorities and all the numbers are made up. They're **fictional course rules for Categorical TypeScript C05**, written on 2026-12-18. They aren't rules for pensions, claims, billing or taxes, and this isn't the rule language of any real product. The units are invented and aren't money.

## Project brief

### Title

C05 — Larkspur configurable business-rule engine (fictional)

### Situation

"From Monday, whoever has long service gets a little less, but nobody gets more than the cap." At Larkspur, somebody calls out a sentence like that every few weeks. And each time, a programmer goes looking for the right place in the code, changes an \`if\`, and hopes that there isn't a second one somewhere.

What if a rule weren't code but a card in a box? On the card it says when it applies, what it does, and how important it is. If you want to know what the rules are, you read the cards. If one's no longer valid, you mark it, and it stays in the box. And a small machine takes the cards that apply, puts them in order, and carries them out one after the other. It writes down each step, so that afterwards anybody can see how the result came about.

You're building this machine. It takes the case from C04 and the rules as they are, without checking either again. (There's one new field in the case, \`dependentCount\`. It's invented for this project.) And it never turns text into code: there's no \`eval\` in here, and no \`new Function\`. A condition is a tagged value, and you know how to handle those.

You write and run the code on your own computer. This app keeps your notes and answers, and can't run your project for you.

### Where to start

From here on, everything is exact, so that your machine and ours agree. A good order to work in:

1. Copy the types, the sample case and the sample rules. Read the rules aloud, as sentences. If you can do that, you've understood the model.
2. Write \`matches\`. Begin with the three simple kinds. Then the three that contain other conditions: there the function calls itself, as in the lessons about folds.
3. Write \`selectRules\`: throw out, then sort.
4. Write \`applyEffect\`, and then \`runRules\`, which only has to pass the units on from one rule to the next.

Two traps. A rule that's switched off can still have a condition that fits. That's two different questions, so keep them apart. And two rules can have the same priority. Then the id decides, or else the result depends on the order in which somebody typed them in.

### Scope

In scope:

- Trusted readonly case facts with a \`RetirementTag\` from C04, a canonical case identifier,
  integer service months, annual units, weighted units and dependent count.
- A trusted rule-set configuration: readonly rules with a unique identifier, non-negative
  integer priority, enabled flag, tagged condition and tagged effect.
- Tagged conditions with exact tags, inclusive numeric comparisons, \`all\`, \`any\` and \`not\`
  combinators, and exhaustive matching over every condition and effect variant.
- Deterministic selection of enabled matching rules by ascending priority, then ascending
  identifier in default JavaScript string order.
- Exact integer effects with one stated floor step for scaling, a full decision trace and
  ordered review reasons.
- Your own derivations of the sample results, deterministic tests and written evidence.

Out of scope:

- Parsing, validating or repairing untrusted JSON, user forms or rule files. The rule set and
  case facts are trusted configuration with the invariants in this brief.
- Evaluating arbitrary expressions, property paths, regular expressions, scripts, JSON rules
  with dynamic keys, \`eval\`, \`new Function\` or any generated code.
- Real pension, claims, underwriting, billing, tax, legal, accounting or plan-administration
  rules, rates, limits or decisions.
- Money, currency, fractional units or rounding beyond the one stated integer floor.
- C04 weighting formulas (C04), a complete offline actuarial SPA (C06), persistence, React,
  browser APIs, dates, clocks, network or randomness.
- Compiling or running learner code in the browser (ADR 0014).

### Trusted case facts and rule model

Define these types with readonly fields and literal unions:

\`\`\`ts
export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';

export type NumericField =
  | 'serviceMonths'
  | 'annualUnits'
  | 'weightedUnits'
  | 'dependentCount';

export type CaseFacts = {
  readonly caseId: string;
  readonly retirementTag: RetirementTag;
  readonly serviceMonths: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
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
\`\`\`

Case facts are trusted validated values mapped from a C04 benefit outcome and participant
record, or equivalent test fixtures. \`caseId\` is the C04 \`participantId\`, a canonical
non-empty identifier such as \`LK-102\`; \`retirementTag\` is one of the four C04 outcome tags;
\`serviceMonths\` comes from the trusted participant record and is an integer from 0 to 720;
\`annualUnits\` and \`weightedUnits\` come from the C04 outcome (use 0 for \`not-eligible\`) and
are integers from 0 to 2000 and 0 to 20000; and \`dependentCount\` is an additional trusted
synthetic fixture input that C04 does not produce, an integer from 0 to 10. A \`not-eligible\` case is allowed and normally has zero annual and weighted units. C05
does not parse unknown values, emit validation issues or guess missing values. \`annualUnits\`
and \`weightedUnits\` are synthetic course units, not money.

A rule set is trusted configuration. Its fields obey these invariants:

- The rule-set \`id\` and every rule \`id\` are non-empty strings, and rule identifiers are unique
  inside the rule set.
- \`priority\` is a non-negative integer. A smaller priority runs earlier.
- \`enabled\` is a boolean. A disabled rule is never selected, even when its condition matches.
- For \`at-least\`, \`at-most\`, \`add-units\` and \`cap-units\`, every number is a non-negative
  integer. For \`scale-permille\`, \`permille\` is an integer from 0 to 1000 inclusive.
- A \`Condition\` is one of the six tagged variants. \`all\` and \`any\` hold zero or more child
  conditions. A \`RuleEffect\` is one of the four tagged variants. No variant carries extra
  unknown fields.
- All values are trusted. The engine does not validate, normalize or repair a rule set at run
  time, and it does not mutate the rule set or the case facts.

A permille is one thousandth (1/1000). Define this exact fictional sample case and rule set:

\`\`\`ts
export const SAMPLE_CASE: CaseFacts = {
  caseId: 'LK-102',
  retirementTag: 'early',
  serviceMonths: 372,
  annualUnits: 258,
  weightedUnits: 2580,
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
      when: { kind: 'at-most', field: 'weightedUnits', value: 3000 },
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
\`\`\`

### Condition evaluation and exact boundaries

Write:

\`\`\`ts
export function matches(condition: Condition, facts: CaseFacts): boolean;
\`\`\`

Use an exhaustive \`switch\` over the six \`kind\` values and a default branch
\`assertNever(value: never): never\`. Do not use an unchecked cast or a silent fallback. The
semantics are exact:

- \`tag-is\` is true when \`facts.retirementTag\` equals the literal \`tag\`.
- \`at-least\` is true when \`facts[field] >= value\`. The boundary is inclusive.
- \`at-most\` is true when \`facts[field] <= value\`. The boundary is inclusive.
- \`all\` is true when every child condition is true. An empty \`all\` is true.
- \`any\` is true when at least one child condition is true. An empty \`any\` is false.
- \`not\` is true when its child condition is false.

Numeric comparisons read only the named \`NumericField\` and never compare strings or tags as
numbers. \`matches\` does not mutate \`condition\` or \`facts\`, and repeated calls with the same
inputs return the same boolean.

### Rule selection and priority order

Write:

\`\`\`ts
export function selectRules(ruleSet: RuleSet, facts: CaseFacts): readonly Rule[];
\`\`\`

\`selectRules\` returns only rules whose \`enabled\` is true and whose \`when\` condition matches the
facts. Sort the selected rules by ascending numeric \`priority\`; when two rules have the same
priority, sort by ascending \`id\` in default JavaScript string order (UTF-16 code units; do not
use locale-dependent comparison). The result must not depend on the order of \`ruleSet.rules\`:
reversing the input returns the same selected rule identifiers. Return an empty list when no
rule matches. Do not validate, deduplicate rules, repair the configuration or mutate the rule
set or facts.

### Effects, exhaustive matching and exact floors

Define the effect handler and effect functions:

\`\`\`ts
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
\`\`\`

\`matchEffect\` compiles with the declared generic handler type, uses an exhaustive \`switch\` over
the four \`kind\` values with a default branch \`assertNever\`, passes the narrowed effect to the
matching handler and rejects a missing handler or new tag at compile time without unchecked
casts or silent fallback.

\`applyEffect(effect, units)\` takes non-negative integer \`units\` and returns an exact
non-negative integer:

- \`add-units\`: returns \`units + effect.amount\`.
- \`cap-units\`: returns \`Math.min(units, effect.maximum)\`.
- \`scale-permille\`: returns \`Math.floor((units * effect.permille) / 1000)\`. This single integer
  floor is the only rounding step.
- \`flag-review\`: returns \`units\` unchanged.

The function does not mutate its arguments. For example, scaling 100 by 125 permille gives
\`Math.floor(12.5) = 12\`, and scaling 5 by 333 permille gives \`Math.floor(1.665) = 1\`.

### Run trace and deterministic execution

Define the decision, run and run functions:

\`\`\`ts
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
\`\`\`

\`runRules(ruleSet, facts)\` selects the rules with \`selectRules\`, starts with
\`initialUnits = facts.annualUnits\` and applies each selected rule in order. For each rule it
records \`ruleId\`, \`priority\`, the applied effect, \`unitsBefore\` and \`unitsAfter\`. When the
effect is \`flag-review\`, units do not change and the reason is appended to \`reviewReasons\` in
decision order; duplicate reasons are kept if two decisions flag the same reason. \`finalUnits\`
is the last \`unitsAfter\`, or \`initialUnits\` when there are no decisions. With no selected rules,
\`decisions\` and \`reviewReasons\` are empty and \`finalUnits\` equals \`initialUnits\`. Use
\`matchEffect\` or an exhaustive \`switch\` with \`assertNever\` for every effect. The run does not
mutate \`ruleSet\` or \`facts\`; repeated calls with equal or frozen inputs return equal results,
and reversing \`ruleSet.rules\` returns the same run.

For \`SAMPLE_CASE\`, derive the selected rules, their order and the units before and after each
rule from the rules above.

### Check your results

The assessment asks for some results of the sample data. Derive each value by hand from the
rules above. Then compare it with the output of your code. This brief does not list the values.
If the two results differ, find the rule that you read or coded in a different way.

### Required API and file layout

The project is a TypeScript library with at least these exports (file split is your choice; a
small split by concern is recommended):

\`\`\`ts
export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
export type NumericField =
  | 'serviceMonths'
  | 'annualUnits'
  | 'weightedUnits'
  | 'dependentCount';
export type CaseFacts = {
  readonly caseId: string;
  readonly retirementTag: RetirementTag;
  readonly serviceMonths: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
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
\`\`\`

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with \`strict\` enabled and Node.js from the course
baseline. No \`any\`, no unchecked casts and no unexpected or uncommented suppressed errors. If
you use \`@ts-expect-error\` for a negative compile test, each directive must be active, commented
and justified.

Run \`npx tsc --noEmit\`, then the test command in your own project. Record the actual command
and exit status. Tests must cover:

- Model and configuration: all readonly types, sample rule count, enabled rule count, unique
  identifiers, integer bounds and no extra fields assumed by the engine.
- Condition evaluation: every condition kind, inclusive numeric boundaries, exact tag matches,
  empty \`all\` true, empty \`any\` false, nested combinators and \`assertNever\`.
- Rule selection: enabled-only filtering, priority order, identifier tie-break, reversed input
  order, empty rule sets and no mutation.
- Effects: all four handlers, narrowed effect values, add, cap, exact scale floors including
  non-exact division and flag-review unchanged units, with no silent fallback.
- Run trace: decisions, priorities, before and after units, review reasons in decision order,
  duplicate reasons, no-match runs and repeated frozen calls.
- Purity and scope: repeated calls with frozen inputs return equal results, inputs are not
  mutated, and the library imports no React, storage, browser, network, clock, random API,
  \`eval\` or \`new Function\`.

The compiler checks the declared types. It does not prove that a function is total or pure for
every input, and tests check samples, not every value. Every rule, threshold, priority, effect
and unit in this brief is synthetic and applies only to the samples above. C05 does not make
real pension, claims, underwriting, billing, tax, legal or plan-administration decisions, and
its units are not money. The browser build has no TypeScript compiler or execution sandbox, so
all execution evidence comes from your terminal or editor.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types, constants and API exist with readonly fields, literal unions, tagged sums, no \`any\` and no unchecked type assertion. |
| AC-02 | \`SAMPLE_CASE\` and \`SAMPLE_RULES\` match the brief exactly and obey the case and rule-set invariants; functions read their fields instead of hardcoding Larkspur numbers. |
| AC-03 | \`matches\` uses an exhaustive \`switch\` over all six condition kinds with \`assertNever\`, implements exact tag matching, inclusive numeric comparisons, \`all\`, \`any\` and \`not\`, and handles empty \`all\` and empty \`any\` as stated. |
| AC-04 | \`selectRules\` returns only enabled rules whose conditions match, sorts by ascending priority then ascending identifier in default JavaScript string order, is independent of input order and returns an empty list when none match. |
| AC-05 | \`AddUnitsEffect\`, \`CapUnitsEffect\`, \`ScalePermilleEffect\`, \`FlagReviewEffect\` and \`RuleEffect\` match the brief, and \`RuleEffect\` is a discriminated union over the four tagged variants. |
| AC-06 | \`matchEffect\` compiles with the declared generic handler type, uses an exhaustive \`switch\` with \`assertNever\`, passes the narrowed effect to the handler and rejects a missing handler or new tag at compile time. |
| AC-07 | \`applyEffect\` implements add, cap, exact scale with one integer floor division by 1000, and flag-review with unchanged units; it returns non-negative integers and matches the sample derivations. |
| AC-08 | \`runRules\` selects rules with \`selectRules\`, starts at \`facts.annualUnits\`, applies effects in order, records \`ruleId\`, \`priority\`, effect, \`unitsBefore\` and \`unitsAfter\`, and computes \`finalUnits\`. |
| AC-09 | \`RuleDecision\` and \`RuleRun\` match the brief; \`reviewReasons\` lists one reason per flag-review decision in order, duplicates are kept, and no-match runs have empty decisions and reasons with unchanged units. |
| AC-10 | The engine is deterministic and pure: no mutation of rules or facts, no \`eval\`, \`new Function\`, generated code, I/O, network, React, browser, storage, clock or random API; frozen inputs return equal results. |
| AC-11 | The evidence derives all sample values of your project, including condition match count, minimum matching priority, selected order, identifier tie order, both scale and add units, decision count and final units, and agrees with the assessment checks. |
| AC-12 | The project passes \`npx tsc --noEmit\` under TypeScript 7.0.2 with \`strict\`; no error is suppressed without an explicit, active negative-test directive and a comment. |
| AC-13 | Deterministic tests cover AC-03 to AC-11, including every condition and effect variant, boundaries, empty combinators, tie-breaks, reversed input, no matches, all sample derivations and the negative compile check; the evidence records the actual test command and result. |
| AC-14 | The required API exports compile with the declared signatures and helper files stay inside the pure library scope. The evidence notes fit within the 2,000-character capstone limit and the five part evidence fields are non-blank. They list files, actual commands, observed results, design decisions, all derivations and limits, do not claim results that did not occur, label all data and rules fictional with the source and date above, and stay inside C05 scope. |
`;export{e as default};
//# sourceMappingURL=C05-brief-en-Cv97JH-K.js.map
