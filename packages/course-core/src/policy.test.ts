import { describe, expect, it } from 'vitest';
import {
  CAPSTONES,
  COURSE_MODULES,
  COURSE_REVISION,
  writtenModules,
  type Capstone,
} from './curriculum.ts';
import {
  ASSESSMENT_PARTS,
  GRADING_THRESHOLD,
  MAX_SCORE,
  POINTS_PER_PART,
  gradeAttempt,
} from './grading.ts';
import { courseComplete, requiredCapstones } from './completion.ts';
import { createEmptyRecord, type ProgressRecord } from './progress.ts';
import { eligibility, passingPolicy } from './policy.ts';

const NOW = '2026-12-11T10:00:00.000Z';
const EMPTY = createEmptyRecord(COURSE_REVISION, NOW);

function passModules(record: ProgressRecord): ProgressRecord {
  const modules: Record<string, { lessonsCompleted: readonly string[]; passedAt: string | null; attempts: readonly [] }> = {};
  for (const module of COURSE_MODULES) {
    modules[module.id] = { lessonsCompleted: [], passedAt: NOW, attempts: [] };
  }
  return { ...record, modules };
}

function passAllCapstones(record: ProgressRecord): ProgressRecord {
  const capstones = Object.fromEntries(
    requiredCapstones().map((capstone) => [
      capstone.id,
      { passedAt: NOW, evidence: 'Reviewed against the criteria.', attempts: [] },
    ]),
  );
  return { ...record, capstones };
}

describe('passing policy', () => {
  it('reads every number from the grading constants and the curriculum', () => {
    expect(passingPolicy()).toEqual({
      threshold: GRADING_THRESHOLD,
      maxScore: MAX_SCORE,
      parts: ASSESSMENT_PARTS,
      pointsPerPart: POINTS_PER_PART,
      // 12 of 43 modules have a written lesson; the others are on the roadmap.
      moduleCount: writtenModules(COURSE_MODULES).length,
      requiredCapstoneCount: 6,
    });
  });

  it('holds a 90 point pass and an 89 point fail on the same threshold', () => {
    const attempt = (points: number) =>
      gradeAttempt({
        assessmentId: 'M01',
        at: NOW,
        variant: 1,
        hintsUsed: 0,
        scores: [0, 1, 2, 3, 4].map((index) => ({
          part: `p${index}`,
          points: index < 4 ? 20 : points,
          evidence: 'Shown.',
        })),
        criticalErrors: [],
      });

    const below = attempt(9);
    const at = attempt(10);
    expect(below.ok && below.attempt.score).toBe(89);
    expect(below.ok && below.attempt.passed).toBe(false);
    expect(at.ok && at.attempt.score).toBe(90);
    expect(at.ok && at.attempt.passed).toBe(true);
    expect(passingPolicy().threshold).toBe(90);
  });

  it('does not round a failing score into a pass', () => {
    const attempt = gradeAttempt({
      assessmentId: 'M01',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: [0, 1, 2, 3, 4].map((index) => ({
        part: `p${index}`,
        points: index < 4 ? 20 : 9,
        evidence: 'Shown.',
      })),
      criticalErrors: [],
    });
    expect(attempt.ok).toBe(true);
    if (!attempt.ok) return;
    expect(attempt.attempt.score).toBe(89);
    expect(attempt.attempt.status).toBe('BELOW_THRESHOLD');
  });
});

describe('eligibility checklist', () => {
  it('names every outstanding group on an empty record', () => {
    const result = eligibility(EMPTY);
    expect(result.eligible).toBe(false);
    const byId = new Map(result.items.map((item) => [item.id, item] as const));
    expect(byId.get('assessments')?.outstanding).toEqual(
      writtenModules(COURSE_MODULES).map((module) => module.id),
    );
    expect(byId.get('capstones')?.outstanding).toEqual(['C01', 'C02', 'C03', 'C04', 'C05', 'C06']);
    expect(byId.get('verification')?.met).toBe(true);
    expect(byId.get('criticalErrors')?.met).toBe(true);
    expect(byId.get('excel')?.met).toBe(true);
    expect(result.items).toHaveLength(5);
  });

  it('agrees with the completion predicate on valid records', () => {
    const complete = passAllCapstones(passModules(EMPTY));
    expect(eligibility(complete).eligible).toBe(true);
    expect(courseComplete(complete, COURSE_MODULES)).toBe(true);

    const partial = passModules(EMPTY);
    expect(eligibility(partial).eligible).toBe(false);
    expect(courseComplete(partial, COURSE_MODULES)).toBe(false);
  });

  it('ignores the optional capstones', () => {
    const optional: Capstone[] = CAPSTONES.filter((capstone) => !capstone.required);
    expect(optional).toHaveLength(6);
    expect(eligibility(EMPTY).items.find((item) => item.id === 'capstones')?.outstanding).not.toEqual(
      optional.map((capstone) => capstone.id),
    );
  });

  it('lists a module that still carries a critical error', () => {
    const record: ProgressRecord = {
      ...passAllCapstones(passModules(EMPTY)),
      modules: {
        ...passModules(EMPTY).modules,
        M01: {
          lessonsCompleted: [],
          passedAt: NOW,
          attempts: [
            {
              assessmentId: 'M01',
              at: NOW,
              variant: 1,
              hintsUsed: 0,
              scores: [0, 1, 2, 3, 4].map((index) => ({
                part: `p${index}`,
                points: 20,
                evidence: 'Shown.',
              })),
              criticalErrors: ['Wrong unit.'],
              score: 100,
              maxScore: 100,
              status: 'CRITICAL_ERROR',
              passed: false,
              reasons: ['A critical error blocks the pass.'],
            },
          ],
        },
      },
    };
    const result = eligibility(record);
    expect(result.eligible).toBe(false);
    expect(result.items.find((item) => item.id === 'criticalErrors')?.outstanding).toEqual(['M01']);
  });

  it('marks an existing capstone pass without evidence as outstanding verification', () => {
    const record: ProgressRecord = {
      ...EMPTY,
      capstones: { C01: { passedAt: NOW, evidence: '   ', attempts: [] } },
    };
    expect(eligibility(record).items.find((item) => item.id === 'verification')?.outstanding).toEqual([
      'C01',
    ]);
  });
});
