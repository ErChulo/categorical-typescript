// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  COURSE_MODULES,
  COURSE_REVISION,
  addAttempt,
  createEmptyRecord,
  ensureCourseRun,
  gradeAttempt,
  markLessonComplete,
  markModulePassed,
  serializeProgress,
  type ProgressRecord,
} from '@ct/course-core';
import { earlierGrade } from '@ct/course-core/earlier-grade';
import { I18nProvider } from '../i18n/index.tsx';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import { STORAGE_KEY } from '../storage/progressStore.ts';
import { CodeProvider } from '../state/CodeContext.tsx';
import { pilotLearner } from '../content/testAttempts.ts';
import { ProgressProvider, useProgress } from '../state/ProgressContext.tsx';
import { ChapterPage } from './ChapterPage.tsx';
import { SettingsPage } from './SettingsPage.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const RECORD_AT = '2026-01-01T00:00:00.000Z';
const RUN_AT = '2026-01-01T00:01:00.000Z';
const M13_AT = '2026-01-01T00:02:00.000Z';
const M14_AT = '2026-01-01T00:03:00.000Z';
const SEED = '00112233445566778899aabbccddeeff';

let container: HTMLDivElement;
let root: Root;
let latest: ReturnType<typeof useProgress> | null = null;

function Probe(): null {
  latest = useProgress();
  return null;
}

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
  const grade = earlierGrade(assessment.parts, answers);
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
  const started = ensureCourseRun(base, { seed: SEED, at: RUN_AT }, PROGRESS_VALIDATION_CONTEXT);
  if (!started.ok) throw new Error(started.error);
  return passReviewedModule(passReviewedModule(started.record, 'M13', M13_AT), 'M14', M14_AT);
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

async function click(label: string): Promise<void> {
  await act(async () => {
    button(label).click();
  });
}

/** Click the same confirm button twice in one tick; the second event must not act again. */
async function clickConfirmTwice(label: string): Promise<void> {
  const target = button(label);
  await act(async () => {
    target.click();
    target.click();
  });
}

async function renderPage(path: string, route: string, element: React.ReactNode): Promise<void> {
  localStorage.setItem(STORAGE_KEY, serializeProgress(pilotRecord()));
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <I18nProvider lang="en">
          <ProgressProvider initialLanguage="en" initialTheme="light">
            <CodeProvider>
              <Probe />
              <Routes>
                <Route path={route} element={element} />
              </Routes>
            </CodeProvider>
          </ProgressProvider>
        </I18nProvider>
      </MemoryRouter>,
    );
  });
  await waitFor(() => latest, 'the progress provider');
}

beforeEach(() => {
  localStorage.clear();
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

describe('run controls in the interface', () => {
  it('restarts the course only after confirmation and shows the new run', async () => {
    await renderPage('/en/settings', '/:lang/settings', <SettingsPage />);
    expect(container.textContent).toContain('Last update');
    expect(container.textContent).toMatch(/\d{4}-\d{2}-\d{2} \d{2}:\d{2} \S+/);
    await click('Restart course');
    expect(container.textContent).toContain('Archive run RUN-0001 and start a new one?');
    expect(document.activeElement).toBe(button('Yes, restart course'));
    await click('Cancel');
    expect(document.activeElement).toBe(button('Restart course'));
    expect(latest?.record.activeRunId).toBe('RUN-0001');
    expect(latest?.record.modules['M14']?.passedAt).toBe(M14_AT);
    expect(container.textContent).not.toContain('Archive run RUN-0001');

    await click('Restart course');
    await clickConfirmTwice('Yes, restart course');
    expect(container.textContent).toContain('New run RUN-0002 started.');
    expect(document.activeElement).toBe(button('Restart course'));
    expect(latest?.record.activeRunId).toBe('RUN-0002');
    expect(latest?.record.runs).toHaveLength(2);
    expect(latest?.record.runs[0]?.archivedAt).not.toBeNull();
    expect(latest?.record.modules).toEqual({});
    expect(latest?.record.archived[0]).toMatchObject({
      kind: 'course-restart',
      chapterId: null,
      runId: 'RUN-0001',
    });
    expect(latest?.record.archived[0]?.modules['M13']?.passedAt).toBe(M13_AT);
  });

  it('resets a chapter only after confirmation, lists the scope and shows the result', async () => {
    await renderPage('/en/chapter/M13', '/:lang/chapter/:moduleId', <ChapterPage />);
    await waitFor(() => findButton('Reset chapter'), 'the chapter reset button');
    await click('Reset chapter');
    expect(container.textContent).toContain('Reset M13 and start a new cycle?');
    expect(container.textContent).toContain(
      '42 chapters or capstones build on this one, so their progress is cleared too:',
    );
    const scope = container.querySelector<HTMLDetailsElement>('.reset-scope details');
    expect(scope).not.toBeNull();
    expect(scope?.open).toBe(false);
    expect(scope?.querySelector('summary')?.textContent).toBe('Show affected items (42)');
    const items = Array.from(scope?.querySelectorAll('.reset-scope-list li') ?? []);
    expect(items).toHaveLength(42);
    expect(items[0]?.textContent).toBe('M14');
    expect(items.at(-1)?.textContent).toBe('D06');
    expect(document.activeElement).toBe(button('Yes, reset chapter'));
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(container.textContent).not.toContain('Reset M13 and start a new cycle?');
    expect(document.activeElement).toBe(button('Reset chapter'));
    expect(latest?.record.modules['M13']?.passedAt).toBe(M13_AT);
    expect(latest?.record.modules['M14']?.passedAt).toBe(M14_AT);

    await click('Reset chapter');
    await clickConfirmTwice('Yes, reset chapter');
    expect(latest?.record.modules['M13']).toBeUndefined();
    expect(latest?.record.modules['M14']).toBeUndefined();
    expect(latest?.record.chapterCycles).toHaveLength(1);
    expect(latest?.record.archived[0]).toMatchObject({
      kind: 'chapter-reset',
      chapterId: 'M13',
      runId: null,
    });
    // The reset section is gone, but its result message stays visible and takes focus.
    expect(findButton('Reset chapter')).toBeUndefined();
    const notice = Array.from(container.querySelectorAll<HTMLElement>('p[role="status"]')).find(
      (item) => item.textContent === 'M13 was reset. A new cycle started.',
    );
    expect(notice).toBeDefined();
    expect(document.activeElement).toBe(notice);
  });
});
