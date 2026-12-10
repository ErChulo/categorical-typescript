/**
 * Browser storage adapter. The only module that touches localStorage.
 * ADR 0003: localStorage first, in-memory fallback, export/import is the real guarantee.
 */

import { parseProgressText, type ProgressRecord } from '@ct/course-core';

const STORAGE_KEY = 'ct.progress.v1';

export interface LoadOutcome {
  readonly record: ProgressRecord | null;
  /** False when the browser refused storage. The UI must show a warning. */
  readonly durable: boolean;
  /** Set when a stored record was rejected and discarded. */
  readonly warning: string | null;
}

function probe(): Storage | null {
  try {
    const key = 'ct.probe';
    window.localStorage.setItem(key, '1');
    window.localStorage.removeItem(key);
    return window.localStorage;
  } catch {
    return null;
  }
}

const store = probe();

export function storageAvailable(): boolean {
  return store !== null;
}

export function loadProgress(): LoadOutcome {
  if (store === null) {
    return { record: null, durable: false, warning: null };
  }
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (raw === null) return { record: null, durable: true, warning: null };
    const parsed = parseProgressText(raw);
    if (!parsed.ok) {
      return { record: null, durable: true, warning: `Stored progress was discarded. ${parsed.error}` };
    }
    return { record: parsed.record, durable: true, warning: null };
  } catch {
    return { record: null, durable: false, warning: null };
  }
}

export function saveProgress(record: ProgressRecord): boolean {
  if (store === null) return false;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress(): boolean {
  if (store === null) return false;
  try {
    store.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function downloadProgress(record: ProgressRecord): void {
  const blob = new Blob([`${JSON.stringify(record, null, 2)}\n`], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `categorical-typescript-progress-${record.updatedAt.slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
