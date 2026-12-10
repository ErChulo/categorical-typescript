/**
 * Browser storage for the workbench project. IndexedDB first, localStorage second, memory last.
 * The text is validated with the same schema as an imported file, so a corrupted record is
 * reported and never rendered.
 */

import { parseWorkbenchText, type WorkbenchProject } from '@ct/course-core';
import {
  WORKBENCH_KEY,
  WORKBENCH_STORE,
  createDatabase,
  detectEnvironment,
  usableLocalStorage,
  type StorageEnvironment,
  type StorageKind,
} from './idb.ts';

export interface WorkbenchLoad {
  readonly project: WorkbenchProject | null;
  readonly durable: boolean;
  readonly warning: string | null;
  readonly kind: StorageKind;
}

export interface WorkbenchStore {
  load(): Promise<WorkbenchLoad>;
  save(project: WorkbenchProject): Promise<boolean>;
  clear(): Promise<boolean>;
}

export function createWorkbenchStore(environment: StorageEnvironment): WorkbenchStore {
  const local = usableLocalStorage(environment.local);
  const database =
    environment.idbFactory === null ? null : createDatabase(environment.idbFactory);
  let kind: StorageKind =
    database !== null ? 'indexeddb' : local !== null ? 'localstorage' : 'memory';
  let memory: string | null = null;

  function downgrade(): void {
    if (kind === 'indexeddb') kind = local !== null ? 'localstorage' : 'memory';
  }

  async function readText(): Promise<string | null> {
    if (kind === 'indexeddb' && database !== null) {
      try {
        const value = await database.read(WORKBENCH_STORE, WORKBENCH_KEY);
        return typeof value === 'string' ? value : null;
      } catch {
        downgrade();
      }
    }
    if (kind === 'localstorage' && local !== null) {
      try {
        return local.getItem(WORKBENCH_KEY);
      } catch {
        downgrade();
      }
    }
    return memory;
  }

  async function load(): Promise<WorkbenchLoad> {
    const raw = await readText();
    if (raw === null) {
      return { project: null, durable: kind !== 'memory', warning: null, kind };
    }
    const parsed = parseWorkbenchText(raw);
    if (!parsed.ok) {
      return {
        project: null,
        durable: kind !== 'memory',
        warning: `The stored workbench project was discarded. ${parsed.error}`,
        kind,
      };
    }
    return { project: parsed.project, durable: kind !== 'memory', warning: null, kind };
  }

  async function write(text: string): Promise<boolean> {
    if (kind === 'indexeddb' && database !== null) {
      try {
        await database.write(WORKBENCH_STORE, WORKBENCH_KEY, text);
        return true;
      } catch {
        downgrade();
      }
    }
    if (kind === 'localstorage' && local !== null) {
      try {
        local.setItem(WORKBENCH_KEY, text);
        return true;
      } catch {
        downgrade();
      }
    }
    memory = text;
    return false;
  }

  async function save(project: WorkbenchProject): Promise<boolean> {
    return write(JSON.stringify(project));
  }

  async function clear(): Promise<boolean> {
    let ok = true;
    if (database !== null) {
      try {
        await database.remove(WORKBENCH_STORE, WORKBENCH_KEY);
      } catch {
        ok = false;
      }
    }
    if (local !== null) {
      try {
        local.removeItem(WORKBENCH_KEY);
      } catch {
        ok = false;
      }
    }
    memory = null;
    return ok;
  }

  return { load, save, clear };
}

const store = createWorkbenchStore(detectEnvironment());

export function loadWorkbench(): Promise<WorkbenchLoad> {
  return store.load();
}

export function saveWorkbench(project: WorkbenchProject): Promise<boolean> {
  return store.save(project);
}

export function clearWorkbench(): Promise<boolean> {
  return store.clear();
}
