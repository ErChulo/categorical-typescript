// @vitest-environment node
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fileCaption } from '../components/lessonForms.ts';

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
 * The lessons run at the same time, up to the limit of vitest, because most of the time is the compiler.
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

async function inLab(files, run) {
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
    return await run(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const start = (command, args, options) =>
  new Promise((done, fail) => {
    const child = spawn(command, args, { ...options, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    child.stdout.setEncoding('utf8').on('data', (text) => (stdout += text));
    child.stderr.resume();
    child.on('error', fail);
    child.on('close', (status) => done({ status, stdout }));
  });

const compile = (folder) => start(tsc, ['-p', folder], { cwd: folder });

const runNode = (folder, args) =>
  start(process.execPath, args, {
    cwd: folder,
    env: { ...process.env, NODE_TEST_CONTEXT: undefined, NODE_OPTIONS: '' },
  });

/** Each module whose lessons give complete files. Add a module with its lessons. */
const MODULES_WITH_FILES = ['M05', 'M06', 'M07', 'M08', 'M09', 'M10', 'M11', 'M12', 'M13', 'M14', 'M15', 'M16', 'M17', 'M18', 'M19', 'M20', 'M21', 'M22', 'M23', 'M24', 'M25', 'M26', 'M27', 'M28', 'M29', 'M30', 'M31', 'M32', 'M33', 'M34', 'M35', 'M36', 'M37', 'M38', 'M39', 'M40', 'M41', 'M42', 'M43'];

describe('lessons with complete files', () => {
  it('finds each lesson of the version 1.1 modules', () => {
    const modules = new Set(lessons.map((lesson) => lesson.moduleId));
    expect([...modules].sort()).toEqual(MODULES_WITH_FILES);
  });

  it.concurrent.each(lessons.map((lesson) => [lesson.id, lesson]))('%s compiles and passes its tests', async (_id, lesson) => {
    const code = lesson.example.steps.filter((step) => step.kind === 'code');
    const files = code.map((step) => {
      const path = FILE_LINE.exec(step.text)?.[1];
      expect(path, `the first line of a code step: ${step.text.slice(0, 60)}`).toBeDefined();
      // The caption above the code says "Save as" with this name, in both languages.
      expect(fileCaption(step.text)?.name).toBe(path);
      return [path, step.text];
    });
    const command = lesson.example.steps.find((step) => step.text.startsWith('node --test '));
    const declared = /(\d+) tests pass/.exec(command.comment.en)?.[1];
    expect(/Pasan (\d+) pruebas/.exec(command.comment.es)?.[1]).toBe(declared);

    await inLab(files, async (folder) => {
      const compiled = await compile(folder);
      expect(compiled.stdout).toBe('');
      expect(compiled.status).toBe(0);
      const run = await runNode(folder, command.text.split(' ').slice(1));
      expect(run.status, run.stdout).toBe(0);
      expect(/^(?:#|ℹ) pass (\d+)/m.exec(run.stdout)?.[1]).toBe(declared);
    });

    const marks = files.flatMap(([path, text]) =>
      text.split('\n').flatMap((line, index) => (line.includes('@ts-expect-error') ? [`${path}:${index + 1}`] : [])),
    );
    if (marks.length === 0) return;
    await inLab(
      files.map(([path, text]) => [path, text.replaceAll('@ts-expect-error', 'expected:')]),
      async (folder) => {
        const compiled = await compile(folder);
        const places = [...compiled.stdout.matchAll(/^(src\/\S+?)\((\d+),/gm)].map(
          (match) => `${match[1]}:${Number(match[2]) - 1}`,
        );
        expect([...new Set(places)].sort()).toEqual([...marks].sort());
      },
    );
  }, 60_000);

  it('compiles one pension-lab folder after each lesson, with the files of modules 03 and 04', async () => {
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
    const states = [];
    for (const lesson of [...lessons].sort((a, b) => a.id.localeCompare(b.id))) {
      for (const step of lesson.example.steps) {
        const path = FILE_LINE.exec(step.text)?.[1];
        if (path !== undefined) lab.set(path, step.text);
      }
      states.push([lesson.id, new Map(lab)]);
    }
    const problems = [];
    const next = async () => {
      for (let state = states.shift(); state !== undefined; state = states.shift()) {
        const { stdout, status } = await inLab(state[1], compile);
        if (stdout !== '' || status !== 0) problems.push(`${state[0]}: ${stdout}`);
      }
    };
    await Promise.all([next(), next(), next(), next()]);
    expect(problems).toEqual([]);

    await inLab(lab, async (folder) => {
      await compile(folder);
      const run = await runNode(folder, ['--test']);
      expect(run.status, run.stdout).toBe(0);
    });
  }, 180_000);
});
