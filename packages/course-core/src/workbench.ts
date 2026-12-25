/**
 * Requirements workbench model, pure.
 *
 * The workbench turns a rule written in prose into annotated terms, typed predicates and
 * then into a model, types, code and tests (SPEC §6). This module holds the project and the
 * rules of the first three stages; `workbenchModel.ts` holds the parts of the other stages:
 * - an annotation is stale when its term is no longer in the requirement text;
 * - a predicate reads inputs from attribute annotations and is named by a predicate or rule
 *   annotation;
 * - removing an annotation that a predicate still reads is refused, so stored work never
 *   holds a dangling reference;
 * - removing an input removes its conditions, because a condition without a typed input is
 *   not evaluable.
 *
 * The generated TypeScript is a preview of the guard that the stored predicate describes.
 * A test-only fixture compiles and runs it with the pinned TypeScript compiler. The page can
 * compile it too, when the learner loads the compiler (ADR 0030). One finite sample case is evidence for that
 * case only.
 *
 * Every project rule lives in one validator, `validateWorkbenchProject`. Every mutator,
 * `parseWorkbenchText`, `projectProblems` and the preview generator call it, so an accepted
 * edit always reloads and one rule set serves every path. Update mutators pass their target
 * predicate id so the same validator rejects a missing target.
 *
 * No clock, no storage, no React. The caller passes the time as an ISO string.
 */

import {
  EMPTY_MODEL,
  MODEL_KEYS,
  readModelParts,
  type ModelArrow,
  type ModelEquation,
  type ModelObject,
  type ModelParts,
  type PredicateCase,
} from './workbenchModel.ts';

export const WORKBENCH_SCHEMA_VERSION = 3;

/** Caps keep one stored project small and the file portable. */
export const MAX_TITLE_LENGTH = 120;
export const MAX_REQUIREMENT_LENGTH = 8000;
export const MAX_NOTE_LENGTH = 500;
export const MAX_ANNOTATIONS = 100;
export const MAX_TERM_LENGTH = 80;
export const MAX_PREDICATES = 20;
export const MAX_INPUTS_PER_PREDICATE = 10;
export const MAX_CONDITIONS_PER_PREDICATE = 20;
export const MAX_LITERAL_LENGTH = 120;
export const MAX_IDENTIFIER_LENGTH = 48;
export const MAX_WORKBENCH_BYTES = 2_000_000;

/** Fixed roles. A free-text role cannot be traced or counted, so the set is closed. */
export const ANNOTATION_ROLES = ['entity', 'attribute', 'value', 'predicate', 'rule'] as const;
export type AnnotationRole = (typeof ANNOTATION_ROLES)[number];

export const PREDICATE_VALUE_TYPES = ['number', 'string', 'boolean'] as const;
export type PredicateValueType = (typeof PREDICATE_VALUE_TYPES)[number];

export const PREDICATE_OPERATORS = ['eq', 'ne', 'lt', 'lte', 'gt', 'gte', 'contains'] as const;
export type PredicateOperator = (typeof PREDICATE_OPERATORS)[number];

export const PREDICATE_COMBINATORS = ['all', 'any'] as const;
export type PredicateCombinator = (typeof PREDICATE_COMBINATORS)[number];

/** The symbols and method names for the stored operators. */
export const PREDICATE_OPERATOR_SYMBOLS: Readonly<Record<PredicateOperator, string>> = {
  eq: '===',
  ne: '!==',
  lt: '<',
  lte: '<=',
  gt: '>',
  gte: '>=',
  contains: 'includes',
};

export interface Annotation {
  readonly id: string;
  readonly term: string;
  readonly role: AnnotationRole;
  readonly note: string;
}

export interface PredicateInput {
  readonly id: string;
  /** The attribute annotation this input reads. Traceability stays in the project. */
  readonly annotationId: string;
  /** A lower-camel TypeScript field name. */
  readonly name: string;
  readonly type: PredicateValueType;
}

export interface PredicateCondition {
  readonly id: string;
  readonly inputId: string;
  readonly operator: PredicateOperator;
  readonly value: string;
}

export interface PredicateDefinition {
  readonly id: string;
  /** The predicate or rule annotation that names this predicate. */
  readonly annotationId: string;
  /** A lower-camel TypeScript function name. */
  readonly name: string;
  readonly inputs: readonly PredicateInput[];
  readonly conditions: readonly PredicateCondition[];
  readonly combinator: PredicateCombinator;
}

export interface WorkbenchProject extends Readonly<ModelParts> {
  readonly schemaVersion: number;
  readonly id: string;
  readonly title: string;
  readonly requirement: { readonly en: string; readonly es: string };
  readonly annotations: readonly Annotation[];
  readonly predicates: readonly PredicateDefinition[];
  readonly updatedAt: string;
}

export type WorkbenchUpdate =
  | { readonly ok: true; readonly project: WorkbenchProject }
  | { readonly ok: false; readonly error: string };

export interface WorkbenchIssue {
  /** Dot path of the first invalid field, or null for a file-level error. */
  readonly path: string | null;
  readonly message: string;
}

export type WorkbenchValidation =
  | { readonly ok: true; readonly project: WorkbenchProject }
  | { readonly ok: false; readonly issue: WorkbenchIssue };

/** Update-time options; file parsing and preview validation pass none. */
export interface WorkbenchValidationOptions {
  /** When set, the validated project must contain a predicate with this id. */
  readonly predicateId?: string;
}

export type ParseWorkbenchResult =
  | { readonly ok: true; readonly project: WorkbenchProject }
  | { readonly ok: false; readonly error: string };

export type PredicateScalar = string | number | boolean;

export type PredicateEvaluation =
  | { readonly ok: true; readonly value: boolean }
  | {
      readonly ok: false;
      readonly reason: 'incomplete' | 'missing-input' | 'invalid-input' | 'invalid-condition';
      readonly inputId?: string;
    };

/** The two requirement texts are mirrored, so the type stays local and cannot clash with progress. */
export type RequirementLanguage = 'en' | 'es';

const TS_RESERVED_WORDS = new Set([
  'arguments',
  'as',
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'eval',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'from',
  'function',
  'if',
  'implements',
  'import',
  'in',
  'instanceof',
  'interface',
  'let',
  'new',
  'null',
  'of',
  'package',
  'private',
  'protected',
  'public',
  'return',
  'static',
  'super',
  'switch',
  'this',
  'throw',
  'true',
  'try',
  'type',
  'typeof',
  'undefined',
  'var',
  'void',
  'while',
  'with',
  'yield',
]);

/** True when the text is a lower-camel ASCII identifier that generated code can use. */
export function isTypeScriptIdentifier(value: string): boolean {
  return (
    value.length >= 1 &&
    value.length <= MAX_IDENTIFIER_LENGTH &&
    /^[a-z][A-Za-z0-9]*$/.test(value) &&
    !TS_RESERVED_WORDS.has(value)
  );
}

/**
 * Suggest a lower-camel ASCII identifier from an annotated term. The caller may edit it:
 * the suggestion keeps accented letters readable and prefixes reserved words or digits.
 */
export function identifierFromTerm(term: string): string {
  const ascii = term.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const words = ascii.split(/[^A-Za-z0-9]+/).filter((word) => word !== '');
  let name = words
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index === 0) return lower;
      return `${lower.charAt(0).toUpperCase()}${lower.slice(1)}`;
    })
    .join('');
  if (name === '') name = 'predicate';
  if (/^[0-9]/.test(name)) name = `value${name.charAt(0).toUpperCase()}${name.slice(1)}`;
  if (TS_RESERVED_WORDS.has(name)) {
    name = `value${name.charAt(0).toUpperCase()}${name.slice(1)}`;
  }
  return name.slice(0, MAX_IDENTIFIER_LENGTH);
}

/** Operators a stored condition may use with this input type. */
export function operatorsForValueType(
  type: PredicateValueType,
): readonly PredicateOperator[] {
  if (type === 'number') return ['eq', 'ne', 'lt', 'lte', 'gt', 'gte'];
  if (type === 'string') return ['eq', 'ne', 'contains'];
  return ['eq', 'ne'];
}

function parseScalar(
  type: PredicateValueType,
  raw: string,
): { readonly ok: true; readonly value: PredicateScalar } | { readonly ok: false } {
  if (type === 'string') {
    return raw === '' ? { ok: false } : { ok: true, value: raw };
  }
  const text = raw.trim();
  if (text === '') return { ok: false };
  if (type === 'number') {
    const value = Number(text);
    return Number.isFinite(value) ? { ok: true, value } : { ok: false };
  }
  if (text === 'true') return { ok: true, value: true };
  if (text === 'false') return { ok: true, value: false };
  return { ok: false };
}

function compareValues(
  left: PredicateScalar,
  operator: PredicateOperator,
  right: PredicateScalar,
): boolean {
  if (operator === 'eq') return left === right;
  if (operator === 'ne') return left !== right;
  if (operator === 'contains') {
    return typeof left === 'string' && typeof right === 'string' && left.includes(right);
  }
  if (typeof left === 'number' && typeof right === 'number') {
    if (operator === 'lt') return left < right;
    if (operator === 'lte') return left <= right;
    if (operator === 'gt') return left > right;
    return left >= right;
  }
  if (typeof left === 'string' && typeof right === 'string') {
    if (operator === 'lt') return left < right;
    if (operator === 'lte') return left <= right;
    if (operator === 'gt') return left > right;
    return left >= right;
  }
  return false;
}

/** The TypeScript literal for a stored condition value, or the raw text when invalid. */
export function formatPredicateLiteral(type: PredicateValueType, raw: string): string {
  const parsed = parseScalar(type, raw);
  if (!parsed.ok) return raw;
  if (type === 'string') return JSON.stringify(parsed.value);
  return String(parsed.value);
}

export function createWorkbenchProject(id: string, now: string): WorkbenchProject {
  return {
    schemaVersion: WORKBENCH_SCHEMA_VERSION,
    id,
    title: '',
    requirement: { en: '', es: '' },
    annotations: [],
    predicates: [],
    ...EMPTY_MODEL,
    updatedAt: now,
  };
}

/**
 * Return the validated candidate, or the original project when the edit is invalid. Setters
 * that return WorkbenchProject have no error channel, so a rejected setter changes nothing.
 */
function commitProject(original: WorkbenchProject, candidate: WorkbenchProject): WorkbenchProject {
  const result = validateWorkbenchProject(candidate);
  return result.ok ? result.project : original;
}

export function setTitle(project: WorkbenchProject, title: string, now: string): WorkbenchProject {
  return commitProject(project, {
    ...project,
    title: title.trim().slice(0, MAX_TITLE_LENGTH),
    updatedAt: now,
  });
}

export function setRequirement(
  project: WorkbenchProject,
  language: RequirementLanguage,
  text: string,
  now: string,
): WorkbenchProject {
  return commitProject(project, {
    ...project,
    requirement: {
      ...project.requirement,
      [language]: text.slice(0, MAX_REQUIREMENT_LENGTH),
    },
    updatedAt: now,
  });
}

export function addAnnotation(
  project: WorkbenchProject,
  input: { readonly term: string; readonly role: AnnotationRole; readonly note?: string },
  id: string,
  now: string,
): WorkbenchUpdate {
  const term = input.term.trim();
  const note = (input.note ?? '').trim().slice(0, MAX_NOTE_LENGTH);
  return checkedUpdate({
    ...project,
    annotations: [...project.annotations, { id, term, role: input.role, note }],
    updatedAt: now,
  });
}

/**
 * Remove an annotation that no predicate reads. The validator rejects a candidate where a
 * predicate or input still cites the annotation, so removal stays blocked until the
 * learner removes or edits that predicate first.
 */
export function removeAnnotation(
  project: WorkbenchProject,
  id: string,
  now: string,
): WorkbenchUpdate {
  return checkedUpdate({
    ...project,
    annotations: project.annotations.filter((item) => item.id !== id),
    updatedAt: now,
  });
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

/** Add one predicate named by a predicate or rule annotation. Inputs and conditions follow. */
export function addPredicate(
  project: WorkbenchProject,
  input: { readonly annotationId: string; readonly name: string },
  id: string,
  now: string,
): WorkbenchUpdate {
  return checkedUpdate({
    ...project,
    predicates: [
      ...project.predicates,
      {
        id,
        annotationId: input.annotationId,
        name: input.name,
        inputs: [],
        conditions: [],
        combinator: 'all',
      },
    ],
    updatedAt: now,
  });
}

export function removePredicate(
  project: WorkbenchProject,
  predicateId: string,
  now: string,
): WorkbenchProject {
  return commitProject(project, {
    ...project,
    predicates: project.predicates.filter((predicate) => predicate.id !== predicateId),
    cases: project.cases.filter((item) => item.predicateId !== predicateId),
    updatedAt: now,
  });
}

/** Add one typed input from an attribute annotation. */
export function addPredicateInput(
  project: WorkbenchProject,
  predicateId: string,
  input: {
    readonly annotationId: string;
    readonly name: string;
    readonly type: PredicateValueType;
  },
  id: string,
  now: string,
): WorkbenchUpdate {
  return checkedUpdate(
    {
      ...project,
      predicates: project.predicates.map((item) =>
        item.id === predicateId
          ? {
              ...item,
              inputs: [
                ...item.inputs,
                {
                  id,
                  annotationId: input.annotationId,
                  name: input.name,
                  type: input.type,
                },
              ],
            }
          : item,
      ),
      updatedAt: now,
    },
    { predicateId },
  );
}

/** Remove one input, every condition that reads it, and its value in each case. */
export function removePredicateInput(
  project: WorkbenchProject,
  predicateId: string,
  inputId: string,
  now: string,
): WorkbenchProject {
  return commitProject(project, {
    ...project,
    predicates: project.predicates.map((predicate) =>
      predicate.id === predicateId
        ? {
            ...predicate,
            inputs: predicate.inputs.filter((input) => input.id !== inputId),
            conditions: predicate.conditions.filter((condition) => condition.inputId !== inputId),
          }
        : predicate,
    ),
    cases: project.cases.map((item) =>
      item.predicateId === predicateId
        ? {
            ...item,
            values: Object.fromEntries(Object.entries(item.values).filter(([key]) => key !== inputId)),
          }
        : item,
    ),
    updatedAt: now,
  });
}

/** Add one condition that compares a typed input with a literal. */
export function addPredicateCondition(
  project: WorkbenchProject,
  predicateId: string,
  input: {
    readonly inputId: string;
    readonly operator: PredicateOperator;
    readonly value: string;
  },
  id: string,
  now: string,
): WorkbenchUpdate {
  return checkedUpdate(
    {
      ...project,
      predicates: project.predicates.map((item) =>
        item.id === predicateId
          ? {
              ...item,
              conditions: [
                ...item.conditions,
                {
                  id,
                  inputId: input.inputId,
                  operator: input.operator,
                  value: input.value.trim(),
                },
              ],
            }
          : item,
      ),
      updatedAt: now,
    },
    { predicateId },
  );
}

export function removePredicateCondition(
  project: WorkbenchProject,
  predicateId: string,
  conditionId: string,
  now: string,
): WorkbenchProject {
  return commitProject(project, {
    ...project,
    predicates: project.predicates.map((predicate) =>
      predicate.id === predicateId
        ? {
            ...predicate,
            conditions: predicate.conditions.filter((condition) => condition.id !== conditionId),
          }
        : predicate,
    ),
    updatedAt: now,
  });
}

export function setPredicateCombinator(
  project: WorkbenchProject,
  predicateId: string,
  combinator: PredicateCombinator,
  now: string,
): WorkbenchProject {
  return commitProject(project, {
    ...project,
    predicates: project.predicates.map((predicate) =>
      predicate.id === predicateId ? { ...predicate, combinator } : predicate,
    ),
    updatedAt: now,
  });
}

/** The parts of stages 4 to 7 that hold a list. */
interface ModelLists {
  readonly objects: ModelObject;
  readonly arrows: ModelArrow;
  readonly equations: ModelEquation;
  readonly cases: PredicateCase;
}

/** Add one object, arrow, equation or case. The validator refuses a reference to nothing. */
export function addModelItem<K extends keyof ModelLists>(
  project: WorkbenchProject,
  key: K,
  item: ModelLists[K],
  now: string,
): WorkbenchUpdate {
  return checkedUpdate({ ...project, [key]: [...project[key], item], updatedAt: now });
}

/** Remove one item and each item that needs it: object, then its arrows, then their equations. */
export function removeModelItem(
  project: WorkbenchProject,
  key: keyof ModelLists,
  id: string,
  now: string,
): WorkbenchProject {
  const objects = key === 'objects' ? project.objects.filter((item) => item.id !== id) : project.objects;
  const kept = new Set(objects.map((item) => item.id));
  const arrows = project.arrows.filter(
    (item) => (key !== 'arrows' || item.id !== id) && kept.has(item.from) && kept.has(item.to),
  );
  const keptArrows = new Set(arrows.map((item) => item.id));
  return commitProject(project, {
    ...project,
    objects,
    arrows,
    equations: project.equations.filter(
      (item) =>
        (key !== 'equations' || item.id !== id) &&
        [...item.left, ...item.right].every((step) => keptArrows.has(step)),
    ),
    cases: key === 'cases' ? project.cases.filter((item) => item.id !== id) : project.cases,
    updatedAt: now,
  });
}

/** Store the function text of the learner. Null returns to the generated skeleton. */
export function setCode(
  project: WorkbenchProject,
  code: string | null,
  now: string,
): WorkbenchUpdate {
  return checkedUpdate({ ...project, code, updatedAt: now });
}

/**
 * Evaluate the predicate for one finite sample case. Values are raw text keyed by input id,
 * with the same literal syntax the stored conditions use. An empty field is missing; whitespace
 * is a valid string value. The result says which input failed so the page can point at it.
 * A valid result is evidence for this case only.
 */
export function evaluatePredicate(
  predicate: PredicateDefinition,
  values: Readonly<Record<string, string>>,
): PredicateEvaluation {
  if (predicate.inputs.length === 0 || predicate.conditions.length === 0) {
    return { ok: false, reason: 'incomplete' };
  }

  const results: boolean[] = [];
  for (const condition of predicate.conditions) {
    const input = predicate.inputs.find((item) => item.id === condition.inputId);
    if (input === undefined || !operatorsForValueType(input.type).includes(condition.operator)) {
      return { ok: false, reason: 'invalid-condition' };
    }
    const raw = values[input.id] ?? '';
    const left = parseScalar(input.type, raw);
    if (!left.ok) {
      const missing = raw === '' || (input.type !== 'string' && raw.trim() === '');
      return {
        ok: false,
        reason: missing ? 'missing-input' : 'invalid-input',
        inputId: input.id,
      };
    }
    const right = parseScalar(input.type, condition.value);
    if (!right.ok) return { ok: false, reason: 'invalid-condition' };
    results.push(compareValues(left.value, condition.operator, right.value));
  }

  return {
    ok: true,
    value:
      predicate.combinator === 'all' ? results.every(Boolean) : results.some(Boolean),
  };
}

/**
 * Generate the TypeScript interface and guard that describe a complete stored predicate.
 * Returns null while the predicate is incomplete or the project candidate fails the shared
 * validator. The passed project supplies the real annotations and sibling predicates; the
 * candidate replaces a predicate with the same id or appends the predicate.
 * The output is a deterministic preview. Only the code stage compiles it (ADR 0030).
 */
export function predicateTypeScript(
  predicate: PredicateDefinition,
  project: WorkbenchProject,
): string | null {
  if (predicate.inputs.length === 0 || predicate.conditions.length === 0) {
    return null;
  }

  // The preview has no second rule set: validate through the one shared validator, so the
  // generator and the parser reject the same definitions in their real project context.
  const previewProject: WorkbenchProject = {
    ...project,
    predicates: project.predicates.some((item) => item.id === predicate.id)
      ? project.predicates.map((item) => (item.id === predicate.id ? predicate : item))
      : [...project.predicates, predicate],
  };
  if (!validateWorkbenchProject(previewProject).ok) return null;

  const atoms: string[] = [];
  for (const condition of predicate.conditions) {
    const input = predicate.inputs.find((item) => item.id === condition.inputId);
    if (input === undefined) {
      throw new Error('A validated predicate condition lost its input.');
    }
    atoms.push(
      condition.operator === 'contains'
        ? `input.${input.name}.includes(${formatPredicateLiteral(input.type, condition.value)})`
        : `input.${input.name} ${PREDICATE_OPERATOR_SYMBOLS[condition.operator]} ${formatPredicateLiteral(input.type, condition.value)}`,
    );
  }

  const typeName = `${predicate.name.charAt(0).toUpperCase()}${predicate.name.slice(1)}Input`;
  const fields = predicate.inputs
    .map((input) => `  readonly ${input.name}: ${input.type};`)
    .join('\n');
  const expression =
    predicate.combinator === 'all' ? atoms.join(' && ') : atoms.join(' || ');

  return [
    `export interface ${typeName} {`,
    fields,
    '}',
    '',
    `export function ${predicate.name}(input: ${typeName}): boolean {`,
    `  return ${expression};`,
    '}',
    '',
  ].join('\n');
}

const MAX_ID_LENGTH = 64;
const TOO_LARGE_MESSAGE = 'Project file is too large. The limit is 2 MB.';
const NOT_JSON_MESSAGE = 'Project file is not valid JSON.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function keyIssue(
  value: Record<string, unknown>,
  keys: readonly string[],
  base: string,
): WorkbenchIssue | null {
  for (const key of Object.keys(value)) {
    if (!keys.includes(key)) {
      return { path: base === '' ? key : `${base}.${key}`, message: `Unknown key ${key}.` };
    }
  }
  for (const key of keys) {
    if (!Object.hasOwn(value, key)) {
      return { path: base === '' ? key : `${base}.${key}`, message: `${key} is required.` };
    }
  }
  return null;
}

function idIssue(value: unknown, path: string, label: string): WorkbenchIssue | null {
  if (typeof value !== 'string' || value.length < 1 || value.length > MAX_ID_LENGTH) {
    return { path, message: `${label} must be 1 to 64 characters.` };
  }
  return null;
}

function literalIssue(type: PredicateValueType, value: string): string {
  if (type === 'number') {
    return `value ${value} is not a valid number literal. Enter a finite number.`;
  }
  if (type === 'boolean') {
    return `value ${value} is not a valid boolean literal. A boolean condition uses true or false.`;
  }
  return `value ${value} is not a valid string literal.`;
}

function validationError(issue: WorkbenchIssue): WorkbenchValidation {
  return { ok: false, issue };
}

/**
 * The one validator for workbench projects. It accepts JSON text (from storage or an
 * import) or an in-memory project candidate. Both paths validate the JSON form, so an
 * accepted edit always parses back identically.
 */
export function validateWorkbenchProject(
  source: unknown,
  options?: WorkbenchValidationOptions,
): WorkbenchValidation {
  let raw: unknown;
  if (typeof source === 'string') {
    if (source.length > MAX_WORKBENCH_BYTES) {
      return validationError({ path: null, message: TOO_LARGE_MESSAGE });
    }
    try {
      raw = JSON.parse(source) as unknown;
    } catch {
      return validationError({ path: null, message: NOT_JSON_MESSAGE });
    }
  } else {
    let text: string | undefined;
    try {
      text = JSON.stringify(source);
    } catch {
      return validationError({ path: 'root', message: 'The project must be JSON data.' });
    }
    if (text === undefined) {
      return validationError({ path: 'root', message: 'The project must be a JSON object.' });
    }
    if (text.length > MAX_WORKBENCH_BYTES) {
      return validationError({ path: null, message: TOO_LARGE_MESSAGE });
    }
    raw = JSON.parse(text) as unknown;
  }

  if (!isRecord(raw)) {
    return validationError({ path: 'root', message: 'The project must be a JSON object.' });
  }

  const version = raw['schemaVersion'];
  if (version !== 1 && version !== 2 && version !== WORKBENCH_SCHEMA_VERSION) {
    return validationError({
      path: 'schemaVersion',
      message:
        typeof version === 'number'
          ? `Unsupported schema version ${version}; expected ${WORKBENCH_SCHEMA_VERSION}.`
          : 'schemaVersion must be 1, 2 or 3.',
    });
  }

  const topKeys =
    version === 1
      ? (['schemaVersion', 'id', 'title', 'requirement', 'annotations', 'updatedAt'] as const)
      : ([
          'schemaVersion',
          'id',
          'title',
          'requirement',
          'annotations',
          'predicates',
          'updatedAt',
          ...(version === 2 ? [] : MODEL_KEYS),
        ] as const);
  const topIssue = keyIssue(raw, topKeys, '');
  if (topIssue !== null) return validationError(topIssue);

  const projectId = raw['id'];
  const projectIdIssue = idIssue(projectId, 'id', 'The project id');
  if (projectIdIssue !== null) return validationError(projectIdIssue);

  const title = raw['title'];
  if (typeof title !== 'string') {
    return validationError({ path: 'title', message: 'The title must be text.' });
  }
  if (title.length > MAX_TITLE_LENGTH) {
    return validationError({
      path: 'title',
      message: `The title is longer than ${MAX_TITLE_LENGTH} characters.`,
    });
  }

  const requirement = raw['requirement'];
  if (!isRecord(requirement)) {
    return validationError({ path: 'requirement', message: 'The requirement must be an object.' });
  }
  const requirementKeys = keyIssue(requirement, ['en', 'es'], 'requirement');
  if (requirementKeys !== null) return validationError(requirementKeys);
  const requirementEn = requirement['en'];
  if (typeof requirementEn !== 'string') {
    return validationError({ path: 'requirement.en', message: 'The English requirement must be text.' });
  }
  if (requirementEn.length > MAX_REQUIREMENT_LENGTH) {
    return validationError({
      path: 'requirement.en',
      message: `The English requirement is longer than ${MAX_REQUIREMENT_LENGTH} characters.`,
    });
  }
  const requirementEs = requirement['es'];
  if (typeof requirementEs !== 'string') {
    return validationError({ path: 'requirement.es', message: 'The Spanish requirement must be text.' });
  }
  if (requirementEs.length > MAX_REQUIREMENT_LENGTH) {
    return validationError({
      path: 'requirement.es',
      message: `The Spanish requirement is longer than ${MAX_REQUIREMENT_LENGTH} characters.`,
    });
  }

  const rawAnnotations = raw['annotations'];
  if (!Array.isArray(rawAnnotations)) {
    return validationError({ path: 'annotations', message: 'Annotations must be a list.' });
  }
  if (rawAnnotations.length > MAX_ANNOTATIONS) {
    return validationError({
      path: 'annotations',
      message: `The project has the maximum of ${MAX_ANNOTATIONS} annotations.`,
    });
  }
  const annotations: Annotation[] = [];
  const annotationById = new Map<string, Annotation>();
  const annotationTerms = new Set<string>();
  for (const [index, item] of rawAnnotations.entries()) {
    const at = `annotations.${index}`;
    if (!isRecord(item)) {
      return validationError({ path: at, message: 'An annotation must be an object.' });
    }
    const keysIssue = keyIssue(item, ['id', 'term', 'role', 'note'], at);
    if (keysIssue !== null) return validationError(keysIssue);

    const id = item['id'];
    const idProblem = idIssue(id, `${at}.id`, 'The annotation id');
    if (idProblem !== null) return validationError(idProblem);

    const term = item['term'];
    if (typeof term !== 'string') {
      return validationError({ path: `${at}.term`, message: 'The term must be text.' });
    }
    if (term.trim() === '') {
      return validationError({ path: `${at}.term`, message: 'The term is empty.' });
    }
    if (term.length > MAX_TERM_LENGTH) {
      return validationError({
        path: `${at}.term`,
        message: `The term is longer than ${MAX_TERM_LENGTH} characters.`,
      });
    }

    const role = item['role'];
    if (!ANNOTATION_ROLES.includes(role as AnnotationRole)) {
      return validationError({ path: `${at}.role`, message: `Unknown role ${String(role)}.` });
    }

    const note = item['note'];
    if (typeof note !== 'string') {
      return validationError({ path: `${at}.note`, message: 'The note must be text.' });
    }
    if (note.length > MAX_NOTE_LENGTH) {
      return validationError({
        path: `${at}.note`,
        message: `The note is longer than ${MAX_NOTE_LENGTH} characters.`,
      });
    }

    const annotation: Annotation = {
      id: id as string,
      term,
      role: role as AnnotationRole,
      note,
    };
    if (annotationById.has(annotation.id)) {
      return validationError({ path: 'annotations', message: 'two annotations share an id.' });
    }
    const termKey = term.trim().toLowerCase();
    if (annotationTerms.has(termKey)) {
      return validationError({ path: `${at}.term`, message: `The term ${term} is already annotated.` });
    }
    annotationById.set(annotation.id, annotation);
    annotationTerms.add(termKey);
    annotations.push(annotation);
  }

  const rawPredicates = version === 1 ? [] : raw['predicates'];
  if (!Array.isArray(rawPredicates)) {
    return validationError({ path: 'predicates', message: 'Predicates must be a list.' });
  }
  if (rawPredicates.length > MAX_PREDICATES) {
    return validationError({
      path: 'predicates',
      message: `The project has the maximum of ${MAX_PREDICATES} predicates.`,
    });
  }
  const predicates: PredicateDefinition[] = [];
  const predicateIds = new Set<string>();
  const predicateNames = new Set<string>();
  const predicateAnnotations = new Set<string>();
  for (const [predicateIndex, item] of rawPredicates.entries()) {
    const at = `predicates.${predicateIndex}`;
    if (!isRecord(item)) {
      return validationError({ path: at, message: 'A predicate must be an object.' });
    }
    const keysIssue = keyIssue(
      item,
      ['id', 'annotationId', 'name', 'inputs', 'conditions', 'combinator'],
      at,
    );
    if (keysIssue !== null) return validationError(keysIssue);

    const id = item['id'];
    const idProblem = idIssue(id, `${at}.id`, 'The predicate id');
    if (idProblem !== null) return validationError(idProblem);

    const annotationId = item['annotationId'];
    const annotationIdProblem = idIssue(annotationId, `${at}.annotationId`, 'The annotation id');
    if (annotationIdProblem !== null) return validationError(annotationIdProblem);

    const name = item['name'];
    if (typeof name !== 'string' || !isTypeScriptIdentifier(name)) {
      return validationError({
        path: `${at}.name`,
        message: `The predicate name ${String(name)} is not a lower-camel TypeScript identifier.`,
      });
    }

    const combinator = item['combinator'];
    if (
      typeof combinator !== 'string' ||
      !PREDICATE_COMBINATORS.includes(combinator as PredicateCombinator)
    ) {
      return validationError({
        path: `${at}.combinator`,
        message: `Unknown combinator ${String(combinator)}.`,
      });
    }

    if (predicateIds.has(id as string)) {
      return validationError({ path: `${at}.id`, message: 'two predicates share an id.' });
    }
    predicateIds.add(id as string);

    if (predicateNames.has(name)) {
      return validationError({
        path: `${at}.name`,
        message: `two predicates share the name ${name}; that name is already used.`,
      });
    }
    predicateNames.add(name);

    const owner = annotationById.get(annotationId as string);
    if (owner === undefined) {
      return validationError({
        path: `${at}.annotationId`,
        message: `annotation ${annotationId as string} does not exist; it is used by predicate ${id as string}.`,
      });
    }
    if (owner.role !== 'predicate' && owner.role !== 'rule') {
      return validationError({
        path: `${at}.annotationId`,
        message: `annotation ${owner.term} is not a predicate or rule.`,
      });
    }
    if (predicateAnnotations.has(annotationId as string)) {
      return validationError({
        path: `${at}.annotationId`,
        message: `annotation ${owner.term} already names a predicate.`,
      });
    }
    predicateAnnotations.add(annotationId as string);

    const rawInputs = item['inputs'];
    if (!Array.isArray(rawInputs)) {
      return validationError({ path: `${at}.inputs`, message: 'Inputs must be a list.' });
    }
    if (rawInputs.length > MAX_INPUTS_PER_PREDICATE) {
      return validationError({
        path: `${at}.inputs`,
        message: `A predicate has at most ${MAX_INPUTS_PER_PREDICATE} inputs.`,
      });
    }
    const inputs: PredicateInput[] = [];
    const inputIds = new Set<string>();
    const inputNames = new Set<string>();
    const inputAnnotations = new Set<string>();
    for (const [inputIndex, rawInput] of rawInputs.entries()) {
      const inputAt = `${at}.inputs.${inputIndex}`;
      if (!isRecord(rawInput)) {
        return validationError({ path: inputAt, message: 'An input must be an object.' });
      }
      const inputKeysIssue = keyIssue(
        rawInput,
        ['id', 'annotationId', 'name', 'type'],
        inputAt,
      );
      if (inputKeysIssue !== null) return validationError(inputKeysIssue);

      const inputId = rawInput['id'];
      const inputIdProblem = idIssue(inputId, `${inputAt}.id`, 'The input id');
      if (inputIdProblem !== null) return validationError(inputIdProblem);

      const inputAnnotationId = rawInput['annotationId'];
      const inputAnnotationIdProblem = idIssue(
        inputAnnotationId,
        `${inputAt}.annotationId`,
        'The annotation id',
      );
      if (inputAnnotationIdProblem !== null) return validationError(inputAnnotationIdProblem);

      const inputName = rawInput['name'];
      if (typeof inputName !== 'string' || !isTypeScriptIdentifier(inputName)) {
        return validationError({
          path: `${inputAt}.name`,
          message: `The field name ${String(inputName)} is not a lower-camel TypeScript identifier.`,
        });
      }

      const inputType = rawInput['type'];
      if (!PREDICATE_VALUE_TYPES.includes(inputType as PredicateValueType)) {
        return validationError({
          path: `${inputAt}.type`,
          message: `Unknown input type ${String(inputType)}.`,
        });
      }

      if (inputIds.has(inputId as string)) {
        return validationError({ path: `${inputAt}.id`, message: 'two inputs share an id.' });
      }
      inputIds.add(inputId as string);

      if (inputNames.has(inputName)) {
        return validationError({
          path: `${inputAt}.name`,
          message: `two inputs share the name ${inputName}; that name is already used.`,
        });
      }
      inputNames.add(inputName);

      const source = annotationById.get(inputAnnotationId as string);
      if (source === undefined) {
        return validationError({
          path: `${inputAt}.annotationId`,
          message: `annotation ${inputAnnotationId as string} does not exist; it is used by predicate ${id as string}.`,
        });
      }
      if (source.role !== 'attribute') {
        return validationError({
          path: `${inputAt}.annotationId`,
          message: `annotation ${source.term} is not an attribute.`,
        });
      }
      if (inputAnnotations.has(inputAnnotationId as string)) {
        return validationError({
          path: `${inputAt}.annotationId`,
          message: `attribute ${source.term} is already an input of ${name}.`,
        });
      }
      inputAnnotations.add(inputAnnotationId as string);

      inputs.push({
        id: inputId as string,
        annotationId: inputAnnotationId as string,
        name: inputName,
        type: inputType as PredicateValueType,
      });
    }

    const rawConditions = item['conditions'];
    if (!Array.isArray(rawConditions)) {
      return validationError({ path: `${at}.conditions`, message: 'Conditions must be a list.' });
    }
    if (rawConditions.length > MAX_CONDITIONS_PER_PREDICATE) {
      return validationError({
        path: `${at}.conditions`,
        message: `A predicate has at most ${MAX_CONDITIONS_PER_PREDICATE} conditions.`,
      });
    }
    const conditions: PredicateCondition[] = [];
    const conditionIds = new Set<string>();
    const inputById = new Map(inputs.map((input) => [input.id, input] as const));
    for (const [conditionIndex, rawCondition] of rawConditions.entries()) {
      const conditionAt = `${at}.conditions.${conditionIndex}`;
      if (!isRecord(rawCondition)) {
        return validationError({ path: conditionAt, message: 'A condition must be an object.' });
      }
      const conditionKeysIssue = keyIssue(
        rawCondition,
        ['id', 'inputId', 'operator', 'value'],
        conditionAt,
      );
      if (conditionKeysIssue !== null) return validationError(conditionKeysIssue);

      const conditionId = rawCondition['id'];
      const conditionIdProblem = idIssue(conditionId, `${conditionAt}.id`, 'The condition id');
      if (conditionIdProblem !== null) return validationError(conditionIdProblem);

      const conditionInputId = rawCondition['inputId'];
      const conditionInputIdProblem = idIssue(
        conditionInputId,
        `${conditionAt}.inputId`,
        'The input id',
      );
      if (conditionInputIdProblem !== null) return validationError(conditionInputIdProblem);

      const operator = rawCondition['operator'];
      if (
        typeof operator !== 'string' ||
        !PREDICATE_OPERATORS.includes(operator as PredicateOperator)
      ) {
        return validationError({
          path: `${conditionAt}.operator`,
          message: `Unknown operator ${String(operator)}.`,
        });
      }

      const value = rawCondition['value'];
      if (typeof value !== 'string') {
        return validationError({ path: `${conditionAt}.value`, message: 'The value must be text.' });
      }

      if (conditionIds.has(conditionId as string)) {
        return validationError({ path: `${conditionAt}.id`, message: 'two conditions share an id.' });
      }
      conditionIds.add(conditionId as string);

      const input = inputById.get(conditionInputId as string);
      if (input === undefined) {
        return validationError({
          path: `${conditionAt}.inputId`,
          message: `input ${conditionInputId as string} does not exist in ${name}.`,
        });
      }
      if (!operatorsForValueType(input.type).includes(operator as PredicateOperator)) {
        return validationError({
          path: `${conditionAt}.operator`,
          message: `operator ${operator} is not allowed for ${input.type} inputs.`,
        });
      }
      if (value.trim() === '') {
        return validationError({ path: `${conditionAt}.value`, message: 'The value is empty.' });
      }
      if (value.length > MAX_LITERAL_LENGTH) {
        return validationError({
          path: `${conditionAt}.value`,
          message: `The value is longer than ${MAX_LITERAL_LENGTH} characters.`,
        });
      }
      if (!parseScalar(input.type, value).ok) {
        return validationError({
          path: `${conditionAt}.value`,
          message: literalIssue(input.type, value),
        });
      }

      conditions.push({
        id: conditionId as string,
        inputId: input.id,
        operator: operator as PredicateOperator,
        value,
      });
    }

    predicates.push({
      id: id as string,
      annotationId: annotationId as string,
      name,
      inputs,
      conditions,
      combinator: combinator as PredicateCombinator,
    });
  }

  const model = readModelParts(
    version === WORKBENCH_SCHEMA_VERSION
      ? Object.fromEntries(MODEL_KEYS.map((key) => [key, raw[key]]))
      : EMPTY_MODEL,
    {
      annotations: annotationById,
      predicates,
      isIdentifier: isTypeScriptIdentifier,
      isLiteral: (type, value) => parseScalar(type, value).ok,
    },
  );
  if (!model.ok) return validationError(model.issue);

  const updatedAt = raw['updatedAt'];
  if (typeof updatedAt !== 'string' || updatedAt.length < 1 || updatedAt.length > 40) {
    return validationError({ path: 'updatedAt', message: 'the date is not ISO.' });
  }
  if (!Number.isFinite(Date.parse(updatedAt))) {
    return validationError({ path: 'updatedAt', message: 'the date is not ISO.' });
  }

  if (
    options?.predicateId !== undefined &&
    !predicates.some((predicate) => predicate.id === options.predicateId)
  ) {
    return validationError({ path: null, message: `Unknown predicate ${options.predicateId}.` });
  }

  return {
    ok: true,
    project: {
      schemaVersion: WORKBENCH_SCHEMA_VERSION,
      id: projectId as string,
      title,
      requirement: { en: requirementEn, es: requirementEs },
      annotations,
      predicates,
      ...model.parts,
      updatedAt,
    },
  };
}

function formatIssue(prefix: string, issue: WorkbenchIssue): string {
  return issue.path === null ? issue.message : `${prefix} at ${issue.path}: ${issue.message}`;
}

/**
 * The one commit check for every WorkbenchUpdate mutator. It validates the candidate with
 * the same shared validator as a stored file, so no accepted edit can fail reload.
 */
function checkedUpdate(
  candidate: WorkbenchProject,
  options?: WorkbenchValidationOptions,
): WorkbenchUpdate {
  const result = validateWorkbenchProject(candidate, options);
  if (!result.ok) {
    return { ok: false, error: formatIssue('Project update rejected', result.issue) };
  }
  return { ok: true, project: result.project };
}

/**
 * Project the first shared validation issue for a stored or in-memory project. This is a thin
 * projection over `validateWorkbenchProject`; it keeps no rules of its own.
 */
export function projectProblems(source: unknown): readonly WorkbenchIssue[] {
  const result = validateWorkbenchProject(source);
  return result.ok ? [] : [result.issue];
}

/**
 * Parse a stored or imported project. Strict, like the progress file: a typo fails with the
 * field path rather than dropping text. Version 1 projects migrate by gaining an empty
 * predicate list, and versions 1 and 2 by gaining an empty model. A dangling annotation, input or condition reference is rejected, and ids
 * stay unique inside each list.
 */
export function parseWorkbenchText(text: string): ParseWorkbenchResult {
  const result = validateWorkbenchProject(text);
  if (result.ok) return { ok: true, project: result.project };
  return { ok: false, error: formatIssue('Project file rejected', result.issue) };
}
