/**
 * Concept registry schema and prerequisite validator (AMD-007 §8, R-O01, R-O02).
 *
 * The registry is authored data: one record per concept the course teaches. Each record names
 * where the concept is introduced, which concepts must come first, and the assessed items that
 * prove the learner met it. The records are ordered by teaching order, so two concepts in the
 * same lesson keep a defined sequence.
 *
 * Pure: no browser, no React, no file system, no clock.
 */

import { z } from 'zod';

export const CONCEPT_REGISTRY_VERSION = 2;

/** Concept ids look like `C-SHELL-PATHS`. Uppercase letters, digits and single hyphens. */
export const CONCEPT_ID_PATTERN = /^C-[A-Z0-9]+(?:-[A-Z0-9]+)*$/;

const CONCEPT_ID_MESSAGE = 'Concept id must look like C-SHELL-PATHS.';
const LESSON_ID_PATTERN = /^M\d{2}\.L[1-9]\d?$/;
const ITEM_ID_PATTERN = /^M\d{2}\.L[1-9]\d?\.(?:P|E)[1-9]\d?$/;

const nonBlank = z.string().min(1).regex(/\S/, 'Needs a visible character, not only spaces.');

const assessmentSchema = z
  .object({
    lessonId: z.string().regex(LESSON_ID_PATTERN, 'Lesson id must look like M01.L1.'),
    itemId: z.string().regex(ITEM_ID_PATTERN, 'Item id must look like M01.L1.P1 or M01.L1.E1.'),
  })
  .strict();

const conceptSchema = z
  .object({
    id: z.string().regex(CONCEPT_ID_PATTERN, CONCEPT_ID_MESSAGE),
    title: z.object({ en: nonBlank, es: nonBlank }).strict(),
    /** `reviewed` means the lesson and its assessed items exist. */
    status: z.enum(['planned', 'reviewed']),
    /** The lesson that teaches it. Required for a reviewed concept. */
    introducedIn: z.string().regex(LESSON_ID_PATTERN, 'Lesson id must look like M01.L1.').optional(),
    /** The module that will teach it. Used only while the concept is planned. */
    plannedModule: z.string().regex(/^M\d{2}$/, 'Module id must look like M01.').optional(),
    prerequisites: z.array(z.string().regex(CONCEPT_ID_PATTERN, CONCEPT_ID_MESSAGE)),
    assessments: z.array(assessmentSchema),
  })
  .strict()
  .superRefine((value, ctx) => {
    const fail = (path: (string | number)[], message: string): void => {
      ctx.addIssue({ code: 'custom', path, message });
    };
    if (value.introducedIn === undefined && value.plannedModule === undefined) {
      fail(['introducedIn'], 'A concept names a lesson or a planned module.');
    }
    if (value.introducedIn !== undefined && value.plannedModule !== undefined) {
      fail(['plannedModule'], 'A concept names a lesson or a planned module, not both.');
    }
    if (value.status === 'reviewed') {
      if (value.introducedIn === undefined) {
        fail(['introducedIn'], 'A reviewed concept names the lesson that teaches it.');
      }
      if (value.assessments.length === 0) {
        fail(['assessments'], 'A reviewed concept needs at least one assessed item.');
      }
    }
    if (value.status === 'planned' && value.introducedIn !== undefined) {
      fail(['status'], 'A taught concept is reviewed, not planned.');
    }
  });

const registrySchema = z
  .object({
    version: z.literal(CONCEPT_REGISTRY_VERSION),
    concepts: z.array(conceptSchema),
  })
  .strict();

export type ConceptAssessment = z.infer<typeof assessmentSchema>;
export type Concept = z.infer<typeof conceptSchema>;

export interface ConceptParseError {
  readonly field: string;
  readonly message: string;
}

export type ConceptParseResult =
  | { readonly ok: true; readonly concepts: readonly Concept[] }
  | { readonly ok: false; readonly errors: readonly ConceptParseError[] };

/** Parse a registry document. Unknown keys and a wrong version fail, so a typo is loud. */
export function parseConceptRegistry(raw: unknown): ConceptParseResult {
  const result = registrySchema.safeParse(raw);
  if (result.success) return { ok: true, concepts: result.data.concepts };
  return {
    ok: false,
    errors: result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    })),
  };
}

export type ConceptIssueCode =
  | 'DUPLICATE_ID'
  | 'UNKNOWN_LESSON'
  | 'SELF_PREREQUISITE'
  | 'MISSING_PREREQUISITE'
  | 'CYCLE'
  | 'ORDER_VIOLATION'
  | 'MISSING_ASSESSMENT'
  | 'UNKNOWN_ASSESSMENT'
  | 'UNKNOWN_MODULE';

export interface ConceptIssue {
  readonly code: ConceptIssueCode;
  readonly conceptId: string;
  readonly message: string;
}

export interface ConceptContext {
  /** Teaching order of the lessons, first to last. */
  readonly lessonOrder: readonly string[];
  /** Assessed item ids per lesson. When given, an unresolved item is an error. */
  readonly itemsByLesson?: Readonly<Record<string, readonly string[]>>;
  /** Module ids in teaching order, so a planned concept cannot name a missing module. */
  readonly moduleOrder?: readonly string[];
}

/**
 * Check the registry graph. Reports a duplicate id, an unknown introduction lesson, a missing or
 * self prerequisite, a cycle, a prerequisite taught after the concept that needs it, a concept
 * with no assessment, and an assessment that names an unknown lesson or no real item. An item id
 * must belong to its lesson; when item lists are given, the item must also appear in the list.
 */
export function validateConceptRegistry(
  concepts: readonly Concept[],
  context: ConceptContext,
): ConceptIssue[] {
  const issues: ConceptIssue[] = [];
  const byId = new Map<string, Concept>();
  const position = new Map<string, number>();
  const lessonRank = new Map(context.lessonOrder.map((lessonId, index) => [lessonId, index]));
  const moduleRank = new Map((context.moduleOrder ?? []).map((moduleId, index) => [moduleId, index]));

  concepts.forEach((concept, index) => {
    if (byId.has(concept.id)) {
      issues.push({
        code: 'DUPLICATE_ID',
        conceptId: concept.id,
        message: `Two concepts use the id ${concept.id}.`,
      });
    } else {
      byId.set(concept.id, concept);
      position.set(concept.id, index);
    }
  });

  const rankOf = (concept: Concept): number | undefined => {
    if (concept.introducedIn === undefined) return undefined;
    const lesson = lessonRank.get(concept.introducedIn);
    if (lesson === undefined) return undefined;
    return lesson * 1000 + (position.get(concept.id) ?? 0);
  };

  for (const concept of byId.values()) {
    if (concept.introducedIn !== undefined && !lessonRank.has(concept.introducedIn)) {
      issues.push({
        code: 'UNKNOWN_LESSON',
        conceptId: concept.id,
        message: `${concept.id} is introduced in ${concept.introducedIn}, which is not in the teaching order.`,
      });
    }

    if (
      concept.plannedModule !== undefined &&
      context.moduleOrder !== undefined &&
      !moduleRank.has(concept.plannedModule)
    ) {
      issues.push({
        code: 'UNKNOWN_MODULE',
        conceptId: concept.id,
        message: `${concept.id} is planned for ${concept.plannedModule}, which is not in the curriculum.`,
      });
    }

    if (concept.status === 'reviewed' && concept.assessments.length === 0) {
      issues.push({
        code: 'MISSING_ASSESSMENT',
        conceptId: concept.id,
        message: `${concept.id} has no assessed item.`,
      });
    }

    for (const assessment of concept.assessments) {
      const lessonKnown = lessonRank.has(assessment.lessonId);
      if (!lessonKnown) {
        issues.push({
          code: 'UNKNOWN_ASSESSMENT',
          conceptId: concept.id,
          message: `${concept.id} names ${assessment.lessonId}, which is not in the teaching order.`,
        });
        continue;
      }

      const idMatchesLesson = assessment.itemId.startsWith(`${assessment.lessonId}.`);
      const listed =
        context.itemsByLesson === undefined
          ? true
          : (context.itemsByLesson[assessment.lessonId]?.includes(assessment.itemId) ?? false);
      if (!idMatchesLesson || !listed) {
        issues.push({
          code: 'UNKNOWN_ASSESSMENT',
          conceptId: concept.id,
          message: `${concept.id} names ${assessment.itemId}, which is not an assessed item in ${assessment.lessonId}.`,
        });
      }
    }

    const ownRank = rankOf(concept);
    for (const prerequisiteId of concept.prerequisites) {
      if (prerequisiteId === concept.id) {
        issues.push({
          code: 'SELF_PREREQUISITE',
          conceptId: concept.id,
          message: `${concept.id} lists itself as a prerequisite.`,
        });
        continue;
      }

      const prerequisite = byId.get(prerequisiteId);
      if (!prerequisite) {
        issues.push({
          code: 'MISSING_PREREQUISITE',
          conceptId: concept.id,
          message: `${concept.id} needs ${prerequisiteId}, which is not in the registry.`,
        });
        continue;
      }

      const prerequisiteRank = rankOf(prerequisite);
      if (
        ownRank !== undefined &&
        prerequisiteRank !== undefined &&
        prerequisiteRank > ownRank
      ) {
        issues.push({
          code: 'ORDER_VIOLATION',
          conceptId: concept.id,
          message: `${concept.id} needs ${prerequisiteId}, which is taught later.`,
        });
      }
    }
  }

  const state = new Map<string, 'visiting' | 'done'>();
  const reported = new Set<string>();
  const visit = (id: string): void => {
    const current = state.get(id);
    if (current === 'done') return;
    if (current === 'visiting') {
      if (!reported.has(id)) {
        reported.add(id);
        issues.push({
          code: 'CYCLE',
          conceptId: id,
          message: `${id} is part of a prerequisite cycle.`,
        });
      }
      return;
    }

    state.set(id, 'visiting');
    for (const prerequisiteId of byId.get(id)?.prerequisites ?? []) {
      if (byId.has(prerequisiteId)) visit(prerequisiteId);
    }
    state.set(id, 'done');
  };

  for (const id of byId.keys()) visit(id);

  return issues;
}
