#!/usr/bin/env node
/**
 * Editorial inventory check (AMD-014 G34.02).
 *
 *   npm run check:editorial
 *
 * Proves three things and nothing more: the inventory has the documented shape, every lesson
 * file has an entry, and every evidence path exists. It does not judge prose, mathematics or a
 * translation. A green run is not an editorial review.
 *
 * The script reads local files only and writes no file.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  inventoryCounts,
  inventoryProblems,
  parseEditorialInventory,
} from '../packages/course-core/src/editorial.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
/** @typedef {typeof import('../docs/editorial-inventory.json')} InventoryJson */
/** @typedef {import('../packages/course-core/src/editorial.ts').EditorialInventory} EditorialInventory */
/** @typedef {import('../packages/course-core/src/editorial.ts').EditorialEntry} EditorialEntry */
/** @typedef {InventoryJson['entries'][number]} InventoryEntryJson */
/** @typedef {InventoryEntryJson['checks'][number]} InventoryCheckJson */

// Compile-time guards: a renamed JSON key fails the typecheck.
/** @type {Exclude<keyof InventoryJson, keyof EditorialInventory> extends never ? true : never} */
const inventoryKeysMatch = true;
/** @type {Exclude<keyof InventoryEntryJson, keyof EditorialEntry> extends never ? true : never} */
const inventoryEntryKeysMatch = true;
/**
 * @type {Exclude<keyof InventoryCheckJson, keyof EditorialEntry['checks'][number]> extends never
 *   ? true
 *   : never}
 */
const inventoryCheckKeysMatch = true;

function lessonIds() {
  const folder = path.join(root, 'apps', 'web', 'src', 'content', 'lessons');
  return readdirSync(folder)
    .map((file) => /^m(\d{2})\.l(\d+)\.json$/i.exec(file))
    .filter((match) => match !== null)
    .map((match) => `M${match[1]}.L${Number(match[2])}`)
    .sort();
}

/**
 * @returns {{ raw: InventoryJson, error: null } | { raw: null, error: string }}
 */
function readInventory() {
  const file = path.join(root, 'docs', 'editorial-inventory.json');
  try {
    return {
      raw: /** @type {InventoryJson} */ (JSON.parse(readFileSync(file, 'utf8'))),
      error: null,
    };
  } catch (error) {
    return { raw: null, error: `${file}: ${error instanceof Error ? error.message : String(error)}` };
  }
}

const ids = lessonIds();
const loaded = readInventory();
if (loaded.error !== null) {
  console.error(loaded.error);
  process.exit(1);
}

const parsed = parseEditorialInventory(loaded.raw);
if (!parsed.ok) {
  console.error(parsed.error);
  process.exit(1);
}

const problems = [...inventoryProblems(parsed.inventory, ids)];

for (const entry of parsed.inventory.entries) {
  for (const evidence of entry.evidencePaths) {
    if (!existsSync(path.join(root, evidence))) {
      problems.push(`${entry.contentId}: evidence path ${evidence} does not exist.`);
    }
  }
}

const counts = inventoryCounts(parsed.inventory);
console.log(`Lessons found: ${ids.length}. Inventory entries: ${parsed.inventory.entries.length}.`);
console.log(
  `Kinds: lesson ${counts.lesson}, glossary ${counts.glossary}, ui ${counts.ui}, excel ${counts.excel}, caption ${counts.caption}.`,
);
console.log(
  `Reviewed: ${parsed.inventory.entries.filter((entry) => entry.reviewState === 'reviewed').length}. Blocked: ${parsed.inventory.entries.filter((entry) => entry.reviewState === 'blocked').length}. Not reviewed: ${parsed.inventory.entries.filter((entry) => entry.reviewState === 'not-reviewed').length}.`,
);
console.log('This check proves coverage and shape only. It is not a pedagogical review.');

if (problems.length > 0) {
  console.error(`Editorial inventory problems (${problems.length}):`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

console.log('Every lesson has an entry, and every evidence path exists.');
