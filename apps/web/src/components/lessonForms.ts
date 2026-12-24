import type { LessonContent, LessonSection } from '@ct/course-core';

/**
 * The lessons use some fixed forms. These functions find them in the English text, so the page can
 * give each form its own look in both languages. A paragraph without a known form stays plain.
 */

type Paragraph = LessonSection['paragraphs'][number];

/** The quoted business rule: "The rule (fictional): …". */
export const isRule = (paragraph: Paragraph): boolean =>
  paragraph.en.startsWith('The rule (fictional): "') && paragraph.en.endsWith('"');

export const isEvidenceSection = (section: LessonSection): boolean =>
  section.heading.en === 'What each check shows';

export type EvidenceKind = 'compiler' | 'tests' | 'proof';

/** Which check a paragraph of "What each check shows" is about. */
export function evidenceKind(paragraph: Paragraph): EvidenceKind | null {
  if (/^The compiler\b/.test(paragraph.en)) return 'compiler';
  if (/^(?:The|A)(?: \w+)? tests?\b/.test(paragraph.en)) return 'tests';
  if (/^(?:The|A)(?: \w+)? proof\b|^Induction\b/.test(paragraph.en)) return 'proof';
  return null;
}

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

/** The anchors of one lesson, in page order. The rail and the lesson body share them. */
export const anchorOf = (lessonId: string, part: string | number): string => `${lessonId}-${part}`;

export const sectionAnchors = (
  content: LessonContent,
): readonly { readonly id: string; readonly heading: Paragraph }[] =>
  content.sections.map((section, index) => ({
    id: anchorOf(content.id, index + 1),
    heading: section.heading,
  }));
