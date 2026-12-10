import { describe, expect, it } from 'vitest';
import type { CourseModule } from './curriculum.ts';
import {
  LESSON_SCHEMA_VERSION,
  parseLessonContent,
  validateLessonSet,
  type LessonContent,
} from './content.ts';

const base = (): Record<string, unknown> => ({
  schemaVersion: LESSON_SCHEMA_VERSION,
  id: 'M01.L1',
  moduleId: 'M01',
  title: { en: 'Title', es: 'Título' },
  prerequisites: { modules: [], lessons: [] },
  version: {
    minimum: '7.0.2',
    features: [],
    compilerOptions: [],
    runtime: { node: '>=22.11.0', browser: 'ES2022' },
    compatibility: 'compatible',
    deprecations: [],
  },
  provenance: {
    status: 'pending',
    classification: ['EX-002'],
    origin: 'documented-rule-adaptation',
    domain: null,
    sourceRefs: [],
    adaptationDescription: 'Written from general shell usage; the sources arrive in phase 3.',
    reviewStatus: 'draft',
  },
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
  practice: [
    { id: 'M01.L1.P1', question: { en: 'Why?', es: '¿Por qué?' }, answer: { en: 'Because.', es: 'Porque.' } },
  ],
});

const withProvenance = (patch: Record<string, unknown>): Record<string, unknown> => {
  const raw = base();
  raw.provenance = { ...(raw.provenance as Record<string, unknown>), ...patch };
  return raw;
};

const lesson = (): LessonContent => {
  const result = parseLessonContent(base());
  if (!result.ok) throw new Error(result.errors.map((error) => `${error.field}: ${error.message}`).join('\n'));
  return result.lesson;
};

const parsed = (raw: unknown): LessonContent => {
  const result = parseLessonContent(raw);
  if (!result.ok) throw new Error('fixture must parse');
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

const codes = (
  lessons: readonly LessonContent[],
  modules: readonly CourseModule[],
  checks = {},
): string[] => validateLessonSet(lessons, modules, checks).map((issue) => issue.code);

const fields = (raw: unknown): string[] => {
  const result = parseLessonContent(raw);
  return result.ok ? [] : result.errors.map((error) => error.field);
};

describe('parseLessonContent', () => {
  it('accepts a version 2 lesson', () => {
    expect(parseLessonContent(base()).ok).toBe(true);
  });

  it('rejects an unknown schema version', () => {
    const raw = { ...base(), schemaVersion: 1 };
    expect(fields(raw)).toContain('schemaVersion');
  });

  it('rejects a missing Spanish text', () => {
    const raw = base();
    (raw.title as { en: string; es: string }).es = '';
    expect(parseLessonContent(raw).ok).toBe(false);
  });

  it('rejects text that holds only spaces', () => {
    const raw = base();
    (raw.title as { en: string; es: string }).es = '   ';
    expect(fields(raw)).toContain('title.es');
  });

  it('rejects an unknown key', () => {
    expect(parseLessonContent({ ...base(), extra: true }).ok).toBe(false);
  });

  it('rejects an empty practice list', () => {
    expect(parseLessonContent({ ...base(), practice: [] }).ok).toBe(false);
  });

  it('rejects a lesson id with a leading zero', () => {
    expect(parseLessonContent({ ...base(), id: 'M01.L01' }).ok).toBe(false);
  });

  it('rejects a missing version block', () => {
    const raw = base();
    delete raw.version;
    expect(fields(raw)).toContain('version');
  });

  it('rejects a version that is not exact', () => {
    const raw = base();
    (raw.version as Record<string, unknown>).minimum = '7.x';
    expect(fields(raw)).toContain('version.minimum');
  });

  it('rejects a practice id that does not belong to the lesson', () => {
    const raw = base();
    raw.practice = [
      { id: 'M02.L1.P1', question: { en: 'Why?', es: '¿Por qué?' }, answer: { en: 'Because.', es: 'Porque.' } },
    ];
    expect(fields(raw)).toContain('practice.0.id');
  });

  it('rejects two questions with the same id', () => {
    const raw = base();
    const item = (raw.practice as unknown[])[0];
    raw.practice = [item, item];
    expect(fields(raw)).toContain('practice');
  });

  it('rejects a lesson that requires itself', () => {
    const raw = base();
    (raw.prerequisites as Record<string, unknown>).lessons = ['M01.L1'];
    expect(fields(raw)).toContain('prerequisites.lessons');
  });
});

describe('provenance rules', () => {
  it('accepts a pending draft with no source', () => {
    expect(parseLessonContent(base()).ok).toBe(true);
  });

  it('rejects a verified item with no source reference', () => {
    expect(fields(withProvenance({ status: 'verified', reviewStatus: 'verified' }))).toContain('provenance.sourceRefs');
  });

  it('accepts a verified item with a source reference', () => {
    const raw = withProvenance({
      status: 'verified',
      reviewStatus: 'verified',
      sourceRefs: [
        { sourceId: 'SRC-BASH-MANUAL', locator: 'Shell Grammar, Simple Commands', supportedClaim: 'A command is a word and its arguments.' },
      ],
    });
    expect(parseLessonContent(raw).ok).toBe(true);
  });

  it('rejects a pending item that is marked verified', () => {
    expect(fields(withProvenance({ reviewStatus: 'verified' }))).toContain('provenance.reviewStatus');
  });

  it('rejects a blocked item that is not marked blocked', () => {
    expect(fields(withProvenance({ status: 'blocked' }))).toContain('provenance.reviewStatus');
  });

  it('rejects EX-001 with a non-official origin', () => {
    expect(fields(withProvenance({ classification: ['EX-001'], origin: 'original' }))).toContain('provenance.origin');
  });

  it('rejects EX-004 without a domain', () => {
    expect(fields(withProvenance({ classification: ['EX-004'], origin: 'original' }))).toContain('provenance.domain');
  });

  it('accepts EX-004 with an approved domain', () => {
    const raw = withProvenance({ classification: ['EX-004'], origin: 'original', domain: 'pensions' });
    expect(parseLessonContent(raw).ok).toBe(true);
  });

  it('rejects a domain on an exercise that is not EX-004', () => {
    expect(fields(withProvenance({ domain: 'pensions' }))).toContain('provenance.domain');
  });

  it('rejects an unknown domain', () => {
    const raw = withProvenance({ classification: ['EX-004'], origin: 'original', domain: 'astrology' });
    expect(fields(raw)).toContain('provenance.domain');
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
    const raw = { ...base(), moduleId: 'M02' };
    expect(codes([parsed(raw)], [moduleWith(true)])).toContain('MODULE_MISMATCH');
  });

  it('reports two files with the same lesson id', () => {
    expect(codes([lesson(), lesson()], [moduleWith(true)])).toContain('DUPLICATE_CONTENT');
  });

  it('reports a minimum version that is newer than the release', () => {
    expect(codes([lesson()], [moduleWith(true)], { targetVersion: '7.0.1' })).toContain('VERSION_MISMATCH');
  });

  it('reports a newer major minimum than the release', () => {
    expect(codes([lesson()], [moduleWith(true)], { targetVersion: '6.9.9' })).toContain('VERSION_MISMATCH');
  });

  it('accepts a minimum version that matches the release', () => {
    expect(codes([lesson()], [moduleWith(true)], { targetVersion: '7.0.2' })).toEqual([]);
  });

  it('accepts a minimum version that is older than the release', () => {
    expect(codes([lesson()], [moduleWith(true)], { targetVersion: '7.1.0' })).toEqual([]);
  });

  it('reports a feature that the inventory does not list', () => {
    const raw = base();
    (raw.version as Record<string, unknown>).features = ['teleportation'];
    expect(codes([parsed(raw)], [moduleWith(true)], { features: ['generics'] })).toContain('UNKNOWN_FEATURE');
  });

  it('reports an unknown prerequisite module', () => {
    const raw = base();
    (raw.prerequisites as Record<string, unknown>).modules = ['M99'];
    expect(codes([parsed(raw)], [moduleWith(true)])).toContain('UNKNOWN_PREREQUISITE');
  });

  it('reports an unknown prerequisite lesson', () => {
    const raw = base();
    (raw.prerequisites as Record<string, unknown>).lessons = ['M01.L9'];
    expect(codes([parsed(raw)], [moduleWith(true)])).toContain('UNKNOWN_PREREQUISITE');
  });

  it('reports a prerequisite lesson that comes later', () => {
    const second: Record<string, unknown> = { ...base(), id: 'M01.L2', title: { en: 'Second', es: 'Segundo' } };
    second.prerequisites = { modules: [], lessons: ['M01.L1'] };
    second.practice = [
      { id: 'M01.L2.P1', question: { en: 'Why?', es: '¿Por qué?' }, answer: { en: 'Because.', es: 'Porque.' } },
    ];
    const modules: CourseModule[] = [
      {
        ...moduleWith(true),
        lessons: [
          { id: 'M01.L2', authored: true, title: { en: 'Second', es: 'Segundo' } },
          { id: 'M01.L1', authored: true, title: { en: 'Title', es: 'Título' } },
        ],
      },
    ];
    expect(codes([lesson(), parsed(second)], modules)).toContain('PREREQUISITE_ORDER');
  });
});
