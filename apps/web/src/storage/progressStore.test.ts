import { describe, expect, it, vi } from 'vitest';
import {
  COURSE_MODULES,
  COURSE_REVISION,
  PROGRESS_SCHEMA_VERSION,
  addAttempt,
  addCapstoneAttempt,
  createEmptyRecord,
  gradeAttempt,
  gradeReviewedAssessment,
  markCapstonePassed,
  withLanguage,
  type Attempt,
  type CapstoneAssessmentDefinition,
  type ProgressImportContext,
  type ProgressRecord,
} from '@ct/course-core';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import {
  STORAGE_KEY,
  createProgressStore,
  readProgressMirror,
  type StorageEnvironment,
} from './progressStore.ts';
import { OPEN_TIMEOUT_MS, PROGRESS_STORE } from './idb.ts';
import { fakeIndexedDb } from './fakeIndexedDb.ts';

const NOW = '2026-12-10T09:00:00.000Z';

const record = (language: 'en' | 'es' = 'en'): ProgressRecord =>
  createEmptyRecord(COURSE_REVISION, NOW, language);

function withAttempt(current: ProgressRecord, moduleId: string, attempt: Attempt): ProgressRecord {
  const added = addAttempt(current, moduleId, attempt, NOW, PROGRESS_VALIDATION_CONTEXT);
  if (!added.ok) throw new Error(added.error);
  return added.record;
}

/** A hand-edited record with a pass stamp but no stored assessment evidence. */
const forgedPass = (): ProgressRecord => ({
  ...record(),
  modules: {
    M13: {
      lessonsCompleted: ['M13.L1', 'M13.L2'],
      passedAt: NOW,
      attempts: [],
    },
  },
});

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
    const saved = withAttempt(record(), 'M01', graded.attempt);
    const environment: StorageEnvironment = { idbFactory: fakeIndexedDb().factory, local: null };

    await createProgressStore(environment).save(saved);
    const loaded = await createProgressStore(environment).load();

    expect(loaded.record?.modules['M01']?.attempts).toHaveLength(1);
    expect(loaded.record?.modules['M01']?.attempts[0]?.score).toBe(90);
  });

  it('round-trips a reviewed capstone attempt and pass through IndexedDB and localStorage', async () => {
    const capstoneAssessment: CapstoneAssessmentDefinition = {
      version: 1,
      capstoneId: 'C01',
      status: 'reviewed',
      parts: [1, 2, 3, 4, 5].map((index) => ({
        id: `cap-part-${index}`,
        title: { en: `Capstone part ${index}`, es: `Parte ${index}` },
        prompt: { en: 'Explain the design.', es: 'Explica el diseño.' },
        rubric: [1, 2, 3, 4].map((criterion) => ({
          id: `criterion-${criterion}`,
          points: 5,
          text: { en: 'Criterion', es: 'Criterio' },
        })),
        checks: [
          {
            id: `cap-check-${index}`,
            prompt: { en: 'State the result.', es: 'Indica el resultado.' },
            answers: ['yes'],
          },
        ],
      })),
    };
    const context: ProgressImportContext = {
      ...PROGRESS_VALIDATION_CONTEXT,
      capstones: PROGRESS_VALIDATION_CONTEXT.capstones.map((item) =>
        item.id === 'C01' ? { ...item, prerequisites: [] } : item,
      ),
      capstoneAssessments: [capstoneAssessment],
    };
    const grade = gradeReviewedAssessment(
      capstoneAssessment.parts,
      Object.fromEntries(
        capstoneAssessment.parts.map((part) => [part.checks[0]!.id, part.checks[0]!.answers[0] ?? '']),
      ),
    );
    const graded = gradeAttempt({
      assessmentId: 'C01',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: capstoneAssessment.parts.map((part, index) => ({
        part: part.id,
        points: grade.scores[index]?.points ?? 0,
        evidence: 'Capstone work shown.',
      })),
      criticalErrors: grade.criticalErrors,
    });
    if (!graded.ok) throw new Error(graded.error);
    const pending = addCapstoneAttempt(record(), 'C01', graded.attempt, NOW, context);
    if (!pending.ok) throw new Error(pending.error);
    const passed = markCapstonePassed(
      pending.record,
      'C01',
      'Stored capstone evidence.',
      NOW,
      context,
    );
    if (!passed.ok) throw new Error(passed.error);

    const idb = fakeIndexedDb();
    const environment: StorageEnvironment = { idbFactory: idb.factory, local: null };
    const refused = await createProgressStore(environment, { context }).save(pending.record);
    expect(refused.ok).toBe(false);
    expect(refused.error ?? '').toContain(
      'Capstone C01 has a passing capstone attempt but no pass record.',
    );
    expect((await createProgressStore(environment, { context }).load()).record).toBeNull();
    const written = await createProgressStore(environment, { context }).save(passed.record);
    expect(written).toEqual({ ok: true, kind: 'indexeddb' });
    const loaded = await createProgressStore(environment, { context }).load();
    expect(loaded.warning).toBeNull();
    expect(loaded.record).toEqual(passed.record);
    expect(loaded.record?.capstones['C01']?.attempts).toHaveLength(1);
    expect(loaded.record?.capstones['C01']?.attempts[0]?.passed).toBe(true);
    expect(loaded.record?.capstones['C01']?.evidence).toBe('Stored capstone evidence.');
    expect((await createProgressStore(environment).save(passed.record)).ok).toBe(false);

    const local = fakeLocal();
    const localEnvironment: StorageEnvironment = { idbFactory: null, local: local.storage };
    await createProgressStore(localEnvironment, { context }).save(passed.record);
    const loadedLocal = await createProgressStore(localEnvironment, { context }).load();
    expect(loadedLocal.record).toEqual(passed.record);
    expect(local.data.get(STORAGE_KEY)).toContain('Stored capstone evidence.');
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
    expect(loaded.rejectedText).toBe('not json');
    expect(idb.entries(PROGRESS_STORE).get(STORAGE_KEY)).toBe('not json');
  });

  it('rejects a hand-edited stored pass without its assessment evidence', async () => {
    const idb = fakeIndexedDb();
    const text = JSON.stringify(forgedPass());
    idb.entries(PROGRESS_STORE).set(STORAGE_KEY, text);

    const loaded = await createProgressStore({ idbFactory: idb.factory, local: null }).load();
    expect(loaded.record).toBeNull();
    expect(loaded.warning).toContain('Stored progress was discarded.');
    expect(loaded.warning).toContain('without a passing attempt');
    expect(loaded.rejectedText).toBe(text);
    expect(idb.entries(PROGRESS_STORE).get(STORAGE_KEY)).toBe(text);
  });

  it('rejects a hand-edited pass in the localStorage fallback', async () => {
    const local = fakeLocal({ [STORAGE_KEY]: JSON.stringify(forgedPass()) });

    const loaded = await createProgressStore({ idbFactory: null, local: local.storage }).load();
    expect(loaded.record).toBeNull();
    expect(loaded.warning).toContain('without a passing attempt');
  });

  it('falls back to a valid mirror when the IndexedDB record has a forged pass', async () => {
    const forged = JSON.stringify(forgedPass());
    const idb = fakeIndexedDb();
    idb.entries(PROGRESS_STORE).set(STORAGE_KEY, forged);
    const local = fakeLocal({ [STORAGE_KEY]: JSON.stringify(record('es')) });
    const store = createProgressStore({
      idbFactory: idb.factory,
      local: local.storage,
    });

    const loaded = await store.load();

    expect(loaded.record?.language).toBe('es');
    expect(loaded.warning).toContain('The last saved copy was used.');
    expect(loaded.warning).toContain('without a passing attempt');
    // The rejected primary copy is kept in memory for this load only; the next valid save
    // replaces it in IndexedDB, as documented for the mirror fallback in OI-027.
    expect(loaded.rejectedText).toBe(forged);
    expect((await store.save(loaded.record!)).ok).toBe(true);
    const reloaded = await store.load();
    expect(reloaded.record?.language).toBe('es');
    expect(reloaded.rejectedText).toBeNull();
  });

  it('refuses to save a hand-edited pass and keeps the stored copy', async () => {
    const idb = fakeIndexedDb();
    const store = createProgressStore({ idbFactory: idb.factory, local: null });
    await store.save(record('es'));

    const refused = await store.save(forgedPass());
    expect(refused.ok).toBe(false);
    expect(refused.error).toContain('Progress was not saved:');
    expect(refused.error).toContain('without a passing attempt');

    const loaded = await store.load();
    expect(loaded.record?.language).toBe('es');
    expect(loaded.record?.modules).toEqual({});
  });

  it('refuses to save a record that fails the shape check', async () => {
    const idb = fakeIndexedDb();
    const store = createProgressStore({ idbFactory: idb.factory, local: null });
    await store.save(record('es'));
    const badShape = { ...record(), language: 'fr', extra: true } as unknown as ProgressRecord;

    const refused = await store.save(badShape);
    expect(refused.ok).toBe(false);
    expect(refused.error).toContain('Progress was not saved:');
    expect((await store.load()).record?.language).toBe('es');
  });

  it('keeps a forged pass out of the preview mirror and accepts a valid mirror', () => {
    const valid = fakeLocal({ [STORAGE_KEY]: JSON.stringify(record('es')) });
    vi.stubGlobal('localStorage', valid.storage);
    try {
      expect(readProgressMirror()?.language).toBe('es');
    } finally {
      vi.unstubAllGlobals();
    }

    const forged = fakeLocal({ [STORAGE_KEY]: JSON.stringify(forgedPass()) });
    vi.stubGlobal('localStorage', forged.storage);
    try {
      expect(readProgressMirror()).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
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
    const big = withAttempt(record(), 'M01', graded.attempt);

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

    // 43 modules with three full-evidence attempts each exceed 1 MB of evidence text.
    const modules = Object.fromEntries(
      COURSE_MODULES.map((module) => {
        const attempts = ([1, 2, 3] as const).map((variant) => {
          const graded = gradeAttempt({
            assessmentId: module.id,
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
          return graded.attempt;
        });
        return [module.id, { lessonsCompleted: [], passedAt: null, attempts }] as const;
      }),
    );
    const huge: ProgressRecord = { ...record(), modules };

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
