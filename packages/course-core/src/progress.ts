/**
 * Progress rules. Pure functions: no clock, no storage, no DOM.
 * The caller passes the current time as an ISO string.
 */

import type { CourseModule } from './curriculum.ts';
import type { Attempt } from './grading.ts';

export const PROGRESS_SCHEMA_VERSION = 2;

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
  /** Set only when assessment evidence exists. No such engine yet. */
  readonly passedAt: string | null;
  /** Graded attempts, oldest first. Kept by every progress change. */
  readonly attempts: readonly Attempt[];
}

export interface ProgressRecord {
  readonly schemaVersion: number;
  readonly courseRevision: string;
  readonly language: Language;
  readonly theme: Theme;
  readonly modules: Readonly<Record<string, ModuleProgress>>;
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
 * The only place that decides a module state.
 * A pass needs assessment evidence, so nothing becomes PASSED by finishing lessons.
 */
export function deriveModuleStatus(
  record: ProgressRecord,
  module: CourseModule,
  allModules: readonly CourseModule[],
): ProgressState {
  const own = moduleRecord(record, module.id);
  if (own.passedAt !== null) return 'PASSED';

  const byId = new Map(allModules.map((item) => [item.id, item] as const));
  const prerequisitesPassed = module.prerequisites.every((id) => {
    const progress = record.modules[id];
    return progress !== undefined && progress.passedAt !== null;
  });
  if (!prerequisitesPassed) return 'LOCKED';

  if (own.lessonsCompleted.length > 0) return 'IN_PROGRESS';
  return 'AVAILABLE';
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
  return { ...record, modules: {}, updatedAt: now };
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
