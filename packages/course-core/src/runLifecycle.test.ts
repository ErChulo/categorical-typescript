import { describe, expect, it } from 'vitest';
import {
  gradeReviewedAssessment,
  type AssessmentDefinition,
  type CapstoneAssessmentDefinition,
} from './assessment.ts';
import {
  CAPSTONES,
  COURSE_MODULES,
  COURSE_REVISION,
  chapterResetScope,
  type LocalizedText,
} from './curriculum.ts';
import { startChapterCycle } from './courseRun.ts';
import { gradeAttempt } from './grading.ts';
import { validateImportedProgress, type ProgressImportContext } from './importValidation.ts';
import {
  addAttempt,
  addCapstoneAttempt,
  addChapterCycle,
  createEmptyRecord,
  deriveModuleStatus,
  ensureCourseRun,
  markCapstonePassed,
  markLessonComplete,
  missingPrerequisites,
  modulesFor,
  markModulePassed,
  resetChapterProgress,
  restartCourseRun,
  type ProgressRecord,
} from './progress.ts';
import { PROGRESS_SCHEMA_VERSION, parseProgressText, serializeProgress } from './schema.ts';

const T0 = '2026-12-18T10:00:00.000Z';
/** A learner from revision 2026.1, where M13 had no prerequisite. */
const migrated = (language: 'en' | 'es' = 'en'): ProgressRecord => ({
  ...createEmptyRecord(COURSE_REVISION, T0, language, 'light'),
  waivedPrerequisites: ['M13'],
});
const T1 = '2026-12-18T10:01:00.000Z';
const T2 = '2026-12-18T10:02:00.000Z';
const T3 = '2026-12-18T10:03:00.000Z';
const T4 = '2026-12-18T10:04:00.000Z';
const SEED_A = '00112233445566778899aabbccddeeff';
const SEED_B = 'ffeeddccbbaa99887766554433221100';

const TEXT: LocalizedText = { en: 'Text.', es: 'Texto.' };
const PART_IDS = ['p0', 'p1', 'p2', 'p3', 'p4'] as const;

function reviewedAssessment(moduleId: string): AssessmentDefinition {
  return {
    version: 1,
    moduleId,
    status: 'reviewed',
    blueprint: {
      id: `${moduleId.toLowerCase()}-test`,
      version: 1,
      count: 1,
      objectives: ['C-TEST'],
      difficulties: [2],
      codes: ['MA02'],
    },
    parts: PART_IDS.map((partId) => ({
      id: partId,
      title: TEXT,
      prompt: TEXT,
      bankItemIds: ['B-MA02-0001'],
      rubric: [1, 2, 3, 4].map((index) => ({
        id: `criterion-${index}`,
        points: 5,
        text: TEXT,
      })),
      checks: [{ id: `${partId}-a`, prompt: TEXT, answers: ['1'] }],
    })),
  };
}

const CONTEXT: ProgressImportContext = {
  modules: COURSE_MODULES,
  assessments: [reviewedAssessment('M13'), reviewedAssessment('M14')],
  capstones: CAPSTONES,
  capstoneAssessments: [],
  courseRevision: COURSE_REVISION,
  bankItemIds: ['B-MA02-0001'],
};

const CAPSTONE_ASSESSMENT: CapstoneAssessmentDefinition = {
  version: 1,
  capstoneId: 'C01',
  status: 'reviewed',
  parts: [1, 2, 3, 4, 5].map((index) => ({
    id: `cap-part-${index}`,
    title: { en: `Capstone part ${index}`, es: `Parte ${index} del capstone` },
    prompt: { en: 'Explain your design.', es: 'Explica tu diseño.' },
    rubric: [1, 2, 3, 4].map((criterion) => ({
      id: `cap-criterion-${index}-${criterion}`,
      points: 5,
      text: { en: 'Criterion', es: 'Criterio' },
    })),
    checks: [
      {
        id: `cap-part-${index}-check`,
        prompt: { en: 'State the result.', es: 'Indica el resultado.' },
        answers: ['yes'],
      },
    ],
  })),
};

const REVIEWED_CONTEXT: ProgressImportContext = {
  ...CONTEXT,
  capstoneAssessments: [CAPSTONE_ASSESSMENT],
};

const m01 = COURSE_MODULES.find((module) => module.id === 'M01')!;
const m13 = COURSE_MODULES.find((module) => module.id === 'M13')!;
const m14 = COURSE_MODULES.find((module) => module.id === 'M14')!;

function started(record?: ProgressRecord): ProgressRecord {
  const ensured = ensureCourseRun(
    record ?? migrated(),
    { seed: SEED_A, at: T1 },
    CONTEXT,
  );
  if (!ensured.ok) throw new Error(ensured.error);
  return ensured.record;
}

/** Pass M13 or M14 with a reviewed fixture assessment, the real lessons and valid evidence. */
function passModule(record: ProgressRecord, moduleId: 'M13' | 'M14', at: string): ProgressRecord {
  const module = moduleId === 'M13' ? m13 : m14;
  const assessment = CONTEXT.assessments.find((item) => item.moduleId === moduleId)!;
  let next = record;
  for (const lesson of module.lessons.filter((item) => item.authored)) {
    const completed = markLessonComplete(next, module, lesson.id, at, CONTEXT);
    if (!completed.ok) throw new Error(completed.error);
    next = completed.record;
  }
  const responses = Object.fromEntries(
    assessment.parts.flatMap((part) =>
      part.checks.map((check) => [check.id, check.answers[0] ?? '']),
    ),
  );
  const grade = gradeReviewedAssessment(assessment.parts, responses);
  const graded = gradeAttempt({
    assessmentId: moduleId,
    at,
    variant: 1,
    hintsUsed: 0,
    scores: assessment.parts.map((part, index) => ({
      part: part.id,
      points: grade.scores[index]?.points ?? 0,
      evidence: 'Reviewed evidence.',
    })),
    criticalErrors: grade.criticalErrors,
  });
  if (!graded.ok) throw new Error(graded.error);
  const added = addAttempt(next, moduleId, graded.attempt, at, CONTEXT);
  if (!added.ok) throw new Error(added.error);
  const passed = markModulePassed(added.record, module, graded.attempt, at, CONTEXT);
  if (!passed.ok) throw new Error(passed.error);
  return passed.record;
}

function passCapstone(record: ProgressRecord, at: string): ProgressRecord {
  const responses = Object.fromEntries(
    CAPSTONE_ASSESSMENT.parts.flatMap((part) =>
      part.checks.map((check) => [check.id, check.answers[0] ?? '']),
    ),
  );
  const grade = gradeReviewedAssessment(CAPSTONE_ASSESSMENT.parts, responses);
  const graded = gradeAttempt({
    assessmentId: 'C01',
    at,
    variant: 1,
    hintsUsed: 0,
    scores: CAPSTONE_ASSESSMENT.parts.map((part, index) => ({
      part: part.id,
      points: grade.scores[index]?.points ?? 0,
      evidence: 'Capstone evidence.',
    })),
    criticalErrors: grade.criticalErrors,
  });
  if (!graded.ok) throw new Error(graded.error);
  const added = addCapstoneAttempt(record, 'C01', graded.attempt, at, REVIEWED_CONTEXT);
  if (!added.ok) throw new Error(added.error);
  const passed = markCapstonePassed(
    added.record,
    'C01',
    'Accepted against the stated criteria.',
    at,
    REVIEWED_CONTEXT,
  );
  if (!passed.ok) throw new Error(passed.error);
  return passed.record;
}

function addCycle(record: ProgressRecord, chapterId: string, at: string): ProgressRecord {
  const cycle = startChapterCycle({ chapterId, cycle: 1, at });
  if (!cycle.ok) throw new Error(cycle.error);
  const added = addChapterCycle(record, cycle.value, at, CONTEXT);
  if (!added.ok) throw new Error(added.error);
  return added.record;
}

describe('course run lifecycle', () => {
  it('starts a first run and resumes it unchanged on the next open', () => {
    const empty = createEmptyRecord(COURSE_REVISION, T0, 'es', 'light');
    const first = ensureCourseRun(empty, { seed: SEED_A, at: T1 }, CONTEXT);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.record.activeRunId).toBe('RUN-0001');
    expect(first.record.runs).toEqual([
      {
        id: 'RUN-0001',
        seed: SEED_A,
        courseRevision: COURSE_REVISION,
        startedAt: T1,
        completedAt: null,
        archivedAt: null,
      },
    ]);
    expect(first.record.language).toBe('es');
    expect(first.record.theme).toBe('light');
    expect(validateImportedProgress(first.record, CONTEXT).ok).toBe(true);

    const resumed = ensureCourseRun(first.record, { seed: SEED_B, at: T2 }, CONTEXT);
    if (!resumed.ok) throw new Error(resumed.error);
    expect(resumed.record).toEqual(first.record);
  });

  it('refuses an invalid seed and leaves the record without a run', () => {
    const empty = createEmptyRecord(COURSE_REVISION, T0);
    const bad = ensureCourseRun(empty, { seed: 'not-a-seed', at: T1 }, CONTEXT);
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.error).toContain('32 lowercase hex characters');
    expect(empty.activeRunId).toBeNull();
    expect(empty.runs).toEqual([]);
  });

  it('names every module and capstone that depends on a chapter', () => {
    const m01Scope = chapterResetScope(COURSE_MODULES, CAPSTONES, 'M01');
    expect(m01Scope.modules).toContain('M01');
    expect(m01Scope.modules).toContain('M02');
    expect(m01Scope.modules).toContain('M12');
    // M13 now follows M12, so the chain from M01 reaches it and the capstones.
    expect(m01Scope.modules).toContain('M13');
    expect(m01Scope.capstones).toEqual(CAPSTONES.map((capstone) => capstone.id));

    // For a learner with a waived M13, the graph stops before M13 as it did in 2026.1.
    const waivedScope = chapterResetScope(
      modulesFor(migrated(), COURSE_MODULES),
      CAPSTONES,
      'M01',
    );
    expect(waivedScope.modules).toContain('M12');
    expect(waivedScope.modules).not.toContain('M13');
    expect(waivedScope.capstones).toEqual([]);

    // Nothing depends on a roadmap module.
    expect(chapterResetScope(COURSE_MODULES, CAPSTONES, 'M15')).toEqual({
      modules: ['M15'],
      capstones: [],
    });

    const m13Scope = chapterResetScope(COURSE_MODULES, CAPSTONES, 'M13');
    expect(m13Scope.modules.slice(0, 2)).toEqual(['M13', 'M14']);
    expect(m13Scope.modules).not.toContain('M12');
    expect(m13Scope.capstones).toEqual(CAPSTONES.map((capstone) => capstone.id));

    const m14Scope = chapterResetScope(COURSE_MODULES, CAPSTONES, 'M14');
    expect(m14Scope.modules).toContain('M14');
    expect(m14Scope.modules).not.toContain('M13');
    expect(m14Scope.capstones).toEqual(CAPSTONES.map((capstone) => capstone.id));
  });

  it('restarts the course: archives the run and progress, keeps history and preferences', () => {
    let record = started(migrated('es'));
    record = passModule(record, 'M13', T1);
    record = addCycle(record, 'M01', T1);

    const restarted = restartCourseRun(record, { seed: SEED_B, at: T2 }, CONTEXT);
    expect(restarted.ok).toBe(true);
    if (!restarted.ok) return;
    const next = restarted.record;

    expect(next.activeRunId).toBe('RUN-0002');
    expect(next.runs.map((run) => run.id)).toEqual(['RUN-0001', 'RUN-0002']);
    expect(next.runs[0]).toMatchObject({ id: 'RUN-0001', archivedAt: T2 });
    expect(next.runs[1]).toMatchObject({
      id: 'RUN-0002',
      seed: SEED_B,
      startedAt: T2,
      archivedAt: null,
    });
    expect(next.modules).toEqual({});
    expect(next.capstones).toEqual({});
    // The old run is closed, so its open chapter cycle closes at the same time.
    expect(next.chapterCycles).toEqual(record.chapterCycles.map((cycle) => ({ ...cycle, resetAt: T2 })));
    expect(next.archived).toHaveLength(1);
    expect(next.archived[0]).toMatchObject({
      kind: 'course-restart',
      at: T2,
      chapterId: null,
      runId: 'RUN-0001',
    });
    expect(next.archived[0]?.modules['M13']?.passedAt).toBe(T1);
    expect(next.language).toBe('es');
    expect(next.theme).toBe('light');
    expect(next.createdAt).toBe(T0);
    expect(validateImportedProgress(next, CONTEXT).ok).toBe(true);
    expect(parseProgressText(serializeProgress(next)).ok).toBe(true);
  });

  it('resets one chapter: new cycle, archived mastery, unrelated progress kept', () => {
    let record = started();
    const lesson = markLessonComplete(record, m01, 'M01.L1', T1, CONTEXT);
    if (!lesson.ok) throw new Error(lesson.error);
    record = lesson.record;
    record = passModule(record, 'M13', T1);
    record = passModule(record, 'M14', T1);
    record = addCycle(record, 'M13', T1);

    const reset = resetChapterProgress(record, 'M13', { at: T2 }, CONTEXT);
    expect(reset.ok).toBe(true);
    if (!reset.ok) return;
    const next = reset.record;

    expect(next.activeRunId).toBe('RUN-0001');
    expect(next.modules['M13']).toBeUndefined();
    expect(next.modules['M14']).toBeUndefined();
    expect(next.modules['M01']).toEqual(record.modules['M01']);
    expect(next.chapterCycles).toHaveLength(2);
    expect(next.chapterCycles[0]).toMatchObject({ id: 'CYC-M13-001', resetAt: T2 });
    expect(next.chapterCycles[1]).toMatchObject({
      id: 'CYC-M13-002',
      chapterId: 'M13',
      cycle: 2,
      startedAt: T2,
      resetAt: null,
    });
    expect(next.archived).toHaveLength(1);
    expect(next.archived[0]).toMatchObject({
      kind: 'chapter-reset',
      at: T2,
      chapterId: 'M13',
      runId: null,
    });
    expect(next.archived[0]?.modules['M13']?.passedAt).toBe(T1);
    expect(next.archived[0]?.modules['M14']?.passedAt).toBe(T1);
    expect(next.archived[0]?.capstones).toEqual({});
    expect(deriveModuleStatus(next, m13, COURSE_MODULES)).toBe('AVAILABLE');
    expect(missingPrerequisites(next, m13)).toEqual([]);
    expect(missingPrerequisites(next, m14)).toEqual(['M13']);
    expect(validateImportedProgress(next, CONTEXT).ok).toBe(true);
    expect(parseProgressText(serializeProgress(next)).ok).toBe(true);

    const second = resetChapterProgress(next, 'M13', { at: T3 }, CONTEXT);
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.record.chapterCycles).toHaveLength(3);
    expect(second.record.chapterCycles[1]).toMatchObject({ id: 'CYC-M13-002', resetAt: T3 });
    expect(second.record.chapterCycles[2]).toMatchObject({
      id: 'CYC-M13-003',
      cycle: 3,
      startedAt: T3,
    });
    expect(second.record.archived).toHaveLength(1);
  });

  it('archives capstone passes when a dependent chapter is reset', () => {
    let record = started();
    record = passModule(record, 'M13', T1);
    record = passModule(record, 'M14', T1);
    record = passCapstone(record, T1);
    expect(record.capstones['C01']?.passedAt).toBe(T1);

    const reset = resetChapterProgress(record, 'M13', { at: T2 }, REVIEWED_CONTEXT);
    if (!reset.ok) throw new Error(reset.error);
    expect(reset.record.capstones).toEqual({});
    expect(reset.record.archived[0]?.capstones['C01']).toMatchObject({
      passedAt: T1,
      evidence: 'Accepted against the stated criteria.',
    });
    expect(validateImportedProgress(reset.record, REVIEWED_CONTEXT).ok).toBe(true);

    const foreignChapter: ProgressRecord = {
      ...reset.record,
      archived: [
        {
          ...reset.record.archived[0]!,
          kind: 'chapter-reset',
          // No capstone depends on a roadmap chapter.
          chapterId: 'M15',
          runId: null,
          modules: {},
        },
      ],
    };
    const checkedForeign = validateImportedProgress(foreignChapter, REVIEWED_CONTEXT);
    expect(checkedForeign.ok).toBe(false);
    if (!checkedForeign.ok) {
      expect(checkedForeign.error).toContain('includes capstone C01');
      expect(checkedForeign.error).toContain("outside that chapter's reset scope");
    }
  });

  it('refuses a chapter reset or course restart with an unknown chapter or no active run', () => {
    const active = started();
    const unknown = resetChapterProgress(active, 'M99', { at: T2 }, CONTEXT);
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) expect(unknown.error).toContain('Unknown chapter M99');

    const withoutRun = createEmptyRecord(COURSE_REVISION, T0);
    const noRun = resetChapterProgress(withoutRun, 'M13', { at: T1 }, CONTEXT);
    expect(noRun.ok).toBe(false);
    if (!noRun.ok) expect(noRun.error).toContain('active course run');

    const noRestartRun = restartCourseRun(withoutRun, { seed: SEED_B, at: T1 }, CONTEXT);
    expect(noRestartRun.ok).toBe(false);
    if (!noRestartRun.ok) expect(noRestartRun.error).toContain('active course run');
  });

  it('rejects archived progress that names an unknown module or capstone', () => {
    let record = started();
    record = passModule(record, 'M13', T1);
    const reset = resetChapterProgress(record, 'M13', { at: T2 }, CONTEXT);
    if (!reset.ok) throw new Error(reset.error);
    const entry = reset.record.archived[0]!;

    const unknownModule: ProgressRecord = {
      ...reset.record,
      archived: [
        {
          ...entry,
          modules: {
            ...entry.modules,
            M99: { lessonsCompleted: [], passedAt: null, attempts: [] },
          },
        },
      ],
    };
    const checkedModule = validateImportedProgress(unknownModule, CONTEXT);
    expect(checkedModule.ok).toBe(false);
    if (!checkedModule.ok) expect(checkedModule.error).toContain('unknown module M99');

    const unknownCapstone: ProgressRecord = {
      ...reset.record,
      archived: [
        {
          kind: 'chapter-reset',
          at: T2,
          chapterId: 'M13',
          runId: null,
          modules: {},
          capstones: { C99: { passedAt: null, evidence: '', attempts: [] } },
        },
      ],
    };
    const checkedCapstone = validateImportedProgress(unknownCapstone, CONTEXT);
    expect(checkedCapstone.ok).toBe(false);
    if (!checkedCapstone.ok) expect(checkedCapstone.error).toContain('unknown capstone C99');

    const badLesson: ProgressRecord = {
      ...reset.record,
      archived: [
        {
          ...entry,
          modules: {
            ...entry.modules,
            M13: { lessonsCompleted: ['M99.L9'], passedAt: null, attempts: [] },
          },
        },
      ],
    };
    const checkedLesson = validateImportedProgress(badLesson, CONTEXT);
    expect(checkedLesson.ok).toBe(false);
    if (!checkedLesson.ok) expect(checkedLesson.error).toContain('not an authored lesson');

    const foreignChapter: ProgressRecord = {
      ...reset.record,
      archived: [
        {
          ...entry,
          kind: 'chapter-reset',
          chapterId: 'M15',
          runId: null,
        },
      ],
    };
    const checkedForeign = validateImportedProgress(foreignChapter, CONTEXT);
    expect(checkedForeign.ok).toBe(false);
    if (!checkedForeign.ok) {
      expect(checkedForeign.error).toContain('includes module M13');
      expect(checkedForeign.error).toContain("outside that chapter's reset scope");
    }

    const unknownChapter: ProgressRecord = {
      ...reset.record,
      archived: [
        {
          kind: 'chapter-reset',
          at: T2,
          chapterId: 'M99',
          runId: null,
          modules: {},
          capstones: {},
        },
      ],
    };
    const checkedChapter = validateImportedProgress(unknownChapter, CONTEXT);
    expect(checkedChapter.ok).toBe(false);
    if (!checkedChapter.ok) expect(checkedChapter.error).toContain('unknown chapter M99');

    const unknownRun: ProgressRecord = {
      ...started(),
      archived: [
        {
          kind: 'course-restart',
          at: T2,
          chapterId: null,
          runId: 'RUN-0099',
          modules: {},
          capstones: {},
        },
      ],
    };
    const checkedRun = validateImportedProgress(unknownRun, CONTEXT);
    expect(checkedRun.ok).toBe(false);
    if (!checkedRun.ok) expect(checkedRun.error).toContain('unknown run RUN-0099');

    const activeRunArchive: ProgressRecord = {
      ...started(),
      archived: [
        {
          kind: 'course-restart',
          at: T2,
          chapterId: null,
          runId: 'RUN-0001',
          modules: {},
          capstones: {},
        },
      ],
    };
    const checkedActiveRun = validateImportedProgress(activeRunArchive, CONTEXT);
    expect(checkedActiveRun.ok).toBe(false);
    if (!checkedActiveRun.ok) {
      expect(checkedActiveRun.error).toContain('run RUN-0001, which is not archived');
    }
  });

  it('keeps the newest two archives when a third reset or restart records progress', () => {
    let resetRecord = started();
    for (const [completeAt, resetAt] of [
      [T1, T2],
      [T2, T3],
      [T3, T4],
    ] as const) {
      const completed = markLessonComplete(resetRecord, m01, 'M01.L1', completeAt, CONTEXT);
      if (!completed.ok) throw new Error(completed.error);
      resetRecord = completed.record;
      const reset = resetChapterProgress(resetRecord, 'M01', { at: resetAt }, CONTEXT);
      expect(reset.ok).toBe(true);
      if (!reset.ok) return;
      resetRecord = reset.record;
    }
    expect(resetRecord.archived).toHaveLength(2);
    expect(resetRecord.archived.map((entry) => entry.at)).toEqual([T3, T4]);
    expect(resetRecord.archived.every((entry) => entry.kind === 'chapter-reset')).toBe(true);
    expect(
      resetRecord.archived.map((entry) =>
        entry.kind === 'chapter-reset' ? entry.chapterId : null,
      ),
    ).toEqual(['M01', 'M01']);
    expect(validateImportedProgress(resetRecord, CONTEXT).ok).toBe(true);

    let restartRecord = started();
    for (const [completeAt, restartAt] of [
      [T1, T2],
      [T2, T3],
      [T3, T4],
    ] as const) {
      const completed = markLessonComplete(restartRecord, m01, 'M01.L1', completeAt, CONTEXT);
      if (!completed.ok) throw new Error(completed.error);
      restartRecord = completed.record;
      const restarted = restartCourseRun(restartRecord, { seed: SEED_B, at: restartAt }, CONTEXT);
      expect(restarted.ok).toBe(true);
      if (!restarted.ok) return;
      restartRecord = restarted.record;
    }
    expect(restartRecord.archived).toHaveLength(2);
    expect(restartRecord.archived.map((entry) => entry.at)).toEqual([T3, T4]);
    expect(restartRecord.archived.every((entry) => entry.kind === 'course-restart')).toBe(true);
    expect(
      restartRecord.archived.map((entry) =>
        entry.kind === 'course-restart' ? entry.runId : null,
      ),
    ).toEqual(['RUN-0002', 'RUN-0003']);
    expect(restartRecord.runs.map((run) => run.id)).toEqual(['RUN-0001', 'RUN-0002', 'RUN-0003', 'RUN-0004']);
    expect(validateImportedProgress(restartRecord, CONTEXT).ok).toBe(true);
  });

  it('rejects archived module and capstone passes without a reviewed assessment', () => {
    const passingAttempt = (assessmentId: string) => {
      const graded = gradeAttempt({
        assessmentId,
        at: T1,
        variant: 1,
        hintsUsed: 0,
        scores: PART_IDS.map((part) => ({ part, points: 20, evidence: 'Reviewed evidence.' })),
        criticalErrors: [],
      });
      if (!graded.ok) throw new Error(graded.error);
      return graded.attempt;
    };
    const forgedModule: ProgressRecord = {
      ...started(),
      archived: [
        {
          kind: 'chapter-reset',
          at: T2,
          chapterId: 'M01',
          runId: null,
          modules: {
            M01: {
              lessonsCompleted: m01.lessons.filter((lesson) => lesson.authored).map((lesson) => lesson.id),
              passedAt: T1,
              attempts: [passingAttempt('M01')],
            },
          },
          capstones: {},
        },
      ],
    };
    const checkedModule = validateImportedProgress(forgedModule, CONTEXT);
    expect(checkedModule.ok).toBe(false);
    if (!checkedModule.ok) {
      expect(checkedModule.error).toContain(
        'Archived M01 is marked passed, but it has no reviewed assessment.',
      );
    }

    const forgedCapstone: ProgressRecord = {
      ...started(),
      archived: [
        {
          kind: 'chapter-reset',
          at: T2,
          chapterId: 'M13',
          runId: null,
          modules: {},
          capstones: {
            C01: {
              passedAt: T1,
              evidence: 'Accepted against the stated criteria.',
              attempts: [passingAttempt('C01')],
            },
          },
        },
      ],
    };
    const checkedCapstone = validateImportedProgress(forgedCapstone, CONTEXT);
    expect(checkedCapstone.ok).toBe(false);
    if (!checkedCapstone.ok) {
      expect(checkedCapstone.error).toContain(
        'Archived capstone C01 is marked passed, but it has no reviewed capstone assessment.',
      );
    }
  });
});

describe('progress schema version 6', () => {
  it('migrates a version 4 record and adds an empty archive', () => {
    const v4 = {
      schemaVersion: 4,
      courseRevision: COURSE_REVISION,
      language: 'es',
      theme: 'light',
      modules: {},
      activeRunId: null,
      runs: [],
      chapterCycles: [],
      runAttempts: [],
      capstones: {},
      createdAt: T0,
      updatedAt: T0,
    };
    const parsed = parseProgressText(JSON.stringify(v4));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
    expect(parsed.record.archived).toEqual([]);
    expect(parsed.record.language).toBe('es');
  });

  it('migrates a version 5 record and adds archived chapter and run ids', () => {
    let record = started();
    const m01Lesson = markLessonComplete(record, m01, 'M01.L1', T1, CONTEXT);
    if (!m01Lesson.ok) throw new Error(m01Lesson.error);
    record = m01Lesson.record;
    const reset = resetChapterProgress(record, 'M01', { at: T2 }, CONTEXT);
    if (!reset.ok) throw new Error(reset.error);
    record = reset.record;
    const m13Lesson = markLessonComplete(record, m13, 'M13.L1', T2, CONTEXT);
    if (!m13Lesson.ok) throw new Error(m13Lesson.error);
    record = m13Lesson.record;
    const restarted = restartCourseRun(record, { seed: SEED_B, at: T3 }, CONTEXT);
    if (!restarted.ok) throw new Error(restarted.error);
    record = restarted.record;

    const { waivedPrerequisites: _waived, earlierPractice: _practice, ...older } = record;
    const v5 = {
      ...older,
      schemaVersion: 5,
      archived: record.archived.map(({ kind, at, modules, capstones }) => ({
        kind,
        at,
        modules,
        capstones,
      })),
    };
    const parsed = parseProgressText(JSON.stringify(v5));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
    expect(parsed.record.archived).toHaveLength(2);
    expect(parsed.record.archived[0]).toMatchObject({
      kind: 'chapter-reset',
      at: T2,
      chapterId: 'M01',
      runId: null,
    });
    expect(parsed.record.archived[1]).toMatchObject({
      kind: 'course-restart',
      at: T3,
      chapterId: null,
      runId: 'RUN-0001',
    });
    expect(validateImportedProgress(parsed.record, CONTEXT).ok).toBe(true);
    expect(parseProgressText(serializeProgress(parsed.record)).ok).toBe(true);
  });

  it('migrates colliding version 5 chapter resets by their archived modules', () => {
    let record = started();
    const m01Lesson = markLessonComplete(record, m01, 'M01.L1', T1, CONTEXT);
    if (!m01Lesson.ok) throw new Error(m01Lesson.error);
    record = m01Lesson.record;
    const firstReset = resetChapterProgress(record, 'M01', { at: T2 }, CONTEXT);
    if (!firstReset.ok) throw new Error(firstReset.error);
    record = firstReset.record;

    const m01Again = markLessonComplete(record, m01, 'M01.L1', T3, CONTEXT);
    if (!m01Again.ok) throw new Error(m01Again.error);
    record = m01Again.record;
    const m13Lesson = markLessonComplete(record, m13, 'M13.L1', T3, CONTEXT);
    if (!m13Lesson.ok) throw new Error(m13Lesson.error);
    record = m13Lesson.record;

    const m13Reset = resetChapterProgress(record, 'M13', { at: T4 }, CONTEXT);
    if (!m13Reset.ok) throw new Error(m13Reset.error);
    record = m13Reset.record;
    const m01SecondReset = resetChapterProgress(record, 'M01', { at: T4 }, CONTEXT);
    if (!m01SecondReset.ok) throw new Error(m01SecondReset.error);
    record = m01SecondReset.record;

    expect(record.archived).toHaveLength(2);
    expect(record.archived.map((entry) => entry.at)).toEqual([T4, T4]);
    expect(record.chapterCycles).toContainEqual(
      expect.objectContaining({ chapterId: 'M01', cycle: 1, resetAt: T4 }),
    );
    expect(record.chapterCycles).toContainEqual(
      expect.objectContaining({ chapterId: 'M01', cycle: 2, startedAt: T4 }),
    );
    expect(record.chapterCycles).toContainEqual(
      expect.objectContaining({ chapterId: 'M13', cycle: 1, startedAt: T4 }),
    );

    const { waivedPrerequisites: _waived, earlierPractice: _practice, ...older } = record;
    const v5 = {
      ...older,
      schemaVersion: 5,
      archived: record.archived.map(({ kind, at, modules, capstones }) => ({
        kind,
        at,
        modules,
        capstones,
      })),
    };
    const parsed = parseProgressText(JSON.stringify(v5));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.archived).toHaveLength(2);
    expect(parsed.record.archived[0]).toMatchObject({
      kind: 'chapter-reset',
      at: T4,
      chapterId: 'M13',
      runId: null,
    });
    expect(parsed.record.archived[1]).toMatchObject({
      kind: 'chapter-reset',
      at: T4,
      chapterId: 'M01',
      runId: null,
    });
    expect(validateImportedProgress(parsed.record, CONTEXT).ok).toBe(true);
  });

  it('rejects a version 5 archive with no matching or ambiguous chapter cycle or run', () => {
    const base = {
      schemaVersion: 5,
      courseRevision: COURSE_REVISION,
      language: 'en',
      theme: 'light',
      modules: {},
      activeRunId: null,
      runs: [],
      chapterCycles: [],
      runAttempts: [],
      capstones: {},
      createdAt: T0,
      updatedAt: T2,
    };
    const reset = parseProgressText(
      JSON.stringify({
        ...base,
        archived: [{ kind: 'chapter-reset', at: T2, modules: {}, capstones: {} }],
      }),
    );
    expect(reset.ok).toBe(false);
    if (!reset.ok) expect(reset.error).toContain('cannot match this chapter reset to one chapter');

    const ambiguousChapter = parseProgressText(
      JSON.stringify({
        ...base,
        chapterCycles: [
          { id: 'CYC-M01-001', chapterId: 'M01', cycle: 1, startedAt: T2, resetAt: null },
          { id: 'CYC-M13-001', chapterId: 'M13', cycle: 1, startedAt: T2, resetAt: null },
        ],
        archived: [{ kind: 'chapter-reset', at: T2, modules: {}, capstones: {} }],
      }),
    );
    expect(ambiguousChapter.ok).toBe(false);
    if (!ambiguousChapter.ok) {
      expect(ambiguousChapter.error).toContain('cannot match this chapter reset to one chapter');
    }

    const restart = parseProgressText(
      JSON.stringify({
        ...base,
        archived: [{ kind: 'course-restart', at: T2, modules: {}, capstones: {} }],
      }),
    );
    expect(restart.ok).toBe(false);
    if (!restart.ok) expect(restart.error).toContain('cannot match this course restart to one run');

    const ambiguousRun = parseProgressText(
      JSON.stringify({
        ...base,
        runs: [
          {
            id: 'RUN-0001',
            seed: SEED_A,
            courseRevision: COURSE_REVISION,
            startedAt: T1,
            completedAt: null,
            archivedAt: T2,
          },
          {
            id: 'RUN-0002',
            seed: SEED_B,
            courseRevision: COURSE_REVISION,
            startedAt: T1,
            completedAt: null,
            archivedAt: T2,
          },
        ],
        archived: [{ kind: 'course-restart', at: T2, modules: {}, capstones: {} }],
      }),
    );
    expect(ambiguousRun.ok).toBe(false);
    if (!ambiguousRun.ok) {
      expect(ambiguousRun.error).toContain('cannot match this course restart to one run');
    }
  });
});
