import { describe, expect, it } from 'vitest';
import { draftFor, emptyCodeDrafts, upsertCodeDraft } from '@ct/course-core';
import { createCodeStore } from './codeStore.ts';
import { CODE_KEY, CODE_STORE } from './idb.ts';
import { fakeIndexedDb } from './fakeIndexedDb.ts';

const NOW = '2026-12-10T10:00:00.000Z';

const drafts = () =>
  upsertCodeDraft(emptyCodeDrafts(), draftFor('M01.L2.E1', 'mkdir -p notes', 'bash', 'command', NOW));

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

describe('code storage', () => {
  it('saves and loads drafts through IndexedDB', async () => {
    const idb = fakeIndexedDb();
    const environment = { idbFactory: idb.factory, local: null };
    const store = createCodeStore(environment);

    expect(await store.save(drafts())).toBe(true);
    const loaded = await createCodeStore(environment).load();

    expect(loaded.kind).toBe('indexeddb');
    expect(loaded.drafts).toEqual(drafts());
    expect(idb.entries(CODE_STORE).has(CODE_KEY)).toBe(true);
  });

  it('falls back to localStorage when IndexedDB is missing', async () => {
    const local = fakeLocal();
    const store = createCodeStore({ idbFactory: null, local: local.storage });

    expect(await store.save(drafts())).toBe(true);
    expect(local.data.has(CODE_KEY)).toBe(true);
    expect((await store.load()).drafts).toEqual(drafts());
  });

  it('rejects a corrupted record and keeps the text', async () => {
    const idb = fakeIndexedDb();
    idb.entries(CODE_STORE).set(CODE_KEY, '{"schemaVersion":1}');

    const loaded = await createCodeStore({ idbFactory: idb.factory, local: null }).load();

    expect(loaded.drafts).toEqual(emptyCodeDrafts());
    expect(loaded.warning).toContain('Stored code rejected');
    expect(idb.entries(CODE_STORE).get(CODE_KEY)).toBe('{"schemaVersion":1}');
  });
});
