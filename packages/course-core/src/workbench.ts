/**
 * Requirements workbench model, pure.
 *
 * The workbench turns a rule written in prose into annotated terms and, later, into a model,
 * types and code (SPEC §6). This module holds the first two stages and their traceability
 * rule: an annotation is stale when its term is no longer in the requirement text, so a
 * changed rule shows which annotations to revisit instead of hiding the drift.
 *
 * No clock, no storage, no React. The caller passes the time as an ISO string.
 */

import { z } from 'zod';

export const WORKBENCH_SCHEMA_VERSION = 1;

/** Caps keep one stored project small and the file portable. */
export const MAX_TITLE_LENGTH = 120;
export const MAX_REQUIREMENT_LENGTH = 8000;
export const MAX_NOTE_LENGTH = 500;
export const MAX_ANNOTATIONS = 100;
export const MAX_TERM_LENGTH = 80;
export const MAX_WORKBENCH_BYTES = 256_000;

/** Fixed roles. A free-text role cannot be traced or counted, so the set is closed. */
export const ANNOTATION_ROLES = ['entity', 'attribute', 'value', 'predicate', 'rule'] as const;
export type AnnotationRole = (typeof ANNOTATION_ROLES)[number];

export interface Annotation {
  readonly id: string;
  readonly term: string;
  readonly role: AnnotationRole;
  readonly note: string;
}

export interface WorkbenchProject {
  readonly schemaVersion: number;
  readonly id: string;
  readonly title: string;
  readonly requirement: { readonly en: string; readonly es: string };
  readonly annotations: readonly Annotation[];
  readonly updatedAt: string;
}

export type WorkbenchUpdate =
  | { readonly ok: true; readonly project: WorkbenchProject }
  | { readonly ok: false; readonly error: string };

export type ParseWorkbenchResult =
  | { readonly ok: true; readonly project: WorkbenchProject }
  | { readonly ok: false; readonly error: string };

/** The two requirement texts are mirrored, so the type stays local and cannot clash with progress. */
export type RequirementLanguage = 'en' | 'es';

export function createWorkbenchProject(id: string, now: string): WorkbenchProject {
  return {
    schemaVersion: WORKBENCH_SCHEMA_VERSION,
    id,
    title: '',
    requirement: { en: '', es: '' },
    annotations: [],
    updatedAt: now,
  };
}

export function setTitle(project: WorkbenchProject, title: string, now: string): WorkbenchProject {
  return {
    ...project,
    title: title.trim().slice(0, MAX_TITLE_LENGTH),
    updatedAt: now,
  };
}

export function setRequirement(
  project: WorkbenchProject,
  language: RequirementLanguage,
  text: string,
  now: string,
): WorkbenchProject {
  return {
    ...project,
    requirement: {
      ...project.requirement,
      [language]: text.slice(0, MAX_REQUIREMENT_LENGTH),
    },
    updatedAt: now,
  };
}

export function addAnnotation(
  project: WorkbenchProject,
  input: { readonly term: string; readonly role: AnnotationRole; readonly note?: string },
  id: string,
  now: string,
): WorkbenchUpdate {
  const term = input.term.trim();
  if (term === '') return { ok: false, error: 'The term is empty.' };
  if (term.length > MAX_TERM_LENGTH) {
    return { ok: false, error: `The term is longer than ${MAX_TERM_LENGTH} characters.` };
  }
  if (!ANNOTATION_ROLES.includes(input.role)) {
    return { ok: false, error: `Unknown role ${String(input.role)}.` };
  }
  if (project.annotations.length >= MAX_ANNOTATIONS) {
    return {
      ok: false,
      error: `The project has the maximum of ${MAX_ANNOTATIONS} annotations.`,
    };
  }

  const lowered = term.toLowerCase();
  if (project.annotations.some((item) => item.term.toLowerCase() === lowered)) {
    return { ok: false, error: `The term ${term} is already annotated.` };
  }

  const note = (input.note ?? '').trim().slice(0, MAX_NOTE_LENGTH);
  return {
    ok: true,
    project: {
      ...project,
      annotations: [...project.annotations, { id, term, role: input.role, note }],
      updatedAt: now,
    },
  };
}

export function removeAnnotation(
  project: WorkbenchProject,
  id: string,
  now: string,
): WorkbenchProject {
  return {
    ...project,
    annotations: project.annotations.filter((item) => item.id !== id),
    updatedAt: now,
  };
}

/**
 * An annotation is stale when no requirement text still contains its term. A term found in one
 * language is kept, because the two texts use different words for the same idea; a single term
 * field cannot match both. The list then holds only work that a change made necessary.
 */
export function staleAnnotations(
  project: WorkbenchProject,
): readonly {
  readonly id: string;
  readonly term: string;
  readonly missing: readonly RequirementLanguage[];
}[] {
  const stale: { id: string; term: string; missing: RequirementLanguage[] }[] = [];
  const languages = ['en', 'es'] as const;

  for (const annotation of project.annotations) {
    const term = annotation.term.toLowerCase();
    const present = languages.some((language) =>
      project.requirement[language].toLowerCase().includes(term),
    );
    if (!present) stale.push({ id: annotation.id, term: annotation.term, missing: [...languages] });
  }

  return stale;
}

const annotationSchema = z
  .object({
    id: z.string().min(1).max(64),
    term: z.string().min(1).max(MAX_TERM_LENGTH),
    role: z.enum(ANNOTATION_ROLES),
    note: z.string().max(MAX_NOTE_LENGTH),
  })
  .strict();

const projectSchema = z
  .object({
    schemaVersion: z.literal(WORKBENCH_SCHEMA_VERSION),
    id: z.string().min(1).max(64),
    title: z.string().max(MAX_TITLE_LENGTH),
    requirement: z
      .object({
        en: z.string().max(MAX_REQUIREMENT_LENGTH),
        es: z.string().max(MAX_REQUIREMENT_LENGTH),
      })
      .strict(),
    annotations: z.array(annotationSchema).max(MAX_ANNOTATIONS),
    updatedAt: z.string().min(1).max(40),
  })
  .strict();

/**
 * Parse a stored or imported project. Strict, like the progress file: a typo fails with the
 * field path rather than dropping text. Two annotations cannot share an id, because the page
 * uses the id as its list key and as the target of a removal.
 */
export function parseWorkbenchText(text: string): ParseWorkbenchResult {
  if (text.length > MAX_WORKBENCH_BYTES) {
    return { ok: false, error: 'Project file is too large. The limit is 256 kB.' };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text) as unknown;
  } catch {
    return { ok: false, error: 'Project file is not valid JSON.' };
  }

  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const where = first === undefined ? 'unknown' : first.path.join('.') || 'root';
    const message = first === undefined ? 'invalid shape' : first.message;
    return { ok: false, error: `Project file rejected at ${where}: ${message}.` };
  }

  const project = parsed.data;
  if (!Number.isFinite(Date.parse(project.updatedAt))) {
    return { ok: false, error: 'Project file rejected at updatedAt: the date is not ISO.' };
  }

  const ids = new Set(project.annotations.map((item) => item.id));
  if (ids.size !== project.annotations.length) {
    return { ok: false, error: 'Project file rejected at annotations: two annotations share an id.' };
  }

  return { ok: true, project };
}
