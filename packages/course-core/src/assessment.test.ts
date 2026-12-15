import { describe, expect, it } from 'vitest';
import {
  assessmentScore,
  factCheckErrors,
  gradeFactChecks,
  parseAssessmentRegistry,
  rubricScore,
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

describe('rubric scoring', () => {
  it('adds only the checked criteria', () => {
    const first = part(1);
    expect(rubricScore(first, ['criterion-1', 'criterion-3'])).toBe(10);
    expect(rubricScore(first, new Set(['criterion-4']))).toBe(5);
    expect(rubricScore(first, ['unknown'])).toBe(0);
  });

  it('scores five full parts at 100 and a missed criterion at 95', () => {
    const parts = Array.from({ length: 5 }, (_, index) => part(index + 1));
    const all = Object.fromEntries(
      parts.map((item) => [item.id, item.rubric.map((entry) => entry.id)]),
    );
    expect(assessmentScore(parts, all)).toBe(100);
    expect(
      assessmentScore(parts, { ...all, 'part-1': ['criterion-1', 'criterion-2', 'criterion-3'] }),
    ).toBe(95);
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

  it('blocks a 100-point checklist when an exact answer is wrong', () => {
    const parts = Array.from({ length: 5 }, (_, index) => part(index + 1));
    const all = Object.fromEntries(
      parts.map((item) => [item.id, item.rubric.map((entry) => entry.id)]),
    );
    const scores = parts.map((item) => ({
      part: item.id,
      points: rubricScore(item, all[item.id] ?? []),
      evidence: 'Work shown.',
    }));
    const right = Object.fromEntries(
      parts.flatMap((item) =>
        item.checks.map((check, index) => [check.id, index === 0 ? '15,625' : '100']),
      ),
    );
    const base = {
      assessmentId: 'M14',
      at: '2026-12-15T00:00:00.000Z',
      variant: 1 as const,
      hintsUsed: 0,
      scores,
    };
    const passed = gradeAttempt({ ...base, criticalErrors: factCheckErrors(parts, right) });
    expect(passed.ok && passed.attempt.score).toBe(100);
    expect(passed.ok && passed.attempt.status).toBe('PASSED');

    const blocked = gradeAttempt({
      ...base,
      criticalErrors: factCheckErrors(parts, { ...right, 'check-1-a': '0' }),
    });
    expect(blocked.ok && blocked.attempt.score).toBe(100);
    expect(blocked.ok && blocked.attempt.status).toBe('CRITICAL_ERROR');
    expect(blocked.ok && blocked.attempt.passed).toBe(false);
  });
});
