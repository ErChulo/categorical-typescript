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

/**
 * Write only a valid localStorage progress mirror before each preview document loads.
 * Preview routes read this mirror and never open IndexedDB, so this unlocks M14 (whose only
 * prerequisite is the reviewed pilot M13) without writing progress or creating a database.
 * The record carries M13's complete lessons and its reviewed passing attempt, so it passes
 * the same integrity validation as a stored or imported record.
 */
export async function seedPreviewProgress(page: Page): Promise<void> {
  const attempt = reviewedPilotAttempt();
  await page.addInitScript(
    ({
      at,
      key,
      pilotAttempt,
    }: {
      at: string;
      key: string;
      pilotAttempt: Attempt;
    }) => {
      const record = {
        schemaVersion: 3,
        courseRevision: '2026.1',
        language: 'en',
        theme: 'light',
        modules: {
          M13: {
            lessonsCompleted: ['M13.L1', 'M13.L2'],
            passedAt: at,
            attempts: [pilotAttempt],
          },
        },
        activeRunId: null,
        runs: [],
        chapterCycles: [],
        runAttempts: [],
        capstones: {},
        createdAt: at,
        updatedAt: at,
      };
      localStorage.setItem(key, JSON.stringify(record));
    },
    { at: PREVIEW_NOW, key: PROGRESS_KEY, pilotAttempt: attempt },
  );
}
