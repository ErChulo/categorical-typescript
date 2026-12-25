import { describe, expect, it } from 'vitest';
import {
  EMPTY_MODEL,
  WORKBENCH_SCHEMA_VERSION,
  createWorkbenchProject,
  setRequirement,
  setTitle,
  type WorkbenchProject,
} from '@ct/course-core';
import { createWorkbenchStore } from './workbenchStore.ts';
import { WORKBENCH_KEY, WORKBENCH_STORE } from './idb.ts';
import { fakeIndexedDb } from './fakeIndexedDb.ts';

const NOW = '2026-12-10T10:00:00.000Z';

function project(): WorkbenchProject {
  const base = createWorkbenchProject('WB-1', NOW);
  const titled = setTitle(base, 'Vesting rule', NOW);
  return setRequirement(titled, 'en', 'A participant vests after five years.', NOW);
}

function fakeLocal(initial: Record<string, string> = {}) {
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

describe('workbench storage', () => {
  it('saves and loads the project through IndexedDB', async () => {
    const idb = fakeIndexedDb();
    const environment = { idbFactory: idb.factory, local: null };
    const store = createWorkbenchStore(environment);

    expect(await store.save(project())).toBe(true);
    const loaded = await createWorkbenchStore(environment).load();

    expect(loaded.kind).toBe('indexeddb');
    expect(loaded.durable).toBe(true);
    expect(loaded.project).toEqual(project());
    expect(idb.entries(WORKBENCH_STORE).has(WORKBENCH_KEY)).toBe(true);
  });

  it('reports an empty store without a warning', async () => {
    const loaded = await createWorkbenchStore({
      idbFactory: fakeIndexedDb().factory,
      local: null,
    }).load();

    expect(loaded).toMatchObject({ project: null, warning: null, durable: true });
  });

  it('rejects a corrupted stored project and keeps the text', async () => {
    const idb = fakeIndexedDb();
    idb.entries(WORKBENCH_STORE).set(WORKBENCH_KEY, '{"schemaVersion":1}');

    const loaded = await createWorkbenchStore({ idbFactory: idb.factory, local: null }).load();

    expect(loaded.project).toBeNull();
    expect(loaded.warning).toContain('The stored workbench project was discarded.');
    expect(idb.entries(WORKBENCH_STORE).get(WORKBENCH_KEY)).toBe('{"schemaVersion":1}');
  });

  it('migrates a stored version 1 project with no predicate and an empty model', async () => {
    const idb = fakeIndexedDb();
    const legacy = {
      schemaVersion: 1,
      id: 'WB-1',
      title: 'Vesting rule',
      requirement: { en: 'A participant vests after five years.', es: '' },
      annotations: [{ id: 'AN-01', term: 'vests', role: 'predicate', note: '' }],
      updatedAt: NOW,
    };
    idb.entries(WORKBENCH_STORE).set(WORKBENCH_KEY, JSON.stringify(legacy));

    const loaded = await createWorkbenchStore({ idbFactory: idb.factory, local: null }).load();

    expect(loaded.warning).toBeNull();
    expect(loaded.project).toEqual({
      ...legacy,
      schemaVersion: WORKBENCH_SCHEMA_VERSION,
      predicates: [],
      ...EMPTY_MODEL,
    });
  });

  it('falls back to localStorage when IndexedDB is missing', async () => {
    const local = fakeLocal();
    const environment = { idbFactory: null, local: local.storage };

    expect(await createWorkbenchStore(environment).save(project())).toBe(true);
    const loaded = await createWorkbenchStore(environment).load();

    expect(loaded.kind).toBe('localstorage');
    expect(loaded.project).toEqual(project());
  });

  it('reports memory as non-durable when both stores refuse', async () => {
    const refuse = () => {
      throw new Error('Storage is disabled.');
    };
    const local = { getItem: refuse, setItem: refuse, removeItem: refuse } as unknown as Storage;
    const store = createWorkbenchStore({ idbFactory: null, local });

    expect(await store.save(project())).toBe(false);
    const loaded = await store.load();

    expect(loaded.kind).toBe('memory');
    expect(loaded.durable).toBe(false);
    expect(loaded.project).toEqual(project());
  });

  it('clears the project', async () => {
    const idb = fakeIndexedDb();
    const store = createWorkbenchStore({ idbFactory: idb.factory, local: null });

    await store.save(project());
    expect(await store.clear()).toBe(true);
    expect((await store.load()).project).toBeNull();
  });
});
