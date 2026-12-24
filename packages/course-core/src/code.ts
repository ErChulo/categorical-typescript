/**
 * Learner code drafts and the export file (ADR 0011 §6, OI-033).
 *
 * A draft is the learner's own text. It belongs to one exercise and keeps the language and
 * kind the exercise declared. This module only stores it; the check reads it in `exercise.ts`
 * and never changes the text.
 *
 * The export carries the progress record and every draft in one file. The reader also accepts
 * a bare progress record, so a file exported before drafts existed still imports.
 *
 * Pure: no browser, no storage, no clock. The caller supplies `updatedAt`.
 */

import { z } from 'zod';
import {
  BLOCK_KINDS,
  BLOCK_LANGUAGES,
  isAllowedBlockPair,
  type BlockKind,
  type BlockLanguage,
} from './content.ts';
import type { ProgressRecord } from './progress.ts';
import { CAPSTONE_EVIDENCE_MAX } from './curriculum.ts';
import { parseProgressText } from './schema.ts';

export const CODE_SCHEMA_VERSION = 1;
export const EXPORT_FORMAT = 'categorical-typescript-export';
export const EXPORT_FORMAT_VERSION = 1;
/** One exercise draft is small; 4000 characters matches one lesson block. */
export const MAX_DRAFT_LENGTH = 4000;
/** A capstone project draft can hold a larger source file. */
export const MAX_CAPSTONE_PROJECT_LENGTH = 20_000;
const MAX_DRAFTS = 200;
const EXERCISE_ID = /^M\d{2}\.L[1-9]\d?\.E[1-9]\d?$/;
const CAPSTONE_DRAFT_ID = /^([CD]\d{2})\.(PROJECT|NOTES)$/;
/** The answers of one open attempt, before the learner sends them. */
const ANSWERS_DRAFT_ID = /^[MCD]\d{2}\.ANSWERS$/;
const DRAFT_ID =
  /^(?:M\d{2}\.(?:L[1-9]\d?\.E[1-9]\d?|ANSWERS)|[CD]\d{2}\.(?:PROJECT|NOTES|ANSWERS))$/;

const draftSchema = z
  .object({
    id: z.string().regex(DRAFT_ID, 'Draft id must look like M01.L2.E1 or C01.PROJECT.'),
    text: z.string().max(MAX_CAPSTONE_PROJECT_LENGTH),
    language: z.enum(BLOCK_LANGUAGES),
    kind: z.enum(BLOCK_KINDS),
    updatedAt: z.string().min(1).max(40),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (!isAllowedBlockPair(value.language, value.kind)) {
      ctx.addIssue({ code: 'custom', path: ['language'], message: 'The language and the kind do not match.' });
      return;
    }
    const capstone = CAPSTONE_DRAFT_ID.exec(value.id);
    if (capstone !== null) {
      const part = capstone[2];
      const expectedLanguage = part === 'PROJECT' ? 'typescript' : 'text';
      const expectedKind = part === 'PROJECT' ? 'code' : 'output';
      if (value.language !== expectedLanguage || value.kind !== expectedKind) {
        ctx.addIssue({
          code: 'custom',
          path: ['language'],
          message: `A capstone ${part} draft uses ${expectedLanguage}/${expectedKind}.`,
        });
      }
      if (part === 'NOTES' && value.text.length > CAPSTONE_EVIDENCE_MAX) {
        ctx.addIssue({
          code: 'custom',
          path: ['text'],
          message: `A capstone NOTES draft holds at most ${CAPSTONE_EVIDENCE_MAX} characters.`,
        });
      }
      return;
    }
    if (ANSWERS_DRAFT_ID.test(value.id) && (value.language !== 'text' || value.kind !== 'output')) {
      ctx.addIssue({
        code: 'custom',
        path: ['language'],
        message: 'An ANSWERS draft uses text/output.',
      });
      return;
    }
    if (EXERCISE_ID.test(value.id) && value.text.length > MAX_DRAFT_LENGTH) {
      ctx.addIssue({
        code: 'custom',
        path: ['text'],
        message: `An exercise draft holds at most ${MAX_DRAFT_LENGTH} characters.`,
      });
    }
  });

const setSchema = z
  .object({
    schemaVersion: z.literal(CODE_SCHEMA_VERSION),
    drafts: z.array(draftSchema).max(MAX_DRAFTS),
  })
  .strict();

export type CodeDraft = z.infer<typeof draftSchema>;
export type CodeDraftSet = z.infer<typeof setSchema>;

export type CodeParseResult =
  | { readonly ok: true; readonly set: CodeDraftSet }
  | { readonly ok: false; readonly error: string };

export function emptyCodeDrafts(): CodeDraftSet {
  return { schemaVersion: CODE_SCHEMA_VERSION, drafts: [] };
}

function rejected(error: z.ZodError): CodeParseResult {
  const first = error.issues[0];
  const where = first === undefined ? 'root' : first.path.join('.') || 'root';
  const message = first === undefined ? 'invalid shape' : first.message;
  return { ok: false, error: `Stored code rejected at ${where}: ${message}.` };
}

export function parseCodeDrafts(raw: unknown): CodeParseResult {
  const parsed = setSchema.safeParse(raw);
  if (!parsed.success) return rejected(parsed.error);

  const seen = new Set<string>();
  for (const draft of parsed.data.drafts) {
    if (seen.has(draft.id)) {
      return { ok: false, error: `Stored code has two drafts for ${draft.id}.` };
    }
    seen.add(draft.id);
  }
  return { ok: true, set: parsed.data };
}

export function parseCodeDraftsText(text: string): CodeParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text) as unknown;
  } catch {
    return { ok: false, error: 'Stored code is not valid JSON.' };
  }
  return parseCodeDrafts(raw);
}

/** Add or replace one draft. The list stays sorted by id, so the stored bytes are stable. */
export function upsertCodeDraft(set: CodeDraftSet, draft: CodeDraft): CodeDraftSet {
  const others = set.drafts.filter((item) => item.id !== draft.id);
  return {
    ...set,
    drafts: [...others, draft].sort((left, right) => left.id.localeCompare(right.id)),
  };
}

export function removeCodeDraft(set: CodeDraftSet, id: string): CodeDraftSet {
  return { ...set, drafts: set.drafts.filter((item) => item.id !== id) };
}

export function findCodeDraft(set: CodeDraftSet, id: string): CodeDraft | undefined {
  return set.drafts.find((item) => item.id === id);
}

export function draftFor(
  id: string,
  text: string,
  language: BlockLanguage,
  kind: BlockKind,
  updatedAt: string,
): CodeDraft {
  return { id, text, language, kind, updatedAt };
}

export interface AppExport {
  readonly format: typeof EXPORT_FORMAT;
  readonly formatVersion: typeof EXPORT_FORMAT_VERSION;
  readonly progress: ProgressRecord;
  readonly code: CodeDraftSet;
}

export function buildExport(progress: ProgressRecord, code: CodeDraftSet): AppExport {
  return { format: EXPORT_FORMAT, formatVersion: EXPORT_FORMAT_VERSION, progress, code };
}

export type ImportResult =
  | { readonly ok: true; readonly progress: ProgressRecord; readonly code: CodeDraftSet }
  | { readonly ok: false; readonly error: string };

/** Read an export file, or a bare progress record from before drafts existed. */
export function parseAppImport(text: string): ImportResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text) as unknown;
  } catch {
    return { ok: false, error: 'File is not valid JSON.' };
  }

  const bundle =
    typeof raw === 'object' && raw !== null && (raw as { format?: unknown }).format === EXPORT_FORMAT;
  if (!bundle) {
    const parsed = parseProgressText(text);
    if (!parsed.ok) return { ok: false, error: parsed.error };
    return { ok: true, progress: parsed.record, code: emptyCodeDrafts() };
  }

  const record = raw as Record<string, unknown>;
  if (record.formatVersion !== EXPORT_FORMAT_VERSION) {
    return { ok: false, error: `Export version ${String(record.formatVersion)} is not supported.` };
  }

  const progress = parseProgressText(JSON.stringify(record.progress ?? null));
  if (!progress.ok) return { ok: false, error: progress.error };

  const code = parseCodeDrafts(record.code ?? emptyCodeDrafts());
  if (!code.ok) return { ok: false, error: code.error };

  return { ok: true, progress: progress.record, code: code.set };
}
