import { describe, expect, it } from 'vitest';
import {
  COURSE_MODULES,
  INSTRUCTIONAL_ELEMENTS,
  assessmentScore,
  evaluateExerciseBank,
  factCheckErrors,
  gradeAttempt,
  gradeFactChecks,
  normalizeFactAnswer,
  parseAssessmentRegistry,
  parseConceptRegistry,
  parseExerciseBank,
  rubricScore,
  validateAssessments,
  validateConceptRegistry,
} from '@ct/course-core';
import manifestJson from '../../../../version.json';
import featuresJson from '../../../../docs/typescript-features.json';
import assessmentsJson from './assessments.json';
import bankJson from './exercise-bank.json';
import conceptsJson from './concepts.json';
import {
  ASSESSMENTS,
  BANK_ITEMS,
  CONTENT_PROBLEMS,
  FEATURE_IDS,
  LESSONS,
  collectContent,
  conceptProblems,
  getAssessment,
  getLesson,
} from './index.ts';

const authoredLessonIds = (): string[] =>
  COURSE_MODULES.flatMap((module) =>
    module.lessons.filter((lesson) => lesson.authored).map((lesson) => lesson.id),
  );

const plannedContract = (): Record<string, unknown> =>
  Object.fromEntries(INSTRUCTIONAL_ELEMENTS.map((key) => [key, { status: 'planned' }]));

const validLesson = (): Record<string, unknown> => ({
  schemaVersion: 5,
  concepts: ['C-SHELL-PATHS'],
  instructionalContract: plannedContract(),
  id: 'M01.L1',
  moduleId: 'M01',
  title: { en: 'Title', es: 'Título' },
  prerequisites: { modules: [], lessons: [] },
  version: {
    minimum: manifestJson.targetVersion,
    features: [],
    compilerOptions: [],
    runtime: { node: '>=22.11.0', browser: 'ES2022' },
    compatibility: 'compatible',
    deprecations: [],
  },
  provenance: {
    status: 'pending',
    classification: ['EX-002'],
    origin: 'documented-rule-adaptation',
    domain: null,
    sourceRefs: [],
    adaptationDescription: 'Written from general shell usage; the sources arrive in phase 3.',
    reviewStatus: 'draft',
  },
  objectives: [{ en: 'Learn.', es: 'Aprender.' }],
  sections: [
    { heading: { en: 'Heading', es: 'Encabezado' }, paragraphs: [{ en: 'Body.', es: 'Cuerpo.' }] },
  ],
  example: {
    intro: { en: 'Intro.', es: 'Introducción.' },
    steps: [
      { text: 'pwd', language: 'bash', kind: 'command', comment: { en: 'Prints.', es: 'Muestra.' } },
    ],
    notes: [],
  },
  practice: [
    { id: 'M01.L1.P1', question: { en: 'Why?', es: '¿Por qué?' }, answer: { en: 'Because.', es: 'Porque.' } },
  ],
});

describe('lesson content files', () => {
  it('has no content problem', () => {
    expect(CONTENT_PROBLEMS).toEqual([]);
  });

  it('loads exactly the lessons that the curriculum marks as authored', () => {
    expect([...LESSONS.keys()].sort()).toEqual(authoredLessonIds().sort());
  });

  it('keeps the feature inventory on the release target version', () => {
    expect((featuresJson as { typescript: string }).typescript).toBe(manifestJson.targetVersion);
    expect(FEATURE_IDS.length).toBeGreaterThan(0);
  });

  it('serves module 01 lesson 1.1 and nothing for an unknown id', () => {
    expect(getLesson('M01.L1')?.title.es).not.toBe('');
    expect(getLesson('M99.L1')).toBeUndefined();
  });

  it('maps a broken file to its file and field', () => {
    const broken = { ...validLesson(), title: { en: 'Title', es: '   ' } };
    const { lessons, problems } = collectContent(
      { './lessons/m01.l1.json': broken },
      COURSE_MODULES,
    );
    const schemaProblems = problems.filter((problem) => problem.code === 'SCHEMA');

    expect(lessons).toEqual([]);
    expect(schemaProblems).toHaveLength(1);
    expect(schemaProblems[0]).toMatchObject({
      file: 'apps/web/src/content/lessons/m01.l1.json',
      field: 'title.es',
    });
  });

  it('maps a version mismatch to the lesson file', () => {
    const lesson = validLesson();
    (lesson.version as Record<string, unknown>).minimum = '8.0.0';
    const { problems } = collectContent({ './lessons/m01.l1.json': lesson }, COURSE_MODULES);
    expect(problems).toContainEqual(
      expect.objectContaining({ code: 'VERSION_MISMATCH', file: 'apps/web/src/content/lessons/m01.l1.json' }),
    );
  });

  it('rejects a lesson that requires itself', () => {
    const lesson = validLesson();
    (lesson.prerequisites as Record<string, unknown>).lessons = ['M01.L1'];
    const { problems } = collectContent({ './lessons/m01.l1.json': lesson }, COURSE_MODULES);
    expect(problems.some((problem) => problem.code === 'SCHEMA')).toBe(true);
  });
});

describe('concept registry', () => {
  const lessonOrder = COURSE_MODULES.flatMap((module) => module.lessons.map((lesson) => lesson.id));
  const moduleOrder = COURSE_MODULES.map((module) => module.id);
  const itemsByLesson = Object.fromEntries(
    [...LESSONS].map(([id, lesson]) => [
      id,
      [
        ...lesson.practice.map((item) => item.id),
        ...(lesson.exercise ? [lesson.exercise.id] : []),
      ],
    ]),
  );

  it('turns a registry that does not parse into a content problem', () => {
    const broken = parseConceptRegistry({ version: 2, concepts: [{ id: 'C-LOWER' }] });
    expect(conceptProblems(broken)).toContainEqual(
      expect.objectContaining({ file: 'apps/web/src/content/concepts.json', code: 'SCHEMA' }),
    );
    expect(conceptProblems(parseConceptRegistry(conceptsJson))).toEqual([]);
  });

  it('parses against the registry schema', () => {
    const parsed = parseConceptRegistry(conceptsJson);
    expect(parsed.ok ? [] : parsed.errors).toEqual([]);
  });

  it('passes the prerequisite check against the authored lessons', () => {
    const parsed = parseConceptRegistry(conceptsJson);
    if (!parsed.ok) throw new Error('the registry must parse before the graph check runs');
    expect(
      validateConceptRegistry(parsed.concepts, { lessonOrder, itemsByLesson, moduleOrder }),
    ).toEqual([]);
  });

  it('covers every module with at least one concept', () => {
    const parsed = parseConceptRegistry(conceptsJson);
    if (!parsed.ok) throw new Error('the registry must parse before the coverage check runs');
    const covered = new Set(
      parsed.concepts.map((concept) => concept.introducedIn?.slice(0, 3) ?? concept.plannedModule),
    );
    expect(COURSE_MODULES.map((module) => module.id).filter((id) => !covered.has(id))).toEqual([]);
  });
});

describe('exercise bank file', () => {
  it('parses twelve verified M13 and M14 items, not the targets', () => {
    const parsed = parseExerciseBank(bankJson);
    expect(parsed.ok ? [] : parsed.errors).toEqual([]);
    if (!parsed.ok) throw new Error('the bank must parse');
    const report = evaluateExerciseBank(parsed.items);
    expect(report.counts.total).toBe(12);
    expect(report.counts.other).toBe(12);
    expect(report.counts.draft).toBe(0);
    expect(report.met.total).toBe(false);
    expect(parsed.items.every((item) => item.provenance.reviewStatus === 'verified')).toBe(true);
    expect(parsed.items.every((item) => item.rubric.en !== '' && item.solution.es !== '')).toBe(true);
    expect([...new Set(parsed.items.map((item) => item.lessonId.slice(0, 3)))].sort()).toEqual([
      'M13',
      'M14',
    ]);
  });
});

describe('M14 assessment pilot', () => {
  const assessment = getAssessment('M14');
  const exactAnswers: Readonly<Record<string, string>> = {
    'first-count': '15625',
    'second-count': '15,625',
    'eval-result': '100',
    'compiler-code': 'TS2345',
    'curried-count': '64',
    'product-count': '64',
    'never-values': '0',
    'unit-value': 'undefined',
    'at-three': 'basic',
    'at-minus-five': 'plus',
  };

  it('has five parts, twenty criteria and all six bank items', () => {
    expect(ASSESSMENTS.size).toBe(2);
    expect(assessment?.status).toBe('reviewed');
    expect(assessment?.parts).toHaveLength(5);
    expect(assessment?.parts.flatMap((part) => part.rubric)).toHaveLength(20);
    expect(assessment?.parts.flatMap((part) => part.checks)).toHaveLength(10);
    expect(assessment?.parts.every((part) => part.checks.length === 2)).toBe(true);
    expect(new Set(assessment?.parts.flatMap((part) => part.bankItemIds)).size).toBe(6);
    expect(assessment?.blueprint.count).toBe(6);
    expect(BANK_ITEMS.size).toBe(12);
  });

  it('validates against the curriculum, concepts and bank', () => {
    const parsed = parseAssessmentRegistry(assessmentsJson);
    if (!parsed.ok) throw new Error(parsed.errors.map((error) => error.message).join(' '));
    const concepts = parseConceptRegistry(conceptsJson);
    if (!concepts.ok) throw new Error('the concept registry must parse');
    expect(
      validateAssessments(parsed.assessments, {
        modules: COURSE_MODULES,
        lessonIds: COURSE_MODULES.flatMap((module) => module.lessons.map((lesson) => lesson.id)),
        conceptIds: concepts.concepts.map((concept) => concept.id),
        bankItems: [...BANK_ITEMS.values()],
      }),
    ).toEqual([]);
  });

  it('rejects a blueprint count that disagrees with the bank items used', () => {
    if (assessment === undefined) throw new Error('the M14 assessment must exist');
    const concepts = parseConceptRegistry(conceptsJson);
    if (!concepts.ok) throw new Error('the concept registry must parse');
    const context = {
      modules: COURSE_MODULES,
      lessonIds: COURSE_MODULES.flatMap((module) => module.lessons.map((lesson) => lesson.id)),
      conceptIds: concepts.concepts.map((concept) => concept.id),
      bankItems: [...BANK_ITEMS.values()],
    };
    const broken = { ...assessment, blueprint: { ...assessment.blueprint, count: 7 } };
    expect(validateAssessments([broken], context).some((problem) => problem.includes('asks for 7 items'))).toBe(
      true,
    );
  });

  it('rejects a rubric whose points do not total 20', () => {
    if (assessment === undefined) throw new Error('the M14 assessment must exist');
    const concepts = parseConceptRegistry(conceptsJson);
    if (!concepts.ok) throw new Error('the concept registry must parse');
    const context = {
      modules: COURSE_MODULES,
      lessonIds: COURSE_MODULES.flatMap((module) => module.lessons.map((lesson) => lesson.id)),
      conceptIds: concepts.concepts.map((concept) => concept.id),
      bankItems: [...BANK_ITEMS.values()],
    };
    const broken = {
      ...assessment,
      parts: assessment.parts.map((part, index) =>
        index === 0
          ? {
              ...part,
              rubric: part.rubric.map((criterion, at) =>
                at === 0 ? { ...criterion, points: 4 } : criterion,
              ),
            }
          : part,
      ),
    };
    expect(validateAssessments([broken], context).some((problem) => problem.includes('rubric totals 19'))).toBe(
      true,
    );
  });

  it('rejects a duplicate exact-answer check id', () => {
    if (assessment === undefined) throw new Error('the M14 assessment must exist');
    const concepts = parseConceptRegistry(conceptsJson);
    if (!concepts.ok) throw new Error('the concept registry must parse');
    const context = {
      modules: COURSE_MODULES,
      lessonIds: COURSE_MODULES.flatMap((module) => module.lessons.map((lesson) => lesson.id)),
      conceptIds: concepts.concepts.map((concept) => concept.id),
      bankItems: [...BANK_ITEMS.values()],
    };
    const duplicate = assessment.parts[0]!.checks[0]!.id;
    const broken = {
      ...assessment,
      parts: assessment.parts.map((part, index) =>
        index === 1
          ? {
              ...part,
              checks: part.checks.map((check, at) =>
                at === 0 ? { ...check, id: duplicate } : check,
              ),
            }
          : part,
      ),
    };
    expect(
      validateAssessments([broken], context).some((problem) => problem.includes('is listed twice')),
    ).toBe(true);
  });

  it('scores every checked criterion at 100 and a missed criterion below the pass mark', () => {
    if (assessment === undefined) throw new Error('the M14 assessment must exist');
    const all = Object.fromEntries(
      assessment.parts.map((part) => [part.id, part.rubric.map((criterion) => criterion.id)]),
    );
    expect(assessmentScore(assessment.parts, all)).toBe(100);

    const missed = Object.fromEntries(
      assessment.parts.map((part) => [
        part.id,
        part.rubric.slice(0, 3).map((criterion) => criterion.id),
      ]),
    );
    expect(assessmentScore(assessment.parts, missed)).toBe(75);
  });

  it('does not print a part exact answer in that part rubric before an attempt', () => {
    if (assessment === undefined) throw new Error('the M14 assessment must exist');
    const leaks = assessment.parts.flatMap((part) => {
      const answers = part.checks.flatMap((check) => check.answers.map(normalizeFactAnswer));
      const texts = part.rubric
        .flatMap((criterion) => [criterion.text.en, criterion.text.es])
        .map(normalizeFactAnswer);
      return answers
        .filter((answer) => texts.some((text) => text.includes(answer)))
        .map((answer) => `${part.id}: ${answer}`);
    });
    expect(leaks).toEqual([]);
  });

  it('pins ten exact answers to the deterministic facts', () => {
    if (assessment === undefined) throw new Error('the M14 assessment must exist');
    expect(factCheckErrors(assessment.parts, exactAnswers)).toEqual([]);
    expect(gradeFactChecks(assessment.parts, exactAnswers).every((result) => result.correct)).toBe(
      true,
    );
    expect(
      factCheckErrors(assessment.parts, { ...exactAnswers, 'at-minus-five': 'basic' }),
    ).toEqual(['Part product-exponential, check at-minus-five: wrong answer.']);
  });

  it('cannot pass a 100-point checklist with a wrong exact answer', () => {
    if (assessment === undefined) throw new Error('the M14 assessment must exist');
    const checked = Object.fromEntries(
      assessment.parts.map((part) => [part.id, part.rubric.map((criterion) => criterion.id)]),
    );
    const scores = assessment.parts.map((part) => ({
      part: part.id,
      points: rubricScore(part, checked[part.id] ?? []),
      evidence: 'Work shown.',
    }));
    const result = gradeAttempt({
      assessmentId: 'M14',
      at: '2026-12-15T00:00:00.000Z',
      variant: 1,
      hintsUsed: 0,
      scores,
      criticalErrors: factCheckErrors(assessment.parts, { ...exactAnswers, 'first-count': '0' }),
    });
    expect(result.ok && result.attempt.score).toBe(100);
    expect(result.ok && result.attempt.status).toBe('CRITICAL_ERROR');
    expect(result.ok && result.attempt.passed).toBe(false);
  });
});

describe('M13 reviewed assessment', () => {
  const assessment = getAssessment('M13');
  const exactAnswers: Readonly<Record<string, string>> = {
    'exponential-count': '4',
    'eval-value': '1',
    'assignment-code': 'TS2322',
    'rule-count': '8',
    'curry-product-count': '81',
    'curry-exponential-count': '81',
    'salary-code': 'TS2345',
    'roundtrip-plus': '160',
    'basic-contribution': '100',
    'plus-contribution': '200',
  };

  it('has five parts, twenty criteria and all six M13 bank items', () => {
    expect(assessment?.status).toBe('reviewed');
    expect(assessment?.parts).toHaveLength(5);
    expect(assessment?.parts.flatMap((part) => part.rubric)).toHaveLength(20);
    expect(assessment?.parts.flatMap((part) => part.checks)).toHaveLength(10);
    expect(assessment?.parts.every((part) => part.checks.length === 2)).toBe(true);
    expect(
      [...new Set(assessment?.parts.flatMap((part) => part.bankItemIds))].sort(),
    ).toEqual([
      'B-MA02-0007',
      'B-MA02-0008',
      'B-MA02-0009',
      'B-MA02-0010',
      'B-MA02-0011',
      'B-MA02-0012',
    ]);
    expect(assessment?.blueprint.count).toBe(6);
    expect(assessment?.blueprint.objectives).toEqual(['C-EXPONENTIALS', 'C-CURRYING']);
  });

  it('scores every checked criterion at 100 and a missed criterion below the pass mark', () => {
    if (assessment === undefined) throw new Error('the M13 assessment must exist');
    const all = Object.fromEntries(
      assessment.parts.map((part) => [part.id, part.rubric.map((criterion) => criterion.id)]),
    );
    expect(assessmentScore(assessment.parts, all)).toBe(100);

    const missed = Object.fromEntries(
      assessment.parts.map((part) => [
        part.id,
        part.rubric.slice(0, 3).map((criterion) => criterion.id),
      ]),
    );
    expect(assessmentScore(assessment.parts, missed)).toBe(75);
  });

  it('does not print a part exact answer in that part rubric before an attempt', () => {
    if (assessment === undefined) throw new Error('the M13 assessment must exist');
    const leaks = assessment.parts.flatMap((part) => {
      const answers = part.checks.flatMap((check) => check.answers.map(normalizeFactAnswer));
      const texts = part.rubric
        .flatMap((criterion) => [criterion.text.en, criterion.text.es])
        .map(normalizeFactAnswer);
      return answers
        .filter((answer) => texts.some((text) => text.includes(answer)))
        .map((answer) => `${part.id}: ${answer}`);
    });
    expect(leaks).toEqual([]);
  });

  it('pins ten exact answers to the deterministic facts', () => {
    if (assessment === undefined) throw new Error('the M13 assessment must exist');
    expect(factCheckErrors(assessment.parts, exactAnswers)).toEqual([]);
    expect(gradeFactChecks(assessment.parts, exactAnswers).every((result) => result.correct)).toBe(
      true,
    );
    for (const [count, rule] of [
      ['four', 'eight'],
      ['cuatro', 'ocho'],
    ] as const) {
      expect(
        factCheckErrors(assessment.parts, {
          ...exactAnswers,
          'exponential-count': count,
          'rule-count': rule,
        }),
      ).toEqual([]);
    }
    expect(
      factCheckErrors(assessment.parts, { ...exactAnswers, 'roundtrip-plus': '200' }),
    ).toEqual(['Part curried-payment-rule, check roundtrip-plus: wrong answer.']);
  });

  it('cannot pass a 100-point checklist with a wrong exact answer', () => {
    if (assessment === undefined) throw new Error('the M13 assessment must exist');
    const checked = Object.fromEntries(
      assessment.parts.map((part) => [part.id, part.rubric.map((criterion) => criterion.id)]),
    );
    const scores = assessment.parts.map((part) => ({
      part: part.id,
      points: rubricScore(part, checked[part.id] ?? []),
      evidence: 'Work shown.',
    }));
    const result = gradeAttempt({
      assessmentId: 'M13',
      at: '2026-12-15T00:00:00.000Z',
      variant: 1,
      hintsUsed: 0,
      scores,
      criticalErrors: factCheckErrors(assessment.parts, { ...exactAnswers, 'exponential-count': '0' }),
    });
    expect(result.ok && result.attempt.score).toBe(100);
    expect(result.ok && result.attempt.status).toBe('CRITICAL_ERROR');
    expect(result.ok && result.attempt.passed).toBe(false);
  });
});
