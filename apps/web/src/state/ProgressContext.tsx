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
  EXERCISE_BANK_VERSION,
  addAttempt,
  addCapstoneAttempt,
  attemptsFor,
  capstoneAttemptsFor,
  closeRunAttempt,
  createEmptyRecord,
  ensureCourseRun,
  markCapstonePassed,
  markLessonComplete,
  markLessonIncomplete,
  markModulePassed,
  openRunAttempt,
  missingPrerequisites,
  recordAttempt,
  resetChapterProgress,
  restartCourseRun,
  reviewedAttemptInput,
  validateImportedProgress,
  withLanguage,
  withTheme,
  type AssessmentBlueprint,
  type AssessmentDefinition,
  type Attempt,
  type AttemptInput,
  type GradeOutcome,
  type Language,
  type OpenRunAttemptResult,
  type ProgressRecord,
  type RunPurpose,
  type SelectableItem,
  type Theme,
} from '@ct/course-core';
import { getAssessment, getBankItem, getCapstoneAssessment, getLesson } from '../content/index.ts';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import {
  clearProgress,
  downloadRejectedProgress,
  loadProgress,
  saveProgress,
  type StorageKind,
} from '../storage/progressStore.ts';
import { ProgressRecovery } from '../components/ProgressRecovery.tsx';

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
  /** Take back one lesson mark. It does nothing after the module is passed. */
  unmarkLesson: (moduleId: string, lessonId: string) => void;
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
  /** Draw or restore the stored selector assignment for a reviewed assessment or practice set. */
  openAssignment: (
    moduleId: string,
    purpose: RunPurpose,
    options?: { readonly fresh?: boolean },
  ) => OpenRunAttemptResult;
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

/**
 * Concept ids the learner can meet: the concepts of every written lesson, because every written
 * lesson is open.
 */
function masterySnapshot(): string[] {
  const concepts = new Set<string>();
  for (const module of COURSE_MODULES) {
    for (const lesson of module.lessons) {
      if (!lesson.authored) continue;
      const content = getLesson(lesson.id);
      if (content === undefined) continue;
      for (const conceptId of content.concepts) concepts.add(conceptId);
    }
  }
  return [...concepts].sort();
}

/**
 * Additional practice targets weak concepts from earlier graded attempts: a concept is weak when
 * an attempt scored less than 20 on a part whose bank items cover that concept. With no weak
 * concept it uses every blueprint objective. The practice blueprint keeps the reviewed blueprint
 * version, difficulties and codes, uses a `-practice` id and draws at most three items.
 */
function practiceBlueprint(
  assessment: AssessmentDefinition,
  record: ProgressRecord,
): AssessmentBlueprint {
  const weak = new Set<string>();
  for (const attempt of record.modules[assessment.moduleId]?.attempts ?? []) {
    for (const score of attempt.scores) {
      if (score.points >= 20) continue;
      const part = assessment.parts.find((item) => item.id === score.part);
      if (part === undefined) continue;
      for (const bankItemId of part.bankItemIds) {
        const item = getBankItem(bankItemId);
        if (item === undefined) continue;
        for (const conceptId of item.conceptIds) {
          if (assessment.blueprint.objectives.includes(conceptId)) weak.add(conceptId);
        }
      }
    }
  }
  const objectives =
    weak.size > 0
      ? assessment.blueprint.objectives.filter((conceptId) => weak.has(conceptId))
      : [...assessment.blueprint.objectives];
  const count = Math.min(assessment.blueprint.count, Math.max(objectives.length, 3));
  return {
    id: `${assessment.blueprint.id}-practice`,
    version: assessment.blueprint.version,
    count,
    objectives,
    difficulties: [...assessment.blueprint.difficulties],
    codes: [...assessment.blueprint.codes],
  };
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
  const [recovery, setRecovery] = useState<{ readonly warning: string; readonly text: string } | null>(
    null,
  );
  const [recoveryBusy, setRecoveryBusy] = useState(false);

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
      if (outcome.record === null && outcome.rejectedText !== null) {
        // Keep the rejected text in place and block saves until the learner exports it or
        // explicitly starts fresh. Nothing is overwritten on load.
        setRecovery({ warning: outcome.warning ?? 'Stored progress was discarded.', text: outcome.rejectedText });
        setWarning(outcome.warning);
        setDurable(outcome.durable);
        setStorageKind(outcome.kind);
        setReady(false);
        return;
      }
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

  const unmarkLesson = useCallback((moduleId: string, lessonId: string) => {
    const module = COURSE_MODULES.find((item) => item.id === moduleId);
    if (module === undefined) return;
    const result = markLessonIncomplete(
      recordRef.current,
      module,
      lessonId,
      now(),
      PROGRESS_VALIDATION_CONTEXT,
    );
    if (!result.ok) return;
    recordRef.current = result.record;
    setRecord(result.record);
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
      const needed = missingPrerequisites(current, module);
      if (needed.length > 0) {
        return { ok: false, error: `Pass ${needed.join(', ')} before the ${moduleId} assessment.` };
      }
      const assessment = getAssessment(moduleId);
      if (assessment?.status !== 'reviewed') {
        return { ok: false, error: `Module ${moduleId} has no assessment.` };
      }
      if (responses === undefined) {
        return {
          ok: false,
          error: `The reviewed ${moduleId} assessment needs its exact answers.`,
        };
      }
      // Recompute the reviewed score and critical errors here, so a caller cannot send
      // self-awarded part scores that bypass the exact-answer checks.
      const gradedInput = reviewedAttemptInput(assessment, input, responses);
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
      // Record the module pass first: a passing attempt with complete lessons needs its pass
      // record before strict validation accepts the closed run attempt. If lessons or
      // prerequisites are incomplete, the passing attempt stays pending and closes as such.
      if (outcome.attempt.passed) {
        const passed = markModulePassed(
          next,
          module,
          outcome.attempt,
          at,
          PROGRESS_VALIDATION_CONTEXT,
        );
        if (passed.ok) next = passed.record;
      }
      if (current.activeRunId !== null) {
        const openCycle = current.chapterCycles.find(
          (cycle) => cycle.chapterId === moduleId && cycle.resetAt === null,
        );
        if (openCycle !== undefined) {
          const openAttempt = [...current.runAttempts]
            .reverse()
            .find(
              (item) =>
                item.runId === current.activeRunId &&
                item.cycleId === openCycle.id &&
                item.assessmentId === moduleId &&
                item.purpose === 'assessment' &&
                item.submittedAt === null,
            );
          if (openAttempt !== undefined) {
            const closed = closeRunAttempt(next, openAttempt.id, at, PROGRESS_VALIDATION_CONTEXT);
            if (!closed.ok) return { ok: false, error: closed.error };
            next = closed.record;
          }
        }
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

  const openAssignment = useCallback(
    (
      moduleId: string,
      purpose: RunPurpose,
      options: { readonly fresh?: boolean } = {},
    ): OpenRunAttemptResult => {
      const current = recordRef.current;
      const assessment = getAssessment(moduleId);
      if (assessment?.status !== 'reviewed') {
        return {
          ok: false,
          code: 'no-assessment',
          error: `Module ${moduleId} has no reviewed assessment.`,
        };
      }
      const items = [...new Set(assessment.parts.flatMap((part) => part.bankItemIds))]
        .map((bankItemId) => getBankItem(bankItemId))
        .filter((item): item is NonNullable<typeof item> => item !== undefined)
        .map(
          (item): SelectableItem => ({
            id: item.id,
            code: item.code,
            difficulty: item.difficulty,
            conceptIds: item.conceptIds,
            status: item.provenance.reviewStatus,
            ...(item.variantOf === undefined ? {} : { variantOf: item.variantOf }),
          }),
        );
      const blueprint =
        purpose === 'practice' ? practiceBlueprint(assessment, current) : assessment.blueprint;
      const result = openRunAttempt(
        current,
        {
          assessmentId: moduleId,
          purpose,
          blueprint,
          items,
          bankVersion: EXERCISE_BANK_VERSION,
          mastery: masterySnapshot(),
          at: now(),
          ...(options.fresh === true ? { fresh: true } : {}),
        },
        PROGRESS_VALIDATION_CONTEXT,
      );
      if (!result.ok || result.reused) return result;
      commitRecord(result.record);
      return result;
    },
    [commitRecord],
  );

  const startFreshAfterRejection = useCallback((): void => {
    setRecoveryBusy(true);
    void clearProgress().then((cleared) => {
      let loaded = freshRecord(recordRef.current.language, recordRef.current.theme);
      const seed = freshSeed();
      if (seed !== null) {
        const ensured = ensureCourseRun(
          loaded,
          { seed, at: now() },
          PROGRESS_VALIDATION_CONTEXT,
        );
        if (ensured.ok) loaded = ensured.record;
      }
      recordRef.current = loaded;
      setRecord(loaded);
      setWarning(
        cleared.ok ? null : 'The rejected copy could not be fully removed from every storage area.',
      );
      setWriteWarning(null);
      setRecovery(null);
      setRecoveryBusy(false);
      setReady(true);
    });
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
      unmarkLesson,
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
      openAssignment,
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
      unmarkLesson,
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
      openAssignment,
      clearNotice,
    ],
  );

  if (recovery !== null) {
    return (
      <ProgressRecovery
        warning={recovery.warning}
        busy={recoveryBusy}
        onDownload={() => downloadRejectedProgress(recovery.text)}
        onStartFresh={startFreshAfterRejection}
      />
    );
  }

  if (!ready) return <p className="loading">…</p>;

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressApi {
  const value = useContext(ProgressContext);
  if (value === null) throw new Error('useProgress used outside ProgressProvider.');
  return value;
}
