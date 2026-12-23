import type { Page } from '@playwright/test';
import { gradeAttempt, type Attempt } from '@ct/course-core';

export const PREVIEW_NOW = '2026-12-15T00:00:00.000Z';
export const PROGRESS_KEY = 'ct.progress.v1';

const M13_PARTS = [
  'exp-counts',
  'payment-rule-types',
  'curry-counts',
  'curried-payment-rule',
  'curry-uncurry',
] as const;

/** A valid reviewed M13 pass, built with the same pure grading rule the app uses. */
function reviewedPilotAttempt(): Attempt {
  const graded = gradeAttempt({
    assessmentId: 'M13',
    at: PREVIEW_NOW,
    variant: 1,
    hintsUsed: 0,
    scores: M13_PARTS.map((part) => ({
      part,
      points: 20,
      evidence: 'Reviewed assessment evidence.',
    })),
    criticalErrors: [],
  });
  if (!graded.ok) throw new Error(graded.error);
  return graded.attempt;
}

/** The stored text of a learner from revision 2026.1, in the format of that time. */
function earlierLearner(language: 'en' | 'es', modules: Record<string, unknown>): string {
  return JSON.stringify({
    schemaVersion: 3,
    courseRevision: '2026.1',
    language,
    theme: 'light',
    modules,
    activeRunId: null,
    runs: [],
    chapterCycles: [],
    runAttempts: [],
    capstones: {},
    createdAt: PREVIEW_NOW,
    updatedAt: PREVIEW_NOW,
  });
}

/** An earlier learner with a passed M13. M14 is open for this learner. */
export function passedPilotText(): string {
  return earlierLearner('en', {
    M13: {
      lessonsCompleted: ['M13.L1', 'M13.L2'],
      passedAt: PREVIEW_NOW,
      attempts: [reviewedPilotAttempt()],
    },
  });
}

async function seedOnce(page: Page, text: string): Promise<void> {
  await page.addInitScript(
    ({ key, value }: { key: string; value: string }) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
    },
    { key: PROGRESS_KEY, value: text },
  );
}

/**
 * Start as a learner from revision 2026.1 who opened M13 and has no work yet. M13 had no prerequisite then, and the
 * migration keeps M13 open for this learner. So a test can use the M13 form without nine earlier
 * passes, and it also exercises the migration in a real browser.
 */
export async function startAsEarlierLearner(page: Page): Promise<void> {
  await seedOnce(
    page,
    earlierLearner('en', { M13: { lessonsCompleted: [], passedAt: null, attempts: [] } }),
  );
}

/**
 * Write a valid localStorage mirror with a passed M13 before the first page loads. Preview routes
 * never open IndexedDB, so the mirror stays as it is.
 */
export async function seedPreviewProgress(page: Page): Promise<void> {
  await seedOnce(page, passedPilotText());
}
