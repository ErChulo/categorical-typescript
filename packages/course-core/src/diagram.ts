/**
 * Canonical diagram IR. Pure: no clock, no DOM, no storage, no network.
 *
 * One source of truth for every visual model (ADR 0008). The document is a versioned,
 * discriminated union: a directed graph is not a string diagram, and neither is a state machine
 * with a flag. Layout lives in its own optional branch, so moving a box cannot change what the
 * diagram means.
 *
 * This module validates shape and the semantic rules of AMD-004 §4:
 *
 * - a graph is not a category, so equality is an equation, never geometry;
 * - two paths are equal only when the equation is stated, and only when they are parallel;
 * - a string-diagram wire joins one output port to one input port of the same type;
 * - a merge or a copy needs an explicit morphism, so it is an error on a port;
 * - a crossing needs a declared braiding or symmetry;
 * - a state machine needs an initial state and every state must be reachable.
 *
 * Functors cover objects and arrows and must preserve endpoints. Natural-transformation and
 * adjunction documents arrive with modules M24 and M30; the union grows, it is not reshaped.
 */

import { z } from 'zod';

export const DIAGRAM_SCHEMA_VERSION = 1;

export const DIAGRAM_KINDS = [
  'directed-graph',
  'commutative-diagram',
  'string-diagram',
  'entity-relationship',
  'state-machine',
  'functor',
] as const;

export type DiagramKind = (typeof DIAGRAM_KINDS)[number];

const nonBlank = z.string().min(1).regex(/\S/, 'Needs a visible character, not only spaces.');
const label = nonBlank.max(120);
const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'Use lower case letters, digits and hyphens.');
const typeName = nonBlank.max(120);

const graphObjectSchema = z
  .object({
    /** Stable id. A learner never sees it, a test and an export depend on it. */
    id,
    /** The type or object the node stands for, for example `Eligibility`. */
    label,
  })
  .strict();

const arrowSchema = z
  .object({
    id,
    label,
    from: id,
    to: id,
  })
  .strict();

const equationSchema = z
  .object({
    id,
    /** How a reader says the equation out loud. */
    statement: label,
    /** Arrow ids in composition order. */
    left: z.array(id).min(1),
    right: z.array(id).min(1),
  })
  .strict();

const layoutSchema = z
  .object({
    nodes: z
      .array(z.object({ id, x: z.number(), y: z.number() }).strict())
      .default([]),
  })
  .strict();

const graphBody = {
  objects: z.array(graphObjectSchema).min(1),
  arrows: z.array(arrowSchema).default([]),
  equations: z.array(equationSchema).default([]),
};

const layout = z.object({ layout: layoutSchema.optional() }).strict();

const graphDocumentSchema = z
  .object({
    schemaVersion: z.literal(DIAGRAM_SCHEMA_VERSION),
    kind: z.literal('directed-graph'),
    id,
    title: label,
    ...graphBody,
    ...layout.shape,
  })
  .strict();

const commutativeDocumentSchema = z
  .object({
    schemaVersion: z.literal(DIAGRAM_SCHEMA_VERSION),
    kind: z.literal('commutative-diagram'),
    id,
    title: label,
    ...graphBody,
    ...layout.shape,
  })
  .strict();

const portSchema = z
  .object({
    id,
    label,
    type: typeName,
  })
  .strict();

const boxSchema = z
  .object({
    id,
    label,
    /** Ordered: the order is the tensor factor order of the box. */
    inputs: z.array(portSchema).default([]),
    outputs: z.array(portSchema).default([]),
  })
  .strict();

const endpointSchema = z.object({ box: id, port: id }).strict();

const wireSchema = z
  .object({
    id,
    from: endpointSchema,
    to: endpointSchema,
  })
  .strict();

const crossingSchema = z
  .object({ id, over: id, under: id })
  .strict();

const stringDocumentSchema = z
  .object({
    schemaVersion: z.literal(DIAGRAM_SCHEMA_VERSION),
    kind: z.literal('string-diagram'),
    id,
    title: label,
    /** The declared monoidal structure. A crossing is legal only under a braiding. */
    structure: z
      .object({
        tensor: label,
        braided: z.boolean(),
        symmetric: z.boolean(),
      })
      .strict(),
    boxes: z.array(boxSchema).min(1),
    wires: z.array(wireSchema).default([]),
    crossings: z.array(crossingSchema).default([]),
    ...layout.shape,
  })
  .strict();

const attributeSchema = z.object({ id, name: label, key: z.boolean() }).strict();

const entitySchema = z
  .object({ id, label, attributes: z.array(attributeSchema).min(1) })
  .strict();

const relationshipSchema = z
  .object({
    id,
    label,
    from: id,
    to: id,
    cardinality: z.enum(['1-1', '1-n', 'n-1', 'n-n']),
  })
  .strict();

const erDocumentSchema = z
  .object({
    schemaVersion: z.literal(DIAGRAM_SCHEMA_VERSION),
    kind: z.literal('entity-relationship'),
    id,
    title: label,
    entities: z.array(entitySchema).min(1),
    relationships: z.array(relationshipSchema).default([]),
    ...layout.shape,
  })
  .strict();

const stateSchema = z.object({ id, label }).strict();
const eventSchema = z.object({ id, label }).strict();
const transitionSchema = z.object({ id, from: id, event: id, to: id }).strict();

const stateMachineSchema = z
  .object({
    schemaVersion: z.literal(DIAGRAM_SCHEMA_VERSION),
    kind: z.literal('state-machine'),
    id,
    title: label,
    initial: id,
    states: z.array(stateSchema).min(1),
    events: z.array(eventSchema),
    transitions: z.array(transitionSchema).default([]),
    ...layout.shape,
  })
  .strict();

const mappingSchema = z.object({ source: id, target: id }).strict();

const functorDocumentSchema = z
  .object({
    schemaVersion: z.literal(DIAGRAM_SCHEMA_VERSION),
    kind: z.literal('functor'),
    id,
    title: label,
    source: z.object(graphBody).strict(),
    target: z.object(graphBody).strict(),
    onObjects: z.array(mappingSchema),
    onArrows: z.array(mappingSchema),
    ...layout.shape,
  })
  .strict();

export const diagramDocumentSchema = z.discriminatedUnion('kind', [
  graphDocumentSchema,
  commutativeDocumentSchema,
  stringDocumentSchema,
  erDocumentSchema,
  stateMachineSchema,
  functorDocumentSchema,
]);

export type DiagramDocument = z.infer<typeof diagramDocumentSchema>;
export type DiagramObject = z.infer<typeof graphObjectSchema>;
export type DiagramArrow = z.infer<typeof arrowSchema>;
export type DiagramEquation = z.infer<typeof equationSchema>;
export type DiagramBox = z.infer<typeof boxSchema>;
export type DiagramPort = z.infer<typeof portSchema>;
export type DiagramWire = z.infer<typeof wireSchema>;

export const DIAGRAM_ISSUE_CODES = [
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

export type DiagramIssueCode = (typeof DIAGRAM_ISSUE_CODES)[number];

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
    const issues = parsed.error.issues.map((issue) => ({
      path: issue.path.length === 0 ? 'document' : issue.path.join('.'),
      code: 'SCHEMA' as const,
      message: issue.message,
    }));
    return { ok: false, issues };
  }
  return { ok: true, document: parsed.data };
}

const unique = <T>(list: readonly T[], keyOf: (item: T) => string, where: (item: T) => string) => {
  const issues: DiagramIssue[] = [];
  const seen = new Set<string>();
  for (const item of list) {
    const key = keyOf(item);
    if (seen.has(key)) {
      issues.push({
        path: where(item),
        code: 'DUPLICATE_ID',
        message: `Id ${key} is used twice.`,
      });
    }
    seen.add(key);
  }
  return issues;
};

interface GraphCheck {
  readonly issues: DiagramIssue[];
  readonly objectIds: Set<string>;
  readonly arrowById: Map<string, DiagramArrow>;
}

function checkGraph(
  body: { objects: readonly DiagramObject[]; arrows: readonly DiagramArrow[]; equations: readonly DiagramEquation[] },
  prefix: string,
): GraphCheck {
  const issues: DiagramIssue[] = [
    ...unique(body.objects, (item) => item.id, (item) => `${prefix}objects[${item.id}]`),
    ...unique(body.arrows, (item) => item.id, (item) => `${prefix}arrows[${item.id}]`),
    ...unique(body.equations, (item) => item.id, (item) => `${prefix}equations[${item.id}]`),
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
    const sides = [equation.left, equation.right] as const;
    const ends: Array<{ start: string; end: string } | null> = [];

    sides.forEach((side, sideIndex) => {
      const first = arrowById.get(side[0] ?? '');
      if (first === undefined) {
        issues.push({
          path: `${prefix}equations[${index}].${sideIndex === 0 ? 'left' : 'right'}[0]`,
          code: 'UNKNOWN_REFERENCE',
          message: `Arrow ${side[0]} is not in the diagram.`,
        });
        ends.push(null);
        return;
      }
      let previous = first;
      for (const [position, arrowId] of side.entries()) {
        const arrow = arrowById.get(arrowId);
        if (arrow === undefined) {
          issues.push({
            path: `${prefix}equations[${index}].${sideIndex === 0 ? 'left' : 'right'}[${position}]`,
            code: 'UNKNOWN_REFERENCE',
            message: `Arrow ${arrowId} is not in the diagram.`,
          });
          ends.push(null);
          return;
        }
        if (previous !== arrow && previous.to !== arrow.from) {
          issues.push({
            path: `${prefix}equations[${index}].${sideIndex === 0 ? 'left' : 'right'}[${position}]`,
            code: 'NOT_COMPOSABLE',
            message: `Arrow ${arrowId} does not start where ${previous.id} ends.`,
          });
        }
        previous = arrow;
      }
      ends.push({ start: first.from, end: previous.to });
    });

    const [left, right] = ends;
    if (left !== null && left !== undefined && right !== null && right !== undefined) {
      if (left.start !== right.start || left.end !== right.end) {
        issues.push({
          path: `${prefix}equations[${index}]`,
          code: 'NOT_PARALLEL',
          message: `The two paths do not have the same start and end, so they cannot be equal.`,
        });
      }
    }
  });

  return { issues, objectIds, arrowById };
}

function checkStringDiagram(document: Extract<DiagramDocument, { kind: 'string-diagram' }>): DiagramIssue[] {
  const issues: DiagramIssue[] = [
    ...unique(document.boxes, (box) => box.id, (box) => `boxes[${box.id}]`),
    ...unique(document.wires, (wire) => wire.id, (wire) => `wires[${wire.id}]`),
    ...unique(document.crossings, (crossing) => crossing.id, (crossing) => `crossings[${crossing.id}]`),
  ];

  if (document.structure.symmetric && !document.structure.braided) {
    issues.push({
      path: 'structure.braided',
      code: 'SCHEMA',
      message: 'A symmetric monoidal structure is braided; set braided to true.',
    });
  }

  const boxes = new Map(document.boxes.map((box) => [box.id, box]));
  const inputPorts = new Map<string, Set<string>>();
  const outputPorts = new Map<string, Set<string>>();
  for (const box of document.boxes) {
    issues.push(
      ...unique(box.inputs, (port) => port.id, (port) => `boxes[${box.id}].inputs[${port.id}]`),
      ...unique(box.outputs, (port) => port.id, (port) => `boxes[${box.id}].outputs[${port.id}]`),
    );
    inputPorts.set(box.id, new Set(box.inputs.map((port) => port.id)));
    outputPorts.set(box.id, new Set(box.outputs.map((port) => port.id)));
  }

  const wireById = new Map(document.wires.map((wire) => [wire.id, wire]));
  const inbound = new Map<string, number>();
  const outbound = new Map<string, number>();
  const portType = new Map<string, string>();

  for (const box of document.boxes) {
    for (const port of box.inputs) portType.set(`${box.id}:in:${port.id}`, port.type);
    for (const port of box.outputs) portType.set(`${box.id}:out:${port.id}`, port.type);
  }

  document.wires.forEach((wire, index) => {
    const sourceBox = boxes.get(wire.from.box);
    const targetBox = boxes.get(wire.to.box);
    if (sourceBox === undefined || !outputPorts.get(wire.from.box)?.has(wire.from.port)) {
      issues.push({
        path: `wires[${index}].from`,
        code: 'UNKNOWN_REFERENCE',
        message: `Output port ${wire.from.box}:${wire.from.port} does not exist.`,
      });
    }
    if (targetBox === undefined || !inputPorts.get(wire.to.box)?.has(wire.to.port)) {
      issues.push({
        path: `wires[${index}].to`,
        code: 'UNKNOWN_REFERENCE',
        message: `Input port ${wire.to.box}:${wire.to.port} does not exist.`,
      });
    }

    const fromKey = `${wire.from.box}:out:${wire.from.port}`;
    const toKey = `${wire.to.box}:in:${wire.to.port}`;
    const fromType = portType.get(fromKey);
    const toType = portType.get(toKey);
    if (fromType !== undefined && toType !== undefined && fromType !== toType) {
      issues.push({
        path: `wires[${index}]`,
        code: 'TYPE_MISMATCH',
        message: `Port type ${fromType} does not meet ${toType}.`,
      });
    }

    const inCount = (inbound.get(toKey) ?? 0) + 1;
    inbound.set(toKey, inCount);
    if (inCount === 2) {
      issues.push({
        path: `wires[${index}].to`,
        code: 'IMPLICIT_MERGE',
        message: `Two wires end at ${wire.to.box}:${wire.to.port}. A merge needs an explicit box.`,
      });
    }

    const outCount = (outbound.get(fromKey) ?? 0) + 1;
    outbound.set(fromKey, outCount);
    if (outCount === 2) {
      issues.push({
        path: `wires[${index}].from`,
        code: 'IMPLICIT_COPY',
        message: `One output feeds two wires from ${wire.from.box}:${wire.from.port}. A copy needs an explicit box.`,
      });
    }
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
  document.crossings.forEach((crossing, index) => {
    for (const end of ['over', 'under'] as const) {
      if (!wireById.has(crossing[end])) {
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

function checkEntityRelationship(
  document: Extract<DiagramDocument, { kind: 'entity-relationship' }>,
): DiagramIssue[] {
  const issues: DiagramIssue[] = [
    ...unique(document.entities, (entity) => entity.id, (entity) => `entities[${entity.id}]`),
    ...unique(
      document.relationships,
      (relationship) => relationship.id,
      (relationship) => `relationships[${relationship.id}]`,
    ),
  ];

  const entityIds = new Set(document.entities.map((entity) => entity.id));

  document.entities.forEach((entity, index) => {
    issues.push(
      ...unique(
        entity.attributes,
        (attribute) => attribute.id,
        (attribute) => `entities[${index}].attributes[${attribute.id}]`,
      ),
    );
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

function checkStateMachine(
  document: Extract<DiagramDocument, { kind: 'state-machine' }>,
): DiagramIssue[] {
  const issues: DiagramIssue[] = [
    ...unique(document.states, (state) => state.id, (state) => `states[${state.id}]`),
    ...unique(document.events, (event) => event.id, (event) => `events[${event.id}]`),
    ...unique(document.transitions, (transition) => transition.id, (transition) => `transitions[${transition.id}]`),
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
        if (transition.from === current && stateIds.has(transition.to) && !reached.has(transition.to)) {
          reached.add(transition.to);
          queue.push(transition.to);
        }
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

function checkFunctor(document: Extract<DiagramDocument, { kind: 'functor' }>): DiagramIssue[] {
  const source = checkGraph(document.source, 'source.');
  const target = checkGraph(document.target, 'target.');
  const issues = [...source.issues, ...target.issues];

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
    const expectedFrom = objectMap.get(arrow.from);
    const expectedTo = objectMap.get(arrow.to);
    if (image.from !== expectedFrom || image.to !== expectedTo) {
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
      const { issues } = checkGraph(document, '');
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
