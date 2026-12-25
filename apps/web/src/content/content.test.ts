import { describe, expect, it } from 'vitest';
import {
  CAPSTONES,
  COURSE_MODULES,
  authoredLessons,
  COURSE_REVISION,
  INSTRUCTIONAL_ELEMENTS,
  createEmptyRecord,
  evaluateExerciseBank,
  factCheckErrors,
  gradeAttempt,
  gradeFactChecks,
  gradeReviewedAssessment,
  normalizeFactAnswer,
  parseAssessmentRegistry,
  parseCapstoneAssessmentRegistry,
  parseConceptRegistry,
  parseExerciseBank,
  progressImportProblems,
  validateAssessments,
  validateCapstoneAssessments,
  validateConceptRegistry,
} from '@ct/course-core';
import manifestJson from '../../../../version.json';
import featuresJson from '../../../../docs/typescript-features.json';
import { pilotLearner } from './testAttempts.ts';
import assessmentsJson from './assessments.json';
import capstoneAssessmentsJson from './capstone-assessments.json';
import bankJson from './exercise-bank.json';
import conceptsJson from './concepts.json';
import {
  ASSESSMENTS,
  BANK_ITEMS,
  CAPSTONE_ASSESSMENTS,
  CONTENT_PROBLEMS,
  FEATURE_IDS,
  LESSONS,
  collectContent,
  conceptProblems,
  getAssessment,
  getCapstoneAssessment,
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

  it('loads exactly the authored lessons and rejects unrelated module prerequisites', () => {
    expect([...LESSONS.keys()].sort()).toEqual(authoredLessonIds().sort());
    for (const lesson of LESSONS.values()) {
      const module = COURSE_MODULES.find((item) => item.id === lesson.moduleId);
      if (module === undefined) throw new Error(`the module for ${lesson.id} must exist`);
      for (const prerequisite of lesson.prerequisites.modules) {
        expect([lesson.moduleId, ...module.prerequisites]).toContain(prerequisite);
      }
    }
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
  it('gives each lesson its own opening, and labels each quoted rule as fictional', () => {
    const lessons = COURSE_MODULES.flatMap((module) => module.lessons)
      .map((entry) => getLesson(entry.id))
      .filter((entry) => entry !== undefined);
    for (const lang of ['en', 'es'] as const) {
      const headings = lessons.map((lesson) => lesson.sections[0]?.heading[lang]);
      const openings = lessons.map((lesson) => lesson.sections[0]?.paragraphs[0]?.[lang]);
      expect(new Set(headings).size).toBe(lessons.length);
      expect(new Set(openings).size).toBe(lessons.length);
      for (const lesson of lessons.filter((item) => Number(item.moduleId.slice(1)) >= 15)) {
        const text = lesson.sections[0]?.paragraphs.map((paragraph) => paragraph[lang]).join(' ');
        expect(text, lesson.id).toContain(lang === 'en' ? 'The rule (fictional)' : 'La regla (ficticia)');
      }
    }
  });

  it('parses only verified items, each from a written module, below the targets', () => {
    const parsed = parseExerciseBank(bankJson);
    expect(parsed.ok ? [] : parsed.errors).toEqual([]);
    if (!parsed.ok) throw new Error('the bank must parse');
    const report = evaluateExerciseBank(parsed.items);
    // M13 and M14 have 12 items. Each other assessment has five parts with one item.
    expect(report.counts.total).toBe(12 + 5 * (ASSESSMENTS.size - 2));
    expect(report.counts.mechanics + report.counts.other).toBe(report.counts.total);
    expect(report.counts.draft).toBe(0);
    expect(report.met.total).toBe(false);
    expect(parsed.items.every((item) => item.provenance.reviewStatus === 'verified')).toBe(true);
    expect(parsed.items.every((item) => item.rubric.en !== '' && item.solution.es !== '')).toBe(true);
    expect([...new Set(parsed.items.map((item) => item.lessonId.slice(0, 3)))].sort()).toEqual(
      [...ASSESSMENTS.keys()].sort(),
    );
  });

  it('gives each mechanics item the class of its sources', () => {
    const parsed = parseExerciseBank(bankJson);
    if (!parsed.ok) throw new Error('the bank must parse');
    // These two Node.js pages describe run-time behaviour, not a tool.
    const runtime = ['SRC-NODE-EVENT-LOOP', 'SRC-NODE-PERF-HOOKS'];
    for (const item of parsed.items.filter((entry) => entry.group === 'mechanics')) {
      const { classification, origin, sourceRefs } = item.provenance;
      const typescript = sourceRefs.some((ref) => ref.startsWith('SRC-TS-'));
      const tool = sourceRefs.some(
        (ref) => /^SRC-(BASH|COREUTILS|GIT|NODE|NPM)-/.test(ref) && !runtime.includes(ref),
      );
      expect(classification.includes('EX-001'), item.id).toBe(typescript);
      expect(classification.includes('EX-002'), item.id).toBe(tool);
      expect(origin === 'documented-rule-adaptation', item.id).toBe(typescript || tool);
    }
  });
});

interface ReviewedAssessmentCase {
  moduleId: 'M13' | 'M14';
  objectives: readonly string[];
  bankItemIds: readonly string[];
  exactAnswers: Readonly<Record<string, string>>;
  acceptedVariants: readonly Readonly<Record<string, string>>[];
  wrongAnswer: { readonly key: string; readonly value: string; readonly error: string };
  blockedExactAnswer: Readonly<Record<string, string>>;
}

const createAssessmentContext = () => {
  const concepts = parseConceptRegistry(conceptsJson);
  if (!concepts.ok) throw new Error('the concept registry must parse');
  return {
    modules: COURSE_MODULES,
    lessonIds: COURSE_MODULES.flatMap((module) => module.lessons.map((lesson) => lesson.id)),
    conceptIds: concepts.concepts.map((concept) => concept.id),
    bankItems: [...BANK_ITEMS.values()],
  };
};

const REVIEWED_ASSESSMENT_CASES: readonly ReviewedAssessmentCase[] = [
  {
    moduleId: 'M14',
    objectives: ['C-UNIVERSAL-PROPERTIES', 'C-ISOMORPHISMS'],
    bankItemIds: [
      'B-MA02-0001',
      'B-MA02-0002',
      'B-MA02-0003',
      'B-MA02-0004',
      'B-MA02-0005',
      'B-MA02-0006',
    ],
    exactAnswers: {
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
    },
    acceptedVariants: [],
    wrongAnswer: {
      key: 'at-minus-five',
      value: 'basic',
      error: 'Part product-exponential, check at-minus-five: wrong answer.',
    },
    blockedExactAnswer: { 'first-count': '0' },
  },
  {
    moduleId: 'M13',
    objectives: ['C-EXPONENTIALS', 'C-CURRYING'],
    bankItemIds: [
      'B-MA02-0007',
      'B-MA02-0008',
      'B-MA02-0009',
      'B-MA02-0010',
      'B-MA02-0011',
      'B-MA02-0012',
    ],
    exactAnswers: {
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
    },
    acceptedVariants: [
      { 'exponential-count': 'four', 'rule-count': 'eight' },
      { 'exponential-count': 'cuatro', 'rule-count': 'ocho' },
    ],
    wrongAnswer: {
      key: 'roundtrip-plus',
      value: '200',
      error: 'Part curried-payment-rule, check roundtrip-plus: wrong answer.',
    },
    blockedExactAnswer: { 'exponential-count': '0' },
  },
];

describe('pass rule', () => {
  it('has 10 questions in each assessment, as the screens say', () => {
    for (const assessment of [...ASSESSMENTS.values(), ...CAPSTONE_ASSESSMENTS.values()]) {
      expect(assessment.parts.flatMap((part) => part.checks)).toHaveLength(10);
    }
  });
});

describe('reviewed pilot import contract', () => {
  it('accepts a migrated M13 pass and rejects a fresh M13 or M14 pass without its prerequisite', () => {
    const NOW = '2026-12-15T00:00:00.000Z';
    const context = {
      modules: COURSE_MODULES,
      assessments: [...ASSESSMENTS.values()],
      capstones: CAPSTONES,
      capstoneAssessments: [...CAPSTONE_ASSESSMENTS.values()],
      courseRevision: COURSE_REVISION,
      bankItemIds: [...BANK_ITEMS.keys()],
    } as const;
    const attemptFor = (moduleId: 'M13' | 'M14') => {
      const assessment = getAssessment(moduleId);
      const testCase = REVIEWED_ASSESSMENT_CASES.find((item) => item.moduleId === moduleId);
      if (assessment === undefined || testCase === undefined) {
        throw new Error(`the ${moduleId} assessment case must exist`);
      }
      const grade = gradeReviewedAssessment(assessment.parts, testCase.exactAnswers);
      const result = gradeAttempt({
        assessmentId: moduleId,
        at: NOW,
        variant: 1,
        hintsUsed: 0,
        scores: assessment.parts.map((part, index) => ({
          part: part.id,
          points: grade.scores[index]?.points ?? 0,
          evidence: 'Work shown.',
        })),
        criticalErrors: grade.criticalErrors,
      });
      if (!result.ok) throw new Error(result.error);
      return result.attempt;
    };
    const base = createEmptyRecord(COURSE_REVISION, NOW, 'en', 'light');
    const recordFor = (moduleId: 'M13' | 'M14') => ({
      ...base,
      modules: {
        [moduleId]: {
          lessonsCompleted: [`${moduleId}.L1`, `${moduleId}.L2`],
          passedAt: NOW,
          attempts: [attemptFor(moduleId)],
        },
      },
    });
    expect(progressImportProblems(pilotLearner(recordFor('M13')), context)).toEqual([]);
    expect(progressImportProblems(recordFor('M13'), context)).toContain(
      'M13 is marked passed but needs prerequisites passed: M12.',
    );

    const m14Problems = progressImportProblems(recordFor('M14'), context);
    expect(m14Problems).toContain('M14 has attempts while a prerequisite is not passed.');
    expect(m14Problems).toContain('M14 is marked passed but needs prerequisites passed: M13.');
  });
});

describe('reviewed assessment registry', () => {
  it('registers one assessment for each written module, with ten exact answers', () => {
    // The pass rule that learners read is 10 of 10, so each assessment has five parts of two.
    const written = COURSE_MODULES.filter((module) => authoredLessons(module).length > 0);
    expect([...ASSESSMENTS.keys()].sort()).toEqual(written.map((module) => module.id));
    for (const assessment of [...ASSESSMENTS.values(), ...CAPSTONE_ASSESSMENTS.values()]) {
      expect(assessment.parts.map((part) => part.checks.length)).toEqual([2, 2, 2, 2, 2]);
    }
  });

  it('registers all reviewed C01 through C06 and D01 through D06 pilots', () => {
    expect(CAPSTONE_ASSESSMENTS.size).toBe(12);
    const expectedByCapstone: Readonly<Record<string, Readonly<Record<string, string>>>> = {
      C01: {
        'c01-validation-error-count': '3',
        'c01-valid-facts-count': '145442',
        'c01-vesting-299': '80',
        'c01-vesting-full-min': '300',
        'c01-eligibility-sequence': 'normal, early, deferred-vested, not-eligible',
        'c01-eligibility-second-rules': 'early',
        'c01-functions-to-eligibility': '64',
        'c01-curried-function-count': '4096',
        'c01-reachable-decision-pairs': '17',
        'c01-always-full-vesting-tag': 'early',
      },
      C02: {
        'c02-value-a': '2000',
        'c02-value-b': '3000',
        'c02-value-reversed-b': '2000',
        'c02-curried-function-count': '15625',
        'c02-handler-function-count': '3125',
        'c02-projection-function-count': '36',
        'c02-level-equivalent-b': '300',
        'c02-class-count-a': '21',
        'c02-level-200-basis': 'basis-b',
        'c02-class-size-a': '7',
      },
      C03: {
        'c03-parse-issue-count': '5',
        'c03-first-error-code': 'invalid-id',
        'c03-normalized-id': 'LK-007',
        'c03-batch-issue-count': '3',
        'c03-conflict-field-count': '2',
        'c03-conflict-fields': 'status,annualUnits',
        'c03-entry-count': '6',
        'c03-matched-count': '3',
        'c03-confirmed-units': '1080',
        'c03-conflict-count': '1',
      },
      C04: {
        'c04-accrual-a': '560',
        'c04-accrual-b': '700',
        'c04-precedence-tag': 'early',
        'c04-not-eligible-count': '1',
        'c04-early-reduction-permille': '420',
        'c04-early-annual-units': '258',
        'c04-entry-count': '6',
        'c04-early-present-value': '2580',
        'c04-total-annual-units': '1460',
        'c04-total-present-value': '14600',
      },
      C05: {
        'c05-rule-count': '9',
        'c05-enabled-rule-count': '8',
        'c05-condition-match-count': '6',
        'c05-matching-min-priority': '5',
        'c05-selected-rule-ids': 'R02,R04,R05,R06,R07',
        'c05-priority-40-order': 'R05,R06',
        'c05-scaled-units': '232',
        'c05-after-add-units': '262',
        'c05-decision-count': '5',
        'c05-final-units': '250',
      },
      C06: {
        'c06-case-count': '6',
        'c06-review-reason-count': '4',
        'c06-review-filter-ids': 'LK-102,LK-105,LK-106',
        'c06-next-selection-after-clear': 'LK-105',
        'c06-invalid-issue-count': '7',
        'c06-migrated-case-count': '3',
        'c06-review-visible-units': '500',
        'c06-empty-state-value': 'no-review-matches',
        'c06-total-final-units': '1120',
        'c06-export-char-count': '956',
      },
      D01: {
        'd01-sample-claim-count': '6',
        'd01-invalid-issue-count': '7',
        'd01-band-sequence': 'small,medium,medium,large,medium,small',
        'd01-total-initial-reserve': '6672',
        'd01-jr-102-reserve-allocation': '885',
        'd01-jr-104-excess-units': '88',
        'd01-settled-count-after-payments': '3',
        'd01-remaining-reserve-after-payments': '1820',
        'd01-total-applied-units-after-payments': '5232',
        'd01-total-excess-units-after-payments': '218',
      },
      D02: {
        'd02-sample-bond-count': '6',
        'd02-invalid-issue-count': '8',
        'd02-period-count-sequence': '4,6,8,2,4,4',
        'd02-total-coupon-units': '864',
        'd02-ab-103-present-value-base': '2050',
        'd02-ab-103-present-value-up100': '2008',
        'd02-price-class-sequence': 'discount,premium,premium,discount,discount,premium',
        'd02-weighted-modified-duration': '2529',
        'd02-total-undiscounted-units': '7664',
        'd02-total-value-drop-up100': '171',
      },
      D03: {
        'd03-sample-account-count': '6',
        'd03-invalid-entry-issue-count': '9',
        'd03-sample-entry-count': '6',
        'd03-je-106-debit-units': '75',
        'd03-invalid-posting-issue-count': '3',
        'd03-total-line-count': '13',
        'd03-period-2-debit-units': '720',
        'd03-closing-total-debit-units': '3325',
        'd03-cash-normal-balance-units': '1740',
        'd03-equation-difference-units': '0',
      },
      D04: {
        'd04-sample-run-count': '3',
        'd04-invalid-request-issue-count': '9',
        'd04-run-101-draw-total-units': '1094',
        'd04-run-102-draw-total-units': '2269',
        'd04-sample-observation-count': '6',
        'd04-invalid-batch-issue-count': '3',
        'd04-regression-slope-milli-units': '2000',
        'd04-regression-sse-milli-units': '12000',
        'd04-prediction-at-x-5-milli-units': '13000',
        'd04-r-squared-milli': '854',
      },
      D05: {
        'd05-sample-employee-count': '6',
        'd05-invalid-employee-issue-count': '7',
        'd05-sample-assignment-count': '7',
        'd05-invalid-key-issue-count': '5',
        'd05-sample-department-count': '4',
        'd05-reference-issue-count': '5',
        'd05-restrict-blocking-id-count': '5',
        'd05-cascade-remaining-hours-units': '170',
        'd05-sample-total-hours-units': '235',
        'd05-audit-issue-count': '6',
      },
      D06: {
        'd06-sample-quantity-count': '6',
        'd06-invalid-quantity-issue-count': '7',
        'd06-sample-total-value-milli': '24700',
        'd06-invalid-dimension-issue-count': '5',
        'd06-sample-bench-count': '4',
        'd06-invalid-thermal-issue-count': '5',
        'd06-sample-mechanical-state-count': '5',
        'd06-invalid-mechanical-issue-count': '4',
        'd06-sample-total-energy-units': '7150',
        'd06-audit-issue-count': '6',
      },
    };
    for (const [capstoneId, expectedAnswers] of Object.entries(expectedByCapstone)) {
      const assessment = getCapstoneAssessment(capstoneId);
      expect(assessment?.status).toBe('reviewed');
      expect(assessment?.parts).toHaveLength(5);
      expect(assessment?.parts.flatMap((part) => part.rubric)).toHaveLength(20);
      expect(assessment?.parts.flatMap((part) => part.checks)).toHaveLength(10);
      const checks = assessment?.parts.flatMap((part) => part.checks) ?? [];
      expect(checks.map((check) => check.id).sort()).toEqual(Object.keys(expectedAnswers).sort());
      for (const check of checks) {
        expect(check.answers[0]).toBe(expectedAnswers[check.id]);
      }
      expect(
        assessment?.parts.every(
          (part) =>
            part.rubric.length === 4 && part.rubric.every((criterion) => criterion.points === 5),
        ),
      ).toBe(true);
      expect(
        assessment?.parts.every(
          (part) =>
            part.checks.length === 2 && part.checks.every((check) => check.answers.length >= 1),
        ),
      ).toBe(true);
      if (
        capstoneId === 'C02' ||
        capstoneId === 'C03' ||
        capstoneId === 'C04' ||
        capstoneId === 'C05' ||
        capstoneId === 'C06' ||
        capstoneId === 'D01' ||
        capstoneId === 'D02' ||
        capstoneId === 'D03' ||
        capstoneId === 'D04' ||
        capstoneId === 'D05' ||
        capstoneId === 'D06'
      ) {
        expect(checks.every((check) => check.answers.length === 1)).toBe(true);
      }
    }
    const c02 = getCapstoneAssessment('C02');
    for (const part of c02?.parts ?? []) {
      const answers = part.checks.flatMap((check) => check.answers.map(normalizeFactAnswer));
      const rubric = part.rubric
        .flatMap((criterion) => [criterion.text.en, criterion.text.es])
        .map(normalizeFactAnswer);
      expect(answers.filter((answer) => rubric.some((text) => text.includes(answer)))).toEqual([]);
    }
    const relativePart = c02?.parts.find(
      (part) => part.id === 'relative-equivalence-and-verification',
    );
    expect(relativePart?.prompt.en.toLowerCase()).not.toContain('basis-b');
    expect(relativePart?.prompt.es.toLowerCase()).not.toContain('basis-b');
    for (const capstoneId of ['C03', 'C04', 'C05', 'C06', 'D01', 'D02', 'D03', 'D04', 'D05', 'D06'] as const) {
      const assessment = getCapstoneAssessment(capstoneId);
      for (const part of assessment?.parts ?? []) {
        const answers = part.checks.flatMap((check) => check.answers.map(normalizeFactAnswer));
        const texts = [
          part.prompt.en,
          part.prompt.es,
          ...part.rubric.flatMap((criterion) => [criterion.text.en, criterion.text.es]),
        ].map(normalizeFactAnswer);
        const leaks = answers.flatMap((answer) => {
          const escaped = answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const pattern = new RegExp(`(^|[^a-z0-9-])${escaped}($|[^a-z0-9-])`);
          return texts
            .filter((text) => pattern.test(text))
            .map((text) => `${part.id}: ${answer}: ${text}`);
        });
        expect(leaks).toEqual([]);
      }
    }
    expect([...CAPSTONE_ASSESSMENTS.keys()].sort()).toEqual(
      CAPSTONES.map((capstone) => capstone.id).sort(),
    );
    for (const capstone of CAPSTONES) {
      expect(getCapstoneAssessment(capstone.id)?.status).toBe('reviewed');
    }
  });

  it('validates the capstone assessment registry against the curriculum', () => {
    const parsed = parseCapstoneAssessmentRegistry(capstoneAssessmentsJson);
    if (!parsed.ok) throw new Error(parsed.errors.map((error) => error.message).join(' '));
    expect(validateCapstoneAssessments(parsed.assessments, CAPSTONES)).toEqual([]);
  });

  it('validates against the curriculum, concepts and bank', () => {
    const parsed = parseAssessmentRegistry(assessmentsJson);
    if (!parsed.ok) throw new Error(parsed.errors.map((error) => error.message).join(' '));
    expect(validateAssessments(parsed.assessments, createAssessmentContext())).toEqual([]);
  });
});

for (const testCase of REVIEWED_ASSESSMENT_CASES) {
  describe(`${testCase.moduleId} reviewed assessment`, () => {
    const assessment = getAssessment(testCase.moduleId);
    const requireAssessment = () => {
      if (assessment === undefined) throw new Error(`the ${testCase.moduleId} assessment must exist`);
      return assessment;
    };

    it('has five parts, twenty criteria and all six bank items', () => {
      const current = requireAssessment();
      expect(current.status).toBe('reviewed');
      expect(current.parts).toHaveLength(5);
      expect(current.parts.flatMap((part) => part.rubric)).toHaveLength(20);
      expect(current.parts.flatMap((part) => part.checks)).toHaveLength(10);
      expect(current.parts.every((part) => part.checks.length === 2)).toBe(true);
      expect([...new Set(current.parts.flatMap((part) => part.bankItemIds))].sort()).toEqual(
        [...testCase.bankItemIds].sort(),
      );
      expect(current.blueprint.count).toBe(6);
      expect(current.blueprint.objectives).toEqual(testCase.objectives);
    });

    it('rejects a blueprint count that disagrees with the bank items used', () => {
      const current = requireAssessment();
      const broken = { ...current, blueprint: { ...current.blueprint, count: 7 } };
      expect(
        validateAssessments([broken], createAssessmentContext()).some((problem) =>
          problem.includes('asks for 7 items'),
        ),
      ).toBe(true);
    });

    it('rejects a rubric whose points do not total 20', () => {
      const current = requireAssessment();
      const broken = {
        ...current,
        parts: current.parts.map((part, index) =>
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
      expect(
        validateAssessments([broken], createAssessmentContext()).some((problem) =>
          problem.includes('rubric totals 19'),
        ),
      ).toBe(true);
    });

    it('rejects a duplicate exact-answer check id', () => {
      const current = requireAssessment();
      const duplicate = current.parts[0]!.checks[0]!.id;
      const broken = {
        ...current,
        parts: current.parts.map((part, index) =>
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
        validateAssessments([broken], createAssessmentContext()).some((problem) =>
          problem.includes('is listed twice'),
        ),
      ).toBe(true);
    });

    it('scores a part at 20 only when both exact answers are correct', () => {
      const current = requireAssessment();
      const full = gradeReviewedAssessment(current.parts, testCase.exactAnswers);
      expect(full.score).toBe(100);
      expect(full.scores.every((part) => part.points === 20)).toBe(true);
      expect(full.criticalErrors).toEqual([]);

      const wrong = gradeReviewedAssessment(current.parts, {
        ...testCase.exactAnswers,
        [testCase.wrongAnswer.key]: testCase.wrongAnswer.value,
      });
      expect(wrong.score).toBe(80);
      expect(wrong.scores.filter((part) => part.points === 0)).toHaveLength(1);
      expect(wrong.criticalErrors).toEqual([testCase.wrongAnswer.error]);
    });

    it('does not print a part exact answer in that part rubric before an attempt', () => {
      const current = requireAssessment();
      const leaks = current.parts.flatMap((part) => {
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
      const current = requireAssessment();
      expect(factCheckErrors(current.parts, testCase.exactAnswers)).toEqual([]);
      expect(
        gradeFactChecks(current.parts, testCase.exactAnswers).every((result) => result.correct),
      ).toBe(true);
      for (const alternative of testCase.acceptedVariants) {
        expect(
          factCheckErrors(current.parts, { ...testCase.exactAnswers, ...alternative }),
        ).toEqual([]);
      }
      expect(
        factCheckErrors(current.parts, {
          ...testCase.exactAnswers,
          [testCase.wrongAnswer.key]: testCase.wrongAnswer.value,
        }),
      ).toEqual([testCase.wrongAnswer.error]);
    });

    it('cannot pass with a wrong exact answer even when every rubric box is checked', () => {
      const current = requireAssessment();
      const grade = gradeReviewedAssessment(current.parts, {
        ...testCase.exactAnswers,
        ...testCase.blockedExactAnswer,
      });
      const scores = current.parts.map((part, index) => ({
        part: part.id,
        points: grade.scores[index]?.points ?? 0,
        evidence: 'Work shown.',
      }));
      const result = gradeAttempt({
        assessmentId: testCase.moduleId,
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
}

describe('numbers of four digits or more', () => {
  it('accepts the English and the Spanish thousands separators', () => {
    const rejected: string[] = [];
    // The capstone prompts ask for digits only, so the test reads the module assessments.
    for (const assessment of ASSESSMENTS.values()) {
      for (const check of assessment.parts.flatMap((part) => part.checks)) {
        const plain = check.answers.find((answer) => /^\d{4,}$/.test(answer));
        // A calendar year has no separator.
        if (plain === undefined || check.id === 'latest-year-result') continue;
        for (const separator of [',', '.', ' ']) {
          const text = plain.replace(/\B(?=(\d{3})+$)/g, separator);
          if (!check.answers.includes(text)) rejected.push(`${check.id}: ${text}`);
        }
      }
    }
    expect(rejected).toEqual([]);
  });
});
