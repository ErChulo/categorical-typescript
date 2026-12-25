#!/usr/bin/env node
/** Writes the lesson index of the search from the lesson files. `lessonIndex.test.ts` checks it. */
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { buildLessonIndex } from '../apps/web/src/content/lessonIndex.ts';

const CONTENT = 'apps/web/src/content';
const names = (await readdir(`${CONTENT}/lessons`)).filter((name) => name.endsWith('.json')).sort();
const lessons = await Promise.all(
  names.map(async (name) => JSON.parse(await readFile(`${CONTENT}/lessons/${name}`, 'utf8'))),
);
await writeFile(`${CONTENT}/lesson-index.json`, `${JSON.stringify(buildLessonIndex(lessons), null, 1)}\n`);
console.log(`lesson index: ${lessons.length} lessons`);
