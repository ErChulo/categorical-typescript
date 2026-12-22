/**
 * Read the Chromium test counts from Playwright's own test list.
 *
 * `playwright test --list --reporter=json` parses the spec files with the real configuration but
 * starts no browser and no web server. The count therefore follows loops, nested describe blocks
 * and test files without a hand-written test-count list.
 */

import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { browserProjectProblems } from '../../packages/course-core/src/browserTestDocs.ts';
import { countPlaywrightTests } from '../../packages/course-core/src/playwrightList.ts';

/**
 * Load the Playwright list report and return its counts and any failures.
 *
 * @param {string} root
 * @returns {{
 *   counts: import('../../packages/course-core/src/playwrightList.ts').PlaywrightTestCounts | null,
 *   failures: string[],
 * }}
 */
export function loadBrowserTestCounts(root) {
  /** @type {string} */
  let cli;
  try {
    cli = createRequire(import.meta.url).resolve('@playwright/test/cli');
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      counts: null,
      failures: [`Cannot find @playwright/test/cli; run npm ci first (${message}).`],
    };
  }

  /** @type {string} */
  let output;
  try {
    output = execFileSync(
      process.execPath,
      [
        cli,
        'test',
        '--list',
        '--reporter=json',
        '--output',
        path.join(os.tmpdir(), `ct-playwright-list-${process.pid}`),
      ],
      {
        cwd: root,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
  } catch (error) {
    const stderr =
      typeof error === 'object' && error !== null && 'stderr' in error
        ? String(error.stderr).trim()
        : '';
    const message = error instanceof Error ? error.message : String(error);
    return {
      counts: null,
      failures: [`Playwright test list failed: ${stderr || message}`],
    };
  }

  try {
    const counts = countPlaywrightTests(/** @type {unknown} */ (JSON.parse(output)));
    return { counts, failures: browserProjectProblems(counts) };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { counts: null, failures: [`Playwright test list is invalid: ${message}`] };
  }
}

/**
 * One-line summary that the check prints.
 *
 * @param {import('../../packages/course-core/src/browserTestDocs.ts').BrowserTestCountFacts} facts
 * @returns {string}
 */
export function formatBrowserTestCounts(facts) {
  const other =
    facts.chromiumTests -
    facts.chromiumSmokeTests -
    facts.chromiumResponsiveTests -
    facts.chromiumWorkbenchTests;
  const otherText = other > 0 ? ` + ${other} other` : '';
  return (
    `Playwright: ${facts.chromiumTests} Chromium tests = ` +
    `${facts.chromiumSmokeTests} smoke + ${facts.chromiumResponsiveTests} responsive + ` +
    `${facts.chromiumWorkbenchTests} workbench${otherText}.`
  );
}
