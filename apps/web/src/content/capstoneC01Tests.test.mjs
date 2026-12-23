import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

const root = new URL('../../../../', import.meta.url).pathname;
const testFile = join(root, 'docs/capstones/C01-tests.mjs');
const folders = [];

/** The reviewed C01 solution, taken from the core test that also derives the exact answers. */
const reference = readFileSync(
  join(root, 'packages/course-core/src/capstoneC01Reference.test.ts'),
  'utf8',
)
  .replace(/^[\s\S]*?(?=^type EmploymentStatus)/m, '')
  .replace(/^const validFacts[\s\S]*$/m, '')
  .replace(/^(type|const|function) /gm, 'export $1 ');

/** Follow the steps of the file header in a project that has a tsconfig.json, as the brief asks. */
function run(source) {
  const folder = mkdtempSync(join(tmpdir(), 'c01-'));
  folders.push(folder);
  mkdirSync(join(folder, 'src'));
  writeFileSync(join(folder, 'package.json'), '{ "type": "module" }');
  writeFileSync(join(folder, 'tsconfig.json'), '{ "compilerOptions": { "strict": true } }');
  writeFileSync(join(folder, 'src/index.ts'), source);
  copyFileSync(testFile, join(folder, 'c01.test.mjs'));
  const [, args] = /npx tsc (.*)/.exec(readFileSync(testFile, 'utf8'));
  execFileSync(join(root, 'node_modules/.bin/tsc'), args.split(' '), { cwd: folder });
  // Without this variable, node knows that it runs inside another test runner.
  const { NODE_TEST_CONTEXT: _context, ...env } = process.env;
  return spawnSync(process.execPath, ['--test', 'c01.test.mjs'], { cwd: folder, env }).status;
}

afterAll(() => {
  for (const folder of folders) rmSync(folder, { recursive: true });
});

describe('the C01 test file for learners', () => {
  it('passes for the reference solution', () => {
    expect(run(reference)).toBe(0);
  }, 60_000);

  it('fails for a wrong band, a wrong order and a hardcoded rule', () => {
    const mutants = [
      ['serviceMonths < 120) return 20', 'serviceMonths <= 120) return 20'],
      ["push({ field: 'ageYears', code: 'AGE_REQUIRED' })", "unshift({ field: 'status', code: 'STATUS_REQUIRED' })"],
      ['facts.ageYears >= rules.normalAgeYears', 'facts.ageYears >= 65'],
    ];
    for (const [from, to] of mutants) {
      expect(reference).toContain(from);
      expect(run(reference.replace(from, to))).not.toBe(0);
    }
  }, 120_000);

  it('does not contain the cases that the assessment asks for', () => {
    const text = readFileSync(testFile, 'utf8');
    for (const value of ['145442', '4096', '64', '17', '299', '300', '130', '601', '359', '420', '400']) {
      expect(text).not.toMatch(new RegExp(`\\b${value}\\b`));
    }
  });
});
