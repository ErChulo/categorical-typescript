/**
 * Learner code drafts, loaded once and saved after every edit.
 *
 * The draft is small and local. A save is queued the same way progress is: one write at a time,
 * so an older text can never land after a newer one. Export reads this set, so the downloaded
 * file carries the code with the progress (OI-033).
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  draftFor,
  emptyCodeDrafts,
  findCodeDraft,
  removeCodeDraft,
  upsertCodeDraft,
  type BlockKind,
  type BlockLanguage,
  type CodeDraft,
  type CodeDraftSet,
} from '@ct/course-core';
import { loadCodeDrafts, saveCodeDrafts } from '../storage/codeStore.ts';

interface CodeApi {
  readonly drafts: CodeDraftSet;
  readonly ready: boolean;
  readonly warning: string | null;
  draft: (id: string) => CodeDraft | undefined;
  save: (id: string, text: string, language: BlockLanguage, kind: BlockKind) => void;
  reset: (id: string) => void;
  replaceAll: (set: CodeDraftSet) => void;
}

const CodeContext = createContext<CodeApi | null>(null);

const now = (): string => new Date().toISOString();

export function CodeProvider({ children }: { children: ReactNode }) {
  const [drafts, setDrafts] = useState<CodeDraftSet>(emptyCodeDrafts);
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadCodeDrafts().then((outcome) => {
      if (cancelled) return;
      setDrafts(outcome.drafts);
      setWarning(outcome.warning);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load first, then save. A save before the load would overwrite stored code with the starter.
  useEffect(() => {
    if (!ready) return;
    void saveCodeDrafts(drafts);
  }, [ready, drafts]);

  const draft = useCallback((id: string) => findCodeDraft(drafts, id), [drafts]);

  const save = useCallback((id: string, text: string, language: BlockLanguage, kind: BlockKind) => {
    setDrafts((current) => upsertCodeDraft(current, draftFor(id, text, language, kind, now())));
  }, []);

  const reset = useCallback((id: string) => {
    setDrafts((current) => removeCodeDraft(current, id));
  }, []);

  const replaceAll = useCallback((set: CodeDraftSet) => {
    setDrafts(set);
  }, []);

  const value = useMemo<CodeApi>(
    () => ({ drafts, ready, warning, draft, save, reset, replaceAll }),
    [drafts, ready, warning, draft, save, reset, replaceAll],
  );

  return <CodeContext.Provider value={value}>{children}</CodeContext.Provider>;
}

export function useCode(): CodeApi {
  const value = useContext(CodeContext);
  if (value === null) throw new Error('useCode used outside CodeProvider.');
  return value;
}

/** The draft store, or null outside a provider. The preview shows the exercise read-only. */
export function useOptionalCode(): CodeApi | null {
  return useContext(CodeContext);
}
