// @vitest-environment jsdom
import { act, Fragment } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COURSE_MODULES } from '@ct/course-core';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import { I18nProvider } from '../i18n/index.tsx';
import { STORAGE_KEY } from '../storage/progressStore.ts';
import { pilotLearnerText } from '../content/testAttempts.ts';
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
    container.querySelectorAll<HTMLTextAreaElement>('textarea[aria-label$=": Your explanation (not graded)"]'),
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

function fillCorrectAnswers(): void {
  let index = 0;
  for (const part of M13_ASSESSMENT!.parts) {
    for (const check of part.checks) {
      setTextValue(factInputs()[index]!, check.answers[0] ?? '');
      index += 1;
    }
  }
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
  it('hides every part score and total until the shared form stores the attempt', async () => {
    await renderAssessmentPage();
    expect(container.querySelectorAll('ol.assessment-parts > li')).toHaveLength(5);
    expect(factInputs()).toHaveLength(10);
    expect(partEvidenceInputs()).toHaveLength(5);

    fillCorrectAnswers();
    fillPartEvidence();

    const form = container.querySelector('ol.assessment-parts')?.parentElement;
    expectNoPreSubmitCredit(form);
    expect(container.querySelector('.attempt-result')).toBeNull();
    expect(container.querySelector('.attempt-list')).toBeNull();

    await sendAttempt('Submit attempt');

    expect(container.querySelector('.attempt-result')?.textContent).toContain(
      'Passed: 10 of 10 answers are correct.',
    );
    expect(container.querySelector('.attempt-list')?.textContent).toContain(
      'Attempt 1: 10 of 10 correct',
    );
    expect(latest!.record.modules['M13']?.attempts).toHaveLength(1);
    expect(latest!.record.modules['M13']?.attempts[0]).toMatchObject({
      variant: 1,
      score: 100,
      status: 'PASSED',
      passed: true,
    });
  });

  it('stores at most one attempt when submit is clicked twice within one second', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1_000_000);
    await renderAssessmentPage();
    for (let index = 0; index < 10; index += 1) {
      setTextValue(factInputs()[index]!, 'wrong');
    }
    fillPartEvidence();

    await sendAttempt('Submit attempt');
    expect(latest!.record.modules['M13']?.attempts).toHaveLength(1);
    expect(latest!.record.modules['M13']?.attempts[0]?.variant).toBe(1);
    expect(container.textContent).toContain('Attempt 2 of 3');

    // Each lesson has one link, with its wrong answers under it.
    const links = () =>
      Array.from(container.querySelectorAll('.failed-lesson > p > a')).map((item) =>
        item.getAttribute('href'),
      );
    const lessons = ['/en/chapter/M13#lesson-M13.L1', '/en/chapter/M13#lesson-M13.L2'];
    expect(links()).toEqual(lessons);
    expect(container.querySelectorAll('.failed-checks > li')).toHaveLength(10);

    // The answers are not stored, so a later visit names the five parts.
    await act(async () => {
      root.unmount();
    });
    root = createRoot(container);
    await renderAssessmentPage();
    expect(links()).toEqual(lessons);
    expect(container.querySelectorAll('.failed-checks > li')).toHaveLength(5);
  });

  it('sends nothing while a field is blank, and names each blank field', async () => {
    await renderAssessmentPage();
    fillCorrectAnswers();
    fillPartEvidence();
    setTextValue(factInputs()[3]!, '  ');
    setTextValue(partEvidenceInputs()[4]!, '');
    await act(async () => {
      button('Submit attempt').click();
    });
    const list = container.querySelector('.blank-list');
    expect(Array.from(list?.querySelectorAll('a') ?? []).map((item) => item.textContent)).toEqual([
      'Part 2, question 2',
      'Part 5, your explanation',
    ]);
    expect(factInputs()[3]!.getAttribute('aria-invalid')).toBe('true');
    expect(latest!.record.modules['M13']?.attempts ?? []).toHaveLength(0);

    await act(async () => {
      list!.querySelector('a')!.click();
    });
    expect(document.activeElement).toBe(factInputs()[3]);
    setTextValue(factInputs()[3]!, 'a value');
    setTextValue(partEvidenceInputs()[4]!, 'Work.');
    expect(container.querySelector('.blank-list')).toBeNull();
  });

  it('asks before it uses an attempt, and the learner can go back', async () => {
    await renderAssessmentPage();
    fillCorrectAnswers();
    fillPartEvidence();
    await act(async () => {
      button('Submit attempt').click();
    });
    expect(container.textContent).toContain('This uses attempt 1 of 3.');
    expect(document.activeElement).toBe(button('Yes, use attempt 1'));
    await act(async () => {
      button('Go back to my answers').click();
    });
    expect(document.activeElement).toBe(button('Submit attempt'));
    expect(latest!.record.modules['M13']?.attempts ?? []).toHaveLength(0);
  });

  it('keeps unsent answers after the page closes, and clears them after the attempt', async () => {
    await renderAssessmentPage('en', true);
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

    for (const input of factInputs()) setTextValue(input, 'wrong');
    fillPartEvidence();
    await sendAttempt('Submit attempt');
    await waitFor(
      () => (container.textContent?.includes('Attempt 2 of 3') ? true : null),
      'the second attempt',
    );
    expect(factInputs().every((input) => input.value === '')).toBe(true);
    // The criteria appear with the result, next to the text that the learner sent.
    expect(container.querySelectorAll('.attempt-result .rubric-check')).toHaveLength(20);
    expect(container.querySelector('.self-check-text')?.textContent).toBe(
      'Work and derivation for part 1.',
    );
  });

  it('keeps the right answers and the explanations after a failed attempt', async () => {
    await renderAssessmentPage('en', true);
    // A module is passed only when its lessons are complete too.
    act(() => {
      for (const lesson of M13_LESSONS) latest!.markLesson('M13', lesson);
    });
    fillCorrectAnswers();
    const right = factInputs().map((input) => input.value);
    setTextValue(factInputs()[3]!, 'wrong');
    fillPartEvidence();
    await sendAttempt('Submit attempt');
    await waitFor(
      () => (container.textContent?.includes('Attempt 2 of 3') ? true : null),
      'the second attempt',
    );
    expect(factInputs().map((input) => input.value)).toEqual(
      right.map((value, index) => (index === 3 ? '' : value)),
    );
    expect(partEvidenceInputs()[4]!.value).toBe('Work and derivation for part 5.');
    expect(container.textContent).toContain('Your right answers and your explanations are still here.');

    setTextValue(factInputs()[3]!, right[3]!);
    // The page refuses two attempts in one second.
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 5_000);
    await sendAttempt('Submit attempt');
    const heading = await waitFor(
      () => container.querySelector('.attempt-passed h2'),
      'the passed result',
    );
    expect(heading.textContent).toBe('You passed M13');
    expect(container.querySelectorAll('.course-path')).toHaveLength(1);
    expect(container.querySelectorAll('.is-fresh')).toHaveLength(1);
  });

  it('offers the chapter reset with its scope when no attempts are left', async () => {
    let fakeNow = 1_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => fakeNow);
    await renderAssessmentPage();
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      await waitFor(
        () => (container.textContent?.includes(`Attempt ${attempt} of 3`) ? true : null),
        `attempt ${attempt}`,
      );
      for (const input of factInputs()) setTextValue(input, 'wrong');
      fillPartEvidence();
      await sendAttempt('Submit attempt');
      fakeNow += 2_000;
    }
    expect(container.textContent).toContain('No attempts left. The limit is 3.');
    await act(async () => {
      button('Reset chapter').click();
    });
    expect(container.querySelector('.reset-scope')?.textContent).toContain('This also clears');
    await act(async () => {
      button('Yes, reset chapter').click();
    });
    expect(container.textContent).toContain('M13 was reset. A new cycle started.');
    await waitFor(
      () => (container.textContent?.includes('Attempt 1 of 3') ? true : null),
      'the new cycle',
    );
  });

  it('shows the Spanish reviewed rule and evidence warning without a pre-submit score', async () => {
    await renderAssessmentPage('es');
    fillCorrectAnswers();
    const form = container.querySelector('ol.assessment-parts')?.parentElement;
    expect(form?.textContent ?? '').toContain(
      'Cada parte también necesita tu explicación; el curso no califica ese texto.',
    );
    expect(form?.textContent ?? '').toContain('Una respuesta incorrecta hace fallar el intento.');
    expectNoPreSubmitCredit(form);
    expect(findButton('Enviar intento')).toBeDefined();
    expect(container.querySelector('.attempt-result')).toBeNull();
  });

  it('stores a selector assignment before the form and opens a new one for the retry', async () => {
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

    for (const input of factInputs()) setTextValue(input, 'wrong');
    fillPartEvidence();
    await sendAttempt('Submit attempt');
    const second = await waitFor(
      () => latest!.record.runAttempts.find((attempt) => attempt.attemptNumber === 2) ?? null,
      'the retry assignment',
    );
    expect(latest!.record.runAttempts[0]).toMatchObject({
      id: first.id,
      submittedAt: expect.any(String),
    });
    expect(second).toMatchObject({
      id: 'ATT-M13-001-02',
      purpose: 'assessment',
      attemptNumber: 2,
      submittedAt: null,
    });
    expect(second.assignment.itemIds).toHaveLength(6);
    expect(container.textContent).toContain(second.assignment.itemIds.join(', '));
    expect(latest!.record.modules['M13']?.attempts).toHaveLength(1);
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
