#!/usr/bin/env node
/**
 * Maintainer command: compare the pinned TypeScript version with the latest
 * stable release on the official npm registry.
 *
 *   npm run typescript:check            report only
 *   npm run typescript:check -- --write record the result in version.json
 *
 * A lookup error is reported and exits non-zero. It is never reported as
 * currency. The release notes are not machine-checked: a maintainer must read
 * them before an upgrade.
 *
 * The command also reports whether the installed package ships a browser
 * compiler entry or a WebAssembly build. That is the evidence OI-035 needs: with
 * neither, no TypeScript compiler can run in the page, whatever the bundle size.
 * The probe reads local files only and exits 0, because its absence is a known
 * limit, not a broken check.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { probeCompilerPackage } from '../packages/course-core/src/compilerProbe.js';
import { listPackageFiles } from './package-files.mjs';

const root = new URL('..', import.meta.url);
const manifestPath = new URL('version.json', root);
/** @typedef {typeof import('../version.json')} VersionJson */
/** @typedef {typeof import('../node_modules/typescript/package.json') & { browser?: unknown, exports?: unknown }} InstalledPackageJson */
/** @type {VersionJson} */
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const write = process.argv.includes('--write');

const source = 'https://registry.npmjs.org/typescript/latest';
const installedRoot = fileURLToPath(new URL('../node_modules/typescript', import.meta.url));

/**
 * @param {string} version
 * @returns {number[]}
 */
function parse(version) {
  return version.split('.').map((part) => Number.parseInt(part, 10));
}

/**
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
function compare(a, b) {
  const left = parse(a);
  const right = parse(b);
  for (let index = 0; index < 3; index += 1) {
    const x = Number.isFinite(left[index]) ? (left[index] ?? 0) : 0;
    const y = Number.isFinite(right[index]) ? (right[index] ?? 0) : 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

/** @type {string} */
let latest;
try {
  const response = await fetch(source, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  /** @type {unknown} */
  const body = await response.json();
  const version =
    typeof body === 'object' && body !== null && 'version' in body ? body.version : undefined;
  if (typeof version !== 'string') throw new Error('No version in the registry response.');
  latest = version;
} catch (error) {
  console.error(`Lookup failed: ${error instanceof Error ? error.message : String(error)}`);
  console.error(`Source: ${source}`);
  console.error('Currency is not verified. version.json is unchanged.');
  process.exit(1);
}

if (!/^\d+\.\d+\.\d+$/.test(latest)) {
  console.error(`Latest release ${latest} is not a stable semantic version. Currency is not verified.`);
  process.exit(1);
}

const pinned = manifest.targetVersion;
const verifiedAt = new Date().toISOString();
const difference = compare(latest, pinned);
const state =
  difference === 0 ? 'up to date' : difference > 0 ? 'update available' : 'pinned ahead of registry';

console.log(`Pinned:        ${pinned}`);
console.log(`Latest stable: ${latest}`);
console.log(`State:         ${state}`);
console.log(`Source:        ${source}`);
console.log(`Checked at:    ${verifiedAt}`);
probeInstalledCompiler();

if (write) {
  const next = {
    ...manifest,
    latestKnownVersion: latest,
    verifiedAt,
    verifiedAgainst: 'https://registry.npmjs.org/typescript',
  };
  writeFileSync(manifestPath, `${JSON.stringify(next, null, 2)}\n`);
  console.log('version.json updated: latestKnownVersion and verifiedAt.');
} else {
  console.log('Report only. Add --write to record the result in version.json.');
}

console.log(`Release notes are not machine-checked. Read ${manifest.releaseNotesUrl} before an upgrade.`);

/** Read the installed package and say what a browser could load from it. */
function probeInstalledCompiler() {
  /** @type {InstalledPackageJson} */
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(join(installedRoot, 'package.json'), 'utf8'));
  } catch {
    console.log(
      'Browser:       the installed package is missing at node_modules/typescript, so it cannot be probed.',
    );
    return;
  }

  const { files, truncated } = listPackageFiles(installedRoot);
  const probe = probeCompilerPackage({
    version: typeof pkg.version === 'string' ? pkg.version : null,
    browser: pkg.browser,
    exports: pkg.exports,
    files,
  });

  console.log(
    `Installed:     ${probe.version ?? 'unknown'} at node_modules/typescript (pinned ${manifest.targetVersion})`,
  );
  console.log(`Browser entry: ${probe.browserEntry ?? 'none'}`);

  if (truncated) {
    console.log('WebAssembly:   unknown, the file walk stopped at its limit');
    console.log(
      'Warning:       the walk stopped after four levels or 2000 entries, so this probe is incomplete. Raise the limit in scripts/package-files.mjs and run again.',
    );
    console.log(
      probe.canRunInBrowser
        ? 'OI-035:        this package can load code for a browser compiler. Reopen the item with this output.'
        : 'OI-035:        nothing found, but the probe is incomplete. Do not read this as "no browser compiler".',
    );
    return;
  }

  console.log(`WebAssembly:   ${probe.wasm.length === 0 ? 'none' : probe.wasm.join(', ')}`);
  console.log(
    probe.canRunInBrowser
      ? 'OI-035:        this package can load code for a browser compiler. Reopen the item with this output.'
      : 'OI-035:        no browser compiler entry and no WebAssembly build. The TypeScript compiler cannot run in the page.',
  );
}
