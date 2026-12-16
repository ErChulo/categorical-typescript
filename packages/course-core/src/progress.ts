/**
 * Progress rules. Pure functions: no clock, no storage, no DOM.
 * The caller passes the current time as an ISO string.
 */

import type { ChapterCycle, CourseRun, RunAttempt } from './courseRun.ts';
import { authoredLessons, type CourseModule } from './curriculum.ts';
import type { Attempt } from './grading.ts';
import {
  progressMutationError,
  validateImportedProgress,
  type ProgressImportContext,
  type ProgressValidationOptions,
} from './importValidation.ts';
import { PROGRESS_SCHEMA_VERSION } from './schema.ts';

/**
 * Version 4 adds capstone attempt history and nullable capstone passes. A capstone pass needs a
 * reviewed capstone assessment and a stored passing capstone attempt; version 3 added course
 * runs, chapter cycles, run attempts and capstone passes (AMD-012, AMD-013).
 */
export { PROGRESS_SCHEMA_VERSION, authoredLessons };

export type Language = 'en' | 'es';
export type Theme = 'dark' | 'light';

export const PROGRESS_STATES = [
  'LOCKED',
  'AVAILABLE',
  'IN_PROGRESS',
  'REVIEW_REQUIRED',
  'PASSED',
] as const;

export type ProgressState = (typeof PROGRESS_STATES)[number];

export interface ModuleProgress {
  readonly lessonsCompleted: readonly string[];
  /** Set only when a reviewed assessment passed with complete lessons and prerequisites. */
  readonly passedAt: string | null;
  /** Graded attempts, oldest first. Kept by every progress change. */
  readonly attempts: readonly Attempt[];
}

export interface CapstoneProgress {
  /** Set only through the reviewed capstone gate with a passing attempt and valid evidence. */
  readonly passedAt: string | null;
  readonly evidence: string;
  /** Graded capstone attempts, oldest first. Kept by every progress change. */
  readonly attempts: readonly Attempt[];
}

export interface ProgressRecord {
  readonly schemaVersion: number;
  readonly courseRevision: string;
  readonly language: Language;
  readonly theme: Theme;
  readonly modules: Readonly<Record<string, ModuleProgress>>;
  /** One run is active; archived runs stay for history. */
  readonly activeRunId: string | null;
  readonly runs: readonly CourseRun[];
  readonly chapterCycles: readonly ChapterCycle[];
  readonly runAttempts: readonly RunAttempt[];
  /** Required capstone passes, checked by `courseComplete`. */
  readonly capstones: Readonly<Record<string, CapstoneProgress>>;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type ProgressUpdate =
  | { readonly ok: true; readonly record: ProgressRecord }
  | { readonly ok: false; readonly error: string };

export function createEmptyRecord(
  courseRevision: string,
  now: string,
  language: Language = 'en',
  theme: Theme = 'dark',
): ProgressRecord {
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    courseRevision,
    language,
    theme,
    modules: {},
    activeRunId: null,
    runs: [],
    chapterCycles: [],
    runAttempts: [],
    capstones: {},
    createdAt: now,
    updatedAt: now,
  };
}

function moduleRecord(record: ProgressRecord, moduleId: string): ModuleProgress {
  return record.modules[moduleId] ?? { lessonsCompleted: [], passedAt: null, attempts: [] };
}

function validatedCandidate(
  candidate: ProgressRecord,
  context: ProgressImportContext,
  options: ProgressValidationOptions = {},
): ProgressUpdate {
  const checked = validateImportedProgress(candidate, context, options);
  if (!checked.ok) return { ok: false, error: progressMutationError(checked.error) };
  return { ok: true, record: checked.record };
}

/** The stored attempt history for one module, oldest first. */
export function attemptsFor(record: ProgressRecord, moduleId: string): readonly Attempt[] {
  return moduleRecord(record, moduleId).attempts;
}

/** The stored capstone attempt history, oldest first. */
export function capstoneAttemptsFor(
  record: ProgressRecord,
  capstoneId: string,
): readonly Attempt[] {
  return record.capstones[capstoneId]?.attempts ?? [];
}

/**
 * Append one graded capstone attempt after full integrity validation. The capstone gate requires
 * a reviewed capstone assessment, passed prerequisites and a valid attempt history. A passing
 * attempt may wait for its pass evidence until `markCapstonePassed`.
 */
export function addCapstoneAttempt(
  record: ProgressRecord,
  capstoneId: string,
  attempt: Attempt,
  now: string,
  context: ProgressImportContext,
): ProgressUpdate {
  const own: CapstoneProgress = record.capstones[capstoneId] ?? {
    passedAt: null,
    evidence: '',
    attempts: [],
  };
  const candidate: ProgressRecord = {
    ...record,
    capstones: {
      ...record.capstones,
      [capstoneId]: { ...own, attempts: [...own.attempts, attempt] },
    },
    updatedAt: now,
  };
  return validatedCandidate(candidate, context, { allowPendingPass: true });
}

/**
 * Append one graded attempt after full integrity validation. The candidate must still be a
 * record the app could store: a valid graded attempt, unused variant, no attempt after a pass,
 * passed prerequisites and a reviewed assessment for a reviewed-score shape. A passing attempt
 * may stay pending until `markModulePassed` reconciles it with complete lessons.
 */
export function addAttempt(
  record: ProgressRecord,
  moduleId: string,
  attempt: Attempt,
  now: string,
  context: ProgressImportContext,
): ProgressUpdate {
  const own = moduleRecord(record, moduleId);
  const candidate: ProgressRecord = {
    ...record,
    modules: {
      ...record.modules,
      [moduleId]: { ...own, attempts: [...own.attempts, attempt] },
    },
    updatedAt: now,
  };
  return validatedCandidate(candidate, context, { allowPendingPass: true });
}

/**
 * The only place that decides a module state from only the module map. Read-only callers
 * outside the progress provider, such as the preview gate, use this form.
 */
export function deriveModuleStatusFromMap(
  modules: Readonly<Record<string, ModuleProgress>>,
  module: CourseModule,
  allModules: readonly CourseModule[] = [],
): ProgressState {
  const own = modules[module.id];
  const byId = new Map(allModules.map((item) => [item.id, item] as const));
  const visiting = new Set<string>();

  const passed = (id: string): boolean => {
    if (modules[id]?.passedAt == null) return false;
    const definition = byId.get(id);
    if (definition === undefined) return true;
    if (visiting.has(id)) return false;
    visiting.add(id);
    const chainPassed = definition.prerequisites.every((prerequisiteId) => passed(prerequisiteId));
    visiting.delete(id);
    return chainPassed;
  };

  const prerequisitesPassed = module.prerequisites.every((id) => passed(id));
  if (!prerequisitesPassed) return 'LOCKED';
  if (own?.passedAt != null) return 'PASSED';

  if ((own?.lessonsCompleted.length ?? 0) > 0) return 'IN_PROGRESS';
  return 'AVAILABLE';
}

/**
 * The only place that decides a module state.
 * A pass needs assessment evidence, so nothing becomes PASSED by finishing lessons.
 */
export function deriveModuleStatus(
  record: ProgressRecord,
  module: CourseModule,
  allModules: readonly CourseModule[],
): ProgressState {
  return deriveModuleStatusFromMap(record.modules, module, allModules);
}

export function lessonProgress(
  record: ProgressRecord,
  module: CourseModule,
): { readonly done: number; readonly required: number; readonly ratio: number } {
  const required = authoredLessons(module);
  const completed = new Set(moduleRecord(record, module.id).lessonsCompleted);
  const done = required.filter((id) => completed.has(id)).length;
  const ratio = required.length === 0 ? 0 : done / required.length;
  return { done, required: required.length, ratio };
}

export interface NextModuleStep {
  readonly module: CourseModule;
  readonly state: 'AVAILABLE' | 'IN_PROGRESS';
  /** First written lesson that is not complete, or null when all written lessons are done. */
  readonly lessonId: string | null;
}

/**
 * Pick the last open module that still has written work. Modules with no written lessons
 * are skipped, even when their prerequisites are passed. A module with all written lessons
 * done remains eligible only when it has a reviewed assessment, because that assessment is
 * the next step. Returns null when no written module remains.
 */
export function nextModuleStep(
  record: ProgressRecord,
  modules: readonly CourseModule[],
  reviewedModuleIds: readonly string[] = [],
): NextModuleStep | null {
  const reviewed = new Set(reviewedModuleIds);
  for (let index = modules.length - 1; index >= 0; index -= 1) {
    const module = modules[index];
    if (module === undefined) continue;
    const state = deriveModuleStatus(record, module, modules);
    if (state !== 'AVAILABLE' && state !== 'IN_PROGRESS') continue;
    const written = authoredLessons(module);
    if (written.length === 0) continue;
    const completed = new Set(moduleRecord(record, module.id).lessonsCompleted);
    const lessonId = written.find((id) => !completed.has(id)) ?? null;
    if (lessonId === null && !reviewed.has(module.id)) continue;
    return { module, state, lessonId };
  }
  return null;
}

export function markLessonComplete(
  record: ProgressRecord,
  module: CourseModule,
  lessonId: string,
  now: string,
  context: ProgressImportContext,
): ProgressUpdate {
  const lesson = module.lessons.find((item) => item.id === lessonId);
  if (lesson === undefined) {
    return { ok: false, error: `Unknown lesson ${lessonId} in module ${module.id}.` };
  }
  if (!lesson.authored) {
    return { ok: false, error: `Lesson ${lessonId} has no content yet.` };
  }

  const own = moduleRecord(record, module.id);
  const lessonsCompleted = own.lessonsCompleted.includes(lessonId)
    ? own.lessonsCompleted
    : [...own.lessonsCompleted, lessonId];
  const candidate: ProgressRecord = {
    ...record,
    modules: {
      ...record.modules,
      [module.id]: { ...own, lessonsCompleted },
    },
    updatedAt: now,
  };
  return validatedCandidate(candidate, context, { allowPendingPass: true });
}

function sameAttempt(left: Attempt, right: Attempt): boolean {
  if (
    left.assessmentId !== right.assessmentId ||
    left.at !== right.at ||
    left.variant !== right.variant ||
    left.hintsUsed !== right.hintsUsed ||
    left.score !== right.score ||
    left.maxScore !== right.maxScore ||
    left.status !== right.status ||
    left.passed !== right.passed
  ) {
    return false;
  }
  if (
    left.criticalErrors.length !== right.criticalErrors.length ||
    left.reasons.length !== right.reasons.length ||
    left.scores.length !== right.scores.length
  ) {
    return false;
  }
  return (
    left.criticalErrors.every((value, index) => value === right.criticalErrors[index]) &&
    left.reasons.every((value, index) => value === right.reasons[index]) &&
    left.scores.every((score, index) => {
      const other = right.scores[index];
      return (
        other !== undefined &&
        score.part === other.part &&
        score.points === other.points &&
        score.evidence === other.evidence
      );
    })
  );
}

/**
 * Store a module pass, but only after the full progress-integrity rules accept the candidate.
 * The module needs a reviewed assessment, a matching passing attempt already in its history,
 * complete authored lessons, passed prerequisites, and a pass date at or after the attempt.
 * A failed, partial or invented attempt leaves the record unchanged. The first pass time is kept.
 */
export function markModulePassed(
  record: ProgressRecord,
  module: CourseModule,
  attempt: Attempt,
  now: string,
  context: ProgressImportContext,
): ProgressUpdate {
  const own = moduleRecord(record, module.id);
  const missingPrerequisites = module.prerequisites.filter(
    (id) => record.modules[id]?.passedAt == null,
  );
  if (missingPrerequisites.length > 0) {
    return {
      ok: false,
      error: `Module ${module.id} needs these prerequisites passed first: ${missingPrerequisites.join(', ')}.`,
    };
  }
  const missing = authoredLessons(module).filter((id) => !own.lessonsCompleted.includes(id));
  if (missing.length > 0) {
    return { ok: false, error: `Module ${module.id} needs these lessons first: ${missing.join(', ')}.` };
  }
  if (!attempt.passed) {
    return { ok: false, error: `The attempt did not pass: ${attempt.score}/${attempt.maxScore}.` };
  }
  if (attempt.assessmentId !== module.id) {
    return { ok: false, error: `Attempt ${attempt.assessmentId} does not belong to module ${module.id}.` };
  }
  const assessment = context.assessments.find((item) => item.moduleId === module.id);
  if (assessment?.status !== 'reviewed') {
    return { ok: false, error: `Module ${module.id} has no reviewed assessment.` };
  }
  if (!own.attempts.some((stored) => sameAttempt(stored, attempt))) {
    return {
      ok: false,
      error: `Attempt ${attempt.assessmentId} is not in the stored history for ${module.id}.`,
    };
  }

  const candidate: ProgressRecord =
    own.passedAt !== null
      ? record
      : {
          ...record,
          modules: {
            ...record.modules,
            [module.id]: { ...own, passedAt: now },
          },
          updatedAt: now,
        };
  return validatedCandidate(candidate, context);
}

/**
 * Store a capstone pass once through the shared capstone gate. The context must contain the
 * capstone definition and a reviewed capstone assessment; the record must hold a passing
 * capstone attempt for that capstone. Prerequisites, pass date order (record creation,
 * prerequisite passes and the passing attempt), evidence limits and the full candidate record
 * all come from `validateImportedProgress`, which reads `capstoneGateProblems`. Pre-validation
 * allows a pending passing attempt so the evidence can be supplied now; the final candidate
 * must pass strict validation. The first pass time and evidence are kept.
 */
export function markCapstonePassed(
  record: ProgressRecord,
  capstoneId: string,
  evidence: string,
  now: string,
  context: ProgressImportContext,
): ProgressUpdate {
  if (!context.capstones.some((item) => item.id === capstoneId)) {
    return { ok: false, error: `Unknown capstone ${capstoneId}.` };
  }
  const recordChecked = validateImportedProgress(record, context, { allowPendingPass: true });
  if (!recordChecked.ok) {
    return { ok: false, error: progressMutationError(recordChecked.error) };
  }
  const own: CapstoneProgress = recordChecked.record.capstones[capstoneId] ?? {
    passedAt: null,
    evidence: '',
    attempts: [],
  };
  const candidate: ProgressRecord =
    own.passedAt !== null
      ? recordChecked.record
      : {
          ...recordChecked.record,
          capstones: {
            ...recordChecked.record.capstones,
            [capstoneId]: { ...own, passedAt: now, evidence },
          },
          updatedAt: now,
        };
  return validatedCandidate(candidate, context);
}

export function resetLessonProgress(record: ProgressRecord, now: string): ProgressRecord {
  return { ...record, modules: {}, capstones: {}, activeRunId: null, updatedAt: now };
}

/** Add a run and make it the active one. A run id is never replaced silently. */
export function addRun(
  record: ProgressRecord,
  run: CourseRun,
  now: string,
  context: ProgressImportContext,
): ProgressUpdate {
  if (record.runs.some((item) => item.id === run.id)) {
    return { ok: false, error: `Run ${run.id} is already stored.` };
  }
  const candidate: ProgressRecord = {
    ...record,
    runs: [...record.runs, run],
    activeRunId: run.id,
    updatedAt: now,
  };
  return validatedCandidate(candidate, context);
}

/** Add one chapter cycle. Cycle ids are unique inside a run record. */
export function addChapterCycle(
  record: ProgressRecord,
  cycle: ChapterCycle,
  now: string,
  context: ProgressImportContext,
): ProgressUpdate {
  if (record.chapterCycles.some((item) => item.id === cycle.id)) {
    return { ok: false, error: `Cycle ${cycle.id} is already stored.` };
  }
  const candidate: ProgressRecord = {
    ...record,
    chapterCycles: [...record.chapterCycles, cycle],
    updatedAt: now,
  };
  return validatedCandidate(candidate, context);
}

/** Add one attempt, with the assignment that was drawn before it was shown. */
export function addRunAttempt(
  record: ProgressRecord,
  attempt: RunAttempt,
  now: string,
  context: ProgressImportContext,
): ProgressUpdate {
  if (record.runAttempts.some((item) => item.id === attempt.id)) {
    return { ok: false, error: `Attempt ${attempt.id} is already stored.` };
  }
  const candidate: ProgressRecord = {
    ...record,
    runAttempts: [...record.runAttempts, attempt],
    updatedAt: now,
  };
  return validatedCandidate(candidate, context);
}

/** Replace one stored run, for example to archive it. */
export function replaceRun(
  record: ProgressRecord,
  run: CourseRun,
  now: string,
  context: ProgressImportContext,
): ProgressUpdate {
  if (!record.runs.some((item) => item.id === run.id)) {
    return { ok: false, error: `Run ${run.id} is not stored.` };
  }
  const candidate: ProgressRecord = {
    ...record,
    runs: record.runs.map((item) => (item.id === run.id ? run : item)),
    activeRunId: run.archivedAt === null ? run.id : null,
    updatedAt: now,
  };
  return validatedCandidate(candidate, context);
}

export function withLanguage(record: ProgressRecord, language: Language): ProgressRecord {
  return { ...record, language };
}

export function withTheme(record: ProgressRecord, theme: Theme): ProgressRecord {
  return { ...record, theme };
}

/** Share of modules with assessment evidence. Lessons alone do not count. */
export function courseProgress(
  record: ProgressRecord,
  allModules: readonly CourseModule[],
): { readonly passed: number; readonly total: number; readonly ratio: number } {
  const passed = allModules.filter((module) => moduleRecord(record, module.id).passedAt !== null).length;
  const total = allModules.length;
  return { passed, total, ratio: total === 0 ? 0 : passed / total };
}
