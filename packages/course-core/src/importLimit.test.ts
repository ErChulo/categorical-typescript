/**
 * The import limit must hold a full course run.
 *
 * A run records the assignment of every graded attempt, plus the capstone passes and the
 * module history. The import limit is a hard guard: a record this app writes must load again.
 * These tests build the largest records the schema allows and prove that both fit.
 */

import { describe, expect, it } from 'vitest';
import { COURSE_MODULES, COURSE_REVISION } from './curriculum.ts';
import {
  MAX_CYCLES,
  MAX_ITEMS_PER_ASSIGNMENT,
  MAX_RUNS,
  MAX_RUN_ATTEMPTS,
  makeAttemptId,
  makeCycleId,
  makeRunId,
  type ChapterCycle,
  type CourseRun,
  type RunAttempt,
} from './courseRun.ts';
import {
  MAX_ARCHIVED_PROGRESS,
  MAX_IMPORT_BYTES,
  PROGRESS_SCHEMA_VERSION,
  parseProgressText,
  serializeProgress,
} from './schema.ts';
import type { Attempt } from './grading.ts';
import type { ModuleProgress, ProgressRecord } from './progress.ts';

const NOW = '2026-12-11T10:00:00.000Z';
const SEED = '00112233445566778899aabbccddeeff';
/** A realistic evidence paragraph. The cap is 2,000 characters per part. */
const EVIDENCE = 'x'.repeat(400);

const gradedAttempt = (assessmentId: string, variant: 1 | 2 | 3, passed: boolean): Attempt => ({
  assessmentId,
  at: NOW,
  variant,
  hintsUsed: 0,
  scores: [0, 1, 2, 3, 4].map((index) => ({
    part: `p${index}`,
    points: 20,
    evidence: EVIDENCE,
  })),
  criticalErrors: [],
  score: 100,
  maxScore: 100,
  status: 'PASSED',
  passed,
  reasons: ['Score 100 of 100 meets the pass mark of 90.'],
});

const itemIds = (attempt: number): readonly string[] =>
  Array.from(
    { length: MAX_ITEMS_PER_ASSIGNMENT },
    (_, index) => `B-TS01-${String(attempt * 100 + index + 1).padStart(4, '0')}`,
  );

function runAttempt(input: {
  readonly runId: string;
  readonly chapterId: string;
  readonly cycleId: string;
  readonly number: number;
}): RunAttempt {
  return {
    id: `ATT-${input.chapterId}-${String(input.number).padStart(3, '0')}`,
    runId: input.runId,
    chapterId: input.chapterId,
    cycleId: input.cycleId,
    assessmentId: input.chapterId,
    purpose: 'assessment',
    attemptNumber: ((input.number - 1) % 3) + 1,
    startedAt: NOW,
    submittedAt: NOW,
    assignment: {
      selectorVersion: 1,
      blueprintId: `BP-${input.chapterId}`,
      blueprintVersion: 1,
      bankVersion: 1,
      itemIds: itemIds(input.number),
      chosenAt: NOW,
    },
  };
}

/** One full course: every module passed with three graded attempts, and a run that holds them. */
function fullRun(): ProgressRecord {
  const modules: Record<string, ModuleProgress> = {};
  const chapterCycles: ChapterCycle[] = [];
  const runAttempts: RunAttempt[] = [];
  const activeRunId = makeRunId(6);

  for (const [index, module] of COURSE_MODULES.entries()) {
    const cycleId = makeCycleId(module.id, 1);
    chapterCycles.push({ id: cycleId, chapterId: module.id, cycle: 1, startedAt: NOW, resetAt: null });
    modules[module.id] = {
      lessonsCompleted: [],
      passedAt: NOW,
      attempts: [1, 2, 3].map((variant) =>
        gradedAttempt(module.id, variant as 1 | 2 | 3, variant === 1),
      ),
    };
    for (const variant of [1, 2, 3]) {
      runAttempts.push(
        runAttempt({
          runId: activeRunId,
          chapterId: module.id,
          cycleId,
          number: index * 3 + variant,
        }),
      );
    }
  }

  const runs: CourseRun[] = Array.from({ length: 6 }, (_, index) => ({
    id: makeRunId(index + 1),
    seed: SEED,
    courseRevision: COURSE_REVISION,
    startedAt: NOW,
    completedAt: null,
    archivedAt: index === 5 ? null : NOW,
  }));

  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    courseRevision: COURSE_REVISION,
    language: 'en',
    theme: 'dark',
    modules,
    activeRunId,
    runs,
    chapterCycles,
    runAttempts,
    archived: [],
    waivedPrerequisites: [],
    earlierPractice: {},
    capstones: {
      C01: {
        passedAt: NOW,
        evidence: 'Accepted against the stated criteria.',
        attempts: [gradedAttempt('C01', 1, true)],
      },
      C02: {
        passedAt: NOW,
        evidence: 'Accepted against the stated criteria.',
        attempts: [gradedAttempt('C02', 1, true)],
      },
      C03: {
        passedAt: NOW,
        evidence: 'Accepted against the stated criteria.',
        attempts: [gradedAttempt('C03', 1, true)],
      },
      C04: {
        passedAt: NOW,
        evidence: 'Accepted against the stated criteria.',
        attempts: [gradedAttempt('C04', 1, true)],
      },
      C05: {
        passedAt: NOW,
        evidence: 'Accepted against the stated criteria.',
        attempts: [gradedAttempt('C05', 1, true)],
      },
      C06: {
        passedAt: NOW,
        evidence: 'Accepted against the stated criteria.',
        attempts: [gradedAttempt('C06', 1, true)],
      },
    },
    createdAt: NOW,
    updatedAt: NOW,
  };
}

/** The largest run record the schema allows, with the shortest evidence the tests accept. */
function cappedRun(): ProgressRecord {
  const runs: CourseRun[] = Array.from({ length: MAX_RUNS }, (_, index) => ({
    id: makeRunId(index + 1),
    seed: SEED,
    courseRevision: COURSE_REVISION,
    startedAt: NOW,
    completedAt: null,
    archivedAt: index === MAX_RUNS - 1 ? null : NOW,
  }));
  const chapterCycles: ChapterCycle[] = Array.from({ length: MAX_CYCLES }, (_, index) => ({
    id: makeCycleId('M01', index + 1),
    chapterId: 'M01',
    cycle: index + 1,
    startedAt: NOW,
    resetAt: null,
  }));
  const runAttempts: RunAttempt[] = Array.from({ length: MAX_RUN_ATTEMPTS }, (_, index) =>
    runAttempt({
      runId: makeRunId(MAX_RUNS),
      chapterId: 'M01',
      cycleId: makeCycleId('M01', (index % MAX_CYCLES) + 1),
      number: index + 1,
    }),
  );

  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    courseRevision: COURSE_REVISION,
    language: 'es',
    theme: 'light',
    modules: {},
    activeRunId: makeRunId(MAX_RUNS),
    runs,
    chapterCycles,
    runAttempts,
    archived: [],
    waivedPrerequisites: [],
    earlierPractice: {},
    capstones: {},
    createdAt: NOW,
    updatedAt: NOW,
  };
}

/**
 * The value Chromium accepted for one origin, in UTF-16 code units for keys and values together.
 * MDN documents 5 MiB of local storage per origin. The mirror shares this budget.
 */
const LOCAL_STORAGE_QUOTA_CHARS = 5_242_880;

describe('the localStorage mirror budget', () => {
  it('keeps the import limit under a quarter of the documented quota', () => {
    expect(MAX_IMPORT_BYTES).toBeLessThanOrEqual(LOCAL_STORAGE_QUOTA_CHARS / 4);
  });

  it('keeps a full run under an eighth of the documented quota', () => {
    const bytes = serializeProgress(fullRun()).length;
    expect(bytes).toBeLessThan(LOCAL_STORAGE_QUOTA_CHARS / 8);
  });
});

describe('the import limit holds a full run record', () => {
  it('loads a full course run with 129 graded attempts and their assignments', () => {
    const record = fullRun();
    const bytes = serializeProgress(record).length;
    expect(bytes).toBeLessThan(MAX_IMPORT_BYTES);
    const parsed = parseProgressText(serializeProgress(record));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.runAttempts).toHaveLength(COURSE_MODULES.length * 3);
    expect(parsed.record.runs).toHaveLength(6);
  });

  it('loads the largest run record the schema allows', () => {
    const record = cappedRun();
    const bytes = serializeProgress(record).length;
    expect(bytes).toBeLessThan(MAX_IMPORT_BYTES);
    expect(parseProgressText(serializeProgress(record)).ok).toBe(true);
    expect(record.runAttempts).toHaveLength(MAX_RUN_ATTEMPTS);
  });

  it('keeps one attempt id per record, so the limit test is not hiding duplicates', () => {
    const record = fullRun();
    const ids = record.runAttempts.map((attempt) => attempt.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(parseProgressText(serializeProgress(record)).ok).toBe(true);
  });

  it('holds one full archived entry beside a full run and shows why transitions check the limit', () => {
    const record = fullRun();
    const archive = {
      kind: 'course-restart' as const,
      at: NOW,
      chapterId: null,
      runId: makeRunId(1),
      modules: record.modules,
      capstones: record.capstones,
    };
    const one = serializeProgress({ ...record, archived: [archive] }).length;
    const two = serializeProgress({ ...record, archived: [archive, archive] }).length;
    expect(MAX_ARCHIVED_PROGRESS).toBe(2);
    expect(one).toBeLessThan(MAX_IMPORT_BYTES);
    expect(two).toBeGreaterThan(MAX_IMPORT_BYTES);
    expect(parseProgressText(serializeProgress({ ...record, archived: [archive] })).ok).toBe(true);
  });
});
