/**
 * Lesson content schema, version 1.
 *
 * Lesson bodies are data, not code. They live in `apps/web/src/content/lessons/*.json`
 * and are parsed by this schema at build time and at app start. Unknown keys are
 * rejected, so a typo fails loudly instead of silently dropping text.
 *
 * Pure: no browser, no React, no file system, no clock.
 */

import { z } from 'zod';
import type { CourseModule } from './curriculum.ts';

export const LESSON_SCHEMA_VERSION = 1;

/** Text ships to the browser as data, so one string is capped. OI-013 tracks the bundle size. */
const MAX_TEXT = 4000;
const MAX_COMMAND = 400;

const nonBlank = z.string().min(1).regex(/\S/, 'Needs a visible character, not only spaces.');
const textSchema = nonBlank.max(MAX_TEXT);

const localizedTextSchema = z
  .object({
    en: textSchema,
    es: textSchema,
  })
  .strict();

const sectionSchema = z
  .object({
    heading: localizedTextSchema,
    paragraphs: z.array(localizedTextSchema).min(1),
  })
  .strict();

const stepSchema = z
  .object({
    command: nonBlank.max(MAX_COMMAND),
    comment: localizedTextSchema,
  })
  .strict();

const practiceSchema = z
  .object({
    question: localizedTextSchema,
    answer: localizedTextSchema,
  })
  .strict();

export const lessonContentSchema = z
  .object({
    schemaVersion: z.literal(LESSON_SCHEMA_VERSION, {
      message: `Only schema version ${LESSON_SCHEMA_VERSION} is supported.`,
    }),
    id: z.string().regex(/^M\d{2}\.L[1-9]\d?$/, 'Lesson id must look like M01.L1.'),
    moduleId: z.string().regex(/^M\d{2}$/, 'Module id must look like M01.'),
    title: localizedTextSchema,
    objectives: z.array(localizedTextSchema).min(1),
    sections: z.array(sectionSchema).min(1),
    example: z
      .object({
        intro: localizedTextSchema,
        steps: z.array(stepSchema).min(1),
        notes: z.array(localizedTextSchema),
      })
      .strict(),
    practice: z.array(practiceSchema).min(1),
  })
  .strict();

export type LocalizedContent = z.infer<typeof localizedTextSchema>;
export type LessonSection = z.infer<typeof sectionSchema>;
export type LessonStep = z.infer<typeof stepSchema>;
export type PracticeItem = z.infer<typeof practiceSchema>;
export type LessonContent = z.infer<typeof lessonContentSchema>;

export interface ContentParseError {
  /** Field path inside the document, for example `sections.0.heading.es`. `root` is the whole document. */
  readonly field: string;
  readonly message: string;
}

export type ContentParseResult =
  | { readonly ok: true; readonly lesson: LessonContent }
  | { readonly ok: false; readonly errors: readonly ContentParseError[] };

/** Parse one lesson document. Returns every problem, not only the first. */
export function parseLessonContent(raw: unknown): ContentParseResult {
  const parsed = lessonContentSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => ({
        field: issue.path.length === 0 ? 'root' : issue.path.join('.'),
        message: issue.message,
      })),
    };
  }
  return { ok: true, lesson: parsed.data };
}

export type ContentIssueCode =
  | 'DUPLICATE_CONTENT'
  | 'MODULE_MISMATCH'
  | 'UNKNOWN_MODULE'
  | 'UNKNOWN_LESSON'
  | 'NOT_AUTHORED'
  | 'CONTENT_MISSING'
  | 'TITLE_MISMATCH';

export interface ContentIssue {
  readonly code: ContentIssueCode;
  readonly subject: string;
  readonly detail: string;
}

/**
 * Cross-checks lesson documents against the curriculum: every document must name a
 * real module and a real lesson, and the `authored` flags must match the content set.
 */
export function validateLessonSet(
  lessons: readonly LessonContent[],
  modules: readonly CourseModule[],
): readonly ContentIssue[] {
  const issues: ContentIssue[] = [];
  const moduleById = new Map(modules.map((module) => [module.id, module] as const));
  const seen = new Set<string>();

  for (const lesson of lessons) {
    if (seen.has(lesson.id)) {
      issues.push({ code: 'DUPLICATE_CONTENT', subject: lesson.id, detail: 'Two files use this lesson id.' });
    }
    seen.add(lesson.id);

    if (!lesson.id.startsWith(`${lesson.moduleId}.`)) {
      issues.push({
        code: 'MODULE_MISMATCH',
        subject: lesson.id,
        detail: `Lesson id does not start with ${lesson.moduleId}.`,
      });
    }

    const courseModule = moduleById.get(lesson.moduleId);
    if (courseModule === undefined) {
      issues.push({
        code: 'UNKNOWN_MODULE',
        subject: lesson.id,
        detail: `Module ${lesson.moduleId} is not in the curriculum.`,
      });
      continue;
    }

    const ref = courseModule.lessons.find((item) => item.id === lesson.id);
    if (ref === undefined) {
      issues.push({
        code: 'UNKNOWN_LESSON',
        subject: lesson.id,
        detail: `Module ${lesson.moduleId} has no lesson ${lesson.id}.`,
      });
      continue;
    }

    if (!ref.authored) {
      issues.push({
        code: 'NOT_AUTHORED',
        subject: lesson.id,
        detail: 'Content exists, but the curriculum marks the lesson as not authored.',
      });
    }
    if (ref.title.en !== lesson.title.en || ref.title.es !== lesson.title.es) {
      issues.push({
        code: 'TITLE_MISMATCH',
        subject: lesson.id,
        detail: 'Lesson title differs from the curriculum title.',
      });
    }
  }

  for (const courseModule of modules) {
    for (const ref of courseModule.lessons) {
      if (ref.authored && !seen.has(ref.id)) {
        issues.push({
          code: 'CONTENT_MISSING',
          subject: ref.id,
          detail: 'The curriculum marks the lesson as authored, but it has no valid content file.',
        });
      }
    }
  }

  return issues;
}
