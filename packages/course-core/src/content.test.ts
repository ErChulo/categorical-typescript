import { describe, expect, it } from 'vitest';
import type { CourseModule } from './curriculum.ts';
import {
  LESSON_SCHEMA_VERSION,
  parseLessonContent,
  validateLessonSet,
  type LessonContent,
} from './content.ts';

const base = (): unknown => ({
  schemaVersion: LESSON_SCHEMA_VERSION,
  id: 'M01.L1',
  moduleId: 'M01',
  title: { en: 'Title', es: 'Título' },
  objectives: [{ en: 'Learn', es: 'Aprender' }],
  sections: [
    {
      heading: { en: 'Heading', es: 'Encabezado' },
      paragraphs: [{ en: 'Body.', es: 'Cuerpo.' }],
    },
  ],
  example: {
    intro: { en: 'Intro.', es: 'Introducción.' },
    steps: [{ command: 'pwd', comment: { en: 'Prints.', es: 'Muestra.' } }],
    notes: [],
  },
  practice: [{ question: { en: 'Why?', es: '¿Por qué?' }, answer: { en: 'Because.', es: 'Porque.' } }],
});

const lesson = (): LessonContent => {
  const result = parseLessonContent(base());
  if (!result.ok) throw new Error(result.errors.map((error) => `${error.field}: ${error.message}`).join('\n'));
  return result.lesson;
};

const moduleWith = (authored: boolean, title = { en: 'Title', es: 'Título' }): CourseModule => ({
  id: 'M01',
  phase: 'A',
  baseline: ['01'],
  prerequisites: [],
  title,
  summary: { en: 'Summary', es: 'Resumen' },
  domain: 'tooling',
  lessons: [{ id: 'M01.L1', authored, title }],
});

const codes = (lessons: readonly LessonContent[], modules: readonly CourseModule[]): string[] =>
  validateLessonSet(lessons, modules).map((issue) => issue.code);

describe('parseLessonContent', () => {
  it('accepts a version 1 lesson', () => {
    expect(parseLessonContent(base()).ok).toBe(true);
  });

  it('rejects an unknown schema version', () => {
    const raw = { ...(base() as object), schemaVersion: 2 };
    const result = parseLessonContent(raw);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0]?.field).toBe('schemaVersion');
  });

  it('rejects a missing Spanish text', () => {
    const raw = base() as { title: { en: string; es: string } };
    raw.title.es = '';
    expect(parseLessonContent(raw).ok).toBe(false);
  });

  it('rejects text that holds only spaces', () => {
    const raw = base() as { title: { en: string; es: string } };
    raw.title.es = '   ';
    const result = parseLessonContent(raw);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0]?.field).toBe('title.es');
  });

  it('rejects an unknown key', () => {
    const raw = { ...(base() as object), extra: true };
    expect(parseLessonContent(raw).ok).toBe(false);
  });

  it('rejects an empty practice list', () => {
    const raw = { ...(base() as object), practice: [] };
    expect(parseLessonContent(raw).ok).toBe(false);
  });

  it('rejects a lesson id with a leading zero', () => {
    const raw = { ...(base() as object), id: 'M01.L01' };
    expect(parseLessonContent(raw).ok).toBe(false);
  });
});

describe('validateLessonSet', () => {
  it('accepts a lesson that matches the curriculum', () => {
    expect(codes([lesson()], [moduleWith(true)])).toEqual([]);
  });

  it('reports authored lessons without content', () => {
    expect(codes([], [moduleWith(true)])).toContain('CONTENT_MISSING');
  });

  it('reports content for a lesson marked not authored', () => {
    expect(codes([lesson()], [moduleWith(false)])).toContain('NOT_AUTHORED');
  });

  it('reports a title that differs from the curriculum', () => {
    const modules = [moduleWith(true, { en: 'Other', es: 'Otro' })];
    expect(codes([lesson()], modules)).toContain('TITLE_MISMATCH');
  });

  it('reports an unknown module', () => {
    expect(codes([lesson()], [{ ...moduleWith(true), id: 'M02' }])).toContain('UNKNOWN_MODULE');
  });

  it('reports a lesson id that the module does not list', () => {
    expect(codes([lesson()], [{ ...moduleWith(true), lessons: [] }])).toContain('UNKNOWN_LESSON');
  });

  it('reports a lesson id that does not match its module', () => {
    const raw = { ...(base() as object), moduleId: 'M02' };
    const result = parseLessonContent(raw);
    if (!result.ok) throw new Error('fixture must parse');
    expect(codes([result.lesson], [moduleWith(true)])).toContain('MODULE_MISMATCH');
  });

  it('reports two files with the same lesson id', () => {
    expect(codes([lesson(), lesson()], [moduleWith(true)])).toContain('DUPLICATE_CONTENT');
  });
});
