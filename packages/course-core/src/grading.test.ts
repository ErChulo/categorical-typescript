import { describe, expect, it } from 'vitest';
import {
  ASSESSMENT_PARTS,
  EARLIER_THRESHOLD,
  GRADING_THRESHOLD,
  MAX_ATTEMPTS,
  MAX_CRITICAL_ERROR_LENGTH,
  MAX_EVIDENCE_LENGTH,
  MAX_SCORE,
  POINTS_PER_PART,
  VARIANTS,
  gradeAttempt,
  nextVariant,
  recordAttempt,
  summarizeAttempts,
  type Attempt,
  type PartScore,
  type Variant,
} from './grading.ts';
import { COURSE_MODULES } from './curriculum.ts';
import { addAttempt, createEmptyRecord } from './progress.ts';
import { MAX_IMPORT_BYTES } from './schema.ts';

const AT = '2026-12-10T10:00:00.000Z';
const PROGRESS_CONTEXT = {
  modules: COURSE_MODULES,
  assessments: [],
  capstones: [],
  capstoneAssessments: [],
  courseRevision: 'rev-1',
  bankItemIds: [],
} as const;

const parts = (points: readonly number[], evidence = 'Answer with a derivation.'): PartScore[] =>
  points.map((value, index) => ({ part: `p${index + 1}`, points: value, evidence }));

const input = (overrides: Partial<Parameters<typeof gradeAttempt>[0]> = {}) => ({
  assessmentId: 'M01',
  at: AT,
  variant: 1 as Variant,
  hintsUsed: 0,
  scores: parts([18, 18, 18, 18, 18]),
  criticalErrors: [] as string[],
  ...overrides,
});

const grade = (overrides: Partial<Parameters<typeof gradeAttempt>[0]> = {}): Attempt => {
  const result = gradeAttempt(input(overrides));
  if (!result.ok) throw new Error(result.error);
  return result.attempt;
};

const failing = (variant: Variant, hintsUsed = 0): Attempt =>
  grade({ variant, hintsUsed, scores: parts([10, 10, 10, 10, 10]) });

const errorOf = (overrides: Partial<Parameters<typeof gradeAttempt>[0]> = {}): string => {
  const result = gradeAttempt(input(overrides));
  if (result.ok) throw new Error('expected a rejection');
  return result.error;
};

describe('grading constants', () => {
  it('uses five parts of 20 points and a pass mark of 80', () => {
    expect(ASSESSMENT_PARTS).toBe(5);
    expect(POINTS_PER_PART).toBe(20);
    expect(MAX_SCORE).toBe(100);
    expect(GRADING_THRESHOLD).toBe(80);
    expect(EARLIER_THRESHOLD).toBe(90);
    expect(VARIANTS).toEqual([1, 2, 3, 4]);
  });
});

describe('gradeAttempt', () => {
  it('passes exactly on the pass mark', () => {
    const attempt = grade();
    expect(attempt.score).toBe(90);
    expect(attempt.status).toBe('PASSED');
    expect(attempt.passed).toBe(true);
  });

  it('fails one point below the pass mark', () => {
    const attempt = grade({ scores: parts([20, 20, 20, 20, 9]) });
    expect(attempt.score).toBe(89);
    expect(attempt.status).toBe('BELOW_THRESHOLD');
    expect(attempt.passed).toBe(false);
  });

  it('fails a full score that carries a critical error', () => {
    const attempt = grade({ scores: parts([20, 20, 20, 20, 20]), criticalErrors: ['unsafe delete'] });
    expect(attempt.score).toBe(100);
    expect(attempt.status).toBe('CRITICAL_ERROR');
    expect(attempt.passed).toBe(false);
    expect(attempt.reasons.join(' ')).toContain('unsafe delete');
  });

  it('fails a full score when one part has no evidence', () => {
    const attempt = grade({ scores: parts([20, 20, 20, 20, 20], '   ') });
    expect(attempt.status).toBe('MISSING_EVIDENCE');
    expect(attempt.passed).toBe(false);
    expect(attempt.reasons.join(' ')).toContain('p1');
  });

  it('reports missing evidence before the score', () => {
    const attempt = grade({ scores: parts([5, 5, 5, 5, 5], '') });
    expect(attempt.status).toBe('MISSING_EVIDENCE');
  });

  it('counts hints and says so', () => {
    const attempt = grade({ hintsUsed: 3 });
    expect(attempt.hintsUsed).toBe(3);
    expect(attempt.reasons.join(' ')).toContain('3 hint(s)');
  });

  it('keeps the attempt facts', () => {
    const attempt = grade({ variant: 2, hintsUsed: 1 });
    expect(attempt).toMatchObject({ assessmentId: 'M01', at: AT, variant: 2, score: 90 });
    expect(attempt.maxScore).toBe(100);
  });

  it('rejects the wrong number of parts', () => {
    expect(errorOf({ scores: parts([20, 20, 20, 20]) })).toContain('5 parts');
  });

  it('rejects a part scored twice', () => {
    const doubled = parts([20, 20, 20, 20, 20]);
    doubled[4] = { part: 'p1', points: 20, evidence: 'Again.' };
    expect(errorOf({ scores: doubled })).toContain('scored twice');
  });

  it('rejects points outside 0 to 20', () => {
    expect(errorOf({ scores: parts([21, 20, 20, 20, 20]) })).toContain('0 to 20');
    expect(errorOf({ scores: parts([-1, 20, 20, 20, 20]) })).toContain('0 to 20');
    expect(errorOf({ scores: parts([7.5, 20, 20, 20, 20]) })).toContain('whole number');
  });

  it('rejects a variant outside 1 to 4', () => {
    expect(errorOf({ variant: 5 as Variant })).toContain('1 to 4');
  });

  it('rejects a negative hint count', () => {
    expect(errorOf({ hintsUsed: -1 })).toContain('hint count');
  });

  it('rejects an invalid date', () => {
    expect(errorOf({ at: 'yesterday' })).toContain('ISO date');
  });

  it('rejects evidence longer than the cap', () => {
    const long = 'x'.repeat(MAX_EVIDENCE_LENGTH + 1);
    expect(errorOf({ scores: parts([20, 20, 20, 20, 20], long) })).toContain(
      'characters of evidence',
    );
  });

  it('rejects a blank or over-long critical error', () => {
    expect(errorOf({ criticalErrors: ['   '] })).toContain('1 to');
    expect(errorOf({ criticalErrors: ['x'.repeat(MAX_CRITICAL_ERROR_LENGTH + 1)] })).toContain(
      '1 to',
    );
  });

  it('keeps three full-evidence attempts inside the record limit', () => {
    const attempt = grade({
      scores: parts([10, 10, 10, 10, 10], 'x'.repeat(MAX_EVIDENCE_LENGTH)),
    });
    let record = createEmptyRecord('rev-1', AT);
    for (const variant of VARIANTS) {
      const added = addAttempt(record, 'M01', { ...attempt, variant }, AT, PROGRESS_CONTEXT);
      if (!added.ok) throw new Error(added.error);
      record = added.record;
    }
    expect(JSON.stringify(record).length).toBeLessThan(MAX_IMPORT_BYTES);
  });
});

describe('retry rules', () => {
  it('gives a learner with three failed attempts of the earlier rule one more place', () => {
    const first = grade({ variant: 1, scores: parts([10, 10, 10, 10, 10]) });
    const second = grade({ variant: 2, scores: parts([10, 10, 10, 10, 10]) });
    const third = grade({ variant: 3, scores: parts([10, 10, 10, 10, 10]) });
    expect(second.variant).toBe(2);
    expect(third.variant).toBe(3);
    // ADR 0031: a new attempt is stored only when it passes, so one place is enough.
    expect(MAX_ATTEMPTS).toBe(4);
    expect(nextVariant([first, second, third])).toBe(4);
    const fourth = recordAttempt(
      input({ variant: 4, scores: parts([20, 20, 20, 20, 0]), missed: ['a', 'b'] }),
      [first, second, third],
    );
    expect(fourth.ok && fourth.attempt.passed).toBe(true);
  });

  it('refuses a variant that was already used', () => {
    const first = failing(2);
    const again = recordAttempt(input({ variant: 2 }), [first]);
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.error).toContain('Variant 2');
  });

  it('refuses another attempt after a pass', () => {
    const passed = grade();
    const after = recordAttempt(input({ variant: 2 }), [passed]);
    expect(after.ok).toBe(false);
  });

  it('offers the next unused variant', () => {
    expect(nextVariant([])).toBe(1);
    expect(nextVariant([failing(1)])).toBe(2);
    expect(nextVariant([failing(1), failing(2)])).toBe(3);
    expect(nextVariant([failing(1), failing(3)])).toBe(2);
    expect(nextVariant([failing(1), failing(2), failing(3)])).toBe(4);
    expect(nextVariant([grade()])).toBeNull();
  });

  it('offers no variant after a pass, even with variants unused', () => {
    const passed = grade({ variant: 2 });
    expect(nextVariant([failing(1), passed])).toBeNull();
  });
});

describe('summarizeAttempts', () => {
  it('reports the best score, the hints and the last status', () => {
    const history = [
      grade({ variant: 1, scores: parts([10, 10, 10, 10, 10]), hintsUsed: 1 }),
      grade({ variant: 2, scores: parts([20, 20, 20, 20, 20]), hintsUsed: 2 }),
    ];
    expect(summarizeAttempts(history)).toEqual({
      attempts: 2,
      passed: true,
      bestScore: 100,
      hintsUsed: 3,
      lastStatus: 'PASSED',
    });
  });

  it('reports an empty history', () => {
    expect(summarizeAttempts([])).toEqual({
      attempts: 0,
      passed: false,
      bestScore: 0,
      hintsUsed: 0,
      lastStatus: null,
    });
  });
});

describe('the rule of ADR 0031', () => {
  const current = (points: readonly number[], extra = {}) =>
    gradeAttempt(input({ scores: parts(points, ''), missed: [], ...extra }));

  it('passes at 80 of 100 with no explanation, and not below', () => {
    const at = current([20, 20, 20, 20, 0], { missed: ['a', 'b'], confirmed: ['c'] });
    expect(at.ok && at.attempt).toMatchObject({ passed: true, score: 80, missed: ['a', 'b'], confirmed: ['c'] });
    const below = current([20, 20, 20, 10, 0]);
    expect(below.ok && below.attempt.status).toBe('BELOW_THRESHOLD');
  });

  it('does not store a new attempt that does not pass', () => {
    const outcome = recordAttempt(input({ scores: parts([20, 20, 20, 10, 0]), missed: ['a', 'b', 'c'] }), []);
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) expect(outcome.error).toContain('70 of 100');
  });

  it('refuses a mix of the two rules and a question listed twice', () => {
    expect(errorOf({ missed: [], criticalErrors: ['x'] })).toContain('not critical errors');
    expect(errorOf({ confirmed: ['a'] })).toContain('also needs');
    expect(errorOf({ missed: ['a'], confirmed: ['a'] })).toContain('twice');
  });

  it('still fails an attempt of the earlier rule at 80', () => {
    expect(grade({ scores: parts([20, 20, 20, 20, 0]) }).passed).toBe(false);
  });
});
