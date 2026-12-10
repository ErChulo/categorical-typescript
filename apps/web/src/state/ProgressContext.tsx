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
  COURSE_MODULES,
  COURSE_REVISION,
  addAttempt,
  attemptsFor,
  createEmptyRecord,
  markLessonComplete,
  parseProgressText,
  recordAttempt,
  resetLessonProgress,
  withLanguage,
  withTheme,
  type Attempt,
  type AttemptInput,
  type GradeOutcome,
  type Language,
  type ProgressRecord,
  type Theme,
} from '@ct/course-core';
import {
  clearProgress,
  downloadProgress,
  loadProgress,
  saveProgress,
  type StorageKind,
} from '../storage/progressStore.ts';

interface ProgressApi {
  readonly record: ProgressRecord;
  readonly durable: boolean;
  readonly storageKind: StorageKind;
  readonly warning: string | null;
  readonly notice: string | null;
  markLesson: (moduleId: string, lessonId: string) => void;
  attempts: (moduleId: string) => readonly Attempt[];
  submitAttempt: (moduleId: string, input: AttemptInput) => GradeOutcome;
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  reset: () => void;
  exportFile: () => void;
  importText: (text: string) => { readonly ok: boolean; readonly error: string | null };
  clearNotice: () => void;
}

const ProgressContext = createContext<ProgressApi | null>(null);

const now = (): string => new Date().toISOString();

function freshRecord(language: Language, theme: Theme): ProgressRecord {
  return createEmptyRecord(COURSE_REVISION, now(), language, theme);
}

export function ProgressProvider({
  initialLanguage,
  initialTheme,
  children,
}: {
  initialLanguage: Language;
  initialTheme: Theme;
  children: ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const [record, setRecord] = useState<ProgressRecord>(
    () => freshRecord(initialLanguage, initialTheme),
  );
  const [durable, setDurable] = useState(true);
  const [storageKind, setStorageKind] = useState<StorageKind>('memory');
  const [warning, setWarning] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadProgress().then((outcome) => {
      if (cancelled) return;
      if (outcome.record !== null) setRecord(outcome.record);
      setDurable(outcome.durable);
      setStorageKind(outcome.kind);
      setWarning(outcome.warning);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load first, then save. A save before the load finishes would replace stored progress.
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    void saveProgress(record).then((outcome) => {
      if (cancelled) return;
      setStorageKind(outcome.kind);
      setDurable(outcome.ok && outcome.kind !== 'memory');
    });
    return () => {
      cancelled = true;
    };
  }, [ready, record]);

  const markLesson = useCallback((moduleId: string, lessonId: string) => {
    const module = COURSE_MODULES.find((item) => item.id === moduleId);
    if (module === undefined) return;
    setRecord((current) => {
      const result = markLessonComplete(current, module, lessonId, now());
      return result.ok ? result.record : current;
    });
  }, []);

  const attempts = useCallback(
    (moduleId: string): readonly Attempt[] => attemptsFor(record, moduleId),
    [record],
  );

  /**
   * Grade one attempt and keep it. The history blocks a fourth attempt, a reused variant and
   * any attempt after a pass. A pass here does not unlock the module: every published item is
   * still a draft, and a draft cannot count toward a mastery gate (R-J14).
   */
  const submitAttempt = useCallback(
    (moduleId: string, input: AttemptInput): GradeOutcome => {
      const module = COURSE_MODULES.find((item) => item.id === moduleId);
      if (module === undefined) return { ok: false, error: `Unknown module ${moduleId}.` };
      const outcome = recordAttempt(input, attemptsFor(record, moduleId));
      if (!outcome.ok) return outcome;
      setRecord((current) => addAttempt(current, moduleId, outcome.attempt, now()));
      return outcome;
    },
    [record],
  );

  const changeLanguage = useCallback((language: Language) => {
    setRecord((current) => withLanguage(current, language));
  }, []);

  const changeTheme = useCallback((theme: Theme) => {
    setRecord((current) => withTheme(current, theme));
  }, []);

  const reset = useCallback(() => {
    void clearProgress();
    setRecord((current) => resetLessonProgress(current, now()));
    setNotice(null);
  }, []);

  const exportFile = useCallback(() => {
    downloadProgress(record);
  }, [record]);

  const importText = useCallback((text: string) => {
    const parsed = parseProgressText(text);
    if (!parsed.ok) return { ok: false, error: parsed.error };
    setRecord(parsed.record);
    return { ok: true, error: null };
  }, []);

  const clearNotice = useCallback(() => setNotice(null), []);

  const value = useMemo<ProgressApi>(
    () => ({
      record,
      durable,
      storageKind,
      warning,
      notice,
      markLesson,
      attempts,
      submitAttempt,
      setLanguage: changeLanguage,
      setTheme: changeTheme,
      reset,
      exportFile,
      importText,
      clearNotice,
    }),
    [
      record,
      durable,
      storageKind,
      warning,
      notice,
      markLesson,
      attempts,
      submitAttempt,
      changeLanguage,
      changeTheme,
      reset,
      exportFile,
      importText,
      clearNotice,
    ],
  );

  if (!ready) return <p className="loading">…</p>;

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressApi {
  const value = useContext(ProgressContext);
  if (value === null) throw new Error('useProgress used outside ProgressProvider.');
  return value;
}
