import { describe, expect, it } from 'vitest';
import {
  CONCEPT_REGISTRY_VERSION,
  parseConceptRegistry,
  validateConceptRegistry,
  type Concept,
  type ConceptContext,
  type ConceptIssueCode,
} from './concepts.ts';

const concept = (id: string, patch: Partial<Concept> = {}): Concept => ({
  id,
  title: { en: id, es: id },
  status: 'reviewed',
  introducedIn: 'M01.L1',
  prerequisites: [],
  assessments: [{ lessonId: 'M01.L1', itemId: 'M01.L1.P1' }],
  ...patch,
});

const context: ConceptContext = {
  lessonOrder: ['M01.L1', 'M01.L2'],
  itemsByLesson: {
    'M01.L1': ['M01.L1.P1', 'M01.L1.P2'],
    'M01.L2': ['M01.L2.P1'],
  },
};

const codes = (concepts: readonly Concept[]): ConceptIssueCode[] =>
  validateConceptRegistry(concepts, context).map((issue) => issue.code);

describe('parseConceptRegistry', () => {
  it('accepts a registry with one complete concept', () => {
    const parsed = parseConceptRegistry({
      version: CONCEPT_REGISTRY_VERSION,
      concepts: [concept('C-PATHS')],
    });
    expect(parsed.ok).toBe(true);
  });

  it('rejects a reviewed concept with no assessment', () => {
    const parsed = parseConceptRegistry({
      version: CONCEPT_REGISTRY_VERSION,
      concepts: [concept('C-PATHS', { assessments: [] })],
    });
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.errors.map((error) => error.field)).toContain('concepts.0.assessments');
  });

  it('accepts a planned concept with a module and no assessment', () => {
    const parsed = parseConceptRegistry({
      version: CONCEPT_REGISTRY_VERSION,
      concepts: [
        concept('C-PATHS', {
          status: 'planned',
          introducedIn: undefined,
          plannedModule: 'M02',
          assessments: [],
        }),
      ],
    });
    expect(parsed.ok).toBe(true);
  });

  it('rejects a concept that names both a lesson and a planned module', () => {
    expect(
      parseConceptRegistry({
        version: CONCEPT_REGISTRY_VERSION,
        concepts: [concept('C-PATHS', { plannedModule: 'M02' })],
      }).ok,
    ).toBe(false);
  });

  it('rejects an unknown key', () => {
    expect(
      parseConceptRegistry({
        version: CONCEPT_REGISTRY_VERSION,
        concepts: [{ ...concept('C-PATHS'), extra: true }],
      }).ok,
    ).toBe(false);
  });

  it('rejects a wrong registry version', () => {
    expect(parseConceptRegistry({ version: 99, concepts: [] }).ok).toBe(false);
  });
});

describe('validateConceptRegistry', () => {
  it('accepts a valid registry', () => {
    expect(codes([concept('C-PATHS'), concept('C-FILES', { introducedIn: 'M01.L2' })])).toEqual([]);
  });

  it('reports a missing prerequisite id', () => {
    const issues = validateConceptRegistry(
      [concept('C-PATHS', { prerequisites: ['C-GONE'] })],
      context,
    );
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'MISSING_PREREQUISITE', conceptId: 'C-PATHS' }),
    );
  });

  it('reports a cycle and names a concept in it', () => {
    const issues = validateConceptRegistry(
      [
        concept('C-PATHS', { prerequisites: ['C-FILES'] }),
        concept('C-FILES', { prerequisites: ['C-PATHS'] }),
      ],
      context,
    );
    expect(issues.map((issue) => issue.code)).toContain('CYCLE');
    expect(issues.filter((issue) => issue.code === 'CYCLE')).toHaveLength(1);
  });

  it('reports a prerequisite that is taught later', () => {
    const issues = validateConceptRegistry(
      [
        concept('C-PATHS', { prerequisites: ['C-FILES'] }),
        concept('C-FILES', { introducedIn: 'M01.L2' }),
      ],
      context,
    );
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'ORDER_VIOLATION', conceptId: 'C-PATHS' }),
    );
  });

  it('reports a reviewed concept with no assessment', () => {
    const issues = validateConceptRegistry([concept('C-PATHS', { assessments: [] })], context);
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'MISSING_ASSESSMENT', conceptId: 'C-PATHS' }),
    );
  });

  it('accepts a planned concept with no assessment', () => {
    const issues = validateConceptRegistry(
      [
        concept('C-PATHS', {
          status: 'planned',
          introducedIn: undefined,
          plannedModule: 'M02',
          assessments: [],
        }),
      ],
      { ...context, moduleOrder: ['M01', 'M02'] },
    );
    expect(issues).toEqual([]);
  });

  it('reports a planned concept in a module that does not exist', () => {
    const issues = validateConceptRegistry(
      [
        concept('C-PATHS', {
          status: 'planned',
          introducedIn: undefined,
          plannedModule: 'M99',
          assessments: [],
        }),
      ],
      { ...context, moduleOrder: ['M01', 'M02'] },
    );
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'UNKNOWN_MODULE', conceptId: 'C-PATHS' }),
    );
  });

  it('reports an assessment item that the lesson does not hold', () => {
    const issues = validateConceptRegistry(
      [concept('C-PATHS', { assessments: [{ lessonId: 'M01.L2', itemId: 'M01.L2.P9' }] })],
      context,
    );
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'UNKNOWN_ASSESSMENT', conceptId: 'C-PATHS' }),
    );
  });

  it('reports an assessment lesson that is not in the teaching order', () => {
    const issues = validateConceptRegistry(
      [concept('C-PATHS', { assessments: [{ lessonId: 'M09.L1', itemId: 'M09.L1.P1' }] })],
      context,
    );
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'UNKNOWN_ASSESSMENT', conceptId: 'C-PATHS' }),
    );
  });

  it('reports an unknown assessment lesson even when no item list is given', () => {
    const issues = validateConceptRegistry(
      [concept('C-PATHS', { assessments: [{ lessonId: 'M09.L1', itemId: 'M09.L1.P1' }] })],
      { lessonOrder: ['M01.L1'] },
    );
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'UNKNOWN_ASSESSMENT', conceptId: 'C-PATHS' }),
    );
  });

  it('reports an item id that belongs to another lesson', () => {
    const issues = validateConceptRegistry(
      [concept('C-PATHS', { assessments: [{ lessonId: 'M01.L1', itemId: 'M01.L2.P1' }] })],
      context,
    );
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'UNKNOWN_ASSESSMENT', conceptId: 'C-PATHS' }),
    );
  });

  it('reports a known lesson with no item list in the context', () => {
    const issues = validateConceptRegistry(
      [concept('C-PATHS', { assessments: [{ lessonId: 'M01.L2', itemId: 'M01.L2.P1' }] })],
      { lessonOrder: ['M01.L1', 'M01.L2'], itemsByLesson: { 'M01.L1': ['M01.L1.P1'] } },
    );
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'UNKNOWN_ASSESSMENT', conceptId: 'C-PATHS' }),
    );
  });

  it('reports a duplicate id once', () => {
    const issues = validateConceptRegistry([concept('C-PATHS'), concept('C-PATHS')], context);
    expect(issues.filter((issue) => issue.code === 'DUPLICATE_ID')).toHaveLength(1);
  });

  it('reports a concept that is its own prerequisite', () => {
    expect(codes([concept('C-PATHS', { prerequisites: ['C-PATHS'] })])).toContain(
      'SELF_PREREQUISITE',
    );
  });

  it('reports a lesson that is not in the teaching order', () => {
    expect(codes([concept('C-PATHS', { introducedIn: 'M09.L1' })])).toContain('UNKNOWN_LESSON');
  });

  it('orders two concepts in one lesson by their registry position', () => {
    const issues = validateConceptRegistry(
      [
        concept('C-LATER', { prerequisites: ['C-FIRST'] }),
        concept('C-FIRST'),
      ],
      context,
    );
    expect(issues.map((issue) => issue.code)).toContain('ORDER_VIOLATION');
  });
});
