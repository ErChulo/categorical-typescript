// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  COURSE_MODULES,
  COURSE_REVISION,
  createEmptyRecord,
  ensureCourseRun,
  gradeAttempt,
  markLessonComplete,
  resetChapterProgress,
  restartCourseRun,
  type ProgressRecord,
} from '@ct/course-core';
import { I18nProvider } from '../i18n/index.tsx';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import {
  formatLocalDate,
  formatLocalDateTime,
  formatLocalTimeZone,
} from '../format/date.ts';
import { pilotLearner } from '../content/testAttempts.ts';
import { RunHistory } from './RunHistory.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const T0 = '2026-01-01T00:00:00.000Z';
const T1 = '2026-01-01T00:01:00.000Z';
const T2 = '2026-01-01T00:02:00.000Z';
const T3 = '2026-01-01T00:03:00.000Z';
const T4 = '2026-01-01T00:04:00.000Z';
const T5 = '2026-01-01T00:05:00.000Z';
const SEED_A = '00112233445566778899aabbccddeeff';
const SEED_B = 'ffeeddccbbaa99887766554433221100';

let container: HTMLDivElement;
let root: Root;

function renderHistory(record: ProgressRecord, lang: 'en' | 'es' = 'en'): void {
  act(() => {
    root.render(
      <MemoryRouter>
        <I18nProvider lang={lang}>
          <RunHistory record={record} />
        </I18nProvider>
      </MemoryRouter>,
    );
  });
}

function module(id: string) {
  const found = COURSE_MODULES.find((item) => item.id === id);
  if (found === undefined) throw new Error(`missing ${id}`);
  return found;
}

function completedLesson(record: ProgressRecord, moduleId: string, lessonId: string, at: string) {
  const result = markLessonComplete(
    record,
    module(moduleId),
    lessonId,
    at,
    PROGRESS_VALIDATION_CONTEXT,
  );
  if (!result.ok) throw new Error(result.error);
  return result.record;
}

function resetAndRestartRecord(): ProgressRecord {
  const empty = pilotLearner(createEmptyRecord(COURSE_REVISION, T0, 'en', 'light'));
  const started = ensureCourseRun(empty, { seed: SEED_A, at: T1 }, PROGRESS_VALIDATION_CONTEXT);
  if (!started.ok) throw new Error(started.error);
  const m01Done = completedLesson(started.record, 'M01', 'M01.L1', T2);
  const reset = resetChapterProgress(m01Done, 'M01', { at: T3 }, PROGRESS_VALIDATION_CONTEXT);
  if (!reset.ok) throw new Error(reset.error);
  const m13Done = completedLesson(reset.record, 'M13', 'M13.L1', T4);
  const restarted = restartCourseRun(
    m13Done,
    { seed: SEED_B, at: T5 },
    PROGRESS_VALIDATION_CONTEXT,
  );
  if (!restarted.ok) throw new Error(restarted.error);
  return restarted.record;
}

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
});

describe('run history archived progress', () => {
  it('lists runs and both archive kinds with module results, newest first', () => {
    renderHistory(resetAndRestartRecord());

    expect(container.textContent).toContain('RUN-0001');
    expect(container.textContent).toContain('RUN-0002');
    expect(container.textContent).toContain('Archived progress');
    const headings = Array.from(
      container.querySelectorAll<HTMLElement>('.archive-entry h4'),
      (item) => item.textContent,
    );
    expect(headings).toEqual(['Course restart', 'Chapter reset']);

    const entries = Array.from(container.querySelectorAll<HTMLElement>('.archive-entry'));
    expect(entries[0]?.textContent).toContain('Run RUN-0001');
    expect(entries[0]?.textContent).toContain('M13');
    expect(entries[0]?.textContent).toContain('Lessons complete: M13.L1');
    expect(entries[0]?.textContent).toContain('No attempts');
    expect(entries[1]?.textContent).toContain('Chapter: M01');
    expect(entries[1]?.textContent).toContain('M01');
    expect(entries[1]?.textContent).toContain('Lessons complete: M01.L1');

    const runLine = container.querySelector('#run-RUN-0001');
    expect(runLine?.textContent).toContain(
      `started ${formatLocalDate(T1, 'en')}, archived ${formatLocalDate(T5, 'en')}`,
    );
    expect(entries[0]?.querySelector('a.archive-link')?.getAttribute('href')).toBe('#run-RUN-0001');
    expect(entries[0]?.querySelector('a.archive-link')?.textContent).toBe('RUN-0001');
    expect(entries[0]?.textContent).toContain(formatLocalDateTime(T5, 'en'));
    const zone = formatLocalTimeZone(new Date().toISOString(), 'en');
    expect(container.querySelector('.run-zone-note')?.textContent).toContain(`(${zone})`);
  });

  it('links archived entries by their explicit chapter and run ids, not timestamps', () => {
    const base = pilotLearner(createEmptyRecord(COURSE_REVISION, T0, 'en', 'light'));
    const record: ProgressRecord = {
      ...base,
      activeRunId: 'RUN-0003',
      runs: [
        {
          id: 'RUN-0001',
          seed: SEED_A,
          courseRevision: COURSE_REVISION,
          startedAt: T1,
          completedAt: null,
          archivedAt: T5,
        },
        {
          id: 'RUN-0002',
          seed: SEED_B,
          courseRevision: COURSE_REVISION,
          startedAt: T5,
          completedAt: null,
          archivedAt: T3,
        },
        {
          id: 'RUN-0003',
          seed: SEED_A,
          courseRevision: COURSE_REVISION,
          startedAt: T5,
          completedAt: null,
          archivedAt: null,
        },
      ],
      chapterCycles: [
        {
          id: 'CYC-M01-001',
          chapterId: 'M01',
          cycle: 1,
          startedAt: T1,
          resetAt: T4,
        },
        {
          id: 'CYC-M01-002',
          chapterId: 'M01',
          cycle: 2,
          startedAt: T4,
          resetAt: null,
        },
        {
          id: 'CYC-M02-001',
          chapterId: 'M02',
          cycle: 1,
          startedAt: T2,
          resetAt: null,
        },
      ],
      archived: [
        {
          kind: 'chapter-reset',
          at: T2,
          chapterId: 'M01',
          runId: null,
          modules: {},
          capstones: {},
        },
        {
          kind: 'course-restart',
          at: T3,
          chapterId: null,
          runId: 'RUN-0001',
          modules: {},
          capstones: {},
        },
      ],
    };

    renderHistory(record);

    const entries = Array.from(container.querySelectorAll<HTMLElement>('.archive-entry'));
    expect(entries[0]?.textContent).toContain('Run RUN-0001');
    expect(entries[0]?.textContent).not.toContain('Run RUN-0002');
    expect(entries[1]?.textContent).toContain('Chapter: M01');
    expect(entries[1]?.textContent).not.toContain('Chapter: M02');
    const chapterLink = entries[1]?.querySelector('a.archive-link');
    expect(chapterLink?.getAttribute('href')).toBe('/en/chapter/M01');
    expect(chapterLink?.textContent).toBe('M01');
    expect(container.querySelectorAll('#run-RUN-0001')).toHaveLength(1);
    expect(entries[0]?.textContent).toContain(formatLocalDateTime(T3, 'en'));
  });

  it('explains an earlier restart that had no module or capstone progress to archive', () => {
    const empty = pilotLearner(createEmptyRecord(COURSE_REVISION, T0, 'en', 'light'));
    const started = ensureCourseRun(empty, { seed: SEED_A, at: T1 }, PROGRESS_VALIDATION_CONTEXT);
    if (!started.ok) throw new Error(started.error);
    const restarted = restartCourseRun(
      started.record,
      { seed: SEED_B, at: T2 },
      PROGRESS_VALIDATION_CONTEXT,
    );
    if (!restarted.ok) throw new Error(restarted.error);
    expect(restarted.record.runs).toHaveLength(2);
    expect(restarted.record.archived).toHaveLength(0);

    renderHistory(restarted.record);
    expect(container.textContent).toContain(
      'There is no archived progress because the earlier restart had no module or capstone results to save.',
    );
    expect(container.textContent).not.toContain('No archived progress yet.');

    renderHistory(restarted.record, 'es');
    expect(container.textContent).toContain(
      'No hay progreso archivado porque el reinicio anterior no tenía resultados de módulos ni proyectos finales que guardar.',
    );
  });

  it('shows archived capstone evidence and attempt results in Spanish', () => {
    const graded = gradeAttempt({
      assessmentId: 'C01',
      at: T2,
      variant: 1,
      hintsUsed: 0,
      scores: ['p0', 'p1', 'p2', 'p3', 'p4'].map((part) => ({
        part,
        points: 20,
        evidence: 'Evidencia revisada.',
      })),
      criticalErrors: [],
    });
    if (!graded.ok) throw new Error(graded.error);
    const base = pilotLearner(createEmptyRecord(COURSE_REVISION, T0, 'es', 'light'));
    const record: ProgressRecord = {
      ...base,
      archived: [
        {
          kind: 'chapter-reset',
          at: T3,
          chapterId: 'M13',
          runId: null,
          modules: {},
          capstones: {
            C01: {
              passedAt: T3,
              evidence: 'Aceptado según los criterios.',
              attempts: [graded.attempt],
            },
          },
        },
      ],
    };

    renderHistory(record, 'es');

    expect(container.querySelector('.archive-entry h4')?.textContent).toBe(
      'Reinicio de capítulo',
    );
    expect(container.textContent).toContain('Proyectos finales');
    expect(container.textContent).not.toContain('Módulos');
    expect(container.textContent).toContain(
      `Aprobado el ${formatLocalDateTime(T3, 'es')}`,
    );
    expect(container.textContent).toContain(formatLocalDateTime(T2, 'es'));
    expect(container.querySelector('.run-zone-note')?.textContent).toMatch(
      /zona horaria de este dispositivo \(.+\)/,
    );
    const chapterLink = container.querySelector('.archive-entry a.archive-link');
    expect(chapterLink?.getAttribute('href')).toBe('/es/chapter/M13');
    expect(chapterLink?.textContent).toBe('M13');
    expect(container.textContent).toContain('Evidencia: Aceptado según los criterios.');
    expect(container.textContent).toContain('1 intento');
    expect(container.textContent).toContain('Intento 1: 10 de 10 correctas');
    expect(container.textContent).toContain('Aprobado');
  });
});
