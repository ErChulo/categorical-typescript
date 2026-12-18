import { describe, expect, it } from 'vitest';
import { CAPSTONES, COURSE_MODULES, COURSE_REVISION } from './curriculum.ts';
import {
  archiveRun,
  completeRun,
  isRunSeed,
  makeAttemptId,
  makeCycleId,
  makeRunAttemptId,
  makeRunId,
  resetChapterCycle,
  startAttempt,
  startChapterCycle,
  startRun,
  submitAttempt,
  validateRunState,
  type AssignmentSnapshot,
  type CourseRun,
  type RunAttempt,
} from './courseRun.ts';
import {
  addChapterCycle,
  addRun,
  addRunAttempt,
  createEmptyRecord,
  replaceRun,
} from './progress.ts';

const NOW = '2026-12-11T10:00:00.000Z';
const SEED = '00112233445566778899aabbccddeeff';
const CONTEXT = {
  modules: COURSE_MODULES,
  assessments: [],
  capstones: CAPSTONES,
  capstoneAssessments: [],
  courseRevision: COURSE_REVISION,
  bankItemIds: ['B-TS01-0001', 'B-TS01-0002'],
} as const;

const run = (): CourseRun => {
  const result = startRun({ id: makeRunId(1), seed: SEED, courseRevision: COURSE_REVISION, at: NOW });
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

const cycle = () => {
  const result = startChapterCycle({ chapterId: 'M01', cycle: 1, at: NOW });
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

const assignment = (over: Partial<AssignmentSnapshot> = {}): AssignmentSnapshot => ({
  selectorVersion: 1,
  blueprintId: 'BP-M01',
  blueprintVersion: 1,
  bankVersion: 1,
  itemIds: ['B-TS01-0001', 'B-TS01-0002'],
  chosenAt: NOW,
  ...over,
});

const attempt = (over: { run?: CourseRun; cycleId?: string } = {}): RunAttempt => {
  const result = startAttempt({
    id: makeAttemptId('M01', 1, 1),
    run: over.run ?? run(),
    cycle: cycle(),
    assessmentId: 'M01',
    purpose: 'assessment',
    attemptNumber: 1,
    assignment: assignment(),
    at: NOW,
  });
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

describe('course run records', () => {
  it('validates the seed and the id', () => {
    expect(isRunSeed(SEED)).toBe(true);
    expect(isRunSeed('ABC')).toBe(false);
    expect(isRunSeed(SEED.toUpperCase())).toBe(false);
    const bad = startRun({ id: 'run-1', seed: SEED, courseRevision: COURSE_REVISION, at: NOW });
    expect(bad.ok).toBe(false);
  });

  it('formats ids that the schema accepts', () => {
    expect(makeRunId(7)).toBe('RUN-0007');
    expect(makeCycleId('M09', 3)).toBe('CYC-M09-003');
    expect(makeAttemptId('M09', 3, 2)).toBe('ATT-M09-003-02');
    expect(makeRunAttemptId('M13', 1, 'assessment', 2)).toBe('ATT-M13-001-02');
    expect(makeRunAttemptId('M13', 1, 'practice', 2)).toBe('ATT-M13-001-P02');
  });

  it('starts a run open and completes or archives it once', () => {
    const started = run();
    expect(started.completedAt).toBeNull();
    expect(completeRun(started, '2027-01-01T00:00:00.000Z').completedAt).toBe(
      '2027-01-01T00:00:00.000Z',
    );
    expect(completeRun(completeRun(started, NOW), '2027-01-01T00:00:00.000Z').completedAt).toBe(NOW);
    expect(archiveRun(archiveRun(started, NOW), '2027-01-01T00:00:00.000Z').archivedAt).toBe(NOW);
  });

  it('starts a cycle and resets it once', () => {
    expect(cycle().id).toBe('CYC-M01-001');
    expect(resetChapterCycle(cycle(), NOW).resetAt).toBe(NOW);
  });

  it('refuses an attempt in an archived run', () => {
    const result = startAttempt({
      id: makeAttemptId('M01', 1, 1),
      run: archiveRun(run(), NOW),
      cycle: cycle(),
      assessmentId: 'M01',
      purpose: 'assessment',
      attemptNumber: 1,
      assignment: assignment(),
      at: NOW,
    });
    expect(result.ok).toBe(false);
  });

  it('refuses an attempt in a reset cycle or for another chapter', () => {
    const reset = startAttempt({
      id: makeAttemptId('M01', 1, 1),
      run: run(),
      cycle: resetChapterCycle(cycle(), NOW),
      assessmentId: 'M01',
      purpose: 'assessment',
      attemptNumber: 1,
      assignment: assignment(),
      at: NOW,
    });
    expect(reset.ok).toBe(false);

    const wrongChapter = startAttempt({
      id: makeAttemptId('M01', 1, 1),
      run: run(),
      cycle: cycle(),
      assessmentId: 'M02',
      purpose: 'assessment',
      attemptNumber: 1,
      assignment: assignment(),
      at: NOW,
    });
    expect(wrongChapter.ok).toBe(false);
  });

  it('keeps one submission time', () => {
    expect(submitAttempt(attempt(), NOW).submittedAt).toBe(NOW);
    expect(submitAttempt(submitAttempt(attempt(), NOW), '2027-01-01T00:00:00.000Z').submittedAt).toBe(
      NOW,
    );
  });

  it('passes the semantic run-state check', () => {
    const state = {
      activeRunId: 'RUN-0001',
      runs: [run()],
      cycles: [cycle()],
      attempts: [attempt()],
    };
    expect(validateRunState(state)).toEqual([]);
  });

  it('reports an unknown active run, a duplicate id and a dangling attempt', () => {
    const duplicate = attempt();
    const problems = validateRunState({
      activeRunId: 'RUN-0009',
      runs: [run(), run()],
      cycles: [cycle()],
      attempts: [duplicate, duplicate, { ...duplicate, id: 'ATT-M01-001-09', runId: 'RUN-0008' }],
    });
    const text = problems.join('\n');
    expect(text).toContain('Active run RUN-0009');
    expect(text).toContain('Run RUN-0001 is listed twice');
    expect(text).toContain('Attempt ATT-M01-001-01 is listed twice');
    expect(text).toContain('unknown run RUN-0008');
  });

  it('rejects an assignment that lists one item twice', () => {
    const state = {
      activeRunId: 'RUN-0001',
      runs: [run()],
      cycles: [cycle()],
      attempts: [attempt()],
    };
    const broken: RunAttempt = {
      ...attempt(),
      assignment: assignment({ itemIds: ['B-TS01-0001', 'B-TS01-0001'] }),
    };
    expect(validateRunState({ ...state, attempts: [broken] }).join(' ')).toContain('item');
  });
});

describe('progress record with runs', () => {
  it('stores a run, a cycle and an attempt, and refuses a second copy', () => {
    const first = addRun(createEmptyRecord(COURSE_REVISION, NOW), run(), NOW, CONTEXT);
    if (!first.ok) throw new Error(first.error);
    expect(first.record.activeRunId).toBe('RUN-0001');
    expect(addRun(first.record, run(), NOW, CONTEXT).ok).toBe(false);

    const withCycle = addChapterCycle(first.record, cycle(), NOW, CONTEXT);
    if (!withCycle.ok) throw new Error(withCycle.error);
    expect(addChapterCycle(withCycle.record, cycle(), NOW, CONTEXT).ok).toBe(false);

    const withAttempt = addRunAttempt(withCycle.record, attempt(), NOW, CONTEXT);
    if (!withAttempt.ok) throw new Error(withAttempt.error);
    expect(addRunAttempt(withAttempt.record, attempt(), NOW, CONTEXT).ok).toBe(false);
    expect(withAttempt.record.runAttempts).toHaveLength(1);
  });

  it('archives a run and clears the active run', () => {
    const started = addRun(createEmptyRecord(COURSE_REVISION, NOW), run(), NOW, CONTEXT);
    if (!started.ok) throw new Error(started.error);
    const archived = replaceRun(started.record, archiveRun(run(), NOW), NOW, CONTEXT);
    if (!archived.ok) throw new Error(archived.error);
    expect(archived.record.activeRunId).toBeNull();
    expect(archived.record.runs[0]?.archivedAt).toBe(NOW);
    const restored = replaceRun(archived.record, run(), NOW, CONTEXT);
    if (!restored.ok) throw new Error(restored.error);
    expect(restored.record.activeRunId).toBe('RUN-0001');
    expect(replaceRun(started.record, { ...run(), id: 'RUN-0009' }, NOW, CONTEXT).ok).toBe(false);
  });

  it('refuses an attempt started after its run was archived', () => {
    const started = addRun(createEmptyRecord(COURSE_REVISION, NOW), run(), NOW, CONTEXT);
    if (!started.ok) throw new Error(started.error);
    const withCycle = addChapterCycle(started.record, cycle(), NOW, CONTEXT);
    if (!withCycle.ok) throw new Error(withCycle.error);
    const archived = replaceRun(withCycle.record, archiveRun(run(), NOW), NOW, CONTEXT);
    if (!archived.ok) throw new Error(archived.error);
    const late: RunAttempt = {
      ...attempt(),
      startedAt: '2026-12-11T10:01:00.000Z',
      assignment: assignment({ chosenAt: NOW }),
    };
    const result = addRunAttempt(archived.record, late, NOW, CONTEXT);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('started after its run was archived');
  });

  it('refuses invalid run, cycle and attempt transitions', () => {
    const empty = createEmptyRecord(COURSE_REVISION, NOW);
    expect(addRun(empty, { ...run(), seed: 'bad' }, NOW, CONTEXT).ok).toBe(false);
    expect(addRun(empty, { ...run(), courseRevision: 'other' }, NOW, CONTEXT).ok).toBe(false);
    expect(addRun(empty, { ...run(), startedAt: 'not-a-date' }, NOW, CONTEXT).ok).toBe(false);

    const started = addRun(empty, run(), NOW, CONTEXT);
    if (!started.ok) throw new Error(started.error);
    expect(
      addChapterCycle(started.record, { ...cycle(), chapterId: 'M99' }, NOW, CONTEXT).ok,
    ).toBe(false);
    expect(
      addChapterCycle(started.record, { ...cycle(), cycle: -1 }, NOW, CONTEXT).ok,
    ).toBe(false);
    expect(
      addChapterCycle(started.record, { ...cycle(), startedAt: 'not-a-date' }, NOW, CONTEXT).ok,
    ).toBe(false);

    const withCycle = addChapterCycle(started.record, cycle(), NOW, CONTEXT);
    if (!withCycle.ok) throw new Error(withCycle.error);
    expect(
      addRunAttempt(withCycle.record, { ...attempt(), assessmentId: 'M99' }, NOW, CONTEXT).ok,
    ).toBe(false);
    expect(
      addRunAttempt(
        withCycle.record,
        { ...attempt(), assignment: { ...assignment(), itemIds: [] } },
        NOW,
        CONTEXT,
      ).ok,
    ).toBe(false);
    expect(
      replaceRun(started.record, { ...run(), seed: 'bad' }, NOW, CONTEXT).ok,
    ).toBe(false);
  });
});
