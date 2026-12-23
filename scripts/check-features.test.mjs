#!/usr/bin/env node
/**
 * Self-test for `scripts/check-features.mjs`.
 *
 *   node --test scripts/check-features.test.mjs
 *
 * Each case writes a small feature inventory in a temporary folder and runs the real check
 * script against it with `--root=`. This proves the check fails when a top-level or feature
 * field is renamed, missing or invalid, and still passes on a valid inventory.
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const script = path.join(root, 'scripts', 'check-features.mjs');
/** @type {string[]} */
const tempDirs = [];

after(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

/**
 * @typedef {{
 *   id: string,
 *   feature: string,
 *   introducedIn: string,
 *   chapter: string | null,
 *   prerequisites: string[],
 *   examples: string[],
 *   tests: string[],
 *   en: boolean,
 *   es: boolean,
 *   status: string,
 *   note?: string,
 *   exclusion?: string,
 * }} FeatureFixture
 */

/** @returns {FeatureFixture} */
function plannedFeature() {
  return {
    id: 'alpha',
    feature: 'Alpha feature',
    introducedIn: '1.0',
    chapter: 'M01',
    prerequisites: [],
    examples: ['examples/alpha.ts'],
    tests: ['tests/alpha.test.ts'],
    en: true,
    es: false,
    status: 'planned',
    note: 'Synthetic fixture feature.',
  };
}

/** @returns {FeatureFixture} */
function excludedFeature() {
  return {
    id: 'beta',
    feature: 'Beta feature',
    introducedIn: '7.0.2',
    chapter: null,
    prerequisites: ['alpha'],
    examples: [],
    tests: [],
    en: true,
    es: true,
    status: 'excluded',
    exclusion: 'Replaced by alpha.',
  };
}

/** @returns {Record<string, unknown>} */
function validInventory() {
  return {
    schemaVersion: 1,
    typescript: '7.0.2',
    verifiedWith: '7.0.2',
    updatedAt: '2026-12-22',
    releaseNotesUrl: 'https://example.com/release-notes',
    notes: 'Synthetic fixture inventory.',
    features: [plannedFeature(), excludedFeature()],
  };
}

/**
 * @param {unknown} inventory
 * @returns {string}
 */
function writeFixture(inventory) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ct-check-features-'));
  tempDirs.push(dir);
  const docs = path.join(dir, 'docs');
  mkdirSync(docs, { recursive: true });
  writeFileSync(
    path.join(docs, 'typescript-features.json'),
    `${JSON.stringify(inventory, null, 2)}\n`,
  );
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
 * @param {Record<string, unknown>} inventory
 * @returns {Record<string, unknown>[]}
 */
function featureList(inventory) {
  const features = /** @type {Record<string, unknown>[]} */ (inventory.features);
  assert.equal(features.length, 2, 'fixture must hold two features');
  return features;
}

/**
 * @param {Record<string, unknown>[]} features
 * @param {number} index
 * @returns {Record<string, unknown>}
 */
function featureAt(features, index) {
  const feature = features[index];
  assert.ok(feature, `fixture feature ${index} must exist`);
  return feature;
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

test('passes on an inventory that matches the schema', () => {
  const result = runCheck(writeFixture(validInventory()));

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  assert.match(
    result.stdout,
    /docs\/typescript-features\.json: 2 features match the inventory schema\./,
  );
  assert.match(result.stdout, /Every feature field has its documented name and type\./);
});

test('fails when a top-level field is renamed', () => {
  const inventory = validInventory();
  inventory.verifiedWithVersion = inventory.verifiedWith;
  delete inventory.verifiedWith;
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(3\):/);
  expectLine(result, 'docs/typescript-features.json: root: unknown field "verifiedWithVersion".');
  expectLine(result, 'docs/typescript-features.json: root: missing field "verifiedWith".');
  expectLine(result, 'docs/typescript-features.json: root: verifiedWith must be a non-empty string.');
});

test('fails when a feature field is renamed', () => {
  const inventory = validInventory();
  const first = featureAt(featureList(inventory), 0);
  first.introducedSince = first.introducedIn;
  delete first.introducedIn;
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(3\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): unknown field "introducedSince".',
  );
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): missing field "introducedIn".',
  );
});

test('fails when an optional feature field is renamed', () => {
  const inventory = validInventory();
  const features = featureList(inventory);
  const first = featureAt(features, 0);
  const second = featureAt(features, 1);
  first.comment = first.note;
  delete first.note;
  second.reason = second.exclusion;
  delete second.exclusion;
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(3\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): unknown field "comment".',
  );
  expectLine(result, 'docs/typescript-features.json: features[1] (beta): unknown field "reason".');
  expectLine(
    result,
    'docs/typescript-features.json: features[1] (beta): an excluded feature needs an exclusion reason.',
  );
});

test('fails when note is renamed to exclusion on a planned feature', () => {
  const inventory = validInventory();
  const first = featureAt(featureList(inventory), 0);
  first.exclusion = first.note;
  delete first.note;
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): only an excluded feature may have an exclusion reason.',
  );
});

test('fails when a required feature field is missing', () => {
  const inventory = validInventory();
  const first = featureAt(featureList(inventory), 0);
  delete first.en;
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(2\):/);
  expectLine(result, 'docs/typescript-features.json: features[0] (alpha): missing field "en".');
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): en and es must be booleans.',
  );
});

test('fails when schemaVersion is not 1', () => {
  const inventory = validInventory();
  inventory.schemaVersion = 2;
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(result, 'docs/typescript-features.json: root: schemaVersion must be 1.');
});

test('fails when a text field is empty', () => {
  const inventory = validInventory();
  inventory.notes = '   ';
  const first = featureAt(featureList(inventory), 0);
  first.feature = '';
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(2\):/);
  expectLine(result, 'docs/typescript-features.json: root: notes must be a non-empty string.');
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): feature must be a non-empty string.',
  );
});

test('fails when releaseNotesUrl is not an https URL', () => {
  const inventory = validInventory();
  inventory.releaseNotesUrl = 'http://example.com/release-notes';
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(result, 'docs/typescript-features.json: root: releaseNotesUrl must be an https URL.');
});

test('fails when features is empty', () => {
  const inventory = validInventory();
  inventory.features = [];
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(result, 'docs/typescript-features.json: root: features must be a non-empty array.');
});

test('fails when features is not an array', () => {
  const inventory = validInventory();
  inventory.features = 'alpha';
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(result, 'docs/typescript-features.json: root: features must be a non-empty array.');
});

test('fails when a feature id has invalid characters', () => {
  const inventory = validInventory();
  const first = featureAt(featureList(inventory), 0);
  first.id = 'Alpha 1';
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[0]: id must use lower case, digits and hyphens.',
  );
});

test('fails when a feature id is used twice', () => {
  const inventory = validInventory();
  const second = featureAt(featureList(inventory), 1);
  second.id = 'alpha';
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[1] (alpha): id "alpha" is used twice.',
  );
});

test('fails when introducedIn is not a version', () => {
  const inventory = validInventory();
  const first = featureAt(featureList(inventory), 0);
  first.introducedIn = 'soon';
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): introducedIn must be a version like 1.0 or 7.0.2.',
  );
});

test('fails when chapter is not null or a module id', () => {
  const inventory = validInventory();
  const first = featureAt(featureList(inventory), 0);
  first.chapter = 'Module 1';
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): chapter must be null or a module id like M06.',
  );
});

test('fails when a list field is not an array of strings', () => {
  const inventory = validInventory();
  const first = featureAt(featureList(inventory), 0);
  first.prerequisites = 'alpha';
  first.examples = ['examples/alpha.ts', 1];
  first.tests = [null];
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(3\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): prerequisites must be an array of strings.',
  );
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): examples must be an array of strings.',
  );
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): tests must be an array of strings.',
  );
});

test('fails when en is not a boolean', () => {
  const inventory = validInventory();
  const first = featureAt(featureList(inventory), 0);
  first.en = 'yes';
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): en and es must be booleans.',
  );
});

test('fails when es is not a boolean', () => {
  const inventory = validInventory();
  const first = featureAt(featureList(inventory), 0);
  first.es = 'no';
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): en and es must be booleans.',
  );
});

test('fails when status is not planned, used or excluded', () => {
  const inventory = validInventory();
  const first = featureAt(featureList(inventory), 0);
  first.status = 'maybe';
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): status must be planned, used or excluded.',
  );
});

test('fails when status is not text', () => {
  const inventory = validInventory();
  const first = featureAt(featureList(inventory), 0);
  first.status = 3;
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(1\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): status must be planned, used or excluded.',
  );
});

test('fails when an optional note or exclusion is not non-empty text', () => {
  const inventory = validInventory();
  const features = featureList(inventory);
  const first = featureAt(features, 0);
  const second = featureAt(features, 1);
  first.note = '';
  second.exclusion = 42;
  const result = runCheck(writeFixture(inventory));

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /Feature inventory problems \(3\):/);
  expectLine(
    result,
    'docs/typescript-features.json: features[0] (alpha): note must be a non-empty string.',
  );
  expectLine(
    result,
    'docs/typescript-features.json: features[1] (beta): exclusion must be a non-empty string.',
  );
  expectLine(
    result,
    'docs/typescript-features.json: features[1] (beta): an excluded feature needs an exclusion reason.',
  );
});

test('checks the repository inventory when no --root option is given', () => {
  const result = spawnSync(process.execPath, [script], { cwd: os.tmpdir(), encoding: 'utf8' });

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  assert.match(
    result.stdout,
    /docs\/typescript-features\.json: [1-9]\d* features match the inventory schema\./,
  );
  assert.match(result.stdout, /Every feature field has its documented name and type\./);
});
