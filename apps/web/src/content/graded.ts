/**
 * The graded content: the concept ids, the exercise bank and the assessments. The stored progress
 * is checked against it, so it loads with the application. The lessons are in `lessons.ts` and load
 * one module at a time (ADR 0029).
 */

import {
  CAPSTONES,
  COURSE_MODULES,
  parseAssessmentRegistry,
  parseCapstoneAssessmentRegistry,
  parseConceptRegistry,
  parseExerciseBank,
  validateAssessments,
  validateCapstoneAssessments,
  validateExerciseBank,
  type AssessmentDefinition,
  type BankItem,
  type CapstoneAssessmentDefinition,
  type ConceptParseResult,
  type ContentIssueCode,
} from '@ct/course-core';
import assessmentsJson from './assessments.json';
import bankJson from './exercise-bank.json';
import capstoneAssessmentsJson from './capstone-assessments.json';
import conceptsJson from './concepts.json';

const CONCEPTS_FILE = 'apps/web/src/content/concepts.json';
const BANK_FILE = 'apps/web/src/content/exercise-bank.json';
const ASSESSMENTS_FILE = 'apps/web/src/content/assessments.json';
const CAPSTONE_ASSESSMENTS_FILE = 'apps/web/src/content/capstone-assessments.json';

export interface ContentProblem {
  /** Path of the file, as a person sees it in the repository. */
  readonly file: string;
  /** Field inside the document. Missing when the problem is about the file as a whole. */
  readonly field?: string;
  readonly message: string;
  readonly code: 'SCHEMA' | ContentIssueCode;
}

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

export const conceptRegistry = parseConceptRegistry(conceptsJson);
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

/** Problems of the graded files. `main.tsx` shows an error page when there is one. */
export const GRADED_PROBLEMS: readonly ContentProblem[] = [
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
