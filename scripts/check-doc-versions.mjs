#!/usr/bin/env node
/**
 * Maintainer and CI command: fail when a current-state document states a TypeScript version or a
 * lesson schema version that disagrees with the tree.
 *
 *   npm run check:docs
 *
 * Expected values come from two files that already govern them: `version.json` (`targetVersion`)
 * and `packages/course-core/src/content.ts` (`LESSON_SCHEMA_VERSION`). The check reads no network
 * and writes no file.
 *
 * Only current-state documents are scanned. History stays out: the changelog, the ADRs, the
 * amendments, the upgrade reports and the closed section of the open items name old versions on
 * purpose. A new current-state document joins CURRENT_STATE_DOCS, so its claims are covered.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  describeVersionMismatches,
  findVersionClaims,
  findVersionMismatches,
} from '../packages/course-core/src/docVersions.js';

const root = fileURLToPath(new URL('..', import.meta.url));

/**
 * Documents that describe the tree as it is today. History files are left out on purpose. The gap
 * notes and the test plan hold history sentences too, but those name no version we check, so no
 * line needs an exclusion.
 */
const CURRENT_STATE_DOCS = [
  'README.md',
  'docs/ACCEPTANCE-GATES.md',
  'docs/AMD-004-GAP.md',
  'docs/AMD-005-GAP.md',
  'docs/AMD-006-GAP.md',
  'docs/AMD-007-GAP.md',
  'docs/AMD-008-GAP.md',
  'docs/AMD-009-GAP.md',
  'docs/AMD-010-GAP.md',
  'docs/ARCHITECTURE.md',
  'docs/CONTENT-SCHEMA.md',
  'docs/ENVIRONMENT-MATRIX.md',
  'docs/GRADING.md',
  'docs/OI-049-PLAN.md',
  'docs/PROVENANCE.md',
  'docs/REQUIREMENTS.md',
  'docs/TEST-PLAN.md',
  'docs/TYPESCRIPT-VERSIONS.md',
];

const HISTORY_NOT_SCANNED = [
  'CHANGELOG.md',
  'docs/ADR/',
  'docs/amendments/',
  'docs/OPEN-ITEMS.md',
  'docs/version-reports/',
];

/** @type {typeof import('../version.json')} */
const manifest = JSON.parse(readFileSync(`${root}version.json`, 'utf8'));
const targetVersion = manifest.targetVersion;
if (typeof targetVersion !== 'string') {
  console.error('version.json has no targetVersion. The check cannot run.');
  process.exit(1);
}

const contentSource = readFileSync(`${root}packages/course-core/src/content.ts`, 'utf8');
const schemaMatch = /export const LESSON_SCHEMA_VERSION = (\d+);/.exec(contentSource);
if (!schemaMatch?.[1]) {
  console.error('content.ts has no LESSON_SCHEMA_VERSION. The check cannot run.');
  process.exit(1);
}

const expected = { typescript: targetVersion, lessonSchema: schemaMatch[1] };
const failures = [];
let claims = 0;

for (const file of CURRENT_STATE_DOCS) {
  let text;
  try {
    text = readFileSync(`${root}${file}`, 'utf8');
  } catch {
    failures.push(`${file}: the file is listed for the check but cannot be read`);
    continue;
  }
  const found = findVersionClaims(text);
  claims += found.length;
  failures.push(...describeVersionMismatches(file, findVersionMismatches(found, expected)));
}

console.log(`TypeScript ${expected.typescript}, lesson schema ${expected.lessonSchema}.`);
console.log(`Docs checked: ${CURRENT_STATE_DOCS.length}. Claims found: ${claims}.`);

if (failures.length > 0) {
  console.error(`Version claims that disagree (${failures.length}):`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error('Update the document, or the pin if the pin is what moved.');
  process.exit(1);
}

console.log('Every current-state version claim agrees with version.json and content.ts.');
console.log(`History is not scanned: ${HISTORY_NOT_SCANNED.join(', ')}.`);
