/**
 * The model, test and code parts of a workbench project (stages 4 to 7), pure.
 *
 * - An object is a TypeScript type: a named scalar, or a record with typed fields.
 * - An arrow is a function signature between two objects. Its body is the work of the learner.
 * - An equation states that two paths of arrows with the same ends are equal. It is stated, never
 *   inferred (ADR 0008), and the compiler does not prove it (ADR 0010).
 * - A case gives the inputs of one predicate and the result that the learner expects. The learner
 *   writes the result from the requirement, so the case is independent of the conditions.
 *
 * `readModelParts` is a part of the one project validator in `workbench.ts`. The shape check is
 * strict. The rule check names the first field that is wrong.
 */

import { z } from 'zod';
import type { Annotation, PredicateDefinition, PredicateValueType, WorkbenchIssue } from './workbench.ts';

export const MAX_OBJECTS = 20;
export const MAX_FIELDS_PER_OBJECT = 12;
export const MAX_ARROWS = 40;
export const MAX_EQUATIONS = 10;
export const MAX_PATH_LENGTH = 8;
export const MAX_CASES = 60;
export const MAX_CODE_LENGTH = 40_000;

export const OBJECT_SHAPES = ['number', 'string', 'boolean', 'record'] as const;
export type ObjectShape = (typeof OBJECT_SHAPES)[number];

const id = z.string().min(1).max(64);
const valueType = z.enum(['number', 'string', 'boolean']);

const objectSchema = z
  .object({
    id,
    /** The annotation that this type comes from, or null. */
    annotationId: id.nullable(),
    name: z.string(),
    shape: z.enum(OBJECT_SHAPES),
    fields: z.array(z.object({ name: z.string(), type: valueType }).strict()).max(MAX_FIELDS_PER_OBJECT),
  })
  .strict();

const arrowSchema = z
  .object({ id, annotationId: id.nullable(), name: z.string(), from: id, to: id })
  .strict();

const path = z.array(id).min(1).max(MAX_PATH_LENGTH);
const equationSchema = z.object({ id, left: path, right: path }).strict();

const caseSchema = z
  .object({
    id,
    predicateId: id,
    /** Raw text keyed by input id, with the literal syntax of the conditions. */
    values: z.record(z.string(), z.string().max(120)),
    expected: z.boolean(),
  })
  .strict();

const partsSchema = z
  .object({
    objects: z.array(objectSchema).max(MAX_OBJECTS),
    arrows: z.array(arrowSchema).max(MAX_ARROWS),
    equations: z.array(equationSchema).max(MAX_EQUATIONS),
    cases: z.array(caseSchema).max(MAX_CASES),
    /** The function text of the learner. Null means that the page shows the generated skeleton. */
    code: z.string().max(MAX_CODE_LENGTH).nullable(),
  })
  .strict();

export type ModelParts = z.infer<typeof partsSchema>;
export type ModelObject = ModelParts['objects'][number];
export type ModelArrow = ModelParts['arrows'][number];
export type ModelEquation = ModelParts['equations'][number];
export type PredicateCase = ModelParts['cases'][number];

export const MODEL_KEYS = ['objects', 'arrows', 'equations', 'cases', 'code'] as const;

export const EMPTY_MODEL: ModelParts = { objects: [], arrows: [], equations: [], cases: [], code: null };

/** Names that the generated code or the TypeScript library already uses. */
const TAKEN_TYPE_NAMES = new Set([
  'Array', 'Boolean', 'Date', 'Error', 'Function', 'Map', 'Number', 'Object', 'Promise', 'Record',
  'Set', 'String', 'Symbol',
]);

export function isTypeName(value: string): boolean {
  return /^[A-Z][A-Za-z0-9]{0,47}$/.test(value) && !TAKEN_TYPE_NAMES.has(value);
}

/** The name of the input type that `predicateTypeScript` generates. */
export function predicateInputType(name: string): string {
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}Input`;
}

export interface PathEnds {
  readonly from: string;
  readonly to: string;
}

/** The two ends of a path, or null when two arrows do not meet. */
export function pathEnds(arrows: readonly ModelArrow[], ids: readonly string[]): PathEnds | null {
  const steps = ids.map((item) => arrows.find((arrow) => arrow.id === item));
  const first = steps[0];
  let to = first?.from;
  for (const step of steps) {
    if (step === undefined || step.from !== to) return null;
    to = step.to;
  }
  return first === undefined || to === undefined ? null : { from: first.from, to };
}

interface Context {
  readonly annotations: ReadonlyMap<string, Annotation>;
  readonly predicates: readonly PredicateDefinition[];
  readonly isIdentifier: (value: string) => boolean;
  readonly isLiteral: (type: PredicateValueType, raw: string) => boolean;
}

export type ModelRead =
  | { readonly ok: true; readonly parts: ModelParts }
  | { readonly ok: false; readonly issue: WorkbenchIssue };

export function readModelParts(raw: unknown, context: Context): ModelRead {
  const parsed = partsSchema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return fail(first?.path.join('.') || 'root', first?.message ?? 'The model is not valid.');
  }
  const parts = parsed.data;

  for (const key of ['objects', 'arrows', 'equations', 'cases'] as const) {
    if (new Set(parts[key].map((item) => item.id)).size !== parts[key].length) {
      return fail(key, `two ${key} share an id.`);
    }
  }

  const typeNames = new Set(context.predicates.map((item) => predicateInputType(item.name)));
  const functionNames = new Set(context.predicates.map((item) => item.name));

  for (const [index, object] of parts.objects.entries()) {
    const at = `objects.${index}`;
    if (!isTypeName(object.name)) {
      return fail(`${at}.name`, `${object.name} is not a type name. Start with a capital letter and use letters and digits.`);
    }
    if (typeNames.has(object.name)) return fail(`${at}.name`, `The type name ${object.name} is already used.`);
    typeNames.add(object.name);
    if (object.annotationId !== null && !context.annotations.has(object.annotationId)) {
      return fail(`${at}.annotationId`, `annotation ${object.annotationId} does not exist; the object ${object.name} reads it.`);
    }
    if ((object.shape === 'record') !== object.fields.length > 0) {
      return fail(`${at}.fields`, object.shape === 'record' ? 'A record needs one field or more.' : 'Only a record has fields.');
    }
    const fields = new Set<string>();
    for (const [position, field] of object.fields.entries()) {
      if (!context.isIdentifier(field.name)) {
        return fail(`${at}.fields.${position}.name`, `${field.name} is not a lower camel case name.`);
      }
      if (fields.has(field.name)) return fail(`${at}.fields.${position}.name`, `The field ${field.name} is already used.`);
      fields.add(field.name);
    }
  }

  const objectIds = new Set(parts.objects.map((item) => item.id));
  for (const [index, arrow] of parts.arrows.entries()) {
    const at = `arrows.${index}`;
    if (!context.isIdentifier(arrow.name)) {
      return fail(`${at}.name`, `${arrow.name} is not a lower camel case name.`);
    }
    if (functionNames.has(arrow.name)) return fail(`${at}.name`, `The function name ${arrow.name} is already used.`);
    functionNames.add(arrow.name);
    if (arrow.annotationId !== null && !context.annotations.has(arrow.annotationId)) {
      return fail(`${at}.annotationId`, `annotation ${arrow.annotationId} does not exist; the arrow ${arrow.name} reads it.`);
    }
    for (const end of ['from', 'to'] as const) {
      if (!objectIds.has(arrow[end])) return fail(`${at}.${end}`, `object ${arrow[end]} does not exist.`);
    }
  }

  for (const [index, equation] of parts.equations.entries()) {
    const at = `equations.${index}`;
    const left = pathEnds(parts.arrows, equation.left);
    const right = pathEnds(parts.arrows, equation.right);
    if (left === null) return fail(`${at}.left`, 'Each arrow of a path must start where the last one ends.');
    if (right === null) return fail(`${at}.right`, 'Each arrow of a path must start where the last one ends.');
    if (left.from !== right.from || left.to !== right.to) {
      return fail(at, 'The two paths must have the same start and the same end.');
    }
    if (equation.left.join() === equation.right.join()) return fail(at, 'The two paths are the same path.');
  }

  for (const [index, item] of parts.cases.entries()) {
    const at = `cases.${index}`;
    const predicate = context.predicates.find((candidate) => candidate.id === item.predicateId);
    if (predicate === undefined) return fail(`${at}.predicateId`, `predicate ${item.predicateId} does not exist.`);
    for (const [inputId, value] of Object.entries(item.values)) {
      const input = predicate.inputs.find((candidate) => candidate.id === inputId);
      if (input === undefined) return fail(`${at}.values`, `input ${inputId} does not exist in ${predicate.name}.`);
      if (!context.isLiteral(input.type, value)) {
        return fail(`${at}.values`, `value ${value} of ${input.name} is not a valid ${input.type} literal.`);
      }
    }
  }

  return { ok: true, parts };
}

function fail(at: string, message: string): ModelRead {
  return { ok: false, issue: { path: at, message } };
}
