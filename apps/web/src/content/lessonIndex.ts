/**
 * The small index of all lessons: the headings for the search and the earlier modules that each
 * module names. `npm run build:index` writes it to `lesson-index.json`, and a test compares the two,
 * so the search does not load the lessons.
 */

import type { LessonContent, LocalizedText } from '@ct/course-core';
import { courseRefs } from './courseRefs.ts';

export interface LessonIndex {
  /** The section headings of each lesson, in page order. */
  readonly headings: Readonly<Record<string, readonly LocalizedText[]>>;
  /** The earlier modules that the lessons of a module name. */
  readonly reuse: Readonly<Record<string, readonly string[]>>;
  /** The concepts of all written lessons, in order. */
  readonly concepts: readonly string[];
}

export function buildLessonIndex(lessons: readonly LessonContent[]): LessonIndex {
  const headings: Record<string, readonly LocalizedText[]> = {};
  const reuse: Record<string, readonly string[]> = {};
  for (const lesson of [...lessons].sort((a, b) => a.id.localeCompare(b.id))) {
    headings[lesson.id] = lesson.sections.map((section) => section.heading);
    const named = [
      ...lesson.sections.flatMap((section) => section.paragraphs),
      ...lesson.example.steps.map((step) => step.comment),
    ].flatMap((text) => courseRefs(text.en).map((ref) => ref.moduleId));
    reuse[lesson.moduleId] = [...new Set([...(reuse[lesson.moduleId] ?? []), ...named])]
      .filter((id) => id < lesson.moduleId)
      .sort();
  }
  const concepts = [...new Set(lessons.flatMap((lesson) => lesson.concepts))].sort();
  return { headings, reuse, concepts };
}
