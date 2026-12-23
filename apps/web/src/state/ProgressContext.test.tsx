// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  COURSE_MODULES,
  addAttempt,
  gradeAttempt,
  gradeReviewedAssessment,
  markLessonComplete,
  markModulePassed,
  type ProgressRecord,
} from '@ct/course-core';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import { STORAGE_KEY } from '../storage/progressStore.ts';
import { pilotLearnerText } from '../content/testAttempts.ts';
import { ProgressProvider, useProgress } from './ProgressContext.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const M13_PARTS = [
  'exp-counts',
  'payment-rule-types',
  'curry-counts',
  'curried-payment-rule',
  'curry-uncurry',
] as const;

let container: HTMLDivElement;
let root: Root;
let latest: ReturnType<typeof useProgress> | null = null;

/** Build a valid reviewed module pass with the real content context. */
function passReviewedModule(record: ProgressRecord, moduleId: string, at: string): ProgressRecord {
  const module = COURSE_MODULES.find((item) => item.id === moduleId);
  const assessment = PROGRESS_VALIDATION_CONTEXT.assessments.find(
    (item) => item.moduleId === moduleId,
  );
  if (module === undefined || assessment === undefined) throw new Error(`missing ${moduleId}`);
  let next = record;
  for (const lesson of module.lessons.filter((item) => item.authored)) {
    const completed = markLessonComplete(next, module, lesson.id, at, PROGRESS_VALIDATION_CONTEXT);
    if (!completed.ok) throw new Error(completed.error);
    next = completed.record;
  }
  const answers = Object.fromEntries(
    assessment.parts.flatMap((part) =>
      part.checks.map((check) => [check.id, check.answers[0] ?? '']),
    ),
  );
  const grade = gradeReviewedAssessment(assessment.parts, answers);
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
  const added = addAttempt(next, moduleId, graded.attempt, at, PROGRESS_VALIDATION_CONTEXT);
  if (!added.ok) throw new Error(added.error);
  const passed = markModulePassed(
    added.record,
    module,
    graded.attempt,
    at,
    PROGRESS_VALIDATION_CONTEXT,
  );
  if (!passed.ok) throw new Error(passed.error);
  return passed.record;
}

function Probe(): null {
  latest = useProgress();
  return null;
}

async function renderProvider(): Promise<void> {
  await act(async () => {
    root.render(
      <ProgressProvider initialLanguage="en" initialTheme="light">
        <Probe />
      </ProgressProvider>,
    );
  });
  for (let attempt = 0; attempt < 50 && latest === null; attempt += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
  }
  if (latest === null) throw new Error('ProgressProvider did not become ready.');
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(STORAGE_KEY, pilotLearnerText('2026-12-16T10:00:00.000Z'));
  latest = null;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
  localStorage.clear();
});

describe('ProgressProvider entry points', () => {
  it('rejects reviewed submissions without exact answers or with self-awarded scores', async () => {
    await renderProvider();
    const api = latest;
    if (api === null) throw new Error('missing ProgressProvider API.');
    const stamp = new Date().toISOString();
    const forgedInput = {
      assessmentId: 'M13',
      at: stamp,
      variant: 1 as const,
      hintsUsed: 0,
      scores: M13_PARTS.map((part) => ({
        part,
        points: 20,
        evidence: 'Claimed full marks.',
      })),
      criticalErrors: [] as string[],
    };

    let withoutAnswers: unknown;
    await act(async () => {
      withoutAnswers = api.submitAttempt('M13', forgedInput);
    });
    expect(withoutAnswers).toMatchObject({ ok: false });
    expect((withoutAnswers as { error: string }).error).toContain('needs its exact answers');
    expect(latest?.record.modules['M13']?.attempts ?? []).toHaveLength(0);

    let withWrongAnswers: unknown;
    await act(async () => {
      withWrongAnswers = api.submitAttempt('M13', forgedInput, {});
    });
    expect(withWrongAnswers).toMatchObject({ ok: true });
    const stored = latest?.record.modules['M13'];
    expect(stored?.attempts).toHaveLength(1);
    expect(stored?.attempts[0]).toMatchObject({
      score: 0,
      status: 'CRITICAL_ERROR',
      passed: false,
    });
    expect(stored?.passedAt ?? null).toBeNull();

    // A later variant with an earlier time passes grading but fails the stored-order gate.
    let outOfOrder: unknown;
    await act(async () => {
      outOfOrder = api.submitAttempt(
        'M13',
        {
          ...forgedInput,
          at: '2000-01-01T00:00:00.000Z',
          variant: 2,
        },
        {},
      );
    });
    expect(outOfOrder).toMatchObject({ ok: false });
    expect((outOfOrder as { error: string }).error).toContain('out of time order');
    expect(latest?.record.modules['M13']?.attempts).toHaveLength(1);

    let locked: unknown;
    await act(async () => {
      locked = api.submitAttempt('M02', { ...forgedInput, assessmentId: 'M02' }, {});
    });
    expect(locked).toMatchObject({ ok: false });
    expect((locked as { error: string }).error).toContain('Pass M01 before the M02 assessment');
  });

  it('routes capstone submission through the shared core prerequisite and reviewed gates', async () => {
    await renderProvider();
    const api = latest;
    if (api === null) throw new Error('missing ProgressProvider API.');
    const before = api.record;

    let locked: unknown;
    await act(async () => {
      locked = api.submitCapstone('C01', 'Local tests pass.');
    });
    expect(locked).toMatchObject({ ok: false });
    expect((locked as { error: string }).error).toContain(
      'needs these prerequisites passed first: M13, M14',
    );
    expect(latest?.record).toBe(before);

    let unknown: unknown;
    await act(async () => {
      unknown = api.submitCapstone('C99', 'Local tests pass.');
    });
    expect(unknown).toMatchObject({ ok: false });
    expect((unknown as { error: string }).error).toContain('Unknown capstone C99');

    const base = Date.parse(before.createdAt);
    const m13At = new Date(base + 1000).toISOString();
    const m14At = new Date(base + 2000).toISOString();
    const unlocked = passReviewedModule(passReviewedModule(before, 'M13', m13At), 'M14', m14At);
    await act(async () => {
      api.importRecord(unlocked);
    });
    expect(latest?.record.modules['M13']?.passedAt).toBe(m13At);
    expect(latest?.record.modules['M14']?.passedAt).toBe(m14At);

    const afterImport = latest?.record;
    let d06WithoutAttempt: unknown;
    await act(async () => {
      d06WithoutAttempt = api.submitCapstone('D06', 'Local tests pass.');
    });
    expect(d06WithoutAttempt).toMatchObject({ ok: false });
    expect((d06WithoutAttempt as { error: string }).error).toContain(
      'Capstone D06 is marked passed without a passing capstone attempt.',
    );
    expect(latest?.record).toBe(afterImport);

    let noAttempt: unknown;
    await act(async () => {
      noAttempt = api.submitCapstone('C01', 'Local tests pass.');
    });
    expect(noAttempt).toMatchObject({ ok: false });
    expect((noAttempt as { error: string }).error).toContain(
      'Capstone C01 is marked passed without a passing capstone attempt.',
    );
    expect(latest?.record).toBe(afterImport);
  });

  it('starts a run on first load, keeps it on resume, and restarts with history', async () => {
    await renderProvider();
    const api = latest;
    if (api === null) throw new Error('missing ProgressProvider API.');
    expect(api.record.activeRunId).toBe('RUN-0001');
    expect(api.record.runs).toHaveLength(1);
    expect(api.record.runs[0]?.seed).toMatch(/^[0-9a-f]{32}$/);

    const before = api.record;
    const at = new Date().toISOString();
    const passed = passReviewedModule(before, 'M13', at);
    await act(async () => {
      api.importRecord(passed);
    });
    expect(latest?.record.modules['M13']?.passedAt).toBe(at);

    let restarted: unknown;
    await act(async () => {
      restarted = latest?.restartCourse();
    });
    expect(restarted).toMatchObject({ ok: true });
    const next = latest?.record;
    expect(next?.activeRunId).toBe('RUN-0002');
    expect(next?.runs.map((run) => run.id)).toEqual(['RUN-0001', 'RUN-0002']);
    expect(next?.runs[0]?.archivedAt).not.toBeNull();
    expect(next?.runs[1]?.seed).toMatch(/^[0-9a-f]{32}$/);
    expect(next?.modules).toEqual({});
    expect(next?.archived).toHaveLength(1);
    expect(next?.archived[0]).toMatchObject({
      kind: 'course-restart',
      chapterId: null,
      runId: 'RUN-0001',
    });
    expect(next?.archived[0]?.modules['M13']?.passedAt).toBe(at);
  });

  it('resets a chapter through the provider and clears dependent progress', async () => {
    await renderProvider();
    const api = latest;
    if (api === null) throw new Error('missing ProgressProvider API.');
    const at = new Date().toISOString();
    const unlocked = passReviewedModule(passReviewedModule(api.record, 'M13', at), 'M14', at);
    await act(async () => {
      api.importRecord(unlocked);
    });
    expect(latest?.record.modules['M14']?.passedAt).toBe(at);

    let result: unknown;
    await act(async () => {
      result = latest?.resetChapter('M13');
    });
    expect(result).toMatchObject({ ok: true });
    const next = latest?.record;
    expect(next?.modules['M13']).toBeUndefined();
    expect(next?.modules['M14']).toBeUndefined();
    expect(next?.chapterCycles).toHaveLength(1);
    expect(next?.chapterCycles[0]).toMatchObject({ chapterId: 'M13', cycle: 1, resetAt: null });
    expect(next?.archived[0]).toMatchObject({
      kind: 'chapter-reset',
      chapterId: 'M13',
      runId: null,
    });
    expect(next?.archived[0]?.modules['M13']).toBeDefined();

    let unknown: unknown;
    await act(async () => {
      unknown = latest?.resetChapter('M99');
    });
    expect(unknown).toMatchObject({ ok: false });
  });

  it('re-validates records passed straight to importRecord', async () => {
    await renderProvider();
    const api = latest;
    if (api === null) throw new Error('missing ProgressProvider API.');
    const before = api.record;
    const stamp = new Date().toISOString();
    const forged: ProgressRecord = {
      ...before,
      modules: {
        ...before.modules,
        M14: {
          lessonsCompleted: ['M14.L1', 'M14.L2'],
          passedAt: stamp,
          attempts: [],
        },
      },
    };

    await act(async () => {
      api.importRecord(forged);
    });
    expect(latest?.record).toBe(before);
    expect(latest?.record.modules['M14']).toBeUndefined();

    const badShape = { ...before, language: 'fr', extra: true } as unknown as ProgressRecord;
    await act(async () => {
      api.importRecord(badShape);
    });
    expect(latest?.record).toBe(before);
  });

  it('opens selector assessments and practice sets through the provider', async () => {
    await renderProvider();
    const api = latest;
    if (api === null) throw new Error('missing ProgressProvider API.');

    let opened: unknown;
    await act(async () => {
      opened = api.openAssignment('M13', 'assessment');
    });
    const first = opened as {
      ok: true;
      reused: boolean;
      attempt: { id: string; assignment: { itemIds: readonly string[]; blueprintId: string } };
    };
    expect(first).toMatchObject({
      ok: true,
      reused: false,
      attempt: {
        id: 'ATT-M13-001-01',
        assignment: { blueprintId: 'M13-PILOT', blueprintVersion: 1 },
      },
    });
    expect(first.attempt.assignment.itemIds).toHaveLength(6);
    expect(latest?.record.runAttempts).toHaveLength(1);
    expect(latest?.record.chapterCycles).toEqual([
      expect.objectContaining({ id: 'CYC-M13-001', chapterId: 'M13', cycle: 1, resetAt: null }),
    ]);

    let reused: unknown;
    await act(async () => {
      reused = api.openAssignment('M13', 'assessment');
    });
    expect(reused).toMatchObject({ ok: true, reused: true, attempt: { id: first.attempt.id } });
    expect(latest?.record.runAttempts).toHaveLength(1);

    let practice: unknown;
    await act(async () => {
      practice = api.openAssignment('M13', 'practice', { fresh: true });
    });
    expect(practice).toMatchObject({
      ok: true,
      reused: false,
      attempt: {
        id: 'ATT-M13-001-P01',
        purpose: 'practice',
        assignment: { blueprintId: 'M13-PILOT-practice', blueprintVersion: 1 },
      },
    });
    const practiceAttempt = (practice as { attempt: { assignment: { itemIds: readonly string[] } } })
      .attempt;
    expect(practiceAttempt.assignment.itemIds).toHaveLength(3);
    expect(latest?.record.modules['M13']?.attempts ?? []).toHaveLength(0);
    expect(latest?.record.modules['M13']?.passedAt ?? null).toBeNull();
    expect(latest?.record.runAttempts).toHaveLength(2);

    let practiceAgain: unknown;
    await act(async () => {
      practiceAgain = api.openAssignment('M13', 'practice', { fresh: true });
    });
    expect(practiceAgain).toMatchObject({ ok: true, attempt: { id: 'ATT-M13-001-P02' } });
    expect(latest?.record.runAttempts).toHaveLength(3);

    let locked: unknown;
    await act(async () => {
      locked = api.openAssignment('M14', 'assessment');
    });
    expect(locked).toMatchObject({ ok: false, code: 'locked-module' });
    let unknownModule: unknown;
    await act(async () => {
      unknownModule = api.openAssignment('M99', 'assessment');
    });
    expect(unknownModule).toMatchObject({ ok: false, code: 'no-assessment' });
  });

  it('records a passing reviewed attempt and closes its open selector attempt', async () => {
    await renderProvider();
    const api = latest;
    if (api === null) throw new Error('missing ProgressProvider API.');
    const assessment = PROGRESS_VALIDATION_CONTEXT.assessments.find(
      (item) => item.moduleId === 'M13',
    );
    if (assessment === undefined) throw new Error('missing M13 assessment.');
    const answers = Object.fromEntries(
      assessment.parts.flatMap((part) =>
        part.checks.map((check) => [check.id, check.answers[0] ?? '']),
      ),
    );

    await act(async () => {
      api.markLesson('M13', 'M13.L1');
    });
    await act(async () => {
      api.markLesson('M13', 'M13.L2');
    });
    let opened: unknown;
    await act(async () => {
      opened = api.openAssignment('M13', 'assessment');
    });
    const openedAttempt = opened as { ok: true; attempt: { id: string } };
    expect(openedAttempt).toMatchObject({ ok: true, attempt: { id: 'ATT-M13-001-01' } });

    let outcome: unknown;
    await act(async () => {
      outcome = api.submitAttempt(
        'M13',
        {
          assessmentId: 'M13',
          at: new Date().toISOString(),
          variant: 1,
          hintsUsed: 0,
          scores: M13_PARTS.map((part) => ({
            part,
            points: 20,
            evidence: 'Reviewed evidence.',
          })),
          criticalErrors: [],
        },
        answers,
      );
    });
    expect(outcome).toMatchObject({ ok: true, attempt: { passed: true } });
    expect(latest?.record.modules['M13']?.passedAt ?? null).not.toBeNull();
    const runAttempts = latest?.record.runAttempts ?? [];
    expect(runAttempts).toHaveLength(1);
    expect(runAttempts[0]).toMatchObject({ id: 'ATT-M13-001-01', purpose: 'assessment' });
    expect(runAttempts[0]?.submittedAt ?? null).not.toBeNull();
  });
});
