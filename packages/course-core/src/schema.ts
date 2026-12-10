/**
 * Runtime schema for imported progress files. Strict: unknown keys are rejected.
 * The same shape is used for stored records and for user-imported JSON.
 */

import { z } from 'zod';
import { PROGRESS_SCHEMA_VERSION, type ProgressRecord } from './progress.ts';

export const MAX_IMPORT_BYTES = 256_000;

const moduleProgressSchema = z
  .object({
    lessonsCompleted: z.array(z.string().min(1).max(64)).max(500),
    passedAt: z.string().min(1).max(40).nullable(),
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

export type ParseResult =
  | { readonly ok: true; readonly record: ProgressRecord }
  | { readonly ok: false; readonly error: string };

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

  const parsed = progressRecordSchema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const where = first === undefined ? 'unknown' : first.path.join('.') || 'root';
    const message = first === undefined ? 'invalid shape' : first.message;
    return { ok: false, error: `Progress file rejected at ${where}: ${message}.` };
  }

  return { ok: true, record: parsed.data };
}

export function serializeProgress(record: ProgressRecord): string {
  return `${JSON.stringify(record, null, 2)}\n`;
}
