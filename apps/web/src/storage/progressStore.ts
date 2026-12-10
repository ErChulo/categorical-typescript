/**
 * Browser storage adapter. The only module that touches IndexedDB or localStorage.
 * ADR 0003 and ADR 0006: IndexedDB is the primary store, localStorage the fallback,
 * memory the last resort. Export and import remain the durability guarantee.
 */

import { parseProgressText, type ProgressRecord } from '@ct/course-core';

export const STORAGE_KEY = 'ct.progress.v1';
const DB_NAME = 'categorical-typescript';
const DB_STORE = 'progress';
const DB_VERSION = 1;
const PROBE_KEY = 'ct.probe';

export type StorageKind = 'indexeddb' | 'localstorage' | 'memory';

export interface LoadOutcome {
  readonly record: ProgressRecord | null;
  /** False when progress lives in memory only. The UI must show a warning. */
  readonly durable: boolean;
  /** Set when a stored record was rejected. The stored text is not deleted. */
  readonly warning: string | null;
  readonly kind: StorageKind;
}

export interface WriteOutcome {
  readonly ok: boolean;
  readonly kind: StorageKind;
}

interface Backend {
  readonly kind: StorageKind;
  read(): Promise<string | null>;
  write(text: string): Promise<boolean>;
  remove(): Promise<void>;
}

export interface StorageEnvironment {
  readonly idbFactory: IDBFactory | null;
  readonly local: Storage | null;
}

export interface ProgressStore {
  load(): Promise<LoadOutcome>;
  save(record: ProgressRecord): Promise<WriteOutcome>;
  clear(): Promise<WriteOutcome>;
}

function openDatabase(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = factory.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(DB_STORE)) database.createObjectStore(DB_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('The database did not open.'));
    request.onblocked = () => reject(new Error('Another tab holds an older database version.'));
  });
}

function indexedDbBackend(factory: IDBFactory): Backend {
  let opening: Promise<IDBDatabase> | null = null;
  const database = (): Promise<IDBDatabase> => (opening ??= openDatabase(factory));

  async function run<T>(
    mode: IDBTransactionMode,
    use: (store: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> {
    const db = await database();
    return new Promise<T>((resolve, reject) => {
      let transaction: IDBTransaction;
      try {
        transaction = db.transaction(DB_STORE, mode);
      } catch (error) {
        reject(error);
        return;
      }
      const request = use(transaction.objectStore(DB_STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('The request failed.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('The transaction aborted.'));
    });
  }

  return {
    kind: 'indexeddb',
    read: async () => {
      const value: unknown = await run('readonly', (store) => store.get(STORAGE_KEY));
      return typeof value === 'string' ? value : null;
    },
    write: async (text) => {
      try {
        await run('readwrite', (store) => store.put(text, STORAGE_KEY));
        return true;
      } catch {
        return false;
      }
    },
    remove: async () => {
      await run('readwrite', (store) => store.delete(STORAGE_KEY));
    },
  };
}

/** Probes with a real write, because some browsers expose the object and then throw. */
function usableLocalStorage(local: Storage | null): Storage | null {
  if (local === null) return null;
  try {
    local.setItem(PROBE_KEY, '1');
    local.removeItem(PROBE_KEY);
    return local;
  } catch {
    return null;
  }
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

export function createProgressStore(environment: StorageEnvironment): ProgressStore {
  const local = usableLocalStorage(environment.local);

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

  let current: Backend =
    environment.idbFactory === null ? (onLocal ?? memory) : indexedDbBackend(environment.idbFactory);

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
        const parsed = parseProgressText(legacy);
        if (!parsed.ok) {
          return {
            record: null,
            durable: true,
            warning: `Stored progress was discarded. ${parsed.error}`,
            kind: current.kind,
          };
        }
        const written = await current.write(legacy).catch(() => false);
        return {
          record: parsed.record,
          durable: written && current.kind !== 'memory',
          warning: null,
          kind: current.kind,
        };
      }
    }

    if (raw === null) {
      return {
        record: null,
        durable: current.kind !== 'memory',
        warning: null,
        kind: current.kind,
      };
    }

    const parsed = parseProgressText(raw);
    if (!parsed.ok) {
      return {
        record: null,
        durable: current.kind !== 'memory',
        warning: `Stored progress was discarded. ${parsed.error}`,
        kind: current.kind,
      };
    }

    if (current.kind === 'indexeddb') mirrorWrite(local, raw);
    return { record: parsed.record, durable: true, warning: null, kind: current.kind };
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

function detectEnvironment(): StorageEnvironment {
  let idbFactory: IDBFactory | null = null;
  try {
    idbFactory = typeof indexedDB === 'undefined' ? null : indexedDB;
  } catch {
    idbFactory = null;
  }

  let local: Storage | null = null;
  try {
    local = typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    local = null;
  }

  return { idbFactory, local };
}

const store = createProgressStore(detectEnvironment());

export function loadProgress(): Promise<LoadOutcome> {
  return store.load();
}

export function saveProgress(record: ProgressRecord): Promise<WriteOutcome> {
  return store.save(record);
}

export function clearProgress(): Promise<WriteOutcome> {
  return store.clear();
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
