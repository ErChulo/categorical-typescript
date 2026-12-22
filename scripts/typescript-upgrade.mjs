#!/usr/bin/env node
/**
 * Maintainer command: move the course to another stable TypeScript version.
 *
 *   npm run typescript:upgrade -- 5.10.0 --dry-run   print the plan, change nothing
 *   npm run typescript:upgrade -- 5.10.0            perform the mechanical steps
 *
 * The script does the mechanical part: verify the release, move the three exact
 * pins, refresh the lockfile, run the checks and update the manifest. It never
 * claims that the release notes, the lessons or the bilingual content were
 * reviewed. Those steps stay manual and the report says so.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const rootPath = new URL('.', root).pathname;
// The manifest type comes from version.json, so a renamed field fails the typecheck.
/** @typedef {typeof import('../version.json')} VersionJson */
/**
 * @template T
 * @param {string} path
 * @returns {T}
 */
const readJson = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
/**
 * @param {string} path
 * @param {unknown} value
 */
const writeJson = (path, value) =>
  writeFileSync(new URL(path, root), `${JSON.stringify(value, null, 2)}\n`);

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const target = args.find((arg) => !arg.startsWith('--'));

if (target === undefined || !/^\d+\.\d+\.\d+$/.test(target)) {
  console.error('Usage: npm run typescript:upgrade -- <exact version> [--dry-run]');
  process.exit(1);
}

/** @type {VersionJson} */
const manifest = readJson('version.json');
const previous = manifest.targetVersion;
const registryUrl = `https://registry.npmjs.org/typescript/${target}`;

try {
  const response = await fetch(registryUrl, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  /** @type {unknown} */
  const body = await response.json();
  const version =
    typeof body === 'object' && body !== null && 'version' in body ? body.version : undefined;
  if (version !== target) throw new Error(`Registry answered ${String(version)}.`);
} catch (error) {
  console.error(`Upgrade stopped: ${error instanceof Error ? error.message : String(error)}`);
  console.error(`Source: ${registryUrl}`);
  process.exit(1);
}

const pinFiles = ['package.json', 'packages/course-core/package.json', 'apps/web/package.json'];

console.log(`TypeScript upgrade ${previous} -> ${target}${dryRun ? ' (dry run)' : ''}`);
console.log('1. Release verified on the npm registry.');

if (dryRun) {
  for (const file of pinFiles) console.log(`2. Would set the exact pin in ${file}.`);
  console.log('3. Would refresh package-lock.json with npm install.');
  console.log('4. Would run verify:version, typecheck, test, validate:content and build.');
  console.log('5. Would update version.json and write a compatibility report.');
  console.log('6. Manual review still required: release notes, lessons, feature inventory, changelog, approval.');
  process.exit(0);
}

console.log('2. Updating the exact pins.');
for (const file of pinFiles) {
  const text = readFileSync(new URL(file, root), 'utf8');
  const next = text.replace(/"typescript":\s*"[^"]+"/, `"typescript": "${target}"`);
  if (next === text) {
    console.error(`Upgrade stopped: no typescript pin found in ${file}.`);
    process.exit(1);
  }
  writeFileSync(new URL(file, root), next);
}

console.log('3. Refreshing the lockfile.');
execFileSync('npm', ['install'], { cwd: rootPath, stdio: 'inherit' });

// The manifest moves with the pins before the checks: verify:version compares it
// with the installed compiler, and that compiler is already the new one.
console.log('4. Recording the new target in version.json.');
writeJson('version.json', { ...manifest, targetVersion: target, compilerVersion: target });

const checks = ['verify:version', 'typecheck', 'test', 'validate:content', 'build'];
const results = [];
for (const name of checks) {
  console.log(`5. npm run ${name}`);
  try {
    execFileSync('npm', ['run', name], { cwd: rootPath, stdio: 'inherit' });
    results.push([name, 'pass']);
  } catch {
    results.push([name, 'fail']);
    break;
  }
}

const failed = results.some(([, state]) => state === 'fail');
if (!failed) {
  console.log('6. Recording the verified state in version.json.');
  const verifiedAt = new Date().toISOString();
  writeJson('version.json', {
    ...manifest,
    targetVersion: target,
    compilerVersion: target,
    latestKnownVersion: target,
    verifiedAt,
    verifiedAgainst: 'https://registry.npmjs.org/typescript',
  });
}

const reportDir = new URL('docs/version-reports/', root);
if (!existsSync(reportDir)) mkdirSync(reportDir, { recursive: true });
const reportPath = new URL(`typescript-${target}.md`, reportDir);
const lines = [
  `# TypeScript upgrade report: ${previous} to ${target}`,
  '',
  `- Generated: ${new Date().toISOString()}`,
  `- Registry check: ${registryUrl}`,
  `- Result: ${failed ? 'stopped on a failed check' : 'mechanical steps passed'}`,
  '',
  '| Check | Result |',
  '|---|---|',
  ...results.map(([name, state]) => `| \`npm run ${name}\` | ${state} |`),
  '',
  '## Manual review not performed by this script',
  '',
  '- Release notes reviewed for breaking changes, new features and deprecations.',
  '- Lessons, examples, exercises and tests checked against the new language version.',
  '- Feature inventory and changelog updated.',
  '- Publication approved by the owner.',
  '',
  'This report is generated by `scripts/typescript-upgrade.mjs`. It does not attest any of the',
  'manual steps above.',
  '',
];
writeFileSync(reportPath, lines.join('\n'));
console.log(`Report: docs/version-reports/typescript-${target}.md`);

if (failed) {
  console.error('Upgrade stopped: a check failed.');
  console.error(`The tree is on TypeScript ${target}: the pins and the manifest agree.`);
  console.error('Fix the failure, then run the checks again. The report marks the failure.');
  process.exit(1);
}

console.log('Mechanical steps passed. Manual review is still required before release.');
