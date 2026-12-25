/**
 * Lesson content registry. Every JSON file in `./lessons/` is parsed with the versioned
 * schema in `@ct/course-core` and cross-checked against the curriculum, the release
 * manifest and the feature inventory.
 *
 * This module holds every lesson, so only the tests, the visual harness and
 * `npm run validate:content` import it. A bad file does not throw. It becomes an entry in
 * `CONTENT_PROBLEMS`, so it cannot reach a release. The application loads the lessons of one module
 * with `lessons.ts` (ADR 0029).
 */

import featuresJson from '../../../../docs/typescript-features.json';
import {
  COURSE_MODULES,
  parseLessonContent,
  validateLessonSet,
  type CourseModule,
  type LessonContent,
} from '@ct/course-core';
import { VERSION } from '../version.ts';
import { GRADED_PROBLEMS, conceptRegistry, type ContentProblem } from './graded.ts';

export * from './graded.ts';

const LESSON_DIR = 'apps/web/src/content/lessons';

const inventory = featuresJson as { readonly features: readonly { readonly id: string }[] };

export const FEATURE_IDS: readonly string[] = inventory.features.map((feature) => feature.id);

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

const collected = collectContent(
  files,
  COURSE_MODULES,
  conceptRegistry.ok ? conceptRegistry.concepts : [],
);

export const CONTENT_PROBLEMS: readonly ContentProblem[] = [
  ...collected.problems,
  ...GRADED_PROBLEMS,
];

export const LESSONS: ReadonlyMap<string, LessonContent> = new Map(
  collected.lessons.map((lesson) => [lesson.id, lesson] as const),
);

export function getLesson(id?: string): LessonContent | undefined {
  return id === undefined ? undefined : LESSONS.get(id);
}
