/**
 * Browser storage for the progress record. The only module that picks the progress backend.
 * ADR 0003 and ADR 0006: IndexedDB first, localStorage second, memory last.
 * Export and import stay the durability guarantee.
 */

import {
  MAX_IMPORT_BYTES,
  parseProgressText,
  validateImportedProgress,
  type ProgressImportContext,
  type ProgressRecord,
} from '@ct/course-core';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import {
  PROGRESS_KEY,
  PROGRESS_STORE,
  createDatabase,
  detectEnvironment,
  usableLocalStorage,
  type StorageEnvironment,
  type StorageKind,
} from './idb.ts';

export type { StorageEnvironment, StorageKind };

export const STORAGE_KEY = PROGRESS_KEY;

type StoredParseResult =
  | { readonly ok: true; readonly record: ProgressRecord }
  | { readonly ok: false; readonly error: string };

/** Shape parse plus the same integrity rules used for import and progression. */
function parseStored(text: string, context: ProgressImportContext): StoredParseResult {
  const parsed = parseProgressText(text);
  if (!parsed.ok) return parsed;
  const checked = validateImportedProgress(parsed.record, context);
  if (!checked.ok) {
    const reason = checked.error.replace(/^Progress file rejected: /, '');
    return { ok: false, error: `Progress record failed its integrity check: ${reason}` };
  }
  return { ok: true, record: checked.record };
}

export interface LoadOutcome {
  readonly record: ProgressRecord | null;
  /** False when progress lives in memory only. The UI must show a warning. */
  readonly durable: boolean;
  /** Set when a stored record was rejected. The stored text is not deleted. */
  readonly warning: string | null;
  readonly kind: StorageKind;
  /**
   * Raw text of a rejected stored record, kept so the learner can export it before a fresh
   * record replaces it. Null when no stored text was rejected.
   */
  readonly rejectedText: string | null;
}

export interface WriteOutcome {
  readonly ok: boolean;
  readonly kind: StorageKind;
  /**
   * Set when the record was not written. A record over the import limit would not load again,
   * so it is refused instead of stored. The caller must show this text.
   */
  readonly error?: string;
}

interface Backend {
  readonly kind: StorageKind;
  read(): Promise<string | null>;
  write(text: string): Promise<boolean>;
  remove(): Promise<void>;
}

export interface ProgressStore {
  load(): Promise<LoadOutcome>;
  save(record: ProgressRecord): Promise<WriteOutcome>;
  clear(): Promise<WriteOutcome>;
}

function readLegacy(local: Storage | null): string | null {
  if (local === null) return null;
  try {
    return local.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Copies the record into the localStorage key. Two readers run before React state exists
 * (`/` redirect, content error page) and need a synchronous read. This is a mirror only.
 */
function mirrorWrite(local: Storage | null, text: string): void {
  if (local === null) return;
  try {
    local.setItem(STORAGE_KEY, text);
  } catch {
    // Best effort. IndexedDB stays the source of truth.
  }
}

export interface ProgressStoreOptions {
  /** The content context used to validate stored records; tests can supply reviewed fixtures. */
  readonly context?: ProgressImportContext;
}

export function createProgressStore(
  environment: StorageEnvironment,
  options: ProgressStoreOptions = {},
): ProgressStore {
  const validationContext = options.context ?? PROGRESS_VALIDATION_CONTEXT;
  const local = usableLocalStorage(environment.local);
  const database =
    environment.idbFactory === null ? null : createDatabase(environment.idbFactory);

  const memory: Backend = (() => {
    let text: string | null = null;
    return {
      kind: 'memory',
      read: async () => text,
      write: async (next) => {
        text = next;
        return true;
      },
      remove: async () => {
        text = null;
      },
    };
  })();

  const onLocal: Backend | null =
    local === null
      ? null
      : {
          kind: 'localstorage',
          read: async () => local.getItem(STORAGE_KEY),
          write: async (text) => {
            try {
              local.setItem(STORAGE_KEY, text);
              return true;
            } catch {
              return false;
            }
          },
          remove: async () => {
            try {
              local.removeItem(STORAGE_KEY);
            } catch {
              // Nothing to do: the caller treats a failed clear as a non-durable write.
            }
          },
        };

  const onIndexedDb: Backend | null =
    database === null
      ? null
      : {
          kind: 'indexeddb',
          read: async () => {
            const value = await database.read(PROGRESS_STORE, STORAGE_KEY);
            return typeof value === 'string' ? value : null;
          },
          write: async (text) => {
            await database.write(PROGRESS_STORE, STORAGE_KEY, text);
            return true;
          },
          remove: async () => {
            await database.remove(PROGRESS_STORE, STORAGE_KEY);
          },
        };

  let current: Backend = onIndexedDb ?? onLocal ?? memory;

  function downgrade(): void {
    if (current.kind === 'indexeddb') current = onLocal ?? memory;
  }

  /** Reads the active store and downgrades once if IndexedDB refuses to open or read. */
  async function readActive(): Promise<string | null> {
    for (;;) {
      try {
        return await current.read();
      } catch {
        if (current.kind !== 'indexeddb') return null;
        downgrade();
      }
    }
  }

  async function load(): Promise<LoadOutcome> {
    const startedOnIndexedDb = current.kind === 'indexeddb';
    let raw = await readActive();
    const onIndexedDb = startedOnIndexedDb && current.kind === 'indexeddb';

    if (raw === null && onIndexedDb) {
      // One-time migration from the localStorage era (ADR 0003). The old text stays until
      // the IndexedDB write succeeds, so a failed upgrade never loses the record.
      const legacy = readLegacy(local);
      if (legacy !== null) {
        const parsed = parseStored(legacy, validationContext);
        if (!parsed.ok) {
          return {
            record: null,
            durable: true,
            warning: `Stored progress was discarded. ${parsed.error}`,
            kind: current.kind,
            rejectedText: legacy,
          };
        }
        const written = await current.write(legacy).catch(() => false);
        return {
          record: parsed.record,
          durable: written && current.kind !== 'memory',
          warning: null,
          kind: current.kind,
          rejectedText: null,
        };
      }
    }

    if (raw === null) {
      return {
        record: null,
        durable: current.kind !== 'memory',
        warning: null,
        kind: current.kind,
        rejectedText: null,
      };
    }

    const parsed = parseStored(raw, validationContext);
    if (!parsed.ok) {
      // The mirror usually holds the last good copy. Use it rather than start over.
      const copy = current.kind === 'indexeddb' ? readLegacy(local) : null;
      const fallback = copy === null || copy === raw ? null : parseStored(copy, validationContext);
      if (fallback !== null && fallback.ok) {
        return {
          record: fallback.record,
          durable: true,
          warning: `Stored progress was discarded. The last saved copy was used. ${parsed.error}`,
          kind: current.kind,
          rejectedText: raw,
        };
      }
      return {
        record: null,
        durable: current.kind !== 'memory',
        warning: `Stored progress was discarded. ${parsed.error}`,
        kind: current.kind,
        rejectedText: raw,
      };
    }

    if (current.kind === 'indexeddb') mirrorWrite(local, raw);
    return {
      record: parsed.record,
      durable: true,
      warning: null,
      kind: current.kind,
      rejectedText: null,
    };
  }

  let queue: Promise<unknown> = Promise.resolve();

  /** One write at a time, so an older record can never land after a newer one. */
  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const next = queue.then(task, task);
    queue = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  async function save(record: ProgressRecord): Promise<WriteOutcome> {
    const text = JSON.stringify(record);
    // The import limit is also the save limit: a larger record could never load again.
    if (text.length > MAX_IMPORT_BYTES) {
      return {
        ok: false,
        kind: current.kind,
        error: `Progress is too large to save: ${text.length.toLocaleString('en-US')} characters, over the ${MAX_IMPORT_BYTES.toLocaleString('en-US')} limit. Export the record, then remove old attempts.`,
      };
    }
    const checked = validateImportedProgress(record, validationContext);
    if (!checked.ok) {
      const reason = checked.error.replace(/^Progress file rejected:?\s*/, '');
      return {
        ok: false,
        kind: current.kind,
        error: `Progress was not saved: ${reason}`,
      };
    }
    return enqueue(async () => {
      let ok = await current.write(text).catch(() => false);
      if (!ok && current.kind === 'indexeddb') {
        downgrade();
        ok = await current.write(text).catch(() => false);
      }
      if (current.kind === 'indexeddb') mirrorWrite(local, text);
      return { ok, kind: current.kind };
    });
  }

  async function clear(): Promise<WriteOutcome> {
    return enqueue(async () => {
      let ok = true;
      try {
        await current.remove();
      } catch {
        ok = false;
      }
      if (local !== null) {
        try {
          local.removeItem(STORAGE_KEY);
        } catch {
          ok = false;
        }
      }
      return { ok, kind: current.kind };
    });
  }

  return { load, save, clear };
}

const store = createProgressStore(detectEnvironment());

/**
 * Read the localStorage mirror synchronously without opening or writing IndexedDB.
 * The preview gate uses this so viewing any preview route writes no storage. A missing or
 * invalid mirror returns null, and the caller treats modules as not passed.
 */
export function readProgressMirror(): ProgressRecord | null {
  let local: Storage | null = null;
  try {
    local = typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    local = null;
  }
  if (local === null) return null;
  let raw: string | null = null;
  try {
    raw = local.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  if (raw === null) return null;
  const parsed = parseStored(raw, PROGRESS_VALIDATION_CONTEXT);
  return parsed.ok ? parsed.record : null;
}

export function loadProgress(): Promise<LoadOutcome> {
  return store.load();
}

export function saveProgress(record: ProgressRecord): Promise<WriteOutcome> {
  return store.save(record);
}

export function clearProgress(): Promise<WriteOutcome> {
  return store.clear();
}

function downloadText(filename: string, text: string, type: string): void {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadProgress(record: ProgressRecord): void {
  downloadText(
    `categorical-typescript-progress-${record.updatedAt.slice(0, 10)}.json`,
    `${JSON.stringify(record, null, 2)}\n`,
    'application/json',
  );
}

/** Download the raw text of a rejected stored record before fresh progress replaces it. */
export function downloadRejectedProgress(text: string): void {
  downloadText(
    `categorical-typescript-rejected-progress-${new Date().toISOString().slice(0, 10)}.txt`,
    text,
    'text/plain',
  );
}
