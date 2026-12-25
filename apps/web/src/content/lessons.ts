/**
 * The lessons of one module, loaded when a page needs them. Each file is parsed with the same schema
 * that the build uses. The promise stays in the cache, so React reads the same one again.
 */

import { COURSE_MODULES, parseLessonContent, type LessonContent } from '@ct/course-core';

const files = import.meta.glob('./lessons/*.json', { import: 'default' }) as Record<
  string,
  () => Promise<unknown>
>;
const cache = new Map<string, Promise<readonly LessonContent[]>>();

async function read(moduleId: string): Promise<readonly LessonContent[]> {
  const written = COURSE_MODULES.find((module) => module.id === moduleId)?.lessons ?? [];
  const lessons = await Promise.all(
    written.map(async (lesson) => {
      const file = files[`./lessons/${lesson.id.toLowerCase()}.json`];
      if (file === undefined) return null;
      const result = parseLessonContent(await file());
      if (!result.ok) throw new Error(`${lesson.id}: ${result.errors[0]?.message ?? 'invalid lesson'}`);
      return result.lesson;
    }),
  );
  return lessons.filter((lesson) => lesson !== null);
}

export function loadLessons(moduleId: string): Promise<readonly LessonContent[]> {
  let found = cache.get(moduleId);
  if (found === undefined) {
    found = read(moduleId);
    cache.set(moduleId, found);
  }
  return found;
}
