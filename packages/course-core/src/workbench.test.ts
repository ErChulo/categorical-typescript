import { describe, expect, it } from 'vitest';
import {
  MAX_ANNOTATIONS,
  MAX_CONDITIONS_PER_PREDICATE,
  MAX_IDENTIFIER_LENGTH,
  MAX_INPUTS_PER_PREDICATE,
  MAX_LITERAL_LENGTH,
  MAX_NOTE_LENGTH,
  MAX_PREDICATES,
  MAX_TERM_LENGTH,
  MAX_TITLE_LENGTH,
  MAX_WORKBENCH_BYTES,
  WORKBENCH_SCHEMA_VERSION,
  addAnnotation,
  addPredicate,
  addPredicateCondition,
  addPredicateInput,
  createWorkbenchProject,
  evaluatePredicate,
  formatPredicateLiteral,
  identifierFromTerm,
  isTypeScriptIdentifier,
  operatorsForValueType,
  parseWorkbenchText,
  predicateTypeScript,
  projectProblems,
  PREDICATE_VALUE_TYPES,
  removeAnnotation,
  removePredicate,
  removePredicateCondition,
  removePredicateInput,
  setPredicateCombinator,
  setRequirement,
  setTitle,
  staleAnnotations,
  validateWorkbenchProject,
  type AnnotationRole,
  type PredicateCombinator,
  type PredicateDefinition,
  type PredicateOperator,
  type PredicateValueType,
  type WorkbenchProject,
  type WorkbenchUpdate,
} from './workbench.ts';

const NOW = '2026-12-10T10:00:00.000Z';
const LATER = '2026-12-10T11:00:00.000Z';
const TEXT_EN = 'A participant vests when credited service reaches 5 years.';
const TEXT_ES = 'Un participante adquiere el derecho cuando el servicio acredita 5 años.';

function withText(): WorkbenchProject {
  const once = setRequirement(createWorkbenchProject('draft-1', NOW), 'en', TEXT_EN, NOW);
  return setRequirement(once, 'es', TEXT_ES, NOW);
}

function add(
  project: WorkbenchProject,
  term: string,
  role: AnnotationRole,
  note = '',
  id = 'a1',
): WorkbenchProject {
  const result = addAnnotation(project, { term, role, note }, id, LATER);
  if (!result.ok) throw new Error(result.error);
  return result.project;
}

function addOk(
  project: WorkbenchProject,
  input: Parameters<typeof addAnnotation>[1],
  id = 'a1',
): WorkbenchProject {
  const result = addAnnotation(project, input, id, LATER);
  if (!result.ok) throw new Error(result.error);
  return result.project;
}

function removeOk(project: WorkbenchProject, id: string): WorkbenchProject {
  const result = removeAnnotation(project, id, LATER);
  if (!result.ok) throw new Error(result.error);
  return result.project;
}

function withPredicate(): WorkbenchProject {
  let project = withText();
  project = addOk(project, { term: 'vests', role: 'predicate' }, 'AN-01');
  project = addOk(project, { term: 'credited service', role: 'attribute' }, 'AN-02');
  project = addOk(project, { term: 'status', role: 'attribute' }, 'AN-03');

  const predicate = addPredicate(project, { annotationId: 'AN-01', name: 'vests' }, 'PD-01', LATER);
  if (!predicate.ok) throw new Error(predicate.error);
  project = predicate.project;

  const service = addPredicateInput(
    project,
    'PD-01',
    { annotationId: 'AN-02', name: 'serviceMonths', type: 'number' },
    'IN-01',
    LATER,
  );
  if (!service.ok) throw new Error(service.error);
  project = service.project;

  const status = addPredicateInput(
    project,
    'PD-01',
    { annotationId: 'AN-03', name: 'status', type: 'string' },
    'IN-02',
    LATER,
  );
  if (!status.ok) throw new Error(status.error);
  return status.project;
}

function withConditions(): WorkbenchProject {
  let project = withPredicate();
  const service = addPredicateCondition(
    project,
    'PD-01',
    { inputId: 'IN-01', operator: 'gte', value: '60' },
    'CO-01',
    LATER,
  );
  if (!service.ok) throw new Error(service.error);
  project = service.project;
  const status = addPredicateCondition(
    project,
    'PD-01',
    { inputId: 'IN-02', operator: 'eq', value: 'active' },
    'CO-02',
    LATER,
  );
  if (!status.ok) throw new Error(status.error);
  return status.project;
}

function predicateOf(project: WorkbenchProject): PredicateDefinition {
  const predicate = project.predicates[0];
  if (predicate === undefined) throw new Error('missing predicate');
  return predicate;
}

describe('workbench project', () => {
  it('starts empty and versioned', () => {
    expect(createWorkbenchProject('draft-1', NOW)).toEqual({
      schemaVersion: WORKBENCH_SCHEMA_VERSION,
      id: 'draft-1',
      title: '',
      requirement: { en: '', es: '' },
      annotations: [],
      predicates: [],
      objects: [],
      arrows: [],
      equations: [],
      cases: [],
      code: null,
      updatedAt: NOW,
    });
  });

  it('trims the title and caps it', () => {
    const project = setTitle(createWorkbenchProject('draft-1', NOW), '  Pension rule  ', LATER);
    expect(project.title).toBe('Pension rule');
    expect(project.updatedAt).toBe(LATER);

    const long = setTitle(project, 'x'.repeat(MAX_TITLE_LENGTH + 10), LATER);
    expect(long.title).toHaveLength(MAX_TITLE_LENGTH);
  });

  it('keeps the other language when one text changes', () => {
    const english = setRequirement(createWorkbenchProject('draft-1', NOW), 'en', TEXT_EN, LATER);
    const both = setRequirement(english, 'es', TEXT_ES, LATER);
    expect(both.requirement).toEqual({ en: TEXT_EN, es: TEXT_ES });

    const long = setRequirement(both, 'en', 'y'.repeat(8000 + 5), LATER);
    expect(long.requirement.en).toHaveLength(8000);
    expect(long.requirement.es).toBe(TEXT_ES);
  });

  it('adds a trimmed annotation', () => {
    const project = add(withText(), '  vests  ', 'predicate', '  the vesting condition  ');
    expect(project.annotations).toEqual([
      { id: 'a1', term: 'vests', role: 'predicate', note: 'the vesting condition' },
    ]);
    expect(project.updatedAt).toBe(LATER);
  });

  it('rejects an empty term', () => {
    const result = addAnnotation(withText(), { term: '   ', role: 'entity' }, 'a1', LATER);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('annotations.0.term: The term is empty.');
  });

  it('rejects a term longer than the stored limit', () => {
    const long = 'x'.repeat(MAX_TERM_LENGTH + 1);
    const result = addAnnotation(withText(), { term: long, role: 'entity' }, 'a1', LATER);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain(`The term is longer than ${MAX_TERM_LENGTH} characters.`);
    }
  });

  it('rejects a term that is already annotated', () => {
    const once = add(withText(), 'Participant', 'entity');
    const twice = addAnnotation(once, { term: 'participant', role: 'value' }, 'a2', LATER);
    expect(twice.ok).toBe(false);
    if (!twice.ok) expect(twice.error).toContain('The term participant is already annotated.');
  });

  it('rejects an unknown role read from a file', () => {
    const project = add(withText(), 'vests', 'predicate');
    const tampered = JSON.stringify({
      ...project,
      annotations: [{ ...project.annotations[0], role: 'banana' }],
    });
    const parsed = parseWorkbenchText(tampered);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('annotations.0.role');
  });

  it('removes an unused annotation by id', () => {
    const first = add(withText(), 'vests', 'predicate', '', 'a1');
    const second = add(first, 'servicio', 'entity', '', 'a2');
    const removed = removeOk(second, 'a1');
    expect(removed.annotations.map((item) => item.id)).toEqual(['a2']);
  });

  it('refuses to remove an annotation that a predicate still reads', () => {
    const project = withPredicate();
    const owner = removeAnnotation(project, 'AN-01', LATER);
    expect(owner.ok).toBe(false);
    if (!owner.ok) expect(owner.error).toContain('used by predicate PD-01');

    const input = removeAnnotation(project, 'AN-03', LATER);
    expect(input.ok).toBe(false);
    if (!input.ok) expect(input.error).toContain('used by predicate PD-01');

    const withoutPredicate = removePredicate(project, 'PD-01', LATER);
    expect(removeAnnotation(withoutPredicate, 'AN-01', LATER).ok).toBe(true);
  });
});

describe('predicates', () => {
  it('suggests lower-camel TypeScript names from terms', () => {
    expect(identifierFromTerm('credited service')).toBe('creditedService');
    expect(identifierFromTerm('  Años acreditados ')).toBe('anosAcreditados');
    expect(identifierFromTerm('5 years')).toBe('value5Years');
    expect(identifierFromTerm('class')).toBe('valueClass');
    expect(identifierFromTerm('***')).toBe('predicate');
    expect(identifierFromTerm('x'.repeat(80))).toHaveLength(MAX_IDENTIFIER_LENGTH);
    expect(identifierFromTerm('eval')).toBe('valueEval');
    expect(identifierFromTerm('arguments')).toBe('valueArguments');
    expect(isTypeScriptIdentifier('serviceMonths')).toBe(true);
    expect(isTypeScriptIdentifier('Service')).toBe(false);
    expect(isTypeScriptIdentifier('2service')).toBe(false);
    expect(isTypeScriptIdentifier('class')).toBe(false);
    expect(isTypeScriptIdentifier('eval')).toBe(false);
    expect(isTypeScriptIdentifier('arguments')).toBe(false);
    expect(isTypeScriptIdentifier('')).toBe(false);
  });

  it('adds a predicate from a predicate or rule annotation', () => {
    let project = withText();
    project = addOk(project, { term: 'vests', role: 'predicate' }, 'AN-01');
    project = addOk(project, { term: 'minimum service', role: 'rule' }, 'AN-02');
    project = addOk(project, { term: 'participant', role: 'entity' }, 'AN-03');

    const first = addPredicate(project, { annotationId: 'AN-01', name: 'vests' }, 'PD-01', LATER);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.project.predicates).toEqual([
      {
        id: 'PD-01',
        annotationId: 'AN-01',
        name: 'vests',
        inputs: [],
        conditions: [],
        combinator: 'all',
      },
    ]);
    expect(first.project.updatedAt).toBe(LATER);

    const second = addPredicate(first.project, { annotationId: 'AN-02', name: 'hasMinimum' }, 'PD-02', LATER);
    expect(second.ok).toBe(true);

    const wrongRole = addPredicate(first.project, { annotationId: 'AN-03', name: 'participant' }, 'PD-03', LATER);
    expect(wrongRole.ok).toBe(false);
    if (!wrongRole.ok) expect(wrongRole.error).toContain('not a predicate or rule');

    const duplicate = addPredicate(first.project, { annotationId: 'AN-01', name: 'other' }, 'PD-02', LATER);
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.error).toContain('already names a predicate');

    const duplicateName = addPredicate(first.project, { annotationId: 'AN-02', name: 'vests' }, 'PD-02', LATER);
    expect(duplicateName.ok).toBe(false);
    if (!duplicateName.ok) expect(duplicateName.error).toContain('already used');

    for (const name of ['Service', 'class', '9service', 'eval', 'arguments']) {
      const badName = addPredicate(first.project, { annotationId: 'AN-02', name }, 'PD-02', LATER);
      expect(badName.ok).toBe(false);
    }
  });

  it('adds typed inputs from attribute annotations only', () => {
    let project = withText();
    project = addOk(project, { term: 'vests', role: 'predicate' }, 'AN-01');
    project = addOk(project, { term: 'credited service', role: 'attribute' }, 'AN-02');
    project = addOk(project, { term: '5 years', role: 'value' }, 'AN-03');
    const created = addPredicate(project, { annotationId: 'AN-01', name: 'vests' }, 'PD-01', LATER);
    if (!created.ok) throw new Error(created.error);
    project = created.project;

    const input = addPredicateInput(
      project,
      'PD-01',
      { annotationId: 'AN-02', name: 'creditedService', type: 'number' },
      'IN-01',
      LATER,
    );
    expect(input.ok).toBe(true);
    if (!input.ok) return;
    expect(predicateOf(input.project).inputs).toEqual([
      { id: 'IN-01', annotationId: 'AN-02', name: 'creditedService', type: 'number' },
    ]);

    const wrongRole = addPredicateInput(
      input.project,
      'PD-01',
      { annotationId: 'AN-03', name: 'years', type: 'number' },
      'IN-02',
      LATER,
    );
    expect(wrongRole.ok).toBe(false);
    if (!wrongRole.ok) expect(wrongRole.error).toContain('not an attribute');

    const duplicate = addPredicateInput(
      input.project,
      'PD-01',
      { annotationId: 'AN-02', name: 'service', type: 'number' },
      'IN-02',
      LATER,
    );
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.error).toContain('already an input');

    const badName = addPredicateInput(
      input.project,
      'PD-01',
      { annotationId: 'AN-03', name: 'Bad Name', type: 'string' },
      'IN-02',
      LATER,
    );
    expect(badName.ok).toBe(false);
  });

  it('restricts operators by input type and checks literal syntax', () => {
    const base = withPredicate();
    expect(operatorsForValueType('number')).toEqual(['eq', 'ne', 'lt', 'lte', 'gt', 'gte']);
    expect(operatorsForValueType('string')).toEqual(['eq', 'ne', 'contains']);
    expect(operatorsForValueType('boolean')).toEqual(['eq', 'ne']);

    const number = addPredicateCondition(
      base,
      'PD-01',
      { inputId: 'IN-01', operator: 'gte', value: ' 60 ' },
      'CO-01',
      LATER,
    );
    expect(number.ok).toBe(true);
    if (number.ok) {
      expect(predicateOf(number.project).conditions[0]).toEqual({
        id: 'CO-01',
        inputId: 'IN-01',
        operator: 'gte',
        value: '60',
      });
    }

    const contains = addPredicateCondition(
      base,
      'PD-01',
      { inputId: 'IN-02', operator: 'contains', value: ' act ' },
      'CO-01',
      LATER,
    );
    expect(contains.ok).toBe(true);
    if (contains.ok) {
      expect(predicateOf(contains.project).conditions[0]).toEqual({
        id: 'CO-01',
        inputId: 'IN-02',
        operator: 'contains',
        value: 'act',
      });
    }

    const stringOrder = addPredicateCondition(
      base,
      'PD-01',
      { inputId: 'IN-02', operator: 'gt', value: 'active' },
      'CO-01',
      LATER,
    );
    expect(stringOrder.ok).toBe(false);
    if (!stringOrder.ok) expect(stringOrder.error).toContain('not allowed for string');

    const numberContains = addPredicateCondition(
      base,
      'PD-01',
      { inputId: 'IN-01', operator: 'contains', value: '60' },
      'CO-01',
      LATER,
    );
    expect(numberContains.ok).toBe(false);
    if (!numberContains.ok) expect(numberContains.error).toContain('not allowed for number');

    for (const value of ['', 'NaN', 'Infinity', 'sixty']) {
      const invalid = addPredicateCondition(
        base,
        'PD-01',
        { inputId: 'IN-01', operator: 'eq', value },
        'CO-01',
        LATER,
      );
      expect(invalid.ok).toBe(false);
    }

    const booleanInvalid = addPredicateCondition(
      base,
      'PD-01',
      { inputId: 'IN-01', operator: 'eq', value: 'x'.repeat(121) },
      'CO-01',
      LATER,
    );
    expect(booleanInvalid.ok).toBe(false);
  });

  it('evaluates all and any conditions with typed values', () => {
    const all = predicateOf(withConditions());
    expect(evaluatePredicate(all, { 'IN-01': '60', 'IN-02': 'active' })).toEqual({
      ok: true,
      value: true,
    });
    expect(evaluatePredicate(all, { 'IN-01': '59', 'IN-02': 'active' })).toEqual({
      ok: true,
      value: false,
    });
    expect(evaluatePredicate(all, { 'IN-01': '60', 'IN-02': 'terminated' })).toEqual({
      ok: true,
      value: false,
    });
    expect(evaluatePredicate(all, { 'IN-01': '', 'IN-02': 'active' })).toEqual({
      ok: false,
      reason: 'missing-input',
      inputId: 'IN-01',
    });
    expect(evaluatePredicate(all, { 'IN-01': 'sixty', 'IN-02': 'active' })).toEqual({
      ok: false,
      reason: 'invalid-input',
      inputId: 'IN-01',
    });

    const any = predicateOf(
      setPredicateCombinator(withConditions(), 'PD-01', 'any', LATER),
    );
    expect(evaluatePredicate(any, { 'IN-01': '10', 'IN-02': 'active' })).toEqual({
      ok: true,
      value: true,
    });
    expect(evaluatePredicate(any, { 'IN-01': '10', 'IN-02': 'terminated' })).toEqual({
      ok: true,
      value: false,
    });

    expect(evaluatePredicate(predicateOf(withPredicate()), {})).toEqual({
      ok: false,
      reason: 'incomplete',
    });
  });

  it('handles boolean inputs and condition removal', () => {
    let project = withText();
    project = addOk(project, { term: 'eligible', role: 'rule' }, 'AN-01');
    project = addOk(project, { term: 'active', role: 'attribute' }, 'AN-02');
    const created = addPredicate(project, { annotationId: 'AN-01', name: 'eligible' }, 'PD-01', LATER);
    if (!created.ok) throw new Error(created.error);
    project = created.project;
    const input = addPredicateInput(
      project,
      'PD-01',
      { annotationId: 'AN-02', name: 'active', type: 'boolean' },
      'IN-01',
      LATER,
    );
    if (!input.ok) throw new Error(input.error);
    project = input.project;
    const condition = addPredicateCondition(
      project,
      'PD-01',
      { inputId: 'IN-01', operator: 'eq', value: 'true' },
      'CO-01',
      LATER,
    );
    if (!condition.ok) throw new Error(condition.error);
    project = condition.project;

    expect(evaluatePredicate(predicateOf(project), { 'IN-01': 'true' })).toEqual({
      ok: true,
      value: true,
    });
    expect(evaluatePredicate(predicateOf(project), { 'IN-01': 'false' })).toEqual({
      ok: true,
      value: false,
    });
    expect(evaluatePredicate(predicateOf(project), { 'IN-01': 'TRUE' })).toEqual({
      ok: false,
      reason: 'invalid-input',
      inputId: 'IN-01',
    });

    project = removePredicateCondition(project, 'PD-01', 'CO-01', LATER);
    expect(predicateOf(project).conditions).toEqual([]);
    project = removePredicateInput(project, 'PD-01', 'IN-01', LATER);
    expect(predicateOf(project).inputs).toEqual([]);
  });

  it('removes an input together with its conditions', () => {
    const project = withConditions();
    const removed = removePredicateInput(project, 'PD-01', 'IN-01', LATER);
    expect(predicateOf(removed).inputs.map((item) => item.id)).toEqual(['IN-02']);
    expect(predicateOf(removed).conditions.map((item) => item.id)).toEqual(['CO-02']);
  });

  it('generates the TypeScript interface and guard for a complete predicate', () => {
    const project = withConditions();
    expect(predicateTypeScript(predicateOf(project), project)).toBe(
      [
        'export interface VestsInput {',
        '  readonly serviceMonths: number;',
        '  readonly status: string;',
        '}',
        '',
        'export function vests(input: VestsInput): boolean {',
        '  return input.serviceMonths >= 60 && input.status === "active";',
        '}',
        '',
      ].join('\n'),
    );

    const any = setPredicateCombinator(project, 'PD-01', 'any', LATER);
    expect(predicateTypeScript(predicateOf(any), any)).toContain(
      'return input.serviceMonths >= 60 || input.status === "active";',
    );
    const emptyPredicate = withPredicate();
    expect(predicateTypeScript(predicateOf(emptyPredicate), emptyPredicate)).toBeNull();
    const contains = addPredicateCondition(
      withPredicate(),
      'PD-01',
      { inputId: 'IN-02', operator: 'contains', value: 'act' },
      'CO-01',
      LATER,
    );
    if (!contains.ok) throw new Error(contains.error);
    expect(predicateTypeScript(predicateOf(contains.project), contains.project)).toContain(
      'return input.status.includes("act");',
    );
  });

  it('evaluates string contains conditions with the sample evaluator', () => {
    const contains = addPredicateCondition(
      withPredicate(),
      'PD-01',
      { inputId: 'IN-02', operator: 'contains', value: 'act' },
      'CO-01',
      LATER,
    );
    if (!contains.ok) throw new Error(contains.error);
    const predicate = predicateOf(contains.project);
    expect(evaluatePredicate(predicate, { 'IN-02': 'currently active' })).toEqual({
      ok: true,
      value: true,
    });
    expect(evaluatePredicate(predicate, { 'IN-02': 'paused' })).toEqual({
      ok: true,
      value: false,
    });
    expect(evaluatePredicate(predicate, { 'IN-02': 'ACTIVE' })).toEqual({
      ok: true,
      value: false,
    });
  });

  it('formats literals safely for TypeScript and JSON strings', () => {
    expect(formatPredicateLiteral('number', '060')).toBe('60');
    expect(formatPredicateLiteral('number', '1e3')).toBe('1000');
    expect(formatPredicateLiteral('string', 'say "hi"\\now')).toBe('"say \\"hi\\"\\\\now"');
    expect(formatPredicateLiteral('string', ' active ')).toBe('" active "');
    expect(formatPredicateLiteral('boolean', 'false')).toBe('false');
    expect(formatPredicateLiteral('number', 'NaN')).toBe('NaN');
  });

  it('keeps whitespace significant for string conditions and sample values', () => {
    const eq = addPredicateCondition(
      withPredicate(),
      'PD-01',
      { inputId: 'IN-02', operator: 'eq', value: 'active' },
      'CO-01',
      LATER,
    );
    if (!eq.ok) throw new Error(eq.error);
    const predicate = predicateOf(eq.project);
    expect(evaluatePredicate(predicate, { 'IN-02': ' active ' })).toEqual({
      ok: true,
      value: false,
    });
    expect(evaluatePredicate(predicate, { 'IN-02': 'active' })).toEqual({
      ok: true,
      value: true,
    });
    expect(evaluatePredicate(predicate, { 'IN-02': '   ' })).toEqual({
      ok: true,
      value: false,
    });
    expect(evaluatePredicate(predicate, { 'IN-02': '' })).toEqual({
      ok: false,
      reason: 'missing-input',
      inputId: 'IN-02',
    });
    expect(predicateTypeScript(predicate, eq.project)).toContain('input.status === "active"');
  });

  it('uses the shared validator for preview generation and rejects the same malformed definitions', () => {
    const base = withConditions();
    const predicate = predicateOf(base);
    const inputs = predicate.inputs;
    const conditions = predicate.conditions;
    const service = inputs[0];
    const status = inputs[1];
    if (service === undefined || status === undefined) throw new Error('missing inputs');
    const badDefinitions: readonly PredicateDefinition[] = [
      { ...predicate, name: 'eval' },
      { ...predicate, name: 'Bad' },
      { ...predicate, combinator: 'sometimes' as unknown as PredicateCombinator },
      {
        ...predicate,
        inputs: [service, { ...status, name: 'serviceMonths' }],
      },
      {
        ...predicate,
        inputs: [service, { ...status, id: 'IN-01' }],
      },
      {
        ...predicate,
        inputs: [{ ...service, type: 'date' as unknown as PredicateValueType }, status],
      },
      {
        ...predicate,
        conditions: [{ id: 'CO-01', inputId: 'IN-02', operator: 'gt', value: 'active' }],
      },
      {
        ...predicate,
        conditions: [{ id: 'CO-01', inputId: 'IN-01', operator: 'eq', value: 'NaN' }],
      },
      {
        ...predicate,
        conditions: [...conditions, { ...conditions[0]!, id: 'CO-01' }],
      },
      {
        ...predicate,
        conditions: [{ id: 'CO-01', inputId: 'NOPE', operator: 'eq', value: '60' }],
      },
      {
        ...predicate,
        conditions: [{ id: 'CO-01', inputId: 'IN-01', operator: 'eq', value: '' }],
      },
      {
        ...predicate,
        inputs: [{ ...service, annotationId: 'AN-01' }, status],
      },
    ];

    for (const bad of badDefinitions) {
      const candidate: WorkbenchProject = { ...base, predicates: [bad] };
      expect(predicateTypeScript(bad, candidate)).toBeNull();
      expect(validateWorkbenchProject(candidate).ok).toBe(false);
      expect(parseWorkbenchText(JSON.stringify(candidate)).ok).toBe(false);
      expect(projectProblems(candidate)).toEqual([
        (validateWorkbenchProject(candidate) as { readonly ok: false; readonly issue: unknown }).issue,
      ]);
    }

    expect(predicateTypeScript(predicate, base)).not.toBeNull();
    const withEntity = addOk(base, { term: 'employer', role: 'entity' }, 'AN-04');
    const badOwner: PredicateDefinition = { ...predicate, annotationId: 'AN-04' };
    const badOwnerProject: WorkbenchProject = { ...withEntity, predicates: [badOwner] };
    expect(validateWorkbenchProject(badOwnerProject).ok).toBe(false);
    expect(parseWorkbenchText(JSON.stringify(badOwnerProject)).ok).toBe(false);
    expect(predicateTypeScript(badOwner, badOwnerProject)).toBeNull();

    const firstInput = inputs[0];
    if (firstInput === undefined) throw new Error('missing first input');
    const badInput: PredicateDefinition = {
      ...predicate,
      inputs: [{ ...firstInput, annotationId: 'AN-04' }, status],
    };
    const badInputProject: WorkbenchProject = { ...withEntity, predicates: [badInput] };
    expect(validateWorkbenchProject(badInputProject).ok).toBe(false);
    expect(parseWorkbenchText(JSON.stringify(badInputProject)).ok).toBe(false);
    expect(predicateTypeScript(badInput, badInputProject)).toBeNull();
  });

  it('projects problems through the shared validator', () => {
    const project = withConditions();
    expect(projectProblems(project)).toEqual([]);
    const tooLong = { ...project, title: 'x'.repeat(MAX_TITLE_LENGTH + 1) };
    const validation = validateWorkbenchProject(tooLong);
    expect(validation.ok).toBe(false);
    if (validation.ok) throw new Error('expected an invalid project');
    expect(projectProblems(tooLong)).toEqual([validation.issue]);
    const parsed = parseWorkbenchText(JSON.stringify(tooLong));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) {
      expect(parsed.error).toBe(
        `Project file rejected at ${String(validation.issue.path)}: ${validation.issue.message}`,
      );
    }
    const badJson = validateWorkbenchProject('not json');
    expect(badJson.ok).toBe(false);
    if (!badJson.ok) expect(projectProblems('not json')).toEqual([badJson.issue]);
  });
});

describe('stale annotations', () => {
  it('keeps a term that is in one text, because the two texts use different words', () => {
    let project = add(withText(), 'vests', 'predicate', '', 'a1');
    project = add(project, 'servicio', 'entity', '', 'a2');
    project = add(project, 'years', 'value', '', 'a3');

    expect(staleAnnotations(project)).toEqual([]);
  });

  it('reports a term that is in neither text, with both languages missing', () => {
    let project = add(withText(), 'annuity', 'value', '', 'a3');
    project = add(project, '5', 'value', '', 'a4');

    expect(staleAnnotations(project)).toEqual([
      { id: 'a3', term: 'annuity', missing: ['en', 'es'] },
    ]);
  });

  it('reports a term after the text that held it changes', () => {
    let project = add(withText(), 'vests', 'predicate', '', 'a1');
    project = setRequirement(
      project,
      'en',
      'A participant qualifies when credited service reaches 5 years.',
      LATER,
    );

    expect(staleAnnotations(project)).toEqual([
      { id: 'a1', term: 'vests', missing: ['en', 'es'] },
    ]);
  });

  it('does not report a term that is in both texts, whatever the case', () => {
    const project = add(withText(), 'PARTICIPANT', 'entity');
    expect(staleAnnotations(project)).toEqual([]);
  });

  it('reports a term that carries a note as stale too', () => {
    const project = add(withText(), 'legacy term', 'rule', 'a note');
    expect(staleAnnotations(project)).toEqual([
      { id: 'a1', term: 'legacy term', missing: ['en', 'es'] },
    ]);
  });
});

describe('workbench schema', () => {
  it('round trips a project with predicates', () => {
    const project = withConditions();
    const parsed = parseWorkbenchText(JSON.stringify(project));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.project).toEqual(project);
  });

  it('migrates a version 1 project with an empty predicate list', () => {
    const v1 = {
      schemaVersion: 1,
      id: 'draft-1',
      title: 'Vesting',
      requirement: { en: TEXT_EN, es: TEXT_ES },
      annotations: [
        { id: 'a1', term: 'vests', role: 'predicate', note: '' },
      ],
      updatedAt: NOW,
    };
    const parsed = parseWorkbenchText(JSON.stringify(v1));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.project.schemaVersion).toBe(WORKBENCH_SCHEMA_VERSION);
    expect(parsed.project.predicates).toEqual([]);
    expect(parsed.project.annotations).toEqual(v1.annotations);
  });

  it('rejects text that is not JSON', () => {
    expect(parseWorkbenchText('not json')).toEqual({
      ok: false,
      error: 'Project file is not valid JSON.',
    });
  });

  it('rejects an oversize project and an edit that would not reload', () => {
    expect(parseWorkbenchText('x'.repeat(MAX_WORKBENCH_BYTES + 1))).toEqual({
      ok: false,
      error: 'Project file is too large. The limit is 2 MB.',
    });
    const edit = addAnnotation(
      withText(),
      { term: 'vests', role: 'predicate' },
      'x'.repeat(65),
      LATER,
    );
    expect(edit.ok).toBe(false);
    if (!edit.ok) expect(edit.error).toContain('Project update rejected at annotations.0.id');
  });

  it('rejects an unknown key', () => {
    const project = add(withText(), 'vests', 'predicate');
    const parsed = parseWorkbenchText(JSON.stringify({ ...project, injected: 'x' }));
    expect(parsed.ok).toBe(false);
  });

  it('rejects a wrong schema version', () => {
    const project = add(withText(), 'vests', 'predicate');
    const parsed = parseWorkbenchText(JSON.stringify({ ...project, schemaVersion: 9 }));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('schemaVersion');
  });

  it('rejects more annotations than the cap', () => {
    const project = add(withText(), 'vests', 'predicate');
    const many = Array.from({ length: MAX_ANNOTATIONS + 1 }, (_, index) => ({
      id: `a${index}`,
      term: `term ${index}`,
      role: 'entity',
      note: '',
    }));
    const parsed = parseWorkbenchText(JSON.stringify({ ...project, annotations: many }));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('annotations');
  });

  it('rejects two annotations with the same id', () => {
    const project = add(withText(), 'vests', 'predicate');
    const twice = [
      { ...project.annotations[0], id: 'same' },
      { ...project.annotations[0], id: 'same', term: 'service' },
    ];
    const parsed = parseWorkbenchText(JSON.stringify({ ...project, annotations: twice }));
    expect(parsed).toEqual({
      ok: false,
      error: 'Project file rejected at annotations: two annotations share an id.',
    });
  });

  it('rejects a date that is not ISO', () => {
    const project = add(withText(), 'vests', 'predicate');
    const parsed = parseWorkbenchText(JSON.stringify({ ...project, updatedAt: 'yesterday' }));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('updatedAt');
  });

  it('rejects dangling predicate references and invalid stored values', () => {
    const project = withConditions();

    const missingAnnotation = {
      ...project,
      predicates: [{ ...predicateOf(project), annotationId: 'NOPE' }],
    };
    let parsed = parseWorkbenchText(JSON.stringify(missingAnnotation));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('annotation NOPE does not exist');

    const missingInput = {
      ...project,
      predicates: [
        {
          ...predicateOf(project),
          conditions: [{ id: 'CO-01', inputId: 'NOPE', operator: 'eq', value: '60' }],
        },
      ],
    };
    parsed = parseWorkbenchText(JSON.stringify(missingInput));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('input NOPE does not exist');

    const badOperator = {
      ...project,
      predicates: [
        {
          ...predicateOf(project),
          conditions: [{ id: 'CO-01', inputId: 'IN-02', operator: 'gt', value: 'active' }],
        },
      ],
    };
    parsed = parseWorkbenchText(JSON.stringify(badOperator));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('not allowed for string');

    const badLiteral = {
      ...project,
      predicates: [
        {
          ...predicateOf(project),
          conditions: [{ id: 'CO-01', inputId: 'IN-01', operator: 'eq', value: 'NaN' }],
        },
      ],
    };
    parsed = parseWorkbenchText(JSON.stringify(badLiteral));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('not a valid number literal');

    const wrongInputRole = {
      ...project,
      predicates: [
        {
          ...predicateOf(project),
          inputs: [{ ...predicateOf(project).inputs[0], annotationId: 'AN-01' }],
          conditions: [],
        },
      ],
    };
    parsed = parseWorkbenchText(JSON.stringify(wrongInputRole));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('not an attribute');
  });

  it('rejects duplicate predicate ids, names and annotation links', () => {
    const project = withConditions();
    const predicate = predicateOf(project);

    const duplicateId = { ...project, predicates: [predicate, { ...predicate, name: 'other' }] };
    let parsed = parseWorkbenchText(JSON.stringify(duplicateId));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('two predicates share an id');

    const duplicateName = { ...project, predicates: [predicate, { ...predicate, id: 'PD-02' }] };
    parsed = parseWorkbenchText(JSON.stringify(duplicateName));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('share the name vests');

    const duplicateAnnotation = {
      ...project,
      predicates: [predicate, { ...predicate, id: 'PD-02', name: 'other' }],
    };
    parsed = parseWorkbenchText(JSON.stringify(duplicateAnnotation));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('already names a predicate');
  });
});

function requireProject(update: WorkbenchUpdate): WorkbenchProject {
  expect(update.ok).toBe(true);
  if (!update.ok) throw new Error(update.error);
  return update.project;
}

function seededRandom(seed: number): (max: number) => number {
  let state = seed >>> 0;
  return (max) => {
    if (max === 0) return 0;
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state % max;
  };
}

function assertValidRoundTrip(project: WorkbenchProject): void {
  const validation = validateWorkbenchProject(project);
  expect(validation.ok).toBe(true);
  if (validation.ok) expect(validation.project).toEqual(project);
  const parsed = parseWorkbenchText(JSON.stringify(project));
  expect(parsed.ok).toBe(true);
  if (parsed.ok) expect(parsed.project).toEqual(project);
}

function formattedIssue(
  prefix: string,
  issue: { readonly path: string | null; readonly message: string },
): string {
  return issue.path === null ? issue.message : `${prefix} at ${issue.path}: ${issue.message}`;
}

function assertRejectedPaths(candidate: WorkbenchProject, updateError?: string): void {
  const validation = validateWorkbenchProject(candidate);
  expect(validation.ok).toBe(false);
  if (validation.ok) return;
  expect(parseWorkbenchText(JSON.stringify(candidate))).toEqual({
    ok: false,
    error: formattedIssue('Project file rejected', validation.issue),
  });
  if (updateError !== undefined) {
    expect(updateError).toBe(formattedIssue('Project update rejected', validation.issue));
  }
}

describe('single validation owner', () => {
  it('keeps every accepted mutation reloadable through a seeded random sequence', () => {
    const random = seededRandom(0x5eed1234);
    let project = withConditions();
    let counter = 10;
    const nextNow = (step: number): string =>
      new Date(Date.parse(LATER) + (step + 1) * 1000).toISOString();

    for (let step = 0; step < 140; step += 1) {
      const now = nextNow(step);
      const choice = random(9);

      if (choice === 0) {
        project = setTitle(project, `Project title ${step}`, now);
        assertValidRoundTrip(project);
      } else if (choice === 1) {
        project = setRequirement(
          project,
          random(2) === 0 ? 'en' : 'es',
          `Requirement text ${step}`,
          now,
        );
        assertValidRoundTrip(project);
      } else if (choice === 2) {
        if (project.annotations.length >= MAX_ANNOTATIONS) continue;
        counter += 1;
        const result = addAnnotation(
          project,
          { term: `term ${counter}`, role: 'entity', note: `note ${step}` },
          `AN-${counter}`,
          now,
        );
        expect(result.ok).toBe(true);
        if (result.ok) {
          project = result.project;
          assertValidRoundTrip(project);
        }
      } else if (choice === 3) {
        if (
          project.annotations.length >= MAX_ANNOTATIONS ||
          project.predicates.length >= MAX_PREDICATES
        ) {
          continue;
        }
        counter += 1;
        const ownerId = `AN-${counter}`;
        const withOwner = requireProject(
          addAnnotation(project, { term: `rule ${counter}`, role: 'rule' }, ownerId, now),
        );
        const added = addPredicate(
          withOwner,
          { annotationId: ownerId, name: `rule${counter}` },
          `PD-${counter}`,
          now,
        );
        expect(added.ok).toBe(true);
        if (added.ok) {
          project = added.project;
          assertValidRoundTrip(project);
        }
      } else if (choice === 4) {
        if (
          project.predicates.length === 0 ||
          project.annotations.length >= MAX_ANNOTATIONS
        ) {
          continue;
        }
        const target = project.predicates[random(project.predicates.length)];
        if (target === undefined || target.inputs.length >= MAX_INPUTS_PER_PREDICATE) continue;
        counter += 1;
        const attrId = `AN-${counter}`;
        const withAttribute = requireProject(
          addAnnotation(project, { term: `attribute ${counter}`, role: 'attribute' }, attrId, now),
        );
        const type = PREDICATE_VALUE_TYPES[random(PREDICATE_VALUE_TYPES.length)] ?? 'number';
        const added = addPredicateInput(
          withAttribute,
          target.id,
          { annotationId: attrId, name: `field${counter}`, type },
          `IN-${counter}`,
          now,
        );
        expect(added.ok).toBe(true);
        if (added.ok) {
          project = added.project;
          assertValidRoundTrip(project);
        }
      } else if (choice === 5) {
        if (project.predicates.length === 0) continue;
        const target = project.predicates[random(project.predicates.length)];
        if (
          target === undefined ||
          target.inputs.length === 0 ||
          target.conditions.length >= MAX_CONDITIONS_PER_PREDICATE
        ) {
          continue;
        }
        const input = target.inputs[random(target.inputs.length)];
        if (input === undefined) continue;
        const operators = operatorsForValueType(input.type);
        const operator = operators[random(operators.length)] ?? 'eq';
        const value =
          input.type === 'number'
            ? (['0', '60', '-2.5', '1e3'][random(4)] ?? '0')
            : input.type === 'boolean'
              ? random(2) === 0
                ? 'true'
                : 'false'
              : (['active', 'currently active', 'paused', 'line1 line2'][random(4)] ??
                'active');
        counter += 1;
        const added = addPredicateCondition(
          project,
          target.id,
          { inputId: input.id, operator, value },
          `CO-${counter}`,
          now,
        );
        expect(added.ok).toBe(true);
        if (added.ok) {
          project = added.project;
          assertValidRoundTrip(project);
        }
      } else if (choice === 6) {
        if (project.predicates.length === 0) continue;
        const target = project.predicates[random(project.predicates.length)];
        if (target === undefined) continue;
        project = setPredicateCombinator(
          project,
          target.id,
          random(2) === 0 ? 'all' : 'any',
          now,
        );
        assertValidRoundTrip(project);
      } else if (choice === 7) {
        if (project.annotations.length === 0) continue;
        const annotation = project.annotations[random(project.annotations.length)];
        if (annotation === undefined) continue;
        const result = removeAnnotation(project, annotation.id, now);
        if (result.ok) {
          project = result.project;
          assertValidRoundTrip(project);
        } else {
          const candidate: WorkbenchProject = {
            ...project,
            annotations: project.annotations.filter((item) => item.id !== annotation.id),
            updatedAt: now,
          };
          assertRejectedPaths(candidate, result.error);
        }
      } else if (choice === 8) {
        if (project.predicates.length === 0) continue;
        const target = project.predicates[random(project.predicates.length)];
        if (target === undefined) continue;
        const condition = target.conditions[random(target.conditions.length)];
        const input = target.inputs[random(target.inputs.length)];
        if (condition !== undefined) {
          project = removePredicateCondition(project, target.id, condition.id, now);
        } else if (input !== undefined) {
          project = removePredicateInput(project, target.id, input.id, now);
        } else {
          project = removePredicate(project, target.id, now);
        }
        assertValidRoundTrip(project);
      }
    }
  });

  it('rejects invalid states the same way through every mutation path, the validator and the parser', () => {
    const base = withConditions();
    const withRule = addOk(withPredicate(), { term: 'retires', role: 'rule' }, 'AN-04');
    const withSpare = addOk(withRule, { term: 'active', role: 'attribute' }, 'AN-05');

    function appendAnnotation(
      project: WorkbenchProject,
      input: { readonly term: string; readonly role: AnnotationRole; readonly note?: string },
      id: string,
      now: string,
    ): WorkbenchProject {
      return {
        ...project,
        annotations: [
          ...project.annotations,
          {
            id,
            term: input.term.trim(),
            role: input.role,
            note: (input.note ?? '').trim().slice(0, MAX_NOTE_LENGTH),
          },
        ],
        updatedAt: now,
      };
    }

    function appendPredicate(
      project: WorkbenchProject,
      input: { readonly annotationId: string; readonly name: string },
      id: string,
      now: string,
    ): WorkbenchProject {
      return {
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
      };
    }

    function appendInput(
      project: WorkbenchProject,
      predicateId: string,
      input: {
        readonly annotationId: string;
        readonly name: string;
        readonly type: PredicateValueType;
      },
      id: string,
      now: string,
    ): WorkbenchProject {
      return {
        ...project,
        predicates: project.predicates.map((predicate) =>
          predicate.id === predicateId
            ? {
                ...predicate,
                inputs: [
                  ...predicate.inputs,
                  {
                    id,
                    annotationId: input.annotationId,
                    name: input.name,
                    type: input.type,
                  },
                ],
              }
            : predicate,
        ),
        updatedAt: now,
      };
    }

    function appendCondition(
      project: WorkbenchProject,
      predicateId: string,
      input: {
        readonly inputId: string;
        readonly operator: PredicateOperator;
        readonly value: string;
      },
      id: string,
      now: string,
    ): WorkbenchProject {
      return {
        ...project,
        predicates: project.predicates.map((predicate) =>
          predicate.id === predicateId
            ? {
                ...predicate,
                conditions: [
                  ...predicate.conditions,
                  {
                    id,
                    inputId: input.inputId,
                    operator: input.operator,
                    value: input.value.trim(),
                  },
                ],
              }
            : predicate,
        ),
        updatedAt: now,
      };
    }

    function rejectUpdate(candidate: WorkbenchProject, update: WorkbenchUpdate): void {
      expect(update.ok).toBe(false);
      if (update.ok) return;
      assertRejectedPaths(candidate, update.error);
    }

    rejectUpdate(
      appendAnnotation(base, { term: '   ', role: 'entity' }, 'AN-09', LATER),
      addAnnotation(base, { term: '   ', role: 'entity' }, 'AN-09', LATER),
    );
    const longTerm = 't'.repeat(MAX_TERM_LENGTH + 1);
    rejectUpdate(
      appendAnnotation(base, { term: longTerm, role: 'entity' }, 'AN-09', LATER),
      addAnnotation(base, { term: longTerm, role: 'entity' }, 'AN-09', LATER),
    );
    rejectUpdate(
      appendAnnotation(base, { term: 'VESTS', role: 'value' }, 'AN-09', LATER),
      addAnnotation(base, { term: 'VESTS', role: 'value' }, 'AN-09', LATER),
    );
    const bananaRole = 'banana' as unknown as AnnotationRole;
    rejectUpdate(
      appendAnnotation(base, { term: 'new term', role: bananaRole }, 'AN-09', LATER),
      addAnnotation(base, { term: 'new term', role: bananaRole }, 'AN-09', LATER),
    );
    rejectUpdate(
      appendAnnotation(base, { term: 'new term', role: 'entity' }, 'x'.repeat(65), LATER),
      addAnnotation(base, { term: 'new term', role: 'entity' }, 'x'.repeat(65), LATER),
    );

    const fullAnnotations = Array.from({ length: MAX_ANNOTATIONS }, (_, index) => ({
      id: `AN-${index}`,
      term: `full term ${index}`,
      role: 'entity' as const,
      note: '',
    }));
    const fullProject: WorkbenchProject = { ...withText(), annotations: fullAnnotations };
    expect(parseWorkbenchText(JSON.stringify(fullProject)).ok).toBe(true);
    rejectUpdate(
      appendAnnotation(fullProject, { term: 'one more', role: 'entity' }, 'AN-extra', LATER),
      addAnnotation(fullProject, { term: 'one more', role: 'entity' }, 'AN-extra', LATER),
    );

    for (const badName of ['eval', 'arguments', 'class', 'Bad', '9lives', '']) {
      rejectUpdate(
        appendPredicate(withSpare, { annotationId: 'AN-04', name: badName }, 'PD-09', LATER),
        addPredicate(withSpare, { annotationId: 'AN-04', name: badName }, 'PD-09', LATER),
      );
    }
    rejectUpdate(
      appendPredicate(withSpare, { annotationId: 'AN-02', name: 'other' }, 'PD-09', LATER),
      addPredicate(withSpare, { annotationId: 'AN-02', name: 'other' }, 'PD-09', LATER),
    );
    rejectUpdate(
      appendPredicate(withSpare, { annotationId: 'AN-01', name: 'other' }, 'PD-09', LATER),
      addPredicate(withSpare, { annotationId: 'AN-01', name: 'other' }, 'PD-09', LATER),
    );
    rejectUpdate(
      appendPredicate(withSpare, { annotationId: 'AN-04', name: 'other' }, 'PD-01', LATER),
      addPredicate(withSpare, { annotationId: 'AN-04', name: 'other' }, 'PD-01', LATER),
    );
    rejectUpdate(
      appendPredicate(withSpare, { annotationId: 'AN-04', name: 'vests' }, 'PD-09', LATER),
      addPredicate(withSpare, { annotationId: 'AN-04', name: 'vests' }, 'PD-09', LATER),
    );
    rejectUpdate(
      appendPredicate(withSpare, { annotationId: 'NOPE', name: 'other' }, 'PD-09', LATER),
      addPredicate(withSpare, { annotationId: 'NOPE', name: 'other' }, 'PD-09', LATER),
    );
    rejectUpdate(
      appendPredicate(withSpare, { annotationId: 'AN-04', name: 'other' }, 'x'.repeat(65), LATER),
      addPredicate(withSpare, { annotationId: 'AN-04', name: 'other' }, 'x'.repeat(65), LATER),
    );

    const capAnnotations = Array.from({ length: MAX_PREDICATES }, (_, index) => ({
      id: `AN-${index}`,
      term: `rule ${index}`,
      role: 'rule' as const,
      note: '',
    }));
    capAnnotations.push({ id: 'AN-spare', term: 'spare rule', role: 'rule', note: '' });
    const capPredicates = Array.from({ length: MAX_PREDICATES }, (_, index) => ({
      id: `PD-${index}`,
      annotationId: `AN-${index}`,
      name: `rule${index}`,
      inputs: [],
      conditions: [],
      combinator: 'all' as const,
    }));
    const predicateCapBase: WorkbenchProject = {
      ...withText(),
      annotations: capAnnotations,
      predicates: capPredicates,
    };
    expect(parseWorkbenchText(JSON.stringify(predicateCapBase)).ok).toBe(true);
    rejectUpdate(
      appendPredicate(predicateCapBase, { annotationId: 'AN-spare', name: 'extraRule' }, 'PD-extra', LATER),
      addPredicate(predicateCapBase, { annotationId: 'AN-spare', name: 'extraRule' }, 'PD-extra', LATER),
    );

    for (const badName of ['eval', 'arguments', 'Bad', '2field', '']) {
      rejectUpdate(
        appendInput(
          withSpare,
          'PD-01',
          { annotationId: 'AN-05', name: badName, type: 'number' },
          'IN-09',
          LATER,
        ),
        addPredicateInput(
          withSpare,
          'PD-01',
          { annotationId: 'AN-05', name: badName, type: 'number' },
          'IN-09',
          LATER,
        ),
      );
    }
    rejectUpdate(
      appendInput(
        withSpare,
        'PD-01',
        { annotationId: 'AN-04', name: 'otherField', type: 'number' },
        'IN-09',
        LATER,
      ),
      addPredicateInput(
        withSpare,
        'PD-01',
        { annotationId: 'AN-04', name: 'otherField', type: 'number' },
        'IN-09',
        LATER,
      ),
    );
    rejectUpdate(
      appendInput(
        withSpare,
        'PD-01',
        { annotationId: 'AN-02', name: 'otherField', type: 'number' },
        'IN-09',
        LATER,
      ),
      addPredicateInput(
        withSpare,
        'PD-01',
        { annotationId: 'AN-02', name: 'otherField', type: 'number' },
        'IN-09',
        LATER,
      ),
    );
    rejectUpdate(
      appendInput(
        withSpare,
        'PD-01',
        { annotationId: 'AN-05', name: 'serviceMonths', type: 'number' },
        'IN-09',
        LATER,
      ),
      addPredicateInput(
        withSpare,
        'PD-01',
        { annotationId: 'AN-05', name: 'serviceMonths', type: 'number' },
        'IN-09',
        LATER,
      ),
    );
    rejectUpdate(
      appendInput(
        withSpare,
        'PD-01',
        { annotationId: 'AN-05', name: 'otherField', type: 'number' },
        'IN-01',
        LATER,
      ),
      addPredicateInput(
        withSpare,
        'PD-01',
        { annotationId: 'AN-05', name: 'otherField', type: 'number' },
        'IN-01',
        LATER,
      ),
    );
    const badInputType = 'date' as unknown as PredicateValueType;
    rejectUpdate(
      appendInput(
        withSpare,
        'PD-01',
        { annotationId: 'AN-05', name: 'otherField', type: badInputType },
        'IN-09',
        LATER,
      ),
      addPredicateInput(
        withSpare,
        'PD-01',
        { annotationId: 'AN-05', name: 'otherField', type: badInputType },
        'IN-09',
        LATER,
      ),
    );
    rejectUpdate(
      appendInput(
        withSpare,
        'PD-01',
        { annotationId: 'NOPE', name: 'otherField', type: 'number' },
        'IN-09',
        LATER,
      ),
      addPredicateInput(
        withSpare,
        'PD-01',
        { annotationId: 'NOPE', name: 'otherField', type: 'number' },
        'IN-09',
        LATER,
      ),
    );
    expect(
      addPredicateInput(
        withSpare,
        'PD-99',
        { annotationId: 'AN-05', name: 'otherField', type: 'number' },
        'IN-09',
        LATER,
      ),
    ).toEqual({ ok: false, error: 'Unknown predicate PD-99.' });

    const inputCapAnnotations = [
      { id: 'AN-01', term: 'rule cap', role: 'rule' as const, note: '' },
      ...Array.from({ length: MAX_INPUTS_PER_PREDICATE + 1 }, (_, index) => ({
        id: `AN-${String(index + 2).padStart(2, '0')}`,
        term: `attribute ${index}`,
        role: 'attribute' as const,
        note: '',
      })),
    ];
    const inputCapInputs = Array.from({ length: MAX_INPUTS_PER_PREDICATE }, (_, index) => ({
      id: `IN-${index + 1}`,
      annotationId: `AN-${String(index + 2).padStart(2, '0')}`,
      name: `field${index}`,
      type: 'number' as const,
    }));
    const inputCapBase: WorkbenchProject = {
      ...withText(),
      annotations: inputCapAnnotations,
      predicates: [
        {
          id: 'PD-01',
          annotationId: 'AN-01',
          name: 'capRule',
          inputs: inputCapInputs,
          conditions: [],
          combinator: 'all',
        },
      ],
    };
    expect(parseWorkbenchText(JSON.stringify(inputCapBase)).ok).toBe(true);
    rejectUpdate(
      appendInput(
        inputCapBase,
        'PD-01',
        {
          annotationId: `AN-${String(MAX_INPUTS_PER_PREDICATE + 2).padStart(2, '0')}`,
          name: 'fieldExtra',
          type: 'number',
        },
        'IN-extra',
        LATER,
      ),
      addPredicateInput(
        inputCapBase,
        'PD-01',
        {
          annotationId: `AN-${String(MAX_INPUTS_PER_PREDICATE + 2).padStart(2, '0')}`,
          name: 'fieldExtra',
          type: 'number',
        },
        'IN-extra',
        LATER,
      ),
    );

    const conditionCase = (
      input: { readonly inputId: string; readonly operator: PredicateOperator; readonly value: string },
      id = 'CO-09',
    ): void => {
      rejectUpdate(
        appendCondition(base, 'PD-01', input, id, LATER),
        addPredicateCondition(base, 'PD-01', input, id, LATER),
      );
    };
    conditionCase({ inputId: 'NOPE', operator: 'eq', value: '60' });
    conditionCase({ inputId: 'IN-02', operator: 'gt', value: 'active' });
    conditionCase({ inputId: 'IN-01', operator: 'contains', value: '60' });
    for (const value of ['NaN', 'Infinity', 'sixty', '1e999']) {
      conditionCase({ inputId: 'IN-01', operator: 'eq', value });
    }
    rejectUpdate(
      appendCondition(
        base,
        'PD-01',
        { inputId: 'IN-01', operator: 'eq', value: '   ' },
        'CO-09',
        LATER,
      ),
      addPredicateCondition(
        base,
        'PD-01',
        { inputId: 'IN-01', operator: 'eq', value: '   ' },
        'CO-09',
        LATER,
      ),
    );
    conditionCase({ inputId: 'IN-01', operator: 'eq', value: 'x'.repeat(MAX_LITERAL_LENGTH + 1) });
    conditionCase({ inputId: 'IN-01', operator: 'eq', value: '60' }, 'CO-01');
    const badOperator = 'fuzzy' as unknown as PredicateOperator;
    conditionCase({ inputId: 'IN-01', operator: badOperator, value: '60' });

    const boolAdded = addPredicateInput(
      withSpare,
      'PD-01',
      { annotationId: 'AN-05', name: 'active', type: 'boolean' },
      'IN-03',
      LATER,
    );
    if (!boolAdded.ok) throw new Error(boolAdded.error);
    const boolProject = boolAdded.project;
    for (const value of ['TRUE', 'yes']) {
      rejectUpdate(
        appendCondition(
          boolProject,
          'PD-01',
          { inputId: 'IN-03', operator: 'eq', value },
          'CO-09',
          LATER,
        ),
        addPredicateCondition(
          boolProject,
          'PD-01',
          { inputId: 'IN-03', operator: 'eq', value },
          'CO-09',
          LATER,
        ),
      );
    }

    const capConditions = Array.from(
      { length: MAX_CONDITIONS_PER_PREDICATE },
      (_, index) => ({
        id: `CO-${index}`,
        inputId: 'IN-01',
        operator: 'gte' as const,
        value: '60',
      }),
    );
    const conditionCapBase: WorkbenchProject = {
      ...withPredicate(),
      predicates: [{ ...predicateOf(withPredicate()), conditions: capConditions }],
    };
    expect(parseWorkbenchText(JSON.stringify(conditionCapBase)).ok).toBe(true);
    rejectUpdate(
      appendCondition(
        conditionCapBase,
        'PD-01',
        { inputId: 'IN-01', operator: 'gte', value: '60' },
        'CO-extra',
        LATER,
      ),
      addPredicateCondition(
        conditionCapBase,
        'PD-01',
        { inputId: 'IN-01', operator: 'gte', value: '60' },
        'CO-extra',
        LATER,
      ),
    );
    expect(
      addPredicateCondition(
        base,
        'PD-99',
        { inputId: 'IN-01', operator: 'eq', value: '60' },
        'CO-09',
        LATER,
      ),
    ).toEqual({ ok: false, error: 'Unknown predicate PD-99.' });

    for (const annotationId of ['AN-01', 'AN-03']) {
      const candidate: WorkbenchProject = {
        ...base,
        annotations: base.annotations.filter((item) => item.id !== annotationId),
        updatedAt: LATER,
      };
      rejectUpdate(candidate, removeAnnotation(base, annotationId, LATER));
    }

    const badCombinator = 'sometimes' as unknown as PredicateCombinator;
    const badCombinatorCandidate: WorkbenchProject = {
      ...base,
      predicates: base.predicates.map((item) => ({ ...item, combinator: badCombinator })),
      updatedAt: LATER,
    };
    expect(setPredicateCombinator(base, 'PD-01', badCombinator, LATER)).toEqual(base);
    assertRejectedPaths(badCombinatorCandidate);

    const badDateCandidate: WorkbenchProject = {
      ...base,
      title: 'Changed',
      updatedAt: 'yesterday',
    };
    expect(setTitle(base, 'Changed', 'yesterday')).toEqual(base);
    assertRejectedPaths(badDateCandidate);
  });
});
