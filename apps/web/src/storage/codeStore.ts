/**
 * Browser storage for the learner's exercise code. IndexedDB first, localStorage second,
 * memory last, the same order as progress and the workbench (ADR 0006).
 *
 * The stored text is parsed with the core schema, so a corrupted record is reported and never
 * loaded into an editor.
 */

import { emptyCodeDrafts, parseCodeDraftsText, type CodeDraftSet } from '@ct/course-core';
import {
  CODE_KEY,
  CODE_STORE,
  createDatabase,
  detectEnvironment,
  usableLocalStorage,
  type StorageEnvironment,
  type StorageKind,
} from './idb.ts';

export interface CodeLoad {
  readonly drafts: CodeDraftSet;
  readonly warning: string | null;
  readonly kind: StorageKind;
}

export interface CodeStore {
  load(): Promise<CodeLoad>;
  save(drafts: CodeDraftSet): Promise<boolean>;
  clear(): Promise<boolean>;
}

export function createCodeStore(environment: StorageEnvironment): CodeStore {
  const local = usableLocalStorage(environment.local);
  const database =
    environment.idbFactory === null ? null : createDatabase(environment.idbFactory);
  let kind: StorageKind = database !== null ? 'indexeddb' : local !== null ? 'localstorage' : 'memory';
  let memory: string | null = null;

  function downgrade(): void {
    if (kind === 'indexeddb') kind = local !== null ? 'localstorage' : 'memory';
  }

  async function readText(): Promise<string | null> {
    if (kind === 'indexeddb' && database !== null) {
      try {
        const value = await database.read(CODE_STORE, CODE_KEY);
        return typeof value === 'string' ? value : null;
      } catch {
        downgrade();
      }
    }
    if (kind === 'localstorage' && local !== null) {
      try {
        return local.getItem(CODE_KEY);
      } catch {
        downgrade();
      }
    }
    return memory;
  }

  async function load(): Promise<CodeLoad> {
    const raw = await readText();
    if (raw === null) return { drafts: emptyCodeDrafts(), warning: null, kind };

    const parsed = parseCodeDraftsText(raw);
    if (!parsed.ok) {
      return { drafts: emptyCodeDrafts(), warning: parsed.error, kind };
    }
    return { drafts: parsed.set, warning: null, kind };
  }

  async function write(text: string): Promise<boolean> {
    if (kind === 'indexeddb' && database !== null) {
      try {
        await database.write(CODE_STORE, CODE_KEY, text);
        return true;
      } catch {
        downgrade();
      }
    }
    if (kind === 'localstorage' && local !== null) {
      try {
        local.setItem(CODE_KEY, text);
        return true;
      } catch {
        downgrade();
      }
    }
    memory = text;
    return false;
  }

  async function save(drafts: CodeDraftSet): Promise<boolean> {
    return write(JSON.stringify(drafts));
  }

  async function clear(): Promise<boolean> {
    let ok = true;
    if (database !== null) {
      try {
        await database.remove(CODE_STORE, CODE_KEY);
      } catch {
        ok = false;
      }
    }
    if (local !== null) {
      try {
        local.removeItem(CODE_KEY);
      } catch {
        ok = false;
      }
    }
    memory = null;
    return ok;
  }

  return { load, save, clear };
}

const store = createCodeStore(detectEnvironment());

export function loadCodeDrafts(): Promise<CodeLoad> {
  return store.load();
}

export function saveCodeDrafts(drafts: CodeDraftSet): Promise<boolean> {
  return store.save(drafts);
}

export function clearCodeDrafts(): Promise<boolean> {
  return store.clear();
}
