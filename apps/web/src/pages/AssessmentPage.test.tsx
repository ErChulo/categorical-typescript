// @vitest-environment jsdom
import { act, Fragment } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COURSE_MODULES } from '@ct/course-core';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import { I18nProvider } from '../i18n/index.tsx';
import { STORAGE_KEY } from '../storage/progressStore.ts';
import { moduleAttemptForTest, pilotLearnerText } from '../content/testAttempts.ts';
import { ProgressProvider, useProgress } from '../state/ProgressContext.tsx';
import { CodeProvider } from '../state/CodeContext.tsx';
import { AssessmentPage } from './AssessmentPage.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const M13_ASSESSMENT = PROGRESS_VALIDATION_CONTEXT.assessments.find(
  (item) => item.moduleId === 'M13',
);
if (M13_ASSESSMENT === undefined) throw new Error('the reviewed M13 assessment must exist');

const M13_LESSONS = COURSE_MODULES.find((item) => item.id === 'M13')!
  .lessons.filter((lesson) => lesson.authored)
  .map((lesson) => lesson.id);

let container: HTMLDivElement;
let root: Root;
let latest: ReturnType<typeof useProgress> | null = null;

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
    container.querySelectorAll<HTMLTextAreaElement>('textarea[aria-label$=": How did you work it out? (optional, just for you)"]'),
  );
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

const M13_CHECKS = M13_ASSESSMENT.parts.flatMap((part) => part.checks);

/** Answer question `index`: choose an option of a closed question, or write in an open one. */
function answer(index: number, value: string): void {
  const question = container.querySelectorAll('.question')[index]!;
  const option = Array.from(question.querySelectorAll<HTMLInputElement>('input[type="radio"]')).find(
    (item) => item.value === value,
  );
  if (option !== undefined) act(() => option.click());
  else setTextValue(question.querySelector<HTMLInputElement>('.fact-check-input')!, value);
}

function fillCorrectAnswers(leaveOut: readonly number[] = []): void {
  M13_CHECKS.forEach((check, index) => {
    if (!leaveOut.includes(index)) answer(index, check.answers[0] ?? '');
  });
}

function fillPartEvidence(): void {
  for (let index = 0; index < 5; index += 1) {
    setTextValue(partEvidenceInputs()[index]!, `Work and derivation for part ${index + 1}.`);
  }
}

async function renderAssessmentPage(lang: 'en' | 'es' = 'en', drafts = false): Promise<void> {
  const Store = drafts ? CodeProvider : Fragment;
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[`/${lang}/assessment/M13`]}>
        <I18nProvider lang={lang}>
          <ProgressProvider initialLanguage={lang} initialTheme="light">
            <Probe />
            <Store>
              <Routes>
                <Route path="/:lang/assessment/:moduleId" element={<AssessmentPage />} />
              </Routes>
            </Store>
          </ProgressProvider>
        </I18nProvider>
      </MemoryRouter>,
    );
  });
  await waitFor(
    () =>
      latest !== null && container.querySelector('.fact-check-input') !== null ? latest : null,
    'the reviewed M13 assessment',
  );
}

async function press(label: string): Promise<void> {
  await act(async () => {
    button(label).click();
  });
}

/** What the page says about question `index`. */
const feedback = (index: number): Element | null =>
  container.querySelectorAll('.question')[index]!.querySelector('.question-feedback');

/** No numeric part score, running total or per-criterion credit is rendered before storage. */
function expectNoPreSubmitCredit(form: Element | null | undefined): void {
  const text = form?.textContent ?? '';
  expect(text).not.toMatch(/This part scores|Esta parte suma/);
  expect(text).not.toMatch(/\b\d+\s*(?:of|de|\/)\s*(?:20|100)\b/i);
  expect(text).not.toMatch(/Score:\s*\d+|Puntuación:\s*\d+/i);
  // The criteria say what a good answer contains, so they wait for the attempt.
  expect(form?.querySelectorAll('.rubric-checks') ?? []).toHaveLength(0);
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(STORAGE_KEY, pilotLearnerText('2026-12-16T10:00:00.000Z'));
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
  vi.restoreAllMocks();
});

describe('AssessmentPage reviewed attempt form', () => {
  it('stores one attempt when the learner finishes with all answers right', async () => {
    await renderAssessmentPage();
    expect(container.querySelectorAll('ol.assessment-parts > li')).toHaveLength(5);
    expect(container.querySelectorAll('.question')).toHaveLength(10);
    expect(partEvidenceInputs()).toHaveLength(5);

    fillCorrectAnswers();
    const form = container.querySelector('ol.assessment-parts')?.parentElement;
    expectNoPreSubmitCredit(form);
    expect(findButton('Finish and record my result')).toBeUndefined();

    await press('Check my answers');
    expect(container.querySelector('.check-summary')?.textContent).toContain('10 of 10 correct');
    expect(document.activeElement).toBe(container.querySelector('.check-summary'));
    expect(latest!.record.modules['M13']?.attempts ?? []).toHaveLength(0);

    // A double click must not store two attempts.
    const finish = button('Finish and record my result');
    await act(async () => {
      finish.click();
      finish.click();
    });
    expect(container.querySelector('.attempt-result')?.textContent).toContain(
      'Passed: 10 of 10 answers are correct.',
    );
    expect(latest!.record.modules['M13']?.attempts).toHaveLength(1);
    expect(latest!.record.modules['M13']?.attempts[0]).toMatchObject({
      variant: 1,
      score: 100,
      status: 'PASSED',
      passed: true,
      missed: [],
    });
  });

  it('lets the learner check and correct without a limit, and passes with 8 of 10', async () => {
    await renderAssessmentPage();
    fillCorrectAnswers([0, 1, 2]);
    for (let time = 0; time < 5; time += 1) await press('Check my answers');
    expect(container.querySelector('.check-summary')?.textContent).toContain('7 of 10 correct');
    expect(findButton('Finish and record my result')).toBeUndefined();
    expect(feedback(0)?.textContent).toContain("You haven't answered this one yet.");
    expect(feedback(3)?.textContent).toContain("That's right.");
    expect(latest!.record.modules['M13']?.attempts ?? []).toHaveLength(0);

    // The result of a question goes away as soon as its text changes.
    answer(2, M13_CHECKS[2]!.answers[0]!);
    expect(feedback(2)).toBeNull();
    await press('Check my answers');
    expect(container.querySelector('.check-summary')?.textContent).toContain('8 of 10 correct');
    await press('Finish and record my result');
    expect(latest!.record.modules['M13']?.attempts[0]).toMatchObject({ score: 80, passed: true });
    expect(latest!.record.modules['M13']?.attempts[0]?.missed).toHaveLength(2);
    // The result shows the two missed questions with their answers.
    expect(container.querySelectorAll('.failed-checks > li')).toHaveLength(2);
    expect(container.querySelector('.failed-checks')?.textContent).toContain('Expected answer:');
  });

  it('shows the expected answer only for a doubt, and counts it when the learner confirms', async () => {
    await renderAssessmentPage();
    fillCorrectAnswers();
    setTextValue(factInputs()[0]!, 'something I cannot type properly');
    await press('Check my answers');
    expect(feedback(0)?.textContent).toContain("I can't tell whether this is right.");
    expect(feedback(0)?.textContent).not.toContain('Expected answer:');

    await press('Compare with the expected answer');
    expect(feedback(0)?.textContent).toContain('Expected answer:');
    await press('Yes, mine means the same');
    expect(container.querySelector('.check-summary')?.textContent).toContain('10 of 10 correct');
    await press('Undo that');
    expect(container.querySelector('.check-summary')?.textContent).toContain('9 of 10 correct');
    // The learner has seen the answer, so the comparison stays open.
    await press('Yes, mine means the same');
    await press('Finish and record my result');
    const attempt = latest!.record.modules['M13']?.attempts[0];
    expect(attempt).toMatchObject({ score: 100, missed: [] });
    expect(attempt?.confirmed).toEqual([M13_ASSESSMENT.parts[0]!.checks[0]!.id]);
    expect(container.querySelector('.attempt-result')?.textContent).toContain(
      'You confirmed 1 of them yourself.',
    );
  });

  it('keeps the answers after the page closes, and clears them after the pass', async () => {
    await renderAssessmentPage('en', true);
    // A module is passed only when its lessons are complete too.
    act(() => {
      for (const lesson of M13_LESSONS) latest!.markLesson('M13', lesson);
    });
    setTextValue(factInputs()[0]!, '4');
    setTextValue(partEvidenceInputs()[0]!, 'Two choices for each argument.');
    await waitFor(
      () =>
        container.querySelector('.exercise-actions [role="status"]')?.textContent === 'Saved'
          ? true
          : null,
      'the saved draft',
    );
    await act(async () => {
      root.unmount();
    });
    root = createRoot(container);
    await renderAssessmentPage('en', true);
    expect(factInputs()[0]!.value).toBe('4');
    expect(partEvidenceInputs()[0]!.value).toBe('Two choices for each argument.');

    fillCorrectAnswers();
    fillPartEvidence();
    await press('Check my answers');
    await press('Finish and record my result');
    const heading = await waitFor(
      () => container.querySelector('.attempt-passed h2'),
      'the passed result',
    );
    expect(heading.textContent).toBe('You passed M13');
    expect(container.querySelectorAll('.course-path')).toHaveLength(1);
    expect(container.querySelectorAll('.is-fresh')).toHaveLength(1);
    // The criteria appear with the result, next to the text that the learner wrote.
    expect(container.querySelectorAll('.attempt-result .rubric-check')).toHaveLength(20);
    expect(container.querySelector('.self-check-text')?.textContent).toBe(
      'Work and derivation for part 1.',
    );
  });

  it('keeps the form open for a learner with three failed attempts of the earlier rule', async () => {
    const attempts = ([1, 2, 3] as const).map((variant) =>
      moduleAttemptForTest('M13', `2026-12-16T1${variant}:00:00.000Z`, { wrongParts: 1, variant }),
    );
    const record = JSON.parse(pilotLearnerText('2026-12-16T10:00:00.000Z'));
    record.modules = { M13: { lessonsCompleted: M13_LESSONS, passedAt: null, attempts } };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    await renderAssessmentPage();
    expect(latest!.record.modules['M13']?.attempts).toHaveLength(3);
    fillCorrectAnswers();
    await press('Check my answers');
    await press('Finish and record my result');
    expect(latest!.record.modules['M13']?.attempts).toHaveLength(4);
    expect(latest!.record.modules['M13']?.passedAt).not.toBeNull();
  });

  it('shows the rule in Spanish and no score before the first check', async () => {
    await renderAssessmentPage('es');
    fillCorrectAnswers();
    const form = container.querySelector('ol.assessment-parts')?.parentElement;
    expect(form?.textContent ?? '').toContain('Para aprobar te bastan 8 de las 10.');
    expectNoPreSubmitCredit(form);
    expect(findButton('Comprobar mis respuestas')).toBeDefined();
    expect(container.querySelector('.attempt-result')).toBeNull();
  });

  it('stores a selector assignment before the form and closes it with the pass', async () => {
    await renderAssessmentPage();
    const first = latest!.record.runAttempts[0];
    if (first === undefined) throw new Error('the assessment assignment was not stored');
    expect(first).toMatchObject({
      id: 'ATT-M13-001-01',
      runId: 'RUN-0001',
      purpose: 'assessment',
      attemptNumber: 1,
      submittedAt: null,
      assignment: { blueprintId: 'M13-PILOT', blueprintVersion: 1, bankVersion: 1 },
    });
    expect(first.assignment.itemIds).toHaveLength(6);
    expect(container.textContent).toContain('Assignment: 6 verified items selected from the run seed:');
    expect(container.textContent).toContain(first.assignment.itemIds.join(', '));

    fillCorrectAnswers();
    await press('Check my answers');
    expect(latest!.record.runAttempts).toHaveLength(1);
    await press('Finish and record my result');
    expect(latest!.record.runAttempts).toHaveLength(1);
    expect(latest!.record.runAttempts[0]).toMatchObject({
      id: first.id,
      submittedAt: expect.any(String),
    });
  });

  it('draws practice sets without storing a graded attempt or changing mastery', async () => {
    await renderAssessmentPage();
    await act(async () => {
      button('Draw practice set').click();
    });
    const firstPractice = await waitFor(
      () => latest!.record.runAttempts.find((attempt) => attempt.purpose === 'practice') ?? null,
      'the first practice set',
    );
    expect(firstPractice).toMatchObject({
      id: 'ATT-M13-001-P01',
      purpose: 'practice',
      attemptNumber: 1,
      assignment: { blueprintId: 'M13-PILOT-practice', blueprintVersion: 1 },
    });
    expect(firstPractice.assignment.itemIds).toHaveLength(3);
    expect(latest!.record.modules['M13']?.attempts ?? []).toHaveLength(0);
    expect(latest!.record.modules['M13']?.passedAt ?? null).toBeNull();
    expect(container.querySelectorAll('.practice-item')).toHaveLength(3);
    expect(container.textContent).toContain('Practice set of 3 verified items.');

    await act(async () => {
      button('Draw another practice set').click();
    });
    const secondPractice = await waitFor(
      () =>
        latest!.record.runAttempts.find(
          (attempt) => attempt.purpose === 'practice' && attempt.id !== firstPractice.id,
        ) ?? null,
      'the second practice set',
    );
    expect(secondPractice).toMatchObject({
      id: 'ATT-M13-001-P02',
      attemptNumber: 2,
    });
    expect(secondPractice.assignment.itemIds).toHaveLength(3);
    expect(latest!.record.runAttempts.filter((attempt) => attempt.purpose === 'practice')).toHaveLength(2);
    expect(latest!.record.modules['M13']?.attempts ?? []).toHaveLength(0);
    expect(container.querySelectorAll('.practice-item')).toHaveLength(3);
  });
});
