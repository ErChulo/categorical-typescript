// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { normalizeFactAnswer } from '@ct/course-core';
import evidenceJson from './assessment-evidence.json';
import { ASSESSMENTS } from './index.ts';

/**
 * Independent evidence for the exact answers of the module assessments.
 *
 * Every check has one evidence entry: a shell script, a TypeScript program or a quotation. This
 * test runs the script, compiles and runs the program with the pinned compiler, or finds the
 * quotation in the stored source snapshot. The result must be an accepted answer. A TypeScript
 * program that does not compile gives its first error code.
 *
 * The file is JavaScript because the web package has no Node.js types.
 */
const evidence = evidenceJson;
const root = resolve(import.meta.dirname, '../../../..');
const tsc = join(root, 'node_modules/.bin/tsc');
/** M13 and M14 have their derivations in their lesson examples and bank fixtures. */
const DERIVED_ELSEWHERE = new Set(['M13', 'M14']);

function inTemporaryFolder(run) {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), 'ct-evidence-')));
  try {
    return run(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

function lastLine(text) {
  return text.trimEnd().split('\n').at(-1) ?? '';
}

function runShell(source) {
  return inTemporaryFolder((folder) => {
    const result = spawnSync('bash', ['-c', source], {
      cwd: folder,
      encoding: 'utf8',
      env: { ...process.env, ROOT: folder, TSC: tsc },
    });
    return lastLine(result.stdout);
  });
}

function runTypeScript(source) {
  return inTemporaryFolder((folder) => {
    mkdirSync(join(folder, 'src'));
    writeFileSync(join(folder, 'package.json'), '{"type":"module"}');
    writeFileSync(join(folder, 'src/main.ts'), `${source}\nexport {};\n`);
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
          lib: ['ES2022', 'DOM'],
          types: [],
          noEmitOnError: true,
        },
        include: ['src'],
      }),
    );
    const compiled = spawnSync(tsc, ['-p', folder], { cwd: folder, encoding: 'utf8' });
    const code = /error (TS\d+)/.exec(compiled.stdout);
    if (code !== null) return code[1];
    const run = spawnSync(process.execPath, ['dist/main.js'], { cwd: folder, encoding: 'utf8' });
    expect(run.stderr).toBe('');
    return lastLine(run.stdout);
  });
}

function snapshotText(sourceId) {
  const manifest = JSON.parse(readFileSync(join(root, 'sources/manifest.json'), 'utf8'));
  const source = manifest.sources.find((item) => item.id === sourceId);
  if (source === undefined) throw new Error(`Unknown source ${sourceId}.`);
  return readFileSync(join(root, source.snapshot), 'utf8')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ');
}

describe('module assessment evidence', () => {
  const checks = [...ASSESSMENTS.values()]
    .filter((assessment) => !DERIVED_ELSEWHERE.has(assessment.moduleId))
    .flatMap((assessment) =>
      assessment.parts.flatMap((part) =>
        part.checks.map((check) => ({ moduleId: assessment.moduleId, check })),
      ),
    );

  it('has one evidence entry for each check and no other entry', () => {
    expect(Object.keys(evidence).sort()).toEqual(checks.map(({ check }) => check.id).sort());
  });

  it.each(checks.map(({ moduleId, check }) => [moduleId, check.id, check]))(
    '%s %s agrees with its evidence',
    (moduleId, id, check) => {
      const entry = evidence[id];
      expect(entry.module).toBe(moduleId);
      if (entry.kind === 'source') {
        expect(snapshotText(entry.sourceId)).toContain(entry.excerpt);
        return;
      }
      const result = entry.kind === 'shell' ? runShell(entry.source) : runTypeScript(entry.source);
      expect(check.answers.map(normalizeFactAnswer)).toContain(normalizeFactAnswer(result));
    },
    30_000,
  );
});
