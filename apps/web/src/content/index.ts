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
  COURSE_MODULES,
  parseConceptRegistry,
  parseLessonContent,
  validateLessonSet,
  type ConceptParseResult,
  type ContentIssueCode,
  type CourseModule,
  type LessonContent,
} from '@ct/course-core';
import conceptsJson from './concepts.json';
import { VERSION } from '../version.ts';

const LESSON_DIR = 'apps/web/src/content/lessons';
const CONCEPTS_FILE = 'apps/web/src/content/concepts.json';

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

export const CONTENT_PROBLEMS: readonly ContentProblem[] = [
  ...collected.problems,
  ...conceptProblems(conceptRegistry),
];

export const LESSONS: ReadonlyMap<string, LessonContent> = new Map(
  collected.lessons.map((lesson) => [lesson.id, lesson] as const),
);

export function getLesson(id?: string): LessonContent | undefined {
  return id === undefined ? undefined : LESSONS.get(id);
}
