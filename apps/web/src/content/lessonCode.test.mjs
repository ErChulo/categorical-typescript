// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Compile and run the code of each lesson that gives complete files.
 *
 * In these lessons each code step starts with a comment that has the file name. The test writes the
 * files to a new folder, runs the pinned compiler with the course options, and runs the test command
 * of the lesson. The number of tests in the lesson text must be the number of tests that pass.
 *
 * A mark `@ts-expect-error` must hide a real error: without the marks the compiler must report one
 * error or more at each marked place.
 *
 * The file is JavaScript because the web package has no Node.js types.
 */
const root = resolve(import.meta.dirname, '../../../..');
const tsc = join(root, 'node_modules/.bin/tsc');
const lessonFolder = join(import.meta.dirname, 'lessons');
const FILE_LINE = /^\/\/ ((?:src|test)\/[a-z0-9.-]+)\n/;

const lessons = readdirSync(lessonFolder)
  .map((name) => JSON.parse(readFileSync(join(lessonFolder, name), 'utf8')))
  .filter((lesson) => lesson.example.steps.some((step) => FILE_LINE.test(step.text)));

function inLab(files, run) {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), 'ct-lesson-')));
  try {
    writeFileSync(join(folder, 'package.json'), '{"type":"module"}');
    writeFileSync(
      join(folder, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          strict: true,
          target: 'ES2022',
          module: 'nodenext',
          moduleResolution: 'nodenext',
          rootDir: 'src',
          outDir: 'dist',
        },
        include: ['src'],
      }),
    );
    for (const [path, text] of files) {
      mkdirSync(dirname(join(folder, path)), { recursive: true });
      writeFileSync(join(folder, path), text);
    }
    return run(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const compile = (folder) => spawnSync(tsc, ['-p', folder], { cwd: folder, encoding: 'utf8' });

/** Each module whose lessons give complete files. Add a module with its lessons. */
const MODULES_WITH_FILES = ['M05', 'M06', 'M07', 'M08', 'M15', 'M16', 'M17', 'M18', 'M19', 'M20', 'M21', 'M22', 'M23', 'M24', 'M25', 'M26', 'M27', 'M28', 'M29', 'M30', 'M31', 'M32'];

describe('lessons with complete files', () => {
  it('finds each lesson of the version 1.1 modules', () => {
    const modules = new Set(lessons.map((lesson) => lesson.moduleId));
    expect([...modules].sort()).toEqual(MODULES_WITH_FILES);
  });

  it.each(lessons.map((lesson) => [lesson.id, lesson]))('%s compiles and passes its tests', (_id, lesson) => {
    const code = lesson.example.steps.filter((step) => step.kind === 'code');
    const files = code.map((step) => {
      const path = FILE_LINE.exec(step.text)?.[1];
      expect(path, `the first line of a code step: ${step.text.slice(0, 60)}`).toBeDefined();
      expect(step.comment.en).toContain(path);
      expect(step.comment.es).toContain(path);
      return [path, step.text];
    });
    const command = lesson.example.steps.find((step) => step.text.startsWith('node --test '));
    const declared = /(\d+) tests pass/.exec(command.comment.en)?.[1];
    expect(/Pasan (\d+) pruebas/.exec(command.comment.es)?.[1]).toBe(declared);

    inLab(files, (folder) => {
      const compiled = compile(folder);
      expect(compiled.stdout).toBe('');
      expect(compiled.status).toBe(0);
      const run = spawnSync(process.execPath, command.text.split(' ').slice(1), {
        cwd: folder,
        encoding: 'utf8',
        env: { ...process.env, NODE_TEST_CONTEXT: undefined, NODE_OPTIONS: '' },
      });
      expect(run.status, run.stdout).toBe(0);
      expect(/^(?:#|ℹ) pass (\d+)/m.exec(run.stdout)?.[1]).toBe(declared);
    });

    const marks = files.flatMap(([path, text]) =>
      text.split('\n').flatMap((line, index) => (line.includes('@ts-expect-error') ? [`${path}:${index + 1}`] : [])),
    );
    if (marks.length === 0) return;
    inLab(
      files.map(([path, text]) => [path, text.replaceAll('@ts-expect-error', 'expected:')]),
      (folder) => {
        const places = [...compile(folder).stdout.matchAll(/^(src\/\S+?)\((\d+),/gm)].map(
          (match) => `${match[1]}:${Number(match[2]) - 1}`,
        );
        expect([...new Set(places)].sort()).toEqual([...marks].sort());
      },
    );
  });

  it('compiles one pension-lab folder after each lesson, with the files of modules 03 and 04', () => {
    // Lesson 3.3 leaves main.ts, and lesson 4.2 commits it with rate.ts and its test.
    const lab = new Map([
      ['src/rate.ts', 'export function rate(x: number): number { return x * 2; }\n'],
      ['src/main.ts', "import { rate } from './rate.js';\nconsole.log(rate(21));\n"],
      [
        'test/rate.test.js',
        [
          "import test from 'node:test';",
          "import assert from 'node:assert/strict';",
          "import { rate } from '../dist/rate.js';",
          "test('rate doubles its input', () => assert.equal(rate(2), 4));",
          '',
        ].join('\n'),
      ],
    ]);
    const problems = [];
    for (const lesson of [...lessons].sort((a, b) => a.id.localeCompare(b.id))) {
      for (const step of lesson.example.steps) {
        const path = FILE_LINE.exec(step.text)?.[1];
        if (path !== undefined) lab.set(path, step.text);
      }
      const output = inLab(lab, (folder) => compile(folder).stdout);
      if (output !== '') problems.push(`${lesson.id}: ${output}`);
    }
    expect(problems).toEqual([]);

    inLab(lab, (folder) => {
      compile(folder);
      const run = spawnSync(process.execPath, ['--test'], {
        cwd: folder,
        encoding: 'utf8',
        env: { ...process.env, NODE_TEST_CONTEXT: undefined, NODE_OPTIONS: '' },
      });
      expect(run.status, run.stdout).toBe(0);
    });
  }, 60_000);
});
