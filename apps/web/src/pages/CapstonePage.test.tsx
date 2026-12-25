// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  COURSE_MODULES,
  COURSE_REVISION,
  addAttempt,
  addCapstoneAttempt,
  createEmptyRecord,
  gradeAttempt,
  gradeReviewedAssessment,
  markCapstonePassed,
  markLessonComplete,
  markModulePassed,
  serializeProgress,
  validateImportedProgress,
  type AttemptInput,
  type CapstoneAssessmentDefinition,
  type ProgressRecord,
} from '@ct/course-core';
import { I18nProvider } from '../i18n/index.tsx';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import { STORAGE_KEY } from '../storage/progressStore.ts';
import { CodeProvider } from '../state/CodeContext.tsx';
import { pilotLearner } from '../content/testAttempts.ts';
import { ProgressProvider, useProgress } from '../state/ProgressContext.tsx';
import { CapstonePage } from './CapstonePage.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const { TEST_CAPSTONE_ASSESSMENT, capstoneLookup } = vi.hoisted(() => {
  const text = (en: string, es: string) => ({ en, es });
  const parts = [1, 2, 3, 4, 5].map((index) => ({
    id: `cap-part-${index}`,
    title: text(`Capstone part ${index}`, `Parte ${index} del proyecto final`),
    prompt: text(
      `Explain capstone part ${index}.`,
      `Explica la parte ${index} del proyecto final.`,
    ),
    rubric: [1, 2, 3, 4].map((criterion) => ({
      id: `cap-criterion-${index}-${criterion}`,
      points: 5,
      text: text(`Criterion ${criterion}`, `Criterio ${criterion}`),
    })),
    checks: [
      {
        id: `cap-check-${index}`,
        prompt: text(`Exact answer ${index}?`, `¿Respuesta exacta ${index}?`),
        answers: [`answer-${index}`],
      },
    ],
  }));
  return {
    TEST_CAPSTONE_ASSESSMENT: {
      version: 1,
      capstoneId: 'C01',
      status: 'reviewed',
      parts,
    } satisfies CapstoneAssessmentDefinition,
    capstoneLookup: { hidden: new Set<string>() },
  };
});

// Use a small synthetic reviewed C01 definition so these tests do not depend on the shipped pilot answers.
vi.mock('../content/graded.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../content/graded.ts')>();
  const assessments = new Map(actual.CAPSTONE_ASSESSMENTS);
  assessments.set('C01', TEST_CAPSTONE_ASSESSMENT);
  return {
    ...actual,
    CAPSTONE_ASSESSMENTS: assessments,
    getCapstoneAssessment: (capstoneId?: string) => {
      if (capstoneId === undefined) return undefined;
      if (capstoneLookup.hidden.has(capstoneId)) return undefined;
      if (capstoneId === 'C01') return TEST_CAPSTONE_ASSESSMENT;
      return actual.getCapstoneAssessment(capstoneId);
    },
  };
});

const RECORD_AT = '2026-01-01T00:00:00.000Z';
const M13_AT = '2026-01-01T00:01:00.000Z';
const M14_AT = '2026-01-01T00:02:00.000Z';
const C01_ATS = {
  1: '2026-01-01T00:03:00.000Z',
  2: '2026-01-01T00:04:00.000Z',
  3: '2026-01-01T00:05:00.000Z',
} as const;
const C01_PASS_AT = '2026-01-01T00:06:00.000Z';

let container: HTMLDivElement;
let root: Root;
let latest: ReturnType<typeof useProgress> | null = null;

/** Build a valid reviewed module pass with the real M13 or M14 content. */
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

function pilotRecord(): ProgressRecord {
  const base = pilotLearner(createEmptyRecord(COURSE_REVISION, RECORD_AT, 'en', 'light'));
  return passReviewedModule(passReviewedModule(base, 'M13', M13_AT), 'M14', M14_AT);
}

/** A valid pilot record with all three capstone variants already used and failed. */
function exhaustedCapstoneRecord(): ProgressRecord {
  let record = pilotRecord();
  const grade = gradeReviewedAssessment(TEST_CAPSTONE_ASSESSMENT.parts, responsesFor(false));
  for (const variant of [1, 2, 3] as const) {
    const at = C01_ATS[variant];
    const graded = gradeAttempt({
      assessmentId: 'C01',
      at,
      variant,
      hintsUsed: 0,
      scores: TEST_CAPSTONE_ASSESSMENT.parts.map((part, index) => ({
        part: part.id,
        points: grade.scores[index]?.points ?? 0,
        evidence: 'Failed attempt evidence.',
      })),
      criticalErrors: grade.criticalErrors,
    });
    if (!graded.ok) throw new Error(graded.error);
    const added = addCapstoneAttempt(
      record,
      'C01',
      graded.attempt,
      at,
      PROGRESS_VALIDATION_CONTEXT,
    );
    if (!added.ok) throw new Error(added.error);
    record = added.record;
  }
  return record;
}

/** A valid pilot record with a passed C01, used to prove the unreviewed fallback commits. */
function passedCapstoneRecord(): ProgressRecord {
  const record = pilotRecord();
  const grade = gradeReviewedAssessment(TEST_CAPSTONE_ASSESSMENT.parts, responsesFor(true));
  const graded = gradeAttempt({
    assessmentId: 'C01',
    at: C01_PASS_AT,
    variant: 1,
    hintsUsed: 0,
    scores: TEST_CAPSTONE_ASSESSMENT.parts.map((part, index) => ({
      part: part.id,
      points: grade.scores[index]?.points ?? 0,
      evidence: 'Capstone part evidence.',
    })),
    criticalErrors: grade.criticalErrors,
  });
  if (!graded.ok) throw new Error(graded.error);
  const added = addCapstoneAttempt(
    record,
    'C01',
    graded.attempt,
    C01_PASS_AT,
    PROGRESS_VALIDATION_CONTEXT,
  );
  if (!added.ok) throw new Error(added.error);
  const passed = markCapstonePassed(
    added.record,
    'C01',
    'Capstone evidence.',
    C01_PASS_AT,
    PROGRESS_VALIDATION_CONTEXT,
  );
  if (!passed.ok) throw new Error(passed.error);
  return passed.record;
}

function responsesFor(correct: boolean): Record<string, string> {
  return Object.fromEntries(
    TEST_CAPSTONE_ASSESSMENT.parts.map((part) => [
      part.checks[0]!.id,
      correct ? (part.checks[0]!.answers[0] ?? '') : 'wrong',
    ]),
  );
}

/** Caller claims full marks and no critical errors; the provider must recompute both. */
function attemptInput(correct: boolean, variant: 1 | 2 | 3 = 1): AttemptInput {
  return {
    assessmentId: 'C01',
    at: new Date().toISOString(),
    variant,
    hintsUsed: 0,
    scores: TEST_CAPSTONE_ASSESSMENT.parts.map((part) => ({
      part: part.id,
      points: 20,
      evidence: `Work for ${part.id}.`,
    })),
    criticalErrors: [],
  };
}

function Probe(): null {
  latest = useProgress();
  return null;
}

async function waitFor<T>(check: () => T | null | undefined, label: string): Promise<T> {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const value = check();
    if (value !== null && value !== undefined) return value;
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
  }
  throw new Error(`Timed out waiting for ${label}.`);
}

async function renderProvider(): Promise<ReturnType<typeof useProgress>> {
  await act(async () => {
    root.render(
      <ProgressProvider initialLanguage="en" initialTheme="light">
        <Probe />
      </ProgressProvider>,
    );
  });
  return waitFor(() => latest, 'the progress provider');
}

async function importPilot(api: ReturnType<typeof useProgress>): Promise<void> {
  await act(async () => {
    api.importRecord(pilotRecord());
  });
  expect(latest?.record.modules['M13']?.passedAt).toBe(M13_AT);
  expect(latest?.record.modules['M14']?.passedAt).toBe(M14_AT);
}

function findButton(label: string): HTMLButtonElement | undefined {
  return Array.from(container.querySelectorAll('button')).find(
    (item) => item.textContent?.trim() === label,
  );
}

function button(label: string): HTMLButtonElement {
  const found = findButton(label);
  if (found === undefined) throw new Error(`missing button ${label}`);
  return found;
}

function factInputs(): HTMLInputElement[] {
  return Array.from(container.querySelectorAll<HTMLInputElement>('.fact-check-input'));
}

function partEvidenceInputs(): HTMLTextAreaElement[] {
  return Array.from(
    container.querySelectorAll<HTMLTextAreaElement>('textarea[aria-label$=": Your explanation (not graded)"]'),
  );
}

function notesInput(): HTMLTextAreaElement {
  const found = container.querySelector<HTMLTextAreaElement>(
    'textarea[aria-describedby="C01-notes-hint"]',
  );
  if (found === null) throw new Error('missing C01 notes field');
  return found;
}

function setTextValue(element: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const prototype =
    element instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
  if (setter === undefined) throw new Error('missing native value setter');
  act(() => {
    setter.call(element, value);
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function answerAll(correct: boolean): void {
  for (let index = 0; index < TEST_CAPSTONE_ASSESSMENT.parts.length; index += 1) {
    const part = TEST_CAPSTONE_ASSESSMENT.parts[index]!;
    setTextValue(
      factInputs()[index]!,
      correct ? (part.checks[0]!.answers[0] ?? '') : 'wrong',
    );
  }
}

function writePartEvidence(): void {
  for (let index = 0; index < TEST_CAPSTONE_ASSESSMENT.parts.length; index += 1) {
    setTextValue(partEvidenceInputs()[index]!, `Work and derivation for part ${index + 1}.`);
  }
}

/** Send the attempt: the submit asks once, and the second button uses the attempt. */
async function sendAttempt(label: string): Promise<void> {
  await act(async () => {
    button(label).click();
  });
  const confirm = Array.from(container.querySelectorAll('button')).find((item) =>
    item.textContent?.trim().startsWith('Yes, use attempt'),
  );
  if (confirm === undefined) throw new Error('missing the attempt question');
  await act(async () => {
    confirm.click();
    confirm.click();
  });
}

/** No numeric part score, running total or per-criterion credit is rendered before storage. */
function expectNoPreSubmitCredit(form: Element | null | undefined): void {
  const text = form?.textContent ?? '';
  expect(text).not.toMatch(/This part scores|Esta parte suma/);
  expect(text).not.toMatch(/\b\d+\s*(?:of|de|\/)\s*(?:20|100)\b/i);
  expect(text).not.toMatch(/Score:\s*\d+|Puntuación:\s*\d+/i);
  // The criteria say what a good answer contains, so they wait for the attempt.
  expect(form?.querySelectorAll('.rubric-check') ?? []).toHaveLength(0);
}

async function renderCapstonePage(
  {
    lang = 'en',
    record = pilotRecord(),
  }: { lang?: 'en' | 'es'; record?: ProgressRecord } = {},
): Promise<void> {
  localStorage.setItem(STORAGE_KEY, serializeProgress(record));
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[`/${lang}/capstone/C01`]}>
        <I18nProvider lang={lang}>
          <ProgressProvider initialLanguage={lang} initialTheme="light">
            <CodeProvider>
              <Probe />
              <Routes>
                <Route path="/:lang/capstone/:capstoneId" element={<CapstonePage />} />
              </Routes>
            </CodeProvider>
          </ProgressProvider>
        </I18nProvider>
      </MemoryRouter>,
    );
  });
  await waitFor(
    () =>
      latest !== null && container.querySelector('.capstone-editor') !== null ? latest : null,
    'the capstone workspace',
  );
}

beforeEach(() => {
  localStorage.clear();
  capstoneLookup.hidden.clear();
  latest = null;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
  container.remove();
  localStorage.clear();
  capstoneLookup.hidden.clear();
  vi.restoreAllMocks();
});

describe('capstone attempt entry points', () => {
  it('recomputes reviewed answers, records a failing attempt and refuses a reused variant', async () => {
    const api = await renderProvider();
    await importPilot(api);

    const before = latest!.record;
    let withoutAnswers: unknown;
    await act(async () => {
      withoutAnswers = api.submitCapstoneAttempt('C01', attemptInput(true), undefined, 'Notes.');
    });
    expect(withoutAnswers).toMatchObject({ ok: false });
    expect((withoutAnswers as { error: string }).error).toContain('needs its exact answers');
    expect(latest!.record).toBe(before);

    let selfAwarded: unknown;
    await act(async () => {
      selfAwarded = api.submitCapstoneAttempt('C01', attemptInput(false), {}, 'Notes.');
    });
    expect(selfAwarded).toMatchObject({ ok: true });
    const stored = latest!.record.capstones['C01'];
    expect(stored?.passedAt ?? null).toBeNull();
    expect(stored?.attempts).toHaveLength(1);
    expect(stored?.attempts[0]).toMatchObject({
      score: 0,
      status: 'CRITICAL_ERROR',
      passed: false,
    });
    expect(stored?.attempts[0]?.criticalErrors).toHaveLength(5);
    expect(validateImportedProgress(latest!.record, PROGRESS_VALIDATION_CONTEXT).ok).toBe(true);

    const afterFirst = latest!.record;
    let reused: unknown;
    await act(async () => {
      reused = api.submitCapstoneAttempt(
        'C01',
        attemptInput(true, 1),
        responsesFor(true),
        'Notes.',
      );
    });
    expect(reused).toMatchObject({ ok: false });
    expect((reused as { error: string }).error).toContain('Variant 1 was already used');
    expect(latest!.record).toBe(afterFirst);
  });

  it('records a passing second variant after a failed first attempt', async () => {
    const api = await renderProvider();
    await importPilot(api);

    let first: unknown;
    await act(async () => {
      first = api.submitCapstoneAttempt(
        'C01',
        attemptInput(false, 1),
        responsesFor(false),
        'First attempt notes.',
      );
    });
    expect(first).toMatchObject({ ok: true });
    expect(latest!.record.capstones['C01']?.passedAt ?? null).toBeNull();
    expect(latest!.record.capstones['C01']?.attempts).toHaveLength(1);

    let second: unknown;
    await act(async () => {
      second = api.submitCapstoneAttempt(
        'C01',
        attemptInput(true, 2),
        responsesFor(true),
        'Second attempt notes with local tests.',
      );
    });
    expect(second).toMatchObject({ ok: true });
    const stored = latest!.record.capstones['C01'];
    expect(
      stored?.attempts.map((attempt) => ({
        variant: attempt.variant,
        status: attempt.status,
        passed: attempt.passed,
      })),
    ).toEqual([
      { variant: 1, status: 'CRITICAL_ERROR', passed: false },
      { variant: 2, status: 'PASSED', passed: true },
    ]);
    expect(stored?.passedAt).not.toBeNull();
    expect(stored?.evidence).toBe('Second attempt notes with local tests.');
    expect(validateImportedProgress(latest!.record, PROGRESS_VALIDATION_CONTEXT).ok).toBe(true);
  });

  it('writes no attempt or pass when a passing attempt has blank notes, then passes with notes', async () => {
    const api = await renderProvider();
    await importPilot(api);
    const before = latest!.record;

    let blankNotes: unknown;
    await act(async () => {
      blankNotes = api.submitCapstoneAttempt(
        'C01',
        attemptInput(true),
        responsesFor(true),
        '   ',
      );
    });
    expect(blankNotes).toMatchObject({ ok: false });
    expect((blankNotes as { error: string }).error).toContain('Capstone C01 has no evidence.');
    expect(latest!.record).toBe(before);
    expect(latest!.record.capstones['C01']).toBeUndefined();

    let passed: unknown;
    await act(async () => {
      passed = api.submitCapstoneAttempt(
        'C01',
        attemptInput(true),
        responsesFor(true),
        'Local tests pass and the rule book matches the brief.',
      );
    });
    expect(passed).toMatchObject({ ok: true });
    const final = latest!.record.capstones['C01'];
    expect(final?.passedAt).not.toBeNull();
    expect(final?.evidence).toBe('Local tests pass and the rule book matches the brief.');
    expect(final?.attempts).toHaveLength(1);
    expect(final?.attempts[0]).toMatchObject({ score: 100, status: 'PASSED', passed: true });
    expect(validateImportedProgress(latest!.record, PROGRESS_VALIDATION_CONTEXT).ok).toBe(true);
  });

  it('refuses a locked or unknown capstone and a reviewed capstone without an attempt without changing the record', async () => {
    const api = await renderProvider();
    const empty = latest!.record;

    let locked: unknown;
    await act(async () => {
      locked = api.submitCapstoneAttempt(
        'C01',
        attemptInput(true),
        responsesFor(true),
        'Notes.',
      );
    });
    expect(locked).toMatchObject({ ok: false });
    expect((locked as { error: string }).error).toContain('prerequisites are not passed');
    expect(latest!.record).toBe(empty);

    await importPilot(api);
    const pilot = latest!.record;

    let unknown: unknown;
    await act(async () => {
      unknown = api.submitCapstoneAttempt(
        'C99',
        attemptInput(true),
        responsesFor(true),
        'Notes.',
      );
    });
    expect(unknown).toMatchObject({ ok: false });
    expect((unknown as { error: string }).error).toContain('Unknown capstone C99');
    expect(latest!.record).toBe(pilot);

    let withoutAttempt: unknown;
    await act(async () => {
      withoutAttempt = api.submitCapstone('D06', 'Notes.');
    });
    expect(withoutAttempt).toMatchObject({ ok: false });
    expect((withoutAttempt as { error: string }).error).toContain(
      'Capstone D06 is marked passed without a passing capstone attempt.',
    );
    expect(latest!.record).toBe(pilot);
  });

  it('commits the unreviewed delegation through submitCapstone to state and recordRef', async () => {
    const api = await renderProvider();
    const passed = passedCapstoneRecord();
    expect(validateImportedProgress(passed, PROGRESS_VALIDATION_CONTEXT).ok).toBe(true);
    await act(async () => {
      api.importRecord(passed);
    });
    const before = latest!.record;
    expect(before.capstones['C01']?.passedAt).toBe(C01_PASS_AT);

    // Force the provider onto the no-reviewed-assessment branch while the content context still
    // accepts the already-passed record, so markCapstonePassed succeeds without changing data.
    capstoneLookup.hidden.add('C01');
    let outcome: unknown;
    await act(async () => {
      outcome = api.submitCapstoneAttempt(
        'C01',
        attemptInput(true),
        responsesFor(true),
        'Replacement notes must not overwrite the pass evidence.',
      );
    });
    expect(outcome).toMatchObject({ ok: true });
    const after = latest!.record;
    expect(after).not.toBe(before);
    expect(after).toBe((outcome as { record: ProgressRecord }).record);
    expect(after.capstones['C01']?.passedAt).toBe(C01_PASS_AT);
    expect(after.capstones['C01']?.evidence).toBe('Capstone evidence.');
  });
});

describe('capstone attempt screen path', () => {
  it('records a failed attempt from the workspace, shows its history and advances the variant', async () => {
    await renderCapstonePage();
    expect(container.textContent).toContain('Capstone part 1');
    expect(factInputs()).toHaveLength(5);
    expect(partEvidenceInputs()).toHaveLength(5);

    answerAll(false);
    writePartEvidence();
    setTextValue(notesInput(), 'First attempt notes.');
    const form = container.querySelector('ol.assessment-parts')?.parentElement;
    expectNoPreSubmitCredit(form);
    await sendAttempt('Submit capstone attempt');

    const stored = latest!.record.capstones['C01'];
    expect(stored?.passedAt ?? null).toBeNull();
    expect(stored?.attempts).toHaveLength(1);
    expect(stored?.attempts[0]).toMatchObject({ score: 0, passed: false });
    expect(container.textContent).toContain('Attempt 2 of 3');
    expect(container.textContent).toContain('Attempt 1: 0 of 5 correct');
    expect(container.textContent).toContain('Not passed: 0 of 5 answers are correct.');
  });

  it('keeps a passing attempt out when notes are blank, then records the attempt and pass once notes exist', async () => {
    await renderCapstonePage();
    answerAll(true);
    writePartEvidence();
    const form = container.querySelector('ol.assessment-parts')?.parentElement;
    expectNoPreSubmitCredit(form);
    expect(container.querySelector('.attempt-result')).toBeNull();

    await act(async () => {
      button('Submit capstone attempt').click();
    });
    const alert = container.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Nothing was sent, and no attempt was used.');
    expect(alert?.querySelector('a')?.textContent).toBe('Evidence and notes');
    expect(latest!.record.capstones['C01']).toBeUndefined();
    expect(findButton('Submit capstone attempt')).toBeDefined();

    setTextValue(notesInput(), 'Local tests pass; the evidence file is in the notes.');
    await sendAttempt('Submit capstone attempt');

    const stored = latest!.record.capstones['C01'];
    expect(stored?.passedAt).not.toBeNull();
    expect(stored?.evidence).toBe('Local tests pass; the evidence file is in the notes.');
    expect(stored?.attempts).toHaveLength(1);
    expect(stored?.attempts[0]).toMatchObject({ score: 100, passed: true });
    expect(container.textContent).toContain('Capstone C01 is passed: answers checked, code not verified.');
    expect(findButton('Submit capstone attempt')).toBeUndefined();
  });

  it('records the passing second variant after a failed first attempt', async () => {
    let fakeNow = 1_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => fakeNow);
    await renderCapstonePage();

    answerAll(false);
    writePartEvidence();
    setTextValue(notesInput(), 'First attempt notes.');
    await sendAttempt('Submit capstone attempt');
    expect(latest!.record.capstones['C01']?.attempts).toHaveLength(1);
    expect(container.textContent).toContain('Attempt 2 of 3');

    fakeNow += 2_000;
    answerAll(true);
    writePartEvidence();
    setTextValue(notesInput(), 'Second attempt notes with local tests.');
    await sendAttempt('Submit capstone attempt');
    const stored = latest!.record.capstones['C01'];
    expect(
      stored?.attempts.map((attempt) => [attempt.variant, attempt.status]),
    ).toEqual([
      [1, 'CRITICAL_ERROR'],
      [2, 'PASSED'],
    ]);
    expect(stored?.passedAt).not.toBeNull();
    expect(stored?.evidence).toBe('Second attempt notes with local tests.');
    expect(container.textContent).toContain('Capstone C01 is passed: answers checked, code not verified.');
  });

  it('stores at most one attempt when submit is clicked twice within one second', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1_000_000);
    await renderCapstonePage();

    answerAll(false);
    writePartEvidence();
    setTextValue(notesInput(), 'Attempt notes.');
    await sendAttempt('Submit capstone attempt');
    const stored = latest!.record.capstones['C01'];
    expect(stored?.attempts).toHaveLength(1);
    expect(stored?.attempts[0]?.variant).toBe(1);
    expect(container.textContent).toContain('Attempt 2 of 3');
  });

  it('shows the exhausted state and offers no attempt form after three stored attempts', async () => {
    await renderCapstonePage({ record: exhaustedCapstoneRecord() });
    expect(container.textContent).toContain('No attempts left. The limit is 3.');
    // A capstone page has no reference answers and no chapter, so the text names the real way out.
    expect(container.textContent).toContain('reset chapter M13 or M14, or restart the course');
    expect(container.textContent).not.toContain('Study the reference answers');
    expect(findButton('Submit capstone attempt')).toBeUndefined();
    expect(container.querySelectorAll('.fact-check-input')).toHaveLength(0);
    expect(container.querySelectorAll('.attempt-list li')).toHaveLength(3);
    expect(container.textContent).toContain('0/5');
  });

  it('shows the reviewed form rule and evidence warning in Spanish', async () => {
    await renderCapstonePage({ lang: 'es' });
    expect(container.textContent).toContain('Evaluación del proyecto final');
    expect(container.textContent).toContain(
      'Cada parte también necesita tu explicación; el curso no califica ese texto.',
    );
    expect(container.textContent).toContain(
      'Estas notas van con tu intento.',
    );
    expect(button('Enviar intento del proyecto final')).toBeDefined();
    answerAll(true);
    expectNoPreSubmitCredit(container.querySelector('ol.assessment-parts')?.parentElement);
  });
});
