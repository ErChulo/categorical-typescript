import { describe, expect, it } from 'vitest';

/**
 * C01 reference solution and independent answer verification.
 *
 * These are synthetic course rules for C01 (2026-12-17); they are not legal, tax, actuarial or
 * plan-administration rules. The test file keeps the reference implementation local so the
 * course core does not export capstone answer code.
 */

type EmploymentStatus = 'active' | 'terminated';
type VestingPercent = 0 | 20 | 40 | 60 | 80 | 100;
type Eligibility = 'normal' | 'early' | 'deferred-vested' | 'not-eligible';

type Facts = {
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: EmploymentStatus;
};

type PlanRules = {
  readonly normalAgeYears: number;
  readonly earlyAgeYears: number;
  readonly earlyServiceMonths: number;
  readonly vestingThresholdMonths: number;
};

type Decision = {
  readonly eligibility: Eligibility;
  readonly vestingPercent: VestingPercent;
};

type ValidationError =
  | {
      readonly field: 'ageYears';
      readonly code: 'AGE_REQUIRED' | 'AGE_NOT_INTEGER' | 'AGE_OUT_OF_RANGE';
    }
  | {
      readonly field: 'serviceMonths';
      readonly code: 'SERVICE_REQUIRED' | 'SERVICE_NOT_INTEGER' | 'SERVICE_OUT_OF_RANGE';
    }
  | { readonly field: 'status'; readonly code: 'STATUS_REQUIRED' | 'STATUS_UNKNOWN' }
  | { readonly field: '$'; readonly code: 'NOT_A_RECORD' }
  | { readonly field: string; readonly code: 'UNKNOWN_FIELD' };

type ValidationResult =
  | { readonly ok: true; readonly value: Facts }
  | { readonly ok: false; readonly errors: readonly ValidationError[] };

const LARKSPUR_RULES: PlanRules = {
  normalAgeYears: 65,
  earlyAgeYears: 55,
  earlyServiceMonths: 360,
  vestingThresholdMonths: 60,
};

const SECOND_RULES: PlanRules = {
  normalAgeYears: 66,
  earlyAgeYears: 56,
  earlyServiceMonths: 360,
  vestingThresholdMonths: 60,
};

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value) as object | null;
  return prototype === Object.prototype || prototype === null;
}

function isFiniteInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value);
}

function parseFacts(raw: unknown): ValidationResult {
  if (!isPlainRecord(raw)) {
    return { ok: false, errors: [{ field: '$', code: 'NOT_A_RECORD' }] };
  }
  const errors: ValidationError[] = [];
  let ageYears = 0;
  let serviceMonths = 0;
  let status: EmploymentStatus = 'active';

  if (!Object.hasOwn(raw, 'ageYears')) {
    errors.push({ field: 'ageYears', code: 'AGE_REQUIRED' });
  } else {
    const value = raw.ageYears;
    if (!isFiniteInteger(value)) {
      errors.push({ field: 'ageYears', code: 'AGE_NOT_INTEGER' });
    } else if (value < 0 || value > 120) {
      errors.push({ field: 'ageYears', code: 'AGE_OUT_OF_RANGE' });
    } else {
      ageYears = value;
    }
  }

  if (!Object.hasOwn(raw, 'serviceMonths')) {
    errors.push({ field: 'serviceMonths', code: 'SERVICE_REQUIRED' });
  } else {
    const value = raw.serviceMonths;
    if (!isFiniteInteger(value)) {
      errors.push({ field: 'serviceMonths', code: 'SERVICE_NOT_INTEGER' });
    } else if (value < 0 || value > 600) {
      errors.push({ field: 'serviceMonths', code: 'SERVICE_OUT_OF_RANGE' });
    } else {
      serviceMonths = value;
    }
  }

  if (!Object.hasOwn(raw, 'status')) {
    errors.push({ field: 'status', code: 'STATUS_REQUIRED' });
  } else if (raw.status === 'active' || raw.status === 'terminated') {
    status = raw.status;
  } else {
    errors.push({ field: 'status', code: 'STATUS_UNKNOWN' });
  }

  const known = new Set(['ageYears', 'serviceMonths', 'status']);
  for (const key of Object.keys(raw).sort()) {
    if (!known.has(key)) errors.push({ field: key, code: 'UNKNOWN_FIELD' });
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: { ageYears, serviceMonths, status } };
}

function vestingPercent(serviceMonths: number): VestingPercent {
  if (!Number.isFinite(serviceMonths) || serviceMonths < 60) return 0;
  if (serviceMonths < 120) return 20;
  if (serviceMonths < 180) return 40;
  if (serviceMonths < 240) return 60;
  if (serviceMonths < 300) return 80;
  return 100;
}

function eligibility(rules: PlanRules, facts: Facts): Eligibility {
  if (
    facts.ageYears >= rules.normalAgeYears &&
    facts.serviceMonths >= rules.vestingThresholdMonths
  ) {
    return 'normal';
  }
  if (
    facts.ageYears >= rules.earlyAgeYears &&
    facts.ageYears < rules.normalAgeYears &&
    facts.serviceMonths >= rules.earlyServiceMonths
  ) {
    return 'early';
  }
  if (facts.status === 'terminated' && facts.serviceMonths >= rules.vestingThresholdMonths) {
    return 'deferred-vested';
  }
  return 'not-eligible';
}

function project(rules: PlanRules, facts: Facts): Decision {
  return {
    eligibility: eligibility(rules, facts),
    vestingPercent: vestingPercent(facts.serviceMonths),
  };
}

function assertNever(value: never): never {
  throw new Error(`Unexpected eligibility tag: ${String(value)}`);
}

function matchEligibility<A>(
  value: Eligibility,
  cases: Readonly<Record<Eligibility, A>>,
): A {
  switch (value) {
    case 'normal':
      return cases.normal;
    case 'early':
      return cases.early;
    case 'deferred-vested':
      return cases['deferred-vested'];
    case 'not-eligible':
      return cases['not-eligible'];
    default:
      return assertNever(value);
  }
}

function toCurried<A, B, C>(fn: (a: A, b: B) => C): (a: A) => (b: B) => C {
  return (a) => (b) => fn(a, b);
}

function fromCurried<A, B, C>(fn: (a: A) => (b: B) => C): (a: A, b: B) => C {
  return (a, b) => fn(a)(b);
}

const makeEligibilityRule = toCurried(eligibility);

const validFacts = (ageYears: number, serviceMonths: number, status: EmploymentStatus): Facts => ({
  ageYears,
  serviceMonths,
  status,
});

describe('C01 reference solution', () => {
  it('implements strict validation, bounds, accumulated field order and extra-key order', () => {
    expect(parseFacts(null)).toEqual({
      ok: false,
      errors: [{ field: '$', code: 'NOT_A_RECORD' }],
    });
    expect(parseFacts([])).toEqual({
      ok: false,
      errors: [{ field: '$', code: 'NOT_A_RECORD' }],
    });
    expect(parseFacts('active')).toEqual({
      ok: false,
      errors: [{ field: '$', code: 'NOT_A_RECORD' }],
    });

    expect(parseFacts({ ageYears: 0, serviceMonths: 0, status: 'active' })).toEqual({
      ok: true,
      value: validFacts(0, 0, 'active'),
    });
    expect(parseFacts({ ageYears: 120, serviceMonths: 600, status: 'terminated' })).toEqual({
      ok: true,
      value: validFacts(120, 600, 'terminated'),
    });

    expect(parseFacts({})).toEqual({
      ok: false,
      errors: [
        { field: 'ageYears', code: 'AGE_REQUIRED' },
        { field: 'serviceMonths', code: 'SERVICE_REQUIRED' },
        { field: 'status', code: 'STATUS_REQUIRED' },
      ],
    });

    const mixed = parseFacts({
      serviceMonths: 1.5,
      ageYears: -1,
      status: 'retired',
      zeta: true,
      alpha: true,
    });
    expect(mixed).toEqual({
      ok: false,
      errors: [
        { field: 'ageYears', code: 'AGE_OUT_OF_RANGE' },
        { field: 'serviceMonths', code: 'SERVICE_NOT_INTEGER' },
        { field: 'status', code: 'STATUS_UNKNOWN' },
        { field: 'alpha', code: 'UNKNOWN_FIELD' },
        { field: 'zeta', code: 'UNKNOWN_FIELD' },
      ],
    });

    const nonFinite = [
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      '65',
      undefined,
    ];
    for (const age of nonFinite) {
      expect(parseFacts({ ageYears: age, serviceMonths: 60, status: 'active' })).toEqual({
        ok: false,
        errors: [{ field: 'ageYears', code: 'AGE_NOT_INTEGER' }],
      });
    }
    expect(parseFacts({ ageYears: 121, serviceMonths: 60, status: 'active' })).toEqual({
      ok: false,
      errors: [{ field: 'ageYears', code: 'AGE_OUT_OF_RANGE' }],
    });
    expect(parseFacts({ ageYears: 65, serviceMonths: 601, status: 'active' })).toEqual({
      ok: false,
      errors: [{ field: 'serviceMonths', code: 'SERVICE_OUT_OF_RANGE' }],
    });

    // Check 1a: one independent error for each invalid field, no missing or extra fields.
    const check1a = parseFacts({ ageYears: 130, serviceMonths: 601, status: 'retired' });
    expect(check1a.ok).toBe(false);
    if (!check1a.ok) expect(check1a.errors).toHaveLength(3);

    // Check 1b: 121 ages x 601 service values x 2 statuses.
    expect(121 * 601 * 2).toBe(145442);
  });

  it('implements the six-band vesting schedule and is total over numbers', () => {
    const cases: readonly (readonly [number, VestingPercent])[] = [
      [Number.NaN, 0],
      [Number.POSITIVE_INFINITY, 0],
      [Number.NEGATIVE_INFINITY, 0],
      [-1, 0],
      [0, 0],
      [59, 0],
      [60, 20],
      [119, 20],
      [120, 40],
      [179, 40],
      [180, 60],
      [239, 60],
      [240, 80],
      [299, 80],
      [300, 100],
      [600, 100],
    ];
    for (const [months, expected] of cases) {
      expect(vestingPercent(months)).toBe(expected);
    }
    expect(vestingPercent(299)).toBe(80);
    expect(vestingPercent(300)).toBe(100);
  });

  it('applies eligibility precedence, reads plan data and handles a second rule set', () => {
    const cases = [
      ['normal', validFacts(65, 360, 'terminated')],
      ['early', validFacts(55, 360, 'active')],
      ['deferred-vested', validFacts(64, 359, 'terminated')],
      ['not-eligible', validFacts(54, 420, 'active')],
    ] as const;
    expect(cases.map(([, facts]) => eligibility(LARKSPUR_RULES, facts))).toEqual([
      'normal',
      'early',
      'deferred-vested',
      'not-eligible',
    ]);
    expect(eligibility(LARKSPUR_RULES, validFacts(64, 360, 'active'))).toBe('early');
    expect(eligibility(LARKSPUR_RULES, validFacts(65, 60, 'active'))).toBe('normal');
    expect(eligibility(LARKSPUR_RULES, validFacts(65, 59, 'active'))).toBe('not-eligible');
    expect(eligibility(SECOND_RULES, validFacts(65, 400, 'terminated'))).toBe('early');
    expect(eligibility(SECOND_RULES, validFacts(66, 60, 'terminated'))).toBe('normal');
    expect(eligibility(LARKSPUR_RULES, validFacts(65, 400, 'terminated'))).toBe('normal');
  });

  it('projects decisions and matches every tag with an exhaustive switch', () => {
    const rules = Object.freeze({ ...LARKSPUR_RULES });
    for (const facts of [
      validFacts(65, 60, 'active'),
      validFacts(55, 360, 'active'),
      validFacts(50, 60, 'terminated'),
      validFacts(50, 0, 'active'),
    ]) {
      const frozen = Object.freeze({ ...facts });
      expect(project(rules, frozen)).toEqual({
        eligibility: eligibility(rules, frozen),
        vestingPercent: vestingPercent(frozen.serviceMonths),
      });
    }
    const count = matchEligibility('normal', {
      normal: 1,
      early: 2,
      'deferred-vested': 3,
      'not-eligible': 4,
    });
    expect(count).toBe(1);
    expect(matchEligibility('early', { normal: 1, early: 2, 'deferred-vested': 3, 'not-eligible': 4 })).toBe(2);
    expect(matchEligibility('deferred-vested', { normal: 1, early: 2, 'deferred-vested': 3, 'not-eligible': 4 })).toBe(3);
    expect(matchEligibility('not-eligible', { normal: 1, early: 2, 'deferred-vested': 3, 'not-eligible': 4 })).toBe(4);

    // @ts-expect-error - Record<Eligibility, string> requires the not-eligible branch.
    const missingBranch: Record<Eligibility, string> = {
      normal: 'n',
      early: 'e',
      'deferred-vested': 'd',
    };
    expect(missingBranch.normal).toBe('n');
  });

  it('round-trips generic currying in both directions and reuses configured rules', () => {
    const direct = (a: number, b: string): string => `${a}:${b}`;
    expect(fromCurried(toCurried(direct))(2, 'x')).toBe('2:x');
    const curried = (a: number) => (b: string): string => `${a}:${b}`;
    expect(toCurried(fromCurried(curried))(3)('y')).toBe('3:y');

    const a = validFacts(65, 60, 'active');
    const b = validFacts(55, 360, 'active');
    expect(makeEligibilityRule(LARKSPUR_RULES)(a)).toBe(eligibility(LARKSPUR_RULES, a));
    expect(makeEligibilityRule(LARKSPUR_RULES)(b)).toBe(eligibility(LARKSPUR_RULES, b));
    expect(fromCurried(toCurried(eligibility))(SECOND_RULES, a)).toBe(
      eligibility(SECOND_RULES, a),
    );
    expect(toCurried(fromCurried(makeEligibilityRule))(SECOND_RULES)(b)).toBe(
      eligibility(SECOND_RULES, b),
    );
  });

  it('matches the finite counts and the 17 reachable decision pairs', () => {
    expect(4 ** 3).toBe(64);
    expect((4 ** 3) ** 2).toBe(4096);
    expect(4 ** (3 * 2)).toBe((4 ** 3) ** 2);

    const pairs = new Set<string>();
    for (let ageYears = 0; ageYears <= 120; ageYears += 1) {
      for (let serviceMonths = 0; serviceMonths <= 600; serviceMonths += 1) {
        for (const status of ['active', 'terminated'] as const) {
          const facts = validFacts(ageYears, serviceMonths, status);
          pairs.add(`${eligibility(LARKSPUR_RULES, facts)}:${vestingPercent(serviceMonths)}`);
        }
      }
    }
    expect(pairs.size).toBe(17);
    expect([...pairs].sort()).toEqual(
      [
        'normal:20',
        'normal:40',
        'normal:60',
        'normal:80',
        'normal:100',
        'early:100',
        'deferred-vested:20',
        'deferred-vested:40',
        'deferred-vested:60',
        'deferred-vested:80',
        'deferred-vested:100',
        'not-eligible:0',
        'not-eligible:20',
        'not-eligible:40',
        'not-eligible:60',
        'not-eligible:80',
        'not-eligible:100',
      ].sort(),
    );
    const belowFull = [...pairs].filter((pair) => !pair.endsWith(':100'));
    expect(belowFull.some((pair) => pair.startsWith('early:'))).toBe(false);
    expect(belowFull.some((pair) => pair.startsWith('normal:'))).toBe(true);
    expect(belowFull.some((pair) => pair.startsWith('deferred-vested:'))).toBe(true);
    expect(belowFull.some((pair) => pair.startsWith('not-eligible:'))).toBe(true);
  });

  it('keeps frozen inputs unchanged and returns equal results on repeated calls', () => {
    const rules = Object.freeze({ ...LARKSPUR_RULES });
    const facts = Object.freeze(validFacts(65, 60, 'terminated'));
    const first = project(rules, facts);
    const second = project(rules, facts);
    expect(first).toEqual(second);
    expect(Object.isFrozen(rules)).toBe(true);
    expect(Object.isFrozen(facts)).toBe(true);
    expect(facts).toEqual(validFacts(65, 60, 'terminated'));
  });
});
