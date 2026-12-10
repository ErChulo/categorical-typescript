import { describe, expect, it } from 'vitest';
import {
  MAX_ANNOTATIONS,
  MAX_REQUIREMENT_LENGTH,
  MAX_TERM_LENGTH,
  MAX_TITLE_LENGTH,
  WORKBENCH_SCHEMA_VERSION,
  addAnnotation,
  createWorkbenchProject,
  parseWorkbenchText,
  removeAnnotation,
  setRequirement,
  setTitle,
  staleAnnotations,
  type AnnotationRole,
  type WorkbenchProject,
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

describe('workbench project', () => {
  it('starts empty and versioned', () => {
    expect(createWorkbenchProject('draft-1', NOW)).toEqual({
      schemaVersion: WORKBENCH_SCHEMA_VERSION,
      id: 'draft-1',
      title: '',
      requirement: { en: '', es: '' },
      annotations: [],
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

    const long = setRequirement(both, 'en', 'y'.repeat(MAX_REQUIREMENT_LENGTH + 5), LATER);
    expect(long.requirement.en).toHaveLength(MAX_REQUIREMENT_LENGTH);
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
    expect(result).toEqual({ ok: false, error: 'The term is empty.' });
  });

  it('rejects a term longer than the stored limit', () => {
    const long = 'x'.repeat(MAX_TERM_LENGTH + 1);
    const result = addAnnotation(withText(), { term: long, role: 'entity' }, 'a1', LATER);
    expect(result).toEqual({
      ok: false,
      error: `The term is longer than ${MAX_TERM_LENGTH} characters.`,
    });
  });

  it('rejects a term that is already annotated', () => {
    const once = add(withText(), 'Participant', 'entity');
    const twice = addAnnotation(once, { term: 'participant', role: 'value' }, 'a2', LATER);
    expect(twice).toEqual({ ok: false, error: 'The term participant is already annotated.' });
  });

  it('rejects an unknown role read from a file', () => {
    const project = add(withText(), 'vests', 'predicate');
    const tampered = JSON.stringify({ ...project, annotations: [{ ...project.annotations[0], role: 'banana' }] });
    const parsed = parseWorkbenchText(tampered);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('annotations.0.role');
  });

  it('removes an annotation by id', () => {
    const first = add(withText(), 'vests', 'predicate', '', 'a1');
    const second = add(first, 'servicio', 'entity', '', 'a2');
    const removed = removeAnnotation(second, 'a1', LATER);
    expect(removed.annotations.map((item) => item.id)).toEqual(['a2']);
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
  it('round trips a project', () => {
    const project = add(withText(), 'vests', 'predicate', 'the vesting condition');
    const parsed = parseWorkbenchText(JSON.stringify(project));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.project).toEqual(project);
  });

  it('rejects text that is not JSON', () => {
    expect(parseWorkbenchText('not json')).toEqual({
      ok: false,
      error: 'Project file is not valid JSON.',
    });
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
});
