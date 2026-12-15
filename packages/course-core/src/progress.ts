/**
 * Progress rules. Pure functions: no clock, no storage, no DOM.
 * The caller passes the current time as an ISO string.
 */

import type { ChapterCycle, CourseRun, RunAttempt } from './courseRun.ts';
import type { CourseModule } from './curriculum.ts';
import type { Attempt } from './grading.ts';

/**
 * Version 3 adds the course-run record: runs with their seeds, chapter cycles, attempts with
 * their assignment snapshots, and the capstone passes that completion checks (AMD-012, AMD-013).
 */
export const PROGRESS_SCHEMA_VERSION = 3;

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
  /** Set only when project evidence exists. */
  readonly passedAt: string;
  readonly evidence: string;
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

/** The stored attempt history for one module, oldest first. */
export function attemptsFor(record: ProgressRecord, moduleId: string): readonly Attempt[] {
  return moduleRecord(record, moduleId).attempts;
}

/**
 * Append one graded attempt. The caller validates the attempt with `recordAttempt` first;
 * this function only stores it, in order, and never changes a state.
 */
export function addAttempt(
  record: ProgressRecord,
  moduleId: string,
  attempt: Attempt,
  now: string,
): ProgressRecord {
  const own = moduleRecord(record, moduleId);
  return {
    ...record,
    modules: {
      ...record.modules,
      [moduleId]: { ...own, attempts: [...own.attempts, attempt] },
    },
    updatedAt: now,
  };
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

export function authoredLessons(module: CourseModule): readonly string[] {
  return module.lessons.filter((lesson) => lesson.authored).map((lesson) => lesson.id);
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

export function markLessonComplete(
  record: ProgressRecord,
  module: CourseModule,
  lessonId: string,
  now: string,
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

  return {
    ok: true,
    record: {
      ...record,
      modules: {
        ...record.modules,
        [module.id]: { ...own, lessonsCompleted },
      },
      updatedAt: now,
    },
  };
}

/**
 * Store a module pass, but only when every authored lesson is complete and a graded attempt
 * passed. A failed or partial attempt leaves the record unchanged, so no module reaches PASSED
 * without evidence. The first pass time is kept.
 */
export function markModulePassed(
  record: ProgressRecord,
  module: CourseModule,
  attempt: Attempt,
  now: string,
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
  if (own.passedAt !== null) return { ok: true, record };

  return {
    ok: true,
    record: {
      ...record,
      modules: {
        ...record.modules,
        [module.id]: { ...own, passedAt: now },
      },
      updatedAt: now,
    },
  };
}

export function resetLessonProgress(record: ProgressRecord, now: string): ProgressRecord {
  return { ...record, modules: {}, capstones: {}, activeRunId: null, updatedAt: now };
}

/** Add a run and make it the active one. A run id is never replaced silently. */
export function addRun(record: ProgressRecord, run: CourseRun, now: string): ProgressUpdate {
  if (record.runs.some((item) => item.id === run.id)) {
    return { ok: false, error: `Run ${run.id} is already stored.` };
  }
  return {
    ok: true,
    record: {
      ...record,
      runs: [...record.runs, run],
      activeRunId: run.id,
      updatedAt: now,
    },
  };
}

/** Add one chapter cycle. Cycle ids are unique inside a run record. */
export function addChapterCycle(
  record: ProgressRecord,
  cycle: ChapterCycle,
  now: string,
): ProgressUpdate {
  if (record.chapterCycles.some((item) => item.id === cycle.id)) {
    return { ok: false, error: `Cycle ${cycle.id} is already stored.` };
  }
  return {
    ok: true,
    record: { ...record, chapterCycles: [...record.chapterCycles, cycle], updatedAt: now },
  };
}

/** Add one attempt, with the assignment that was drawn before it was shown. */
export function addRunAttempt(
  record: ProgressRecord,
  attempt: RunAttempt,
  now: string,
): ProgressUpdate {
  if (record.runAttempts.some((item) => item.id === attempt.id)) {
    return { ok: false, error: `Attempt ${attempt.id} is already stored.` };
  }
  return {
    ok: true,
    record: { ...record, runAttempts: [...record.runAttempts, attempt], updatedAt: now },
  };
}

/** Replace one stored run, for example to archive it. */
export function replaceRun(record: ProgressRecord, run: CourseRun, now: string): ProgressUpdate {
  if (!record.runs.some((item) => item.id === run.id)) {
    return { ok: false, error: `Run ${run.id} is not stored.` };
  }
  return {
    ok: true,
    record: {
      ...record,
      runs: record.runs.map((item) => (item.id === run.id ? run : item)),
      activeRunId: run.archivedAt === null ? run.id : null,
      updatedAt: now,
    },
  };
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
