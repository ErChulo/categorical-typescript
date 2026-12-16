/**
 * The completion predicate (AMD-013 §2, shared with AMD-012).
 *
 * One rule decides completion: every core module passed, every required capstone passed, and
 * no unresolved critical error. The optional Excel extension is not in the list, so it cannot
 * make a learner complete or incomplete.
 *
 * This module holds the rule and nothing else. Certificates, the name dialog and print are
 * later work; they must read this rule instead of inventing a second one.
 *
 * Pure: no browser, no storage, no clock. The caller passes the time.
 */

import {
  CAPSTONES,
  CAPSTONE_EVIDENCE_MAX,
  type Capstone,
  type CourseModule,
} from './curriculum.ts';
import { capstoneMissingPrerequisites } from './capstone.ts';
import type { ProgressRecord } from './progress.ts';

export { CAPSTONE_EVIDENCE_MAX, capstoneMissingPrerequisites };

export interface UnresolvedCriticalError {
  readonly moduleId: string;
  readonly attemptAt: string;
  readonly errors: readonly string[];
}

export interface CompletionState {
  readonly complete: boolean;
  readonly missingModules: readonly string[];
  readonly missingCapstones: readonly string[];
  readonly unresolvedCriticalErrors: readonly UnresolvedCriticalError[];
}

/**
 * Critical errors that no later pass clears. An attempt with a critical error stays unresolved
 * until a passing attempt for the same module follows it. Capstone attempts also carry critical
 * errors, but the capstone gate requires a passing capstone attempt with no later attempt, so
 * a passed capstone cannot leave an unresolved capstone critical error.
 */
export function unresolvedCriticalErrors(
  record: ProgressRecord,
  modules: readonly CourseModule[] = [],
): readonly UnresolvedCriticalError[] {
  const moduleIds = new Set<string>(Object.keys(record.modules));
  for (const module of modules) moduleIds.add(module.id);

  const problems: UnresolvedCriticalError[] = [];
  for (const moduleId of [...moduleIds].sort()) {
    let pending: UnresolvedCriticalError | null = null;
    for (const attempt of record.modules[moduleId]?.attempts ?? []) {
      if (attempt.criticalErrors.length > 0) {
        pending = { moduleId, attemptAt: attempt.at, errors: attempt.criticalErrors };
      }
      if (attempt.passed) pending = null;
    }
    if (pending !== null) problems.push(pending);
  }
  return problems;
}

/** The required capstones, in curriculum order. Optional projects never block completion. */
export function requiredCapstones(capstones: readonly Capstone[] = CAPSTONES): readonly Capstone[] {
  return capstones.filter((capstone) => capstone.required);
}

/**
 * What still stands between the learner and completion. A module passes through
 * `markModulePassed`; a capstone passes through `markCapstonePassed`.
 */
export function completionState(
  record: ProgressRecord,
  modules: readonly CourseModule[],
  capstones: readonly Capstone[] = CAPSTONES,
): CompletionState {
  const missingModules = modules
    .filter((module) => record.modules[module.id]?.passedAt == null)
    .map((module) => module.id);

  const missingCapstones = requiredCapstones(capstones)
    .filter((capstone) => record.capstones[capstone.id]?.passedAt == null)
    .map((capstone) => capstone.id);

  const criticalErrors = unresolvedCriticalErrors(record, modules);

  return {
    complete:
      missingModules.length === 0 &&
      missingCapstones.length === 0 &&
      criticalErrors.length === 0,
    missingModules,
    missingCapstones,
    unresolvedCriticalErrors: criticalErrors,
  };
}

export function courseComplete(
  record: ProgressRecord,
  modules: readonly CourseModule[],
  capstones: readonly Capstone[] = CAPSTONES,
): boolean {
  return completionState(record, modules, capstones).complete;
}
