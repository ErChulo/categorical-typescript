import { describe, expect, it } from 'vitest';
import { COURSE_MODULES } from '@ct/course-core';
import { LESSONS } from './index.ts';
import indexJson from './lesson-index.json';
import { TERMS } from './glossary.ts';
import { buildLessonIndex } from './lessonIndex.ts';
import { searchCourse } from './search.ts';

describe('course search', () => {
  it('has an index that agrees with the lessons (npm run build:index)', () => {
    expect(indexJson).toEqual(buildLessonIndex([...LESSONS.values()]));
  });

  it('finds a term, a lesson and a section without accents or capitals', () => {
    expect(searchCourse('pasivo', 'es').map((hit) => hit.kind)).toEqual(['term', 'section']);
    expect(searchCourse('COMPOSICION', 'es')[0]).toMatchObject({ kind: 'term', place: 'M08.L1' });
    expect(searchCourse('liability', 'en').at(-1)).toEqual({
      kind: 'section',
      place: 'M08.L1',
      text: 'A second calculation: the liability',
      to: '/en/chapter/M08#M08.L1-3',
    });
    expect(searchCourse('m43.l2', 'en')[0]?.to).toBe('/en/chapter/M43#lesson-M43.L2');
    expect(searchCourse('  ', 'en')).toEqual([]);
    expect(searchCourse('xyzzy', 'en')).toEqual([]);
  });

  it('sends each term to a written lesson that uses the word', () => {
    const lessons = COURSE_MODULES.flatMap((module) => module.lessons.map((lesson) => lesson.id));
    for (const term of TERMS) {
      if (term.lesson === undefined) continue;
      expect(lessons).toContain(term.lesson);
      expect(term.lesson.startsWith(term.module)).toBe(true);
      if (term.pension !== true) continue;
      const content = LESSONS.get(term.lesson)!;
      for (const lang of ['en', 'es'] as const) {
        const text = content.sections.flatMap((section) => section.paragraphs.map((item) => item[lang])).join(' ');
        expect(text, `${term.term.en} ${lang}`).toMatch(new RegExp(term.find![lang], 'i'));
      }
    }
  });
});
