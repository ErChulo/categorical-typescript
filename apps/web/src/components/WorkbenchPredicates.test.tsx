// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  addAnnotation,
  createWorkbenchProject,
  setRequirement,
  type WorkbenchProject,
} from '@ct/course-core';
import { I18nProvider } from '../i18n/index.tsx';
import { WorkbenchPredicates } from './WorkbenchPredicates.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const NOW = '2026-12-10T10:00:00.000Z';

let container: HTMLDivElement;
let root: Root;

function baseProject(): WorkbenchProject {
  let project = createWorkbenchProject('WB-1', NOW);
  project = setRequirement(
    project,
    'en',
    'A participant vests when credited service reaches 60 months.',
    NOW,
  );
  project = setRequirement(
    project,
    'es',
    'Un participante adquiere el derecho cuando el servicio acreditado llega a 60 meses.',
    NOW,
  );
  for (const [id, term, role] of [
    ['AN-01', 'vests', 'predicate'],
    ['AN-02', 'credited service', 'attribute'],
  ] as const) {
    const result = addAnnotation(project, { term, role }, id, NOW);
    if (!result.ok) throw new Error(result.error);
    project = result.project;
  }
  return project;
}

function Harness({ initial }: { initial: WorkbenchProject }) {
  const [project, setProject] = useState(initial);
  return <WorkbenchPredicates project={project} onChange={setProject} />;
}

function render(initial: WorkbenchProject, lang: 'en' | 'es' = 'en'): void {
  act(() => {
    root.render(
      <I18nProvider lang={lang}>
        <Harness initial={initial} />
      </I18nProvider>,
    );
  });
}

function field(label: string): HTMLLabelElement {
  const found = Array.from(container.querySelectorAll('label')).find(
    (item) => item.querySelector('span')?.textContent === label,
  );
  if (found === undefined) throw new Error(`missing field ${label}`);
  return found;
}

function control<T extends HTMLInputElement | HTMLSelectElement>(
  label: string,
): T {
  const found = field(label).querySelector<T>('input, select');
  if (found === null) throw new Error(`missing control ${label}`);
  return found;
}

function button(label: string): HTMLButtonElement {
  const found = Array.from(container.querySelectorAll('button')).find(
    (item) => item.textContent?.trim() === label,
  );
  if (found === undefined) throw new Error(`missing button ${label}`);
  return found;
}

function setInput(element: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  if (setter === undefined) throw new Error('missing input value setter');
  act(() => {
    setter.call(element, value);
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function setSelect(element: HTMLSelectElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
  if (setter === undefined) throw new Error('missing select value setter');
  act(() => {
    setter.call(element, value);
    element.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

function click(label: string): void {
  act(() => {
    button(label).click();
  });
}

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
  container.remove();
});

describe('WorkbenchPredicates', () => {
  it('turns annotations into a typed predicate, evaluates a case and previews TypeScript', () => {
    render(baseProject());

    setSelect(control<HTMLSelectElement>('Predicate or rule term'), 'AN-01');
    expect(control<HTMLInputElement>('TypeScript name').value).toBe('vests');
    click('Add predicate');
    expect(container.textContent).toContain('No inputs yet.');
    expect(container.textContent).toContain('Add an input before adding a condition.');

    setSelect(control<HTMLSelectElement>('Attribute term'), 'AN-02');
    expect(control<HTMLInputElement>('Field name').value).toBe('creditedService');
    setInput(control<HTMLInputElement>('Field name'), 'serviceMonths');
    click('Add input');
    expect(container.querySelector('.predicate-items')?.textContent).toContain('credited service');
    expect(container.querySelector('.predicate-items')?.textContent).toContain(
      'serviceMonths',
    );
    expect(container.textContent).toContain('Read by no condition');

    setSelect(control<HTMLSelectElement>('Input'), 'IN-01');
    setSelect(control<HTMLSelectElement>('Operator'), 'gte');
    setInput(control<HTMLInputElement>('Value'), '60');
    click('Add condition');

    expect(container.querySelectorAll('.predicate-items')[1]?.textContent).toContain(
      'serviceMonths >= 60',
    );
    const preview = Array.from(container.querySelectorAll('.predicate-preview .cm-line'))
      .map((line) => line.textContent ?? '')
      .join('\n');
    expect(preview).toContain('export interface VestsInput');
    expect(preview).toContain('readonly serviceMonths: number;');
    expect(preview).toContain('export function vests(input: VestsInput): boolean');
    expect(preview).toContain('return input.serviceMonths >= 60;');
    expect(container.textContent).toContain('The last stage can check it with the TypeScript compiler');

    const caseInput = control<HTMLInputElement>(
      'credited service (serviceMonths)',
    );
    setInput(caseInput, '60');
    expect(container.querySelector('.predicate-card [role="status"]')?.textContent).toContain(
      'Result: true',
    );
    setInput(control<HTMLInputElement>('credited service (serviceMonths)'), '59');
    expect(container.querySelector('.predicate-card [role="status"]')?.textContent).toContain(
      'Result: false',
    );

    click('Remove input');
    expect(container.textContent).toContain('Add an input before adding a condition.');
    expect(container.querySelector('.predicate-preview')).toBeNull();
    expect(container.textContent).not.toContain('serviceMonths >= 60');
  });

  it('offers string contains, renders includes and evaluates a sample case', () => {
    const withStatus = addAnnotation(baseProject(), { term: 'status', role: 'attribute' }, 'AN-03', NOW);
    if (!withStatus.ok) throw new Error(withStatus.error);
    render(withStatus.project);

    setSelect(control<HTMLSelectElement>('Predicate or rule term'), 'AN-01');
    click('Add predicate');
    setSelect(control<HTMLSelectElement>('Attribute term'), 'AN-03');
    expect(control<HTMLInputElement>('Field name').value).toBe('status');
    setSelect(control<HTMLSelectElement>('Value type'), 'string');
    click('Add input');

    setSelect(control<HTMLSelectElement>('Input'), 'IN-01');
    setSelect(control<HTMLSelectElement>('Operator'), 'contains');
    setInput(control<HTMLInputElement>('Value'), 'act');
    click('Add condition');

    expect(container.querySelectorAll('.predicate-items')[1]?.textContent).toContain(
      'status.includes("act")',
    );
    const preview = Array.from(container.querySelectorAll('.predicate-preview .cm-line'))
      .map((line) => line.textContent ?? '')
      .join('\n');
    expect(preview).toContain('return input.status.includes("act");');

    setInput(control<HTMLInputElement>('status (status)'), 'currently active');
    expect(container.querySelector('.predicate-card [role="status"]')?.textContent).toContain(
      'Result: true',
    );
    setInput(control<HTMLInputElement>('status (status)'), 'paused');
    expect(container.querySelector('.predicate-card [role="status"]')?.textContent).toContain(
      'Result: false',
    );
  });

  it('shows bilingual guidance and marks a predicate whose annotation is stale', () => {
    const project = baseProject();
    const stale = setRequirement(
      project,
      'en',
      'A participant qualifies when credited service reaches 60 months.',
      NOW,
    );
    render(setRequirement(stale, 'es', 'Un participante cumple cuando el servicio llega a 60 meses.', NOW), 'es');

    expect(container.textContent).toContain('Añadir predicado');
    expect(container.textContent).toContain('Convierte un término anotado como predicado');
    setSelect(control<HTMLSelectElement>('Término de predicado o regla'), 'AN-01');
    click('Añadir predicado');
    expect(container.textContent).toContain('Añade una entrada antes de añadir una condición.');
    expect(container.textContent).toContain('Obsoleto: no está en el texto del requisito');
  });
});
