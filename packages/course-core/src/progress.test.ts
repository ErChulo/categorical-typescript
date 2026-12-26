import { describe, expect, it } from 'vitest';
import { earlierGrade } from './earlierGrade.ts';
import { type AssessmentDefinition } from './assessment.ts';
import {
  CAPSTONES,
  COURSE_MODULES,
  COURSE_REVISION,
  authoredLessons,
  writtenModules,
  type CourseModule,
  type LocalizedText,
} from './curriculum.ts';
import { gradeAttempt, type Attempt, type Variant } from './grading.ts';
import { validateImportedProgress, type ProgressImportContext } from './importValidation.ts';
import {
  PROGRESS_SCHEMA_VERSION,
  addAttempt,
  attemptsFor,
  closeRunAttempt,
  courseProgress,
  createEmptyRecord,
  deriveModuleStatus,
  ensureCourseRun,
  lessonProgress,
  markLessonComplete,
  markLessonIncomplete,
  markModulePassed,
  missingPrerequisites,
  nextModuleStep,
  openRunAttempt,
  resetLessonProgress,
  withLanguage,
  type ProgressRecord,
} from './progress.ts';
import type { SelectableItem } from './selector.ts';
import { MAX_IMPORT_BYTES, parseProgressText, serializeProgress } from './schema.ts';

const NOW = '2026-12-09T10:00:00.000Z';
const modules = COURSE_MODULES;
const m01 = modules.find((module) => module.id === 'M01')!;
const m02 = modules.find((module) => module.id === 'M02')!;
const m13 = modules.find((module) => module.id === 'M13')!;
const m14 = modules.find((module) => module.id === 'M14')!;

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

const baseContext: ProgressImportContext = {
  modules,
  assessments: [reviewedAssessment('M13'), reviewedAssessment('M14')],
  capstones: CAPSTONES,
  capstoneAssessments: [],
  courseRevision: COURSE_REVISION,
  bankItemIds: ['B-MA02-0001'],
};

const fresh = (): ProgressRecord => createEmptyRecord(COURSE_REVISION, NOW);
/** A learner from revision 2026.1, where M13 had no prerequisite. */
const empty = (): ProgressRecord => ({ ...fresh(), waivedPrerequisites: ['M13'] });

const attemptAt = (variant: Variant, points = 10): Attempt => {
  const result = gradeAttempt({
    assessmentId: 'M01',
    at: NOW,
    variant,
    hintsUsed: 1,
    scores: [0, 1, 2, 3, 4].map((index) => ({
      part: `p${index}`,
      points,
      evidence: 'Derived.',
    })),
    criticalErrors: [],
  });
  if (!result.ok) throw new Error(result.error);
  return result.attempt;
};

function reviewedAttempt(
  moduleId: string,
  options: { variant?: Variant; correct?: boolean } = {},
): Attempt {
  const assessment = baseContext.assessments.find((item) => item.moduleId === moduleId);
  if (assessment === undefined) throw new Error(`missing fixture assessment ${moduleId}`);
  const responses = Object.fromEntries(
    assessment.parts.flatMap((part) =>
      part.checks.map((check) => [
        check.id,
        options.correct === false ? 'wrong' : (check.answers[0] ?? ''),
      ]),
    ),
  );
  const grade = earlierGrade(assessment.parts, responses);
  const result = gradeAttempt({
    assessmentId: moduleId,
    at: NOW,
    variant: options.variant ?? 1,
    hintsUsed: 0,
    scores: assessment.parts.map((part, index) => ({
      part: part.id,
      points: grade.scores[index]?.points ?? 0,
      evidence: `Evidence for ${part.id}.`,
    })),
    criticalErrors: grade.criticalErrors,
  });
  if (!result.ok) throw new Error(result.error);
  return result.attempt;
}

function completeLessons(
  record: ProgressRecord,
  module: (typeof modules)[number],
  context: ProgressImportContext = baseContext,
): ProgressRecord {
  let next = record;
  for (const lesson of module.lessons.filter((item) => item.authored)) {
    const completed = markLessonComplete(next, module, lesson.id, NOW, context);
    if (!completed.ok) throw new Error(completed.error);
    next = completed.record;
  }
  return next;
}

function addAttemptTo(
  record: ProgressRecord,
  moduleId: string,
  attempt: Attempt,
  context: ProgressImportContext = baseContext,
  at = NOW,
): ProgressRecord {
  const added = addAttempt(record, moduleId, attempt, at, context);
  if (!added.ok) throw new Error(added.error);
  return added.record;
}

const passModule = (
  record: ProgressRecord,
  moduleId: string,
  context: ProgressImportContext = baseContext,
): ProgressRecord => {
  const module = modules.find((item) => item.id === moduleId);
  if (module === undefined) throw new Error(`missing module ${moduleId}`);
  const attempt = reviewedAttempt(moduleId);
  const withAttempt = addAttemptTo(completeLessons(record, module, context), moduleId, attempt, context);
  const passed = markModulePassed(withAttempt, module, attempt, NOW, context);
  if (!passed.ok) throw new Error(passed.error);
  return passed.record;
};

const RUN_SEED = '00112233445566778899aabbccddeeff';
const RUN_AT = '2026-12-09T10:00:30.000Z';
const ASSESSMENT_AT = '2026-12-09T10:01:00.000Z';
const RUN_ITEMS: readonly SelectableItem[] = [
  {
    id: 'B-MA02-0001',
    code: 'MA02',
    difficulty: 2,
    conceptIds: ['C-TEST'],
    status: 'verified',
  },
];

function activeRunRecord(): ProgressRecord {
  const started = ensureCourseRun(empty(), { seed: RUN_SEED, at: RUN_AT }, baseContext);
  if (!started.ok) throw new Error(started.error);
  return started.record;
}

function m13Blueprint() {
  const assessment = baseContext.assessments.find((item) => item.moduleId === 'M13');
  if (assessment === undefined) throw new Error('missing M13 fixture assessment');
  return assessment.blueprint;
}

function openM13(
  record: ProgressRecord,
  over: {
    blueprint?: ReturnType<typeof m13Blueprint>;
    items?: readonly SelectableItem[];
    mastery?: readonly string[];
    purpose?: 'assessment' | 'practice';
    fresh?: boolean;
    at?: string;
  } = {},
) {
  return openRunAttempt(
    record,
    {
      assessmentId: 'M13',
      purpose: over.purpose ?? 'assessment',
      blueprint: over.blueprint ?? m13Blueprint(),
      items: over.items ?? RUN_ITEMS,
      bankVersion: 1,
      mastery: over.mastery ?? ['C-TEST'],
      at: over.at ?? ASSESSMENT_AT,
      ...(over.fresh === true ? { fresh: true } : {}),
    },
    baseContext,
  );
}

describe('run assignments', () => {
  it('draws and stores an assessment assignment, then restores it unchanged', () => {
    const base = activeRunRecord();
    const opened = openM13(base);
    if (!opened.ok) throw new Error(opened.error);
    expect(opened.reused).toBe(false);
    expect(opened.attempt).toMatchObject({
      id: 'ATT-M13-001-01',
      runId: 'RUN-0001',
      chapterId: 'M13',
      cycleId: 'CYC-M13-001',
      purpose: 'assessment',
      attemptNumber: 1,
      submittedAt: null,
      assignment: {
        selectorVersion: 1,
        blueprintId: 'm13-test',
        blueprintVersion: 1,
        bankVersion: 1,
        itemIds: ['B-MA02-0001'],
        chosenAt: ASSESSMENT_AT,
      },
    });
    expect(opened.record.chapterCycles).toEqual([
      { id: 'CYC-M13-001', chapterId: 'M13', cycle: 1, startedAt: ASSESSMENT_AT, resetAt: null },
    ]);
    expect(opened.record.runAttempts).toHaveLength(1);

    const restored = openM13(opened.record, { at: '2026-12-09T10:05:00.000Z' });
    if (!restored.ok) throw new Error(restored.error);
    expect(restored.reused).toBe(true);
    expect(restored.attempt.id).toBe('ATT-M13-001-01');
    expect(restored.attempt.assignment).toEqual(opened.attempt.assignment);
    expect(restored.record.runAttempts).toHaveLength(1);
  });

  it('closes an attempt once and draws a different distinct attempt next time', () => {
    const opened = openM13(activeRunRecord());
    if (!opened.ok) throw new Error(opened.error);
    const closed = closeRunAttempt(
      opened.record,
      opened.attempt.id,
      '2026-12-09T10:02:00.000Z',
      baseContext,
    );
    if (!closed.ok) throw new Error(closed.error);
    expect(closed.record.runAttempts[0]?.submittedAt).toBe('2026-12-09T10:02:00.000Z');
    const again = closeRunAttempt(
      closed.record,
      opened.attempt.id,
      '2026-12-09T10:03:00.000Z',
      baseContext,
    );
    if (!again.ok) throw new Error(again.error);
    expect(again.record.runAttempts[0]?.submittedAt).toBe('2026-12-09T10:02:00.000Z');

    const second = openM13(closed.record, { at: '2026-12-09T10:04:00.000Z' });
    if (!second.ok) throw new Error(second.error);
    expect(second.reused).toBe(false);
    expect(second.attempt.id).toBe('ATT-M13-001-02');
    expect(second.attempt.attemptNumber).toBe(2);
    expect(second.record.runAttempts).toHaveLength(2);
    expect(closeRunAttempt(second.record, 'ATT-MISSING', ASSESSMENT_AT, baseContext).ok).toBe(false);
  });

  it('draws a fresh practice set without touching grades or mastery', () => {
    const base = activeRunRecord();
    const practiceBlueprint = { ...m13Blueprint(), id: 'm13-test-practice' };
    const first = openM13(base, { purpose: 'practice', blueprint: practiceBlueprint });
    if (!first.ok) throw new Error(first.error);
    expect(first.attempt).toMatchObject({
      id: 'ATT-M13-001-P01',
      purpose: 'practice',
      attemptNumber: 1,
    });
    expect(first.record.modules).toEqual({});
    expect(first.record.capstones).toEqual({});

    const reused = openM13(first.record, { purpose: 'practice', blueprint: practiceBlueprint });
    if (!reused.ok) throw new Error(reused.error);
    expect(reused.reused).toBe(true);
    expect(reused.attempt.id).toBe('ATT-M13-001-P01');

    const fresh = openM13(first.record, {
      purpose: 'practice',
      blueprint: practiceBlueprint,
      fresh: true,
      at: '2026-12-09T10:04:00.000Z',
    });
    if (!fresh.ok) throw new Error(fresh.error);
    expect(fresh.reused).toBe(false);
    expect(fresh.attempt.id).toBe('ATT-M13-001-P02');
    expect(fresh.attempt.attemptNumber).toBe(2);
    expect(fresh.record.modules).toEqual({});
    expect(fresh.record.runAttempts).toHaveLength(2);
  });

  it('returns explicit failures and writes nothing when the bank cannot meet the blueprint', () => {
    const base = activeRunRecord();
    const none = openM13(base, { mastery: [] });
    expect(none).toMatchObject({ ok: false, code: 'insufficient-bank', eligible: 0 });
    expect(base.runAttempts).toEqual([]);
    expect(base.chapterCycles).toEqual([]);

    const twoItems: readonly SelectableItem[] = [
      ...RUN_ITEMS,
      { ...RUN_ITEMS[0]!, id: 'B-MA02-0002' },
    ];
    const unmet = openM13(base, {
      items: twoItems,
      blueprint: {
        ...m13Blueprint(),
        count: 2,
        objectives: ['C-TEST', 'C-UNKNOWN'],
      },
    });
    expect(unmet).toMatchObject({
      ok: false,
      code: 'blueprint-unmet',
      missingObjectives: ['C-UNKNOWN'],
      eligible: 2,
    });
    expect(base.runAttempts).toEqual([]);

    const draft = openM13(base, { items: [{ ...RUN_ITEMS[0]!, status: 'draft' }] });
    expect(draft).toMatchObject({ ok: false, code: 'insufficient-bank', eligible: 0 });
    const noRun = openRunAttempt(
      empty(),
      {
        assessmentId: 'M13',
        purpose: 'assessment',
        blueprint: m13Blueprint(),
        items: RUN_ITEMS,
        bankVersion: 1,
        mastery: ['C-TEST'],
        at: ASSESSMENT_AT,
      },
      baseContext,
    );
    expect(noRun).toMatchObject({ ok: false, code: 'no-active-run' });

    const locked = openRunAttempt(
      activeRunRecord(),
      {
        assessmentId: 'M14',
        purpose: 'assessment',
        blueprint: m13Blueprint(),
        items: RUN_ITEMS,
        bankVersion: 1,
        mastery: ['C-TEST'],
        at: ASSESSMENT_AT,
      },
      baseContext,
    );
    expect(locked).toMatchObject({ ok: false, code: 'locked-module' });
  });
});

describe('progress rules', () => {
  it('opens every written module from fresh progress and shows the rest as roadmap', () => {
    for (const module of COURSE_MODULES) {
      expect(deriveModuleStatus(fresh(), module, COURSE_MODULES)).toBe('AVAILABLE');
    }
    // The course has no roadmap module now, so this one is made for the test.
    const modules = COURSE_MODULES.map((module) =>
      module.id === 'M43' ? { ...module, lessons: [] } : module,
    );
    expect(deriveModuleStatus(fresh(), modules.at(-1)!, modules)).toBe('ROADMAP');
    expect(missingPrerequisites(fresh(), m01)).toEqual([]);
    expect(missingPrerequisites(fresh(), m02)).toEqual(['M01']);
  });

  it('completes every written lesson from fresh progress with no module pass', () => {
    const context = { ...baseContext, modules: COURSE_MODULES };
    let record = fresh();
    for (const module of COURSE_MODULES) record = completeLessons(record, module, context);
    const done = Object.values(record.modules).flatMap((module) => module.lessonsCompleted);
    expect(done).toEqual(COURSE_MODULES.flatMap(authoredLessons));
  });

  it('keeps M13 open for a learner from the old pilot and keeps M14 gated by M13', () => {
    const record = empty();
    expect(m13.prerequisites).toEqual(['M12']);
    expect(m14.prerequisites).toEqual(['M13']);
    expect(missingPrerequisites(fresh(), m13)).toEqual(['M12']);
    expect(missingPrerequisites(record, m13)).toEqual([]);
    expect(missingPrerequisites(record, m14)).toEqual(['M13']);

    const attempt = reviewedAttempt('M13');
    const withLessons = completeLessons(record, m13);
    const withAttempt = addAttemptTo(withLessons, 'M13', attempt);
    const passed = markModulePassed(withAttempt, m13, attempt, NOW, baseContext);
    if (!passed.ok) throw new Error(passed.error);
    expect(deriveModuleStatus(passed.record, m13, modules)).toBe('PASSED');
    expect(missingPrerequisites(passed.record, m14)).toEqual([]);
  });

  it('marks a module in progress after one lesson', () => {
    const result = markLessonComplete(empty(), m01, 'M01.L1', NOW, baseContext);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(deriveModuleStatus(result.record, m01, modules)).toBe('IN_PROGRESS');
    expect(lessonProgress(result.record, m01)).toEqual({ done: 1, required: 2, ratio: 0.5 });
  });

  it('never reaches PASSED without assessment evidence', () => {
    const result = markLessonComplete(empty(), m01, 'M01.L1', NOW, baseContext);
    if (!result.ok) throw new Error('expected ok');
    expect(deriveModuleStatus(result.record, m01, modules)).not.toBe('PASSED');
    expect(courseProgress(result.record, modules).passed).toBe(0);
  });

  it('accepts lesson work before the prerequisite passes, but keeps the assessment gate', () => {
    const lesson = markLessonComplete(fresh(), m02, 'M02.L1', NOW, baseContext);
    if (!lesson.ok) throw new Error(lesson.error);
    expect(deriveModuleStatus(lesson.record, m02, modules)).toBe('IN_PROGRESS');
    expect(missingPrerequisites(lesson.record, m02)).toEqual(['M01']);
  });

  it('does not show a pass when a pass stamp lacks its prerequisite chain', () => {
    const ownPass = (): { lessonsCompleted: string[]; passedAt: string; attempts: [] } => ({
      lessonsCompleted: [],
      passedAt: NOW,
      attempts: [],
    });
    expect(
      deriveModuleStatus(
        { ...empty(), modules: { M02: ownPass() } },
        m02,
        modules,
      ),
    ).toBe('AVAILABLE');
    const forged = {
      ...empty(),
      modules: { M02: ownPass(), M03: ownPass() },
    };
    expect(deriveModuleStatus(forged, modules[2]!, modules)).toBe('AVAILABLE');
    expect(
      deriveModuleStatus(
        { ...forged, modules: { ...forged.modules, M01: ownPass() } },
        modules[2]!,
        modules,
      ),
    ).toBe('PASSED');
  });

  it('takes back a lesson mark, but not from a passed module', () => {
    const marked = markLessonComplete(empty(), m01, 'M01.L1', NOW, baseContext);
    if (!marked.ok) throw new Error(marked.error);
    const undone = markLessonIncomplete(marked.record, m01, 'M01.L1', NOW, baseContext);
    if (!undone.ok) throw new Error(undone.error);
    expect(undone.record.modules['M01']?.lessonsCompleted).toEqual([]);
    expect(markLessonIncomplete(undone.record, m01, 'M01.L1', NOW, baseContext).ok).toBe(false);
    const passed = {
      ...marked.record,
      modules: { M01: { lessonsCompleted: ['M01.L1'], passedAt: NOW, attempts: [] } },
    };
    expect(markLessonIncomplete(passed, m01, 'M01.L1', NOW, baseContext)).toEqual({
      ok: false,
      error: 'Module M01 is passed. Reset the chapter to start again.',
    });
  });

  it('does not record a lesson twice', () => {
    const first = markLessonComplete(empty(), m01, 'M01.L1', NOW, baseContext);
    if (!first.ok) throw new Error('expected ok');
    const second = markLessonComplete(first.record, m01, 'M01.L1', NOW, baseContext);
    if (!second.ok) throw new Error('expected ok');
    expect(second.record.modules['M01']?.lessonsCompleted).toEqual(['M01.L1']);
  });

  it('rejects an unknown module lesson', () => {
    const result = markLessonComplete(empty(), m01, 'M01.L99', NOW, baseContext);
    expect(result).toEqual({ ok: false, error: 'Unknown lesson M01.L99 in module M01.' });
  });

  it('rejects a lesson that has no content', () => {
    const result = markLessonComplete(empty(), m01, 'M01.L3', NOW, baseContext);
    expect(result.ok).toBe(false);
  });

  it('keeps progress when the language changes', () => {
    const first = markLessonComplete(empty(), m01, 'M01.L1', NOW, baseContext);
    if (!first.ok) throw new Error('expected ok');
    const switched = withLanguage(first.record, 'es');
    expect(switched.language).toBe('es');
    expect(switched.modules['M01']?.lessonsCompleted).toEqual(['M01.L1']);
  });

  it('resets lessons but keeps the record shape', () => {
    const first = markLessonComplete(empty(), m01, 'M01.L1', NOW, baseContext);
    if (!first.ok) throw new Error('expected ok');
    const cleared = resetLessonProgress(first.record, NOW);
    expect(cleared.modules).toEqual({});
    expect(cleared.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
  });
});

describe('next module step', () => {
  it('starts at M01 and its first written lesson', () => {
    const step = nextModuleStep(fresh(), modules);
    expect(step?.module.id).toBe('M01');
    expect(step?.state).toBe('AVAILABLE');
    expect(step?.lessonId).toBe('M01.L1');
  });

  it('points to the assessment when every written lesson in the module is complete', () => {
    const step = nextModuleStep(completeLessons(fresh(), m01), modules);
    expect(step?.module.id).toBe('M01');
    expect(step?.state).toBe('IN_PROGRESS');
    expect(step?.lessonId).toBeNull();
  });

  it('goes back to the first open module after work in a later module', () => {
    let record = passModule(passModule(empty(), 'M13'), 'M14');
    expect(nextModuleStep(record, modules)?.lessonId).toBe('M01.L1');

    const completed = markLessonComplete(record, m01, 'M01.L1', NOW, baseContext);
    if (!completed.ok) throw new Error(completed.error);
    record = completed.record;
    expect(nextModuleStep(record, modules)?.lessonId).toBe('M01.L2');
  });

  it('skips the roadmap modules and returns null when every written module is passed', () => {
    const stamp = { lessonsCompleted: [], passedAt: NOW, attempts: [] };
    const written = writtenModules(COURSE_MODULES);
    const passed = (list: readonly CourseModule[]): ProgressRecord => ({
      ...fresh(),
      modules: Object.fromEntries(list.map((module) => [module.id, stamp])),
    });
    for (const [index, module] of written.entries()) {
      expect(nextModuleStep(passed(written.slice(0, index)), COURSE_MODULES)?.module.id).toBe(
        module.id,
      );
    }
    expect(nextModuleStep(passed(written), COURSE_MODULES)).toBeNull();

    // M20 has no lessons in this list: the step after M19 is M21.
    const modules = COURSE_MODULES.map((module) =>
      module.id === 'M20' ? { ...module, lessons: [] } : module,
    );
    const upToM19 = modules.slice(0, modules.findIndex((module) => module.id === 'M20'));
    expect(nextModuleStep(passed(upToM19), modules)?.module.id).toBe('M21');
  });
});

describe('attempt history', () => {
  it('stores attempts in order and keeps the record immutable', () => {
    const first = addAttempt(empty(), 'M01', attemptAt(1), NOW, baseContext);
    if (!first.ok) throw new Error(first.error);
    expect(attemptsFor(first.record, 'M01')).toHaveLength(1);

    const later = '2026-12-09T11:00:00.000Z';
    const second = addAttempt(first.record, 'M01', attemptAt(2, 10), later, baseContext);
    if (!second.ok) throw new Error(second.error);
    expect(attemptsFor(second.record, 'M01').map((attempt) => attempt.variant)).toEqual([1, 2]);
    expect(attemptsFor(first.record, 'M01')).toHaveLength(1);
    expect(second.record.updatedAt).toBe(later);
  });

  it('returns no attempts for an unknown module', () => {
    expect(attemptsFor(empty(), 'M99')).toEqual([]);
  });

  it('refuses a reused variant, an attempt after a pass and a locked-module attempt', () => {
    const first = addAttempt(empty(), 'M01', attemptAt(1), NOW, baseContext);
    if (!first.ok) throw new Error(first.error);
    const reused = addAttempt(first.record, 'M01', attemptAt(1), NOW, baseContext);
    expect(reused.ok).toBe(false);
    if (!reused.ok) expect(reused.error).toContain('variant 1, not 2');

    const passedPractice = addAttempt(empty(), 'M01', attemptAt(1, 20), NOW, baseContext);
    if (!passedPractice.ok) throw new Error(passedPractice.error);
    const afterPass = addAttempt(passedPractice.record, 'M01', attemptAt(2, 10), NOW, baseContext);
    expect(afterPass.ok).toBe(false);
    if (!afterPass.ok) expect(afterPass.error).toContain('after a passing attempt');

    const lockedOutcome = gradeAttempt({
      assessmentId: 'M02',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: PART_IDS.map((part) => ({ part, points: 10, evidence: 'Derived.' })),
      criticalErrors: [],
    });
    if (!lockedOutcome.ok) throw new Error(lockedOutcome.error);
    const locked = addAttempt(empty(), 'M02', lockedOutcome.attempt, NOW, baseContext);
    expect(locked.ok).toBe(false);
    if (!locked.ok) expect(locked.error).toContain('prerequisite is not passed');
  });

  it('keeps attempts when a module passes', () => {
    const attempt = reviewedAttempt('M13');
    const withAttempt = addAttemptTo(completeLessons(empty(), m13), 'M13', attempt);
    const result = markModulePassed(withAttempt, m13, attempt, NOW, baseContext);
    if (!result.ok) throw new Error(result.error);
    expect(result.record.modules['M13']?.passedAt).toBe(NOW);
    expect(attemptsFor(result.record, 'M13')).toHaveLength(1);
  });
});

describe('module pass', () => {
  it('refuses a pass before the authored lessons are complete', () => {
    const attempt = reviewedAttempt('M13');
    const withAttempt = addAttemptTo(empty(), 'M13', attempt);
    const result = markModulePassed(withAttempt, m13, attempt, NOW, baseContext);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('M13.L1');
  });

  it('refuses a pass while a prerequisite is unpassed, even in a tampered record', () => {
    const attempt = reviewedAttempt('M14');
    const tampered: ProgressRecord = {
      ...empty(),
      modules: {
        M14: {
          lessonsCompleted: ['M14.L1', 'M14.L2'],
          passedAt: null,
          attempts: [attempt],
        },
      },
    };
    const result = markModulePassed(tampered, m14, attempt, NOW, baseContext);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('M13');
  });

  it('refuses a pass on a module without a reviewed assessment', () => {
    const attempt = attemptAt(1, 20);
    const record = addAttemptTo(completeLessons(empty(), m01), 'M01', attempt);
    const result = markModulePassed(record, m01, attempt, NOW, baseContext);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('no reviewed assessment');
  });

  it('refuses a pass when the assessment is draft or blocked', () => {
    const attempt = reviewedAttempt('M13');
    const record = addAttemptTo(completeLessons(empty(), m13), 'M13', attempt);
    for (const status of ['draft', 'blocked'] as const) {
      const context: ProgressImportContext = {
        ...baseContext,
        assessments: [{ ...reviewedAssessment('M13'), status }],
      };
      const result = markModulePassed(record, m13, attempt, NOW, context);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toContain('no reviewed assessment');
    }
  });

  it('refuses a failed attempt', () => {
    const failed = reviewedAttempt('M13', { correct: false });
    const record = addAttemptTo(completeLessons(empty(), m13), 'M13', failed);
    const result = markModulePassed(record, m13, failed, NOW, baseContext);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('did not pass');
    expect(deriveModuleStatus(record, m13, modules)).toBe('IN_PROGRESS');
  });

  it('refuses an invented attempt that is not in the stored history', () => {
    const record = completeLessons(empty(), m13);
    const attempt = reviewedAttempt('M13');
    const result = markModulePassed(record, m13, attempt, NOW, baseContext);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('not in the stored history');
  });

  it('refuses a stored reviewed attempt with self-awarded part points', () => {
    const graded = gradeAttempt({
      assessmentId: 'M13',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: PART_IDS.map((part, index) => ({
        part,
        points: index === 0 ? 10 : 20,
        evidence: 'Derived.',
      })),
      criticalErrors: [],
    });
    if (!graded.ok) throw new Error(graded.error);
    const tampered: ProgressRecord = {
      ...empty(),
      modules: {
        M13: {
          lessonsCompleted: ['M13.L1', 'M13.L2'],
          passedAt: null,
          attempts: [graded.attempt],
        },
      },
    };
    const result = markModulePassed(tampered, m13, graded.attempt, NOW, baseContext);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('value other than 0 or 20');
  });

  it('passes the module with complete lessons and a valid reviewed attempt', () => {
    const attempt = reviewedAttempt('M13');
    const record = addAttemptTo(completeLessons(empty(), m13), 'M13', attempt);
    const result = markModulePassed(record, m13, attempt, NOW, baseContext);
    if (!result.ok) throw new Error(result.error);
    expect(result.record.modules['M13']?.passedAt).toBe(NOW);
    expect(deriveModuleStatus(result.record, m13, modules)).toBe('PASSED');
    expect(missingPrerequisites(result.record, m14)).toEqual([]);
    expect(courseProgress(result.record, modules).passed).toBe(1);
  });

  it('keeps the first pass time', () => {
    const attempt = reviewedAttempt('M13');
    const record = addAttemptTo(completeLessons(empty(), m13), 'M13', attempt);
    const passed = markModulePassed(record, m13, attempt, NOW, baseContext);
    if (!passed.ok) throw new Error(passed.error);
    const later = markModulePassed(
      passed.record,
      m13,
      attempt,
      '2027-01-01T00:00:00.000Z',
      baseContext,
    );
    if (!later.ok) throw new Error(later.error);
    expect(later.record.modules['M13']?.passedAt).toBe(NOW);
  });

  it('refuses shape-invalid candidate records in write functions', () => {
    const shapeBad = { ...empty(), language: 'fr' } as unknown as ProgressRecord;
    const lesson = markLessonComplete(shapeBad, m01, 'M01.L1', NOW, baseContext);
    expect(lesson.ok).toBe(false);
    if (!lesson.ok) expect(lesson.error).toContain('Invalid progress record at language');

    const attempt = reviewedAttempt('M13');
    const added = addAttempt(shapeBad, 'M13', attempt, NOW, baseContext);
    expect(added.ok).toBe(false);
    if (!added.ok) expect(added.error).toContain('Invalid progress record at language');

    const pending = addAttemptTo(completeLessons(empty(), m13), 'M13', attempt);
    const badPending = { ...pending, language: 'fr' } as unknown as ProgressRecord;
    const passed = markModulePassed(badPending, m13, attempt, NOW, baseContext);
    expect(passed.ok).toBe(false);
    if (!passed.ok) expect(passed.error).toContain('Invalid progress record at language');
  });
});

describe('progress schema', () => {
  it('round trips a record', () => {
    const text = serializeProgress(empty());
    const parsed = parseProgressText(text);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.record).toEqual(empty());
  });

  it('rejects text that is not JSON', () => {
    const parsed = parseProgressText('not json');
    expect(parsed).toEqual({ ok: false, error: 'File is not valid JSON.' });
  });

  it('rejects an unknown schema version', () => {
    const tampered = { ...empty(), schemaVersion: 99 };
    const parsed = parseProgressText(JSON.stringify(tampered));
    expect(parsed.ok).toBe(false);
  });

  it('rejects unknown fields', () => {
    const tampered = { ...empty(), injected: 'x' };
    const parsed = parseProgressText(JSON.stringify(tampered));
    expect(parsed.ok).toBe(false);
  });

  it('rejects an unknown language', () => {
    const tampered = { ...empty(), language: 'fr' };
    expect(parseProgressText(JSON.stringify(tampered)).ok).toBe(false);
  });

  it('rejects an oversize file', () => {
    const parsed = parseProgressText('x'.repeat(MAX_IMPORT_BYTES + 1));
    expect(parsed).toEqual({ ok: false, error: 'File is too large. The limit is 1 MB.' });
  });

  it('reports where a shape error is', () => {
    const tampered = { ...empty(), modules: { M01: { lessonsCompleted: 'x', passedAt: null } } };
    const parsed = parseProgressText(JSON.stringify(tampered));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('modules.M01');
  });

  it('migrates revision 2026.1: keeps work, waives the new M13 gate and moves old practice', () => {
    const practice = gradeAttempt({
      assessmentId: 'M01',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: ['explain', 'inputs', 'steps', 'check', 'failure'].map((part) => ({
        part,
        points: 20,
        evidence: 'Marked by the learner.',
      })),
      criticalErrors: [],
    });
    if (!practice.ok) throw new Error(practice.error);
    const now = passModule(empty(), 'M13');
    const { waivedPrerequisites: _waived, earlierPractice: _practice, ...rest } = now;
    const old = {
      ...rest,
      schemaVersion: 6,
      courseRevision: '2026.1',
      modules: {
        ...now.modules,
        M01: { lessonsCompleted: ['M01.L1'], passedAt: null, attempts: [practice.attempt] },
      },
      activeRunId: 'RUN-0001',
      runs: [
        {
          id: 'RUN-0001',
          seed: RUN_SEED,
          courseRevision: '2026.1',
          startedAt: NOW,
          completedAt: null,
          archivedAt: null,
        },
      ],
    };
    const parsed = parseProgressText(JSON.stringify(old));
    if (!parsed.ok) throw new Error(parsed.error);
    const record = parsed.record;
    expect(record.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
    expect(record.courseRevision).toBe(COURSE_REVISION);
    expect(record.runs.map((run) => run.courseRevision)).toEqual([COURSE_REVISION]);
    expect(record.modules['M13']).toEqual(now.modules['M13']);
    expect(record.waivedPrerequisites).toContain('M13');
    expect(record.modules['M01']).toEqual({
      lessonsCompleted: ['M01.L1'],
      passedAt: null,
      attempts: [],
    });
    expect(record.earlierPractice).toEqual({ M01: [practice.attempt] });
    const context = {
      ...baseContext,
      assessments: [...baseContext.assessments, reviewedAssessment('M01')],
    };
    expect(validateImportedProgress(record, context)).toEqual({ ok: true, record });
    expect(deriveModuleStatus(record, m13, modules)).toBe('PASSED');
  });

  it('reads a version 7 file with its theme, and accepts the theme system only in version 8', () => {
    const seven = { ...empty(), schemaVersion: 7, theme: 'light' };
    expect(parseProgressText(JSON.stringify(seven))).toEqual({
      ok: true,
      record: { ...seven, schemaVersion: PROGRESS_SCHEMA_VERSION },
    });
    expect(parseProgressText(JSON.stringify({ ...seven, theme: 'system' })).ok).toBe(false);
    expect(parseProgressText(JSON.stringify({ ...empty(), theme: 'system' })).ok).toBe(true);
  });

  it('keeps the old rule for a learner who reset M13 in the old revision', () => {
    const { modules: earlier } = passModule(empty(), 'M13');
    const old = {
      ...fresh(),
      courseRevision: '2026.1',
      archived: [
        {
          kind: 'chapter-reset',
          at: NOW,
          runId: null,
          chapterId: 'M13',
          modules: earlier,
          capstones: {},
        },
      ],
    };
    const parsed = parseProgressText(JSON.stringify(old));
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.record.waivedPrerequisites).toEqual(['M13']);
  });

  it('keeps the old rule for M08 when the modules before it are new', () => {
    const old = {
      ...fresh(),
      courseRevision: '2026.2',
      modules: { M08: { lessonsCompleted: ['M08.L1'], passedAt: null, attempts: [] } },
    };
    const parsed = parseProgressText(JSON.stringify(old));
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.record.courseRevision).toBe(COURSE_REVISION);
    expect(parsed.record.waivedPrerequisites).toEqual(['M08']);
  });

  it.each(['M17', 'M22', 'M26'])('keeps the old rule for %s when new modules come before it', (id) => {
    const old = {
      ...fresh(),
      courseRevision: '2026.3',
      modules: { [id]: { lessonsCompleted: [`${id}.L1`], passedAt: null, attempts: [] } },
    };
    const parsed = parseProgressText(JSON.stringify(old));
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.record.courseRevision).toBe(COURSE_REVISION);
    expect(parsed.record.waivedPrerequisites).toEqual([id]);
  });

  it('gives no waiver to a learner with no work in M13 and leaves an unknown revision alone', () => {
    const old = { ...fresh(), courseRevision: '2026.1' };
    const parsed = parseProgressText(JSON.stringify(old));
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.record).toEqual(fresh());

    const future = parseProgressText(JSON.stringify({ ...fresh(), courseRevision: '2099.1' }));
    if (!future.ok) throw new Error(future.error);
    expect(future.record.courseRevision).toBe('2099.1');
  });

  it('migrates a version 1 file and keeps its lessons', () => {
    const v1 = {
      schemaVersion: 1,
      courseRevision: COURSE_REVISION,
      language: 'es',
      theme: 'light',
      modules: { M01: { lessonsCompleted: ['M01.L1'], passedAt: null } },
      createdAt: NOW,
      updatedAt: NOW,
    };

    const parsed = parseProgressText(JSON.stringify(v1));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
    expect(parsed.record.language).toBe('es');
    expect(parsed.record.modules['M01']).toEqual({
      lessonsCompleted: ['M01.L1'],
      passedAt: null,
      attempts: [],
    });
  });

  it('round trips a record with two attempts', () => {
    const first = addAttempt(empty(), 'M01', attemptAt(1), NOW, baseContext);
    if (!first.ok) throw new Error(first.error);
    const second = addAttempt(first.record, 'M01', attemptAt(2, 10), NOW, baseContext);
    if (!second.ok) throw new Error(second.error);

    const parsed = parseProgressText(serializeProgress(second.record));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.record).toEqual(second.record);
  });

  it('rejects a stored attempt with six parts', () => {
    const added = addAttempt(empty(), 'M01', attemptAt(1), NOW, baseContext);
    if (!added.ok) throw new Error(added.error);
    const tampered = JSON.parse(serializeProgress(added.record)) as {
      modules: { M01: { attempts: { scores: unknown[] }[] } };
    };
    tampered.modules.M01.attempts[0]!.scores = [0, 1, 2, 3, 4, 5].map((index) => ({
      part: `p${index}`,
      points: 20,
      evidence: 'Derived.',
    }));

    const parsed = parseProgressText(JSON.stringify(tampered));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('attempts.0.scores');
  });

  it('rejects a stored attempt with an unknown variant', () => {
    const added = addAttempt(empty(), 'M01', attemptAt(1), NOW, baseContext);
    if (!added.ok) throw new Error(added.error);
    const tampered = JSON.parse(serializeProgress(added.record)) as {
      modules: { M01: { attempts: { variant: number }[] } };
    };
    tampered.modules.M01.attempts[0]!.variant = 5;
    expect(parseProgressText(JSON.stringify(tampered)).ok).toBe(false);
  });
});
