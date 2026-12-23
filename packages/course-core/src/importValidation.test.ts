import { describe, expect, it } from 'vitest';
import {
  gradeReviewedAssessment,
  type AssessmentDefinition,
  type CapstoneAssessmentDefinition,
} from './assessment.ts';
import { makeCycleId } from './courseRun.ts';
import {
  CAPSTONES,
  CAPSTONE_EVIDENCE_MAX,
  type CourseModule,
  type LocalizedText,
} from './curriculum.ts';
import { gradeAttempt, type Attempt } from './grading.ts';
import { createEmptyRecord, type ProgressRecord } from './progress.ts';
import {
  progressImportProblems,
  referenceAnswersUnlocked,
  validateImportedProgress,
} from './importValidation.ts';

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
  capstoneAssessments: [],
  courseRevision: REVISION,
  bankItemIds: ['B-MA02-0001', 'B-MA02-0002'],
} as const;

const empty = (): ProgressRecord => createEmptyRecord(REVISION, NOW, 'en', 'light');
const problems = (record: ProgressRecord): string[] =>
  progressImportProblems(record, CONTEXT);

const CAPSTONE_ASSESSMENT: CapstoneAssessmentDefinition = {
  version: 1,
  capstoneId: 'C01',
  status: 'reviewed',
  parts: [1, 2, 3, 4, 5].map((index) => ({
    id: `cap-part-${index}`,
    title: TEXT,
    prompt: TEXT,
    rubric: [1, 2, 3, 4].map((criterionIndex) => ({
      id: `criterion-${criterionIndex}`,
      points: 5,
      text: TEXT,
    })),
    checks: [
      { id: `cap-part-${index}-a`, prompt: TEXT, answers: ['1'] },
      { id: `cap-part-${index}-b`, prompt: TEXT, answers: ['2'] },
    ],
  })),
};

const reviewedC01 = (prerequisites: readonly string[]) => ({
  ...CAPSTONES.find((capstone) => capstone.id === 'C01')!,
  prerequisites,
});
const reviewedCapstoneContext = (
  prerequisites: readonly string[],
  assessments: readonly CapstoneAssessmentDefinition[] = [CAPSTONE_ASSESSMENT],
) => ({
  ...CONTEXT,
  capstones: CAPSTONES.map((capstone) =>
    capstone.id === 'C01' ? reviewedC01(prerequisites) : capstone,
  ),
  capstoneAssessments: assessments,
});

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

function capstoneAttempt(
  options: {
    readonly correct?: boolean;
    readonly variant?: 1 | 2 | 3;
    readonly at?: string;
    readonly assessmentId?: string;
    readonly assessment?: CapstoneAssessmentDefinition;
  } = {},
): Attempt {
  const current = options.assessment ?? CAPSTONE_ASSESSMENT;
  const responses = Object.fromEntries(
    current.parts.flatMap((part, partIndex) =>
      part.checks.map((check, checkIndex) => [
        check.id,
        options.correct === false && partIndex === 0 && checkIndex === 0
          ? 'wrong'
          : (check.answers[0] ?? ''),
      ]),
    ),
  );
  const grade = gradeReviewedAssessment(current.parts, responses);
  const outcome = gradeAttempt({
    assessmentId: options.assessmentId ?? current.capstoneId,
    at: options.at ?? NOW,
    variant: options.variant ?? 1,
    hintsUsed: 0,
    scores: current.parts.map((part, index) => ({
      part: part.id,
      points: grade.scores[index]?.points ?? 0,
      evidence: `Capstone evidence for ${part.id}.`,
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

  it('accepts completed lessons before the prerequisite passes, because it is advice', () => {
    expect(
      problems({
        ...empty(),
        modules: {
          M02: { lessonsCompleted: ['M02.L1'], passedAt: null, attempts: [] },
        },
      }),
    ).toEqual([]);
  });

  it('rejects a waiver or earlier practice for an unknown module', () => {
    expect(problems({ ...empty(), waivedPrerequisites: ['M99'] })).toEqual(['Unknown module M99.']);
    expect(problems({ ...empty(), earlierPractice: { M98: [] } })).toEqual(['Unknown module M98.']);
  });

  it('rejects a pass when its assessment is draft or blocked', () => {
    for (const status of ['draft', 'blocked'] as const) {
      const draftContext = {
        ...CONTEXT,
        assessments: [{ ...M01, status }],
      };
      const result = validateImportedProgress(passM01(), draftContext);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toContain('no reviewed assessment');
    }
  });

  it('keeps reference answers locked for invalid, locked or unfinished records', () => {
    const wrongOne = reviewedAttempt(M01, 'M01', { variant: 1, wrong: true });
    const oneAttempt: ProgressRecord = {
      ...empty(),
      modules: {
        M01: { lessonsCompleted: ['M01.L1'], passedAt: null, attempts: [wrongOne] },
      },
    };
    expect(problems(oneAttempt)).toEqual([]);
    expect(referenceAnswersUnlocked(oneAttempt, MODULES[0]!, M01, CONTEXT)).toBe(false);

    const exhausted: ProgressRecord = {
      ...empty(),
      modules: {
        M01: {
          lessonsCompleted: ['M01.L1'],
          passedAt: null,
          attempts: [
            reviewedAttempt(M01, 'M01', { variant: 1, wrong: true }),
            reviewedAttempt(M01, 'M01', { variant: 2, wrong: true }),
            reviewedAttempt(M01, 'M01', { variant: 3, wrong: true }),
          ],
        },
      },
    };
    expect(problems(exhausted)).toEqual([]);
    expect(referenceAnswersUnlocked(exhausted, MODULES[0]!, M01, CONTEXT)).toBe(true);
    expect(
      referenceAnswersUnlocked(
        { ...exhausted, language: 'fr' } as unknown as ProgressRecord,
        MODULES[0]!,
        M01,
        CONTEXT,
      ),
    ).toBe(false);
    expect(
      referenceAnswersUnlocked(
        { ...exhausted, injected: true } as unknown as ProgressRecord,
        MODULES[0]!,
        M01,
        CONTEXT,
      ),
    ).toBe(false);
    expect(referenceAnswersUnlocked(exhausted, MODULES[0]!, undefined, CONTEXT)).toBe(false);
    expect(
      referenceAnswersUnlocked(exhausted, MODULES[0]!, { ...M01, status: 'draft' }, CONTEXT),
    ).toBe(false);

    const passed = passM01();
    expect(referenceAnswersUnlocked(passed, MODULES[0]!, M01, CONTEXT)).toBe(true);
    expect(referenceAnswersUnlocked(passM01(), MODULES[1]!, M02, CONTEXT)).toBe(false);
    const forged: ProgressRecord = {
      ...empty(),
      modules: {
        M01: {
          lessonsCompleted: ['M01.L1'],
          passedAt: null,
          attempts: [{ ...wrongOne, passed: true, status: 'PASSED' }],
        },
      },
    };
    expect(referenceAnswersUnlocked(forged, MODULES[0]!, M01, CONTEXT)).toBe(false);
  });

  it('rejects an imported record with an invalid shape before semantics', () => {
    const badLanguage = { ...empty(), language: 'fr' } as unknown as ProgressRecord;
    const badShape = validateImportedProgress(badLanguage, CONTEXT);
    expect(badShape.ok).toBe(false);
    if (!badShape.ok) expect(badShape.error).toContain('Progress file rejected at language');

    const extra = { ...empty(), injected: true } as unknown as ProgressRecord;
    const extraResult = validateImportedProgress(extra, CONTEXT);
    expect(extraResult.ok).toBe(false);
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
    const practice = {
      ...attempt,
      id: 'ATT-M01-001-P01',
      purpose: 'practice' as const,
      assignment: { ...attempt.assignment, blueprintId: `${M01.blueprint.id}-practice` },
    };
    expect(problems({ ...base, runAttempts: [...base.runAttempts, practice] })).toEqual([]);
    expect(
      problems({
        ...base,
        runAttempts: [
          { ...practice, assignment: { ...practice.assignment, blueprintId: M01.blueprint.id } },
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
    const archivedLate = {
      ...base,
      activeRunId: null,
      runs: [{ ...base.runs[0]!, archivedAt: NOW }],
    };
    expect(problems(archivedLate).join(' ')).toContain('started after its run was archived');
    expect(validateImportedProgress(archivedLate, CONTEXT).ok).toBe(false);
    const archivedTooSoon = {
      ...base,
      activeRunId: null,
      runs: [
        {
          ...base.runs[0]!,
          completedAt: '2026-12-15T10:05:00.000Z',
          archivedAt: NOW,
        },
      ],
    };
    expect(problems(archivedTooSoon).join(' ')).toContain('was archived before it completed');
    const archivedAfterCompletion = {
      ...archivedLate,
      runs: [
        {
          ...archivedLate.runs[0]!,
          completedAt: '2026-12-15T10:00:00.000Z',
          archivedAt: NOW,
        },
      ],
    };
    expect(problems(archivedAfterCompletion).join(' ')).not.toContain('archived before');
  });

  it('rejects invalid capstones and run state', () => {
    expect(problems({ ...empty(), activeRunId: 'RUN-0001' }).join(' ')).toContain(
      'Run record: Active run RUN-0001 is not in the run list',
    );
    expect(
      progressImportProblems(
        {
          ...empty(),
          capstones: { X99: { passedAt: NOW, evidence: 'Reviewed.', attempts: [] } },
        },
        CONTEXT,
      ),
    ).toContain('Unknown capstone X99.');

    const noReview = progressImportProblems(
      {
        ...empty(),
        capstones: { C01: { passedAt: NOW, evidence: 'Reviewed.', attempts: [] } },
      },
      CONTEXT,
    );
    expect(noReview).toContain('Capstone C01 has no reviewed capstone assessment.');
    expect(noReview).toContain('Capstone C01 needs these prerequisites passed first: M13, M14.');
    expect(noReview).toContain('Capstone C01 is marked passed without a passing capstone attempt.');

    const invalidDate = progressImportProblems(
      {
        ...empty(),
        capstones: {
          C01: {
            passedAt: 'not a date',
            evidence: 'Reviewed.',
            attempts: [capstoneAttempt({ at: '2026-12-15T09:50:00.000Z' })],
          },
        },
      },
      reviewedCapstoneContext([]),
    );
    expect(invalidDate).toContain('Capstone C01 has an invalid pass date.');

    const missingPrerequisites = progressImportProblems(
      {
        ...empty(),
        capstones: {
          C01: {
            passedAt: NOW,
            evidence: 'Reviewed.',
            attempts: [capstoneAttempt({ at: '2026-12-15T09:50:00.000Z' })],
          },
        },
      },
      reviewedCapstoneContext(CAPSTONES.find((capstone) => capstone.id === 'C01')!.prerequisites),
    );
    expect(missingPrerequisites).toContain(
      'Capstone C01 needs these prerequisites passed first: M13, M14.',
    );
    expect(missingPrerequisites).not.toContain('Capstone C01 has no reviewed capstone assessment.');
  });

  it('accepts a reviewed capstone pass only with a passing capstone attempt', () => {
    const pass: ProgressRecord = {
      ...empty(),
      capstones: {
        C01: {
          passedAt: NOW,
          evidence: 'Reviewed.',
          attempts: [capstoneAttempt({ at: '2026-12-15T09:50:00.000Z' })],
        },
      },
    };
    const context = reviewedCapstoneContext([]);
    expect(progressImportProblems(pass, context)).toEqual([]);
    expect(validateImportedProgress(pass, context)).toEqual({ ok: true, record: pass });

    const noAttempt: ProgressRecord = {
      ...empty(),
      capstones: { C01: { passedAt: NOW, evidence: 'Reviewed.', attempts: [] } },
    };
    expect(progressImportProblems(noAttempt, context).join(' ')).toContain(
      'Capstone C01 is marked passed without a passing capstone attempt.',
    );
    expect(validateImportedProgress(noAttempt, context).ok).toBe(false);

    const failing: ProgressRecord = {
      ...empty(),
      capstones: {
        C01: {
          passedAt: NOW,
          evidence: 'Reviewed.',
          attempts: [capstoneAttempt({ correct: false, at: '2026-12-15T09:50:00.000Z' })],
        },
      },
    };
    expect(progressImportProblems(failing, context).join(' ')).toContain(
      'Capstone C01 is marked passed without a passing capstone attempt.',
    );
    expect(validateImportedProgress(failing, context).ok).toBe(false);

    for (const status of ['draft', 'blocked'] as const) {
      const unreviewed = reviewedCapstoneContext([], [{ ...CAPSTONE_ASSESSMENT, status }]);
      expect(progressImportProblems(pass, unreviewed).join(' ')).toContain(
        'Capstone C01 has no reviewed capstone assessment.',
      );
      expect(validateImportedProgress(pass, unreviewed).ok).toBe(false);
    }
  });

  it('rejects capstone pass dates before the attempt or a prerequisite pass', () => {
    const context = reviewedCapstoneContext([]);
    const beforeAttempt: ProgressRecord = {
      ...empty(),
      createdAt: '2026-12-15T09:00:00.000Z',
      updatedAt: NOW,
      capstones: {
        C01: {
          passedAt: '2026-12-15T09:40:00.000Z',
          evidence: 'Reviewed.',
          attempts: [capstoneAttempt({ at: '2026-12-15T09:50:00.000Z' })],
        },
      },
    };
    expect(progressImportProblems(beforeAttempt, context).join(' ')).toContain(
      'Capstone C01 has a pass date before its passing capstone attempt.',
    );
    expect(validateImportedProgress(beforeAttempt, context).ok).toBe(false);

    const prerequisiteContext = reviewedCapstoneContext(['M01']);
    const beforePrerequisite: ProgressRecord = {
      ...empty(),
      modules: {
        M01: {
          lessonsCompleted: ['M01.L1', 'M01.L2'],
          passedAt: '2026-12-15T10:05:00.000Z',
          attempts: [reviewedAttempt(M01, 'M01', { at: '2026-12-15T10:04:00.000Z' })],
        },
      },
      capstones: {
        C01: {
          passedAt: '2026-12-15T10:01:00.000Z',
          evidence: 'Reviewed.',
          attempts: [capstoneAttempt({ at: '2026-12-15T10:06:00.000Z' })],
        },
      },
    };
    const text = progressImportProblems(beforePrerequisite, prerequisiteContext).join(' ');
    expect(text).toContain('Capstone C01 was passed before prerequisite M01.');
    expect(text).toContain('Capstone C01 has a pass date before its passing capstone attempt.');
    expect(validateImportedProgress(beforePrerequisite, prerequisiteContext).ok).toBe(false);
  });

  it('rejects copied module evidence in a capstone attempt history', () => {
    const context = reviewedCapstoneContext([]);
    const moduleAttempt = reviewedAttempt(M01, 'M01', { at: '2026-12-15T09:50:00.000Z' });
    const copied: ProgressRecord = {
      ...empty(),
      capstones: {
        C01: { passedAt: NOW, evidence: 'Copied.', attempts: [moduleAttempt] },
      },
    };
    expect(progressImportProblems(copied, context).join(' ')).toContain(
      'C01.attempts.0 belongs to M01, not C01.',
    );
    expect(validateImportedProgress(copied, context).ok).toBe(false);

    const relabeled: ProgressRecord = {
      ...empty(),
      capstones: {
        C01: {
          passedAt: NOW,
          evidence: 'Copied.',
          attempts: [{ ...moduleAttempt, assessmentId: 'C01' }],
        },
      },
    };
    expect(progressImportProblems(relabeled, context).join(' ')).toContain(
      'does not score the five parts of the reviewed C01 capstone assessment',
    );
    expect(validateImportedProgress(relabeled, context).ok).toBe(false);
  });

  it('rejects blank, oversized or padded capstone evidence', () => {
    const context = reviewedCapstoneContext([]);
    const entry = (evidence: string): ProgressRecord => ({
      ...empty(),
      capstones: {
        C01: {
          passedAt: NOW,
          evidence,
          attempts: [capstoneAttempt({ at: '2026-12-15T09:50:00.000Z' })],
        },
      },
    });
    expect(progressImportProblems(entry('   '), context)).toContain('Capstone C01 has no evidence.');

    const tooLong = 'x'.repeat(CAPSTONE_EVIDENCE_MAX + 1);
    expect(progressImportProblems(entry(tooLong), context).join(' ')).toContain(
      `Capstone C01 evidence has more than ${CAPSTONE_EVIDENCE_MAX} characters.`,
    );
    expect(validateImportedProgress(entry(tooLong), context).ok).toBe(false);
    const padded = ` ${'x'.repeat(CAPSTONE_EVIDENCE_MAX)} `;
    expect(progressImportProblems(entry(padded), context).join(' ')).toContain(
      `Capstone C01 evidence has more than ${CAPSTONE_EVIDENCE_MAX} characters.`,
    );
    expect(validateImportedProgress(entry(padded), context).ok).toBe(false);
  });
});
