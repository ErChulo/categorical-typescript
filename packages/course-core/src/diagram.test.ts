import { describe, expect, it } from 'vitest';
import {
  DIAGRAM_SCHEMA_VERSION,
  isDiagramValid,
  parseDiagramDocument,
  validateDiagram,
  type DiagramDocument,
} from './diagram.ts';

/** Parse a fixture and fail loudly when the schema rejects it. */
function mustParse(raw: unknown): DiagramDocument {
  const result = parseDiagramDocument(raw);
  if (!result.ok) {
    throw new Error(`fixture rejected: ${result.issues.map((issue) => issue.message).join('; ')}`);
  }
  return result.document;
}

const codes = (raw: unknown): string[] => {
  const result = parseDiagramDocument(raw);
  if (!result.ok) return ['SCHEMA'];
  return validateDiagram(result.document).map((issue) => issue.code);
};

/** Technique 1: a typed graph, the shell lesson in graph form. */
const graph = {
  schemaVersion: DIAGRAM_SCHEMA_VERSION,
  kind: 'directed-graph',
  id: 'g-shell',
  title: 'Directory to listing',
  objects: [
    { id: 'path', label: 'Absolute path' },
    { id: 'listing', label: 'File names' },
  ],
  arrows: [{ id: 'ls', label: 'ls', from: 'path', to: 'listing' }],
};

/** Technique 6: a square whose two composites are stated equal. */
const square = {
  schemaVersion: DIAGRAM_SCHEMA_VERSION,
  kind: 'commutative-diagram',
  id: 'g-square',
  title: 'Two ways to reach D',
  objects: [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
    { id: 'c', label: 'C' },
    { id: 'd', label: 'D' },
  ],
  arrows: [
    { id: 'f', label: 'f', from: 'a', to: 'b' },
    { id: 'g', label: 'g', from: 'a', to: 'c' },
    { id: 'h', label: 'h', from: 'b', to: 'd' },
    { id: 'k', label: 'k', from: 'c', to: 'd' },
  ],
  equations: [
    { id: 'e1', statement: 'f then h equals g then k', left: ['f', 'h'], right: ['g', 'k'] },
  ],
};

const stringDiagram = {
  schemaVersion: DIAGRAM_SCHEMA_VERSION,
  kind: 'string-diagram',
  id: 's-count',
  title: 'Read, count, print',
  structure: { tensor: '×', braided: true, symmetric: true },
  boxes: [
    { id: 'read', label: 'read', inputs: [], outputs: [{ id: 'out', label: 'text', type: 'string' }] },
    {
      id: 'count',
      label: 'count',
      inputs: [{ id: 'in', label: 'text', type: 'string' }],
      outputs: [{ id: 'out', label: 'count', type: 'number' }],
    },
    { id: 'print', label: 'print', inputs: [{ id: 'in', label: 'count', type: 'number' }], outputs: [] },
  ],
  wires: [
    { id: 'w1', from: { box: 'read', port: 'out' }, to: { box: 'count', port: 'in' } },
    { id: 'w2', from: { box: 'count', port: 'out' }, to: { box: 'print', port: 'in' } },
  ],
};

const erDiagram = {
  schemaVersion: DIAGRAM_SCHEMA_VERSION,
  kind: 'entity-relationship',
  id: 'er-plan',
  title: 'Members and plans',
  entities: [
    {
      id: 'member',
      label: 'Member',
      attributes: [
        { id: 'a1', name: 'memberId', key: true },
        { id: 'a2', name: 'age', key: false },
      ],
    },
    {
      id: 'plan',
      label: 'Plan',
      attributes: [{ id: 'a3', name: 'planId', key: true }],
    },
  ],
  relationships: [
    { id: 'r1', label: 'enrols in', from: 'member', to: 'plan', cardinality: 'n-n' },
  ],
};

const stateMachine = {
  schemaVersion: DIAGRAM_SCHEMA_VERSION,
  kind: 'state-machine',
  id: 'sm-eligibility',
  title: 'Eligibility check',
  initial: 'new',
  states: [
    { id: 'new', label: 'New' },
    { id: 'eligible', label: 'Eligible' },
    { id: 'ineligible', label: 'Ineligible' },
  ],
  events: [
    { id: 'check', label: 'check' },
    { id: 'fail', label: 'fail' },
  ],
  transitions: [
    { id: 't1', from: 'new', event: 'check', to: 'eligible' },
    { id: 't2', from: 'new', event: 'fail', to: 'ineligible' },
  ],
};

const functor = {
  schemaVersion: DIAGRAM_SCHEMA_VERSION,
  kind: 'functor',
  id: 'f-to-list',
  title: 'Set to list',
  source: {
    objects: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ],
    arrows: [{ id: 'f', label: 'f', from: 'a', to: 'b' }],
    equations: [],
  },
  target: {
    objects: [
      { id: 'x', label: 'List A' },
      { id: 'y', label: 'List B' },
    ],
    arrows: [{ id: 'map', label: 'map f', from: 'x', to: 'y' }],
    equations: [],
  },
  onObjects: [
    { source: 'a', target: 'x' },
    { source: 'b', target: 'y' },
  ],
  onArrows: [{ source: 'f', target: 'map' }],
};

describe('diagram schema', () => {
  it('accepts a document of each supported kind', () => {
    for (const fixture of [graph, square, stringDiagram, erDiagram, stateMachine, functor]) {
      expect(parseDiagramDocument(fixture).ok).toBe(true);
    }
  });

  it('rejects an unknown schema version and names the field', () => {
    const result = parseDiagramDocument({ ...graph, schemaVersion: 2 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues[0]?.path).toBe('schemaVersion');
      expect(result.issues[0]?.code).toBe('SCHEMA');
    }
  });

  it('rejects an extra field, so a typo cannot pass silently', () => {
    expect(parseDiagramDocument({ ...graph, extra: true }).ok).toBe(false);
  });

  it('rejects an id with a space', () => {
    expect(parseDiagramDocument({ ...graph, id: 'not valid' }).ok).toBe(false);
  });
});

describe('typed graphs and equations', () => {
  it('accepts a graph with no equations', () => {
    expect(isDiagramValid(mustParse(graph))).toBe(true);
  });

  it('accepts a stated equation between parallel paths', () => {
    expect(isDiagramValid(mustParse(square))).toBe(true);
  });

  it('rejects two paths that do not start and end together', () => {
    const broken = {
      ...square,
      equations: [{ id: 'e1', statement: 'wrong', left: ['f', 'h'], right: ['h', 'k'] }],
    };
    expect(codes(broken)).toContain('NOT_PARALLEL');
  });

  it('rejects a path whose arrows do not compose', () => {
    const broken = {
      ...square,
      equations: [{ id: 'e1', statement: 'wrong', left: ['h', 'f'], right: ['g', 'k'] }],
    };
    expect(codes(broken)).toContain('NOT_COMPOSABLE');
  });

  it('rejects an equation that names an arrow outside the diagram', () => {
    const broken = {
      ...square,
      equations: [{ id: 'e1', statement: 'wrong', left: ['f', 'zzz'], right: ['g', 'k'] }],
    };
    expect(codes(broken)).toContain('UNKNOWN_REFERENCE');
  });

  it('rejects an equation on a directed graph, because a graph states none', () => {
    const broken = {
      ...graph,
      equations: [{ id: 'e1', statement: 'ls is ls', left: ['ls'], right: ['ls'] }],
    };
    expect(codes(broken)).toContain('GRAPH_HAS_EQUATION');
  });

  it('rejects a commutative diagram with no equation', () => {
    const broken = { ...square, equations: [] };
    expect(codes(broken)).toContain('MISSING_EQUATION');
  });

  it('rejects an arrow that points at an object outside the diagram', () => {
    const broken = {
      ...graph,
      arrows: [{ id: 'ls', label: 'ls', from: 'path', to: 'nowhere' }],
    };
    expect(codes(broken)).toContain('UNKNOWN_REFERENCE');
  });

  it('rejects a reused object id', () => {
    const broken = { ...graph, objects: [...graph.objects, { id: 'path', label: 'Again' }] };
    expect(codes(broken)).toContain('DUPLICATE_ID');
  });
});

describe('string diagrams', () => {
  it('accepts compatible typed ports joined by one wire each', () => {
    expect(isDiagramValid(mustParse(stringDiagram))).toBe(true);
  });

  it('accepts a crossing under a declared braiding', () => {
    const crossed = {
      ...stringDiagram,
      crossings: [{ id: 'c1', over: 'w1', under: 'w2' }],
    };
    expect(isDiagramValid(mustParse(crossed))).toBe(true);
  });

  it('rejects a crossing with no braiding', () => {
    const broken = {
      ...stringDiagram,
      structure: { tensor: '×', braided: false, symmetric: false },
      crossings: [{ id: 'c1', over: 'w1', under: 'w2' }],
    };
    expect(codes(broken)).toContain('UNAUTHORISED_CROSSING');
  });

  it('rejects a symmetry that is not braided', () => {
    const broken = { ...stringDiagram, structure: { tensor: '×', braided: false, symmetric: true } };
    expect(codes(broken)).toContain('SCHEMA');
  });

  it('rejects a wire between ports of different types', () => {
    const broken = {
      ...stringDiagram,
      wires: [
        stringDiagram.wires[0],
        { id: 'w2', from: { box: 'read', port: 'out' }, to: { box: 'print', port: 'in' } },
      ],
    };
    expect(codes(broken)).toContain('TYPE_MISMATCH');
  });

  it('rejects two wires that merge into one input port', () => {
    const broken = {
      ...stringDiagram,
      boxes: [...stringDiagram.boxes, { id: 'other', label: 'other', inputs: [], outputs: [{ id: 'out', label: 'text', type: 'string' }] }],
      wires: [
        ...stringDiagram.wires,
        { id: 'w3', from: { box: 'other', port: 'out' }, to: { box: 'count', port: 'in' } },
      ],
    };
    expect(codes(broken)).toContain('IMPLICIT_MERGE');
  });

  it('rejects one output that feeds two wires', () => {
    const broken = {
      ...stringDiagram,
      boxes: [...stringDiagram.boxes, { id: 'other', label: 'other', inputs: [{ id: 'in', label: 'text', type: 'string' }], outputs: [] }],
      wires: [
        ...stringDiagram.wires,
        { id: 'w3', from: { box: 'read', port: 'out' }, to: { box: 'other', port: 'in' } },
      ],
    };
    expect(codes(broken)).toContain('IMPLICIT_COPY');
  });

  it('rejects a wire that starts at an input port', () => {
    const broken = {
      ...stringDiagram,
      wires: [{ id: 'w1', from: { box: 'count', port: 'in' }, to: { box: 'count', port: 'in' } }],
    };
    expect(codes(broken)).toContain('UNKNOWN_REFERENCE');
  });

  it('reports a port with no wire', () => {
    const broken = {
      ...stringDiagram,
      wires: [stringDiagram.wires[0]],
    };
    expect(codes(broken)).toContain('OPEN_PORT');
  });
});

describe('entity-relationship and state machines', () => {
  it('accepts entities with keys and one relationship', () => {
    expect(isDiagramValid(mustParse(erDiagram))).toBe(true);
  });

  it('rejects an entity with no key attribute', () => {
    const broken = {
      ...erDiagram,
      entities: erDiagram.entities.map((entity) =>
        entity.id === 'plan'
          ? { ...entity, attributes: entity.attributes.map((attribute) => ({ ...attribute, key: false })) }
          : entity,
      ),
    };
    expect(codes(broken)).toContain('MISSING_KEY');
  });

  it('rejects a relationship to an entity that is not there', () => {
    const broken = {
      ...erDiagram,
      relationships: [{ id: 'r1', label: 'owns', from: 'member', to: 'ghost', cardinality: '1-n' }],
    };
    expect(codes(broken)).toContain('UNKNOWN_REFERENCE');
  });

  it('accepts a state machine whose states are all reachable', () => {
    expect(isDiagramValid(mustParse(stateMachine))).toBe(true);
  });

  it('rejects an unreachable state', () => {
    const broken = {
      ...stateMachine,
      states: [...stateMachine.states, { id: 'forgotten', label: 'Forgotten' }],
    };
    expect(codes(broken)).toContain('UNREACHABLE_STATE');
  });

  it('rejects an initial state that is not a state', () => {
    const broken = { ...stateMachine, initial: 'ghost' };
    expect(codes(broken)).toContain('MISSING_INITIAL_STATE');
  });

  it('rejects a transition on an event that is not declared', () => {
    const broken = {
      ...stateMachine,
      transitions: [
        { id: 't1', from: 'new', event: 'ghost', to: 'eligible' },
        stateMachine.transitions[1],
      ],
    };
    expect(codes(broken)).toContain('UNKNOWN_REFERENCE');
  });
});

describe('functors', () => {
  it('accepts a functor that preserves endpoints', () => {
    expect(isDiagramValid(mustParse(functor))).toBe(true);
  });

  it('rejects an image that reverses an arrow', () => {
    const broken = {
      ...functor,
      target: {
        ...functor.target,
        arrows: [{ id: 'map', label: 'map f', from: 'y', to: 'x' }],
      },
    };
    expect(codes(broken)).toContain('ENDPOINT_NOT_PRESERVED');
  });

  it('rejects a source object with no image', () => {
    const broken = { ...functor, onObjects: [{ source: 'a', target: 'x' }] };
    expect(codes(broken)).toContain('UNKNOWN_REFERENCE');
  });

  it('rejects a functor whose source graph is broken', () => {
    const broken = {
      ...functor,
      source: {
        ...functor.source,
        arrows: [{ id: 'f', label: 'f', from: 'a', to: 'ghost' }],
      },
    };
    expect(codes(broken)).toContain('UNKNOWN_REFERENCE');
  });
});

describe('layout and export', () => {
  it('keeps the same verdict when only the layout moves', () => {
    const moved = {
      ...square,
      layout: { nodes: [{ id: 'a', x: 400, y: 40 }] },
    };
    expect(codes(moved)).toEqual(codes(square));
    expect(isDiagramValid(mustParse(moved))).toBe(true);
  });

  it('survives a JSON round trip without changing the verdict', () => {
    const roundTripped = JSON.parse(JSON.stringify(square)) as unknown;
    expect(codes(roundTripped)).toEqual(codes(square));
    expect(isDiagramValid(mustParse(roundTripped))).toBe(true);
  });

  it('reports every problem in one pass, not only the first', () => {
    const broken = {
      ...square,
      arrows: [
        { id: 'f', label: 'f', from: 'a', to: 'ghost' },
        square.arrows[1],
        square.arrows[2],
        square.arrows[3],
      ],
    };
    expect(codes(broken).length).toBeGreaterThan(1);
  });
});
