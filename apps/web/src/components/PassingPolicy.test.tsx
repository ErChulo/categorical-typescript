import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import {
  COURSE_MODULES,
  COURSE_REVISION,
  createEmptyRecord,
  requiredCapstones,
  type ProgressRecord,
} from '@ct/course-core';
import { I18nProvider } from '../i18n/index.tsx';
import { PassingPolicy } from './PassingPolicy.tsx';

const NOW = '2026-12-11T10:00:00.000Z';
const EMPTY = createEmptyRecord(COURSE_REVISION, NOW);

const render = (record: ProgressRecord, lang: 'en' | 'es'): string =>
  renderToStaticMarkup(
    <MemoryRouter initialEntries={['/en/dashboard']}>
      <I18nProvider lang={lang}>
        <PassingPolicy record={record} />
      </I18nProvider>
    </MemoryRouter>,
  );

function completeRecord(): ProgressRecord {
  const modules: Record<string, { lessonsCompleted: readonly string[]; passedAt: string | null; attempts: readonly [] }> = {};
  for (const module of COURSE_MODULES) {
    modules[module.id] = { lessonsCompleted: [], passedAt: NOW, attempts: [] };
  }
  const capstones = Object.fromEntries(
    requiredCapstones().map((capstone) => [
      capstone.id,
      { passedAt: NOW, evidence: 'Reviewed.', attempts: [] },
    ]),
  );
  return { ...EMPTY, modules, capstones };
}

describe('PassingPolicy', () => {
  it('shows the real pass rule and the counts from the core policy', () => {
    const html = render(EMPTY, 'en');
    expect(html).toContain('How to pass');
    // ADR 0031: the pass mark is 80 of 100, and each of the ten questions gives 10.
    expect(html).toContain('Get at least 8 of the 10 questions right');
    expect(html).not.toContain('90');
    expect(html).toContain('all 43 modules and the 6 required capstones');
    expect(html).toContain('0 of 43');
    expect(html).toContain('0 of 6');
  });

  it('calls it a completion checklist and says that there is no certificate', () => {
    const html = render(EMPTY, 'en');
    expect(html).toContain('Course completion checklist');
    expect(html).toContain('The course gives no certificate.');
    expect(html).not.toContain('Before the certificate');
    expect(html).toContain('not needed for course completion');
    expect(html).not.toContain('not needed for the certificate');
  });

  it('summarises the outstanding work by count', () => {
    const html = render(EMPTY, 'en');
    expect(html).toContain('You still have work to do.');
    expect(html).toContain('To do');
    expect(html).toContain('43 modules still open.');
    expect(html).toContain('6 required capstones still open.');
    expect(html).not.toContain('C01');
    expect(html).not.toContain('M01');
  });

  it('does not call an item met when nobody did the work', () => {
    const html = render(EMPTY, 'en');
    expect(html).not.toContain('>Met<');
    expect(html).not.toContain('Verification evidence');
    expect(html).not.toContain('No module with a failed attempt');
  });

  it('shows every item met on a complete record', () => {
    const html = render(completeRecord(), 'en');
    expect(html).toContain('Every mandatory item is met.');
    expect(html).toContain('43 of 43');
    expect(html).toContain('6 of 6');
    expect(html).not.toContain('To do');
  });

  it('renders the Spanish policy with the same numbers', () => {
    const html = render(EMPTY, 'es');
    expect(html).toContain('Cómo aprobar');
    expect(html).toContain('Acierta al menos 8 de las 10 preguntas');
    expect(html).toContain('Pendiente');
    expect(html).toContain('Lista de finalización del curso');
    expect(html).toContain('El curso no da ningún certificado.');
    expect(html).not.toContain('Antes del certificado');
  });
});
