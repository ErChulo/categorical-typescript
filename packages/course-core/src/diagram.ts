/**
 * Canonical diagram IR. Pure: no clock, no DOM, no storage, no network.
 *
 * One source of truth for every visual model (ADR 0008). The document is a versioned,
 * discriminated union: a directed graph is not a string diagram, and neither is a state machine
 * with a flag. Layout lives in its own optional branch, so moving a box cannot change meaning.
 *
 * The checks follow AMD-004 §4: equality is a stated equation between parallel paths, never
 * geometry; a wire joins one output port to one input port of the same type; a merge, a copy or a
 * crossing needs an explicit structure; a state machine needs a real initial state and every state
 * must be reachable; a functor must map every element and preserve endpoints.
 *
 * This module is exported as `@ct/course-core/diagram`, not from the package root, so the app does
 * not carry the IR until a screen uses it. Natural-transformation and adjunction documents arrive
 * with M24 and M30.
 */

import { z } from 'zod';

export const DIAGRAM_SCHEMA_VERSION = 1;

const nonBlank = z.string().min(1).regex(/\S/, 'Needs a visible character, not only spaces.');
const label = nonBlank.max(120);
const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'Use lower case letters, digits and hyphens.');
const typeName = nonBlank.max(120);

const graphObjectSchema = z.object({ id, label }).strict();
const arrowSchema = z.object({ id, label, from: id, to: id }).strict();
const equationSchema = z
  .object({
    id,
    /** How a reader says the equation out loud. Required: an equality is stated, not implied. */
    statement: label,
    /** Arrow ids in composition order. */
    left: z.array(id).min(1),
    right: z.array(id).min(1),
  })
  .strict();

const layout = {
  /** Rendering data only. Coordinates never reach a semantic check. */
  layout: z
    .object({
      nodes: z.array(z.object({ id, x: z.number(), y: z.number() }).strict()).default([]),
    })
    .strict()
    .optional(),
};

const graphContent = {
  objects: z.array(graphObjectSchema).min(1),
  arrows: z.array(arrowSchema).default([]),
  equations: z.array(equationSchema).default([]),
};

const graphFieldsSchema = z.object(graphContent).strict();

/** A graph and a commutative diagram share one body; only the equation rule differs. */
const graphDocument = (kind: 'directed-graph' | 'commutative-diagram') =>
  z
    .object({
      schemaVersion: z.literal(DIAGRAM_SCHEMA_VERSION),
      kind: z.literal(kind),
      id,
      title: label,
      ...graphContent,
      ...layout,
    })
    .strict();

const portSchema = z.object({ id, label, type: typeName }).strict();

const boxSchema = z
  .object({
    id,
    label,
    /** Ordered: the order is the box's tensor factor order. */
    inputs: z.array(portSchema).default([]),
    outputs: z.array(portSchema).default([]),
  })
  .strict();

const endpointSchema = z.object({ box: id, port: id }).strict();
const wireSchema = z.object({ id, from: endpointSchema, to: endpointSchema }).strict();
const crossingSchema = z.object({ id, over: id, under: id }).strict();

const stringDocumentSchema = z
  .object({
    schemaVersion: z.literal(DIAGRAM_SCHEMA_VERSION),
    kind: z.literal('string-diagram'),
    id,
    title: label,
    structure: z
      .object({ tensor: label, braided: z.boolean(), symmetric: z.boolean() })
      .strict(),
    boxes: z.array(boxSchema).min(1),
    wires: z.array(wireSchema).default([]),
    crossings: z.array(crossingSchema).default([]),
    ...layout,
  })
  .strict();

const entitySchema = z
  .object({
    id,
    label,
    attributes: z
      .array(z.object({ name: label, key: z.boolean() }).strict())
      .min(1),
  })
  .strict();

const erDocumentSchema = z
  .object({
    schemaVersion: z.literal(DIAGRAM_SCHEMA_VERSION),
    kind: z.literal('entity-relationship'),
    id,
    title: label,
    entities: z.array(entitySchema).min(1),
    relationships: z
      .array(
        z
          .object({
            id,
            label,
            from: id,
            to: id,
            cardinality: z.enum(['1-1', '1-n', 'n-1', 'n-n']),
          })
          .strict(),
      )
      .default([]),
    ...layout,
  })
  .strict();

const stateMachineSchema = z
  .object({
    schemaVersion: z.literal(DIAGRAM_SCHEMA_VERSION),
    kind: z.literal('state-machine'),
    id,
    title: label,
    initial: id,
    states: z.array(z.object({ id, label }).strict()).min(1),
    events: z.array(z.object({ id, label }).strict()),
    transitions: z
      .array(z.object({ id, from: id, event: id, to: id }).strict())
      .default([]),
    ...layout,
  })
  .strict();

const functorDocumentSchema = z
  .object({
    schemaVersion: z.literal(DIAGRAM_SCHEMA_VERSION),
    kind: z.literal('functor'),
    id,
    title: label,
    source: graphFieldsSchema,
    target: graphFieldsSchema,
    onObjects: z.array(z.object({ source: id, target: id }).strict()),
    onArrows: z.array(z.object({ source: id, target: id }).strict()),
    ...layout,
  })
  .strict();

export const diagramDocumentSchema = z.discriminatedUnion('kind', [
  graphDocument('directed-graph'),
  graphDocument('commutative-diagram'),
  stringDocumentSchema,
  erDocumentSchema,
  stateMachineSchema,
  functorDocumentSchema,
]);

export type DiagramDocument = z.infer<typeof diagramDocumentSchema>;

const ISSUE_CODES = [
  'SCHEMA',
  'DUPLICATE_ID',
  'UNKNOWN_REFERENCE',
  'NOT_COMPOSABLE',
  'NOT_PARALLEL',
  'GRAPH_HAS_EQUATION',
  'MISSING_EQUATION',
  'TYPE_MISMATCH',
  'IMPLICIT_MERGE',
  'IMPLICIT_COPY',
  'UNAUTHORISED_CROSSING',
  'OPEN_PORT',
  'MISSING_KEY',
  'UNREACHABLE_STATE',
  'MISSING_INITIAL_STATE',
  'ENDPOINT_NOT_PRESERVED',
] as const;

export type DiagramIssueCode = (typeof ISSUE_CODES)[number];

export interface DiagramIssue {
  /** Where the problem is, for example `arrows[a2].to`. */
  readonly path: string;
  readonly code: DiagramIssueCode;
  readonly message: string;
}

export type ParseDiagramResult =
  | { readonly ok: true; readonly document: DiagramDocument }
  | { readonly ok: false; readonly issues: readonly DiagramIssue[] };

/** Parse an untrusted value, for example an imported JSON file. Strict: an extra field fails. */
export function parseDiagramDocument(raw: unknown): ParseDiagramResult {
  const parsed = diagramDocumentSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.length === 0 ? 'document' : issue.path.join('.'),
        code: 'SCHEMA',
        message: issue.message,
      })),
    };
  }
  return { ok: true, document: parsed.data };
}

type GraphBody = z.infer<typeof graphFieldsSchema>;

function duplicateIds<T>(list: readonly T[], keyOf: (item: T) => string, at: (item: T) => string) {
  const issues: DiagramIssue[] = [];
  const seen = new Set<string>();
  for (const item of list) {
    const key = keyOf(item);
    if (seen.has(key)) {
      issues.push({ path: at(item), code: 'DUPLICATE_ID', message: `Id ${key} is used twice.` });
    }
    seen.add(key);
  }
  return issues;
}

function checkGraph(body: GraphBody, prefix: string): DiagramIssue[] {
  const issues: DiagramIssue[] = [
    ...duplicateIds(body.objects, (item) => item.id, (item) => `${prefix}objects[${item.id}]`),
    ...duplicateIds(body.arrows, (item) => item.id, (item) => `${prefix}arrows[${item.id}]`),
    ...duplicateIds(body.equations, (item) => item.id, (item) => `${prefix}equations[${item.id}]`),
  ];

  const objectIds = new Set(body.objects.map((item) => item.id));
  const arrowById = new Map(body.arrows.map((item) => [item.id, item]));

  body.arrows.forEach((arrow, index) => {
    for (const end of ['from', 'to'] as const) {
      if (!objectIds.has(arrow[end])) {
        issues.push({
          path: `${prefix}arrows[${index}].${end}`,
          code: 'UNKNOWN_REFERENCE',
          message: `Object ${arrow[end]} is not in the diagram.`,
        });
      }
    }
  });

  body.equations.forEach((equation, index) => {
    const ends: Array<{ start: string; end: string } | null> = [];

    for (const [sideIndex, side] of [equation.left, equation.right].entries()) {
      const sideName = sideIndex === 0 ? 'left' : 'right';
      const first = arrowById.get(side[0] ?? '');
      if (first === undefined) {
        issues.push({
          path: `${prefix}equations[${index}].${sideName}[0]`,
          code: 'UNKNOWN_REFERENCE',
          message: `Arrow ${side[0]} is not in the diagram.`,
        });
        ends.push(null);
        continue;
      }
      let previous = first;
      for (const [position, arrowId] of side.entries()) {
        const arrow = arrowById.get(arrowId);
        if (arrow === undefined) {
          issues.push({
            path: `${prefix}equations[${index}].${sideName}[${position}]`,
            code: 'UNKNOWN_REFERENCE',
            message: `Arrow ${arrowId} is not in the diagram.`,
          });
          ends.push(null);
          break;
        }
        if (previous !== arrow && previous.to !== arrow.from) {
          issues.push({
            path: `${prefix}equations[${index}].${sideName}[${position}]`,
            code: 'NOT_COMPOSABLE',
            message: `Arrow ${arrowId} does not start where ${previous.id} ends.`,
          });
        }
        previous = arrow;
      }
      ends.push({ start: first.from, end: previous.to });
    }

    const [left, right] = ends;
    if (left != null && right != null && (left.start !== right.start || left.end !== right.end)) {
      issues.push({
        path: `${prefix}equations[${index}]`,
        code: 'NOT_PARALLEL',
        message: 'The two paths do not have the same start and end, so they cannot be equal.',
      });
    }
  });

  return issues;
}

function checkStringDiagram(document: Extract<DiagramDocument, { kind: 'string-diagram' }>) {
  const issues: DiagramIssue[] = [
    ...duplicateIds(document.boxes, (box) => box.id, (box) => `boxes[${box.id}]`),
    ...duplicateIds(document.wires, (wire) => wire.id, (wire) => `wires[${wire.id}]`),
    ...duplicateIds(document.crossings, (crossing) => crossing.id, (crossing) => `crossings[${crossing.id}]`),
  ];

  if (document.structure.symmetric && !document.structure.braided) {
    issues.push({
      path: 'structure.braided',
      code: 'SCHEMA',
      message: 'A symmetric monoidal structure is braided; set braided to true.',
    });
  }

  const boxes = new Map(document.boxes.map((box) => [box.id, box]));
  const portType = new Map<string, string>();
  for (const box of document.boxes) {
    issues.push(
      ...duplicateIds(box.inputs, (port) => port.id, (port) => `boxes[${box.id}].inputs[${port.id}]`),
      ...duplicateIds(box.outputs, (port) => port.id, (port) => `boxes[${box.id}].outputs[${port.id}]`),
    );
    for (const port of box.inputs) portType.set(`${box.id}:in:${port.id}`, port.type);
    for (const port of box.outputs) portType.set(`${box.id}:out:${port.id}`, port.type);
  }

  const inbound = new Map<string, number>();
  const outbound = new Map<string, number>();

  document.wires.forEach((wire, index) => {
    const fromKey = `${wire.from.box}:out:${wire.from.port}`;
    const toKey = `${wire.to.box}:in:${wire.to.port}`;
    if (!boxes.has(wire.from.box) || !portType.has(fromKey)) {
      issues.push({
        path: `wires[${index}].from`,
        code: 'UNKNOWN_REFERENCE',
        message: `Output port ${wire.from.box}:${wire.from.port} does not exist.`,
      });
    }
    if (!boxes.has(wire.to.box) || !portType.has(toKey)) {
      issues.push({
        path: `wires[${index}].to`,
        code: 'UNKNOWN_REFERENCE',
        message: `Input port ${wire.to.box}:${wire.to.port} does not exist.`,
      });
    }

    const fromType = portType.get(fromKey);
    const toType = portType.get(toKey);
    if (fromType !== undefined && toType !== undefined && fromType !== toType) {
      issues.push({
        path: `wires[${index}]`,
        code: 'TYPE_MISMATCH',
        message: `Port type ${fromType} does not meet ${toType}.`,
      });
    }

    if ((inbound.get(toKey) ?? 0) === 1) {
      issues.push({
        path: `wires[${index}].to`,
        code: 'IMPLICIT_MERGE',
        message: `Two wires end at ${wire.to.box}:${wire.to.port}. A merge needs an explicit box.`,
      });
    }
    inbound.set(toKey, (inbound.get(toKey) ?? 0) + 1);

    if ((outbound.get(fromKey) ?? 0) === 1) {
      issues.push({
        path: `wires[${index}].from`,
        code: 'IMPLICIT_COPY',
        message: `One output feeds two wires from ${wire.from.box}:${wire.from.port}. A copy needs an explicit box.`,
      });
    }
    outbound.set(fromKey, (outbound.get(fromKey) ?? 0) + 1);
  });

  for (const box of document.boxes) {
    for (const port of box.inputs) {
      if ((inbound.get(`${box.id}:in:${port.id}`) ?? 0) === 0) {
        issues.push({
          path: `boxes[${box.id}].inputs[${port.id}]`,
          code: 'OPEN_PORT',
          message: `Input port ${port.id} has no wire.`,
        });
      }
    }
    for (const port of box.outputs) {
      if ((outbound.get(`${box.id}:out:${port.id}`) ?? 0) === 0) {
        issues.push({
          path: `boxes[${box.id}].outputs[${port.id}]`,
          code: 'OPEN_PORT',
          message: `Output port ${port.id} has no wire.`,
        });
      }
    }
  }

  const braided = document.structure.braided || document.structure.symmetric;
  const wireIds = new Set(document.wires.map((wire) => wire.id));
  document.crossings.forEach((crossing, index) => {
    for (const end of ['over', 'under'] as const) {
      if (!wireIds.has(crossing[end])) {
        issues.push({
          path: `crossings[${index}].${end}`,
          code: 'UNKNOWN_REFERENCE',
          message: `Wire ${crossing[end]} is not in the diagram.`,
        });
      }
    }
    if (!braided) {
      issues.push({
        path: `crossings[${index}]`,
        code: 'UNAUTHORISED_CROSSING',
        message: 'A crossing needs a declared braiding or symmetry (AMD-004 §4).',
      });
    }
  });

  return issues;
}

function checkEntityRelationship(document: Extract<DiagramDocument, { kind: 'entity-relationship' }>) {
  const issues: DiagramIssue[] = [
    ...duplicateIds(document.entities, (entity) => entity.id, (entity) => `entities[${entity.id}]`),
    ...duplicateIds(
      document.relationships,
      (relationship) => relationship.id,
      (relationship) => `relationships[${relationship.id}]`,
    ),
  ];

  const entityIds = new Set(document.entities.map((entity) => entity.id));

  document.entities.forEach((entity, index) => {
    const names = new Set<string>();
    for (const attribute of entity.attributes) {
      if (names.has(attribute.name)) {
        issues.push({
          path: `entities[${index}].attributes`,
          code: 'DUPLICATE_ID',
          message: `Attribute name ${attribute.name} is used twice.`,
        });
      }
      names.add(attribute.name);
    }
    if (!entity.attributes.some((attribute) => attribute.key)) {
      issues.push({
        path: `entities[${index}].attributes`,
        code: 'MISSING_KEY',
        message: `Entity ${entity.id} has no key attribute, so two rows cannot be told apart.`,
      });
    }
  });

  document.relationships.forEach((relationship, index) => {
    for (const end of ['from', 'to'] as const) {
      if (!entityIds.has(relationship[end])) {
        issues.push({
          path: `relationships[${index}].${end}`,
          code: 'UNKNOWN_REFERENCE',
          message: `Entity ${relationship[end]} is not in the diagram.`,
        });
      }
    }
  });

  return issues;
}

function checkStateMachine(document: Extract<DiagramDocument, { kind: 'state-machine' }>) {
  const issues: DiagramIssue[] = [
    ...duplicateIds(document.states, (state) => state.id, (state) => `states[${state.id}]`),
    ...duplicateIds(document.events, (event) => event.id, (event) => `events[${event.id}]`),
    ...duplicateIds(
      document.transitions,
      (transition) => transition.id,
      (transition) => `transitions[${transition.id}]`,
    ),
  ];

  const stateIds = new Set(document.states.map((state) => state.id));
  const eventIds = new Set(document.events.map((event) => event.id));

  if (!stateIds.has(document.initial)) {
    issues.push({
      path: 'initial',
      code: 'MISSING_INITIAL_STATE',
      message: `Initial state ${document.initial} is not a state.`,
    });
  }

  document.transitions.forEach((transition, index) => {
    for (const end of ['from', 'to'] as const) {
      if (!stateIds.has(transition[end])) {
        issues.push({
          path: `transitions[${index}].${end}`,
          code: 'UNKNOWN_REFERENCE',
          message: `State ${transition[end]} is not in the diagram.`,
        });
      }
    }
    if (!eventIds.has(transition.event)) {
      issues.push({
        path: `transitions[${index}].event`,
        code: 'UNKNOWN_REFERENCE',
        message: `Event ${transition.event} is not in the diagram.`,
      });
    }
  });

  if (stateIds.has(document.initial)) {
    const reached = new Set<string>([document.initial]);
    const queue = [document.initial];
    while (queue.length > 0) {
      const current = queue.shift() as string;
      for (const transition of document.transitions) {
        if (transition.from !== current) continue;
        if (!stateIds.has(transition.to) || reached.has(transition.to)) continue;
        reached.add(transition.to);
        queue.push(transition.to);
      }
    }
    document.states.forEach((state, index) => {
      if (!reached.has(state.id)) {
        issues.push({
          path: `states[${index}]`,
          code: 'UNREACHABLE_STATE',
          message: `State ${state.id} cannot be reached from ${document.initial}.`,
        });
      }
    });
  }

  return issues;
}

function checkFunctor(document: Extract<DiagramDocument, { kind: 'functor' }>) {
  const issues = [
    ...checkGraph(document.source, 'source.'),
    ...checkGraph(document.target, 'target.'),
  ];

  const sourceObjects = new Set(document.source.objects.map((object) => object.id));
  const sourceArrows = new Map(document.source.arrows.map((arrow) => [arrow.id, arrow]));
  const targetObjects = new Set(document.target.objects.map((object) => object.id));
  const targetArrows = new Map(document.target.arrows.map((arrow) => [arrow.id, arrow]));

  const objectMap = new Map<string, string>();
  document.onObjects.forEach((mapping, index) => {
    if (!sourceObjects.has(mapping.source)) {
      issues.push({
        path: `onObjects[${index}].source`,
        code: 'UNKNOWN_REFERENCE',
        message: `Object ${mapping.source} is not in the source graph.`,
      });
    }
    if (!targetObjects.has(mapping.target)) {
      issues.push({
        path: `onObjects[${index}].target`,
        code: 'UNKNOWN_REFERENCE',
        message: `Object ${mapping.target} is not in the target graph.`,
      });
    }
    if (objectMap.has(mapping.source)) {
      issues.push({
        path: `onObjects[${index}].source`,
        code: 'DUPLICATE_ID',
        message: `Object ${mapping.source} is mapped twice.`,
      });
    }
    objectMap.set(mapping.source, mapping.target);
  });
  for (const objectId of sourceObjects) {
    if (!objectMap.has(objectId)) {
      issues.push({
        path: 'onObjects',
        code: 'UNKNOWN_REFERENCE',
        message: `Source object ${objectId} has no image.`,
      });
    }
  }

  const arrowMap = new Map<string, string>();
  document.onArrows.forEach((mapping, index) => {
    if (!sourceArrows.has(mapping.source)) {
      issues.push({
        path: `onArrows[${index}].source`,
        code: 'UNKNOWN_REFERENCE',
        message: `Arrow ${mapping.source} is not in the source graph.`,
      });
    }
    if (!targetArrows.has(mapping.target)) {
      issues.push({
        path: `onArrows[${index}].target`,
        code: 'UNKNOWN_REFERENCE',
        message: `Arrow ${mapping.target} is not in the target graph.`,
      });
    }
    if (arrowMap.has(mapping.source)) {
      issues.push({
        path: `onArrows[${index}].source`,
        code: 'DUPLICATE_ID',
        message: `Arrow ${mapping.source} is mapped twice.`,
      });
    }
    arrowMap.set(mapping.source, mapping.target);
  });

  for (const [arrowId, arrow] of sourceArrows) {
    const imageId = arrowMap.get(arrowId);
    if (imageId === undefined) {
      issues.push({
        path: 'onArrows',
        code: 'UNKNOWN_REFERENCE',
        message: `Source arrow ${arrowId} has no image.`,
      });
      continue;
    }
    const image = targetArrows.get(imageId);
    if (image === undefined) continue;
    if (image.from !== objectMap.get(arrow.from) || image.to !== objectMap.get(arrow.to)) {
      issues.push({
        path: `onArrows[${arrowId}]`,
        code: 'ENDPOINT_NOT_PRESERVED',
        message: `Image ${imageId} does not run from the image of ${arrow.from} to the image of ${arrow.to}.`,
      });
    }
  }

  return issues;
}

/** Semantic checks on a parsed document. Returns every problem it can find, not only the first. */
export function validateDiagram(document: DiagramDocument): readonly DiagramIssue[] {
  switch (document.kind) {
    case 'directed-graph':
    case 'commutative-diagram': {
      const issues = checkGraph(document, '');
      if (document.kind === 'directed-graph' && document.equations.length > 0) {
        issues.push({
          path: 'equations',
          code: 'GRAPH_HAS_EQUATION',
          message: 'A directed graph states no equations. Use a commutative diagram or drop them.',
        });
      }
      if (document.kind === 'commutative-diagram' && document.equations.length === 0) {
        issues.push({
          path: 'equations',
          code: 'MISSING_EQUATION',
          message: 'A commutative diagram needs at least one stated equation (AMD-004 §4).',
        });
      }
      return issues;
    }
    case 'string-diagram':
      return checkStringDiagram(document);
    case 'entity-relationship':
      return checkEntityRelationship(document);
    case 'state-machine':
      return checkStateMachine(document);
    case 'functor':
      return checkFunctor(document);
  }
}

/** True when the document has no problem. Every issue in this module is a real defect. */
export function isDiagramValid(document: DiagramDocument): boolean {
  return validateDiagram(document).length === 0;
}
