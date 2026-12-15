import { describe, expect, it } from 'vitest';
import {
  factCheckErrors,
  gradeFactChecks,
  gradeReviewedAssessment,
  parseAssessmentRegistry,
  type AssessmentPart,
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
