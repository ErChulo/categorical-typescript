/**
 * Runtime schema for imported progress files. Strict: unknown keys are rejected.
 * The same shape is used for stored records and for user-imported JSON.
 *
 * Schema version 2 adds the attempt history per module. A stored or imported version 1 file
 * migrates on read: every module gains an empty `attempts` list and nothing else changes.
 *
 * Schema version 3 adds course runs with their seeds, chapter cycles, run attempts with their
 * assignment snapshots, and capstone passes (AMD-012, AMD-013). Schema version 4 adds capstone
 * attempt history and nullable capstone passes; schema version 5 adds archived module and
 * capstone progress for chapter resets and course restarts; schema version 6 adds explicit
 * chapter and run ids to archived progress entries; schema version 7 adds waived prerequisites
 * and earlier practice; schema version 8 adds the theme `system` (ADR 0028); schema version 9
 * adds the missed and confirmed questions of an attempt (ADR 0031). A version 1 to 8
 * file migrates on read, so older progress still loads. A version 5 archive derives its chapter or
 * run id from the stored cycle or run dates once; later links read the explicit id. A legacy
 * capstone pass migrates with no attempts and is then rejected by the capstone gate, so a forged
 * old pass never becomes a valid pass.
 */

import { z } from 'zod';
import {
  MAX_ATTEMPTS,
  MAX_CRITICAL_ERROR_LENGTH,
  MAX_EVIDENCE_LENGTH,
} from './grading.ts';
import {
  courseRunSchema,
  chapterCycleSchema,
  runAttemptSchema,
  MAX_RUNS,
  MAX_CYCLES,
  MAX_RUN_ATTEMPTS,
} from './courseRun.ts';
import { CAPSTONE_EVIDENCE_MAX, COURSE_REVISION, EARLIER_REVISIONS } from './curriculum.ts';
import type { Attempt } from './grading.ts';
import type { ArchivedProgress, ModuleProgress, ProgressRecord } from './progress.ts';

export const PROGRESS_SCHEMA_VERSION = 9;
export const MAX_IMPORT_BYTES = 1_000_000;
/** Archived progress entries kept for chapter resets and course restarts. */
export const MAX_ARCHIVED_PROGRESS = 2;
/** Practice attempts kept for one module: the current and both archived histories. */
export const MAX_EARLIER_PRACTICE = MAX_ATTEMPTS * (1 + MAX_ARCHIVED_PROGRESS);
/** Three attempts of the earlier rule and the attempt that passes. */
export const MAX_ATTEMPTS_PER_MODULE = MAX_ATTEMPTS;

const GRADING_STATUSES = [
  'PASSED',
  'BELOW_THRESHOLD',
  'CRITICAL_ERROR',
  'MISSING_EVIDENCE',
] as const;

const partScoreSchema = z
  .object({
    part: z.string().min(1).max(64),
    points: z.number().int().min(0).max(20),
    evidence: z.string().max(MAX_EVIDENCE_LENGTH),
  })
  .strict();

const attemptSchema = z
  .object({
    assessmentId: z.string().min(1).max(16),
    at: z.string().min(1).max(40),
    variant: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    hintsUsed: z.number().int().min(0).max(999),
    scores: z.array(partScoreSchema).length(5),
    criticalErrors: z.array(z.string().max(MAX_CRITICAL_ERROR_LENGTH)).max(20),
    missed: z.array(z.string().min(1).max(64)).max(20).optional(),
    confirmed: z.array(z.string().min(1).max(64)).max(20).optional(),
    score: z.number().int().min(0).max(100),
    maxScore: z.number().int().min(0).max(100),
    status: z.enum(GRADING_STATUSES),
    passed: z.boolean(),
    reasons: z.array(z.string().max(1000)).max(20),
  })
  .strict();

const moduleProgressSchema = z
  .object({
    lessonsCompleted: z.array(z.string().min(1).max(64)).max(500),
    passedAt: z.string().min(1).max(40).nullable(),
    attempts: z.array(attemptSchema).max(MAX_ATTEMPTS_PER_MODULE),
  })
  .strict();

const capstoneProgressSchema = z
  .object({
    passedAt: z.string().min(1).max(40).nullable(),
    evidence: z.string().max(CAPSTONE_EVIDENCE_MAX),
    attempts: z.array(attemptSchema).max(MAX_ATTEMPTS_PER_MODULE),
  })
  .strict();

const runRecordShape = {
  activeRunId: z.string().min(1).max(32).nullable(),
  runs: z.array(courseRunSchema).max(MAX_RUNS),
  chapterCycles: z.array(chapterCycleSchema).max(MAX_CYCLES),
  runAttempts: z.array(runAttemptSchema).max(MAX_RUN_ATTEMPTS),
  capstones: z.record(z.string().regex(/^[A-Z]\d{2}$/), capstoneProgressSchema),
} as const;

const archivedProgressShape = {
  at: z.string().min(1).max(40),
  modules: z.record(z.string().min(1).max(16), moduleProgressSchema),
  capstones: z.record(z.string().regex(/^[A-Z]\d{2}$/), capstoneProgressSchema),
} as const;

const archivedProgressSchema = z.discriminatedUnion('kind', [
  z
    .object({
      kind: z.literal('chapter-reset'),
      chapterId: z.string().min(1).max(16),
      runId: z.null(),
      ...archivedProgressShape,
    })
    .strict(),
  z
    .object({
      kind: z.literal('course-restart'),
      chapterId: z.null(),
      runId: z.string().min(1).max(32),
      ...archivedProgressShape,
    })
    .strict(),
]);

const versionFiveArchivedProgressSchema = z
  .object({
    kind: z.enum(['chapter-reset', 'course-restart']),
    ...archivedProgressShape,
  })
  .strict();

const versionFourRecordSchema = z
  .object({
    schemaVersion: z.literal(4),
    courseRevision: z.string().min(1).max(32),
    language: z.enum(['en', 'es']),
    theme: z.enum(['dark', 'light']),
    modules: z.record(z.string().min(1).max(16), moduleProgressSchema),
    ...runRecordShape,
    createdAt: z.string().min(1).max(40),
    updatedAt: z.string().min(1).max(40),
  })
  .strict();

const versionFiveRecordSchema = z
  .object({
    schemaVersion: z.literal(5),
    courseRevision: z.string().min(1).max(32),
    language: z.enum(['en', 'es']),
    theme: z.enum(['dark', 'light']),
    modules: z.record(z.string().min(1).max(16), moduleProgressSchema),
    ...runRecordShape,
    archived: z.array(versionFiveArchivedProgressSchema).max(MAX_ARCHIVED_PROGRESS),
    createdAt: z.string().min(1).max(40),
    updatedAt: z.string().min(1).max(40),
  })
  .strict();

const versionSixRecordSchema = z
  .object({
    schemaVersion: z.literal(6),
    courseRevision: z.string().min(1).max(32),
    language: z.enum(['en', 'es']),
    theme: z.enum(['dark', 'light']),
    modules: z.record(z.string().min(1).max(16), moduleProgressSchema),
    ...runRecordShape,
    archived: z.array(archivedProgressSchema).max(MAX_ARCHIVED_PROGRESS),
    createdAt: z.string().min(1).max(40),
    updatedAt: z.string().min(1).max(40),
  })
  .strict();

const versionSevenRecordSchema = z
  .object({
    schemaVersion: z.literal(7),
    courseRevision: z.string().min(1).max(32),
    language: z.enum(['en', 'es']),
    theme: z.enum(['dark', 'light']),
    modules: z.record(z.string().min(1).max(16), moduleProgressSchema),
    ...runRecordShape,
    archived: z.array(archivedProgressSchema).max(MAX_ARCHIVED_PROGRESS),
    waivedPrerequisites: z.array(z.string().min(1).max(16)).max(100),
    earlierPractice: z.record(
      z.string().min(1).max(16),
      z.array(attemptSchema).max(MAX_EARLIER_PRACTICE),
    ),
    createdAt: z.string().min(1).max(40),
    updatedAt: z.string().min(1).max(40),
  })
  .strict();

export const progressRecordSchema = z
  .object({
    schemaVersion: z.literal(PROGRESS_SCHEMA_VERSION),
    courseRevision: z.string().min(1).max(32),
    language: z.enum(['en', 'es']),
    theme: z.enum(['system', 'dark', 'light']),
    modules: z.record(z.string().min(1).max(16), moduleProgressSchema),
    ...runRecordShape,
    archived: z.array(archivedProgressSchema).max(MAX_ARCHIVED_PROGRESS),
    waivedPrerequisites: z.array(z.string().min(1).max(16)).max(100),
    earlierPractice: z.record(
      z.string().min(1).max(16),
      z.array(attemptSchema).max(MAX_EARLIER_PRACTICE),
    ),
    createdAt: z.string().min(1).max(40),
    updatedAt: z.string().min(1).max(40),
  })
  .strict();

const versionTwoRecordSchema = z
  .object({
    schemaVersion: z.literal(2),
    courseRevision: z.string().min(1).max(32),
    language: z.enum(['en', 'es']),
    theme: z.enum(['dark', 'light']),
    modules: z.record(z.string().min(1).max(16), moduleProgressSchema),
    createdAt: z.string().min(1).max(40),
    updatedAt: z.string().min(1).max(40),
  })
  .strict();

const versionThreeCapstoneProgressSchema = z
  .object({
    passedAt: z.string().min(1).max(40),
    evidence: z.string().min(1).max(CAPSTONE_EVIDENCE_MAX),
  })
  .strict();

const versionThreeRecordSchema = z
  .object({
    schemaVersion: z.literal(3),
    courseRevision: z.string().min(1).max(32),
    language: z.enum(['en', 'es']),
    theme: z.enum(['dark', 'light']),
    modules: z.record(z.string().min(1).max(16), moduleProgressSchema),
    activeRunId: z.string().min(1).max(32).nullable(),
    runs: z.array(courseRunSchema).max(MAX_RUNS),
    chapterCycles: z.array(chapterCycleSchema).max(MAX_CYCLES),
    runAttempts: z.array(runAttemptSchema).max(MAX_RUN_ATTEMPTS),
    capstones: z.record(
      z.string().regex(/^[A-Z]\d{2}$/),
      versionThreeCapstoneProgressSchema,
    ),
    createdAt: z.string().min(1).max(40),
    updatedAt: z.string().min(1).max(40),
  })
  .strict();

const versionOneModuleSchema = z
  .object({
    lessonsCompleted: z.array(z.string().min(1).max(64)).max(500),
    passedAt: z.string().min(1).max(40).nullable(),
  })
  .strict();

const versionOneRecordSchema = z
  .object({
    schemaVersion: z.literal(1),
    courseRevision: z.string().min(1).max(32),
    language: z.enum(['en', 'es']),
    theme: z.enum(['dark', 'light']),
    modules: z.record(z.string().min(1).max(16), versionOneModuleSchema),
    createdAt: z.string().min(1).max(40),
    updatedAt: z.string().min(1).max(40),
  })
  .strict();

export type ParseResult =
  | { readonly ok: true; readonly record: ProgressRecord }
  | { readonly ok: false; readonly error: string };

function rejected(error: z.ZodError): ParseResult {
  const first = error.issues[0];
  const where = first === undefined ? 'unknown' : first.path.join('.') || 'root';
  const message = first === undefined ? 'invalid shape' : first.message;
  return { ok: false, error: `Progress file rejected at ${where}: ${message}.` };
}

function readVersion(raw: unknown): unknown {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  return (raw as { schemaVersion?: unknown }).schemaVersion;
}

function migratedChapterId(
  cycles: readonly {
    readonly chapterId: string;
    readonly startedAt: string;
    readonly resetAt: string | null;
  }[],
  modules: Readonly<Record<string, unknown>>,
  at: string,
): string | null {
  const candidates = [
    ...new Set(
      cycles
        .filter((cycle) => cycle.resetAt === at || cycle.startedAt === at)
        .map((cycle) => cycle.chapterId),
    ),
  ];
  if (candidates.length === 1) return candidates[0] ?? null;
  if (candidates.length > 1) {
    const withModules = candidates.filter((id) =>
      Object.prototype.hasOwnProperty.call(modules, id),
    );
    if (withModules.length === 1) return withModules[0] ?? null;
  }
  return null;
}

function migratedRunId(
  runs: readonly { readonly id: string; readonly archivedAt: string | null }[],
  at: string,
): string | null {
  const matches = runs.filter((run) => run.archivedAt === at);
  return matches.length === 1 ? (matches[0]?.id ?? null) : null;
}

/** Fields a record from before version 3 did not have, including the version 5 archive. */
function emptyRunRecord(): Pick<
  ProgressRecord,
  | 'activeRunId'
  | 'runs'
  | 'chapterCycles'
  | 'runAttempts'
  | 'capstones'
  | 'archived'
  | 'waivedPrerequisites'
  | 'earlierPractice'
> {
  return {
    activeRunId: null,
    runs: [],
    chapterCycles: [],
    runAttempts: [],
    capstones: {},
    archived: [],
    ...NO_WAIVERS,
  };
}

const NO_WAIVERS = { waivedPrerequisites: [], earlierPractice: {} } as const;

/** The five parts of the self-marked practice form that a module without an assessment had. */
const SELF_MARKED_PARTS = ['explain', 'inputs', 'steps', 'check', 'failure'];

const isSelfMarked = (attempt: Attempt): boolean =>
  attempt.scores.every((score) => SELF_MARKED_PARTS.includes(score.part));

/**
 * Move a record from an older course revision to this one. Lessons, passes and archives stay.
 * Self-marked practice moves to `earlierPractice`, because the module now has an assessment with
 * other parts. A module with work keeps the prerequisite rule of its old revision. A revision
 * that this course does not know stays as it is, and the validation then rejects it.
 */
export function migrateCourseRevision(record: ProgressRecord): ProgressRecord {
  const from = EARLIER_REVISIONS.findIndex((item) => item.revision === record.courseRevision);
  if (from === -1) return record;

  const waived = new Set(record.waivedPrerequisites);
  // Work that a chapter reset or a restart moved to the archive also started under the old rule.
  const worked = (id: string): boolean =>
    record.modules[id] !== undefined ||
    record.archived.some((entry) => entry.modules[id] !== undefined);
  for (const { gated } of EARLIER_REVISIONS.slice(from)) {
    for (const id of gated) if (worked(id)) waived.add(id);
  }

  const earlierPractice: Record<string, readonly Attempt[]> = { ...record.earlierPractice };
  const withoutPractice = (
    modules: Readonly<Record<string, ModuleProgress>>,
  ): Record<string, ModuleProgress> =>
    Object.fromEntries(
      Object.entries(modules).map(([id, module]) => {
        const practice = module.attempts.filter(isSelfMarked);
        if (practice.length === 0) return [id, module];
        earlierPractice[id] = [...(earlierPractice[id] ?? []), ...practice];
        return [
          id,
          { ...module, attempts: module.attempts.filter((attempt) => !isSelfMarked(attempt)) },
        ];
      }),
    );

  // Archives are older than the current history, so their practice comes first.
  const archived = record.archived.map((entry) => ({
    ...entry,
    modules: withoutPractice(entry.modules),
  }));
  const modules = withoutPractice(record.modules);
  return {
    ...record,
    courseRevision: COURSE_REVISION,
    modules,
    archived,
    runs: record.runs.map((run) =>
      run.courseRevision === record.courseRevision
        ? { ...run, courseRevision: COURSE_REVISION }
        : run,
    ),
    waivedPrerequisites: [...waived],
    earlierPractice,
  };
}

/** Read a stored or imported file: check its shape, then move it to the current versions. */
export function parseProgressText(text: string): ParseResult {
  const parsed = parseSchemaVersions(text);
  return parsed.ok ? { ok: true, record: migrateCourseRevision(parsed.record) } : parsed;
}

function parseSchemaVersions(text: string): ParseResult {
  if (text.length > MAX_IMPORT_BYTES) {
    return { ok: false, error: 'File is too large. The limit is 1 MB.' };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text) as unknown;
  } catch {
    return { ok: false, error: 'File is not valid JSON.' };
  }

  const version = readVersion(raw);

  if (version === 1) {
    const parsed = versionOneRecordSchema.safeParse(raw);
    if (!parsed.success) return rejected(parsed.error);

    const modules: Record<string, ProgressRecord['modules'][string]> = {};
    for (const [moduleId, module] of Object.entries(parsed.data.modules)) {
      modules[moduleId] = { ...module, attempts: [] };
    }
    return {
      ok: true,
      record: {
        ...parsed.data,
        schemaVersion: PROGRESS_SCHEMA_VERSION,
        modules,
        ...emptyRunRecord(),
      },
    };
  }

  if (version === 2) {
    const parsed = versionTwoRecordSchema.safeParse(raw);
    if (!parsed.success) return rejected(parsed.error);
    return {
      ok: true,
      record: {
        ...parsed.data,
        schemaVersion: PROGRESS_SCHEMA_VERSION,
        ...emptyRunRecord(),
      },
    };
  }

  if (version === 3) {
    const parsed = versionThreeRecordSchema.safeParse(raw);
    if (!parsed.success) return rejected(parsed.error);
    const capstones: Record<string, ProgressRecord['capstones'][string]> = {};
    for (const [capstoneId, entry] of Object.entries(parsed.data.capstones)) {
      capstones[capstoneId] = { passedAt: entry.passedAt, evidence: entry.evidence, attempts: [] };
    }
    return {
      ok: true,
      record: {
        ...parsed.data,
        schemaVersion: PROGRESS_SCHEMA_VERSION,
        capstones,
        archived: [],
        ...NO_WAIVERS,
      },
    };
  }

  if (version === 4) {
    const parsed = versionFourRecordSchema.safeParse(raw);
    if (!parsed.success) return rejected(parsed.error);
    return {
      ok: true,
      record: {
        ...parsed.data,
        schemaVersion: PROGRESS_SCHEMA_VERSION,
        archived: [],
        ...NO_WAIVERS,
      },
    };
  }

  if (version === 5) {
    const parsed = versionFiveRecordSchema.safeParse(raw);
    if (!parsed.success) return rejected(parsed.error);
    const archived: ArchivedProgress[] = [];
    for (const [index, entry] of parsed.data.archived.entries()) {
      if (entry.kind === 'chapter-reset') {
        const chapterId = migratedChapterId(parsed.data.chapterCycles, entry.modules, entry.at);
        if (chapterId === null) {
          return {
            ok: false,
            error: `Progress file rejected at archived.${index}: cannot match this chapter reset to one chapter.`,
          };
        }
        archived.push({ ...entry, kind: 'chapter-reset', chapterId, runId: null });
      } else {
        const runId = migratedRunId(parsed.data.runs, entry.at);
        if (runId === null) {
          return {
            ok: false,
            error: `Progress file rejected at archived.${index}: cannot match this course restart to one run.`,
          };
        }
        archived.push({ ...entry, kind: 'course-restart', chapterId: null, runId });
      }
    }
    return {
      ok: true,
      record: {
        ...parsed.data,
        schemaVersion: PROGRESS_SCHEMA_VERSION,
        archived,
        ...NO_WAIVERS,
      },
    };
  }

  if (version === 6) {
    const parsed = versionSixRecordSchema.safeParse(raw);
    if (!parsed.success) return rejected(parsed.error);
    return {
      ok: true,
      record: { ...parsed.data, schemaVersion: PROGRESS_SCHEMA_VERSION, ...NO_WAIVERS },
    };
  }

  if (version === 7) {
    const parsed = versionSevenRecordSchema.safeParse(raw);
    if (!parsed.success) return rejected(parsed.error);
    return { ok: true, record: { ...parsed.data, schemaVersion: PROGRESS_SCHEMA_VERSION } };
  }

  if (version === 8) {
    // Version 9 only adds two optional lists, so a version 8 record has the current shape.
    const parsed = progressRecordSchema.safeParse({
      ...(raw as Record<string, unknown>),
      schemaVersion: PROGRESS_SCHEMA_VERSION,
    });
    if (!parsed.success) return rejected(parsed.error);
    return { ok: true, record: parsed.data };
  }

  const parsed = progressRecordSchema.safeParse(raw);
  if (!parsed.success) return rejected(parsed.error);
  return { ok: true, record: parsed.data };
}

export function serializeProgress(record: ProgressRecord): string {
  return `${JSON.stringify(record, null, 2)}\n`;
}
