/**
 * Test support. The small part of IndexedDB the app uses, over nested maps.
 * Imported only by the storage tests; it is not part of the app bundle.
 */

interface FakeRequest {
  result: unknown;
  error: Error | null;
  onsuccess: (() => void) | null;
  onerror: (() => void) | null;
  onupgradeneeded: (() => void) | null;
  onblocked: (() => void) | null;
}

function newRequest(): FakeRequest {
  return {
    result: undefined,
    error: null,
    onsuccess: null,
    onerror: null,
    onupgradeneeded: null,
    onblocked: null,
  };
}

function done(value: unknown): FakeRequest {
  const request = newRequest();
  request.result = value;
  queueMicrotask(() => request.onsuccess?.());
  return request;
}

export interface FakeIndexedDb {
  readonly factory: IDBFactory;
  /** Store name to entries. */
  readonly data: Map<string, Map<string, unknown>>;
  /** Entries of one store, created on first use so a test can seed before the first open. */
  entries(store: string): Map<string, unknown>;
}

export function fakeIndexedDb(options: { failOpen?: boolean } = {}): FakeIndexedDb {
  const data = new Map<string, Map<string, unknown>>();
  let upgraded = false;

  const database = {
    objectStoreNames: {
      contains: (name: string) => data.has(name),
    },
    createObjectStore: (name: string) => {
      data.set(name, new Map());
      return {};
    },
    transaction: (name: string) => {
      const entries = data.get(name);
      if (entries === undefined) throw new Error(`No object store named ${name}.`);
      const objectStore = {
        get: (key: string) => done(entries.get(key)),
        put: (value: unknown, key: string) => {
          entries.set(key, value);
          return done(key);
        },
        delete: (key: string) => {
          entries.delete(key);
          return done(undefined);
        },
      };
      return { error: null, onabort: null, objectStore: () => objectStore };
    },
  };

  const factory = {
    open() {
      const request = newRequest();
      request.result = database;
      queueMicrotask(() => {
        if (options.failOpen === true) {
          request.error = new Error('The database did not open.');
          request.onerror?.();
          return;
        }
        if (!upgraded) {
          upgraded = true;
          request.onupgradeneeded?.();
        }
        request.onsuccess?.();
      });
      return request;
    },
  };

  const entries = (store: string): Map<string, unknown> => {
    const existing = data.get(store);
    if (existing !== undefined) return existing;
    const created = new Map<string, unknown>();
    data.set(store, created);
    return created;
  };

  return { factory: factory as unknown as IDBFactory, data, entries };
}
