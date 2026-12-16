/**
 * Graph checks for the curriculum. Pure. Returns problems, never throws on data.
 */

import type { Capstone, CourseModule } from './curriculum.ts';

export type IssueCode =
  | 'DUPLICATE_ID'
  | 'MISSING_PREREQUISITE'
  | 'SELF_PREREQUISITE'
  | 'CYCLE'
  | 'NOT_TOPOLOGICAL'
  | 'BASELINE_MISSING'
  | 'BASELINE_DUPLICATE'
  | 'BASELINE_UNKNOWN'
  | 'EMPTY_TITLE'
  | 'DUPLICATE_LESSON_ID'
  | 'CAPSTONE_MISSING_PREREQUISITE'
  | 'CAPSTONE_SELF_PREREQUISITE'
  | 'CAPSTONE_CYCLE';

export interface Issue {
  readonly code: IssueCode;
  readonly subject: string;
  readonly detail: string;
}

/** The 85 baseline modules of the owner specification, §4. */
export const BASELINE_IDS: readonly string[] = Array.from({ length: 85 }, (_, index) =>
  String(index + 1).padStart(2, '0'),
);

export function validateCurriculum(
  modules: readonly CourseModule[],
  capstones: readonly Capstone[] = [],
): readonly Issue[] {
  const issues: Issue[] = [];
  const byId = new Map<string, CourseModule>();

  for (const module of modules) {
    if (byId.has(module.id)) {
      issues.push({ code: 'DUPLICATE_ID', subject: module.id, detail: 'Module id is used twice.' });
    }
    byId.set(module.id, module);
    if (module.title.en.trim() === '' || module.title.es.trim() === '') {
      issues.push({ code: 'EMPTY_TITLE', subject: module.id, detail: 'Title needs English and Spanish text.' });
    }
    const lessonIds = new Set<string>();
    for (const lesson of module.lessons) {
      if (lessonIds.has(lesson.id)) {
        issues.push({ code: 'DUPLICATE_LESSON_ID', subject: lesson.id, detail: 'Lesson id is used twice.' });
      }
      lessonIds.add(lesson.id);
    }
  }

  const order = new Map<string, number>();
  modules.forEach((module, index) => order.set(module.id, index));

  for (const module of modules) {
    for (const prerequisite of module.prerequisites) {
      if (prerequisite === module.id) {
        issues.push({ code: 'SELF_PREREQUISITE', subject: module.id, detail: 'A module cannot require itself.' });
      } else if (!byId.has(prerequisite)) {
        issues.push({
          code: 'MISSING_PREREQUISITE',
          subject: module.id,
          detail: `Unknown prerequisite ${prerequisite}.`,
        });
      } else if ((order.get(prerequisite) ?? -1) > (order.get(module.id) ?? -1)) {
        issues.push({
          code: 'NOT_TOPOLOGICAL',
          subject: module.id,
          detail: `Prerequisite ${prerequisite} comes after the module in teaching order.`,
        });
      }
    }
  }

  issues.push(...findCycles(modules));

  const seen = new Map<string, number>();
  const owners: { readonly owner: string; readonly ids: readonly string[] }[] = [
    ...modules.map((module) => ({ owner: module.id, ids: module.baseline })),
    ...capstones.map((capstone) => ({ owner: capstone.id, ids: capstone.baseline })),
  ];
  for (const entry of owners) {
    for (const baselineId of entry.ids) {
      if (!BASELINE_IDS.includes(baselineId) && !baselineId.startsWith('additions')) {
        issues.push({
          code: 'BASELINE_UNKNOWN',
          subject: entry.owner,
          detail: `Baseline reference ${baselineId} is not a known module number.`,
        });
      }
      seen.set(baselineId, (seen.get(baselineId) ?? 0) + 1);
    }
  }

  for (const baselineId of BASELINE_IDS) {
    const count = seen.get(baselineId) ?? 0;
    if (count === 0) {
      issues.push({ code: 'BASELINE_MISSING', subject: baselineId, detail: 'Baseline module is not mapped.' });
    }
    if (count > 1) {
      issues.push({
        code: 'BASELINE_DUPLICATE',
        subject: baselineId,
        detail: `Baseline module is mapped ${count} times.`,
      });
    }
  }

  const capstoneIds = new Set<string>();
  for (const capstone of capstones) {
    if (capstoneIds.has(capstone.id)) {
      issues.push({ code: 'DUPLICATE_ID', subject: capstone.id, detail: 'Capstone id is used twice.' });
    }
    capstoneIds.add(capstone.id);
  }

  for (const capstone of capstones) {
    for (const prerequisite of capstone.prerequisites) {
      if (prerequisite === capstone.id) {
        issues.push({
          code: 'CAPSTONE_SELF_PREREQUISITE',
          subject: capstone.id,
          detail: 'A capstone cannot require itself.',
        });
      } else if (!byId.has(prerequisite) && !capstoneIds.has(prerequisite)) {
        issues.push({
          code: 'CAPSTONE_MISSING_PREREQUISITE',
          subject: capstone.id,
          detail: `Unknown prerequisite ${prerequisite}.`,
        });
      }
    }
  }

  issues.push(...findCapstoneCycles(capstones));

  return issues;
}

/** Depth-first search for cycles. A visited node on the current path closes a cycle. */
function findCapstoneCycles(capstones: readonly Capstone[]): readonly Issue[] {
  const byId = new Map(capstones.map((capstone) => [capstone.id, capstone] as const));
  const finished = new Set<string>();
  const onPath = new Set<string>();
  const issues: Issue[] = [];

  const visit = (id: string): void => {
    if (finished.has(id)) return;
    if (onPath.has(id)) {
      issues.push({
        code: 'CAPSTONE_CYCLE',
        subject: id,
        detail: 'Capstone prerequisite chain returns to this capstone.',
      });
      return;
    }
    onPath.add(id);
    const capstone = byId.get(id);
    if (capstone !== undefined) {
      for (const prerequisite of capstone.prerequisites) {
        if (byId.has(prerequisite)) visit(prerequisite);
      }
    }
    onPath.delete(id);
    finished.add(id);
  };

  for (const capstone of capstones) visit(capstone.id);
  return issues;
}

/** Depth-first search for cycles. A visited node on the current path closes a cycle. */
function findCycles(modules: readonly CourseModule[]): readonly Issue[] {
  const byId = new Map(modules.map((module) => [module.id, module] as const));
  const finished = new Set<string>();
  const onPath = new Set<string>();
  const issues: Issue[] = [];

  const visit = (id: string): void => {
    if (finished.has(id)) return;
    if (onPath.has(id)) {
      issues.push({ code: 'CYCLE', subject: id, detail: 'Prerequisite chain returns to this module.' });
      return;
    }
    onPath.add(id);
    const module = byId.get(id);
    if (module !== undefined) {
      for (const prerequisite of module.prerequisites) {
        if (byId.has(prerequisite)) visit(prerequisite);
      }
    }
    onPath.delete(id);
    finished.add(id);
  };

  for (const module of modules) visit(module.id);
  return issues;
}
