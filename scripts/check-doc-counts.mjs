#!/usr/bin/env node
/**
 * Current-state count check.
 *
 *   npm run check:counts
 *   npm run report:counts   write the block again after a data change
 *
 * The counts live in one generated block in `docs/CURRENT-STATE.md`. The check renders the block
 * from the tree and compares it with the committed text, so a new lesson, source or concept fails
 * here until the block is written again. The block is the only home for those numbers.
 *
 * A few counts stay in a document sentence because the number is the point of the sentence: the
 * size of the curriculum in the product scope, and the modules without content in OI-049. Those
 * stay in a short claim list. A claim names one file, one sentence pattern and one fact. A missing
 * sentence is a failure, so a rewrite must update the claim list instead of dropping the guard.
 * The check cannot see a new hand-copied number in a sentence; when a count must stay inline, add
 * it here.
 *
 * The check also compares the data files with each other, so a lesson file without a curriculum
 * entry, a dangling source reference, an unused record, a missing inventory row or an unpublished
 * publisher fails here too.
 *
 * Pass `--list` to print every remaining claim with the sentence it reads. The script reads local
 * files only and writes no file.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkDocCountClaims, findCountClaims } from '../packages/course-core/src/docCounts.ts';
import { replaceCountsBlock, renderCountsBlock } from '../packages/course-core/src/countsBlock.ts';
import {
  COUNTS_BLOCK_END,
  COUNTS_BLOCK_START,
  CURRENT_STATE_FILE,
  formatFacts,
  loadCourseCounts,
} from './lib/course-counts.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const { facts, failures } = loadCourseCounts(root);

const DOCS = ['PRODUCT.md', 'docs/OPEN-ITEMS.md'];

const CLAIMS = [
  {
    file: 'PRODUCT.md',
    label: 'modules in the curriculum',
    pattern: /(\d+) modules in eight phases/,
    fact: 'modules',
  },
  {
    file: 'PRODUCT.md',
    label: 'authored draft lessons',
    pattern: /(\d+) draft lessons across modules/,
    fact: 'lessons',
  },
  {
    file: 'docs/OPEN-ITEMS.md',
    label: 'modules with no content',
    pattern: /(\d+) of (\d+) modules have no content/, group: 1, fact: 'emptyModules',
  },
  {
    file: 'docs/OPEN-ITEMS.md',
    label: 'modules in the curriculum',
    pattern: /(\d+) of (\d+) modules have no content/, group: 2, fact: 'modules',
  },
];

const docs = new Map();
for (const file of DOCS) {
  try {
    docs.set(file, readFileSync(path.join(root, file), 'utf8'));
  } catch {
    failures.push(`${file}: listed for the check but cannot be read.`);
  }
}

const report = checkDocCountClaims(docs, facts, CLAIMS);
failures.push(...report.failures);

let currentState = '';
try {
  currentState = readFileSync(path.join(root, CURRENT_STATE_FILE), 'utf8');
} catch {
  failures.push(`${CURRENT_STATE_FILE}: cannot be read; run \`npm run report:counts\`.`);
}

if (currentState !== '') {
  try {
    const expected = replaceCountsBlock(currentState, renderCountsBlock(facts));
    if (expected !== currentState) {
      failures.push(
        `${CURRENT_STATE_FILE}: the generated block is stale; run \`npm run report:counts\` and commit the result.`,
      );
    }
  } catch (error) {
    failures.push(`${CURRENT_STATE_FILE}: ${error.message}`);
  }
}

if (process.argv.includes('--list')) {
  for (const claim of CLAIMS) {
    const text = docs.get(claim.file) ?? '';
    for (const match of findCountClaims(text, claim.pattern, claim.group)) {
      console.log(`${claim.file} [${claim.label}] ${match.value} :: ...${match.excerpt}...`);
    }
  }
}

console.log(formatFacts(facts));
console.log(
  `Generated block: ${CURRENT_STATE_FILE} (${COUNTS_BLOCK_START} to ${COUNTS_BLOCK_END}).`,
);
console.log(`Docs checked: ${docs.size}. Inline claims: ${CLAIMS.length}. Values checked: ${report.checked}.`);

if (failures.length > 0) {
  console.error(`Count problems (${failures.length}):`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error('Fix the data, run `npm run report:counts`, or update the claim when a sentence moved.');
  process.exit(1);
}

console.log('The generated block and every inline claim agree with the tree.');
