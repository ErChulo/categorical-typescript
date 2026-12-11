/**
 * Deterministic assignment selector (AMD-012 §3 and §5).
 *
 * The selector is a pure function of stored inputs: the run seed, the chapter, the cycle, the
 * attempt, the purpose, the mastery snapshot, the exposure history and the blueprint. The same
 * inputs always give the same items and the same order, on any runtime. Nothing here reads a
 * clock, `Math.random` or storage.
 *
 * It only chooses authored, verified items. It does not write questions, grade answers or
 * change a score. When the verified bank cannot satisfy the blueprint, it says so and names
 * what is missing; it never lowers the requirement to fill a quota.
 *
 * Novelty order (AMD-012 §5): an item never shown, then an unattempted variant of a family the
 * learner has already attempted, then the item shown longest ago.
 */

import { hashSeed, orderKey } from './random.ts';
import { isRunSeed, type AssignmentSnapshot, type RunPurpose } from './courseRun.ts';

export const SELECTOR_VERSION = 1;
export const MAX_ASSIGNMENT_ITEMS = 20;
export const MIN_DIFFICULTY = 1;
export const MAX_DIFFICULTY = 6;

export type ExerciseDifficulty = 1 | 2 | 3 | 4 | 5 | 6;

export type ItemReviewStatus = 'draft' | 'verified' | 'blocked';

/** The fields the selector reads. A bank item satisfies this shape. */
export interface SelectableItem {
  readonly id: string;
  readonly code: string;
  readonly difficulty: ExerciseDifficulty;
  readonly conceptIds: readonly string[];
  readonly status: ItemReviewStatus;
  readonly variantOf?: string;
}

/** The required shape of one graded set. AMD-012 §6. */
export interface AssessmentBlueprint {
  readonly id: string;
  readonly version: number;
  /** How many items the set holds. */
  readonly count: number;
  /** Concept ids the set must cover. */
  readonly objectives: readonly string[];
  /** Permitted difficulty levels. */
  readonly difficulties: readonly ExerciseDifficulty[];
  /** Permitted bank codes; empty means any code. */
  readonly codes: readonly string[];
}

export interface SelectionRequest {
  readonly items: readonly SelectableItem[];
  /** 32 lowercase hex characters from the run record. */
  readonly runSeed: string;
  readonly chapterId: string;
  readonly cycleId: string;
  readonly attemptId: string;
  readonly purpose: RunPurpose;
  readonly blueprint: AssessmentBlueprint;
  /** Concept ids the learner has met. Nothing outside this set is eligible. */
  readonly mastery: readonly string[];
  /** Seen item ids, oldest first. */
  readonly exposure: readonly string[];
  /** Item ids the learner has submitted, oldest first. A variant needs its family here. */
  readonly attempted: readonly string[];
  /** The bank file version, kept with the assignment for reproducibility. */
  readonly bankVersion: number;
}

export type SelectionFailure =
  | 'invalid-blueprint'
  | 'invalid-seed'
  | 'invalid-bank'
  | 'insufficient-bank'
  | 'blueprint-unmet';

export interface Selection {
  readonly selectorVersion: number;
  readonly blueprintId: string;
  readonly blueprintVersion: number;
  readonly bankVersion: number;
  readonly itemIds: readonly string[];
}

export type SelectionResult =
  | { readonly ok: true; readonly selection: Selection }
  | {
      readonly ok: false;
      readonly code: SelectionFailure;
      readonly detail: string;
      readonly eligible: number;
      readonly missingObjectives: readonly string[];
    };

/** Reasons the blueprint cannot be used, as an empty list when it can. */
export function blueprintProblems(blueprint: AssessmentBlueprint): readonly string[] {
  const problems: string[] = [];
  if (blueprint.id.trim() === '') problems.push('The blueprint needs an id.');
  if (!Number.isInteger(blueprint.version) || blueprint.version < 1) {
    problems.push('The blueprint version starts at 1.');
  }
  if (
    !Number.isInteger(blueprint.count) ||
    blueprint.count < 1 ||
    blueprint.count > MAX_ASSIGNMENT_ITEMS
  ) {
    problems.push(`The item count must be a whole number from 1 to ${MAX_ASSIGNMENT_ITEMS}.`);
  }
  if (blueprint.objectives.length === 0) problems.push('The blueprint needs at least one objective.');
  if (new Set(blueprint.objectives).size !== blueprint.objectives.length) {
    problems.push('List each objective once.');
  }
  if (blueprint.difficulties.length === 0) problems.push('The blueprint needs at least one difficulty.');
  if (new Set(blueprint.difficulties).size !== blueprint.difficulties.length) {
    problems.push('List each difficulty once.');
  }
  for (const level of blueprint.difficulties) {
    if (!Number.isInteger(level) || level < MIN_DIFFICULTY || level > MAX_DIFFICULTY) {
      problems.push(`Difficulty ${String(level)} is not a whole number from 1 to 6.`);
    }
  }
  if (new Set(blueprint.codes).size !== blueprint.codes.length) problems.push('List each code once.');
  if (blueprint.count < blueprint.objectives.length) {
    problems.push('The set cannot cover more objectives than it has items.');
  }
  return problems;
}

/**
 * Items that may appear in this assessment: verified, inside the learned concepts, inside the
 * blueprint difficulties and, when named, inside the blueprint codes. Duplicate ids are kept
 * once; `duplicateIds` reports the others so a broken bank stays visible.
 */
export function eligibleItems(
  items: readonly SelectableItem[],
  blueprint: AssessmentBlueprint,
  mastery: readonly string[],
): { readonly items: readonly SelectableItem[]; readonly duplicates: readonly string[] } {
  const known = new Set(mastery);
  const levels = new Set<number>(blueprint.difficulties);
  const codes = new Set(blueprint.codes);
  const seen = new Set<string>();
  const duplicates: string[] = [];
  const eligible: SelectableItem[] = [];

  for (const item of items) {
    if (seen.has(item.id)) {
      duplicates.push(item.id);
      continue;
    }
    seen.add(item.id);
    if (item.status !== 'verified') continue;
    if (!levels.has(item.difficulty)) continue;
    if (codes.size > 0 && !codes.has(item.code)) continue;
    if (item.conceptIds.some((concept) => !known.has(concept))) continue;
    eligible.push(item);
  }

  return { items: eligible, duplicates };
}

function failure(
  code: SelectionFailure,
  detail: string,
  eligible: number,
  missingObjectives: readonly string[] = [],
): SelectionResult {
  return { ok: false, code, detail, eligible, missingObjectives };
}

/**
 * Draw one set for one attempt.
 *
 * Order of preference: an item never seen, then an unattempted variant of a family that was
 * attempted, then the item seen longest ago. Ties break on a seeded key, so one attempt always
 * draws the same set. The first pass covers the blueprint objectives; the second fills the
 * remaining slots. No item appears twice.
 */
export function selectAssignment(request: SelectionRequest): SelectionResult {
  const blueprintProblemsFound = blueprintProblems(request.blueprint);
  if (blueprintProblemsFound.length > 0) {
    return failure('invalid-blueprint', blueprintProblemsFound.join(' '), 0);
  }
  if (!isRunSeed(request.runSeed)) {
    return failure('invalid-seed', 'The run seed must be 32 lowercase hex characters.', 0);
  }
  if (!Number.isInteger(request.bankVersion) || request.bankVersion < 1) {
    return failure('invalid-bank', 'The bank version starts at 1.', 0);
  }
  const eligible = eligibleItems(request.items, request.blueprint, request.mastery);
  if (eligible.duplicates.length > 0) {
    return failure(
      'invalid-bank',
      `The bank lists these item ids more than once: ${eligible.duplicates.join(', ')}.`,
      eligible.items.length,
    );
  }
  if (eligible.items.length < request.blueprint.count) {
    return failure(
      'insufficient-bank',
      `The blueprint asks for ${request.blueprint.count} items; ${eligible.items.length} verified items are eligible.`,
      eligible.items.length,
    );
  }

  const exposureRank = new Map<string, number>();
  request.exposure.forEach((id, index) => {
    if (!exposureRank.has(id)) exposureRank.set(id, index + 1);
  });

  const seed = hashSeed([
    request.runSeed,
    String(SELECTOR_VERSION),
    request.chapterId,
    request.cycleId,
    request.attemptId,
    request.purpose,
    request.blueprint.id,
    String(request.blueprint.version),
  ]);

  const key = (item: SelectableItem): number =>
    orderKey(seed, [request.blueprint.id, item.id]);
  const rank = (item: SelectableItem): number => exposureRank.get(item.id) ?? 0;
  const attempted = new Set(request.attempted);

  /**
   * 0: never shown. 1: an unattempted variant whose family was attempted. 2: seen before.
   * An item seen before outranks nothing here; the rank orders only the tie-break groups.
   */
  const tier = (item: SelectableItem): number => {
    if (rank(item) === 0) return 0;
    const family = item.variantOf;
    if (family !== undefined && attempted.has(family) && !attempted.has(item.id)) return 1;
    return 2;
  };

  const ordered = [...eligible.items].sort((left, right) => {
    const byTier = tier(left) - tier(right);
    if (byTier !== 0) return byTier;
    const byRank = rank(left) - rank(right);
    if (byRank !== 0) return byRank;
    const byKey = key(left) - key(right);
    if (byKey !== 0) return byKey;
    return left.id < right.id ? -1 : left.id > right.id ? 1 : 0;
  });

  const chosen: SelectableItem[] = [];
  const covered = new Set<string>();
  const remaining = [...ordered];

  const objectiveCount = (item: SelectableItem): number =>
    item.conceptIds.filter((concept) => !covered.has(concept)).length;

  while (chosen.length < request.blueprint.count) {
    const uncovered = request.blueprint.objectives.filter((concept) => !covered.has(concept));
    if (uncovered.length === 0) break;
    let best: SelectableItem | null = null;
    let bestScore = 0;
    for (const item of remaining) {
      const score = objectiveCount(item);
      if (score > bestScore) {
        best = item;
        bestScore = score;
      }
    }
    if (best === null) break;
    chosen.push(best);
    for (const concept of best.conceptIds) covered.add(concept);
    remaining.splice(remaining.indexOf(best), 1);
  }

  for (const item of remaining) {
    if (chosen.length >= request.blueprint.count) break;
    chosen.push(item);
  }

  const missingObjectives = request.blueprint.objectives.filter((concept) => !covered.has(concept));
  if (chosen.length < request.blueprint.count) {
    return failure(
      'insufficient-bank',
      `Only ${chosen.length} items could be chosen for a set of ${request.blueprint.count}.`,
      eligible.items.length,
      missingObjectives,
    );
  }
  if (missingObjectives.length > 0) {
    return failure(
      'blueprint-unmet',
      `No eligible item covers these objectives: ${missingObjectives.join(', ')}.`,
      eligible.items.length,
      missingObjectives,
    );
  }

  return {
    ok: true,
    selection: {
      selectorVersion: SELECTOR_VERSION,
      blueprintId: request.blueprint.id,
      blueprintVersion: request.blueprint.version,
      bankVersion: request.bankVersion,
      itemIds: chosen.map((item) => item.id),
    },
  };
}

/** The stored form of a selection. The caller supplies the time, so the selector stays pure. */
export function toAssignmentSnapshot(selection: Selection, chosenAt: string): AssignmentSnapshot {
  return {
    selectorVersion: selection.selectorVersion,
    blueprintId: selection.blueprintId,
    blueprintVersion: selection.blueprintVersion,
    bankVersion: selection.bankVersion,
    itemIds: selection.itemIds,
    chosenAt,
  };
}
