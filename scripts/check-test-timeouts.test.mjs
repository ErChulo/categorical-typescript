#!/usr/bin/env node
/**
 * Self-test for `scripts/check-test-timeouts.mjs`.
 *
 *   node --test scripts/check-test-timeouts.test.mjs
 *
 * Each case writes a small fixture tree in a temporary folder and runs the real check script
 * against it with `--root=`. This proves the check still fails on a bare timeout number and on
 * a timeout name that is not shared, and still passes on a constant imported from
 * `tests/e2e/timeouts.ts`.
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const script = path.join(root, 'scripts', 'check-test-timeouts.mjs');
/** @type {string[]} */
const tempDirs = [];

after(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

/**
 * Write a fixture with a shared module and one spec, and return its root folder.
 *
 * @param {string[]} specLines
 * @returns {string}
 */
function fixture(specLines) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ct-test-timeouts-'));
  tempDirs.push(dir);
  const e2e = path.join(dir, 'tests', 'e2e');
  mkdirSync(e2e, { recursive: true });
  writeFileSync(
    path.join(e2e, 'timeouts.ts'),
    [
      'export const SHARED_FLOW_TIMEOUT_MS = 60_000;',
      'export const SHARED_WAIT_MS = 250;',
      '',
    ].join('\n'),
  );
  writeFileSync(path.join(e2e, 'sample.spec.ts'), [...specLines, ''].join('\n'));
  return dir;
}

/**
 * @param {string} dir
 * @returns {import('node:child_process').SpawnSyncReturns<string>}
 */
function runCheck(dir) {
  return spawnSync(process.execPath, [script, `--root=${dir}`], { encoding: 'utf8' });
}

/**
 * @param {import('node:child_process').SpawnSyncReturns<string>} result
 * @param {string} line
 */
function expectLine(result, line) {
  assert.ok(
    result.stderr.includes(`  ${line}`),
    `Expected stderr line not found: ${line}\nActual stderr:\n${result.stderr}`,
  );
}

test('fails on bare timeout numbers in a call and in an option', () => {
  const dir = fixture([
    "test('bare', async ({ page }) => {",
    '  test.setTimeout(60000);',
    '  await page.waitForTimeout(250);',
    "  await expect(page.getByRole('heading')).toBeVisible({ timeout: 15000 });",
    '});',
  ]);
  const result = runCheck(dir);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /Test specs checked: 1\. Timeout sites: 3\./);
  assert.match(result.stderr, /Timeout problems \(3\):/);
  expectLine(
    result,
    'tests/e2e/sample.spec.ts:2: bare timeout number `60000` in setTimeout(); use a shared constant from tests/e2e/timeouts.ts.',
  );
  expectLine(
    result,
    'tests/e2e/sample.spec.ts:3: bare timeout number `250` in waitForTimeout(); use a shared constant from tests/e2e/timeouts.ts.',
  );
  expectLine(
    result,
    'tests/e2e/sample.spec.ts:4: bare timeout number `15000` in option timeout:; use a shared constant from tests/e2e/timeouts.ts.',
  );
});

test('fails on a timeout name that is not imported from the shared module', () => {
  const dir = fixture([
    "import { SHARED_FLOW_TIMEOUT_MS } from './timeouts';",
    'const LOCAL_WAIT_MS = 250;',
    'const SHARED_WAIT_MS = 250;',
    '',
    "test('not shared', async ({ page }) => {",
    '  test.setTimeout(SHARED_FLOW_TIMEOUT_MS);',
    '  await page.waitForTimeout(LOCAL_WAIT_MS);',
    '  await page.waitForTimeout(SHARED_WAIT_MS);',
    '});',
  ]);
  const result = runCheck(dir);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /Test specs checked: 1\. Timeout sites: 3\./);
  assert.match(result.stderr, /Timeout problems \(2\):/);
  assert.doesNotMatch(result.stderr, /sample\.spec\.ts:6:/);
  expectLine(
    result,
    'tests/e2e/sample.spec.ts:7: timeout value `LOCAL_WAIT_MS` in waitForTimeout() is not a shared constant from tests/e2e/timeouts.ts.',
  );
  expectLine(
    result,
    'tests/e2e/sample.spec.ts:8: timeout value `SHARED_WAIT_MS` in waitForTimeout() is not a shared constant from tests/e2e/timeouts.ts.',
  );
});

test('passes when the spec imports shared constants from tests/e2e/timeouts.ts', () => {
  const dir = fixture([
    "import { test, expect } from '@playwright/test';",
    "import { SHARED_FLOW_TIMEOUT_MS, SHARED_WAIT_MS } from './timeouts';",
    '',
    "test('shared', async ({ page }) => {",
    '  test.setTimeout(SHARED_FLOW_TIMEOUT_MS);',
    '  await page.waitForTimeout(SHARED_WAIT_MS);',
    "  await expect(page.getByRole('heading')).toBeVisible({ timeout: SHARED_WAIT_MS });",
    '});',
  ]);
  const result = runCheck(dir);

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /Test specs checked: 1\. Timeout sites: 3\./);
  assert.match(result.stdout, /Every test timeout uses a shared constant from tests\/e2e\/timeouts\.ts\./);
});

test('scans the repository spec tree when no --root option is given', () => {
  const result = spawnSync(process.execPath, [script], { cwd: os.tmpdir(), encoding: 'utf8' });

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /Test specs checked: [1-9]\d*\. Timeout sites: [1-9]\d*\./);
  assert.match(result.stdout, /Every test timeout uses a shared constant from tests\/e2e\/timeouts\.ts\./);
});
