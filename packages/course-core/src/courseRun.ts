/**
 * Course runs, chapter cycles, attempts and assignment snapshots (AMD-012 §2, §3 and §8).
 *
 * A run is one start of the course. It owns a stored seed, so the same run draws the same
 * assignments again after a reload. A chapter cycle is one study of a chapter; a reset starts
 * a new cycle and keeps the old one. An attempt records what was drawn before it was shown,
 * so a later bank change cannot silently redraw it.
 *
 * These are data shapes and small pure transitions. Storage, seeding from the browser and the
 * interface stay outside the core. No clock: the caller passes every time.
 */

import { z } from 'zod';

export const COURSE_RUN_SCHEMA_VERSION = 1;
export const MAX_RUNS = 50;
export const MAX_CYCLES = 200;
export const MAX_RUN_ATTEMPTS = 300;
export const MAX_ITEMS_PER_ASSIGNMENT = 20;

/** 32 hex characters, from 16 random bytes. */
export const RUN_SEED_PATTERN = /^[0-9a-f]{32}$/;
export const RUN_ID_PATTERN = /^RUN-\d{4,6}$/;
export const CYCLE_ID_PATTERN = /^CYC-[A-Z]\d{2}-\d{3}$/;
export const ATTEMPT_ID_PATTERN = /^ATT-[A-Z0-9-]{3,40}$/;

export type RunPurpose = 'assessment' | 'practice';

export interface AssignmentSnapshot {
  readonly selectorVersion: number;
  readonly blueprintId: string;
  readonly blueprintVersion: number;
  readonly bankVersion: number;
  readonly itemIds: readonly string[];
  readonly chosenAt: string;
}

export interface CourseRun {
  readonly id: string;
  /** Stored seed. It is the input to the selector, not a password. */
  readonly seed: string;
  readonly courseRevision: string;
  readonly startedAt: string;
  /** Set once, when the completion predicate first held. */
  readonly completedAt: string | null;
  readonly archivedAt: string | null;
}

export interface ChapterCycle {
  readonly id: string;
  readonly chapterId: string;
  /** 1-based count of studies of this chapter inside the run. */
  readonly cycle: number;
  readonly startedAt: string;
  readonly resetAt: string | null;
}

export interface RunAttempt {
  readonly id: string;
  readonly runId: string;
  readonly chapterId: string;
  readonly cycleId: string;
  readonly assessmentId: string;
  readonly purpose: RunPurpose;
  readonly attemptNumber: number;
  readonly startedAt: string;
  readonly submittedAt: string | null;
  readonly assignment: AssignmentSnapshot;
}

export type RunResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: string };

const isoDate = z.string().min(1).max(40);
const nonBlank = z.string().min(1).max(64);

export const assignmentSnapshotSchema = z
  .object({
    selectorVersion: z.number().int().min(1).max(99),
    blueprintId: z.string().min(1).max(64),
    blueprintVersion: z.number().int().min(1).max(999),
    bankVersion: z.number().int().min(1).max(999),
    itemIds: z.array(z.string().min(1).max(32)).min(1).max(MAX_ITEMS_PER_ASSIGNMENT),
    chosenAt: isoDate,
  })
  .strict()
  .superRefine((value, ctx) => {
    if (new Set(value.itemIds).size !== value.itemIds.length) {
      ctx.addIssue({ code: 'custom', path: ['itemIds'], message: 'An assignment lists each item once.' });
    }
  });

export const courseRunSchema = z
  .object({
    id: z.string().regex(RUN_ID_PATTERN, 'Run id must look like RUN-0001.'),
    seed: z.string().regex(RUN_SEED_PATTERN, 'The seed is 32 lowercase hex characters.'),
    courseRevision: z.string().min(1).max(32),
    startedAt: isoDate,
    completedAt: isoDate.nullable(),
    archivedAt: isoDate.nullable(),
  })
  .strict();

export const chapterCycleSchema = z
  .object({
    id: z.string().regex(CYCLE_ID_PATTERN, 'Cycle id must look like CYC-M01-001.'),
    chapterId: nonBlank,
    cycle: z.number().int().min(1).max(999),
    startedAt: isoDate,
    resetAt: isoDate.nullable(),
  })
  .strict();

export const runAttemptSchema = z
  .object({
    id: z.string().regex(ATTEMPT_ID_PATTERN, 'Attempt id must look like ATT-M01-001-01.'),
    runId: z.string().regex(RUN_ID_PATTERN, 'Attempt run id must look like RUN-0001.'),
    chapterId: nonBlank,
    cycleId: z.string().regex(CYCLE_ID_PATTERN, 'Attempt cycle id must look like CYC-M01-001.'),
    assessmentId: nonBlank,
    purpose: z.enum(['assessment', 'practice']),
    attemptNumber: z.number().int().min(1).max(999),
    startedAt: isoDate,
    submittedAt: isoDate.nullable(),
    assignment: assignmentSnapshotSchema,
  })
  .strict();

/** A run id from its 1-based sequence number. */
export function makeRunId(sequence: number): string {
  return `RUN-${String(sequence).padStart(4, '0')}`;
}

/** A cycle id from the chapter and its 1-based cycle number. */
export function makeCycleId(chapterId: string, cycle: number): string {
  return `CYC-${chapterId}-${String(cycle).padStart(3, '0')}`;
}

/** An attempt id from the chapter, the cycle number and the attempt number. */
export function makeAttemptId(chapterId: string, cycle: number, attemptNumber: number): string {
  return `ATT-${chapterId}-${String(cycle).padStart(3, '0')}-${String(attemptNumber).padStart(2, '0')}`;
}

/**
 * A run-attempt id. Practice attempts carry a P prefix so an assessment and a practice set in
 * the same cycle can both start at attempt number 1 without sharing an id.
 */
export function makeRunAttemptId(
  chapterId: string,
  cycle: number,
  purpose: RunPurpose,
  attemptNumber: number,
): string {
  if (purpose === 'assessment') return makeAttemptId(chapterId, cycle, attemptNumber);
  return `ATT-${chapterId}-${String(cycle).padStart(3, '0')}-P${String(attemptNumber).padStart(2, '0')}`;
}

export function isRunSeed(value: string): boolean {
  return RUN_SEED_PATTERN.test(value);
}

/** The next unused run id, one more than the highest stored run number. */
export function nextRunId(runs: readonly CourseRun[]): string {
  let highest = 0;
  for (const run of runs) {
    const match = /^RUN-(\d+)$/.exec(run.id);
    if (match !== null) highest = Math.max(highest, Number(match[1]));
  }
  return makeRunId(highest + 1);
}

/** The next cycle number for one chapter in the stored cycle history. */
export function nextCycleNumber(cycles: readonly ChapterCycle[], chapterId: string): number {
  let highest = 0;
  for (const cycle of cycles) {
    if (cycle.chapterId === chapterId) highest = Math.max(highest, cycle.cycle);
  }
  return highest + 1;
}

export function startRun(input: {
  readonly id: string;
  readonly seed: string;
  readonly courseRevision: string;
  readonly at: string;
}): RunResult<CourseRun> {
  if (!RUN_ID_PATTERN.test(input.id)) return { ok: false, error: `Run id ${input.id} is not valid.` };
  if (!isRunSeed(input.seed)) {
    return { ok: false, error: 'The seed must be 32 lowercase hex characters from a secure source.' };
  }
  if (input.courseRevision.trim() === '') {
    return { ok: false, error: 'A run needs the course revision it started on.' };
  }
  return {
    ok: true,
    value: {
      id: input.id,
      seed: input.seed,
      courseRevision: input.courseRevision,
      startedAt: input.at,
      completedAt: null,
      archivedAt: null,
    },
  };
}

export function archiveRun(run: CourseRun, at: string): CourseRun {
  if (run.archivedAt !== null) return run;
  return { ...run, archivedAt: at };
}

export function completeRun(run: CourseRun, at: string): CourseRun {
  if (run.completedAt !== null) return run;
  return { ...run, completedAt: at };
}

export function startChapterCycle(input: {
  readonly chapterId: string;
  readonly cycle: number;
  readonly at: string;
}): RunResult<ChapterCycle> {
  if (input.chapterId.trim() === '') return { ok: false, error: 'A cycle needs a chapter id.' };
  if (!Number.isInteger(input.cycle) || input.cycle < 1) {
    return { ok: false, error: 'The cycle number starts at 1.' };
  }
  return {
    ok: true,
    value: {
      id: makeCycleId(input.chapterId, input.cycle),
      chapterId: input.chapterId,
      cycle: input.cycle,
      startedAt: input.at,
      resetAt: null,
    },
  };
}

export function resetChapterCycle(cycle: ChapterCycle, at: string): ChapterCycle {
  if (cycle.resetAt !== null) return cycle;
  return { ...cycle, resetAt: at };
}

export function startAttempt(input: {
  readonly id: string;
  readonly run: CourseRun;
  readonly cycle: ChapterCycle;
  readonly assessmentId: string;
  readonly purpose: RunPurpose;
  readonly attemptNumber: number;
  readonly assignment: AssignmentSnapshot;
  readonly at: string;
}): RunResult<RunAttempt> {
  if (input.run.archivedAt !== null) {
    return { ok: false, error: `Run ${input.run.id} is archived; a new attempt needs a new run.` };
  }
  if (input.cycle.resetAt !== null) {
    return { ok: false, error: `Cycle ${input.cycle.id} was reset; a new attempt needs a new cycle.` };
  }
  if (input.cycle.chapterId !== input.assessmentId) {
    return { ok: false, error: 'The attempt assessment does not belong to this chapter cycle.' };
  }
  if (!Number.isInteger(input.attemptNumber) || input.attemptNumber < 1) {
    return { ok: false, error: 'The attempt number starts at 1.' };
  }
  if (input.assignment.itemIds.length === 0) {
    return { ok: false, error: 'An attempt needs at least one assigned item.' };
  }
  return {
    ok: true,
    value: {
      id: input.id,
      runId: input.run.id,
      chapterId: input.cycle.chapterId,
      cycleId: input.cycle.id,
      assessmentId: input.assessmentId,
      purpose: input.purpose,
      attemptNumber: input.attemptNumber,
      startedAt: input.at,
      submittedAt: null,
      assignment: input.assignment,
    },
  };
}

export function submitAttempt(attempt: RunAttempt, at: string): RunAttempt {
  if (attempt.submittedAt !== null) return attempt;
  return { ...attempt, submittedAt: at };
}

/**
 * Semantic checks that a schema cannot see: one active run, ids unique, and every cycle and
 * attempt pointing at a run it belongs to. Returns an empty list when the state is sound.
 */
export function validateRunState(state: {
  readonly activeRunId: string | null;
  readonly runs: readonly CourseRun[];
  readonly cycles: readonly ChapterCycle[];
  readonly attempts: readonly RunAttempt[];
}): readonly string[] {
  const problems: string[] = [];
  const runIds = new Set<string>();

  for (const run of state.runs) {
    const parsed = courseRunSchema.safeParse(run);
    if (!parsed.success) problems.push(`Run ${run.id}: ${parsed.error.issues[0]?.message ?? 'invalid shape'}.`);
    if (runIds.has(run.id)) problems.push(`Run ${run.id} is listed twice.`);
    runIds.add(run.id);
    if (run.archivedAt !== null && run.archivedAt < run.startedAt) {
      problems.push(`Run ${run.id} was archived before it started.`);
    }
  }

  if (state.activeRunId !== null) {
    const active = state.runs.find((run) => run.id === state.activeRunId);
    if (active === undefined) problems.push(`Active run ${state.activeRunId} is not in the run list.`);
    else if (active.archivedAt !== null) problems.push(`Active run ${active.id} is archived.`);
  }

  const cycleIds = new Set<string>();
  for (const cycle of state.cycles) {
    const parsed = chapterCycleSchema.safeParse(cycle);
    if (!parsed.success) problems.push(`Cycle ${cycle.id}: ${parsed.error.issues[0]?.message ?? 'invalid shape'}.`);
    if (cycleIds.has(cycle.id)) problems.push(`Cycle ${cycle.id} is listed twice.`);
    cycleIds.add(cycle.id);
  }

  const attemptIds = new Set<string>();
  for (const attempt of state.attempts) {
    const parsed = runAttemptSchema.safeParse(attempt);
    if (!parsed.success) {
      problems.push(`Attempt ${attempt.id}: ${parsed.error.issues[0]?.message ?? 'invalid shape'}.`);
    }
    if (attemptIds.has(attempt.id)) problems.push(`Attempt ${attempt.id} is listed twice.`);
    attemptIds.add(attempt.id);
    if (!runIds.has(attempt.runId)) problems.push(`Attempt ${attempt.id} names unknown run ${attempt.runId}.`);
    if (!cycleIds.has(attempt.cycleId)) problems.push(`Attempt ${attempt.id} names unknown cycle ${attempt.cycleId}.`);
  }

  if (state.runs.length > MAX_RUNS) problems.push(`A record holds at most ${MAX_RUNS} runs.`);
  if (state.cycles.length > MAX_CYCLES) problems.push(`A record holds at most ${MAX_CYCLES} cycles.`);
  if (state.attempts.length > MAX_RUN_ATTEMPTS) {
    problems.push(`A record holds at most ${MAX_RUN_ATTEMPTS} attempts.`);
  }

  return problems;
}
