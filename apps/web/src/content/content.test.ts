import { describe, expect, it } from 'vitest';
import { COURSE_MODULES } from '@ct/course-core';
import { CONTENT_PROBLEMS, LESSONS, collectContent, getLesson } from './index.ts';

const authoredLessonIds = (): string[] =>
  COURSE_MODULES.flatMap((module) =>
    module.lessons.filter((lesson) => lesson.authored).map((lesson) => lesson.id),
  );

const validLesson = (): Record<string, unknown> => ({
  schemaVersion: 1,
  id: 'M01.L1',
  moduleId: 'M01',
  title: { en: 'Title', es: 'Título' },
  objectives: [{ en: 'Learn.', es: 'Aprender.' }],
  sections: [
    { heading: { en: 'Heading', es: 'Encabezado' }, paragraphs: [{ en: 'Body.', es: 'Cuerpo.' }] },
  ],
  example: {
    intro: { en: 'Intro.', es: 'Introducción.' },
    steps: [{ command: 'pwd', comment: { en: 'Prints.', es: 'Muestra.' } }],
    notes: [],
  },
  practice: [{ question: { en: 'Why?', es: '¿Por qué?' }, answer: { en: 'Because.', es: 'Porque.' } }],
});

describe('lesson content files', () => {
  it('has no content problem', () => {
    expect(CONTENT_PROBLEMS).toEqual([]);
  });

  it('loads exactly the lessons that the curriculum marks as authored', () => {
    expect([...LESSONS.keys()].sort()).toEqual(authoredLessonIds().sort());
  });

  it('serves module 01 lesson 1.1 and nothing for an unknown id', () => {
    expect(getLesson('M01.L1')?.title.es).not.toBe('');
    expect(getLesson('M99.L1')).toBeUndefined();
  });

  it('maps a broken file to its file and field', () => {
    const broken = { ...validLesson(), title: { en: 'Title', es: '   ' } };
    const { lessons, problems } = collectContent(
      { './lessons/m01.l1.json': broken },
      COURSE_MODULES,
    );
    const schemaProblems = problems.filter((problem) => problem.code === 'SCHEMA');

    expect(lessons).toEqual([]);
    expect(schemaProblems).toHaveLength(1);
    expect(schemaProblems[0]).toMatchObject({
      file: 'apps/web/src/content/lessons/m01.l1.json',
      field: 'title.es',
    });
  });
});
