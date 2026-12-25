import { describe, expect, it } from 'vitest';
import { COURSE_MODULES } from '@ct/course-core';
import { LESSONS } from './index.ts';
import { moduleReuse } from './search.ts';
import { courseRefs } from './courseRefs.ts';

const read = (text: string) =>
  courseRefs(text).map((ref) => [text.slice(ref.start, ref.end), ref.lessonId ?? ref.moduleId]);

describe('courseRefs', () => {
  it('finds one lesson with its word', () => {
    expect(read('Lesson 23.1 gave map.')).toEqual([['Lesson 23.1', 'M23.L1']]);
    expect(read('la lección 8.2 dio')).toEqual([['lección 8.2', 'M08.L2']]);
  });

  it('finds each item of a list', () => {
    expect(read('modules 10, 12 and 13')).toEqual([
      ['modules 10', 'M10'],
      ['12', 'M12'],
      ['13', 'M13'],
    ]);
    expect(read('módulos 12 y 11')).toEqual([
      ['módulos 12', 'M12'],
      ['11', 'M11'],
    ]);
  });

  it('ignores a number with no such word', () => {
    expect(read('TypeScript 7.0 and 12 members')).toEqual([]);
  });

  it('names only lessons and modules that exist', () => {
    const modules = new Set(COURSE_MODULES.map((module) => module.id));
    for (const lesson of LESSONS.values()) {
      const texts = [
        ...lesson.sections.flatMap((section) => section.paragraphs),
        ...lesson.example.steps.map((step) => step.comment),
      ];
      for (const text of texts) {
        for (const ref of [...courseRefs(text.en), ...courseRefs(text.es)]) {
          expect(modules.has(ref.moduleId), `${lesson.id}: ${ref.moduleId}`).toBe(true);
          if (ref.lessonId !== null) {
            expect(LESSONS.has(ref.lessonId), `${lesson.id}: ${ref.lessonId}`).toBe(true);
          }
        }
      }
    }
  });
});

describe('moduleReuse', () => {
  it('lists the earlier modules only', () => {
    expect(moduleReuse('M24')).toContain('M23');
    for (const module of COURSE_MODULES) {
      expect(moduleReuse(module.id).every((id) => id < module.id)).toBe(true);
    }
  });
});
