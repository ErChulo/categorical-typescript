/**
 * Promise wrapper over the part of IndexedDB this app uses.
 * One database, one object store per feature. Both stores are created on upgrade (ADR 0006).
 */

export const DB_NAME = 'categorical-typescript';
export const DB_VERSION = 3;
export const PROGRESS_STORE = 'progress';
export const WORKBENCH_STORE = 'workbench';
export const CODE_STORE = 'code';
export const PROGRESS_KEY = 'ct.progress.v1';
export const WORKBENCH_KEY = 'ct.workbench.v1';
export const CODE_KEY = 'ct.code.v1';

export const STORES = [PROGRESS_STORE, WORKBENCH_STORE, CODE_STORE] as const;
export type StoreName = (typeof STORES)[number];

/** Which backend answered. `memory` means progress is lost when the page closes. */
export type StorageKind = 'indexeddb' | 'localstorage' | 'memory';

export interface StorageEnvironment {
  readonly idbFactory: IDBFactory | null;
  readonly local: Storage | null;
}

export interface Database {
  read(store: StoreName, key: string): Promise<unknown>;
  write(store: StoreName, key: string, value: string): Promise<void>;
  remove(store: StoreName, key: string): Promise<void>;
}

/**
 * A blocked version upgrade can leave the open request waiting with no event at all, and the
 * page then sits on its loading mark. Three seconds is enough for a small local database; after
 * that the caller falls back to localStorage or memory (ADR 0006).
 */
export const OPEN_TIMEOUT_MS = 3000;

function open(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = factory.open(DB_NAME, DB_VERSION);
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const fail = (error: Error): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    };

    timer = setTimeout(() => fail(new Error('The database did not open in time.')), OPEN_TIMEOUT_MS);

    request.onupgradeneeded = () => {
      const database = request.result;
      for (const store of STORES) {
        if (!database.objectStoreNames.contains(store)) database.createObjectStore(store);
      }
    };
    request.onsuccess = () => {
      if (settled) {
        // The page already fell back. Close this handle so it cannot block another tab.
        request.result.close();
        return;
      }
      settled = true;
      clearTimeout(timer);
      resolve(request.result);
    };
    request.onerror = () => fail(request.error ?? new Error('The database did not open.'));
    request.onblocked = () => fail(new Error('Another tab holds an older database version.'));
  });
}

export function createDatabase(factory: IDBFactory): Database {
  let opening: Promise<IDBDatabase> | null = null;
  /** A failed open is not cached, so one blocked attempt does not end the session. */
  const database = (): Promise<IDBDatabase> => {
    if (opening === null) {
      const attempt = open(factory);
      attempt.catch(() => {
        if (opening === attempt) opening = null;
      });
      opening = attempt;
    }
    return opening;
  };

  async function run<T>(
    store: StoreName,
    mode: IDBTransactionMode,
    use: (objectStore: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> {
    const db = await database();
    return new Promise<T>((resolve, reject) => {
      let transaction: IDBTransaction;
      try {
        transaction = db.transaction(store, mode);
      } catch (error) {
        reject(error);
        return;
      }
      const request = use(transaction.objectStore(store));
      let result: T;
      let settled = false;
      request.onsuccess = () => {
        result = request.result;
      };
      request.onerror = () => {
        settled = true;
        reject(request.error ?? new Error('The request failed.'));
      };
      // Resolve on commit, not on the request, so an abort at commit time is not lost.
      transaction.oncomplete = () => {
        if (settled) return;
        settled = true;
        resolve(result);
      };
      transaction.onabort = () => {
        if (settled) return;
        settled = true;
        reject(transaction.error ?? new Error('The transaction aborted.'));
      };
    });
  }

  return {
    read: (store, key) => run(store, 'readonly', (objectStore) => objectStore.get(key)),
    write: async (store, key, value) => {
      await run(store, 'readwrite', (objectStore) => objectStore.put(value, key));
    },
    remove: async (store, key) => {
      await run(store, 'readwrite', (objectStore) => objectStore.delete(key));
    },
  };
}

/** Probes with a real write, because some browsers expose the object and then throw. */
export function usableLocalStorage(local: Storage | null): Storage | null {
  if (local === null) return null;
  try {
    local.setItem('ct.probe', '1');
    local.removeItem('ct.probe');
    return local;
  } catch {
    return null;
  }
}

export function detectEnvironment(): StorageEnvironment {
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
