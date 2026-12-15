import type { Page } from '@playwright/test';
import { PILOT_ENTRY_MODULE_ID } from '@ct/course-core';

export const PREVIEW_NOW = '2026-12-15T00:00:00.000Z';
export const PROGRESS_KEY = 'ct.progress.v1';
const PILOT_ENTRY_NUMBER = Number(PILOT_ENTRY_MODULE_ID.slice(1));

/**
 * Write only the localStorage progress mirror before each preview document loads. Preview
 * routes read this mirror and never open IndexedDB, so this unlocks a module without storing
 * any progress or database. M01 to M12 are a chain, so every earlier module gets a pass stamp;
 * the preview gate checks the whole chain and stops at the reviewed pilot entry M13. The seeded
 * record is shape-valid.
 */
export async function seedPreviewProgress(
  page: Page,
  passedModules: readonly string[],
): Promise<void> {
  await page.addInitScript(
    ({
      ids,
      at,
      key,
      pilotEntryNumber,
    }: {
      ids: readonly string[];
      at: string;
      key: string;
      pilotEntryNumber: number;
    }) => {
      const passed = new Set<string>();
      for (const id of ids) {
        passed.add(id);
        const match = /^M(\d{2})$/.exec(id);
        if (match !== null) {
          let number = Number(match[1]);
          while (number > 1 && number !== pilotEntryNumber) {
            number -= 1;
            passed.add(`M${String(number).padStart(2, '0')}`);
          }
        }
      }
      const modules = Object.fromEntries(
        [...passed].map((id) => [id, { lessonsCompleted: [], passedAt: at, attempts: [] }]),
      );
      const record = {
        schemaVersion: 3,
        courseRevision: '2026.1',
        language: 'en',
        theme: 'light',
        modules,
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
    { ids: [...passedModules], at: PREVIEW_NOW, key: PROGRESS_KEY, pilotEntryNumber: PILOT_ENTRY_NUMBER },
  );
}
