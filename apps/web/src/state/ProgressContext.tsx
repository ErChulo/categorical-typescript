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
  deriveModuleStatus,
  markLessonComplete,
  markModulePassed,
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
import { getAssessment } from '../content/index.ts';
import { clearProgress, loadProgress, saveProgress, type StorageKind } from '../storage/progressStore.ts';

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
  /** Replace the whole record, after an import file passed its schema. */
  importRecord: (record: ProgressRecord) => void;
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
  const [writeWarning, setWriteWarning] = useState<string | null>(null);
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
      // A refused save must be visible: the record lives in this tab only until it shrinks.
      setWriteWarning(outcome.error ?? null);
      setDurable(outcome.ok && outcome.kind !== 'memory');
    });
    return () => {
      cancelled = true;
    };
  }, [ready, record]);

  const markLesson = useCallback((moduleId: string, lessonId: string) => {
    const module = COURSE_MODULES.find((item) => item.id === moduleId);
    if (module === undefined) return;
    const at = now();
    setRecord((current) => {
      const result = markLessonComplete(current, module, lessonId, at);
      if (!result.ok) return current;
      if (getAssessment(moduleId)?.status !== 'reviewed') return result.record;
      // A pass before the last lesson must not strand the learner. Reconcile the stored
      // passing attempt once the lessons and prerequisites are complete.
      const passing = [...attemptsFor(result.record, moduleId)]
        .reverse()
        .find((attempt) => attempt.passed && attempt.assessmentId === moduleId);
      if (passing === undefined) return result.record;
      const passed = markModulePassed(result.record, module, passing, at);
      return passed.ok ? passed.record : result.record;
    });
  }, []);

  const attempts = useCallback(
    (moduleId: string): readonly Attempt[] => attemptsFor(record, moduleId),
    [record],
  );

  /**
   * Grade one attempt and keep it. The history blocks a fourth attempt, a reused variant and
   * any attempt after a pass. A reviewed assessment can then pass the module through the one
   * core gate; a missing lesson or prerequisite leaves the module in progress.
   */
  const submitAttempt = useCallback(
    (moduleId: string, input: AttemptInput): GradeOutcome => {
      const module = COURSE_MODULES.find((item) => item.id === moduleId);
      if (module === undefined) return { ok: false, error: `Unknown module ${moduleId}.` };
      if (deriveModuleStatus(record, module, COURSE_MODULES) === 'LOCKED') {
        return { ok: false, error: `Module ${moduleId} is locked.` };
      }
      const outcome = recordAttempt(input, attemptsFor(record, moduleId));
      if (!outcome.ok) return outcome;
      const at = now();
      setRecord((current) => {
        const withAttempt = addAttempt(current, moduleId, outcome.attempt, at);
        if (!outcome.attempt.passed || getAssessment(moduleId)?.status !== 'reviewed') {
          return withAttempt;
        }
        const passed = markModulePassed(withAttempt, module, outcome.attempt, at);
        return passed.ok ? passed.record : withAttempt;
      });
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

  const importRecord = useCallback((next: ProgressRecord) => {
    setRecord(next);
  }, []);

  const clearNotice = useCallback(() => setNotice(null), []);

  const value = useMemo<ProgressApi>(
    () => ({
      record,
      durable,
      storageKind,
      warning: writeWarning ?? warning,
      notice,
      markLesson,
      attempts,
      submitAttempt,
      setLanguage: changeLanguage,
      setTheme: changeTheme,
      reset,
      importRecord,
      clearNotice,
    }),
    [
      record,
      durable,
      storageKind,
      warning,
      writeWarning,
      notice,
      markLesson,
      attempts,
      submitAttempt,
      changeLanguage,
      changeTheme,
      reset,
      importRecord,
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
