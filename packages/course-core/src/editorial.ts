/**
 * Editorial review inventory (AMD-014 G34.02 and G34.13).
 *
 * One entry per learner-facing item: a lesson, a glossary term, a UI dictionary, the Excel
 * track or a visual caption. Each entry records who reviewed it, what was reviewed, which
 * checks ran and where the evidence lives.
 *
 * This module checks shape and coverage only. It cannot judge prose, mathematics or a
 * translation, and a passing inventory is not a pedagogical review.
 *
 * Pure: no browser, no React, no file system, no clock.
 */

import { z } from 'zod';

export const EDITORIAL_INVENTORY_VERSION = 1;

export const EDITORIAL_KINDS = ['lesson', 'glossary', 'ui', 'excel', 'caption'] as const;
export type EditorialKind = (typeof EDITORIAL_KINDS)[number];

export const REVIEWER_TYPES = [
  'none',
  'same-agent-second-pass',
  'separate-agent',
  'human',
] as const;
export type ReviewerType = (typeof REVIEWER_TYPES)[number];

export const REVIEW_STATES = ['not-reviewed', 'reviewed', 'blocked'] as const;
export type ReviewState = (typeof REVIEW_STATES)[number];

export const REVIEW_RESULTS = ['pass', 'fail', 'blocked', 'not-run'] as const;
export type ReviewResult = (typeof REVIEW_RESULTS)[number];

/** Lesson ids look like `M01.L1`; that shape is what ties an entry to a lesson file. */
export const LESSON_CONTENT_ID_PATTERN = /^M\d{2}\.L[1-9]\d?$/;

const nonBlank = z.string().min(1).regex(/\S/, 'Needs a visible character.');

const checkSchema = z
  .object({
    name: nonBlank.max(80),
    status: z.enum(REVIEW_RESULTS),
    evidence: z.string().max(300),
  })
  .strict();

const entrySchema = z
  .object({
    contentId: z
      .string()
      .min(1)
      .max(64)
      .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, 'A content id uses letters, digits, dot, dash or underscore.'),
    kind: z.enum(EDITORIAL_KINDS),
    language: z.enum(['en', 'es', 'both']),
    title: nonBlank.max(200),
    oldRevision: nonBlank.max(32),
    newRevision: nonBlank.max(32),
    prerequisites: z.array(nonBlank.max(64)).max(50),
    sourceRefs: z.array(nonBlank.max(80)).max(50),
    reviewerType: z.enum(REVIEWER_TYPES),
    reviewState: z.enum(REVIEW_STATES),
    semanticReview: z.enum(REVIEW_RESULTS),
    proseReview: z.enum(REVIEW_RESULTS),
    parityReview: z.enum(REVIEW_RESULTS),
    checks: z.array(checkSchema).max(50),
    evidencePaths: z.array(nonBlank.max(300)).max(50),
    disposition: nonBlank.max(300),
  })
  .strict();

export const editorialInventorySchema = z
  .object({
    version: z.literal(EDITORIAL_INVENTORY_VERSION),
    entries: z.array(entrySchema).min(1),
  })
  .strict();

export type EditorialEntry = z.infer<typeof entrySchema>;
export type EditorialInventory = z.infer<typeof editorialInventorySchema>;

export type EditorialParseResult =
  | { readonly ok: true; readonly inventory: EditorialInventory }
  | { readonly ok: false; readonly error: string };

export function parseEditorialInventory(raw: unknown): EditorialParseResult {
  const parsed = editorialInventorySchema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const where = first === undefined ? 'root' : first.path.join('.') || 'root';
    const message = first === undefined ? 'invalid shape' : first.message;
    return { ok: false, error: `Editorial inventory rejected at ${where}: ${message}.` };
  }
  return { ok: true, inventory: parsed.data };
}

function isLessonId(contentId: string): boolean {
  return LESSON_CONTENT_ID_PATTERN.test(contentId);
}

/**
 * Coverage and consistency problems. `lessonIds` comes from the lesson files, so a new lesson
 * without an inventory row fails, and a row for a lesson that no longer exists fails too.
 */
export function inventoryProblems(
  inventory: EditorialInventory,
  lessonIds: readonly string[],
): readonly string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  const lessons = new Set(lessonIds);

  for (const entry of inventory.entries) {
    if (seen.has(entry.contentId)) {
      problems.push(`${entry.contentId}: the inventory lists this id twice.`);
    }
    seen.add(entry.contentId);

    if (isLessonId(entry.contentId) && !lessons.has(entry.contentId)) {
      problems.push(`${entry.contentId}: the entry names a lesson that does not exist.`);
    }
    if (entry.kind === 'lesson' && !isLessonId(entry.contentId)) {
      problems.push(`${entry.contentId}: a lesson entry needs a lesson id such as M01.L1.`);
    }
    if (entry.reviewState === 'reviewed' && entry.reviewerType === 'none') {
      problems.push(`${entry.contentId}: a reviewed entry needs a reviewer type, not none.`);
    }
    if (entry.reviewState === 'reviewed') {
      const notPassed = (
        [
          ['semanticReview', entry.semanticReview],
          ['proseReview', entry.proseReview],
          ['parityReview', entry.parityReview],
        ] as const
      )
        .filter(([, result]) => result !== 'pass')
        .map(([name]) => name);
      if (notPassed.length > 0) {
        problems.push(
          `${entry.contentId}: a reviewed entry needs pass in ${notPassed.join(', ')}.`,
        );
      }
    }

    const reviewRan =
      entry.semanticReview !== 'not-run' ||
      entry.proseReview !== 'not-run' ||
      entry.parityReview !== 'not-run';
    const checkRan = entry.checks.some((check) => check.status !== 'not-run');
    if ((reviewRan || checkRan) && entry.evidencePaths.length === 0) {
      problems.push(`${entry.contentId}: a review or a check that ran needs an evidence path.`);
    }
    if (entry.reviewState === 'reviewed' && entry.evidencePaths.length === 0) {
      problems.push(`${entry.contentId}: a reviewed entry needs at least one evidence path.`);
    }
  }

  for (const lessonId of lessonIds) {
    if (!seen.has(lessonId)) {
      problems.push(`${lessonId}: the lesson has no editorial inventory entry.`);
    }
  }

  return problems;
}

/** Counts per kind, for a short report. */
export function inventoryCounts(
  inventory: EditorialInventory,
): Readonly<Record<EditorialKind, number>> {
  const counts: Record<EditorialKind, number> = {
    lesson: 0,
    glossary: 0,
    ui: 0,
    excel: 0,
    caption: 0,
  };
  for (const entry of inventory.entries) counts[entry.kind] += 1;
  return counts;
}
