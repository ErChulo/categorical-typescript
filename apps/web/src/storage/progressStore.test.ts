import { describe, expect, it } from 'vitest';
import {
  COURSE_REVISION,
  createEmptyRecord,
  withLanguage,
  type ProgressRecord,
} from '@ct/course-core';
import {
  STORAGE_KEY,
  createProgressStore,
  type StorageEnvironment,
} from './progressStore.ts';

const NOW = '2026-12-10T09:00:00.000Z';

const record = (language: 'en' | 'es' = 'en'): ProgressRecord =>
  createEmptyRecord(COURSE_REVISION, NOW, language);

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

/** The small part of IndexedDB this adapter uses, over a Map. */
function fakeIdb(options: { failOpen?: boolean } = {}): {
  factory: IDBFactory;
  data: Map<string, unknown>;
} {
  const data = new Map<string, unknown>();

  const objectStore = {
    get(key: string) {
      const request = newRequest();
      request.result = data.get(key);
      queueMicrotask(() => request.onsuccess?.());
      return request;
    },
    put(value: unknown, key: string) {
      const request = newRequest();
      data.set(key, value);
      request.result = key;
      queueMicrotask(() => request.onsuccess?.());
      return request;
    },
    delete(key: string) {
      const request = newRequest();
      data.delete(key);
      queueMicrotask(() => request.onsuccess?.());
      return request;
    },
  };

  const database = {
    objectStoreNames: { contains: () => true },
    createObjectStore: () => objectStore,
    transaction: () => ({ error: null, onabort: null, objectStore: () => objectStore }),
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
        request.onsuccess?.();
      });
      return request;
    },
  };

  return { factory: factory as unknown as IDBFactory, data };
}

function fakeLocal(initial: Record<string, string> = {}): {
  storage: Storage;
  data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
  return { storage: storage as unknown as Storage, data };
}

function refusedStorage(): Storage {
  const refuse = () => {
    throw new Error('Storage is disabled.');
  };
  return { getItem: refuse, setItem: refuse, removeItem: refuse } as unknown as Storage;
}

describe('progress storage', () => {
  it('saves and loads through IndexedDB', async () => {
    const idb = fakeIdb();
    const environment: StorageEnvironment = { idbFactory: idb.factory, local: null };

    const written = await createProgressStore(environment).save(record());
    expect(written).toEqual({ ok: true, kind: 'indexeddb' });

    const loaded = await createProgressStore(environment).load();
    expect(loaded.kind).toBe('indexeddb');
    expect(loaded.durable).toBe(true);
    expect(loaded.warning).toBeNull();
    expect(loaded.record).toEqual(record());
  });

  it('copies a stored localStorage record into IndexedDB once', async () => {
    const idb = fakeIdb();
    const local = fakeLocal({ [STORAGE_KEY]: JSON.stringify(record('es')) });
    const environment: StorageEnvironment = { idbFactory: idb.factory, local: local.storage };

    const first = await createProgressStore(environment).load();
    expect(first.kind).toBe('indexeddb');
    expect(first.record?.language).toBe('es');
    expect(typeof idb.data.get(STORAGE_KEY)).toBe('string');

    local.data.delete(STORAGE_KEY);
    const second = await createProgressStore(environment).load();
    expect(second.kind).toBe('indexeddb');
    expect(second.record?.language).toBe('es');
  });

  it('falls back to localStorage when IndexedDB is missing', async () => {
    const local = fakeLocal();
    const environment: StorageEnvironment = { idbFactory: null, local: local.storage };

    const empty = await createProgressStore(environment).load();
    expect(empty).toMatchObject({ record: null, kind: 'localstorage', durable: true });

    await createProgressStore(environment).save(record('es'));
    const loaded = await createProgressStore(environment).load();
    expect(loaded.record?.language).toBe('es');
    expect(loaded.kind).toBe('localstorage');
  });

  it('downgrades to localStorage when IndexedDB will not open', async () => {
    const local = fakeLocal({ [STORAGE_KEY]: JSON.stringify(record('es')) });
    const loaded = await createProgressStore({
      idbFactory: fakeIdb({ failOpen: true }).factory,
      local: local.storage,
    }).load();

    expect(loaded.kind).toBe('localstorage');
    expect(loaded.durable).toBe(true);
    expect(loaded.record?.language).toBe('es');
  });

  it('uses memory and reports a non-durable store when both refuse', async () => {
    const store = createProgressStore({ idbFactory: null, local: refusedStorage() });

    const empty = await store.load();
    expect(empty).toMatchObject({ record: null, kind: 'memory', durable: false });

    const written = await store.save(record());
    expect(written).toEqual({ ok: true, kind: 'memory' });
    expect((await store.load()).record).toEqual(record());
  });

  it('rejects a corrupted stored record and leaves the text in place', async () => {
    const idb = fakeIdb();
    idb.data.set(STORAGE_KEY, 'not json');

    const loaded = await createProgressStore({ idbFactory: idb.factory, local: null }).load();
    expect(loaded.record).toBeNull();
    expect(loaded.warning).toContain('Stored progress was discarded.');
    expect(idb.data.get(STORAGE_KEY)).toBe('not json');
  });

  it('mirrors the record for the readers that run before React', async () => {
    const local = fakeLocal();
    await createProgressStore({ idbFactory: fakeIdb().factory, local: local.storage }).save(
      record('es'),
    );

    const mirror = local.data.get(STORAGE_KEY);
    expect(typeof mirror).toBe('string');
    expect((JSON.parse(String(mirror)) as { language: string }).language).toBe('es');
  });

  it('clears both stores on reset', async () => {
    const idb = fakeIdb();
    const local = fakeLocal();
    const store = createProgressStore({ idbFactory: idb.factory, local: local.storage });

    await store.save(record());
    await store.clear();

    expect(idb.data.has(STORAGE_KEY)).toBe(false);
    expect(local.data.has(STORAGE_KEY)).toBe(false);
  });

  it('writes in order so the newest record wins', async () => {
    const idb = fakeIdb();
    const store = createProgressStore({ idbFactory: idb.factory, local: null });
    const older = withLanguage(record('en'), 'es');
    const newer = record('en');

    await Promise.all([store.save(older), store.save(newer)]);

    expect((await store.load()).record).toEqual(newer);
  });
});
