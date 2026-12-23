#!/usr/bin/env node
/**
 * TypeScript feature inventory check.
 *
 *   npm run check:features
 *
 * Fails when `docs/typescript-features.json` has a missing, unknown or malformed field, so a
 * renamed field fails here even when no script reads it.
 *
 * The script reads local files only and writes no file. Pass `--root=<dir>` to check another
 * tree; the self-test in `scripts/check-features.test.mjs` uses that option.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = 'docs/typescript-features.json';
const rootArg = process.argv.find((arg) => arg.startsWith('--root='));
const root =
  rootArg === undefined
    ? fileURLToPath(new URL('..', import.meta.url))
    : path.resolve(rootArg.slice('--root='.length));
const inventoryPath = path.join(root, FILE);

/** @typedef {typeof import('../docs/typescript-features.json')} FeaturesJson */

/**
 * @typedef {object} FeatureEntry
 * @property {string} id
 * @property {string} feature
 * @property {string} introducedIn
 * @property {string | null} chapter
 * @property {readonly string[]} prerequisites
 * @property {readonly string[]} examples
 * @property {readonly string[]} tests
 * @property {boolean} en
 * @property {boolean} es
 * @property {'planned' | 'used' | 'excluded'} status
 * @property {string} [note]
 * @property {string} [exclusion]
 */

/**
 * @typedef {object} FeatureInventory
 * @property {number} schemaVersion
 * @property {string} typescript
 * @property {string} verifiedWith
 * @property {string} updatedAt
 * @property {string} releaseNotesUrl
 * @property {string} notes
 * @property {readonly FeatureEntry[]} features
 */

/** @typedef {Exclude<keyof FeatureEntry, 'note' | 'exclusion'>} RequiredFeatureKey */
/** @typedef {FeaturesJson['features'][number] extends infer Entry ? (Entry extends unknown ? keyof Entry : never) : never} FeatureJsonKeys */

// Compile-time guards: a renamed or missing feature inventory key fails the typecheck.
/** @type {Exclude<keyof FeaturesJson, keyof FeatureInventory> extends never ? true : never} */
const inventoryExtraKeysMatch = true;
/** @type {Exclude<keyof FeatureInventory, keyof FeaturesJson> extends never ? true : never} */
const inventoryRequiredKeysMatch = true;
/** @type {Exclude<FeatureJsonKeys, keyof FeatureEntry> extends never ? true : never} */
const featureExtraKeysMatch = true;
/** @type {Exclude<RequiredFeatureKey, FeatureJsonKeys> extends never ? true : never} */
const featureRequiredKeysMatch = true;
// The current inventory uses both optional fields, so renaming either one fails here.
/** @type {'note' extends FeatureJsonKeys ? true : never} */
const noteKeyPresent = true;
/** @type {'exclusion' extends FeatureJsonKeys ? true : never} */
const exclusionKeyPresent = true;

/** @type {readonly (keyof FeatureInventory)[]} */
const INVENTORY_KEYS = [
  'schemaVersion',
  'typescript',
  'verifiedWith',
  'updatedAt',
  'releaseNotesUrl',
  'notes',
  'features',
];
/** @type {readonly (keyof FeatureEntry)[]} */
const FEATURE_KEYS = [
  'id',
  'feature',
  'introducedIn',
  'chapter',
  'prerequisites',
  'examples',
  'tests',
  'en',
  'es',
  'status',
  'note',
  'exclusion',
];
/** @type {readonly Exclude<keyof FeatureEntry, 'note' | 'exclusion'>[]} */
const REQUIRED_FEATURE_KEYS = [
  'id',
  'feature',
  'introducedIn',
  'chapter',
  'prerequisites',
  'examples',
  'tests',
  'en',
  'es',
  'status',
];

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * @param {unknown} value
 * @returns {value is string}
 */
const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

/**
 * @param {unknown} value
 * @returns {value is string[]}
 */
const isStringArray = (value) =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

/** @type {string[]} */
const problems = [];
let featureCount = 0;
/**
 * @param {string} where
 * @param {string} message
 */
const fail = (where, message) => problems.push(`${FILE}: ${where}: ${message}`);

/** @type {unknown} */
let raw;
try {
  raw = JSON.parse(readFileSync(inventoryPath, 'utf8'));
} catch (error) {
  console.error(`${FILE}: cannot be read (${error instanceof Error ? error.message : String(error)}).`);
  process.exit(1);
}

if (!isRecord(raw)) {
  fail('root', 'must be an object.');
} else {
  for (const key of Object.keys(raw)) {
    if (!INVENTORY_KEYS.includes(/** @type {keyof FeatureInventory} */ (key))) {
      fail('root', `unknown field "${key}".`);
    }
  }
  for (const key of INVENTORY_KEYS) {
    if (!Object.hasOwn(raw, key)) fail('root', `missing field "${key}".`);
  }

  if (raw.schemaVersion !== 1) fail('root', 'schemaVersion must be 1.');
  for (const key of ['typescript', 'verifiedWith', 'updatedAt', 'notes']) {
    if (!isNonEmptyString(raw[key])) fail('root', `${key} must be a non-empty string.`);
  }
  const releaseNotesUrl = raw.releaseNotesUrl;
  if (!isNonEmptyString(releaseNotesUrl) || !/^https:\/\//.test(releaseNotesUrl)) {
    fail('root', 'releaseNotesUrl must be an https URL.');
  }

  const rawFeatures = raw.features;
  if (!Array.isArray(rawFeatures) || rawFeatures.length === 0) {
    fail('root', 'features must be a non-empty array.');
  } else {
    featureCount = rawFeatures.length;
    /** @type {Set<string>} */
    const seenIds = new Set();
    for (const [index, rawFeature] of rawFeatures.entries()) {
      const where = `features[${index}]`;
      if (!isRecord(rawFeature)) {
        fail(where, 'must be an object.');
        continue;
      }
      const label =
        isNonEmptyString(rawFeature.id) && /^[a-z0-9-]+$/.test(rawFeature.id)
          ? `${where} (${rawFeature.id})`
          : where;

      for (const key of Object.keys(rawFeature)) {
        if (!FEATURE_KEYS.includes(/** @type {keyof FeatureEntry} */ (key))) {
          fail(label, `unknown field "${key}".`);
        }
      }
      for (const key of REQUIRED_FEATURE_KEYS) {
        if (!Object.hasOwn(rawFeature, key)) fail(label, `missing field "${key}".`);
      }

      if (!isNonEmptyString(rawFeature.id) || !/^[a-z0-9-]+$/.test(rawFeature.id)) {
        fail(label, 'id must use lower case, digits and hyphens.');
      } else if (seenIds.has(rawFeature.id)) {
        fail(label, `id "${rawFeature.id}" is used twice.`);
      } else {
        seenIds.add(rawFeature.id);
      }
      if (!isNonEmptyString(rawFeature.feature)) {
        fail(label, 'feature must be a non-empty string.');
      }
      if (
        !isNonEmptyString(rawFeature.introducedIn) ||
        !/^\d+\.\d+(?:\.\d+)?$/.test(rawFeature.introducedIn)
      ) {
        fail(label, 'introducedIn must be a version like 1.0 or 7.0.2.');
      }
      const chapter = rawFeature.chapter;
      if (!(chapter === null || (typeof chapter === 'string' && /^M\d{2}$/.test(chapter)))) {
        fail(label, 'chapter must be null or a module id like M06.');
      }
      for (const key of ['prerequisites', 'examples', 'tests']) {
        if (!isStringArray(rawFeature[key])) fail(label, `${key} must be an array of strings.`);
      }
      if (typeof rawFeature.en !== 'boolean' || typeof rawFeature.es !== 'boolean') {
        fail(label, 'en and es must be booleans.');
      }
      const status = rawFeature.status;
      if (typeof status !== 'string' || !['planned', 'used', 'excluded'].includes(status)) {
        fail(label, 'status must be planned, used or excluded.');
      }
      for (const key of ['note', 'exclusion']) {
        if (Object.hasOwn(rawFeature, key) && !isNonEmptyString(rawFeature[key])) {
          fail(label, `${key} must be a non-empty string.`);
        }
      }
      if (status === 'excluded' && !isNonEmptyString(rawFeature.exclusion)) {
        fail(label, 'an excluded feature needs an exclusion reason.');
      }
      if (status !== 'excluded' && Object.hasOwn(rawFeature, 'exclusion')) {
        fail(label, 'only an excluded feature may have an exclusion reason.');
      }
    }
  }
}

if (problems.length > 0) {
  console.error(`Feature inventory problems (${problems.length}):`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

console.log(`${FILE}: ${featureCount} features match the inventory schema.`);
console.log('Every feature field has its documented name and type.');
