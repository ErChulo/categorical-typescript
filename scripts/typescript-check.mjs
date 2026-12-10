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
 */

import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const manifestPath = new URL('version.json', root);
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const write = process.argv.includes('--write');

const source = 'https://registry.npmjs.org/typescript/latest';

function parse(version) {
  return version.split('.').map((part) => Number.parseInt(part, 10));
}

function compare(a, b) {
  const left = parse(a);
  const right = parse(b);
  for (let index = 0; index < 3; index += 1) {
    const x = Number.isFinite(left[index]) ? left[index] : 0;
    const y = Number.isFinite(right[index]) ? right[index] : 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

let latest;
try {
  const response = await fetch(source, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const body = await response.json();
  if (typeof body.version !== 'string') throw new Error('No version in the registry response.');
  latest = body.version;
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
