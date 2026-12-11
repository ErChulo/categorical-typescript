import { describe, expect, it } from 'vitest';
import {
  COURSE_MODULES,
  INSTRUCTIONAL_ELEMENTS,
  evaluateExerciseBank,
  parseConceptRegistry,
  parseExerciseBank,
  validateConceptRegistry,
} from '@ct/course-core';
import manifestJson from '../../../../version.json';
import featuresJson from '../../../../docs/typescript-features.json';
import bankJson from './exercise-bank.json';
import conceptsJson from './concepts.json';
import {
  CONTENT_PROBLEMS,
  FEATURE_IDS,
  LESSONS,
  collectContent,
  conceptProblems,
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
  it('parses and counts zero items, not the targets', () => {
    const parsed = parseExerciseBank(bankJson);
    expect(parsed.ok ? [] : parsed.errors).toEqual([]);
    if (!parsed.ok) throw new Error('the bank must parse');
    const report = evaluateExerciseBank(parsed.items);
    expect(report.counts.total).toBe(0);
    expect(report.met.total).toBe(false);
  });
});
