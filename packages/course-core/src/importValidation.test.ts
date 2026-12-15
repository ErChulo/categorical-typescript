import { describe, expect, it } from 'vitest';
import { gradeReviewedAssessment, type AssessmentDefinition } from './assessment.ts';
import { makeCycleId } from './courseRun.ts';
import { CAPSTONES, type CourseModule, type LocalizedText } from './curriculum.ts';
import { gradeAttempt, type Attempt } from './grading.ts';
import { createEmptyRecord, type ProgressRecord } from './progress.ts';
import { progressImportProblems, validateImportedProgress } from './importValidation.ts';

const NOW = '2026-12-15T10:00:00.000Z';
const REVISION = 'rev-test';
const TEXT: LocalizedText = { en: 'Text.', es: 'Texto.' };

const criterion = (index: number) => ({
  id: `criterion-${index}`,
  points: 5,
  text: TEXT,
});

const part = (index: number) => ({
  id: `part-${index}`,
  title: TEXT,
  prompt: TEXT,
  bankItemIds: ['B-MA02-0001'],
  rubric: [criterion(1), criterion(2), criterion(3), criterion(4)],
  checks: [
    { id: `part-${index}-a`, prompt: TEXT, answers: ['1'] },
    { id: `part-${index}-b`, prompt: TEXT, answers: ['2'] },
  ],
});

const assessment = (moduleId: string): AssessmentDefinition => ({
  version: 1,
  moduleId,
  status: 'reviewed',
  blueprint: {
    id: `${moduleId.toLowerCase()}-test`,
    version: 1,
    count: 1,
    objectives: ['C-TEST'],
    difficulties: [2],
    codes: ['MA02'],
  },
  parts: Array.from({ length: 5 }, (_, index) => part(index + 1)),
});

const lesson = (id: string) => ({ id, authored: true, title: TEXT });

const MODULES: readonly CourseModule[] = [
  {
    id: 'M01',
    phase: 'A',
    baseline: ['01'],
    prerequisites: [],
    title: TEXT,
    summary: TEXT,
    domain: 'types',
    lessons: [lesson('M01.L1'), lesson('M01.L2')],
  },
  {
    id: 'M02',
    phase: 'A',
    baseline: ['02'],
    prerequisites: ['M01'],
    title: TEXT,
    summary: TEXT,
    domain: 'types',
    lessons: [lesson('M02.L1')],
  },
  {
    id: 'M03',
    phase: 'A',
    baseline: ['03'],
    prerequisites: [],
    title: TEXT,
    summary: TEXT,
    domain: 'types',
    lessons: [lesson('M03.L1')],
  },
];

const M01 = assessment('M01');
const M02 = assessment('M02');
const CONTEXT = {
  modules: MODULES,
  assessments: [M01, M02],
  capstones: CAPSTONES,
  courseRevision: REVISION,
  bankItemIds: ['B-MA02-0001', 'B-MA02-0002'],
} as const;

const empty = (): ProgressRecord => createEmptyRecord(REVISION, NOW, 'en', 'light');
const problems = (record: ProgressRecord): string[] =>
  progressImportProblems(record, CONTEXT);

const correctResponses = (current: AssessmentDefinition): Record<string, string> =>
  Object.fromEntries(
    current.parts.flatMap((item) =>
      item.checks.map((check) => [check.id, check.answers[0] ?? '']),
    ),
  );

function reviewedAttempt(
  current: AssessmentDefinition,
  moduleId: string,
  options: { variant?: 1 | 2 | 3; at?: string; wrong?: boolean } = {},
): Attempt {
  const responses = correctResponses(current);
  if (options.wrong === true) {
    const firstCheck = current.parts[0]?.checks[0];
    if (firstCheck !== undefined) responses[firstCheck.id] = 'wrong';
  }
  const grade = gradeReviewedAssessment(current.parts, responses);
  const outcome = gradeAttempt({
    assessmentId: moduleId,
    at: options.at ?? NOW,
    variant: options.variant ?? 1,
    hintsUsed: 0,
    scores: current.parts.map((item, index) => ({
      part: item.id,
      points: grade.scores[index]?.points ?? 0,
      evidence: `Evidence for ${item.id}.`,
    })),
    criticalErrors: grade.criticalErrors,
  });
  if (!outcome.ok) throw new Error(outcome.error);
  return outcome.attempt;
}

function practiceAttempt(
  variant: 1 | 2 | 3 = 1,
  points = 20,
): Attempt {
  const outcome = gradeAttempt({
    assessmentId: 'M03',
    at: NOW,
    variant,
    hintsUsed: 0,
    scores: ['a', 'b', 'c', 'd', 'e'].map((partId) => ({
      part: partId,
      points,
      evidence: 'Practice work.',
    })),
    criticalErrors: [],
  });
  if (!outcome.ok) throw new Error(outcome.error);
  return outcome.attempt;
}

const passM01 = (): ProgressRecord => ({
  ...empty(),
  modules: {
    M01: {
      lessonsCompleted: ['M01.L1', 'M01.L2'],
      passedAt: NOW,
      attempts: [reviewedAttempt(M01, 'M01')],
    },
  },
});

const validRunRecord = (): ProgressRecord => ({
  ...empty(),
  activeRunId: 'RUN-0001',
  runs: [
    {
      id: 'RUN-0001',
      seed: 'a'.repeat(32),
      courseRevision: REVISION,
      startedAt: NOW,
      completedAt: null,
      archivedAt: null,
    },
  ],
  chapterCycles: [
    {
      id: makeCycleId('M01', 1),
      chapterId: 'M01',
      cycle: 1,
      startedAt: NOW,
      resetAt: null,
    },
  ],
  runAttempts: [
    {
      id: 'ATT-M01-001-01',
      runId: 'RUN-0001',
      chapterId: 'M01',
      cycleId: makeCycleId('M01', 1),
      assessmentId: 'M01',
      purpose: 'assessment',
      attemptNumber: 1,
      startedAt: '2026-12-15T10:01:00.000Z',
      submittedAt: null,
      assignment: {
        selectorVersion: 1,
        blueprintId: M01.blueprint.id,
        blueprintVersion: M01.blueprint.version,
        bankVersion: 1,
        itemIds: ['B-MA02-0001'],
        chosenAt: '2026-12-15T10:00:30.000Z',
      },
    },
  ],
});

describe('progress import validation', () => {
  it('accepts a fresh record and a lessons-only record', () => {
    expect(problems(empty())).toEqual([]);
    expect(
      problems({
        ...empty(),
        modules: { M01: { lessonsCompleted: ['M01.L1'], passedAt: null, attempts: [] } },
      }),
    ).toEqual([]);
  });

  it('accepts a pending reviewed pass, practice attempts and valid reviewed passes', () => {
    const pending: ProgressRecord = {
      ...empty(),
      modules: {
        M01: {
          lessonsCompleted: ['M01.L1'],
          passedAt: null,
          attempts: [reviewedAttempt(M01, 'M01')],
        },
        M03: {
          lessonsCompleted: ['M03.L1'],
          passedAt: null,
          attempts: [practiceAttempt(1, 20)],
        },
      },
    };
    expect(problems(pending)).toEqual([]);

    const m01 = passM01().modules['M01']!;
    const m02: ProgressRecord = {
      ...empty(),
      modules: {
        M01: m01,
        M02: {
          lessonsCompleted: ['M02.L1'],
          passedAt: NOW,
          attempts: [reviewedAttempt(M02, 'M02')],
        },
      },
    };
    expect(problems(m02)).toEqual([]);
    expect(validateImportedProgress(m02, CONTEXT)).toEqual({ ok: true, record: m02 });
  });

  it('rejects a wrong course revision', () => {
    expect(problems({ ...empty(), courseRevision: 'old-rev' }).join(' ')).toContain(
      'does not match this course',
    );
  });

  it('rejects an unknown module, an unknown lesson and a duplicate lesson', () => {
    expect(
      problems({
        ...empty(),
        modules: {
          M99: { lessonsCompleted: [], passedAt: null, attempts: [] },
        },
      }),
    ).toContain('Unknown module M99.');
    expect(
      problems({
        ...empty(),
        modules: {
          M01: { lessonsCompleted: ['M01.L99'], passedAt: null, attempts: [] },
        },
      }).join(' '),
    ).toContain('not an authored lesson');
    expect(
      problems({
        ...empty(),
        modules: {
          M01: { lessonsCompleted: ['M01.L1', 'M01.L1'], passedAt: null, attempts: [] },
        },
      }).join(' '),
    ).toContain('lists lesson M01.L1 twice');
  });

  it('rejects a pass on a module without a reviewed assessment', () => {
    const record: ProgressRecord = {
      ...empty(),
      modules: {
        M03: {
          lessonsCompleted: ['M03.L1'],
          passedAt: NOW,
          attempts: [practiceAttempt()],
        },
      },
    };
    const result = validateImportedProgress(record, CONTEXT);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/^Progress file rejected: /);
      expect(result.error).toContain('no reviewed assessment');
    }
  });

  it('rejects a pass without evidence, lessons or prerequisites', () => {
    const m01 = passM01().modules['M01']!;
    expect(
      problems({
        ...empty(),
        modules: {
          M01: { ...m01, attempts: [] },
        },
      }).join(' '),
    ).toContain('without a passing attempt');

    expect(
      problems({
        ...empty(),
        modules: {
          M01: { ...m01, lessonsCompleted: ['M01.L1'] },
        },
      }).join(' '),
    ).toContain('missing lessons: M01.L2');

    const missingPrerequisite: ProgressRecord = {
      ...empty(),
      modules: {
        M02: {
          lessonsCompleted: ['M02.L1'],
          passedAt: NOW,
          attempts: [reviewedAttempt(M02, 'M02')],
        },
      },
    };
    const prerequisiteProblems = problems(missingPrerequisite).join(' ');
    expect(prerequisiteProblems).toContain('needs prerequisites passed: M01');
    expect(prerequisiteProblems).toContain('attempts while a prerequisite is not passed');

    expect(
      problems({
        ...empty(),
        modules: {
          M01: { ...m01, passedAt: '2026-12-14T10:00:00.000Z' },
        },
      }).join(' '),
    ).toContain('pass date before its passing attempt');

    expect(
      problems({
        ...empty(),
        modules: {
          M01: { ...m01, passedAt: null },
        },
      }).join(' '),
    ).toContain('complete lessons but no pass record');
  });

  it('rejects inconsistent attempt scores, statuses, variants and order', () => {
    const valid = practiceAttempt(1, 20);
    expect(problems({ ...empty(), modules: { M03: { lessonsCompleted: [], passedAt: null, attempts: [{ ...valid, score: 95 }] } } }).join(' ')).toContain(
      'parts total 100',
    );
    expect(
      problems({
        ...empty(),
        modules: {
          M03: {
            lessonsCompleted: [],
            passedAt: null,
            attempts: [{ ...valid, status: 'BELOW_THRESHOLD', passed: false }],
          },
        },
      }).join(' '),
    ).toContain('give PASSED');

    const duplicated: ProgressRecord = {
      ...empty(),
      modules: {
        M03: {
          lessonsCompleted: [],
          passedAt: null,
          attempts: [practiceAttempt(1, 10), practiceAttempt(1, 10)],
        },
      },
    };
    expect(problems(duplicated).join(' ')).toContain('uses variant 1 more than once');

    const afterPass: ProgressRecord = {
      ...empty(),
      modules: {
        M01: {
          lessonsCompleted: ['M01.L1', 'M01.L2'],
          passedAt: NOW,
          attempts: [
            reviewedAttempt(M01, 'M01'),
            reviewedAttempt(M01, 'M01', { variant: 2, wrong: true }),
          ],
        },
      },
    };
    expect(problems(afterPass).join(' ')).toContain('attempt after a passing attempt');

    const secondFirst = practiceAttempt(2, 20);
    expect(
      problems({
        ...empty(),
        modules: { M03: { lessonsCompleted: [], passedAt: null, attempts: [secondFirst] } },
      }).join(' '),
    ).toContain('has variant 2, not 1');

    expect(
      problems({
        ...empty(),
        modules: {
          M03: {
            lessonsCompleted: [],
            passedAt: null,
            attempts: [{ ...valid, reasons: [] }],
          },
        },
      }).join(' '),
    ).toContain('reasons that do not match its graded outcome');
  });

  it('rejects fabricated, mismatched and out-of-order reviewed critical errors', () => {
    const wrong = reviewedAttempt(M01, 'M01', { wrong: true });
    const pending = (attempt: Attempt): ProgressRecord => ({
      ...empty(),
      modules: {
        M01: { lessonsCompleted: ['M01.L1'], passedAt: null, attempts: [attempt] },
      },
    });

    expect(
      problems(pending({ ...wrong, criticalErrors: ['Totally fabricated error'] })).join(' '),
    ).toContain('not a reviewed check message');
    expect(
      problems(
        pending({ ...wrong, criticalErrors: ['Part part-1, check nope: wrong answer.'] }),
      ).join(' '),
    ).toContain('unknown check part-1/nope');

    const crossed = pending({
      ...wrong,
      criticalErrors: ['Part part-2, check part-2-a: wrong answer.'],
    });
    const crossedProblems = problems(crossed).join(' ');
    expect(crossedProblems).toContain(
      'has a zero-point part part-1 but no critical error for it',
    );
    expect(crossedProblems).toContain(
      'scores part part-2 full but lists a critical error for it',
    );

    const responses = {
      ...correctResponses(M01),
      'part-1-a': 'wrong',
      'part-2-a': 'wrong',
    };
    const grade = gradeReviewedAssessment(M01.parts, responses);
    const outcome = gradeAttempt({
      assessmentId: 'M01',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: M01.parts.map((item, index) => ({
        part: item.id,
        points: grade.scores[index]?.points ?? 0,
        evidence: `Evidence for ${item.id}.`,
      })),
      criticalErrors: [...grade.criticalErrors].reverse(),
    });
    if (!outcome.ok) throw new Error(outcome.error);
    expect(problems(pending(outcome.attempt)).join(' ')).toContain(
      'critical errors out of assessment order',
    );
  });

  it('rejects self-marked or malformed reviewed attempts', () => {
    const valid = reviewedAttempt(M01, 'M01');

    const partial: ProgressRecord = {
      ...empty(),
      modules: {
        M01: {
          lessonsCompleted: ['M01.L1'],
          passedAt: null,
          attempts: [
            {
              ...valid,
              scores: valid.scores.map((score, index) =>
                index === 0 ? { ...score, points: 10 } : score,
              ),
              score: 90,
              status: 'PASSED',
              passed: true,
            },
          ],
        },
      },
    };
    expect(problems(partial).join(' ')).toContain('value other than 0 or 20');

    const wrongParts: ProgressRecord = {
      ...empty(),
      modules: {
        M01: {
          lessonsCompleted: ['M01.L1'],
          passedAt: null,
          attempts: [
            {
              ...valid,
              scores: valid.scores.map((score, index) =>
                index === 0 ? { ...score, part: 'other-part' } : score,
              ),
            },
          ],
        },
      },
    };
    expect(problems(wrongParts).join(' ')).toContain('does not score the five parts');

    const fullWithError: ProgressRecord = {
      ...empty(),
      modules: {
        M01: {
          lessonsCompleted: ['M01.L1'],
          passedAt: null,
          attempts: [
            {
              ...valid,
              criticalErrors: ['Part part-1, check part-1-a: wrong answer.'],
              status: 'CRITICAL_ERROR',
              passed: false,
            },
          ],
        },
      },
    };
    expect(problems(fullWithError).join(' ')).toContain(
      'scores every part full but lists a critical error',
    );

    const wrong = reviewedAttempt(M01, 'M01', { wrong: true });
    const zeroWithoutError: ProgressRecord = {
      ...empty(),
      modules: {
        M01: {
          lessonsCompleted: ['M01.L1'],
          passedAt: null,
          attempts: [
            {
              ...wrong,
              criticalErrors: [],
              status: 'BELOW_THRESHOLD',
              passed: false,
            },
          ],
        },
      },
    };
    expect(problems(zeroWithoutError).join(' ')).toContain(
      'zero-point part but lists no critical error',
    );
  });

  it('validates run, cycle and assignment records against the course', () => {
    const base = validRunRecord();
    expect(problems(base)).toEqual([]);
    const cycle = base.chapterCycles[0]!;
    const attempt = base.runAttempts[0]!;

    expect(
      problems({
        ...base,
        chapterCycles: [{ ...cycle, chapterId: 'M99', id: makeCycleId('M99', 1) }],
      }).join(' '),
    ).toContain('names unknown chapter M99');
    expect(
      problems({
        ...base,
        chapterCycles: [{ ...cycle, id: 'CYC-M01-002' }],
      }).join(' '),
    ).toContain('does not match chapter M01 and cycle 1');
    expect(
      problems({
        ...base,
        runAttempts: [
          { ...attempt, assignment: { ...attempt.assignment, itemIds: ['NOT-AN-ITEM'] } },
        ],
      }).join(' '),
    ).toContain('assigns unknown bank item NOT-AN-ITEM');
    expect(
      problems({
        ...base,
        runAttempts: [
          { ...attempt, assignment: { ...attempt.assignment, itemIds: ['B-MA02-0002'] } },
        ],
      }).join(' '),
    ).toContain('not in the M01 assessment bank');
    expect(
      problems({
        ...base,
        runAttempts: [
          { ...attempt, assignment: { ...attempt.assignment, blueprintId: 'wrong' } },
        ],
      }).join(' '),
    ).toContain('assignment blueprint does not match M01');
    expect(
      problems({
        ...base,
        runAttempts: [
          {
            ...attempt,
            assignment: { ...attempt.assignment, chosenAt: '2026-12-15T10:02:00.000Z' },
          },
        ],
      }).join(' '),
    ).toContain('chose its assignment after it started');
    expect(
      problems({
        ...base,
        runAttempts: [
          {
            ...attempt,
            startedAt: '2026-12-15T09:59:00.000Z',
            assignment: { ...attempt.assignment, chosenAt: '2026-12-15T09:58:00.000Z' },
          },
        ],
      }).join(' '),
    ).toContain('started before its cycle');
  });

  it('rejects invalid capstones and run state', () => {
    expect(problems({ ...empty(), activeRunId: 'RUN-0001' }).join(' ')).toContain(
      'Run record: Active run RUN-0001 is not in the run list',
    );
    expect(
      problems({
        ...empty(),
        capstones: { X99: { passedAt: NOW, evidence: 'Reviewed.' } },
      }),
    ).toContain('Unknown capstone X99.');
    expect(
      problems({
        ...empty(),
        capstones: { C01: { passedAt: NOW, evidence: '   ' } },
      }),
    ).toContain('Capstone C01 has no evidence.');
    expect(
      problems({
        ...empty(),
        capstones: { C01: { passedAt: 'not a date', evidence: 'Reviewed.' } },
      }),
    ).toContain('Capstone C01 has an invalid pass date.');
    expect(
      problems({
        ...empty(),
        capstones: { C01: { passedAt: NOW, evidence: 'Reviewed.' } },
      }),
    ).toEqual([]);
  });
});
