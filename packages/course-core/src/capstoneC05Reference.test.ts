import { describe, expect, it } from 'vitest';

/**
 * C05 reference solution and independent answer verification.
 *
 * These are synthetic course rules for C05 (2026-12-18); they are not real pension, claims,
 * underwriting, billing, tax, legal or plan-administration rules. The test file keeps the
 * reference implementation local so the course core does not export capstone answer code.
 */

type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
type NumericField = 'serviceMonths' | 'annualUnits' | 'presentValueUnits' | 'dependentCount';

type CaseFacts = {
  readonly caseId: string;
  readonly retirementTag: RetirementTag;
  readonly serviceMonths: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
  readonly dependentCount: number;
};

type Condition =
  | { readonly kind: 'tag-is'; readonly tag: RetirementTag }
  | { readonly kind: 'at-least'; readonly field: NumericField; readonly value: number }
  | { readonly kind: 'at-most'; readonly field: NumericField; readonly value: number }
  | { readonly kind: 'all'; readonly conditions: readonly Condition[] }
  | { readonly kind: 'any'; readonly conditions: readonly Condition[] }
  | { readonly kind: 'not'; readonly condition: Condition };

type ReviewReason = 'low-service' | 'large-adjustment' | 'manual-review';

type AddUnitsEffect = { readonly kind: 'add-units'; readonly amount: number };
type CapUnitsEffect = { readonly kind: 'cap-units'; readonly maximum: number };
type ScalePermilleEffect = { readonly kind: 'scale-permille'; readonly permille: number };
type FlagReviewEffect = { readonly kind: 'flag-review'; readonly reason: ReviewReason };

type RuleEffect = AddUnitsEffect | CapUnitsEffect | ScalePermilleEffect | FlagReviewEffect;

type Rule = {
  readonly id: string;
  readonly priority: number;
  readonly enabled: boolean;
  readonly when: Condition;
  readonly then: RuleEffect;
};

type RuleSet = {
  readonly id: string;
  readonly rules: readonly Rule[];
};

type RuleDecision = {
  readonly ruleId: string;
  readonly priority: number;
  readonly effect: RuleEffect;
  readonly unitsBefore: number;
  readonly unitsAfter: number;
};

type RuleRun = {
  readonly caseId: string;
  readonly ruleSetId: string;
  readonly initialUnits: number;
  readonly decisions: readonly RuleDecision[];
  readonly finalUnits: number;
  readonly reviewReasons: readonly ReviewReason[];
};

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

function matches(condition: Condition, facts: CaseFacts): boolean {
  switch (condition.kind) {
    case 'tag-is':
      return facts.retirementTag === condition.tag;
    case 'at-least':
      return facts[condition.field] >= condition.value;
    case 'at-most':
      return facts[condition.field] <= condition.value;
    case 'all':
      return condition.conditions.every((child) => matches(child, facts));
    case 'any':
      return condition.conditions.some((child) => matches(child, facts));
    case 'not':
      return !matches(condition.condition, facts);
    default:
      return assertNever(condition);
  }
}

function selectRules(ruleSet: RuleSet, facts: CaseFacts): readonly Rule[] {
  return ruleSet.rules
    .filter((rule) => rule.enabled && matches(rule.when, facts))
    .sort((first, second) => {
      if (first.priority !== second.priority) return first.priority - second.priority;
      return first.id < second.id ? -1 : first.id > second.id ? 1 : 0;
    });
}

function matchEffect<A>(
  effect: RuleEffect,
  handlers: {
    readonly addUnits: (effect: AddUnitsEffect) => A;
    readonly capUnits: (effect: CapUnitsEffect) => A;
    readonly scalePermille: (effect: ScalePermilleEffect) => A;
    readonly flagReview: (effect: FlagReviewEffect) => A;
  },
): A {
  switch (effect.kind) {
    case 'add-units':
      return handlers.addUnits(effect);
    case 'cap-units':
      return handlers.capUnits(effect);
    case 'scale-permille':
      return handlers.scalePermille(effect);
    case 'flag-review':
      return handlers.flagReview(effect);
    default:
      return assertNever(effect);
  }
}

function applyEffect(effect: RuleEffect, units: number): number {
  return matchEffect(effect, {
    addUnits: (value) => units + value.amount,
    capUnits: (value) => Math.min(units, value.maximum),
    scalePermille: (value) => Math.floor((units * value.permille) / 1000),
    flagReview: () => units,
  });
}

function runRules(ruleSet: RuleSet, facts: CaseFacts): RuleRun {
  const initialUnits = facts.annualUnits;
  let units = initialUnits;
  const decisions: RuleDecision[] = [];
  const reviewReasons: ReviewReason[] = [];
  for (const rule of selectRules(ruleSet, facts)) {
    const unitsBefore = units;
    units = applyEffect(rule.then, units);
    if (rule.then.kind === 'flag-review') reviewReasons.push(rule.then.reason);
    decisions.push({
      ruleId: rule.id,
      priority: rule.priority,
      effect: rule.then,
      unitsBefore,
      unitsAfter: units,
    });
  }
  return {
    caseId: facts.caseId,
    ruleSetId: ruleSet.id,
    initialUnits,
    decisions,
    finalUnits: units,
    reviewReasons,
  };
}

const SAMPLE_CASE: CaseFacts = {
  caseId: 'LK-102',
  retirementTag: 'early',
  serviceMonths: 372,
  annualUnits: 258,
  presentValueUnits: 2580,
  dependentCount: 2,
};

const SAMPLE_RULES: RuleSet = {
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

const matchingRules = (ruleSet: RuleSet, facts: CaseFacts): readonly Rule[] =>
  ruleSet.rules.filter((rule) => matches(rule.when, facts));

const ruleById = (ruleId: string): Rule => {
  const found = SAMPLE_RULES.rules.find((rule) => rule.id === ruleId);
  if (found === undefined) throw new Error(`missing sample rule ${ruleId}`);
  return found;
};

const freezeCondition = (condition: Condition): Condition => {
  switch (condition.kind) {
    case 'all':
    case 'any':
      return Object.freeze({
        ...condition,
        conditions: Object.freeze(condition.conditions.map(freezeCondition)),
      });
    case 'not':
      return Object.freeze({ ...condition, condition: freezeCondition(condition.condition) });
    default:
      return Object.freeze({ ...condition });
  }
};

const freezeRuleSet = (ruleSet: RuleSet): RuleSet =>
  Object.freeze({
    id: ruleSet.id,
    rules: Object.freeze(
      ruleSet.rules.map((rule) =>
        Object.freeze({
          ...rule,
          when: freezeCondition(rule.when),
          then: Object.freeze({ ...rule.then }),
        }),
      ),
    ),
  });

describe('C05 reference solution', () => {
  it('derives the sample rule counts and checks the model invariants', () => {
    expect(SAMPLE_RULES.rules).toHaveLength(9);
    expect(SAMPLE_RULES.rules.filter((rule) => rule.enabled)).toHaveLength(8);
    expect(new Set(SAMPLE_RULES.rules.map((rule) => rule.id)).size).toBe(9);
    for (const rule of SAMPLE_RULES.rules) {
      expect(rule.id.length).toBeGreaterThan(0);
      expect(Number.isInteger(rule.priority)).toBe(true);
      expect(rule.priority).toBeGreaterThanOrEqual(0);
      if (rule.then.kind === 'add-units') expect(Number.isInteger(rule.then.amount)).toBe(true);
      if (rule.then.kind === 'cap-units') expect(Number.isInteger(rule.then.maximum)).toBe(true);
      if (rule.then.kind === 'scale-permille') {
        expect(Number.isInteger(rule.then.permille)).toBe(true);
        expect(rule.then.permille).toBeGreaterThanOrEqual(0);
        expect(rule.then.permille).toBeLessThanOrEqual(1000);
      }
    }
    expect(SAMPLE_CASE).toEqual({
      caseId: 'LK-102',
      retirementTag: 'early',
      serviceMonths: 372,
      annualUnits: 258,
      presentValueUnits: 2580,
      dependentCount: 2,
    });
  });

  it('evaluates every condition kind with inclusive boundaries and boolean identities', () => {
    expect(matches({ kind: 'tag-is', tag: 'early' }, SAMPLE_CASE)).toBe(true);
    expect(matches({ kind: 'tag-is', tag: 'normal' }, SAMPLE_CASE)).toBe(false);
    expect(matches({ kind: 'at-least', field: 'serviceMonths', value: 372 }, SAMPLE_CASE)).toBe(
      true,
    );
    expect(matches({ kind: 'at-least', field: 'serviceMonths', value: 373 }, SAMPLE_CASE)).toBe(
      false,
    );
    expect(matches({ kind: 'at-most', field: 'dependentCount', value: 2 }, SAMPLE_CASE)).toBe(true);
    expect(matches({ kind: 'at-most', field: 'dependentCount', value: 1 }, SAMPLE_CASE)).toBe(false);
    expect(matches({ kind: 'all', conditions: [] }, SAMPLE_CASE)).toBe(true);
    expect(matches({ kind: 'any', conditions: [] }, SAMPLE_CASE)).toBe(false);
    expect(
      matches(
        {
          kind: 'all',
          conditions: [
            { kind: 'tag-is', tag: 'early' },
            { kind: 'at-least', field: 'serviceMonths', value: 360 },
          ],
        },
        SAMPLE_CASE,
      ),
    ).toBe(true);
    expect(
      matches(
        {
          kind: 'any',
          conditions: [
            { kind: 'tag-is', tag: 'not-eligible' },
            { kind: 'at-least', field: 'dependentCount', value: 3 },
          ],
        },
        SAMPLE_CASE,
      ),
    ).toBe(false);
    expect(
      matches(
        { kind: 'not', condition: { kind: 'tag-is', tag: 'not-eligible' } },
        SAMPLE_CASE,
      ),
    ).toBe(true);
    const matching = matchingRules(SAMPLE_RULES, SAMPLE_CASE);
    expect(matching.map((rule) => rule.id)).toEqual(['R02', 'R04', 'R05', 'R06', 'R07', 'R08']);
    expect(Math.min(...matching.map((rule) => rule.priority))).toBe(5);
  });

  it('selects enabled matching rules in priority and identifier order', () => {
    const selected = selectRules(SAMPLE_RULES, SAMPLE_CASE);
    expect(selected.map((rule) => rule.id)).toEqual(['R02', 'R04', 'R05', 'R06', 'R07']);
    expect(selected.filter((rule) => rule.priority === 40).map((rule) => rule.id)).toEqual([
      'R05',
      'R06',
    ]);
    expect(selected.every((rule) => rule.enabled)).toBe(true);
    const reversed: RuleSet = { id: SAMPLE_RULES.id, rules: [...SAMPLE_RULES.rules].reverse() };
    expect(selectRules(reversed, SAMPLE_CASE).map((rule) => rule.id)).toEqual(
      selected.map((rule) => rule.id),
    );
    expect(selectRules({ id: 'empty', rules: [] }, SAMPLE_CASE)).toEqual([]);
  });

  it('applies every effect with exact floors and exhaustive handlers', () => {
    expect(applyEffect({ kind: 'add-units', amount: 30 }, 232)).toBe(262);
    expect(applyEffect({ kind: 'cap-units', maximum: 280 }, 262)).toBe(262);
    expect(applyEffect({ kind: 'cap-units', maximum: 250 }, 262)).toBe(250);
    expect(applyEffect({ kind: 'scale-permille', permille: 900 }, 258)).toBe(232);
    expect(applyEffect({ kind: 'scale-permille', permille: 333 }, 5)).toBe(1);
    expect(applyEffect({ kind: 'scale-permille', permille: 0 }, 258)).toBe(0);
    expect(applyEffect({ kind: 'flag-review', reason: 'low-service' }, 262)).toBe(262);
    expect(
      matchEffect(ruleById('R04').then, {
        addUnits: (effect) => `add:${effect.amount}`,
        capUnits: (effect) => `cap:${effect.maximum}`,
        scalePermille: (effect) => `scale:${effect.permille}`,
        flagReview: (effect) => `flag:${effect.reason}`,
      }),
    ).toBe('add:30');
    const effectKinds = new Set(SAMPLE_RULES.rules.map((rule) => rule.then.kind));
    expect(effectKinds).toEqual(
      new Set(['add-units', 'cap-units', 'scale-permille', 'flag-review']),
    );
  });

  it('derives the sample trace, floors, decision count and final units', () => {
    const run = runRules(SAMPLE_RULES, SAMPLE_CASE);
    expect(run.ruleSetId).toBe('larkspur-rules-2026-12-18');
    expect(run.caseId).toBe('LK-102');
    expect(run.initialUnits).toBe(258);
    expect(run.finalUnits).toBe(250);
    expect(run.decisions).toHaveLength(5);
    expect(run.decisions.map((decision) => decision.ruleId)).toEqual([
      'R02',
      'R04',
      'R05',
      'R06',
      'R07',
    ]);
    expect(run.decisions.map((decision) => decision.priority)).toEqual([20, 30, 40, 40, 50]);
    expect(run.decisions.map((decision) => decision.unitsBefore)).toEqual([258, 232, 262, 262, 262]);
    expect(run.decisions.map((decision) => decision.unitsAfter)).toEqual([232, 262, 262, 262, 250]);
    expect(run.decisions.map((decision) => decision.effect.kind)).toEqual([
      'scale-permille',
      'add-units',
      'cap-units',
      'flag-review',
      'cap-units',
    ]);
    expect(run.reviewReasons).toEqual(['low-service']);
  });

  it('handles empty rule sets, disabled rules and review flags', () => {
    const empty = runRules({ id: 'empty', rules: [] }, SAMPLE_CASE);
    expect(empty).toEqual({
      caseId: 'LK-102',
      ruleSetId: 'empty',
      initialUnits: 258,
      decisions: [],
      finalUnits: 258,
      reviewReasons: [],
    });
    const disabledOnly = runRules({ id: 'disabled', rules: [ruleById('R08')] }, SAMPLE_CASE);
    expect(disabledOnly.decisions).toEqual([]);
    expect(disabledOnly.finalUnits).toBe(258);
    const flagOnly: RuleSet = {
      id: 'flag-only',
      rules: [
        {
          id: 'F01',
          priority: 1,
          enabled: true,
          when: { kind: 'tag-is', tag: 'early' },
          then: { kind: 'flag-review', reason: 'large-adjustment' },
        },
        {
          id: 'F02',
          priority: 2,
          enabled: true,
          when: { kind: 'tag-is', tag: 'early' },
          then: { kind: 'flag-review', reason: 'manual-review' },
        },
      ],
    };
    const flagged = runRules(flagOnly, SAMPLE_CASE);
    expect(flagged.decisions).toHaveLength(2);
    expect(flagged.finalUnits).toBe(258);
    expect(flagged.reviewReasons).toEqual(['large-adjustment', 'manual-review']);
    expect(
      matchEffect(ruleById('R06').then, {
        addUnits: () => 'add',
        capUnits: () => 'cap',
        scalePermille: () => 'scale',
        flagReview: (effect) => effect.reason,
      }),
    ).toBe('low-service');
  });

  it('is pure, order-independent and safe with frozen inputs', () => {
    const frozenRules = freezeRuleSet(SAMPLE_RULES);
    const frozenCase = Object.freeze({ ...SAMPLE_CASE });
    const expected = runRules(SAMPLE_RULES, SAMPLE_CASE);
    expect(runRules(frozenRules, frozenCase)).toEqual(expected);
    expect(runRules(frozenRules, frozenCase)).toEqual(expected);
    const reversed: RuleSet = { id: SAMPLE_RULES.id, rules: [...SAMPLE_RULES.rules].reverse() };
    expect(runRules(freezeRuleSet(reversed), frozenCase)).toEqual(expected);
    expect(SAMPLE_RULES.rules).toHaveLength(9);
    expect(SAMPLE_CASE.annualUnits).toBe(258);
  });
});
