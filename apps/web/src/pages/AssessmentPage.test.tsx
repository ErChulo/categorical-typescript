// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import { I18nProvider } from '../i18n/index.tsx';
import { STORAGE_KEY } from '../storage/progressStore.ts';
import { pilotLearnerText } from '../content/testAttempts.ts';
import { ProgressProvider, useProgress } from '../state/ProgressContext.tsx';
import { AssessmentPage } from './AssessmentPage.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const M13_ASSESSMENT = PROGRESS_VALIDATION_CONTEXT.assessments.find(
  (item) => item.moduleId === 'M13',
);
if (M13_ASSESSMENT === undefined) throw new Error('the reviewed M13 assessment must exist');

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
    container.querySelectorAll<HTMLTextAreaElement>('textarea[aria-label$=": Your answer"]'),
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

async function renderAssessmentPage(lang: 'en' | 'es' = 'en'): Promise<void> {
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[`/${lang}/assessment/M13`]}>
        <I18nProvider lang={lang}>
          <ProgressProvider initialLanguage={lang} initialTheme="light">
            <Probe />
            <Routes>
              <Route path="/:lang/assessment/:moduleId" element={<AssessmentPage />} />
            </Routes>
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

/** No numeric part score, running total or per-criterion credit is rendered before storage. */
function expectNoPreSubmitCredit(form: Element | null | undefined): void {
  const text = form?.textContent ?? '';
  expect(text).not.toMatch(/This part scores|Esta parte suma/);
  expect(text).not.toMatch(/\b\d+\s*(?:of|de|\/)\s*(?:20|100)\b/i);
  expect(text).not.toMatch(/Score:\s*\d+|Puntuación:\s*\d+/i);
  const criteria = Array.from(form?.querySelectorAll('.rubric-check') ?? []);
  expect(criteria.length).toBeGreaterThan(0);
  for (const criterion of criteria) {
    expect(criterion.textContent ?? '').not.toMatch(/\b(?:points?|puntos?|credit|crédito)\b/i);
  }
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

    await act(async () => {
      button('Submit attempt').click();
    });

    expect(container.querySelector('.attempt-result')?.textContent).toContain(
      'Score: 100 of 100.',
    );
    expect(container.querySelector('.attempt-list')?.textContent).toContain(
      'Variant 1: 100 of 100',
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

    await act(async () => {
      button('Submit attempt').click();
    });
    expect(latest!.record.modules['M13']?.attempts).toHaveLength(1);
    expect(container.textContent).toContain('Attempt 2 of 3');
    await act(async () => {
      button('Submit attempt').click();
    });

    expect(latest!.record.modules['M13']?.attempts).toHaveLength(1);
    expect(latest!.record.modules['M13']?.attempts[0]?.variant).toBe(1);
    expect(container.textContent).toContain('Attempt 2 of 3');
  });

  it('shows the Spanish reviewed rule and evidence warning without a pre-submit score', async () => {
    await renderAssessmentPage('es');
    fillCorrectAnswers();
    const form = container.querySelector('ol.assessment-parts')?.parentElement;
    expect(form?.textContent ?? '').toContain(
      'Cada parte necesita una respuesta de evidencia no vacía y las cinco partes necesitan 20 puntos para aprobar.',
    );
    expect(form?.textContent ?? '').toContain('El motor comprueba estas respuestas breves.');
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
    await act(async () => {
      button('Submit attempt').click();
    });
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
