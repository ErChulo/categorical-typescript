/**
 * Progress rules. Pure functions: no clock, no storage, no DOM.
 * The caller passes the current time as an ISO string.
 */

import {
  MAX_RUNS,
  archiveRun,
  makeRunAttemptId,
  nextCycleNumber,
  nextRunId,
  resetChapterCycle,
  startChapterCycle,
  startAttempt,
  startRun,
  submitAttempt as submitStoredAttempt,
  type ChapterCycle,
  type CourseRun,
  type RunAttempt,
  type RunPurpose,
  type RunResult,
} from './courseRun.ts';
import {
  selectAssignment,
  toAssignmentSnapshot,
  type AssessmentBlueprint,
  type SelectableItem,
  type SelectionFailure,
} from './selector.ts';
import {
  authoredLessons,
  chapterResetScope,
  writtenModules,
  type Capstone,
  type CourseModule,
} from './curriculum.ts';
import type { Attempt } from './grading.ts';
import {
  progressMutationError,
  validateImportedProgress,
  type ProgressImportContext,
  type ProgressValidationOptions,
} from './importValidation.ts';
import {
  MAX_ARCHIVED_PROGRESS,
  MAX_IMPORT_BYTES,
  PROGRESS_SCHEMA_VERSION,
  serializeProgress,
} from './schema.ts';

/**
 * Version 9 adds the missed and confirmed questions of an attempt (ADR 0031). Version 8 adds the theme `system`. Version 7 adds waived prerequisites and earlier practice, so progress from before ADR 0027
 * still loads. Version 6 adds explicit chapter and run ids to archived progress entries. Version 5 added
 * archived module and capstone progress for chapter resets and course restarts. Version 4 added
 * capstone attempt history and nullable capstone passes. A capstone pass needs a reviewed
 * capstone assessment and a stored passing capstone attempt; version 3 added course runs,
 * chapter cycles, run attempts and capstone passes (AMD-012, AMD-013).
 */
export { PROGRESS_SCHEMA_VERSION, authoredLessons, writtenModules };

export type Language = 'en' | 'es';
/** `system` follows the setting of the device. */
export type Theme = 'system' | 'dark' | 'light';

export const PROGRESS_STATES = [
  'ROADMAP',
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

interface ArchivedProgressBase {
  readonly at: string;
  readonly modules: Readonly<Record<string, ModuleProgress>>;
  readonly capstones: Readonly<Record<string, CapstoneProgress>>;
}

export type ArchivedProgress =
  | (ArchivedProgressBase & {
      /** Why the progress left current mastery. */
      readonly kind: 'chapter-reset';
      readonly chapterId: string;
      readonly runId: null;
    })
  | (ArchivedProgressBase & {
      /** Why the progress left current mastery. */
      readonly kind: 'course-restart';
      readonly chapterId: null;
      readonly runId: string;
    });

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
  /** Historical progress kept when a chapter reset or a course restart clears current mastery. */
  readonly archived: readonly ArchivedProgress[];
  /**
   * Modules with work from an older course revision that had no such prerequisite. The new
   * prerequisite does not apply to them.
   */
  readonly waivedPrerequisites: readonly string[];
  /** Self-marked practice from before a module had an assessment. History only: it passes nothing. */
  readonly earlierPractice: Readonly<Record<string, readonly Attempt[]>>;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type ProgressUpdate =
  | { readonly ok: true; readonly record: ProgressRecord }
  | { readonly ok: false; readonly error: string };

export type OpenRunAttemptErrorCode =
  | SelectionFailure
  | 'invalid-record'
  | 'no-active-run'
  | 'no-assessment'
  | 'locked-module';

export interface OpenRunAttemptRequest {
  readonly assessmentId: string;
  readonly purpose: RunPurpose;
  readonly blueprint: AssessmentBlueprint;
  readonly items: readonly SelectableItem[];
  readonly bankVersion: number;
  readonly mastery: readonly string[];
  readonly at: string;
  /** Practice only: draw a new set even when an open practice attempt exists. */
  readonly fresh?: boolean;
}

export type OpenRunAttemptResult =
  | {
      readonly ok: true;
      readonly record: ProgressRecord;
      readonly attempt: RunAttempt;
      /** True when the open attempt was restored unchanged instead of drawing a new set. */
      readonly reused: boolean;
    }
  | {
      readonly ok: false;
      readonly error: string;
      readonly code: OpenRunAttemptErrorCode;
      readonly detail?: string;
      readonly eligible?: number;
      readonly missingObjectives?: readonly string[];
    };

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
    archived: [],
    waivedPrerequisites: [],
    earlierPractice: {},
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

/** A validated candidate that can still load and save: at most the 1 MB import limit. */
function sizedCandidate(candidate: ProgressRecord, context: ProgressImportContext): ProgressUpdate {
  const checked = validatedCandidate(candidate, context);
  if (!checked.ok) return checked;
  if (serializeProgress(checked.record).length > MAX_IMPORT_BYTES) {
    return {
      ok: false,
      error: 'The updated progress record would exceed the 1 MB import limit. Export it first.',
    };
  }
  return checked;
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

/** The course graph of one learner: a waived module has no prerequisite. */
export function modulesFor(
  record: ProgressRecord,
  modules: readonly CourseModule[],
): readonly CourseModule[] {
  if (record.waivedPrerequisites.length === 0) return modules;
  return modules.map((module) =>
    record.waivedPrerequisites.includes(module.id) ? { ...module, prerequisites: [] } : module,
  );
}

/**
 * The prerequisites that still block an assessment or a pass of this module. They never block a
 * lesson. A waived module has none.
 */
export function missingPrerequisites(
  record: ProgressRecord,
  module: CourseModule,
): readonly string[] {
  return modulesFor(record, [module]).flatMap((item) =>
    item.prerequisites.filter((id) => record.modules[id]?.passedAt == null),
  );
}

/**
 * The only place that decides a module state. Every written lesson is open, so no module is
 * LOCKED; `missingPrerequisites` tells what the assessment still needs. A module with no written
 * lesson is on the roadmap. A pass needs assessment evidence and a passed prerequisite chain, so
 * nothing becomes PASSED by finishing lessons.
 */
export function deriveModuleStatus(
  record: ProgressRecord,
  module: CourseModule,
  allModules: readonly CourseModule[],
): ProgressState {
  if (authoredLessons(module).length === 0) return 'ROADMAP';
  const byId = new Map(
    modulesFor(record, [...allModules, module]).map((item) => [item.id, item] as const),
  );
  const passed = (id: string, visiting: readonly string[]): boolean =>
    record.modules[id]?.passedAt != null &&
    !visiting.includes(id) &&
    (byId.get(id)?.prerequisites ?? []).every((needed) => passed(needed, [...visiting, id]));
  if (passed(module.id, [])) return 'PASSED';
  const own = record.modules[module.id];
  const started = (own?.lessonsCompleted.length ?? 0) > 0 || (own?.attempts.length ?? 0) > 0;
  return started ? 'IN_PROGRESS' : 'AVAILABLE';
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
 * Pick the first written module, in course order, that is not passed. Its first incomplete
 * lesson is the next step. When all its lessons are done, the next step is its assessment.
 * Returns null when every written module is passed.
 */
export function nextModuleStep(
  record: ProgressRecord,
  modules: readonly CourseModule[],
): NextModuleStep | null {
  for (const module of writtenModules(modules)) {
    const state = deriveModuleStatus(record, module, modules);
    if (state !== 'AVAILABLE' && state !== 'IN_PROGRESS') continue;
    const completed = new Set(moduleRecord(record, module.id).lessonsCompleted);
    const lessonId = authoredLessons(module).find((id) => !completed.has(id)) ?? null;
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

/**
 * Take back one lesson mark. A passed module keeps its marks, because the pass needs them; a
 * chapter reset is the way to start such a module again.
 */
export function markLessonIncomplete(
  record: ProgressRecord,
  module: CourseModule,
  lessonId: string,
  now: string,
  context: ProgressImportContext,
): ProgressUpdate {
  const own = moduleRecord(record, module.id);
  if (!own.lessonsCompleted.includes(lessonId)) {
    return { ok: false, error: `Lesson ${lessonId} is not marked complete.` };
  }
  if (own.passedAt !== null) {
    return { ok: false, error: `Module ${module.id} is passed. Reset the chapter to start again.` };
  }
  const candidate: ProgressRecord = {
    ...record,
    modules: {
      ...record.modules,
      [module.id]: {
        ...own,
        lessonsCompleted: own.lessonsCompleted.filter((id) => id !== lessonId),
      },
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
  const sameList = (a: readonly string[] | undefined, b: readonly string[] | undefined): boolean =>
    JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  if (!sameList(left.missed, right.missed) || !sameList(left.confirmed, right.confirmed)) return false;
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
  const needed = missingPrerequisites(record, module);
  if (needed.length > 0) {
    return {
      ok: false,
      error: `Module ${module.id} needs these prerequisites passed first: ${needed.join(', ')}.`,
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

/**
 * Open the selector assignment for one reviewed assessment or practice attempt
 * (AMD-012 §2, §3, §5, §8; G32.01, G32.03, G32.08, G32.09, G32.10, G32.14).
 *
 * An open assessment attempt is restored unchanged, so a reload resumes the same items. A
 * practice set is restored too unless `fresh` is true. A new attempt draws from the stored run
 * seed, the open chapter cycle, the next attempt id, the mastery snapshot, the seen items and
 * the submitted items. The drawn snapshot is stored before the attempt is shown. If the bank
 * cannot meet the blueprint, nothing is written and the exact failure is returned.
 */
export function openRunAttempt(
  record: ProgressRecord,
  request: OpenRunAttemptRequest,
  context: ProgressImportContext,
): OpenRunAttemptResult {
  const checked = validateImportedProgress(record, context);
  if (!checked.ok) {
    return {
      ok: false,
      code: 'invalid-record',
      error: progressMutationError(checked.error),
      detail: checked.error,
    };
  }
  const current = checked.record;
  const run = current.runs.find((item) => item.id === current.activeRunId);
  if (run === undefined || run.archivedAt !== null) {
    return { ok: false, code: 'no-active-run', error: 'An assignment needs an active course run.' };
  }
  const module = context.modules.find((item) => item.id === request.assessmentId);
  if (module === undefined) {
    return {
      ok: false,
      code: 'no-assessment',
      error: `Module ${request.assessmentId} is not in the curriculum.`,
    };
  }
  if (missingPrerequisites(current, module).length > 0) {
    return {
      ok: false,
      code: 'locked-module',
      error: `Module ${request.assessmentId} is locked.`,
    };
  }
  const assessment = context.assessments.find(
    (item) => item.moduleId === request.assessmentId && item.status === 'reviewed',
  );
  if (assessment === undefined) {
    return {
      ok: false,
      code: 'no-assessment',
      error: `Module ${request.assessmentId} has no reviewed assessment.`,
    };
  }

  let base = current;
  let cycle = [...current.chapterCycles]
    .reverse()
    .find((item) => item.chapterId === request.assessmentId && item.resetAt === null);
  if (cycle === undefined) {
    const startedCycle = startChapterCycle({
      chapterId: request.assessmentId,
      cycle: nextCycleNumber(current.chapterCycles, request.assessmentId),
      at: request.at,
    });
    if (!startedCycle.ok) {
      return { ok: false, code: 'invalid-record', error: startedCycle.error };
    }
    const withCycle = addChapterCycle(current, startedCycle.value, request.at, context);
    if (!withCycle.ok) {
      return { ok: false, code: 'invalid-record', error: withCycle.error };
    }
    base = withCycle.record;
    cycle = startedCycle.value;
  }

  const matching = base.runAttempts.filter(
    (item) =>
      item.runId === run.id &&
      item.cycleId === cycle.id &&
      item.assessmentId === request.assessmentId &&
      item.purpose === request.purpose &&
      item.assignment.blueprintId === request.blueprint.id,
  );
  const open = [...matching].reverse().find((item) => item.submittedAt === null);
  if (open !== undefined && !(request.purpose === 'practice' && request.fresh === true)) {
    return { ok: true, record: base, attempt: open, reused: true };
  }

  const attemptNumber = matching.reduce((highest, item) => Math.max(highest, item.attemptNumber), 0) + 1;
  const attemptId = makeRunAttemptId(
    request.assessmentId,
    cycle.cycle,
    request.purpose,
    attemptNumber,
  );
  const exposure = current.runAttempts.flatMap((item) => item.assignment.itemIds);
  const attempted = current.runAttempts
    .filter((item) => item.submittedAt !== null)
    .flatMap((item) => item.assignment.itemIds);
  const selection = selectAssignment({
    items: request.items,
    runSeed: run.seed,
    chapterId: request.assessmentId,
    cycleId: cycle.id,
    attemptId,
    purpose: request.purpose,
    blueprint: request.blueprint,
    mastery: request.mastery,
    exposure,
    attempted,
    bankVersion: request.bankVersion,
  });
  if (!selection.ok) {
    return {
      ok: false,
      code: selection.code,
      error: selection.detail,
      detail: selection.detail,
      eligible: selection.eligible,
      missingObjectives: selection.missingObjectives,
    };
  }
  const started = startAttempt({
    id: attemptId,
    run,
    cycle,
    assessmentId: request.assessmentId,
    purpose: request.purpose,
    attemptNumber,
    assignment: toAssignmentSnapshot(selection.selection, request.at),
    at: request.at,
  });
  if (!started.ok) {
    return { ok: false, code: 'invalid-record', error: started.error };
  }
  const added = addRunAttempt(base, started.value, request.at, context);
  if (!added.ok) {
    return { ok: false, code: 'invalid-record', error: added.error };
  }
  return { ok: true, record: added.record, attempt: started.value, reused: false };
}

/**
 * Close one open run attempt when its graded submission is stored. The first submission time is
 * kept. This is idempotent for an already closed attempt. A pending reviewed pass is allowed
 * because module-pass reconciliation may happen in the next step.
 */
export function closeRunAttempt(
  record: ProgressRecord,
  attemptId: string,
  at: string,
  context: ProgressImportContext,
): ProgressUpdate {
  const checked = validateImportedProgress(record, context, { allowPendingPass: true });
  if (!checked.ok) return { ok: false, error: progressMutationError(checked.error) };
  const current = checked.record;
  const existing = current.runAttempts.find((item) => item.id === attemptId);
  if (existing === undefined) {
    return { ok: false, error: `Attempt ${attemptId} is not stored.` };
  }
  if (existing.submittedAt !== null) return { ok: true, record: current };
  const candidate: ProgressRecord = {
    ...current,
    runAttempts: current.runAttempts.map((item) =>
      item.id === attemptId ? submitStoredAttempt(item, at) : item,
    ),
    updatedAt: at,
  };
  return sizedCandidate(candidate, context);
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

function pickEntries<T>(
  source: Readonly<Record<string, T>>,
  ids: readonly string[],
): Record<string, T> {
  const picked: Record<string, T> = {};
  for (const id of ids) {
    const value = source[id];
    if (value !== undefined) picked[id] = value;
  }
  return picked;
}

function omitEntries<T>(
  source: Readonly<Record<string, T>>,
  ids: readonly string[],
): Record<string, T> {
  const dropped = new Set(ids);
  const kept: Record<string, T> = {};
  for (const [id, value] of Object.entries(source)) {
    if (!dropped.has(id)) kept[id] = value;
  }
  return kept;
}

/** One shared run-creation step for first start and restart. */
function nextRun(
  current: ProgressRecord,
  input: { readonly seed: string; readonly at: string },
): RunResult<CourseRun> {
  if (current.runs.length >= MAX_RUNS) {
    return { ok: false, error: `A record holds at most ${MAX_RUNS} runs.` };
  }
  return startRun({
    id: nextRunId(current.runs),
    seed: input.seed,
    courseRevision: current.courseRevision,
    at: input.at,
  });
}

/**
 * Make sure the record has an active run. An open active run is returned unchanged, so opening
 * or refreshing the app resumes it (AMD-012 §2). With no active run, a new run takes the next
 * free id and the caller's seed. The candidate is validated before it is returned.
 */
export function ensureCourseRun(
  record: ProgressRecord,
  input: { readonly seed: string; readonly at: string },
  context: ProgressImportContext,
): ProgressUpdate {
  const checked = validateImportedProgress(record, context);
  if (!checked.ok) return { ok: false, error: progressMutationError(checked.error) };
  const current = checked.record;
  if (current.activeRunId !== null) return { ok: true, record: current };
  const started = nextRun(current, input);
  if (!started.ok) return { ok: false, error: started.error };
  const candidate: ProgressRecord = {
    ...current,
    runs: [...current.runs, started.value],
    activeRunId: started.value.id,
    updatedAt: input.at,
  };
  return validatedCandidate(candidate, context);
}

/**
 * Restart the course (AMD-012 §2, §8, G32.12). The active run is archived, a new run takes the
 * next id and the caller's seed, and current module and capstone progress is archived before it
 * is cleared. Run history, chapter cycles, run attempts, language and theme stay. Code drafts and
 * projects live in a separate store and are not touched.
 */
export function restartCourseRun(
  record: ProgressRecord,
  input: { readonly seed: string; readonly at: string },
  context: ProgressImportContext,
): ProgressUpdate {
  const checked = validateImportedProgress(record, context);
  if (!checked.ok) return { ok: false, error: progressMutationError(checked.error) };
  const current = checked.record;
  const active = current.runs.find((run) => run.id === current.activeRunId);
  if (active === undefined) {
    return { ok: false, error: 'A course restart needs an active course run.' };
  }
  const started = nextRun(current, input);
  if (!started.ok) return { ok: false, error: started.error };

  const archivedRuns = current.runs.map((run) =>
    run.id === active.id ? archiveRun(run, input.at) : run,
  );
  // The old run is closed; its open chapter cycles close with it.
  const cycles = current.chapterCycles.map((cycle) =>
    cycle.resetAt === null ? resetChapterCycle(cycle, input.at) : cycle,
  );
  const hasProgress =
    Object.keys(current.modules).length > 0 || Object.keys(current.capstones).length > 0;
  const archived = hasProgress
    ? [
        ...current.archived,
        {
          kind: 'course-restart' as const,
          at: input.at,
          chapterId: null,
          runId: active.id,
          modules: current.modules,
          capstones: current.capstones,
        },
      ].slice(-MAX_ARCHIVED_PROGRESS)
    : current.archived;
  const candidate: ProgressRecord = {
    ...current,
    runs: [...archivedRuns, started.value],
    activeRunId: started.value.id,
    chapterCycles: cycles,
    modules: {},
    capstones: {},
    archived,
    updatedAt: input.at,
  };
  return sizedCandidate(candidate, context);
}

/**
 * Reset one chapter (AMD-012 §2, §8, G32.11). The open cycle for the chapter is closed and a new
 * cycle starts. Current progress for the chapter and every module and capstone that depends on
 * it is archived and cleared; unrelated progress stays. History, drafts and preferences stay.
 * The confirmation and scope display stay in the interface; this function performs the write.
 */
export function resetChapterProgress(
  record: ProgressRecord,
  chapterId: string,
  input: { readonly at: string },
  context: ProgressImportContext,
): ProgressUpdate {
  if (!context.modules.some((module) => module.id === chapterId)) {
    return { ok: false, error: `Unknown chapter ${chapterId}.` };
  }
  const checked = validateImportedProgress(record, context);
  if (!checked.ok) return { ok: false, error: progressMutationError(checked.error) };
  const current = checked.record;
  if (current.activeRunId === null) {
    return { ok: false, error: 'A chapter reset needs an active course run.' };
  }

  const nextNumber = nextCycleNumber(current.chapterCycles, chapterId);
  const started = startChapterCycle({ chapterId, cycle: nextNumber, at: input.at });
  if (!started.ok) return { ok: false, error: started.error };
  const cycles = current.chapterCycles.map((cycle) =>
    cycle.chapterId === chapterId && cycle.resetAt === null
      ? resetChapterCycle(cycle, input.at)
      : cycle,
  );

  const scope = chapterResetScope(
    modulesFor(current, context.modules),
    context.capstones,
    chapterId,
  );
  const archivedModules = pickEntries(current.modules, scope.modules);
  const archivedCapstones = pickEntries(current.capstones, scope.capstones);
  const hasArchived =
    Object.keys(archivedModules).length > 0 || Object.keys(archivedCapstones).length > 0;
  const archived = hasArchived
    ? [
        ...current.archived,
        {
          kind: 'chapter-reset' as const,
          at: input.at,
          chapterId,
          runId: null,
          modules: archivedModules,
          capstones: archivedCapstones,
        },
      ].slice(-MAX_ARCHIVED_PROGRESS)
    : current.archived;

  const candidate: ProgressRecord = {
    ...current,
    modules: omitEntries(current.modules, scope.modules),
    capstones: omitEntries(current.capstones, scope.capstones),
    chapterCycles: [...cycles, started.value],
    archived,
    updatedAt: input.at,
  };
  return sizedCandidate(candidate, context);
}

export function withLanguage(record: ProgressRecord, language: Language): ProgressRecord {
  return { ...record, language };
}

export function withTheme(record: ProgressRecord, theme: Theme): ProgressRecord {
  return { ...record, theme };
}

/** Share of written modules with assessment evidence. Lessons alone do not count. */
export function courseProgress(
  record: ProgressRecord,
  allModules: readonly CourseModule[],
): { readonly passed: number; readonly total: number; readonly ratio: number } {
  const written = writtenModules(allModules);
  const passed = written.filter((module) => moduleRecord(record, module.id).passedAt !== null).length;
  const total = written.length;
  return { passed, total, ratio: total === 0 ? 0 : passed / total };
}
