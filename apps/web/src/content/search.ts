/** Finds lessons, sections and terms in one language. It is local: no text leaves the page. */

import { COURSE_MODULES, type Language } from '@ct/course-core';
import { fold } from '../fold.ts';
import { TERMS, termAnchor } from './glossary.ts';
import indexJson from './lesson-index.json';
import type { LessonIndex } from './lessonIndex.ts';

export const LESSON_INDEX: LessonIndex = indexJson;

export interface SearchHit {
  readonly kind: 'lesson' | 'section' | 'term';
  /** The lesson id, or the module of a term. */
  readonly place: string;
  readonly text: string;
  readonly to: string;
}

/** Text without the code marks, for a comparison with what a person types. */
const bare = (text: string): string => fold(text.replace(/`(?:math:)?/g, ''));

export const moduleReuse = (moduleId: string): readonly string[] => LESSON_INDEX.reuse[moduleId] ?? [];

export function searchCourse(query: string, lang: Language): readonly SearchHit[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const has = (text: string): boolean => {
    const folded = bare(text);
    return words.every((word) => folded.includes(word));
  };
  const terms = TERMS.filter((term) => has(term.term[lang])).map((term) => ({
    kind: 'term' as const,
    place: term.lesson ?? term.module,
    text: term.term[lang],
    to: `/${lang}/glossary#${termAnchor(term)}`,
  }));
  const lessons: SearchHit[] = [];
  const sections: SearchHit[] = [];
  for (const module of COURSE_MODULES) {
    for (const lesson of module.lessons) {
      const headings = LESSON_INDEX.headings[lesson.id];
      if (headings === undefined) continue;
      const page = `/${lang}/chapter/${module.id}`;
      if (has(`${lesson.id} ${lesson.title[lang]} ${module.title[lang]}`)) {
        lessons.push({ kind: 'lesson', place: lesson.id, text: lesson.title[lang], to: `${page}#lesson-${lesson.id}` });
      }
      headings.forEach((heading, index) => {
        if (!has(heading[lang])) return;
        sections.push({
          kind: 'section',
          place: lesson.id,
          text: heading[lang],
          to: `${page}#${lesson.id}-${index + 1}`,
        });
      });
    }
  }
  return [...terms, ...lessons, ...sections];
}
