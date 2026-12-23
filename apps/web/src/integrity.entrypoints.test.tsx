// @vitest-environment jsdom
/**
 * Cross-entry integrity tests. These call the core mutations, storage, mirror, preview status,
 * reference-answer gate and provider directly with invalid, forged and hand-edited records.
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import {
  CAPSTONES,
  COURSE_MODULES,
  COURSE_REVISION,
  addAttempt,
  addCapstoneAttempt,
  addChapterCycle,
  addRun,
  addRunAttempt,
  createEmptyRecord,
  deriveModuleStatus,
  missingPrerequisites,
  buildExport,
  emptyCodeDrafts,
  gradeAttempt,
  gradeReviewedAssessment,
  makeAttemptId,
  makeCycleId,
  makeRunId,
  markCapstonePassed,
  markLessonComplete,
  markModulePassed,
  parseAppImport,
  parseProgressText,
  referenceAnswersUnlocked,
  replaceRun,
  serializeProgress,
  startAttempt,
  startChapterCycle,
  startRun,
  validateImportedProgress,
  type AssessmentDefinition,
  type Attempt,
  type AttemptInput,
  type CapstoneAssessmentDefinition,
  type CourseRun,
  type ProgressImportContext,
  type ProgressRecord,
} from '@ct/course-core';
import { pilotLearner, pilotLearnerText } from './content/testAttempts.ts';
import { PROGRESS_VALIDATION_CONTEXT } from './content/progressContext.ts';
import {
  STORAGE_KEY,
  createProgressStore,
  readProgressMirror,
} from './storage/progressStore.ts';
import { ProgressProvider, useProgress } from './state/ProgressContext.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const NOW = '2026-12-16T10:00:00.000Z';
const SEED = '00112233445566778899aabbccddeeff';
const context = PROGRESS_VALIDATION_CONTEXT;
const m01 = COURSE_MODULES.find((item) => item.id === 'M01')!;
const m02 = COURSE_MODULES.find((item) => item.id === 'M02')!;
const m13 = COURSE_MODULES.find((item) => item.id === 'M13')!;
const m14 = COURSE_MODULES.find((item) => item.id === 'M14')!;
const m01Assessment = context.assessments.find((item) => item.moduleId === 'M01')!;
const m13Assessment = context.assessments.find((item) => item.moduleId === 'M13')!;
const m14Assessment = context.assessments.find((item) => item.moduleId === 'M14')!;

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

const empty = (): ProgressRecord =>
  pilotLearner(createEmptyRecord(COURSE_REVISION, NOW, 'en', 'light'));

function answersFor(assessment: AssessmentDefinition, correct: boolean): Record<string, string> {
  return Object.fromEntries(
    assessment.parts.flatMap((part) =>
      part.checks.map((check) => [check.id, correct ? (check.answers[0] ?? '') : 'wrong']),
    ),
  );
}

function reviewedAttempt(
  assessment: AssessmentDefinition,
  variant: 1 | 2 | 3,
  correct: boolean,
): Attempt {
  const grade = gradeReviewedAssessment(assessment.parts, answersFor(assessment, correct));
  const result = gradeAttempt({
    assessmentId: assessment.moduleId,
    at: NOW,
    variant,
    hintsUsed: 0,
    scores: assessment.parts.map((part, index) => ({
      part: part.id,
      points: grade.scores[index]?.points ?? 0,
      evidence: 'Reviewed evidence.',
    })),
    criticalErrors: grade.criticalErrors,
  });
  if (!result.ok) throw new Error(result.error);
  return result.attempt;
}

function capstoneAttempt(correct: boolean): Attempt {
  const answers = Object.fromEntries(
    CAPSTONE_ASSESSMENT.parts.map((part) => [
      part.checks[0]!.id,
      correct ? (part.checks[0]!.answers[0] ?? '') : 'wrong',
    ]),
  );
  const grade = gradeReviewedAssessment(CAPSTONE_ASSESSMENT.parts, answers);
  const result = gradeAttempt({
    assessmentId: 'C01',
    at: NOW,
    variant: 1,
    hintsUsed: 0,
    scores: CAPSTONE_ASSESSMENT.parts.map((part, index) => ({
      part: part.id,
      points: grade.scores[index]?.points ?? 0,
      evidence: 'Capstone test evidence.',
    })),
    criticalErrors: grade.criticalErrors,
  });
  if (!result.ok) throw new Error(result.error);
  return result.attempt;
}

function completeLessons(record: ProgressRecord, moduleId: string): ProgressRecord {
  const module = COURSE_MODULES.find((item) => item.id === moduleId)!;
  let current = record;
  for (const lesson of module.lessons.filter((item) => item.authored)) {
    const result = markLessonComplete(current, module, lesson.id, NOW, context);
    if (!result.ok) throw new Error(result.error);
    current = result.record;
  }
  return current;
}

function withAttempt(
  record: ProgressRecord,
  moduleId: string,
  attempt: Attempt,
): ProgressRecord {
  const result = addAttempt(record, moduleId, attempt, NOW, context);
  if (!result.ok) throw new Error(result.error);
  return result.record;
}

function failedReviewedHistory(moduleId: string): ProgressRecord {
  const assessment = context.assessments.find((item) => item.moduleId === moduleId)!;
  let record = empty();
  for (const variant of [1, 2, 3] as const) {
    record = withAttempt(record, moduleId, reviewedAttempt(assessment, variant, false));
  }
  return record;
}

const runFixture = (): CourseRun => {
  const result = startRun({
    id: makeRunId(1),
    seed: SEED,
    courseRevision: COURSE_REVISION,
    at: NOW,
  });
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

const cycleFixture = () => {
  const result = startChapterCycle({ chapterId: 'M01', cycle: 1, at: NOW });
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

const attemptFixture = (chapterId: string, assessment?: AssessmentDefinition) => {
  const cycle = startChapterCycle({ chapterId, cycle: 1, at: NOW });
  if (!cycle.ok) throw new Error(cycle.error);
  const bankItemId =
    assessment?.parts.flatMap((part) => part.bankItemIds)[0] ?? context.bankItemIds[0] ?? '';
  const result = startAttempt({
    id: makeAttemptId(chapterId, 1, 1),
    run: runFixture(),
    cycle: cycle.value,
    assessmentId: chapterId,
    purpose: 'assessment',
    attemptNumber: 1,
    assignment: {
      selectorVersion: 1,
      blueprintId: assessment?.blueprint.id ?? 'BP-TEST',
      blueprintVersion: assessment?.blueprint.version ?? 1,
      bankVersion: 1,
      itemIds: [bankItemId],
      chosenAt: NOW,
    },
    at: NOW,
  });
  if (!result.ok) throw new Error(result.error);
  return { cycle: cycle.value, attempt: result.value };
};

describe('integrity entry points', () => {
  it('refuses unearned module passes and invalid lesson or attempt writes', () => {
    const reviewed = reviewedAttempt(m13Assessment, 1, true);

    // A prerequisite is advice for a lesson, so M02.L1 is open before M01 passes.
    expect(markLessonComplete(empty(), m02, 'M02.L1', NOW, context).ok).toBe(true);
    expect(markLessonComplete(empty(), m01, 'M01.L3', NOW, context).ok).toBe(false);
    expect(markLessonComplete(empty(), m01, 'M01.L99', NOW, context).ok).toBe(false);

    const lockedAttempt = gradeAttempt({
      assessmentId: 'M02',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: ['p0', 'p1', 'p2', 'p3', 'p4'].map((part) => ({
        part,
        points: 20,
        evidence: 'Claimed.',
      })),
      criticalErrors: [],
    });
    if (!lockedAttempt.ok) throw new Error(lockedAttempt.error);
    expect(addAttempt(empty(), 'M02', lockedAttempt.attempt, NOW, context).ok).toBe(false);

    const selfAwarded = gradeAttempt({
      assessmentId: 'M13',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: m13Assessment.parts.map((part) => ({
        part: part.id,
        points: 10,
        evidence: 'Claimed.',
      })),
      criticalErrors: [],
    });
    if (!selfAwarded.ok) throw new Error(selfAwarded.error);
    expect(addAttempt(empty(), 'M13', selfAwarded.attempt, NOW, context).ok).toBe(false);

    const partial = withAttempt(completeLessons(empty(), 'M13'), 'M13', reviewed);
    for (const bad of [
      markModulePassed(partial, m13, reviewed, NOW, {
        ...context,
        assessments: context.assessments.map((item) =>
          item.moduleId === 'M13' ? { ...item, status: 'draft' as const } : item,
        ),
      }),
      markModulePassed(completeLessons(empty(), 'M13'), m13, reviewed, NOW, context),
      markModulePassed(
        withAttempt(empty(), 'M13', reviewedAttempt(m13Assessment, 1, false)),
        m13,
        reviewedAttempt(m13Assessment, 1, false),
        NOW,
        context,
      ),
      markModulePassed(
        ({
          ...empty(),
          modules: {
            M14: {
              lessonsCompleted: ['M14.L1', 'M14.L2'],
              passedAt: null,
              attempts: [reviewedAttempt(m14Assessment, 1, true)],
            },
          },
        } as ProgressRecord),
        m14,
        reviewedAttempt(m14Assessment, 1, true),
        NOW,
        context,
      ),
    ]) {
      expect(bad.ok).toBe(false);
    }

    const malformedLoose = { ...empty(), language: 'fr' } as unknown as ProgressRecord;
    expect(addAttempt(malformedLoose, 'M13', reviewedAttempt(m13Assessment, 1, true), NOW, context).ok).toBe(
      false,
    );
  });

  it('refuses unearned capstone passes and gates reviewed capstone attempts', () => {
    const capstone = CAPSTONES.find((item) => item.id === 'C01')!;
    const forgedModule: ProgressRecord = {
      ...empty(),
      modules: {
        M13: { lessonsCompleted: ['M13.L1', 'M13.L2'], passedAt: NOW, attempts: [] },
      },
    };
    expect(markCapstonePassed(empty(), 'C99', 'Reviewed.', NOW, context).ok).toBe(
      false,
    );
    expect(markCapstonePassed(empty(), capstone.id, '   ', NOW, context).ok).toBe(false);
    expect(markCapstonePassed(empty(), capstone.id, 'x'.repeat(4001), NOW, context).ok).toBe(false);
    expect(markCapstonePassed(empty(), capstone.id, 'Reviewed.', 'bad-date', context).ok).toBe(false);
    expect(markCapstonePassed(forgedModule, capstone.id, 'Reviewed.', NOW, context).ok).toBe(false);
    const shapeBad = { ...empty(), language: 'fr' } as unknown as ProgressRecord;
    expect(markCapstonePassed(shapeBad, capstone.id, 'Reviewed.', NOW, context).ok).toBe(false);

    const passReviewed = (
      record: ProgressRecord,
      module: typeof m13,
      assessment: AssessmentDefinition,
    ): ProgressRecord => {
      const attempt = reviewedAttempt(assessment, 1, true);
      const withLessons = completeLessons(record, module.id);
      const withHistory = withAttempt(withLessons, module.id, attempt);
      const passed = markModulePassed(withHistory, module, attempt, NOW, context);
      if (!passed.ok) throw new Error(passed.error);
      return passed.record;
    };
    const pilot = passReviewed(passReviewed(empty(), m13, m13Assessment), m14, m14Assessment);

    // The shipped C01 pilot is reviewed but a pass still needs stored attempt history; every
    // optional capstone is reviewed too, so a derived context removes D06 to cover the refusal.
    const noAttempt = markCapstonePassed(pilot, capstone.id, 'Reviewed.', NOW, context);
    expect(noAttempt.ok).toBe(false);
    if (!noAttempt.ok) {
      expect(noAttempt.error).toContain(
        'Capstone C01 is marked passed without a passing capstone attempt.',
      );
    }
    const unreviewedContext: ProgressImportContext = {
      ...context,
      capstoneAssessments: context.capstoneAssessments.filter(
        (item) => item.capstoneId !== 'D06',
      ),
    };
    const noAssessment = markCapstonePassed(pilot, 'D06', 'Reviewed.', NOW, unreviewedContext);
    expect(noAssessment.ok).toBe(false);
    if (!noAssessment.ok) {
      expect(noAssessment.error).toContain('Capstone D06 has no reviewed capstone assessment.');
    }

    // A test-only reviewed assessment still needs stored attempt history before a pass.
    const reviewedContext: ProgressImportContext = {
      ...context,
      capstoneAssessments: [CAPSTONE_ASSESSMENT],
    };
    expect(markCapstonePassed(pilot, capstone.id, '   ', NOW, reviewedContext).ok).toBe(false);
    expect(markCapstonePassed(pilot, capstone.id, 'Reviewed.', NOW, reviewedContext).ok).toBe(false);
    expect(addCapstoneAttempt(empty(), 'C01', capstoneAttempt(true), NOW, reviewedContext).ok).toBe(
      false,
    );

    const failing = addCapstoneAttempt(pilot, 'C01', capstoneAttempt(false), NOW, reviewedContext);
    expect(failing.ok).toBe(true);
    if (failing.ok) {
      expect(markCapstonePassed(failing.record, capstone.id, 'Reviewed.', NOW, reviewedContext).ok).toBe(
        false,
      );
    }
    const pending = addCapstoneAttempt(pilot, 'C01', capstoneAttempt(true), NOW, reviewedContext);
    if (!pending.ok) throw new Error(pending.error);
    expect(pending.record.capstones['C01']?.passedAt).toBeNull();
    const reviewedPass = markCapstonePassed(
      pending.record,
      capstone.id,
      'Capstone evidence with local test output.',
      NOW,
      reviewedContext,
    );
    expect(reviewedPass.ok).toBe(true);
    if (reviewedPass.ok) {
      expect(reviewedPass.record.capstones[capstone.id]?.evidence).toBe(
        'Capstone evidence with local test output.',
      );
      expect(reviewedPass.record.capstones[capstone.id]?.attempts).toHaveLength(1);
      expect(reviewedPass.record.capstones[capstone.id]?.attempts[0]?.passed).toBe(true);
      expect(validateImportedProgress(reviewedPass.record, reviewedContext).ok).toBe(true);

      const parsedText = parseProgressText(serializeProgress(reviewedPass.record));
      expect(parsedText.ok).toBe(true);
      if (parsedText.ok) {
        expect(parsedText.record).toEqual(reviewedPass.record);
        expect(validateImportedProgress(parsedText.record, reviewedContext).ok).toBe(true);
      }
      const imported = parseAppImport(
        JSON.stringify(buildExport(reviewedPass.record, emptyCodeDrafts())),
      );
      expect(imported.ok).toBe(true);
      if (imported.ok) {
        expect(imported.progress.capstones[capstone.id]?.attempts).toHaveLength(1);
        expect(validateImportedProgress(imported.progress, reviewedContext).ok).toBe(true);
      }
    }

    const emptyRecord = empty();
    expect(addRun(emptyRecord, { ...runFixture(), seed: 'bad' }, NOW, context).ok).toBe(false);
    expect(addRun(emptyRecord, { ...runFixture(), courseRevision: 'old' }, NOW, context).ok).toBe(false);
    expect(addRun(emptyRecord, { ...runFixture(), startedAt: 'bad-date' }, NOW, context).ok).toBe(false);

    const started = addRun(emptyRecord, runFixture(), NOW, context);
    if (!started.ok) throw new Error(started.error);
    expect(addChapterCycle(started.record, { ...cycleFixture(), chapterId: 'M99' }, NOW, context).ok).toBe(
      false,
    );
    expect(addChapterCycle(started.record, { ...cycleFixture(), cycle: 0 }, NOW, context).ok).toBe(false);
    expect(
      addChapterCycle(started.record, { ...cycleFixture(), startedAt: 'bad-date' }, NOW, context).ok,
    ).toBe(false);
    const withCycle = addChapterCycle(started.record, cycleFixture(), NOW, context);
    if (!withCycle.ok) throw new Error(withCycle.error);

    const m01Attempt = attemptFixture('M01', m01Assessment);
    expect(
      addRunAttempt(withCycle.record, { ...m01Attempt.attempt, assessmentId: 'M99' }, NOW, context).ok,
    ).toBe(false);
    expect(
      addRunAttempt(
        withCycle.record,
        {
          ...m01Attempt.attempt,
          assignment: { ...m01Attempt.attempt.assignment, itemIds: ['NOT-AN-ITEM'] },
        },
        NOW,
        context,
      ).ok,
    ).toBe(false);
    expect(
      addRunAttempt(
        withCycle.record,
        {
          ...m01Attempt.attempt,
          assignment: { ...m01Attempt.attempt.assignment, itemIds: [] },
        },
        NOW,
        context,
      ).ok,
    ).toBe(false);
    const withRunAttempt = addRunAttempt(withCycle.record, m01Attempt.attempt, NOW, context);
    if (!withRunAttempt.ok) throw new Error(withRunAttempt.error);
    expect(addRunAttempt(withRunAttempt.record, m01Attempt.attempt, NOW, context).ok).toBe(false);
    expect(
      replaceRun(started.record, { ...runFixture(), archivedAt: '2020-01-01T00:00:00.000Z' }, NOW, context)
        .ok,
    ).toBe(false);
    expect(replaceRun(withCycle.record, { ...runFixture(), seed: 'bad' }, NOW, context).ok).toBe(false);
    const archived = replaceRun(
      withCycle.record,
      { ...runFixture(), archivedAt: NOW },
      NOW,
      context,
    );
    if (!archived.ok) throw new Error(archived.error);
    expect(archived.record.activeRunId).toBeNull();
    const lateAttempt = {
      ...m01Attempt.attempt,
      startedAt: '2026-12-16T10:01:00.000Z',
      assignment: { ...m01Attempt.attempt.assignment, chosenAt: NOW },
    };
    const lateResult = addRunAttempt(archived.record, lateAttempt, NOW, context);
    expect(lateResult.ok).toBe(false);
    if (!lateResult.ok) expect(lateResult.error).toContain('started after its run was archived');
    expect(
      validateImportedProgress({ ...archived.record, runAttempts: [lateAttempt] }, context).ok,
    ).toBe(false);
    const archivedEarly = replaceRun(
      withCycle.record,
      {
        ...runFixture(),
        completedAt: '2026-12-16T10:05:00.000Z',
        archivedAt: '2026-12-16T10:01:00.000Z',
      },
      NOW,
      context,
    );
    expect(archivedEarly.ok).toBe(false);
  });

  it('keeps reference answers locked for invalid, forged, shape-bad and unfinished records', () => {
    expect(referenceAnswersUnlocked(empty(), m13, m13Assessment, context)).toBe(false);
    expect(referenceAnswersUnlocked(empty(), m01, undefined, context)).toBe(false);

    const oneWrong = withAttempt(empty(), 'M13', reviewedAttempt(m13Assessment, 1, false));
    expect(referenceAnswersUnlocked(oneWrong, m13, m13Assessment, context)).toBe(false);

    const exhausted = failedReviewedHistory('M13');
    expect(referenceAnswersUnlocked(exhausted, m13, m13Assessment, context)).toBe(true);
    expect(
      referenceAnswersUnlocked(exhausted, m13, { ...m13Assessment, status: 'draft' }, context),
    ).toBe(false);

    const forgedPass: ProgressRecord = {
      ...empty(),
      modules: {
        M13: {
          lessonsCompleted: ['M13.L1', 'M13.L2'],
          passedAt: NOW,
          attempts: [],
        },
      },
    };
    expect(referenceAnswersUnlocked(forgedPass, m13, m13Assessment, context)).toBe(false);

    const forgedAttemptRecord: ProgressRecord = {
      ...empty(),
      modules: {
        M13: {
          lessonsCompleted: ['M13.L1'],
          passedAt: null,
          attempts: [{ ...reviewedAttempt(m13Assessment, 1, false), passed: true, status: 'PASSED' }],
        },
      },
    };
    expect(referenceAnswersUnlocked(forgedAttemptRecord, m13, m13Assessment, context)).toBe(false);

    // M14 stays locked while M13 is not passed, even with three handmade attempts.
    const lockedM14: ProgressRecord = {
      ...empty(),
      modules: {
        M14: {
          lessonsCompleted: ['M14.L1'],
          passedAt: null,
          attempts: [
            reviewedAttempt(m14Assessment, 1, false),
            reviewedAttempt(m14Assessment, 2, false),
            reviewedAttempt(m14Assessment, 3, false),
          ],
        },
      },
    };
    expect(referenceAnswersUnlocked(lockedM14, m14, m14Assessment, context)).toBe(false);

    const shapeBadExhausted = { ...exhausted, language: 'fr' } as unknown as ProgressRecord;
    expect(referenceAnswersUnlocked(shapeBadExhausted, m13, m13Assessment, context)).toBe(false);
  });

  it('validates shape and semantics in validateImportedProgress', () => {
    expect(validateImportedProgress({ ...empty(), language: 'fr' } as unknown as ProgressRecord, context).ok).toBe(
      false,
    );
    expect(
      validateImportedProgress({ ...empty(), injected: true } as unknown as ProgressRecord, context).ok,
    ).toBe(false);
    const forged: ProgressRecord = {
      ...empty(),
      modules: {
        M13: { lessonsCompleted: ['M13.L1', 'M13.L2'], passedAt: NOW, attempts: [] },
      },
    };
    expect(validateImportedProgress(forged, context).ok).toBe(false);
  });

  it('refuses forged hydration, saves and mirrors at storage entry points', async () => {
    const data = new Map<string, string>();
    const local = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        data.set(key, value);
      },
      removeItem: (key: string) => {
        data.delete(key);
      },
    } as unknown as Storage;
    const store = createProgressStore({ idbFactory: null, local });

    const forged: ProgressRecord = {
      ...empty(),
      modules: {
        M13: { lessonsCompleted: ['M13.L1', 'M13.L2'], passedAt: NOW, attempts: [] },
      },
    };
    data.set(STORAGE_KEY, JSON.stringify(forged));
    const loaded = await store.load();
    expect(loaded.record).toBeNull();
    expect(loaded.warning).toContain('Stored progress was discarded.');

    const forgedCapstone: ProgressRecord = {
      ...empty(),
      capstones: { C01: { passedAt: NOW, evidence: 'Forged.', attempts: [] } },
    };
    data.set(STORAGE_KEY, JSON.stringify(forgedCapstone));
    const loadedCapstone = await store.load();
    expect(loadedCapstone.record).toBeNull();
    expect(loadedCapstone.warning).toContain('Stored progress was discarded.');

    data.set(
      STORAGE_KEY,
      JSON.stringify({
        ...empty(),
        schemaVersion: 3,
        capstones: { C01: { passedAt: NOW, evidence: 'Legacy pass.' } },
      }),
    );
    expect((await store.load()).record).toBeNull();

    data.set(STORAGE_KEY, JSON.stringify({ ...empty(), language: 'fr' }));
    expect((await store.load()).record).toBeNull();

    await store.save(empty());
    expect((await store.save(forged)).ok).toBe(false);
    expect((await store.save(forgedCapstone)).ok).toBe(false);
    expect((await store.save({ ...empty(), language: 'fr' } as unknown as ProgressRecord)).ok).toBe(
      false,
    );
    expect((await store.load()).record).toEqual(empty());

    vi.stubGlobal('localStorage', local);
    try {
      data.set(STORAGE_KEY, JSON.stringify(forged));
      expect(readProgressMirror()).toBeNull();
      data.set(STORAGE_KEY, JSON.stringify(forgedCapstone));
      expect(readProgressMirror()).toBeNull();
      expect(deriveModuleStatus(forged, m14, COURSE_MODULES)).not.toBe('PASSED');
      expect(missingPrerequisites(empty(), m14)).toEqual(['M13']);
      data.set(STORAGE_KEY, JSON.stringify({ ...empty(), language: 'fr' }));
      expect(readProgressMirror()).toBeNull();
      data.set(STORAGE_KEY, JSON.stringify(empty()));
      expect(readProgressMirror()).toEqual(empty());
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('refuses forged provider attempts and imports at the provider entry points', async () => {
    localStorage.clear();
    localStorage.setItem(STORAGE_KEY, pilotLearnerText(NOW));
    let latest: ReturnType<typeof useProgress> | null = null;
    function Probe(): null {
      latest = useProgress();
      return null;
    }
    const container = document.createElement('div');
    const root: Root = createRoot(container);
    try {
      await act(async () => {
        root.render(
          <ProgressProvider initialLanguage="en" initialTheme="light">
            <Probe />
          </ProgressProvider>,
        );
      });
      for (let i = 0; i < 50 && latest === null; i += 1) {
        await act(async () => {
          await new Promise((resolve) => setTimeout(resolve, 5));
        });
      }
      if (latest === null) throw new Error('provider not ready');
      const api = latest as ReturnType<typeof useProgress>;
      const current = (): ReturnType<typeof useProgress> => latest as ReturnType<typeof useProgress>;

      await act(async () => {
        api.markLesson('M02', 'M02.L99');
      });
      expect(current().record.modules['M02']).toBeUndefined();
      await act(async () => {
        api.markLesson('M13', 'M99');
      });
      expect(current().record.modules['M13']).toBeUndefined();
      await act(async () => {
        api.markLesson('M13', 'M13.L1');
      });
      expect(current().record.modules['M13']?.lessonsCompleted).toEqual(['M13.L1']);

      const stamp = new Date().toISOString();
      const forged: AttemptInput = {
        assessmentId: 'M13',
        at: stamp,
        variant: 1,
        hintsUsed: 0,
        scores: m13Assessment.parts.map((part) => ({
          part: part.id,
          points: 20,
          evidence: 'Claimed full marks.',
        })),
        criticalErrors: [],
      };

      let missing: unknown;
      await act(async () => {
        missing = api.submitAttempt('M13', forged);
      });
      expect(missing).toMatchObject({ ok: false });

      let regraded: unknown;
      await act(async () => {
        regraded = api.submitAttempt('M13', forged, {});
      });
      expect(regraded).toMatchObject({ ok: true });
      expect(current().record.modules['M13']?.attempts[0]).toMatchObject({
        score: 0,
        status: 'CRITICAL_ERROR',
        passed: false,
      });
      expect(current().record.modules['M13']?.passedAt ?? null).toBeNull();

      let duplicate: unknown;
      await act(async () => {
        duplicate = api.submitAttempt('M13', { ...forged, at: new Date().toISOString() }, {});
      });
      expect(duplicate).toMatchObject({ ok: false });
      expect((duplicate as { error: string }).error).toContain('already used');

      for (const [variant, offset] of [[2, 1000], [3, 2000]] as const) {
        let stored: unknown;
        await act(async () => {
          stored = api.submitAttempt(
            'M13',
            { ...forged, variant, at: new Date(Date.parse(stamp) + offset).toISOString() },
            {},
          );
        });
        expect(stored).toMatchObject({ ok: true });
      }
      expect(current().record.modules['M13']?.attempts).toHaveLength(3);
      expect(current().record.modules['M13']?.passedAt ?? null).toBeNull();
      let exhausted: unknown;
      await act(async () => {
        exhausted = api.submitAttempt(
          'M13',
          { ...forged, variant: 1, at: new Date(Date.parse(stamp) + 3000).toISOString() },
          {},
        );
      });
      expect(exhausted).toMatchObject({ ok: false });
      expect((exhausted as { error: string }).error).toContain('No attempts left');
      expect(current().record.modules['M13']?.attempts).toHaveLength(3);

      const before = current().record;
      const forgedImport: ProgressRecord = {
        ...before,
        modules: {
          ...before.modules,
          M14: { lessonsCompleted: ['M14.L1', 'M14.L2'], passedAt: stamp, attempts: [] },
        },
      };
      await act(async () => {
        api.importRecord(forgedImport);
      });
      expect(current().record).toBe(before);
      const forgedCapstone: ProgressRecord = {
        ...before,
        capstones: {
          ...before.capstones,
          C01: { passedAt: stamp, evidence: 'Forged capstone pass.', attempts: [] },
        },
      };
      await act(async () => {
        api.importRecord(forgedCapstone);
      });
      expect(current().record).toBe(before);
      await act(async () => {
        api.importRecord({ ...before, language: 'fr', extra: true } as unknown as ProgressRecord);
      });
      expect(current().record).toBe(before);
      const badRun = {
        ...before,
        activeRunId: 'RUN-0001',
        runs: [{ ...runFixture(), seed: 'bad' }],
      } as unknown as ProgressRecord;
      await act(async () => {
        api.importRecord(badRun);
      });
      expect(current().record).toBe(before);

      let locked: unknown;
      await act(async () => {
        locked = api.submitAttempt(
          'M14',
          { ...forged, assessmentId: 'M14', variant: 1 },
          answersFor(m14Assessment, true),
        );
      });
      expect(locked).toMatchObject({ ok: false });
      expect((locked as { error: string }).error).toContain('Pass M13 before the M14 assessment');
    } finally {
      act(() => {
        root.unmount();
      });
      localStorage.clear();
    }
  });
});

