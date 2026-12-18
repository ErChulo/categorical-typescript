import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  COURSE_MODULES,
  COURSE_REVISION,
  addAttempt,
  addCapstoneAttempt,
  attemptsFor,
  capstoneAttemptsFor,
  createEmptyRecord,
  deriveModuleStatus,
  ensureCourseRun,
  markCapstonePassed,
  markLessonComplete,
  markModulePassed,
  recordAttempt,
  resetChapterProgress,
  restartCourseRun,
  reviewedAttemptInput,
  validateImportedProgress,
  withLanguage,
  withTheme,
  type Attempt,
  type AttemptInput,
  type GradeOutcome,
  type Language,
  type ProgressRecord,
  type Theme,
} from '@ct/course-core';
import { getAssessment, getCapstoneAssessment } from '../content/index.ts';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import { loadProgress, saveProgress, type StorageKind } from '../storage/progressStore.ts';

export type ProgressOutcome =
  | { readonly ok: true; readonly record: ProgressRecord }
  | { readonly ok: false; readonly error: string };

interface ProgressApi {
  readonly record: ProgressRecord;
  readonly durable: boolean;
  readonly storageKind: StorageKind;
  readonly warning: string | null;
  readonly notice: string | null;
  markLesson: (moduleId: string, lessonId: string) => void;
  attempts: (moduleId: string) => readonly Attempt[];
  submitAttempt: (
    moduleId: string,
    input: AttemptInput,
    responses?: Readonly<Record<string, string>>,
  ) => GradeOutcome;
  /** Submit capstone evidence through the validated core gate; never writes a pass directly. */
  submitCapstone: (capstoneId: string, evidence: string) => ProgressOutcome;
  /** Stored capstone attempt history, oldest first. */
  capstoneAttempts: (capstoneId: string) => readonly Attempt[];
  /**
   * Record one capstone attempt through grading and the shared capstone gate. Reviewed exact
   * answers are recomputed here; a passing attempt also records its pass and evidence in the
   * same step. A blocked request writes nothing.
   */
  submitCapstoneAttempt: (
    capstoneId: string,
    input: AttemptInput,
    responses: Readonly<Record<string, string>> | undefined,
    evidence: string,
  ) => ProgressOutcome;
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  /** Archive the active run, start a new run and clear current module and capstone progress. */
  restartCourse: () => ProgressOutcome;
  /** Start a new chapter cycle and archive and clear the chapter and its dependent mastery. */
  resetChapter: (chapterId: string) => ProgressOutcome;
  /** Replace the whole record, after an import file passed shape and integrity validation. */
  importRecord: (record: ProgressRecord) => void;
  clearNotice: () => void;
}

const ProgressContext = createContext<ProgressApi | null>(null);

const now = (): string => new Date().toISOString();

/** 32 lowercase hex characters from the browser's secure random source, or null when missing. */
function freshSeed(): string | null {
  const source = globalThis.crypto;
  if (source === undefined || typeof source.getRandomValues !== 'function') return null;
  const bytes = new Uint8Array(16);
  source.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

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
  const recordRef = useRef(record);
  const [durable, setDurable] = useState(true);
  const [storageKind, setStorageKind] = useState<StorageKind>('memory');
  const [warning, setWarning] = useState<string | null>(null);
  const [writeWarning, setWriteWarning] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  /** The one commit path for record transitions: update the ref and React state together. */
  const commitRecord = useCallback((next: ProgressRecord): ProgressOutcome => {
    recordRef.current = next;
    setRecord(next);
    return { ok: true, record: next };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadProgress().then((outcome) => {
      if (cancelled) return;
      // A first course start creates the run; an existing open run is resumed unchanged.
      let loaded = outcome.record ?? recordRef.current;
      if (loaded.activeRunId === null) {
        const seed = freshSeed();
        if (seed !== null) {
          const ensured = ensureCourseRun(
            loaded,
            { seed, at: now() },
            PROGRESS_VALIDATION_CONTEXT,
          );
          if (ensured.ok) loaded = ensured.record;
        }
      }
      if (outcome.record !== null || loaded !== recordRef.current) {
        recordRef.current = loaded;
        setRecord(loaded);
      }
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
    const current = recordRef.current;
    const result = markLessonComplete(current, module, lessonId, at, PROGRESS_VALIDATION_CONTEXT);
    if (!result.ok) return;
    let next = result.record;
    if (getAssessment(moduleId)?.status === 'reviewed') {
      // A pass before the last lesson must not strand the learner. Reconcile the stored
      // passing attempt once the lessons and prerequisites are complete.
      const passing = [...attemptsFor(next, moduleId)]
        .reverse()
        .find((attempt) => attempt.passed && attempt.assessmentId === moduleId);
      if (passing !== undefined) {
        const passed = markModulePassed(next, module, passing, at, PROGRESS_VALIDATION_CONTEXT);
        if (passed.ok) next = passed.record;
      }
    }
    recordRef.current = next;
    setRecord(next);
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
    (
      moduleId: string,
      input: AttemptInput,
      responses?: Readonly<Record<string, string>>,
    ): GradeOutcome => {
      const current = recordRef.current;
      const module = COURSE_MODULES.find((item) => item.id === moduleId);
      if (module === undefined) return { ok: false, error: `Unknown module ${moduleId}.` };
      if (deriveModuleStatus(current, module, COURSE_MODULES) === 'LOCKED') {
        return { ok: false, error: `Module ${moduleId} is locked.` };
      }
      const assessment = getAssessment(moduleId);
      let gradedInput = input;
      if (assessment?.status === 'reviewed') {
        if (responses === undefined) {
          return {
            ok: false,
            error: `The reviewed ${moduleId} assessment needs its exact answers.`,
          };
        }
        // Recompute the reviewed score and critical errors here, so a caller cannot send
        // self-awarded part scores that bypass the exact-answer checks.
        gradedInput = reviewedAttemptInput(assessment, input, responses);
      }
      const outcome = recordAttempt(gradedInput, attemptsFor(current, moduleId));
      if (!outcome.ok) return outcome;
      const at = now();
      const added = addAttempt(
        current,
        moduleId,
        outcome.attempt,
        at,
        PROGRESS_VALIDATION_CONTEXT,
      );
      if (!added.ok) return { ok: false, error: added.error };
      let next = added.record;
      if (outcome.attempt.passed && assessment?.status === 'reviewed') {
        const passed = markModulePassed(
          next,
          module,
          outcome.attempt,
          at,
          PROGRESS_VALIDATION_CONTEXT,
        );
        if (passed.ok) next = passed.record;
      }
      recordRef.current = next;
      setRecord(next);
      return outcome;
    },
    [],
  );

  /**
   * Submit one capstone pass request. The provider delegates to `markCapstonePassed`; the core
   * capstone gate owns the capstone lookup, prerequisites, assessment, attempt history,
   * chronology, evidence and record checks. A blocked request writes nothing.
   */
  const submitCapstone = useCallback(
    (capstoneId: string, evidence: string): ProgressOutcome => {
      const result = markCapstonePassed(
        recordRef.current,
        capstoneId,
        evidence,
        now(),
        PROGRESS_VALIDATION_CONTEXT,
      );
      if (!result.ok) return result;
      return commitRecord(result.record);
    },
    [commitRecord],
  );

  const capstoneAttempts = useCallback(
    (capstoneId: string): readonly Attempt[] => capstoneAttemptsFor(record, capstoneId),
    [record],
  );

  /**
   * Grade one reviewed capstone attempt and record it through the shared capstone gate. Exact
   * answers are recomputed here, so a caller cannot send self-awarded scores or skip a critical
   * error. `addCapstoneAttempt` validates the attempt history; a passing attempt then calls
   * `markCapstonePassed` with the evidence, and the record changes only when both gates accept
   * the candidate. A capstone without a reviewed assessment delegates to the evidence-only gate
   * so the refusal message stays in the core. A blocked request writes nothing.
   */
  const submitCapstoneAttempt = useCallback(
    (
      capstoneId: string,
      input: AttemptInput,
      responses: Readonly<Record<string, string>> | undefined,
      evidence: string,
    ): ProgressOutcome => {
      const current = recordRef.current;
      const assessment = getCapstoneAssessment(capstoneId);
      if (assessment?.status !== 'reviewed') {
        return submitCapstone(capstoneId, evidence);
      }
      if (responses === undefined) {
        return {
          ok: false,
          error: `The reviewed ${capstoneId} assessment needs its exact answers.`,
        };
      }
      const gradedInput = reviewedAttemptInput(assessment, input, responses);
      const outcome = recordAttempt(gradedInput, capstoneAttemptsFor(current, capstoneId));
      if (!outcome.ok) return { ok: false, error: outcome.error };
      const at = now();
      const added = addCapstoneAttempt(
        current,
        capstoneId,
        outcome.attempt,
        at,
        PROGRESS_VALIDATION_CONTEXT,
      );
      if (!added.ok) return { ok: false, error: added.error };
      let next = added.record;
      if (outcome.attempt.passed) {
        const passed = markCapstonePassed(
          next,
          capstoneId,
          evidence,
          at,
          PROGRESS_VALIDATION_CONTEXT,
        );
        if (!passed.ok) return { ok: false, error: passed.error };
        next = passed.record;
      }
      return commitRecord(next);
    },
    [commitRecord, submitCapstone],
  );

  const changeLanguage = useCallback((language: Language) => {
    const next = withLanguage(recordRef.current, language);
    recordRef.current = next;
    setRecord(next);
  }, []);

  const changeTheme = useCallback((theme: Theme) => {
    const next = withTheme(recordRef.current, theme);
    recordRef.current = next;
    setRecord(next);
  }, []);

  const restartCourse = useCallback((): ProgressOutcome => {
    const seed = freshSeed();
    if (seed === null) {
      return { ok: false, error: 'Secure randomness is not available in this browser.' };
    }
    const result = restartCourseRun(
      recordRef.current,
      { seed, at: now() },
      PROGRESS_VALIDATION_CONTEXT,
    );
    if (!result.ok) return result;
    return commitRecord(result.record);
  }, [commitRecord]);

  const resetChapter = useCallback(
    (chapterId: string): ProgressOutcome => {
      const result = resetChapterProgress(
        recordRef.current,
        chapterId,
        { at: now() },
        PROGRESS_VALIDATION_CONTEXT,
      );
      if (!result.ok) return result;
      return commitRecord(result.record);
    },
    [commitRecord],
  );

  const importRecord = useCallback((next: ProgressRecord) => {
    const checked = validateImportedProgress(next, PROGRESS_VALIDATION_CONTEXT);
    if (!checked.ok) return;
    recordRef.current = checked.record;
    setRecord(checked.record);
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
      submitCapstone,
      capstoneAttempts,
      submitCapstoneAttempt,
      setLanguage: changeLanguage,
      setTheme: changeTheme,
      restartCourse,
      resetChapter,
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
      submitCapstone,
      capstoneAttempts,
      submitCapstoneAttempt,
      changeLanguage,
      changeTheme,
      restartCourse,
      resetChapter,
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
