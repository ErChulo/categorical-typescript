#!/usr/bin/env node
/**
 * Write the generated counts block.
 *
 *   npm run report:counts
 *
 * The block in `docs/CURRENT-STATE.md` is the only home for the source, lesson, inventory and
 * concept counts. The script refuses to write when the tree disagrees with itself: a dangling
 * reference, an unused source record, a lesson file without a curriculum entry, a missing
 * inventory row or a publisher outside the known list must be fixed first, so the block never
 * records a broken tree.
 *
 * The script reads local files and rewrites one file. It writes nothing when a check fails.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { replaceCountsBlock, renderCountsBlock } from '../packages/course-core/src/countsBlock.ts';
import {
  CURRENT_STATE_FILE,
  formatFacts,
  loadCourseCounts,
} from './lib/course-counts.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const { facts, failures } = loadCourseCounts(root);

if (failures.length > 0) {
  console.error(`The tree is not consistent (${failures.length} problems):`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error('No file was written.');
  process.exit(1);
}

const file = path.join(root, CURRENT_STATE_FILE);
const document = readFileSync(file, 'utf8');
const next = replaceCountsBlock(document, renderCountsBlock(facts));

writeFileSync(file, next);

console.log(`Wrote the counts block in ${CURRENT_STATE_FILE}.`);
console.log(formatFacts(facts));
