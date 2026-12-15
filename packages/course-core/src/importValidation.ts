/**
 * Semantic validation for an imported progress file.
 *
 * The Zod schema checks shape only. This module checks that the record could have been
 * produced by the app: the course revision matches, every module and lesson exists, every
 * attempt agrees with its parts and status, a pass has a reviewed assessment, a passing
 * attempt, all authored lessons and passed prerequisites, and capstone and run records are
 * sound. Pure: no browser, no storage, no clock.
 */

import { RUBRIC_POINTS, type AssessmentDefinition } from './assessment.ts';
import { makeCycleId, validateRunState } from './courseRun.ts';
import type { Capstone, CourseModule } from './curriculum.ts';
import { MAX_SCORE, gradeAttempt, type Attempt } from './grading.ts';
import { authoredLessons, type ModuleProgress, type ProgressRecord } from './progress.ts';
import { PROGRESS_SCHEMA_VERSION } from './progress.ts';

export interface ProgressImportContext {
  readonly modules: readonly CourseModule[];
  readonly assessments: readonly AssessmentDefinition[];
  readonly capstones: readonly Capstone[];
  readonly courseRevision: string;
  readonly bankItemIds: readonly string[];
}

export type ProgressImportResult =
  | { readonly ok: true; readonly record: ProgressRecord }
  | { readonly ok: false; readonly error: string };

const validDate = (value: string): boolean => Number.isFinite(Date.parse(value));
const blank = (value: string): boolean => value.trim() === '';

const sameStrings = (left: readonly string[], right: readonly string[]): boolean =>
  left.length === right.length && left.every((value, index) => value === right[index]);

const reviewedErrorPattern =
  /^Part ([a-z][a-z0-9]*(?:-[a-z0-9]+)*), check ([a-z][a-z0-9]*(?:-[a-z0-9]+)*): (?:no answer|wrong answer)\.$/;

function validateAttempt(
  moduleId: string,
  attempt: Attempt,
  index: number,
  assessment: AssessmentDefinition | undefined,
  problems: string[],
): void {
  const at = `${moduleId}.attempts.${index}`;
  if (attempt.assessmentId !== moduleId) {
    problems.push(`${at} belongs to ${attempt.assessmentId}, not ${moduleId}.`);
  }
  if (attempt.variant !== index + 1) {
    problems.push(`${at} has variant ${attempt.variant}, not ${index + 1}.`);
  }
  if (!validDate(attempt.at)) problems.push(`${at} has an invalid date.`);

  const partIds = new Set<string>();
  for (const score of attempt.scores) {
    if (partIds.has(score.part)) problems.push(`${at} scores part ${score.part} twice.`);
    partIds.add(score.part);
  }

  const total = attempt.scores.reduce((sum, part) => sum + part.points, 0);
  if (attempt.score !== total) {
    problems.push(`${at} has score ${attempt.score} but its parts total ${total}.`);
  }
  if (attempt.maxScore !== MAX_SCORE) {
    problems.push(`${at} has maxScore ${attempt.maxScore}, not ${MAX_SCORE}.`);
  }
  if (new Set(attempt.criticalErrors).size !== attempt.criticalErrors.length) {
    problems.push(`${at} lists a critical error twice.`);
  }
  if (attempt.criticalErrors.some((error) => blank(error))) {
    problems.push(`${at} has an empty critical error.`);
  }

  const graded = gradeAttempt({
    assessmentId: attempt.assessmentId,
    at: attempt.at,
    variant: attempt.variant,
    hintsUsed: attempt.hintsUsed,
    scores: attempt.scores,
    criticalErrors: attempt.criticalErrors,
  });
  if (!graded.ok) {
    problems.push(`${at} is not a valid graded attempt: ${graded.error}`);
  } else {
    const expected = graded.attempt;
    if (attempt.status !== expected.status) {
      problems.push(
        `${at} has status ${attempt.status}, but its evidence, errors and score give ${expected.status}.`,
      );
    }
    if (attempt.passed !== (expected.status === 'PASSED')) {
      problems.push(`${at} has passed=${String(attempt.passed)}, but its status is ${expected.status}.`);
    }
    if (!sameStrings(attempt.reasons, expected.reasons)) {
      problems.push(`${at} has reasons that do not match its graded outcome.`);
    }
  }

  if (assessment?.status !== 'reviewed') return;

  const expectedParts = assessment.parts.map((part) => part.id);
  if (
    partIds.size !== expectedParts.length ||
    expectedParts.some((partId) => !partIds.has(partId))
  ) {
    problems.push(`${at} does not score the five parts of the reviewed ${moduleId} assessment.`);
  }
  if (attempt.scores.some((part) => part.points !== 0 && part.points !== RUBRIC_POINTS)) {
    problems.push(`${at} scores a reviewed part at a value other than 0 or ${RUBRIC_POINTS}.`);
  }
  const allFull = attempt.scores.every((part) => part.points === RUBRIC_POINTS);
  const hasZero = attempt.scores.some((part) => part.points === 0);
  const checkOrder = new Map<string, number>();
  const partChecks = new Map<string, Set<string>>();
  let order = 0;
  for (const part of assessment.parts) {
    partChecks.set(part.id, new Set(part.checks.map((check) => check.id)));
    for (const check of part.checks) {
      checkOrder.set(`${part.id}\u0000${check.id}`, order);
      order += 1;
    }
  }
  const checkCount = order;
  const seenErrors = new Set<string>();
  const errorCounts = new Map<string, number>();
  let lastOrder = -1;
  let orderReported = false;
  for (const error of attempt.criticalErrors) {
    const match = reviewedErrorPattern.exec(error);
    if (match === null) {
      problems.push(`${at} lists a critical error that is not a reviewed check message: ${error}`);
      continue;
    }
    const partId = match[1]!;
    const checkId = match[2]!;
    if (!partChecks.get(partId)?.has(checkId)) {
      problems.push(`${at} lists a critical error for unknown check ${partId}/${checkId}.`);
      continue;
    }
    const key = `${partId}\u0000${checkId}`;
    if (seenErrors.has(key)) {
      problems.push(`${at} lists check ${partId}/${checkId} as a critical error twice.`);
      continue;
    }
    seenErrors.add(key);
    const currentOrder = checkOrder.get(key) ?? -1;
    if (currentOrder <= lastOrder) {
      if (!orderReported) {
        problems.push(`${at} lists critical errors out of assessment order.`);
        orderReported = true;
      }
    } else {
      lastOrder = currentOrder;
    }
    errorCounts.set(partId, (errorCounts.get(partId) ?? 0) + 1);
  }
  if (allFull && attempt.criticalErrors.length > 0) {
    problems.push(`${at} scores every part full but lists a critical error.`);
  }
  if (hasZero && attempt.criticalErrors.length === 0) {
    problems.push(`${at} has a zero-point part but lists no critical error.`);
  }
  if (attempt.criticalErrors.length > checkCount) {
    problems.push(`${at} lists more critical errors than the assessment has exact checks.`);
  }
  for (const score of attempt.scores) {
    const count = errorCounts.get(score.part) ?? 0;
    if (!allFull && score.points === RUBRIC_POINTS && count > 0) {
      problems.push(`${at} scores part ${score.part} full but lists a critical error for it.`);
    }
    if (attempt.criticalErrors.length > 0 && score.points === 0 && count === 0) {
      problems.push(`${at} has a zero-point part ${score.part} but no critical error for it.`);
    }
  }
}

function validateModule(
  moduleId: string,
  progress: ModuleProgress,
  module: CourseModule | undefined,
  assessment: AssessmentDefinition | undefined,
  record: ProgressRecord,
  problems: string[],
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

  const variants = new Set<number>();
  let passedSeen = false;
  let previousAt: number | null = null;
  for (const [index, attempt] of progress.attempts.entries()) {
    validateAttempt(moduleId, attempt, index, assessment, problems);
    if (variants.has(attempt.variant)) {
      problems.push(`${moduleId} uses variant ${attempt.variant} more than once.`);
    }
    variants.add(attempt.variant);
    if (validDate(attempt.at)) {
      const time = Date.parse(attempt.at);
      if (previousAt !== null && time < previousAt) {
        problems.push(`${moduleId} stores its attempts out of time order.`);
      }
      previousAt = time;
    }
    if (passedSeen) problems.push(`${moduleId} stores an attempt after a passing attempt.`);
    if (attempt.passed) passedSeen = true;
  }

  if (
    progress.attempts.length > 0 &&
    module.prerequisites.some((id) => record.modules[id]?.passedAt == null)
  ) {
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
      const missing = [...authored].filter((lessonId) => !completed.has(lessonId));
      if (missing.length > 0) {
        problems.push(`${moduleId} is marked passed but is missing lessons: ${missing.join(', ')}.`);
      }
      const missingPrerequisites = module.prerequisites.filter(
        (id) => record.modules[id]?.passedAt == null,
      );
      if (missingPrerequisites.length > 0) {
        problems.push(
          `${moduleId} is marked passed but needs prerequisites passed: ${missingPrerequisites.join(', ')}.`,
        );
      }
    }
  } else if (assessment?.status === 'reviewed' && passing.length > 0) {
    const lessonsDone = [...authored].every((lessonId) => completed.has(lessonId));
    const prerequisitesDone = module.prerequisites.every(
      (id) => record.modules[id]?.passedAt != null,
    );
    if (lessonsDone && prerequisitesDone) {
      problems.push(`${moduleId} has a passing attempt and complete lessons but no pass record.`);
    }
  }
}

/** Every semantic problem in an imported record, in deterministic order. */
export function progressImportProblems(
  record: ProgressRecord,
  context: ProgressImportContext,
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
    );
  }

  const capstones = new Map(context.capstones.map((capstone) => [capstone.id, capstone] as const));
  for (const capstoneId of Object.keys(record.capstones).sort()) {
    const capstone = record.capstones[capstoneId]!;
    if (!capstones.has(capstoneId)) problems.push(`Unknown capstone ${capstoneId}.`);
    if (!validDate(capstone.passedAt)) {
      problems.push(`Capstone ${capstoneId} has an invalid pass date.`);
    }
    if (blank(capstone.evidence)) {
      problems.push(`Capstone ${capstoneId} has no evidence.`);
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
      if (
        attempt.assignment.blueprintId !== assessment.blueprint.id ||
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

/** Accept an imported record only when it has no semantic problem. */
export function validateImportedProgress(
  record: ProgressRecord,
  context: ProgressImportContext,
): ProgressImportResult {
  const problems = progressImportProblems(record, context);
  if (problems.length > 0) {
    return { ok: false, error: `Progress file rejected: ${problems[0]}` };
  }
  return { ok: true, record };
}
