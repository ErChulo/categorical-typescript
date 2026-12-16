/**
 * Reviewed assessment definitions for the M13 and M14 assessments (AMD-009, AMD-012, R-J14).
 *
 * An assessment has five parts. Each part names one or more verified bank items, a rubric whose
 * points add up to 20 and short exact-answer checks for deterministic facts. The bank item holds
 * the reference answer; the rubric holds self-check criteria. This module validates the shape
 * and the links, scores a reviewed part only from its exact-answer checks, and compares those
 * answers. It does not write questions, grade prose or read storage.
 */

import { z } from 'zod';
import type { BankItem } from './exerciseBank.ts';
import type { AttemptInput } from './grading.ts';
import { blueprintProblems, type AssessmentBlueprint } from './selector.ts';
import type { CourseModule } from './curriculum.ts';

export const ASSESSMENT_SCHEMA_VERSION = 1;
export const ASSESSMENT_PARTS_COUNT = 5;
export const RUBRIC_POINTS = 20;
export const FACT_ANSWER_MAX_LENGTH = 80;

const nonBlank = z.string().min(1).regex(/\S/, 'Needs a visible character.');
const localizedText = z
  .object({ en: nonBlank.max(4000), es: nonBlank.max(4000) })
  .strict();
const idPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const bankIdPattern = /^B-(?:TS|MA)\d{2}-\d{4}$/;

const blueprintSchema = z
  .object({
    id: nonBlank.max(64),
    version: z.number().int().min(1).max(999),
    count: z.number().int().min(1).max(20),
    objectives: z.array(z.string().regex(/^C-[A-Z0-9]+(?:-[A-Z0-9]+)*$/)).min(1),
    difficulties: z.array(z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6)])).min(1),
    codes: z.array(nonBlank.max(8)),
  })
  .strict();

const criterionSchema = z
  .object({
    id: z.string().regex(idPattern, 'Criterion id must look like counts-or-maps.'),
    points: z.number().int().min(1).max(RUBRIC_POINTS),
    text: localizedText,
  })
  .strict();

const checkSchema = z
  .object({
    id: z.string().regex(idPattern, 'Check id must look like ccc-first-count.'),
    prompt: localizedText,
    answers: z.array(nonBlank.max(FACT_ANSWER_MAX_LENGTH)).min(1).max(8),
  })
  .strict();

const partId = (example: string) =>
  z.string().regex(idPattern, `Part id must look like ${example}.`);

const partFields = {
  title: localizedText,
  prompt: localizedText,
  rubric: z.array(criterionSchema).min(3).max(6),
  checks: z.array(checkSchema).min(1).max(4),
};

const partSchema = z
  .object({
    id: partId('ccc-counts'),
    ...partFields,
    bankItemIds: z.array(z.string().regex(bankIdPattern)).min(1),
  })
  .strict();

const definitionSchema = z
  .object({
    version: z.literal(ASSESSMENT_SCHEMA_VERSION),
    moduleId: z.string().regex(/^M\d{2}$/, 'Module id must have the form MNN.'),
    status: z.enum(['draft', 'reviewed', 'blocked']),
    blueprint: blueprintSchema,
    parts: z.array(partSchema).length(ASSESSMENT_PARTS_COUNT),
  })
  .strict();

export const assessmentRegistrySchema = z
  .object({
    version: z.literal(ASSESSMENT_SCHEMA_VERSION),
    assessments: z.array(definitionSchema).min(1),
  })
  .strict();

export type AssessmentDefinition = z.infer<typeof definitionSchema>;
export type AssessmentPart = z.infer<typeof partSchema>;
export type RubricCriterion = z.infer<typeof criterionSchema>;
export type AssessmentCheck = z.infer<typeof checkSchema>;

export interface AssessmentParseError {
  readonly field: string;
  readonly message: string;
}

export type AssessmentParseResult =
  | { readonly ok: true; readonly assessments: readonly AssessmentDefinition[] }
  | { readonly ok: false; readonly errors: readonly AssessmentParseError[] };

export function parseAssessmentRegistry(raw: unknown): AssessmentParseResult {
  const parsed = assessmentRegistrySchema.safeParse(raw);
  if (parsed.success) return { ok: true, assessments: parsed.data.assessments };
  return {
    ok: false,
    errors: parsed.error.issues.map((issue) => ({
      field: issue.path.length === 0 ? 'root' : issue.path.join('.'),
      message: issue.message,
    })),
  };
}

export const CAPSTONE_ASSESSMENT_SCHEMA_VERSION = 1;

const capstonePartSchema = z
  .object({
    id: partId('domain-counts'),
    ...partFields,
  })
  .strict();

const capstoneDefinitionSchema = z
  .object({
    version: z.literal(CAPSTONE_ASSESSMENT_SCHEMA_VERSION),
    capstoneId: z.string().regex(/^[CD]\d{2}$/, 'Capstone id must have the form C01 or D01.'),
    status: z.enum(['draft', 'reviewed', 'blocked']),
    parts: z.array(capstonePartSchema).length(ASSESSMENT_PARTS_COUNT),
  })
  .strict();

export const capstoneAssessmentRegistrySchema = z
  .object({
    version: z.literal(CAPSTONE_ASSESSMENT_SCHEMA_VERSION),
    assessments: z.array(capstoneDefinitionSchema),
  })
  .strict();

export type CapstoneAssessmentDefinition = z.infer<typeof capstoneDefinitionSchema>;
export type CapstoneAssessmentPart = z.infer<typeof capstonePartSchema>;

export type CapstoneAssessmentParseResult =
  | { readonly ok: true; readonly assessments: readonly CapstoneAssessmentDefinition[] }
  | { readonly ok: false; readonly errors: readonly AssessmentParseError[] };

export function parseCapstoneAssessmentRegistry(raw: unknown): CapstoneAssessmentParseResult {
  const parsed = capstoneAssessmentRegistrySchema.safeParse(raw);
  if (parsed.success) return { ok: true, assessments: parsed.data.assessments };
  return {
    ok: false,
    errors: parsed.error.issues.map((issue) => ({
      field: issue.path.length === 0 ? 'root' : issue.path.join('.'),
      message: issue.message,
    })),
  };
}

/** Shared rubric and check rules for one assessment part. */
function partContentProblems(
  prefix: string,
  part: {
    readonly rubric: readonly RubricCriterion[];
    readonly checks: readonly AssessmentCheck[];
  },
  checkIds: Set<string>,
): string[] {
  const problems: string[] = [];
  const criterionIds = new Set<string>();
  let total = 0;
  for (const criterion of part.rubric) {
    if (criterionIds.has(criterion.id)) {
      problems.push(`${prefix}: criterion ${criterion.id} is listed twice.`);
    }
    criterionIds.add(criterion.id);
    total += criterion.points;
  }
  if (total !== RUBRIC_POINTS) {
    problems.push(`${prefix}: the rubric totals ${total}, not ${RUBRIC_POINTS}.`);
  }
  for (const check of part.checks) {
    if (checkIds.has(check.id)) {
      problems.push(`${prefix}: check ${check.id} is listed twice.`);
    }
    checkIds.add(check.id);
    const accepted = check.answers.map(normalizeFactAnswer);
    if (new Set(accepted).size !== accepted.length) {
      problems.push(`${prefix}: check ${check.id} lists an answer twice.`);
    }
  }
  return problems;
}

/** Every problem that stops a capstone assessment from being used, or an empty list. */
export function validateCapstoneAssessments(
  assessments: readonly CapstoneAssessmentDefinition[],
  capstones: readonly { readonly id: string }[],
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const assessment of assessments) {
    if (seen.has(assessment.capstoneId)) {
      problems.push(`${assessment.capstoneId} has more than one capstone assessment.`);
    }
    seen.add(assessment.capstoneId);
    if (!capstones.some((capstone) => capstone.id === assessment.capstoneId)) {
      problems.push(`${assessment.capstoneId} is not a curriculum capstone.`);
      continue;
    }
    if (assessment.parts.length !== ASSESSMENT_PARTS_COUNT) {
      problems.push(
        `${assessment.capstoneId}: expected ${ASSESSMENT_PARTS_COUNT} parts, found ${assessment.parts.length}.`,
      );
    }

    const partIds = new Set<string>();
    const checkIds = new Set<string>();
    for (const part of assessment.parts) {
      const prefix = `${assessment.capstoneId}/${part.id}`;
      if (partIds.has(part.id)) {
        problems.push(`${prefix}: part ${part.id} is listed twice.`);
      }
      partIds.add(part.id);
      problems.push(...partContentProblems(prefix, part, checkIds));
    }
  }
  return problems;
}

export interface AssessmentContext {
  readonly modules: readonly CourseModule[];
  readonly lessonIds: readonly string[];
  readonly conceptIds: readonly string[];
  readonly bankItems: readonly BankItem[];
}

/** Every problem that stops an assessment from being used, or an empty list. */
export function validateAssessments(
  assessments: readonly AssessmentDefinition[],
  context: AssessmentContext,
): string[] {
  const problems: string[] = [];
  const seenModules = new Set<string>();

  for (const assessment of assessments) {
    if (seenModules.has(assessment.moduleId)) {
      problems.push(`${assessment.moduleId} has more than one assessment.`);
    }
    seenModules.add(assessment.moduleId);

    const module = context.modules.find((item) => item.id === assessment.moduleId);
    if (module === undefined) {
      problems.push(`${assessment.moduleId} is not a curriculum module.`);
      continue;
    }
    const uniqueBankItems = new Set(assessment.parts.flatMap((part) => part.bankItemIds));
    if (assessment.blueprint.count !== uniqueBankItems.size) {
      problems.push(
        `${assessment.moduleId}: the blueprint asks for ${assessment.blueprint.count} items but the parts use ${uniqueBankItems.size}.`,
      );
    }
    for (const problem of blueprintProblems(assessment.blueprint as AssessmentBlueprint)) {
      problems.push(`${assessment.moduleId}: ${problem}`);
    }

    const partIds = new Set<string>();
    const checkIds = new Set<string>();
    const usedBankItems = new Set<string>();
    const coveredObjectives = new Set<string>();

    for (const part of assessment.parts) {
      if (partIds.has(part.id)) problems.push(`${assessment.moduleId}: part ${part.id} is listed twice.`);
      partIds.add(part.id);

      problems.push(
        ...partContentProblems(`${assessment.moduleId}/${part.id}`, part, checkIds),
      );

      for (const bankItemId of part.bankItemIds) {
        const item = context.bankItems.find((candidate) => candidate.id === bankItemId);
        if (item === undefined) {
          problems.push(`${assessment.moduleId}/${part.id}: bank item ${bankItemId} does not exist.`);
          continue;
        }
        usedBankItems.add(item.id);
        if (item.provenance.reviewStatus !== 'verified') {
          problems.push(`${assessment.moduleId}/${part.id}: bank item ${bankItemId} is not verified.`);
        }
        if (!item.lessonId.startsWith(`${assessment.moduleId}.`)) {
          problems.push(`${assessment.moduleId}/${part.id}: ${bankItemId} belongs to ${item.lessonId}.`);
        }
        for (const conceptId of item.conceptIds) {
          if (!context.conceptIds.includes(conceptId)) {
            problems.push(`${assessment.moduleId}/${part.id}: ${bankItemId} names unknown concept ${conceptId}.`);
          }
          if (assessment.blueprint.objectives.includes(conceptId)) coveredObjectives.add(conceptId);
        }
      }
    }

    for (const objective of assessment.blueprint.objectives) {
      if (!coveredObjectives.has(objective)) {
        problems.push(`${assessment.moduleId}: no part covers the objective ${objective}.`);
      }
    }

    const moduleBankItems = context.bankItems.filter((item) => item.lessonId.startsWith(`${assessment.moduleId}.`));
    for (const item of moduleBankItems) {
      if (!usedBankItems.has(item.id)) {
        problems.push(`${assessment.moduleId}: bank item ${item.id} is not used by a part.`);
      }
    }

    if (assessment.status === 'reviewed' && assessment.parts.some((part) => part.bankItemIds.length === 0)) {
      problems.push(`${assessment.moduleId}: a reviewed part needs at least one bank item.`);
    }
    if (!context.lessonIds.some((id) => id.startsWith(`${assessment.moduleId}.`))) {
      problems.push(`${assessment.moduleId}: no authored lesson exists for this assessment.`);
    }
  }

  return problems;
}

/** Fold case, outer space and repeated space so a short answer compares as text. */
export function normalizeFactAnswer(value: string): string {
  return value.trim().toLocaleLowerCase('en').replace(/\s+/g, ' ');
}

export interface FactCheckResult {
  readonly partId: string;
  readonly checkId: string;
  readonly correct: boolean;
  readonly blank: boolean;
}

export interface GradedPart {
  readonly id: string;
  readonly checks: readonly AssessmentCheck[];
}

/** Check every exact-answer question against its accepted answers, in assessment order. */
export function gradeFactChecks(
  parts: readonly GradedPart[],
  responses: Readonly<Record<string, string>>,
): FactCheckResult[] {
  const results: FactCheckResult[] = [];
  for (const part of parts) {
    for (const check of part.checks) {
      const given = normalizeFactAnswer(responses[check.id] ?? '');
      const correct = check.answers.some((answer) => normalizeFactAnswer(answer) === given);
      results.push({ partId: part.id, checkId: check.id, correct, blank: given === '' });
    }
  }
  return results;
}

function criticalErrorLines(checks: readonly FactCheckResult[]): string[] {
  return checks
    .filter((result) => !result.correct)
    .map((result) =>
      `Part ${result.partId}, check ${result.checkId}: ${result.blank ? 'no answer' : 'wrong answer'}.`,
    );
}

/**
 * Critical-error lines for every blank or wrong exact answer. Passing these to `gradeAttempt`
 * blocks a pass.
 */
export function factCheckErrors(
  parts: readonly GradedPart[],
  responses: Readonly<Record<string, string>>,
): string[] {
  return criticalErrorLines(gradeFactChecks(parts, responses));
}

export interface ReviewedPartGrade {
  readonly part: string;
  /** 20 only when every exact-answer check in the part is correct; otherwise 0. */
  readonly points: number;
  readonly correctChecks: number;
  readonly totalChecks: number;
}

export interface ReviewedAssessmentGrade {
  readonly scores: readonly ReviewedPartGrade[];
  readonly criticalErrors: readonly string[];
  /** Sum of the part scores, 0 to 100. */
  readonly score: number;
  readonly correctChecks: number;
  readonly totalChecks: number;
}

/**
 * Grade a reviewed assessment from its exact-answer checks only. A part scores 20 points only
 * when every check in that part is correct; otherwise it scores 0. Rubric checkboxes are a
 * self-check guide and never add points. A blank or wrong check also yields a critical error.
 */
export function gradeReviewedAssessment(
  parts: readonly GradedPart[],
  responses: Readonly<Record<string, string>>,
): ReviewedAssessmentGrade {
  const checks = gradeFactChecks(parts, responses);
  const scores = parts.map((part): ReviewedPartGrade => {
    const own = checks.filter((result) => result.partId === part.id);
    const correctChecks = own.filter((result) => result.correct).length;
    const totalChecks = own.length;
    const points = totalChecks > 0 && correctChecks === totalChecks ? RUBRIC_POINTS : 0;
    return { part: part.id, points, correctChecks, totalChecks };
  });
  const criticalErrors = criticalErrorLines(checks);
  return {
    scores,
    criticalErrors,
    score: scores.reduce((sum, part) => sum + part.points, 0),
    correctChecks: checks.filter((result) => result.correct).length,
    totalChecks: checks.length,
  };
}

/**
 * Replace any caller-supplied reviewed scores and critical errors with a fresh grade from the
 * exact answers. Evidence stays with its part id; unknown or missing evidence stays empty so
 * the missing-evidence rule still blocks a pass.
 */
export function reviewedAttemptInput(
  assessment: { readonly parts: readonly GradedPart[] },
  input: AttemptInput,
  responses: Readonly<Record<string, string>>,
): AttemptInput {
  const grade = gradeReviewedAssessment(assessment.parts, responses);
  const evidence = new Map(input.scores.map((score) => [score.part, score.evidence] as const));
  return {
    ...input,
    scores: assessment.parts.map((part, index) => ({
      part: part.id,
      points: grade.scores[index]?.points ?? 0,
      evidence: evidence.get(part.id) ?? '',
    })),
    criticalErrors: grade.criticalErrors,
  };
}
