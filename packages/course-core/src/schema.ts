/**
 * Runtime schema for imported progress files. Strict: unknown keys are rejected.
 * The same shape is used for stored records and for user-imported JSON.
 *
 * Schema version 2 adds the attempt history per module. A stored or imported version 1 file
 * migrates on read: every module gains an empty `attempts` list and nothing else changes.
 */

import { z } from 'zod';
import {
  MAX_ATTEMPTS,
  MAX_CRITICAL_ERROR_LENGTH,
  MAX_EVIDENCE_LENGTH,
} from './grading.ts';
import { PROGRESS_SCHEMA_VERSION, type ProgressRecord } from './progress.ts';

export const MAX_IMPORT_BYTES = 256_000;
/** The engine allows three attempts, so a record with a fourth is not a record this app writes. */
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
    variant: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    hintsUsed: z.number().int().min(0).max(999),
    scores: z.array(partScoreSchema).length(5),
    criticalErrors: z.array(z.string().max(MAX_CRITICAL_ERROR_LENGTH)).max(20),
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

export const progressRecordSchema = z
  .object({
    schemaVersion: z.literal(PROGRESS_SCHEMA_VERSION),
    courseRevision: z.string().min(1).max(32),
    language: z.enum(['en', 'es']),
    theme: z.enum(['dark', 'light']),
    modules: z.record(z.string().min(1).max(16), moduleProgressSchema),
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

export function parseProgressText(text: string): ParseResult {
  if (text.length > MAX_IMPORT_BYTES) {
    return { ok: false, error: 'File is too large. The limit is 256 kB.' };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text) as unknown;
  } catch {
    return { ok: false, error: 'File is not valid JSON.' };
  }

  if (readVersion(raw) === 1) {
    const parsed = versionOneRecordSchema.safeParse(raw);
    if (!parsed.success) return rejected(parsed.error);

    const modules: Record<string, ProgressRecord['modules'][string]> = {};
    for (const [moduleId, module] of Object.entries(parsed.data.modules)) {
      modules[moduleId] = { ...module, attempts: [] };
    }
    return {
      ok: true,
      record: { ...parsed.data, schemaVersion: PROGRESS_SCHEMA_VERSION, modules },
    };
  }

  const parsed = progressRecordSchema.safeParse(raw);
  if (!parsed.success) return rejected(parsed.error);
  return { ok: true, record: parsed.data };
}

export function serializeProgress(record: ProgressRecord): string {
  return `${JSON.stringify(record, null, 2)}\n`;
}
