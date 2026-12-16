import { describe, expect, it } from 'vitest';
import {
  factCheckErrors,
  gradeFactChecks,
  gradeReviewedAssessment,
  parseAssessmentRegistry,
  parseCapstoneAssessmentRegistry,
  reviewedAttemptInput,
  validateCapstoneAssessments,
  type AssessmentPart,
  type CapstoneAssessmentDefinition,
  type CapstoneAssessmentPart,
} from './assessment.ts';
import { gradeAttempt } from './grading.ts';

const text = { en: 'Criterion text.', es: 'Texto del criterio.' };

function criterion(index: number, points = 5): { id: string; points: number; text: typeof text } {
  return { id: `criterion-${index}`, points, text };
}

function part(index: number): AssessmentPart {
  return {
    id: `part-${index}`,
    title: { en: `Part ${index}`, es: `Parte ${index}` },
    prompt: { en: 'Answer the part.', es: 'Responde la parte.' },
    bankItemIds: ['B-MA02-0001'],
    rubric: [criterion(1), criterion(2), criterion(3), criterion(4)],
    checks: [
      { id: `check-${index}-a`, prompt: text, answers: ['15625', '15,625'] },
      { id: `check-${index}-b`, prompt: text, answers: ['100'] },
    ],
  };
}

function registry(parts = 5): unknown {
  return {
    version: 1,
    assessments: [
      {
        version: 1,
        moduleId: 'M14',
        status: 'reviewed',
        blueprint: {
          id: 'm14-pilot',
          version: 1,
          count: parts,
          objectives: ['C-TEST'],
          difficulties: [2],
          codes: ['MA02'],
        },
        parts: Array.from({ length: parts }, (_, index) => part(index + 1)),
      },
    ],
  };
}

describe('assessment registry', () => {
  it('accepts a reviewed five-part definition', () => {
    const parsed = parseAssessmentRegistry(registry());
    expect(parsed.ok ? [] : parsed.errors).toEqual([]);
  });

  it('rejects a definition without five parts', () => {
    const parsed = parseAssessmentRegistry(registry(4));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.errors.some((error) => error.field === 'assessments.0.parts')).toBe(true);
  });

  it('rejects an unknown status and a missing Spanish prompt', () => {
    const raw = registry() as {
      assessments: { status: string; parts: { prompt: { en: string; es?: string } }[] }[];
    };
    raw.assessments[0]!.status = 'published';
    delete raw.assessments[0]!.parts[0]!.prompt.es;
    const parsed = parseAssessmentRegistry(raw);
    expect(parsed.ok).toBe(false);
  });

  it('rejects a part without an exact-answer check', () => {
    const raw = registry() as { assessments: { parts: { checks?: unknown }[] }[] };
    delete raw.assessments[0]!.parts[0]!.checks;
    expect(parseAssessmentRegistry(raw).ok).toBe(false);
  });
});

function capstonePart(index: number): CapstoneAssessmentPart {
  return {
    id: `cap-part-${index}`,
    title: { en: `Capstone part ${index}`, es: `Parte ${index} del capstone` },
    prompt: { en: 'Explain the design.', es: 'Explica el diseño.' },
    rubric: [criterion(1), criterion(2), criterion(3), criterion(4)],
    checks: [
      { id: `cap-check-${index}-a`, prompt: text, answers: ['yes'] },
      { id: `cap-check-${index}-b`, prompt: text, answers: ['no'] },
    ],
  };
}

function capstoneDefinition(): CapstoneAssessmentDefinition {
  return {
    version: 1,
    capstoneId: 'C01',
    status: 'reviewed',
    parts: [1, 2, 3, 4, 5].map(capstonePart),
  };
}

describe('capstone assessment registry', () => {
  it('accepts an empty registry and a reviewed five-part capstone definition', () => {
    expect(parseCapstoneAssessmentRegistry({ version: 1, assessments: [] })).toEqual({
      ok: true,
      assessments: [],
    });
    const parsed = parseCapstoneAssessmentRegistry({
      version: 1,
      assessments: [capstoneDefinition()],
    });
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(validateCapstoneAssessments(parsed.assessments, [{ id: 'C01' }])).toEqual([]);
    }
  });

  it('rejects malformed capstone definitions', () => {
    const valid = capstoneDefinition();
    const fourParts = { ...valid, parts: valid.parts.slice(0, 4) };
    const parsed = parseCapstoneAssessmentRegistry({ version: 1, assessments: [fourParts] });
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) {
      expect(parsed.errors.some((error) => error.field === 'assessments.0.parts')).toBe(true);
    }
    expect(
      parseCapstoneAssessmentRegistry({
        version: 1,
        assessments: [{ ...valid, capstoneId: 'M01' }],
      }).ok,
    ).toBe(false);
    expect(
      parseCapstoneAssessmentRegistry({
        version: 1,
        assessments: [{ ...valid, status: 'published' }],
      }).ok,
    ).toBe(false);
    expect(
      parseCapstoneAssessmentRegistry({
        version: 1,
        assessments: [
          { ...valid, parts: valid.parts.map((part) => ({ ...part, bankItemIds: ['B-MA02-0001'] })) },
        ],
      }).ok,
    ).toBe(false);
  });

  it('enforces five parts, membership, uniqueness and rubric totals directly', () => {
    const valid = capstoneDefinition();
    const fourParts = { ...valid, parts: valid.parts.slice(0, 4) } as unknown as CapstoneAssessmentDefinition;
    expect(validateCapstoneAssessments([fourParts], [{ id: 'C01' }])).toContain(
      'C01: expected 5 parts, found 4.',
    );
    expect(validateCapstoneAssessments([valid], [{ id: 'C99' }])).toContain(
      'C01 is not a curriculum capstone.',
    );
    expect(validateCapstoneAssessments([valid, valid], [{ id: 'C01' }])).toContain(
      'C01 has more than one capstone assessment.',
    );
    const duplicatePart = {
      ...valid,
      parts: [valid.parts[0]!, valid.parts[0]!, ...valid.parts.slice(2)],
    };
    expect(validateCapstoneAssessments([duplicatePart], [{ id: 'C01' }])).toContain(
      'C01/cap-part-1: part cap-part-1 is listed twice.',
    );
    const duplicateCheck = {
      ...valid,
      parts: valid.parts.map((part, index) =>
        index === 1
          ? { ...part, checks: [valid.parts[0]!.checks[0]!, part.checks[1]!] }
          : part,
      ),
    };
    expect(validateCapstoneAssessments([duplicateCheck], [{ id: 'C01' }])).toContain(
      'C01/cap-part-2: check cap-check-1-a is listed twice.',
    );
    const badRubric = {
      ...valid,
      parts: valid.parts.map((part, index) =>
        index === 0
          ? { ...part, rubric: part.rubric.map((item, i) => (i === 0 ? { ...item, points: 4 } : item)) }
          : part,
      ),
    };
    expect(validateCapstoneAssessments([badRubric], [{ id: 'C01' }])).toContain(
      'C01/cap-part-1: the rubric totals 19, not 20.',
    );
  });
});

const rightAnswers = (parts: readonly AssessmentPart[]): Record<string, string> =>
  Object.fromEntries(
    parts.flatMap((item) =>
      item.checks.map((check, index) => [check.id, index === 0 ? '15,625' : '100']),
    ),
  );

describe('reviewed scoring', () => {
  it('gives each part 20 points only when every exact answer in it is correct', () => {
    const parts = Array.from({ length: 5 }, (_, index) => part(index + 1));
    const answers = rightAnswers(parts);
    const allRight = gradeReviewedAssessment(parts, answers);
    expect(allRight.score).toBe(100);
    expect(allRight.scores.map((item) => item.points)).toEqual([20, 20, 20, 20, 20]);
    expect(allRight.criticalErrors).toEqual([]);

    const oneWrong = gradeReviewedAssessment(parts, { ...answers, 'check-2-a': '0' });
    expect(oneWrong.score).toBe(80);
    expect(oneWrong.scores.map((item) => item.points)).toEqual([20, 0, 20, 20, 20]);
    expect(oneWrong.criticalErrors).toEqual([
      'Part part-2, check check-2-a: wrong answer.',
    ]);

    const oneBlank = gradeReviewedAssessment(parts, { ...answers, 'check-4-b': '' });
    expect(oneBlank.score).toBe(80);
    expect(oneBlank.scores[3]).toMatchObject({ points: 0, correctChecks: 1, totalChecks: 2 });
    expect(oneBlank.criticalErrors).toEqual(['Part part-4, check check-4-b: no answer.']);
  });

  it('recomputes reviewed scores from exact answers and ignores self-awarded points', () => {
    const parsed = parseAssessmentRegistry(registry());
    if (!parsed.ok) throw new Error('fixture assessment did not parse');
    const current = parsed.assessments[0]!;
    const selfAwarded = {
      assessmentId: 'M14',
      at: '2026-12-15T00:00:00.000Z',
      variant: 1 as const,
      hintsUsed: 0,
      scores: current.parts.map((item) => ({
        part: item.id,
        points: 20,
        evidence: `Evidence for ${item.id}.`,
      })),
      criticalErrors: [] as string[],
    };
    const answers = rightAnswers(current.parts);
    const rebuilt = reviewedAttemptInput(current, selfAwarded, {
      ...answers,
      'check-1-a': '0',
    });
    expect(rebuilt.scores.map((item) => item.points)).toEqual([0, 20, 20, 20, 20]);
    expect(rebuilt.criticalErrors).toEqual(['Part part-1, check check-1-a: wrong answer.']);
    const graded = gradeAttempt(rebuilt);
    expect(graded.ok && graded.attempt.score).toBe(80);
    expect(graded.ok && graded.attempt.passed).toBe(false);
    expect(graded.ok && graded.attempt.status).toBe('CRITICAL_ERROR');

    const tamperedEvidence = reviewedAttemptInput(
      current,
      { ...selfAwarded, scores: selfAwarded.scores.map((item) => ({ ...item, part: 'fake' })) },
      answers,
    );
    const missing = gradeAttempt(tamperedEvidence);
    expect(missing.ok && missing.attempt.status).toBe('MISSING_EVIDENCE');
  });

  it('scores a wrong answer below the pass mark even when all rubric points exist', () => {
    const parts = Array.from({ length: 5 }, (_, index) => part(index + 1));
    const answers = rightAnswers(parts);
    const grade = gradeReviewedAssessment(parts, { ...answers, 'check-1-a': '0' });
    const scores = grade.scores.map((item) => ({
      part: item.part,
      points: item.points,
      evidence: 'Work shown.',
    }));
    const result = gradeAttempt({
      assessmentId: 'M14',
      at: '2026-12-15T00:00:00.000Z',
      variant: 1,
      hintsUsed: 0,
      scores,
      criticalErrors: grade.criticalErrors,
    });
    expect(result.ok && result.attempt.score).toBe(80);
    expect(result.ok && result.attempt.status).toBe('CRITICAL_ERROR');
    expect(result.ok && result.attempt.passed).toBe(false);
  });
});

describe('exact-answer checks', () => {
  it('compares normalized short answers and accepts listed forms', () => {
    const results = gradeFactChecks([part(1)], { 'check-1-a': ' 15,625 ', 'check-1-b': '100' });
    expect(results).toEqual([
      { partId: 'part-1', checkId: 'check-1-a', correct: true, blank: false },
      { partId: 'part-1', checkId: 'check-1-b', correct: true, blank: false },
    ]);
    const upper = gradeFactChecks(
      [{ ...part(1), checks: [{ id: 'code', prompt: text, answers: ['TS2345'] }] }],
      { code: ' ts2345 ' },
    );
    expect(upper[0]?.correct).toBe(true);
  });

  it('lists one critical error for a blank answer and one for a wrong answer', () => {
    expect(factCheckErrors([part(1)], { 'check-1-a': '', 'check-1-b': '99' })).toEqual([
      'Part part-1, check check-1-a: no answer.',
      'Part part-1, check check-1-b: wrong answer.',
    ]);
  });

  it('blocks a pass when an exact answer is wrong or blank', () => {
    const parts = Array.from({ length: 5 }, (_, index) => part(index + 1));
    const right = rightAnswers(parts);
    const scoresFor = (grade: ReturnType<typeof gradeReviewedAssessment>) =>
      grade.scores.map((item) => ({
        part: item.part,
        points: item.points,
        evidence: 'Work shown.',
      }));
    const base = {
      assessmentId: 'M14',
      at: '2026-12-15T00:00:00.000Z',
      variant: 1 as const,
      hintsUsed: 0,
    };
    const rightGrade = gradeReviewedAssessment(parts, right);
    const passed = gradeAttempt({
      ...base,
      scores: scoresFor(rightGrade),
      criticalErrors: rightGrade.criticalErrors,
    });
    expect(passed.ok && passed.attempt.score).toBe(100);
    expect(passed.ok && passed.attempt.status).toBe('PASSED');

    const blockedGrade = gradeReviewedAssessment(parts, { ...right, 'check-1-a': '0' });
    const blocked = gradeAttempt({
      ...base,
      scores: scoresFor(blockedGrade),
      criticalErrors: blockedGrade.criticalErrors,
    });
    expect(blocked.ok && blocked.attempt.score).toBe(80);
    expect(blocked.ok && blocked.attempt.status).toBe('CRITICAL_ERROR');
    expect(blocked.ok && blocked.attempt.passed).toBe(false);
    expect(factCheckErrors(parts, { ...right, 'check-1-b': '' })).toEqual([
      'Part part-1, check check-1-b: no answer.',
    ]);
  });
});
