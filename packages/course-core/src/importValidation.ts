/**
 * Semantic validation for an imported progress file.
 *
 * The Zod schema checks shape only. This module checks that the record could have been
 * produced by the app: the course revision matches, every module and lesson exists, every
 * attempt agrees with its parts and status, a module pass has a reviewed assessment, a passing
 * attempt, its lessons (except those that a later release added) and passed prerequisites, and
 * capstone and run records are sound. Every capstone check comes from the one shared capstone
 * gate. Pure: no browser, no storage, no clock.
 */

import type { AssessmentDefinition, CapstoneAssessmentDefinition } from './assessment.ts';
import { attemptHistoryProblems, validDate } from './attemptValidation.ts';
import { capstoneGateProblems } from './capstone.ts';
import { makeCycleId, validateRunState } from './courseRun.ts';
import {
  authoredLessons,
  chapterResetScope,
  LESSONS_ADDED_LATER,
  type Capstone,
  type CourseModule,
} from './curriculum.ts';
import { EARLIER_ATTEMPTS } from './grading.ts';
import type { ModuleProgress, ProgressRecord } from './progress.ts';
import { PROGRESS_SCHEMA_VERSION, progressRecordSchema } from './schema.ts';

export interface ProgressImportContext {
  readonly modules: readonly CourseModule[];
  readonly assessments: readonly AssessmentDefinition[];
  readonly capstones: readonly Capstone[];
  /** Reviewed capstone assessment definitions. Empty until a capstone assessment is reviewed. */
  readonly capstoneAssessments: readonly CapstoneAssessmentDefinition[];
  readonly courseRevision: string;
  readonly bankItemIds: readonly string[];
}

export type ProgressImportResult =
  | { readonly ok: true; readonly record: ProgressRecord }
  | { readonly ok: false; readonly error: string };

export interface ProgressValidationOptions {
  /** Internal transitions may hold a valid passing attempt until its pass transition runs. */
  readonly allowPendingPass?: boolean;
}

/** The lessons that a stored pass needs. A lesson from a later release does not cancel a pass. */
const missingForPass = (authored: ReadonlySet<string>, completed: ReadonlySet<string>): string[] =>
  [...authored].filter((id) => !completed.has(id) && !LESSONS_ADDED_LATER.includes(id));

function validateModule(
  moduleId: string,
  progress: ModuleProgress,
  module: CourseModule | undefined,
  assessment: AssessmentDefinition | undefined,
  record: ProgressRecord,
  problems: string[],
  allowPendingPass: boolean,
): void {
  if (module === undefined) {
    problems.push(`Unknown module ${moduleId}.`);
    return;
  }

  const authored = new Set(authoredLessons(module));
  const completed = new Set<string>();
  for (const lessonId of progress.lessonsCompleted) {
    if (completed.has(lessonId)) problems.push(`${moduleId} lists lesson ${lessonId} twice.`);
    completed.add(lessonId);
    if (!authored.has(lessonId)) {
      problems.push(`${moduleId} lists ${lessonId}, which is not an authored lesson of that module.`);
    }
  }
  // Prerequisites are advice for lessons, so a completed lesson needs no pass (ADR 0027).
  const needed = record.waivedPrerequisites.includes(moduleId)
    ? []
    : module.prerequisites.filter((id) => record.modules[id]?.passedAt == null);

  attemptHistoryProblems(moduleId, progress.attempts, assessment, problems, 'module');

  if (progress.attempts.length > 0 && needed.length > 0) {
    problems.push(`${moduleId} has attempts while a prerequisite is not passed.`);
  }

  const passing = progress.attempts.filter((attempt) => attempt.passed);
  if (progress.passedAt !== null) {
    if (!validDate(progress.passedAt)) problems.push(`${moduleId} has an invalid pass date.`);
    if (assessment?.status !== 'reviewed') {
      problems.push(`${moduleId} is marked passed, but it has no reviewed assessment.`);
    } else {
      if (passing.length === 0) {
        problems.push(`${moduleId} is marked passed without a passing attempt.`);
      } else {
        const lastPass = passing[passing.length - 1]!;
        if (
          validDate(lastPass.at) &&
          validDate(progress.passedAt) &&
          Date.parse(progress.passedAt) < Date.parse(lastPass.at)
        ) {
          problems.push(`${moduleId} has a pass date before its passing attempt.`);
        }
      }
      const missing = missingForPass(authored, completed);
      if (missing.length > 0) {
        problems.push(`${moduleId} is marked passed but is missing lessons: ${missing.join(', ')}.`);
      }
      if (needed.length > 0) {
        problems.push(
          `${moduleId} is marked passed but needs prerequisites passed: ${needed.join(', ')}.`,
        );
      }
    }
  } else if (
    !allowPendingPass &&
    assessment?.status === 'reviewed' &&
    passing.length > 0
  ) {
    const lessonsDone = [...authored].every((lessonId) => completed.has(lessonId));
    if (lessonsDone && needed.length === 0) {
      problems.push(`${moduleId} has a passing attempt and complete lessons but no pass record.`);
    }
  }
}

/** Every semantic problem in an imported record, in deterministic order. */
export function progressImportProblems(
  record: ProgressRecord,
  context: ProgressImportContext,
  options: ProgressValidationOptions = {},
): string[] {
  const problems: string[] = [];
  if (record.schemaVersion !== PROGRESS_SCHEMA_VERSION) {
    problems.push(`Schema version ${record.schemaVersion} is not supported.`);
  }
  if (record.courseRevision !== context.courseRevision) {
    problems.push(
      `Course revision ${record.courseRevision} does not match this course (${context.courseRevision}).`,
    );
  }
  if (!validDate(record.createdAt)) problems.push('The record has an invalid creation date.');
  if (!validDate(record.updatedAt)) problems.push('The record has an invalid update date.');
  if (
    validDate(record.createdAt) &&
    validDate(record.updatedAt) &&
    Date.parse(record.updatedAt) < Date.parse(record.createdAt)
  ) {
    problems.push('The record was updated before it was created.');
  }

  const modules = new Map(context.modules.map((module) => [module.id, module] as const));
  const assessments = new Map(
    context.assessments.map((assessment) => [assessment.moduleId, assessment] as const),
  );
  for (const moduleId of Object.keys(record.modules).sort()) {
    validateModule(
      moduleId,
      record.modules[moduleId]!,
      modules.get(moduleId),
      assessments.get(moduleId),
      record,
      problems,
      options.allowPendingPass === true,
    );
  }

  for (const moduleId of [
    ...record.waivedPrerequisites,
    ...Object.keys(record.earlierPractice).sort(),
  ]) {
    if (!modules.has(moduleId)) problems.push(`Unknown module ${moduleId}.`);
  }

  const capstones = new Map(context.capstones.map((capstone) => [capstone.id, capstone] as const));
  const capstoneAssessments = new Map(
    context.capstoneAssessments.map(
      (assessment) => [assessment.capstoneId, assessment] as const,
    ),
  );
  for (const capstoneId of Object.keys(record.capstones).sort()) {
    const progress = record.capstones[capstoneId]!;
    problems.push(
      ...capstoneGateProblems(
        record,
        capstoneId,
        progress,
        capstones.get(capstoneId),
        capstoneAssessments.get(capstoneId),
        { allowPendingPass: options.allowPendingPass === true },
      ),
    );
  }

  // Archived entries are history: they need no current prerequisites, but every lesson,
  // attempt, pass and evidence must match the authored course and assessment rules.
  for (const entry of record.archived) {
    if (!validDate(entry.at)) {
      problems.push('An archived progress entry has an invalid date.');
    } else if (
      validDate(record.createdAt) &&
      Date.parse(entry.at) < Date.parse(record.createdAt)
    ) {
      problems.push('An archived progress entry is dated before the record was created.');
    }
    if (entry.kind === 'chapter-reset') {
      if (!modules.has(entry.chapterId)) {
        problems.push(`Archived progress names unknown chapter ${entry.chapterId}.`);
      }
    } else {
      const run = record.runs.find((item) => item.id === entry.runId);
      if (run === undefined) {
        problems.push(`Archived progress names unknown run ${entry.runId}.`);
      } else if (run.archivedAt === null) {
        problems.push(`Archived progress names run ${entry.runId}, which is not archived.`);
      }
    }
    const resetChapter =
      entry.kind === 'chapter-reset' && modules.has(entry.chapterId) ? entry.chapterId : null;
    const resetScope =
      resetChapter === null
        ? null
        : chapterResetScope(context.modules, context.capstones, resetChapter);
    const scopedModules = new Set(resetScope?.modules ?? []);
    const scopedCapstones = new Set(resetScope?.capstones ?? []);
    for (const moduleId of Object.keys(entry.modules).sort()) {
      const progress = entry.modules[moduleId]!;
      const module = modules.get(moduleId);
      if (module === undefined) {
        problems.push(`Archived progress names unknown module ${moduleId}.`);
        continue;
      }
      if (resetChapter !== null && !scopedModules.has(moduleId)) {
        problems.push(
          `Archived progress for chapter ${resetChapter} includes module ${moduleId}, which is outside that chapter's reset scope.`,
        );
      }
      const authored = new Set(authoredLessons(module));
      const completed = new Set<string>();
      for (const lessonId of progress.lessonsCompleted) {
        if (completed.has(lessonId)) {
          problems.push(`Archived ${moduleId} lists lesson ${lessonId} twice.`);
        }
        completed.add(lessonId);
        if (!authored.has(lessonId)) {
          problems.push(
            `Archived ${moduleId} lists ${lessonId}, which is not an authored lesson of that module.`,
          );
        }
      }
      attemptHistoryProblems(moduleId, progress.attempts, assessments.get(moduleId), problems, 'module');
      if (progress.passedAt !== null) {
        if (!validDate(progress.passedAt)) {
          problems.push(`Archived ${moduleId} has an invalid pass date.`);
        }
        if (assessments.get(moduleId)?.status !== 'reviewed') {
          problems.push(`Archived ${moduleId} is marked passed, but it has no reviewed assessment.`);
        }
        const passing = progress.attempts.filter((attempt) => attempt.passed);
        if (passing.length === 0) {
          problems.push(`Archived ${moduleId} is marked passed without a passing attempt.`);
        } else {
          const lastPass = passing[passing.length - 1]!;
          if (
            validDate(lastPass.at) &&
            validDate(progress.passedAt) &&
            Date.parse(progress.passedAt) < Date.parse(lastPass.at)
          ) {
            problems.push(`Archived ${moduleId} has a pass date before its passing attempt.`);
          }
        }
        const missing = missingForPass(authored, completed);
        if (missing.length > 0) {
          problems.push(
            `Archived ${moduleId} is marked passed but is missing lessons: ${missing.join(', ')}.`,
          );
        }
      }
    }
    for (const capstoneId of Object.keys(entry.capstones).sort()) {
      const progress = entry.capstones[capstoneId]!;
      if (!capstones.has(capstoneId)) {
        problems.push(`Archived progress names unknown capstone ${capstoneId}.`);
        continue;
      }
      if (resetChapter !== null && !scopedCapstones.has(capstoneId)) {
        problems.push(
          `Archived progress for chapter ${resetChapter} includes capstone ${capstoneId}, which is outside that chapter's reset scope.`,
        );
      }
      attemptHistoryProblems(
        capstoneId,
        progress.attempts,
        capstoneAssessments.get(capstoneId),
        problems,
        'capstone',
      );
      if (progress.passedAt !== null) {
        if (!validDate(progress.passedAt)) {
          problems.push(`Archived capstone ${capstoneId} has an invalid pass date.`);
        }
        if (capstoneAssessments.get(capstoneId)?.status !== 'reviewed') {
          problems.push(
            `Archived capstone ${capstoneId} is marked passed, but it has no reviewed capstone assessment.`,
          );
        }
        const passing = progress.attempts.filter((attempt) => attempt.passed);
        if (passing.length === 0) {
          problems.push(`Archived capstone ${capstoneId} is marked passed without a passing attempt.`);
        } else {
          const lastPass = passing[passing.length - 1]!;
          if (
            validDate(lastPass.at) &&
            validDate(progress.passedAt) &&
            Date.parse(progress.passedAt) < Date.parse(lastPass.at)
          ) {
            problems.push(
              `Archived capstone ${capstoneId} has a pass date before its passing attempt.`,
            );
          }
        }
        if (progress.evidence.trim() === '') {
          problems.push(`Archived capstone ${capstoneId} is marked passed without evidence.`);
        }
      }
    }
  }

  for (const problem of validateRunState({
    activeRunId: record.activeRunId,
    runs: record.runs,
    cycles: record.chapterCycles,
    attempts: record.runAttempts,
  })) {
    problems.push(`Run record: ${problem}`);
  }
  for (const run of record.runs) {
    if (run.courseRevision !== record.courseRevision) {
      problems.push(`Run ${run.id} belongs to course revision ${run.courseRevision}.`);
    }
    if (!validDate(run.startedAt)) problems.push(`Run ${run.id} has an invalid start date.`);
    if (
      run.completedAt !== null &&
      (!validDate(run.completedAt) ||
        (validDate(run.startedAt) && Date.parse(run.completedAt) < Date.parse(run.startedAt)))
    ) {
      problems.push(`Run ${run.id} has an invalid completion date.`);
    }
    if (
      run.archivedAt !== null &&
      (!validDate(run.archivedAt) ||
        (validDate(run.startedAt) && Date.parse(run.archivedAt) < Date.parse(run.startedAt)))
    ) {
      problems.push(`Run ${run.id} has an invalid archive date.`);
    }
    if (
      run.completedAt !== null &&
      run.archivedAt !== null &&
      validDate(run.completedAt) &&
      validDate(run.archivedAt) &&
      Date.parse(run.archivedAt) < Date.parse(run.completedAt)
    ) {
      problems.push(`Run ${run.id} was archived before it completed.`);
    }
  }
  for (const cycle of record.chapterCycles) {
    if (!validDate(cycle.startedAt)) {
      problems.push(`Cycle ${cycle.id} has an invalid start date.`);
    }
    if (
      cycle.resetAt !== null &&
      (!validDate(cycle.resetAt) ||
        (validDate(cycle.startedAt) && Date.parse(cycle.resetAt) < Date.parse(cycle.startedAt)))
    ) {
      problems.push(`Cycle ${cycle.id} has an invalid reset date.`);
    }
  }
  const bankItems = new Set(context.bankItemIds);
  const runs = new Map(record.runs.map((run) => [run.id, run] as const));
  const cycles = new Map(record.chapterCycles.map((cycle) => [cycle.id, cycle] as const));
  for (const cycle of record.chapterCycles) {
    if (!modules.has(cycle.chapterId)) {
      problems.push(`Cycle ${cycle.id} names unknown chapter ${cycle.chapterId}.`);
    }
    if (cycle.id !== makeCycleId(cycle.chapterId, cycle.cycle)) {
      problems.push(`Cycle ${cycle.id} does not match chapter ${cycle.chapterId} and cycle ${cycle.cycle}.`);
    }
  }
  for (const attempt of record.runAttempts) {
    if (!validDate(attempt.startedAt)) {
      problems.push(`Run attempt ${attempt.id} has an invalid start date.`);
    }
    if (!validDate(attempt.assignment.chosenAt)) {
      problems.push(`Run attempt ${attempt.id} has an invalid assignment date.`);
    }
    if (
      attempt.submittedAt !== null &&
      (!validDate(attempt.submittedAt) ||
        (validDate(attempt.startedAt) &&
          Date.parse(attempt.submittedAt) < Date.parse(attempt.startedAt)))
    ) {
      problems.push(`Run attempt ${attempt.id} has an invalid submission date.`);
    }
    if (!modules.has(attempt.chapterId)) {
      problems.push(`Run attempt ${attempt.id} names unknown chapter ${attempt.chapterId}.`);
    }
    if (!modules.has(attempt.assessmentId)) {
      problems.push(`Run attempt ${attempt.id} names unknown assessment ${attempt.assessmentId}.`);
    }
    const run = runs.get(attempt.runId);
    if (
      run !== undefined &&
      run.archivedAt !== null &&
      validDate(run.archivedAt) &&
      validDate(attempt.startedAt) &&
      Date.parse(attempt.startedAt) >= Date.parse(run.archivedAt)
    ) {
      problems.push(`Run attempt ${attempt.id} started after its run was archived.`);
    }
    const cycle = cycles.get(attempt.cycleId);
    if (
      attempt.assessmentId !== attempt.chapterId ||
      (cycle !== undefined &&
        (cycle.chapterId !== attempt.chapterId || cycle.chapterId !== attempt.assessmentId))
    ) {
      problems.push(`Run attempt ${attempt.id} does not match its chapter and cycle.`);
    }
    if (cycle !== undefined) {
      if (
        validDate(cycle.startedAt) &&
        validDate(attempt.startedAt) &&
        Date.parse(attempt.startedAt) < Date.parse(cycle.startedAt)
      ) {
        problems.push(`Run attempt ${attempt.id} started before its cycle.`);
      }
      if (
        cycle.resetAt !== null &&
        validDate(cycle.resetAt) &&
        validDate(attempt.startedAt) &&
        Date.parse(attempt.startedAt) >= Date.parse(cycle.resetAt)
      ) {
        problems.push(`Run attempt ${attempt.id} started after its cycle was reset.`);
      }
    }
    if (
      validDate(attempt.assignment.chosenAt) &&
      validDate(attempt.startedAt) &&
      Date.parse(attempt.assignment.chosenAt) > Date.parse(attempt.startedAt)
    ) {
      problems.push(`Run attempt ${attempt.id} chose its assignment after it started.`);
    }
    const assessment = assessments.get(attempt.chapterId);
    let assessmentItems: Set<string> | undefined;
    if (assessment !== undefined) {
      assessmentItems = new Set(assessment.parts.flatMap((part) => part.bankItemIds));
      const expectedBlueprintId =
        attempt.purpose === 'practice'
          ? `${assessment.blueprint.id}-practice`
          : assessment.blueprint.id;
      if (
        attempt.assignment.blueprintId !== expectedBlueprintId ||
        attempt.assignment.blueprintVersion !== assessment.blueprint.version
      ) {
        problems.push(
          `Run attempt ${attempt.id} assignment blueprint does not match ${attempt.chapterId}.`,
        );
      }
    }
    for (const itemId of attempt.assignment.itemIds) {
      if (!bankItems.has(itemId)) {
        problems.push(`Run attempt ${attempt.id} assigns unknown bank item ${itemId}.`);
      } else if (assessmentItems !== undefined && !assessmentItems.has(itemId)) {
        problems.push(
          `Run attempt ${attempt.id} assigns ${itemId}, which is not in the ${attempt.chapterId} assessment bank.`,
        );
      }
    }
  }

  return problems;
}

/** Clean a validation message for a write function called from inside the app. */
export function progressMutationError(error: string): string {
  const semanticPrefix = 'Progress file rejected: ';
  if (error.startsWith(semanticPrefix)) return error.slice(semanticPrefix.length);
  const shapePrefix = 'Progress file rejected at ';
  if (error.startsWith(shapePrefix)) {
    return `Invalid progress record at ${error.slice(shapePrefix.length)}`;
  }
  return error;
}

/** Accept a record only when it has a valid shape and no semantic problem. */
export function validateImportedProgress(
  record: ProgressRecord,
  context: ProgressImportContext,
  options: ProgressValidationOptions = {},
): ProgressImportResult {
  const shape = progressRecordSchema.safeParse(record);
  if (!shape.success) {
    const first = shape.error.issues[0];
    const where = first === undefined ? 'root' : first.path.join('.') || 'root';
    const message = first === undefined ? 'invalid shape' : first.message;
    return { ok: false, error: `Progress file rejected at ${where}: ${message}.` };
  }
  const problems = progressImportProblems(shape.data, context, options);
  if (problems.length > 0) {
    return { ok: false, error: `Progress file rejected: ${problems[0]}` };
  }
  return { ok: true, record: shape.data };
}

/**
 * Reference answers stay hidden until the record passes integrity checks, the reviewed
 * assessment exists, the module is not locked by prerequisites, and the history passed or
 * holds the three attempts of the earlier rule. Invalid or forged records keep them hidden.
 */
export function referenceAnswersUnlocked(
  record: ProgressRecord,
  module: CourseModule,
  assessment: AssessmentDefinition | undefined,
  context: ProgressImportContext,
): boolean {
  if (assessment?.status !== 'reviewed') return false;
  if (
    !record.waivedPrerequisites.includes(module.id) &&
    module.prerequisites.some((id) => record.modules[id]?.passedAt == null)
  ) {
    return false;
  }
  if (!validateImportedProgress(record, context).ok) return false;
  const history = record.modules[module.id]?.attempts ?? [];
  return history.some((attempt) => attempt.passed) || history.length >= EARLIER_ATTEMPTS;
}
