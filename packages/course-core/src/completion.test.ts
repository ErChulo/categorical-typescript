import { describe, expect, it } from 'vitest';
import {
  CAPSTONES,
  COURSE_MODULES,
  COURSE_REVISION,
  type Capstone,
  type CourseModule,
} from './curriculum.ts';
import {
  CAPSTONE_EVIDENCE_MAX,
  completionState,
  courseComplete,
  markCapstonePassed,
  requiredCapstones,
  unresolvedCriticalErrors,
} from './completion.ts';
import type { Attempt } from './grading.ts';
import {
  createEmptyRecord,
  type CapstoneProgress,
  type ProgressRecord,
} from './progress.ts';
import { makeRunId, startRun } from './courseRun.ts';
import { addRun } from './progress.ts';
import { parseProgressText, serializeProgress } from './schema.ts';

const NOW = '2026-12-11T10:00:00.000Z';
const EMPTY = createEmptyRecord(COURSE_REVISION, NOW);

function passModules(record: ProgressRecord, modules: readonly CourseModule[]): ProgressRecord {
  const next: Record<string, { lessonsCompleted: readonly string[]; passedAt: string | null; attempts: readonly [] }> = {};
  for (const module of modules) {
    next[module.id] = { lessonsCompleted: [], passedAt: NOW, attempts: [] };
  }
  return { ...record, modules: next };
}

function passCapstones(
  record: ProgressRecord,
  capstones: readonly Capstone[],
  evidence = 'Project accepted with the stated criteria.',
): ProgressRecord {
  let current = record;
  for (const capstone of capstones) {
    const result = markCapstonePassed(current, capstone, evidence, NOW);
    if (!result.ok) throw new Error(result.error);
    current = result.record;
  }
  return current;
}

describe('completion predicate', () => {
  it('does not complete an empty record and names what is missing', () => {
    const state = completionState(EMPTY, COURSE_MODULES);
    expect(state.complete).toBe(false);
    expect(state.missingModules).toHaveLength(43);
    expect(state.missingCapstones).toEqual(['C01', 'C02', 'C03', 'C04', 'C05', 'C06']);
    expect(courseComplete(EMPTY, COURSE_MODULES)).toBe(false);
  });

  it('needs both every module and the six required capstones', () => {
    const modulesPassed = passModules(EMPTY, COURSE_MODULES);
    expect(completionState(modulesPassed, COURSE_MODULES).missingCapstones).toHaveLength(6);
    expect(courseComplete(modulesPassed, COURSE_MODULES)).toBe(false);

    const complete = passCapstones(modulesPassed, requiredCapstones());
    expect(completionState(complete, COURSE_MODULES)).toEqual({
      complete: true,
      missingModules: [],
      missingCapstones: [],
      unresolvedCriticalErrors: [],
    });
    expect(courseComplete(complete, COURSE_MODULES)).toBe(true);
  });

  it('ignores the optional capstones', () => {
    const complete = passCapstones(passModules(EMPTY, COURSE_MODULES), requiredCapstones());
    expect(CAPSTONES.filter((capstone) => !capstone.required).length).toBe(6);
    expect(courseComplete(complete, COURSE_MODULES)).toBe(true);
  });

  it('ignores other modules and the Excel track', () => {
    const record: ProgressRecord = {
      ...passCapstones(passModules(EMPTY, COURSE_MODULES), requiredCapstones()),
      modules: {
        ...passModules(EMPTY, COURSE_MODULES).modules,
        XL04: { lessonsCompleted: [], passedAt: null, attempts: [] },
      },
    };
    expect(courseComplete(record, COURSE_MODULES)).toBe(true);
  });

  it('blocks completion on a critical error that no later pass clears', () => {
    const complete = passCapstones(passModules(EMPTY, COURSE_MODULES), requiredCapstones());
    const failed: Attempt = {
      assessmentId: 'M01',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: [0, 1, 2, 3, 4].map((index) => ({ part: `p${index}`, points: 20, evidence: 'Shown.' })),
      criticalErrors: ['Wrong unit on the total.'],
      score: 100,
      maxScore: 100,
      status: 'CRITICAL_ERROR',
      passed: false,
      reasons: ['A critical error blocks the pass.'],
    };
    const passed: Attempt = { ...failed, criticalErrors: [], status: 'PASSED', passed: true };
    const withHistory = (attempts: readonly Attempt[]) => ({
      ...complete,
      modules: {
        ...complete.modules,
        M01: { lessonsCompleted: [], passedAt: NOW, attempts },
      },
    });

    const unresolved = completionState(withHistory([failed]), COURSE_MODULES);
    expect(unresolved.complete).toBe(false);
    expect(unresolved.unresolvedCriticalErrors).toEqual([
      { moduleId: 'M01', attemptAt: NOW, errors: ['Wrong unit on the total.'] },
    ]);
    expect(courseComplete(withHistory([failed]), COURSE_MODULES)).toBe(false);

    const resolved = completionState(withHistory([failed, passed]), COURSE_MODULES);
    expect(resolved.unresolvedCriticalErrors).toEqual([]);
    expect(courseComplete(withHistory([failed, passed]), COURSE_MODULES)).toBe(true);
  });

  it('names each module that still carries a critical error', () => {
    const complete = passModules(EMPTY, COURSE_MODULES);
    const failed: Attempt = {
      assessmentId: 'M02',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: [0, 1, 2, 3, 4].map((index) => ({ part: `p${index}`, points: 20, evidence: 'Shown.' })),
      criticalErrors: ['Unsafe input accepted.'],
      score: 100,
      maxScore: 100,
      status: 'CRITICAL_ERROR',
      passed: false,
      reasons: ['A critical error blocks the pass.'],
    };
    const record = {
      ...complete,
      modules: { ...complete.modules, M02: { lessonsCompleted: [], passedAt: NOW, attempts: [failed] } },
    };
    expect(unresolvedCriticalErrors(record, COURSE_MODULES).map((item) => item.moduleId)).toEqual([
      'M02',
    ]);
  });

  it('keeps the first capstone pass time and evidence', () => {
    const capstone = requiredCapstones()[0]!;
    const first = markCapstonePassed(EMPTY, capstone, 'First review.', NOW);
    if (!first.ok) throw new Error(first.error);
    const second = markCapstonePassed(first.record, capstone, 'Second review.', '2027-01-01T00:00:00.000Z');
    if (!second.ok) throw new Error(second.error);
    expect(second.record.capstones[capstone.id]).toEqual({
      passedAt: NOW,
      evidence: 'First review.',
    });
  });

  it('refuses a capstone pass with no evidence or too much evidence', () => {
    const capstone = requiredCapstones()[0]!;
    expect(markCapstonePassed(EMPTY, capstone, '   ', NOW).ok).toBe(false);
    expect(
      markCapstonePassed(EMPTY, capstone, 'x'.repeat(CAPSTONE_EVIDENCE_MAX + 1), NOW).ok,
    ).toBe(false);
  });
});

describe('progress schema with runs and capstones', () => {
  it('migrates a version 2 record with empty run records', () => {
    const text = JSON.stringify({
      schemaVersion: 2,
      courseRevision: COURSE_REVISION,
      language: 'en',
      theme: 'dark',
      modules: {},
      createdAt: NOW,
      updatedAt: NOW,
    });
    const parsed = parseProgressText(text);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.schemaVersion).toBe(3);
    expect(parsed.record.runs).toEqual([]);
    expect(parsed.record.activeRunId).toBeNull();
    expect(parsed.record.runAttempts).toEqual([]);
    expect(parsed.record.capstones).toEqual({});
  });

  it('still migrates a version 1 record', () => {
    const text = JSON.stringify({
      schemaVersion: 1,
      courseRevision: COURSE_REVISION,
      language: 'es',
      theme: 'light',
      modules: { M01: { lessonsCompleted: ['M01.L1'], passedAt: null } },
      createdAt: NOW,
      updatedAt: NOW,
    });
    const parsed = parseProgressText(text);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.modules['M01']?.attempts).toEqual([]);
    expect(parsed.record.runs).toEqual([]);
  });

  it('round-trips a run and a capstone pass', () => {
    const started = startRun({
      id: makeRunId(1),
      seed: '00112233445566778899aabbccddeeff',
      courseRevision: COURSE_REVISION,
      at: NOW,
    });
    if (!started.ok) throw new Error(started.error);
    const withRun = addRun(EMPTY, started.value, NOW);
    if (!withRun.ok) throw new Error(withRun.error);

    const capstone = requiredCapstones()[0]!;
    const passed = markCapstonePassed(withRun.record, capstone, 'Reviewed.', NOW);
    if (!passed.ok) throw new Error(passed.error);

    const parsed = parseProgressText(serializeProgress(passed.record));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.runs[0]).toEqual(started.value);
    const stored: CapstoneProgress | undefined = parsed.record.capstones[capstone.id];
    expect(stored?.evidence).toBe('Reviewed.');
  });

  it('rejects a capstone key that is not a capstone id', () => {
    const record = {
      ...EMPTY,
      capstones: { 'not-a-capstone': { passedAt: NOW, evidence: 'x' } },
    };
    const parsed = parseProgressText(JSON.stringify(record));
    expect(parsed.ok).toBe(false);
  });
});
