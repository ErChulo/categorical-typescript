import { describe, expect, it } from 'vitest';
import { validateDiagram } from './diagram.ts';
import {
  addAnnotation,
  addModelItem,
  addPredicate,
  addPredicateCondition,
  addPredicateInput,
  createWorkbenchProject,
  parseWorkbenchText,
  removeAnnotation,
  removeModelItem,
  removePredicate,
  removePredicateInput,
  setCode,
  type WorkbenchProject,
  type WorkbenchUpdate,
} from './workbench.ts';
import {
  caseState,
  compositesText,
  modelDiagram,
  placeOfLine,
  programOf,
  promptText,
  skeletonText,
  testsText,
  typesText,
} from './workbenchCode.ts';

const NOW = '2026-12-25T00:00:00.000Z';

function ok(result: WorkbenchUpdate): WorkbenchProject {
  if (!result.ok) throw new Error(result.error);
  return result.project;
}
const refused = (result: WorkbenchUpdate): string => (result.ok ? 'accepted' : result.error);

const object = (id: string, name: string, shape: 'number' | 'boolean' = 'number') => ({
  id, annotationId: null, name, shape, fields: [],
});
const arrow = (id: string, name: string, from: string, to: string) => ({
  id, annotationId: null, name, from, to,
});

/** Fictional rule: a pension can start at 65 with 5 years. Monthly pay becomes yearly pay. */
function sample(): WorkbenchProject {
  let project = createWorkbenchProject('WB-T', NOW);
  project = ok(addAnnotation(project, { term: 'can start', role: 'predicate' }, 'AN-01', NOW));
  project = ok(addAnnotation(project, { term: 'age', role: 'attribute' }, 'AN-02', NOW));
  project = ok(addAnnotation(project, { term: 'member', role: 'entity' }, 'AN-03', NOW));
  project = ok(addPredicate(project, { annotationId: 'AN-01', name: 'canStart' }, 'PD-01', NOW));
  project = ok(addPredicateInput(project, 'PD-01', { annotationId: 'AN-02', name: 'age', type: 'number' }, 'IN-01', NOW));
  project = ok(addPredicateCondition(project, 'PD-01', { inputId: 'IN-01', operator: 'gte', value: '65' }, 'CO-01', NOW));
  project = ok(addModelItem(project, 'objects', {
    id: 'OB-01', annotationId: 'AN-03', name: 'Member', shape: 'record', fields: [{ name: 'monthly', type: 'number' }],
  }, NOW));
  project = ok(addModelItem(project, 'objects', object('OB-02', 'Monthly'), NOW));
  project = ok(addModelItem(project, 'objects', object('OB-03', 'Yearly'), NOW));
  project = ok(addModelItem(project, 'arrows', arrow('AR-01', 'monthlyOf', 'OB-01', 'OB-02'), NOW));
  project = ok(addModelItem(project, 'arrows', arrow('AR-02', 'yearlyOf', 'OB-02', 'OB-03'), NOW));
  project = ok(addModelItem(project, 'arrows', arrow('AR-03', 'yearlyDirect', 'OB-01', 'OB-03'), NOW));
  project = ok(addModelItem(project, 'equations', { id: 'EQ-01', left: ['AR-01', 'AR-02'], right: ['AR-03'] }, NOW));
  return ok(addModelItem(project, 'cases', { id: 'CA-01', predicateId: 'PD-01', values: { 'IN-01': '65' }, expected: true }, NOW));
}

describe('workbench model', () => {
  it('reloads what it accepts', () => {
    const project = sample();
    expect(parseWorkbenchText(JSON.stringify(project))).toEqual({ ok: true, project });
  });

  it('gives a version 2 project an empty model', () => {
    const { objects: _o, arrows: _a, equations: _e, cases: _c, code: _code, ...old } = createWorkbenchProject('WB-2', NOW);
    const parsed = parseWorkbenchText(JSON.stringify({ ...old, schemaVersion: 2 }));
    expect(parsed).toEqual({ ok: true, project: createWorkbenchProject('WB-2', NOW) });
    expect(parseWorkbenchText(JSON.stringify({ ...createWorkbenchProject('WB-2', NOW), schemaVersion: 2 })).ok).toBe(false);
  });

  it('writes one valid diagram document', () => {
    const document = modelDiagram(sample());
    expect(document?.kind).toBe('commutative-diagram');
    expect(document === null ? null : validateDiagram(document)).toEqual([]);
    expect(modelDiagram(createWorkbenchProject('WB-E', NOW))).toBeNull();
  });

  it('refuses an arrow to nothing, a broken path and paths with other ends', () => {
    const project = sample();
    expect(refused(addModelItem(project, 'arrows', arrow('AR-09', 'lost', 'OB-01', 'OB-99'), NOW))).toContain('OB-99 does not exist');
    expect(refused(addModelItem(project, 'equations', { id: 'EQ-02', left: ['AR-02', 'AR-01'], right: ['AR-03'] }, NOW))).toContain('must start where');
    expect(refused(addModelItem(project, 'equations', { id: 'EQ-02', left: ['AR-01'], right: ['AR-03'] }, NOW))).toContain('same start and the same end');
    expect(refused(addModelItem(project, 'equations', { id: 'EQ-02', left: ['AR-03'], right: ['AR-03'] }, NOW))).toContain('same path');
  });

  it('refuses a name that the generated code already has', () => {
    const project = sample();
    expect(refused(addModelItem(project, 'objects', object('OB-04', 'CanStartInput'), NOW))).toContain('already used');
    expect(refused(addModelItem(project, 'objects', object('OB-04', 'Promise'), NOW))).toContain('not a type name');
    expect(refused(addModelItem(project, 'arrows', arrow('AR-04', 'canStart', 'OB-01', 'OB-02'), NOW))).toContain('already used');
    expect(refused(addModelItem(project, 'arrows', arrow('AR-04', 'return', 'OB-01', 'OB-02'), NOW))).toContain('lower camel case');
  });

  it('refuses a case value of the wrong type and a second item with the same id', () => {
    const project = sample();
    const item = { id: 'CA-02', predicateId: 'PD-01', values: { 'IN-01': 'old' }, expected: true };
    expect(refused(addModelItem(project, 'cases', item, NOW))).toContain('not a valid number literal');
    expect(refused(addModelItem(project, 'cases', { ...item, id: 'CA-01', values: {} }, NOW))).toContain('share an id');
  });

  it('removes what depends on a removed item, and keeps the rest', () => {
    const project = sample();
    const noObject = removeModelItem(project, 'objects', 'OB-02', NOW);
    expect(noObject.arrows.map((item) => item.id)).toEqual(['AR-03']);
    expect(noObject.equations).toEqual([]);
    expect(removeModelItem(project, 'arrows', 'AR-01', NOW).equations).toEqual([]);
    expect(removeModelItem(project, 'cases', 'CA-01', NOW).cases).toEqual([]);
    expect(removePredicate(project, 'PD-01', NOW).cases).toEqual([]);
    const noInput = removePredicateInput(project, 'PD-01', 'IN-01', NOW);
    expect(noInput.predicates[0]?.inputs).toEqual([]);
    expect(noInput.cases[0]?.values).toEqual({});
    expect(refused(removeAnnotation(project, 'AN-03', NOW))).toContain('AN-03 does not exist');
  });
});

describe('workbench code', () => {
  it('writes types, signatures and paths, and no function body', () => {
    const project = sample();
    expect(typesText(project)).toContain('export interface Member {\n  readonly monthly: number;\n}');
    expect(typesText(project)).toContain('export type Yearly = number;');
    expect(typesText(project)).toContain('export function canStart(input: CanStartInput): boolean {');
    expect(skeletonText(project)).toContain("export function yearlyOf(input: Monthly): Yearly {\n  throw new Error('yearlyOf is not written.');");
    expect(compositesText(project)).toContain('equation1Left = (input: Member): Yearly => yearlyOf(monthlyOf(input));');
    expect(compositesText(project)).toContain('yearlyOf ∘ monthlyOf = yearlyDirect');
  });

  it('writes a test for a complete case only', () => {
    const project = sample();
    expect(testsText(project)).toBe("check('CA-01', canStart({ age: 65 }), true);\n");
    const more = ok(addModelItem(project, 'cases', { id: 'CA-02', predicateId: 'PD-01', values: {}, expected: true }, NOW));
    expect(testsText(more)).toBe(testsText(project));
    const predicate = project.predicates[0];
    if (predicate === undefined) throw new Error('missing predicate');
    const inputs: readonly Record<string, string>[] = [{ 'IN-01': '65' }, { 'IN-01': '64' }, {}];
    const states = inputs.map((values) =>
      caseState(predicate, { id: 'X', predicateId: 'PD-01', values, expected: true }));
    expect(states).toEqual(['agrees', 'differs', 'incomplete']);
  });

  it('names the part and the line of a diagnostic', () => {
    const project = ok(setCode(sample(), 'const first = 1;\nconst second = 2;', NOW));
    const program = programOf(project);
    const at = program.text.split('\n').findIndex((line) => line === 'const second = 2;');
    expect(placeOfLine(program, at)).toEqual({ part: 'code', line: 2 });
    expect(placeOfLine(program, 0)).toEqual({ part: 'types', line: 1 });
    expect(placeOfLine(program, program.text.split('\n').findIndex((line) => line.startsWith("check('CA-01'"))).part).toBe('tests');
  });

  it('writes a prompt with the requirement, the types, the tests and the limits', () => {
    const text = promptText(sample(), 'en');
    for (const part of ['interface Member', 'yearlyDirect(input', "check('CA-01'", 'Do not guess', 'yearlyOf ∘ monthlyOf']) {
      expect(text).toContain(part);
    }
    expect(promptText(sample(), 'es')).toContain('No adivines');
  });
});
