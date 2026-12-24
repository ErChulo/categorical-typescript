/**
 * Lesson content registry. Every JSON file in `./lessons/` is parsed with the versioned
 * schema in `@ct/course-core` and cross-checked against the curriculum, the release
 * manifest and the feature inventory at startup.
 *
 * A bad file does not throw. It becomes an entry in `CONTENT_PROBLEMS`, and `main.tsx`
 * shows an error page instead of the course. `npm run validate:content` runs the same
 * checks in the build, so a bad file cannot reach a release.
 */

import featuresJson from '../../../../docs/typescript-features.json';
import {
  CAPSTONES,
  COURSE_MODULES,
  parseAssessmentRegistry,
  parseCapstoneAssessmentRegistry,
  parseConceptRegistry,
  parseExerciseBank,
  parseLessonContent,
  validateAssessments,
  validateCapstoneAssessments,
  validateExerciseBank,
  validateLessonSet,
  type AssessmentDefinition,
  type BankItem,
  type CapstoneAssessmentDefinition,
  type ConceptParseResult,
  type ContentIssueCode,
  type CourseModule,
  type LessonContent,
} from '@ct/course-core';
import assessmentsJson from './assessments.json';
import bankJson from './exercise-bank.json';
import capstoneAssessmentsJson from './capstone-assessments.json';
import conceptsJson from './concepts.json';
import { VERSION } from '../version.ts';
import { courseRefs } from './courseRefs.ts';

const LESSON_DIR = 'apps/web/src/content/lessons';
const CONCEPTS_FILE = 'apps/web/src/content/concepts.json';
const BANK_FILE = 'apps/web/src/content/exercise-bank.json';
const ASSESSMENTS_FILE = 'apps/web/src/content/assessments.json';
const CAPSTONE_ASSESSMENTS_FILE = 'apps/web/src/content/capstone-assessments.json';

const inventory = featuresJson as { readonly features: readonly { readonly id: string }[] };

export const FEATURE_IDS: readonly string[] = inventory.features.map((feature) => feature.id);

export interface ContentProblem {
  /** Path of the file, as a person sees it in the repository. */
  readonly file: string;
  /** Field inside the document. Missing when the problem is about the file as a whole. */
  readonly field?: string;
  readonly message: string;
  readonly code: 'SCHEMA' | ContentIssueCode;
}

export interface ContentCollection {
  readonly lessons: readonly LessonContent[];
  readonly problems: readonly ContentProblem[];
}

const fileName = (path: string): string => `${LESSON_DIR}/${path.replace(/^.*\//, '')}`;

/**
 * Map every file to lessons and problems. Pure, so a test can pass fake files.
 * Schema problems come first, in file order, and the curriculum problems follow.
 */
export function collectContent(
  files: Record<string, unknown>,
  modules: readonly CourseModule[],
  concepts: readonly { readonly id: string; readonly introducedIn?: string }[] = [],
): ContentCollection {
  const lessons: LessonContent[] = [];
  const problems: ContentProblem[] = [];
  const fileById = new Map<string, string>();

  for (const [path, raw] of Object.entries(files)) {
    const file = fileName(path);
    const result = parseLessonContent(raw);
    if (!result.ok) {
      for (const error of result.errors) {
        problems.push({ file, field: error.field, message: error.message, code: 'SCHEMA' });
      }
      continue;
    }
    lessons.push(result.lesson);
    if (!fileById.has(result.lesson.id)) fileById.set(result.lesson.id, file);
  }

  const issues = validateLessonSet(lessons, modules, {
    targetVersion: VERSION.targetVersion,
    features: FEATURE_IDS,
    ...(concepts.length === 0 ? {} : { concepts }),
  });

  for (const issue of issues) {
    problems.push({
      file: fileById.get(issue.subject) ?? `${LESSON_DIR}/`,
      message: `${issue.subject}: ${issue.detail}`,
      code: issue.code,
    });
  }

  return { lessons, problems };
}

const files = import.meta.glob('./lessons/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

/**
 * Problems from `concepts.json`. A registry that does not parse is a content problem, not a
 * reason to skip the concept checks: the app would otherwise show a course with no concept ids.
 */
export function conceptProblems(result: ConceptParseResult): ContentProblem[] {
  if (result.ok) return [];
  return result.errors.map((error) => ({
    file: CONCEPTS_FILE,
    field: error.field,
    message: error.message,
    code: 'SCHEMA',
  }));
}

const conceptRegistry = parseConceptRegistry(conceptsJson);
const collected = collectContent(
  files,
  COURSE_MODULES,
  conceptRegistry.ok ? conceptRegistry.concepts : [],
);

const lessonIds = COURSE_MODULES.flatMap((module) => module.lessons.map((lesson) => lesson.id));
const conceptIds = conceptRegistry.ok ? conceptRegistry.concepts.map((concept) => concept.id) : [];

const bankParsed = parseExerciseBank(bankJson);
const bankProblems: ContentProblem[] = bankParsed.ok
  ? validateExerciseBank(bankParsed.items, { lessonIds, conceptIds }).map((issue) => ({
      file: BANK_FILE,
      message: `${issue.itemId}: ${issue.message}`,
      code: 'SCHEMA',
    }))
  : bankParsed.errors.map((error) => ({
      file: BANK_FILE,
      field: error.field,
      message: error.message,
      code: 'SCHEMA',
    }));
const bankItems = bankParsed.ok ? bankParsed.items : [];

const assessmentParsed = parseAssessmentRegistry(assessmentsJson);
const assessmentProblems: ContentProblem[] = assessmentParsed.ok
  ? validateAssessments(assessmentParsed.assessments, {
      modules: COURSE_MODULES,
      lessonIds,
      conceptIds,
      bankItems,
    }).map((message) => ({ file: ASSESSMENTS_FILE, message, code: 'SCHEMA' }))
  : assessmentParsed.errors.map((error) => ({
      file: ASSESSMENTS_FILE,
      field: error.field,
      message: error.message,
      code: 'SCHEMA',
    }));

const capstoneAssessmentParsed = parseCapstoneAssessmentRegistry(capstoneAssessmentsJson);
const capstoneAssessmentProblems: ContentProblem[] = capstoneAssessmentParsed.ok
  ? validateCapstoneAssessments(capstoneAssessmentParsed.assessments, CAPSTONES).map((message) => ({
      file: CAPSTONE_ASSESSMENTS_FILE,
      message,
      code: 'SCHEMA',
    }))
  : capstoneAssessmentParsed.errors.map((error) => ({
      file: CAPSTONE_ASSESSMENTS_FILE,
      field: error.field,
      message: error.message,
      code: 'SCHEMA',
    }));

export const CONTENT_PROBLEMS: readonly ContentProblem[] = [
  ...collected.problems,
  ...conceptProblems(conceptRegistry),
  ...bankProblems,
  ...assessmentProblems,
  ...capstoneAssessmentProblems,
];

export const BANK_ITEMS: ReadonlyMap<string, BankItem> = new Map(
  bankItems.map((item) => [item.id, item] as const),
);

export function getBankItem(id?: string): BankItem | undefined {
  return id === undefined ? undefined : BANK_ITEMS.get(id);
}

export const ASSESSMENTS: ReadonlyMap<string, AssessmentDefinition> = new Map(
  (assessmentParsed.ok ? assessmentParsed.assessments : []).map(
    (assessment) => [assessment.moduleId, assessment] as const,
  ),
);

export function getAssessment(moduleId?: string): AssessmentDefinition | undefined {
  return moduleId === undefined ? undefined : ASSESSMENTS.get(moduleId);
}

/**
 * Capstone assessment definitions. C01 through C06 are reviewed required pilots (checks-only
 * gate, ADR 0015 through ADR 0020, reviewed 2026-12-18). Optional D01, D02, D03, D04, D05 and
 * D06 are reviewed pilots (ADR 0021 through ADR 0026, reviewed 2026-12-19). Every curriculum
 * capstone has a reviewed assessment.
 */
export const CAPSTONE_ASSESSMENTS: ReadonlyMap<string, CapstoneAssessmentDefinition> = new Map(
  (capstoneAssessmentParsed.ok ? capstoneAssessmentParsed.assessments : []).map(
    (assessment) => [assessment.capstoneId, assessment] as const,
  ),
);

export function getCapstoneAssessment(
  capstoneId?: string,
): CapstoneAssessmentDefinition | undefined {
  return capstoneId === undefined ? undefined : CAPSTONE_ASSESSMENTS.get(capstoneId);
}

export const LESSONS: ReadonlyMap<string, LessonContent> = new Map(
  collected.lessons.map((lesson) => [lesson.id, lesson] as const),
);

/** The earlier modules that the lessons of a module name, in course order. */
export function moduleReuse(moduleId: string): readonly string[] {
  const named = [...LESSONS.values()]
    .filter((lesson) => lesson.moduleId === moduleId)
    .flatMap((lesson) => [
      ...lesson.sections.flatMap((section) => section.paragraphs),
      ...lesson.example.steps.map((step) => step.comment),
    ])
    .flatMap((text) => courseRefs(text.en).map((ref) => ref.moduleId));
  return [...new Set(named)].filter((id) => id < moduleId).sort();
}

export function getLesson(id?: string): LessonContent | undefined {
  return id === undefined ? undefined : LESSONS.get(id);
}
