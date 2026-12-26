import { describe, expect, it } from 'vitest';
import { earlierGrade } from './earlierGrade.ts';
import {
  type AssessmentDefinition,
  type CapstoneAssessmentDefinition,
} from './assessment.ts';
import {
  CAPSTONES,
  COURSE_MODULES,
  COURSE_REVISION,
  type Capstone,
  type CourseModule,
  type LocalizedText,
} from './curriculum.ts';
import {
  CAPSTONE_EVIDENCE_MAX,
  capstoneMissingPrerequisites,
  completionState,
  courseComplete,
  requiredCapstones,
  unresolvedCriticalErrors,
} from './completion.ts';
import { makeRunId, startRun } from './courseRun.ts';
import { gradeAttempt, type Attempt } from './grading.ts';
import { progressImportProblems, validateImportedProgress, type ProgressImportContext } from './importValidation.ts';
import {
  addAttempt,
  addCapstoneAttempt,
  addRun,
  capstoneAttemptsFor,
  createEmptyRecord,
  markCapstonePassed,
  markLessonComplete,
  markModulePassed,
  type ProgressRecord,
} from './progress.ts';
import { PROGRESS_SCHEMA_VERSION, parseProgressText, serializeProgress } from './schema.ts';

const NOW = '2026-12-11T10:00:00.000Z';
const MODULE_AT = '2026-12-11T10:02:00.000Z';
const ATTEMPT_AT = '2026-12-11T10:02:00.000Z';
const ADD_AT = '2026-12-11T10:03:00.000Z';
const PASS_AT = '2026-12-11T10:05:00.000Z';
/** A learner from revision 2026.1, where M13 had no prerequisite. */
const EMPTY: ProgressRecord = {
  ...createEmptyRecord(COURSE_REVISION, NOW),
  waivedPrerequisites: ['M13'],
};
const TEXT: LocalizedText = { en: 'Text.', es: 'Texto.' };

const criterion = (index: number) => ({
  id: `criterion-${index}`,
  points: 5,
  text: TEXT,
});

const capstonePart = (index: number) => ({
  id: `cap-part-${index}`,
  title: TEXT,
  prompt: TEXT,
  rubric: [criterion(1), criterion(2), criterion(3), criterion(4)],
  checks: [
    { id: `cap-part-${index}-a`, prompt: TEXT, answers: ['1'] },
    { id: `cap-part-${index}-b`, prompt: TEXT, answers: ['2'] },
  ],
});

const CAPSTONE_ASSESSMENT: CapstoneAssessmentDefinition = {
  version: 1,
  capstoneId: 'C01',
  status: 'reviewed',
  parts: [1, 2, 3, 4, 5].map(capstonePart),
};

const MODULE_ASSESSMENT: AssessmentDefinition = {
  version: 1,
  moduleId: 'M13',
  status: 'reviewed',
  blueprint: {
    id: 'm13-test',
    version: 1,
    count: 5,
    objectives: ['C-TEST'],
    difficulties: [2],
    codes: ['MA02'],
  },
  parts: [1, 2, 3, 4, 5].map((index) => ({
    id: `mod-part-${index}`,
    title: TEXT,
    prompt: TEXT,
    bankItemIds: ['B-MA02-0001'],
    rubric: [criterion(1), criterion(2), criterion(3), criterion(4)],
    checks: [
      { id: `mod-part-${index}-a`, prompt: TEXT, answers: ['1'] },
      { id: `mod-part-${index}-b`, prompt: TEXT, answers: ['2'] },
    ],
  })),
};

const BASE_CONTEXT: ProgressImportContext = {
  modules: COURSE_MODULES,
  assessments: [],
  capstones: CAPSTONES,
  capstoneAssessments: [],
  courseRevision: COURSE_REVISION,
  bankItemIds: [],
};

const REAL_C01 = requiredCapstones()[0]!;
/** Test-only reviewed capstone with no prerequisite, for the pure storage gate. */
const REVIEWED_CAPSTONE: Capstone = { ...REAL_C01, prerequisites: [] };
const REVIEWED_CONTEXT: ProgressImportContext = {
  ...BASE_CONTEXT,
  capstones: CAPSTONES.map((item) =>
    item.id === REVIEWED_CAPSTONE.id ? REVIEWED_CAPSTONE : item,
  ),
  capstoneAssessments: [CAPSTONE_ASSESSMENT],
};

const PREREQ_CAPSTONE: Capstone = { ...REVIEWED_CAPSTONE, prerequisites: ['M13'] };
const PREREQ_CONTEXT: ProgressImportContext = {
  ...BASE_CONTEXT,
  assessments: [MODULE_ASSESSMENT],
  capstones: CAPSTONES.map((item) =>
    item.id === PREREQ_CAPSTONE.id ? PREREQ_CAPSTONE : item,
  ),
  capstoneAssessments: [CAPSTONE_ASSESSMENT],
  bankItemIds: ['B-MA02-0001'],
};

function answersFor(
  parts: readonly { readonly id: string; readonly checks: readonly { readonly id: string; readonly answers: readonly string[] }[] }[],
  correct: boolean,
): Record<string, string> {
  const answers: Record<string, string> = {};
  for (const part of parts) {
    for (const check of part.checks) {
      const wrongCheck =
        !correct &&
        part.id === parts[0]?.id &&
        check.id === part.checks[0]?.id;
      answers[check.id] = wrongCheck ? 'wrong' : (check.answers[0] ?? '');
    }
  }
  return answers;
}

function capstoneAttempt(
  options: {
    readonly correct?: boolean;
    readonly at?: string;
    readonly variant?: 1 | 2 | 3;
    readonly assessmentId?: string;
  } = {},
): Attempt {
  const grade = earlierGrade(
    CAPSTONE_ASSESSMENT.parts,
    answersFor(CAPSTONE_ASSESSMENT.parts, options.correct !== false),
  );
  const graded = gradeAttempt({
    assessmentId: options.assessmentId ?? 'C01',
    at: options.at ?? ATTEMPT_AT,
    variant: options.variant ?? 1,
    hintsUsed: 0,
    scores: CAPSTONE_ASSESSMENT.parts.map((part, index) => ({
      part: part.id,
      points: grade.scores[index]?.points ?? 0,
      evidence: `Capstone evidence for ${part.id}.`,
    })),
    criticalErrors: grade.criticalErrors,
  });
  if (!graded.ok) throw new Error(graded.error);
  return graded.attempt;
}

function moduleAttempt(at = ATTEMPT_AT): Attempt {
  const grade = earlierGrade(
    MODULE_ASSESSMENT.parts,
    answersFor(MODULE_ASSESSMENT.parts, true),
  );
  const graded = gradeAttempt({
    assessmentId: 'M13',
    at,
    variant: 1,
    hintsUsed: 0,
    scores: MODULE_ASSESSMENT.parts.map((part, index) => ({
      part: part.id,
      points: grade.scores[index]?.points ?? 0,
      evidence: `Module evidence for ${part.id}.`,
    })),
    criticalErrors: grade.criticalErrors,
  });
  if (!graded.ok) throw new Error(graded.error);
  return graded.attempt;
}

/** Build a valid reviewed M13 pass with lessons, graded attempt and pass date at MODULE_AT. */
function passM13(record: ProgressRecord): ProgressRecord {
  const module = COURSE_MODULES.find((item) => item.id === 'M13')!;
  let next = record;
  for (const lesson of module.lessons.filter((item) => item.authored)) {
    const completed = markLessonComplete(next, module, lesson.id, MODULE_AT, PREREQ_CONTEXT);
    if (!completed.ok) throw new Error(completed.error);
    next = completed.record;
  }
  const attempt = moduleAttempt(MODULE_AT);
  const added = addAttempt(next, 'M13', attempt, MODULE_AT, PREREQ_CONTEXT);
  if (!added.ok) throw new Error(added.error);
  const passed = markModulePassed(added.record, module, attempt, MODULE_AT, PREREQ_CONTEXT);
  if (!passed.ok) throw new Error(passed.error);
  return passed.record;
}

function withCapstoneAttempt(
  record: ProgressRecord,
  attempt: Attempt,
  at = ADD_AT,
  context = REVIEWED_CONTEXT,
): ProgressRecord {
  const added = addCapstoneAttempt(record, 'C01', attempt, at, context);
  if (!added.ok) throw new Error(added.error);
  return added.record;
}

function passModules(record: ProgressRecord, modules: readonly CourseModule[]): ProgressRecord {
  const next: Record<
    string,
    { lessonsCompleted: readonly string[]; passedAt: string | null; attempts: readonly [] }
  > = {};
  for (const module of modules) {
    next[module.id] = { lessonsCompleted: [], passedAt: NOW, attempts: [] };
  }
  return { ...record, modules: next };
}

function passCapstones(
  record: ProgressRecord,
  capstones: readonly Capstone[],
  evidence = 'Project accepted with the stated criteria.',
): ProgressRecord {
  const next = { ...record.capstones };
  for (const capstone of capstones) {
    next[capstone.id] = { passedAt: NOW, evidence, attempts: [] };
  }
  return { ...record, capstones: next };
}

describe('completion predicate', () => {
  it('does not complete an empty record and names what is missing', () => {
    const state = completionState(EMPTY, COURSE_MODULES);
    expect(state.complete).toBe(false);
    expect(state.missingModules).toEqual(COURSE_MODULES.map((module) => module.id));
    expect(state.missingModules).toHaveLength(43);
    expect(state.missingCapstones).toEqual(['C01', 'C02', 'C03', 'C04', 'C05', 'C06']);
    expect(courseComplete(EMPTY, COURSE_MODULES)).toBe(false);
  });

  it('does not count a roadmap module, because nobody can pass it', () => {
    const modules = COURSE_MODULES.map((module) =>
      module.id === 'M43' ? { ...module, lessons: [] } : module,
    );
    const state = completionState(EMPTY, modules);
    expect(state.missingModules).toHaveLength(42);
    expect(state.missingModules).not.toContain('M43');
  });

  it('needs both every module and the six required capstones', () => {
    const modulesPassed = passModules(EMPTY, COURSE_MODULES);
    expect(completionState(modulesPassed, COURSE_MODULES).missingCapstones).toHaveLength(6);
    expect(courseComplete(modulesPassed, COURSE_MODULES)).toBe(false);

    const complete = passCapstones(modulesPassed, requiredCapstones());
    expect(completionState(complete, COURSE_MODULES)).toEqual({
      complete: true,
      missingModules: [],
      missingCapstones: [],
      unresolvedCriticalErrors: [],
    });
    expect(courseComplete(complete, COURSE_MODULES)).toBe(true);
  });

  it('ignores the optional capstones', () => {
    const complete = passCapstones(passModules(EMPTY, COURSE_MODULES), requiredCapstones());
    expect(CAPSTONES.filter((capstone) => !capstone.required).length).toBe(6);
    expect(courseComplete(complete, COURSE_MODULES)).toBe(true);
  });

  it('ignores other modules and the Excel track', () => {
    const record: ProgressRecord = {
      ...passCapstones(passModules(EMPTY, COURSE_MODULES), requiredCapstones()),
      modules: {
        ...passModules(EMPTY, COURSE_MODULES).modules,
        XL04: { lessonsCompleted: [], passedAt: null, attempts: [] },
      },
    };
    expect(courseComplete(record, COURSE_MODULES)).toBe(true);
  });

  it('blocks completion on a critical error that no later pass clears', () => {
    const complete = passCapstones(passModules(EMPTY, COURSE_MODULES), requiredCapstones());
    const failed: Attempt = {
      assessmentId: 'M01',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: [0, 1, 2, 3, 4].map((index) => ({ part: `p${index}`, points: 20, evidence: 'Shown.' })),
      criticalErrors: ['Wrong unit on the total.'],
      score: 100,
      maxScore: 100,
      status: 'CRITICAL_ERROR',
      passed: false,
      reasons: ['A critical error blocks the pass.'],
    };
    const passed: Attempt = { ...failed, criticalErrors: [], status: 'PASSED', passed: true };
    const withHistory = (attempts: readonly Attempt[]) => ({
      ...complete,
      modules: {
        ...complete.modules,
        M01: { lessonsCompleted: [], passedAt: NOW, attempts },
      },
    });

    const unresolved = completionState(withHistory([failed]), COURSE_MODULES);
    expect(unresolved.complete).toBe(false);
    expect(unresolved.unresolvedCriticalErrors).toEqual([
      { moduleId: 'M01', attemptAt: NOW, errors: ['Wrong unit on the total.'] },
    ]);
    expect(courseComplete(withHistory([failed]), COURSE_MODULES)).toBe(false);

    const resolved = completionState(withHistory([failed, passed]), COURSE_MODULES);
    expect(resolved.unresolvedCriticalErrors).toEqual([]);
    expect(courseComplete(withHistory([failed, passed]), COURSE_MODULES)).toBe(true);
  });

  it('names each module that still carries a critical error', () => {
    const complete = passModules(EMPTY, COURSE_MODULES);
    const failed: Attempt = {
      assessmentId: 'M02',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: [0, 1, 2, 3, 4].map((index) => ({ part: `p${index}`, points: 20, evidence: 'Shown.' })),
      criticalErrors: ['Unsafe input accepted.'],
      score: 100,
      maxScore: 100,
      status: 'CRITICAL_ERROR',
      passed: false,
      reasons: ['A critical error blocks the pass.'],
    };
    const record = {
      ...complete,
      modules: { ...complete.modules, M02: { lessonsCompleted: [], passedAt: NOW, attempts: [failed] } },
    };
    expect(unresolvedCriticalErrors(record, COURSE_MODULES).map((item) => item.moduleId)).toEqual([
      'M02',
    ]);
  });
});

describe('capstone pass gate', () => {
  it('keeps the first capstone pass time, evidence and attempt history', () => {
    const attempt = capstoneAttempt();
    const record = withCapstoneAttempt(EMPTY, attempt);
    const first = markCapstonePassed(record, REVIEWED_CAPSTONE.id, 'First review.', PASS_AT, REVIEWED_CONTEXT);
    if (!first.ok) throw new Error(first.error);
    expect(first.record.capstones['C01']).toEqual({
      passedAt: PASS_AT,
      evidence: 'First review.',
      attempts: [attempt],
    });
    expect(capstoneAttemptsFor(first.record, 'C01')).toEqual([attempt]);

    const second = markCapstonePassed(
      first.record,
      REVIEWED_CAPSTONE.id,
      'Second review.',
      '2027-01-01T00:00:00.000Z',
      REVIEWED_CONTEXT,
    );
    if (!second.ok) throw new Error(second.error);
    expect(second.record.capstones['C01']).toEqual({
      passedAt: PASS_AT,
      evidence: 'First review.',
      attempts: [attempt],
    });
  });

  it('refuses a capstone pass with no passing capstone attempt', () => {
    const result = markCapstonePassed(
      EMPTY,
      REVIEWED_CAPSTONE.id,
      'Reviewed.',
      PASS_AT,
      REVIEWED_CONTEXT,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('without a passing capstone attempt');
  });

  it('refuses a capstone pass with only a failing capstone attempt', () => {
    const failed = capstoneAttempt({ correct: false });
    const record = withCapstoneAttempt(EMPTY, failed);
    expect(record.capstones['C01']?.passedAt).toBeNull();
    const result = markCapstonePassed(
      record,
      REVIEWED_CAPSTONE.id,
      'Reviewed.',
      PASS_AT,
      REVIEWED_CONTEXT,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('without a passing capstone attempt');
  });

  it('refuses a capstone pass with no evidence or evidence outside the raw limit', () => {
    const record = withCapstoneAttempt(EMPTY, capstoneAttempt());
    for (const evidence of [
      '   ',
      'x'.repeat(CAPSTONE_EVIDENCE_MAX + 1),
      ` ${'x'.repeat(CAPSTONE_EVIDENCE_MAX)} `,
    ]) {
      const result = markCapstonePassed(record, REVIEWED_CAPSTONE.id, evidence, PASS_AT, REVIEWED_CONTEXT);
      expect(result.ok).toBe(false);
    }
    // Exactly the schema limit is accepted.
    const exact = markCapstonePassed(
      record,
      REVIEWED_CAPSTONE.id,
      'x'.repeat(CAPSTONE_EVIDENCE_MAX),
      PASS_AT,
      REVIEWED_CONTEXT,
    );
    expect(exact.ok).toBe(true);
  });

  it('refuses a capstone pass dated before its passing capstone attempt', () => {
    const record = withCapstoneAttempt(EMPTY, capstoneAttempt());
    const result = markCapstonePassed(
      record,
      REVIEWED_CAPSTONE.id,
      'Reviewed.',
      '2026-12-11T10:01:00.000Z',
      REVIEWED_CONTEXT,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('before its passing capstone attempt');
  });

  it('refuses a capstone pass dated before a prerequisite pass', () => {
    const pilot = passM13(EMPTY);
    const record = withCapstoneAttempt(pilot, capstoneAttempt(), ADD_AT, PREREQ_CONTEXT);
    const result = markCapstonePassed(
      record,
      PREREQ_CAPSTONE.id,
      'Reviewed.',
      '2026-12-11T10:01:00.000Z',
      PREREQ_CONTEXT,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('was passed before prerequisite M13');
  });

  it('refuses a capstone attempt dated before a prerequisite pass', () => {
    const pilot = passM13(EMPTY);
    const early = capstoneAttempt({ at: '2026-12-11T10:01:00.000Z' });
    const record: ProgressRecord = {
      ...pilot,
      capstones: { C01: { passedAt: null, evidence: '', attempts: [early] } },
    };
    expect(
      progressImportProblems(record, PREREQ_CONTEXT, { allowPendingPass: true }),
    ).toContain('Capstone C01 has an attempt before prerequisite M13 passed.');
    expect(validateImportedProgress(record, PREREQ_CONTEXT).ok).toBe(false);
  });

  it('refuses a capstone pass dated before the record was created', () => {
    const base = withCapstoneAttempt(EMPTY, capstoneAttempt({ at: '2026-12-11T09:00:00.000Z' }));
    const attempts = base.capstones['C01']?.attempts ?? [];
    const forged: ProgressRecord = {
      ...base,
      updatedAt: '2026-12-11T10:05:00.000Z',
      capstones: {
        C01: { passedAt: '2026-12-11T09:30:00.000Z', evidence: 'Reviewed.', attempts },
      },
    };
    expect(progressImportProblems(forged, REVIEWED_CONTEXT)).toContain(
      'Capstone C01 was passed before the record was created.',
    );
    expect(validateImportedProgress(forged, REVIEWED_CONTEXT).ok).toBe(false);
    const transition = markCapstonePassed(
      base,
      REVIEWED_CAPSTONE.id,
      'Reviewed.',
      '2026-12-11T09:30:00.000Z',
      REVIEWED_CONTEXT,
    );
    expect(transition.ok).toBe(false);
  });

  it('refuses a pending passing capstone attempt outside the pass transition', () => {
    const pending = withCapstoneAttempt(EMPTY, capstoneAttempt());
    expect(progressImportProblems(pending, REVIEWED_CONTEXT)).toContain(
      'Capstone C01 has a passing capstone attempt but no pass record.',
    );
    expect(validateImportedProgress(pending, REVIEWED_CONTEXT).ok).toBe(false);
  });

  it('refuses copied module evidence in a capstone attempt history', () => {
    const pilot = passM13(EMPTY);
    const moduleEvidence = pilot.modules['M13']?.attempts[0];
    if (moduleEvidence === undefined) throw new Error('missing M13 attempt fixture');

    const copiedFromModule: ProgressRecord = {
      ...pilot,
      capstones: {
        C01: {
          passedAt: PASS_AT,
          evidence: 'Copied module attempt.',
          attempts: [moduleEvidence],
        },
      },
    };
    expect(progressImportProblems(copiedFromModule, PREREQ_CONTEXT).join(' ')).toContain(
      'C01.attempts.0 belongs to M13, not C01.',
    );
    expect(validateImportedProgress(copiedFromModule, PREREQ_CONTEXT).ok).toBe(false);
    const transition = markCapstonePassed(
      copiedFromModule,
      PREREQ_CAPSTONE.id,
      'Copied module attempt.',
      PASS_AT,
      PREREQ_CONTEXT,
    );
    expect(transition.ok).toBe(false);

    // Relabeling the copied attempt as C01 does not fit the reviewed C01 capstone parts.
    const copiedParts: ProgressRecord = {
      ...pilot,
      capstones: {
        C01: {
          passedAt: PASS_AT,
          evidence: 'Copied module attempt.',
          attempts: [{ ...moduleEvidence, assessmentId: 'C01' }],
        },
      },
    };
    const copiedProblems = progressImportProblems(copiedParts, PREREQ_CONTEXT).join(' ');
    expect(copiedProblems).toContain(
      'does not score the five parts of the reviewed C01 capstone assessment',
    );
    expect(validateImportedProgress(copiedParts, PREREQ_CONTEXT).ok).toBe(false);
    expect(
      markCapstonePassed(
        copiedParts,
        PREREQ_CAPSTONE.id,
        'Copied module attempt.',
        PASS_AT,
        PREREQ_CONTEXT,
      ).ok,
    ).toBe(false);
  });

  it('refuses a capstone pass on an invalid candidate record', () => {
    const badShape = { ...EMPTY, language: 'fr' } as unknown as ProgressRecord;
    const shapeResult = markCapstonePassed(badShape, REVIEWED_CAPSTONE.id, 'Reviewed.', PASS_AT, REVIEWED_CONTEXT);
    expect(shapeResult.ok).toBe(false);
    if (!shapeResult.ok) expect(shapeResult.error).toContain('Invalid progress record at language');

    const badContext = {
      ...REVIEWED_CONTEXT,
      capstoneAssessments: [{ ...CAPSTONE_ASSESSMENT, status: 'draft' as const }],
    };
    const draft = markCapstonePassed(
      EMPTY,
      REVIEWED_CAPSTONE.id,
      'Reviewed.',
      PASS_AT,
      badContext,
    );
    expect(draft.ok).toBe(false);
    if (!draft.ok) expect(draft.error).toContain('no reviewed capstone assessment');
  });

  it('refuses a pass with no reviewed capstone assessment in the context', () => {
    const noAssessmentContext: ProgressImportContext = {
      ...BASE_CONTEXT,
      capstones: CAPSTONES.map((item) =>
        item.id === REVIEWED_CAPSTONE.id ? REVIEWED_CAPSTONE : item,
      ),
    };
    const result = markCapstonePassed(
      EMPTY,
      REVIEWED_CAPSTONE.id,
      'Reviewed.',
      PASS_AT,
      noAssessmentContext,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('Capstone C01 has no reviewed capstone assessment.');
  });

  it('refuses a reviewed capstone before its prerequisites pass', () => {
    const reviewedContext = {
      ...BASE_CONTEXT,
      capstoneAssessments: [CAPSTONE_ASSESSMENT],
    };
    expect(capstoneMissingPrerequisites(EMPTY, REAL_C01)).toEqual(['M13', 'M14']);
    const locked = markCapstonePassed(EMPTY, REAL_C01.id, 'Reviewed.', PASS_AT, reviewedContext);
    expect(locked.ok).toBe(false);
    if (!locked.ok) {
      expect(locked.error).toContain('needs these prerequisites passed first: M13, M14.');
    }

    const forgedPrerequisites: ProgressRecord = {
      ...EMPTY,
      modules: {
        M13: { lessonsCompleted: ['M13.L1', 'M13.L2'], passedAt: NOW, attempts: [] },
        M14: { lessonsCompleted: ['M14.L1', 'M14.L2'], passedAt: NOW, attempts: [] },
      },
    };
    expect(capstoneMissingPrerequisites(forgedPrerequisites, REAL_C01)).toEqual([]);
    const forged = markCapstonePassed(
      forgedPrerequisites,
      REAL_C01.id,
      'Reviewed.',
      PASS_AT,
      reviewedContext,
    );
    expect(forged.ok).toBe(false);
    if (!forged.ok) expect(forged.error).toContain('no reviewed assessment');
  });
});

describe('progress schema with runs and capstones', () => {
  it('migrates a version 2 record with empty run records', () => {
    const text = JSON.stringify({
      schemaVersion: 2,
      courseRevision: COURSE_REVISION,
      language: 'en',
      theme: 'dark',
      modules: {},
      createdAt: NOW,
      updatedAt: NOW,
    });
    const parsed = parseProgressText(text);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
    expect(parsed.record.archived).toEqual([]);
    expect(parsed.record.runs).toEqual([]);
    expect(parsed.record.activeRunId).toBeNull();
    expect(parsed.record.runAttempts).toEqual([]);
    expect(parsed.record.capstones).toEqual({});
  });

  it('still migrates a version 1 record', () => {
    const text = JSON.stringify({
      schemaVersion: 1,
      courseRevision: COURSE_REVISION,
      language: 'es',
      theme: 'light',
      modules: { M01: { lessonsCompleted: ['M01.L1'], passedAt: null } },
      createdAt: NOW,
      updatedAt: NOW,
    });
    const parsed = parseProgressText(text);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.modules['M01']?.attempts).toEqual([]);
    expect(parsed.record.runs).toEqual([]);
    expect(parsed.record.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
    expect(parsed.record.archived).toEqual([]);
  });

  it('migrates a version 3 capstone pass without inventing attempts, so the gate rejects it', () => {
    const text = JSON.stringify({
      schemaVersion: 3,
      courseRevision: COURSE_REVISION,
      language: 'en',
      theme: 'dark',
      modules: {},
      activeRunId: null,
      runs: [],
      chapterCycles: [],
      runAttempts: [],
      capstones: { C01: { passedAt: NOW, evidence: 'Legacy forged pass.' } },
      createdAt: NOW,
      updatedAt: NOW,
    });
    const parsed = parseProgressText(text);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
    expect(parsed.record.archived).toEqual([]);
    expect(parsed.record.capstones['C01']).toEqual({
      passedAt: NOW,
      evidence: 'Legacy forged pass.',
      attempts: [],
    });
    const checked = validateImportedProgress(parsed.record, REVIEWED_CONTEXT);
    expect(checked.ok).toBe(false);
    if (!checked.ok) expect(checked.error).toContain('without a passing capstone attempt');
  });

  it('round-trips a run and a capstone attempt and pass', () => {
    const started = startRun({
      id: makeRunId(1),
      seed: '00112233445566778899aabbccddeeff',
      courseRevision: COURSE_REVISION,
      at: NOW,
    });
    if (!started.ok) throw new Error(started.error);
    const withRun = addRun(EMPTY, started.value, NOW, REVIEWED_CONTEXT);
    if (!withRun.ok) throw new Error(withRun.error);

    const attempt = capstoneAttempt();
    const withAttempt = withCapstoneAttempt(withRun.record, attempt);
    const passed = markCapstonePassed(withAttempt, REVIEWED_CAPSTONE.id, 'Reviewed.', PASS_AT, REVIEWED_CONTEXT);
    if (!passed.ok) throw new Error(passed.error);

    const parsed = parseProgressText(serializeProgress(passed.record));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.runs[0]).toEqual(started.value);
    const stored = parsed.record.capstones['C01'];
    expect(stored).toEqual({
      passedAt: PASS_AT,
      evidence: 'Reviewed.',
      attempts: [attempt],
    });
    expect(validateImportedProgress(parsed.record, REVIEWED_CONTEXT).ok).toBe(true);
  });

  it('rejects a capstone key that is not a capstone id and bad capstone shape', () => {
    const valid = withCapstoneAttempt(EMPTY, capstoneAttempt());
    const badKey = {
      ...valid,
      capstones: { 'not-a-capstone': valid.capstones['C01'] },
    };
    expect(parseProgressText(JSON.stringify(badKey)).ok).toBe(false);

    const tooLong = {
      ...valid,
      capstones: {
        C01: { passedAt: PASS_AT, evidence: 'x'.repeat(CAPSTONE_EVIDENCE_MAX + 1), attempts: [] },
      },
    };
    expect(parseProgressText(JSON.stringify(tooLong)).ok).toBe(false);
    const padded = {
      ...valid,
      capstones: {
        C01: {
          passedAt: PASS_AT,
          evidence: ` ${'x'.repeat(CAPSTONE_EVIDENCE_MAX)} `,
          attempts: [],
        },
      },
    };
    expect(parseProgressText(JSON.stringify(padded)).ok).toBe(false);
  });
});
