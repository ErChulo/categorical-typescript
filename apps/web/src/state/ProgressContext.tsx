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
  createEmptyRecord,
  markLessonComplete,
  parseProgressText,
  resetLessonProgress,
  withLanguage,
  withTheme,
  type Language,
  type ProgressRecord,
  type Theme,
} from '@ct/course-core';
import { clearProgress, downloadProgress, loadProgress, saveProgress } from '../storage/progressStore.ts';

interface ProgressApi {
  readonly record: ProgressRecord;
  readonly durable: boolean;
  readonly warning: string | null;
  readonly notice: string | null;
  markLesson: (moduleId: string, lessonId: string) => void;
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
  const [loaded] = useState(() => loadProgress());
  const [record, setRecord] = useState<ProgressRecord>(
    () => loaded.record ?? freshRecord(initialLanguage, initialTheme),
  );
  const [durable, setDurable] = useState<boolean>(loaded.durable);
  const [warning] = useState<string | null>(loaded.warning);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setDurable(saveProgress(record));
  }, [record]);

  const markLesson = useCallback((moduleId: string, lessonId: string) => {
    const module = COURSE_MODULES.find((item) => item.id === moduleId);
    if (module === undefined) return;
    setRecord((current) => {
      const result = markLessonComplete(current, module, lessonId, now());
      return result.ok ? result.record : current;
    });
  }, []);

  const changeLanguage = useCallback((language: Language) => {
    setRecord((current) => withLanguage(current, language));
  }, []);

  const changeTheme = useCallback((theme: Theme) => {
    setRecord((current) => withTheme(current, theme));
  }, []);

  const reset = useCallback(() => {
    clearProgress();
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
      warning,
      notice,
      markLesson,
      setLanguage: changeLanguage,
      setTheme: changeTheme,
      reset,
      exportFile,
      importText,
      clearNotice,
    }),
    [record, durable, warning, notice, markLesson, changeLanguage, changeTheme, reset, exportFile, importText, clearNotice],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressApi {
  const value = useContext(ProgressContext);
  if (value === null) throw new Error('useProgress used outside ProgressProvider.');
  return value;
}
