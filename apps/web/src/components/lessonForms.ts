import type { LessonContent, LessonSection } from '@ct/course-core';

/**
 * The quoted rule and the file name have a fixed form in the English text. These functions find
 * them, so the page can give each one its own look in both languages.
 */

type Paragraph = LessonSection['paragraphs'][number];

/** The quoted business rule: "The rule (fictional): …". */
export const isRule = (paragraph: Paragraph): boolean =>
  paragraph.en.startsWith('The rule (fictional): "') && paragraph.en.endsWith('"');

export type FileRole = 'test' | 'simple' | 'error' | 'file';

/** The file name and the part that a worked file plays. A step that is not a file gives null. */
export function fileCaption(text: string): { readonly name: string; readonly role: FileRole } | null {
  const name = /^\/\/ ((?:src|test)\/\S+\.\w+)\s*$/m.exec(text.split('\n')[0] ?? '')?.[1];
  if (name === undefined) return null;
  const role = name.startsWith('test/')
    ? 'test'
    : name.includes('-simple.')
      ? 'simple'
      : text.includes('@ts-expect-error')
        ? 'error'
        : 'file';
  return { name, role };
}

/** The rail and the lesson body share these anchors. */
export const anchorOf = (lessonId: string, part: string | number): string => `${lessonId}-${part}`;

/** Every part of a lesson that has a heading, in page order. A string is a message of the page. */
export type LessonPart = {
  readonly id: string;
  readonly heading: Paragraph | 'chapter.example' | 'chapter.practice' | 'exercise.title';
};

export const lessonParts = (content: LessonContent): readonly LessonPart[] => [
  ...content.sections.map((section, index) => ({
    id: anchorOf(content.id, index + 1),
    heading: section.heading,
  })),
  ...(content.visual === undefined
    ? []
    : [{ id: anchorOf(content.id, 'composition'), heading: content.visual.title }]),
  { id: anchorOf(content.id, 'example'), heading: 'chapter.example' as const },
  { id: anchorOf(content.id, 'practice'), heading: 'chapter.practice' as const },
  ...(content.exercise === undefined
    ? []
    : [{ id: anchorOf(content.id, 'exercise'), heading: 'exercise.title' as const }]),
];
