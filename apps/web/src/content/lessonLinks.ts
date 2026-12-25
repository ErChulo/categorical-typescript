/**
 * The links of one lesson text: each lesson or module that the text names, and the first use of
 * each glossary term from an earlier module, and each pension word in the lesson that starts it. The lesson files hold plain text only.
 */

import { COURSE_MODULES, type Language, type LessonContent } from '@ct/course-core';
import { courseRefs } from './courseRefs.ts';
import { TERMS, termAnchor } from './glossary.ts';

export interface TextLink {
  readonly start: number;
  readonly end: number;
  readonly to: string;
  readonly title: string;
  readonly kind: 'lesson' | 'term';
}

export const CODE_SPAN = /(``.+?``|`[^`]+`)/s;

/** The same text with each code span as blanks, so a search keeps its positions. */
const plain = (text: string): string =>
  text
    .split(CODE_SPAN)
    .map((part, index) => (index % 2 === 0 ? part : ' '.repeat(part.length)))
    .join('');

function refLinks(text: string, content: LessonContent, lang: Language): TextLink[] {
  return courseRefs(plain(text)).flatMap((ref) => {
    const module = COURSE_MODULES.find((item) => item.id === ref.moduleId);
    if (module === undefined || ref.lessonId === content.id) return [];
    if (ref.lessonId === null && ref.moduleId === content.moduleId) return [];
    const lesson = module.lessons.find((item) => item.id === ref.lessonId);
    if (ref.lessonId !== null && lesson === undefined) return [];
    return [
      {
        start: ref.start,
        end: ref.end,
        to: `/${lang}/chapter/${module.id}${lesson === undefined ? '' : `#lesson-${lesson.id}`}`,
        title: (lesson ?? module).title[lang],
        kind: 'lesson' as const,
      },
    ];
  });
}

/** Links for each text of the lesson. A text that is not in the map has lesson links only. */
export function lessonLinks(
  content: LessonContent,
  lang: Language,
): (text: string) => readonly TextLink[] {
  const terms = TERMS.filter(
    (term) =>
      term.find !== undefined &&
      // A pension word is common. Only the first lesson that uses it has the link.
      (term.pension === true ? term.lesson === content.id : term.module < content.moduleId),
  );
  const used = new Set<string>();
  const firstUse = new Map<string, TextLink[]>();
  for (const paragraph of content.sections.flatMap((section) => section.paragraphs)) {
    const text = paragraph[lang];
    const refs = refLinks(text, content, lang);
    for (const term of terms) {
      const id = termAnchor(term);
      if (used.has(id)) continue;
      const found = new RegExp(`(?<![\\p{L}-])(?:${term.find![lang]})(?![\\p{L}-])`, 'iu').exec(plain(text));
      if (found === null) continue;
      const link: TextLink = {
        start: found.index,
        end: found.index + found[0].length,
        to: `/${lang}/glossary#${id}`,
        title: term[lang],
        kind: 'term',
      };
      const list = firstUse.get(text) ?? [];
      if ([...refs, ...list].some((item) => item.start < link.end && link.start < item.end)) continue;
      used.add(id);
      firstUse.set(text, [...list, link]);
    }
  }
  return (text) =>
    [...refLinks(text, content, lang), ...(firstUse.get(text) ?? [])].sort(
      (a, b) => a.start - b.start,
    );
}
