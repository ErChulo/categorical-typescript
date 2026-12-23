#!/usr/bin/env node
/**
 * TypeScript feature inventory check.
 *
 *   npm run check:features
 *
 * Fails when `docs/typescript-features.json` has a missing, unknown or malformed field, so a
 * renamed field fails here even when no script reads it.
 *
 * The field definitions live in `scripts/lib/feature-inventory.mjs`, which derives both the
 * compile-time types and the runtime key lists from one table per object.
 *
 * The script reads local files only and writes no file. Pass `--root=<dir>` to check another
 * tree; the self-test in `scripts/check-features.test.mjs` uses that option.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FEATURE_FIELDS,
  FEATURE_KEYS,
  FEATURE_STATUSES,
  INVENTORY_FIELDS,
  INVENTORY_KEYS,
  REQUIRED_FEATURE_KEYS,
} from './lib/feature-inventory.mjs';

const FILE = 'docs/typescript-features.json';
const rootArg = process.argv.find((arg) => arg.startsWith('--root='));
const root =
  rootArg === undefined
    ? fileURLToPath(new URL('..', import.meta.url))
    : path.resolve(rootArg.slice('--root='.length));
const inventoryPath = path.join(root, FILE);

/** @typedef {typeof import('../docs/typescript-features.json')} FeaturesJson */
/** @typedef {import('./lib/feature-inventory.mjs').FeatureEntry} FeatureEntry */
/** @typedef {import('./lib/feature-inventory.mjs').FeatureInventory} FeatureInventory */
/** @typedef {import('./lib/feature-inventory.mjs').OptionalFeatureFieldName} OptionalFeatureFieldName */
/** @typedef {import('./lib/feature-inventory.mjs').RequiredFeatureFieldName} RequiredFeatureFieldName */
/** @typedef {import('./lib/feature-inventory.mjs').StatusFieldName} StatusFieldName */
/** @typedef {FeaturesJson['features'][number] extends infer Entry ? (Entry extends unknown ? keyof Entry : never) : never} FeatureJsonKeys */

// JSON imports widen the closed status values to strings.
/** @typedef {Omit<FeatureEntry, StatusFieldName> & { readonly [K in StatusFieldName]: string }} FeatureJsonEntry */
/** @typedef {Omit<FeatureInventory, 'features'> & { readonly features: readonly FeatureJsonEntry[] }} FeatureJsonInventory */

// Compile-time guards: a renamed or missing feature inventory key fails the typecheck.
/** @type {Exclude<keyof FeaturesJson, keyof FeatureInventory> extends never ? true : never} */
const inventoryExtraKeysMatch = true;
/** @type {Exclude<keyof FeatureInventory, keyof FeaturesJson> extends never ? true : never} */
const inventoryRequiredKeysMatch = true;
/** @type {Exclude<FeatureJsonKeys, keyof FeatureEntry> extends never ? true : never} */
const featureExtraKeysMatch = true;
/** @type {Exclude<RequiredFeatureFieldName, FeatureJsonKeys> extends never ? true : never} */
const featureRequiredKeysMatch = true;
// The current inventory uses every optional field, so renaming one of them fails here.
/** @type {Exclude<OptionalFeatureFieldName, FeatureJsonKeys> extends never ? true : never} */
const featureOptionalKeysPresent = true;
// The JSON value types must match the field kinds in the shared table.
/** @type {FeaturesJson extends FeatureJsonInventory ? true : never} */
const inventoryValuesMatch = true;

const BOOLEAN_FEATURE_KEYS = FEATURE_FIELDS.filter((field) => field.kind === 'boolean').map(
  (field) => field.name,
);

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

  for (const field of INVENTORY_FIELDS) {
    const value = raw[field.name];
    switch (field.kind) {
      case 'schema-version':
        if (value !== 1) fail('root', `${field.name} must be 1.`);
        break;
      case 'string':
        if (!isNonEmptyString(value)) fail('root', `${field.name} must be a non-empty string.`);
        break;
      case 'https-url':
        if (!isNonEmptyString(value) || !/^https:\/\//.test(value)) {
          fail('root', `${field.name} must be an https URL.`);
        }
        break;
      default:
        break;
    }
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

      const status = rawFeature.status;
      for (const field of FEATURE_FIELDS) {
        const value = rawFeature[field.name];
        switch (field.kind) {
          case 'id':
            if (!isNonEmptyString(value) || !/^[a-z0-9-]+$/.test(value)) {
              fail(label, `${field.name} must use lower case, digits and hyphens.`);
            } else if (seenIds.has(value)) {
              fail(label, `${field.name} "${value}" is used twice.`);
            } else {
              seenIds.add(value);
            }
            break;
          case 'string':
            if (
              (field.required || Object.hasOwn(rawFeature, field.name)) &&
              !isNonEmptyString(value)
            ) {
              fail(label, `${field.name} must be a non-empty string.`);
            }
            break;
          case 'version':
            if (!isNonEmptyString(value) || !/^\d+\.\d+(?:\.\d+)?$/.test(value)) {
              fail(label, `${field.name} must be a version like 1.0 or 7.0.2.`);
            }
            break;
          case 'chapter':
            if (!(value === null || (typeof value === 'string' && /^M\d{2}$/.test(value)))) {
              fail(label, `${field.name} must be null or a module id like M06.`);
            }
            break;
          case 'string-list':
            if (!isStringArray(value)) {
              fail(label, `${field.name} must be an array of strings.`);
            }
            break;
          case 'status':
            if (
              typeof value !== 'string' ||
              !FEATURE_STATUSES.some((allowed) => allowed === value)
            ) {
              fail(label, `${field.name} must be planned, used or excluded.`);
            }
            break;
          default:
            break;
        }
      }
      if (BOOLEAN_FEATURE_KEYS.some((key) => typeof rawFeature[key] !== 'boolean')) {
        fail(label, `${BOOLEAN_FEATURE_KEYS.join(' and ')} must be booleans.`);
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
