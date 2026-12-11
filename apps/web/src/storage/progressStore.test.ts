import { describe, expect, it, vi } from 'vitest';
import {
  COURSE_MODULES,
  COURSE_REVISION,
  PROGRESS_SCHEMA_VERSION,
  addAttempt,
  createEmptyRecord,
  gradeAttempt,
  withLanguage,
  type ProgressRecord,
} from '@ct/course-core';
import {
  STORAGE_KEY,
  createProgressStore,
  type StorageEnvironment,
} from './progressStore.ts';
import { OPEN_TIMEOUT_MS, PROGRESS_STORE } from './idb.ts';
import { fakeIndexedDb } from './fakeIndexedDb.ts';

const NOW = '2026-12-10T09:00:00.000Z';

const record = (language: 'en' | 'es' = 'en'): ProgressRecord =>
  createEmptyRecord(COURSE_REVISION, NOW, language);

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
    const idb = fakeIndexedDb();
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
    const idb = fakeIndexedDb();
    const local = fakeLocal({ [STORAGE_KEY]: JSON.stringify(record('es')) });
    const environment: StorageEnvironment = { idbFactory: idb.factory, local: local.storage };

    const first = await createProgressStore(environment).load();
    expect(first.kind).toBe('indexeddb');
    expect(first.record?.language).toBe('es');
    expect(typeof idb.entries(PROGRESS_STORE).get(STORAGE_KEY)).toBe('string');

    local.data.delete(STORAGE_KEY);
    const second = await createProgressStore(environment).load();
    expect(second.kind).toBe('indexeddb');
    expect(second.record?.language).toBe('es');
  });

  it('migrates a version 1 record and keeps attempts empty', async () => {
    const idb = fakeIndexedDb();
    const legacy = {
      schemaVersion: 1,
      courseRevision: COURSE_REVISION,
      language: 'en',
      theme: 'dark',
      modules: { M01: { lessonsCompleted: ['M01.L1'], passedAt: null } },
      createdAt: NOW,
      updatedAt: NOW,
    };
    idb.entries(PROGRESS_STORE).set(STORAGE_KEY, JSON.stringify(legacy));

    const loaded = await createProgressStore({ idbFactory: idb.factory, local: null }).load();

    expect(loaded.record?.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
    expect(loaded.record?.runs).toEqual([]);
    expect(loaded.record?.modules['M01']).toEqual({
      lessonsCompleted: ['M01.L1'],
      passedAt: null,
      attempts: [],
    });
  });

  it('keeps stored attempts across a save and a load', async () => {
    const graded = gradeAttempt({
      assessmentId: 'M01',
      at: NOW,
      variant: 1,
      hintsUsed: 1,
      scores: [0, 1, 2, 3, 4].map((index) => ({
        part: `p${index}`,
        points: 18,
        evidence: 'Worked through the case.',
      })),
      criticalErrors: [],
    });
    if (!graded.ok) throw new Error(graded.error);
    const saved = addAttempt(record(), 'M01', graded.attempt, NOW);
    const environment: StorageEnvironment = { idbFactory: fakeIndexedDb().factory, local: null };

    await createProgressStore(environment).save(saved);
    const loaded = await createProgressStore(environment).load();

    expect(loaded.record?.modules['M01']?.attempts).toHaveLength(1);
    expect(loaded.record?.modules['M01']?.attempts[0]?.score).toBe(90);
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
      idbFactory: fakeIndexedDb({ failOpen: true }).factory,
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
    const idb = fakeIndexedDb();
    idb.entries(PROGRESS_STORE).set(STORAGE_KEY, 'not json');

    const loaded = await createProgressStore({ idbFactory: idb.factory, local: null }).load();
    expect(loaded.record).toBeNull();
    expect(loaded.warning).toContain('Stored progress was discarded.');
    expect(idb.entries(PROGRESS_STORE).get(STORAGE_KEY)).toBe('not json');
  });

  it('falls back when the database open never answers', async () => {
    vi.useFakeTimers();
    try {
      const local = fakeLocal();
      const loaded = createProgressStore({
        idbFactory: fakeIndexedDb({ hangOpen: true }).factory,
        local: local.storage,
      }).load();

      await vi.advanceTimersByTimeAsync(OPEN_TIMEOUT_MS);
      const outcome = await loaded;

      expect(outcome.kind).toBe('localstorage');
      expect(outcome.durable).toBe(true);
      expect(outcome.record).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('uses the last saved copy when the IndexedDB text fails its check', async () => {
    const idb = fakeIndexedDb();
    idb.entries(PROGRESS_STORE).set(STORAGE_KEY, '{"schemaVersion":2}');
    const local = fakeLocal({ [STORAGE_KEY]: JSON.stringify(record('es')) });

    const loaded = await createProgressStore({
      idbFactory: idb.factory,
      local: local.storage,
    }).load();

    expect(loaded.record?.language).toBe('es');
    expect(loaded.warning).toContain('The last saved copy was used.');
    expect(idb.entries(PROGRESS_STORE).get(STORAGE_KEY)).toBe('{"schemaVersion":2}');
  });

  it('mirrors the record for the readers that run before React', async () => {
    const local = fakeLocal();
    await createProgressStore({ idbFactory: fakeIndexedDb().factory, local: local.storage }).save(
      record('es'),
    );

    const mirror = local.data.get(STORAGE_KEY);
    expect(typeof mirror).toBe('string');
    expect((JSON.parse(String(mirror)) as { language: string }).language).toBe('es');
  });

  it('keeps the IndexedDB record when the mirror write is over quota', async () => {
    const idb = fakeIndexedDb();
    const data = new Map<string, string>();
    const small: Storage = {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => {
        // The real store throws a QuotaExceededError; the mirror must not take the save down.
        if (value.length > 50) throw new Error('QuotaExceededError');
        data.set(key, value);
      },
      removeItem: (key) => {
        data.delete(key);
      },
      clear: () => data.clear(),
      key: () => null,
      get length() {
        return data.size;
      },
    };
    const graded = gradeAttempt({
      assessmentId: 'M01',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: [0, 1, 2, 3, 4].map((index) => ({
        part: `p${index}`,
        points: 20,
        evidence: 'Worked through the case.'.repeat(80),
      })),
      criticalErrors: [],
    });
    if (!graded.ok) throw new Error(graded.error);
    const big = addAttempt(record(), 'M01', graded.attempt, NOW);

    const store = createProgressStore({ idbFactory: idb.factory, local: small });
    const written = await store.save(big);
    expect(written).toEqual({ ok: true, kind: 'indexeddb' });
    expect(data.has(STORAGE_KEY)).toBe(false);

    const loaded = await store.load();
    expect(loaded.durable).toBe(true);
    expect(loaded.record?.modules['M01']?.attempts).toHaveLength(1);
  });

  it('refuses to save a record over the import limit and keeps the stored copy', async () => {
    const idb = fakeIndexedDb();
    const store = createProgressStore({ idbFactory: idb.factory, local: null });
    await store.save(record('es'));

    // 43 modules with three full attempts each exceed 1 MB of evidence text.
    let huge = record();
    for (const moduleId of COURSE_MODULES.map((module) => module.id)) {
      for (const variant of [1, 2, 3] as const) {
        const graded = gradeAttempt({
          assessmentId: moduleId,
          at: NOW,
          variant,
          hintsUsed: 0,
          scores: [0, 1, 2, 3, 4].map((index) => ({
            part: `p${index}`,
            points: 20,
            evidence: 'x'.repeat(2000),
          })),
          criticalErrors: [],
        });
        if (!graded.ok) throw new Error(graded.error);
        huge = addAttempt(huge, moduleId, graded.attempt, NOW);
      }
    }

    const refused = await store.save(huge);
    expect(refused.ok).toBe(false);
    expect(refused.error).toContain('too large to save');
    expect(refused.error).toContain('1,000,000');

    const loaded = await store.load();
    expect(loaded.record?.language).toBe('es');
    expect(loaded.record?.modules).toEqual({});
  });

  it('clears both stores on reset', async () => {
    const idb = fakeIndexedDb();
    const local = fakeLocal();
    const store = createProgressStore({ idbFactory: idb.factory, local: local.storage });

    await store.save(record());
    await store.clear();

    expect(idb.entries(PROGRESS_STORE).has(STORAGE_KEY)).toBe(false);
    expect(local.data.has(STORAGE_KEY)).toBe(false);
  });

  it('writes in order so the newest record wins', async () => {
    const idb = fakeIndexedDb();
    const store = createProgressStore({ idbFactory: idb.factory, local: null });
    const older = withLanguage(record('en'), 'es');
    const newer = record('en');

    await Promise.all([store.save(older), store.save(newer)]);

    expect((await store.load()).record).toEqual(newer);
  });
});
