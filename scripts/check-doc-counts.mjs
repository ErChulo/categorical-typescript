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
 * For a non-browser count, the check cannot see a new hand-copied number in a document sentence;
 * when such a count must stay inline, add it here.
 *
 * The check also lists the Playwright tests with `--list` and compares the documented Chromium
 * total and per-spec counts with the real suite. It scans every listed current-state document
 * for Chromium counts, including number words and alternate total wording, so a new or edited
 * sentence with a wrong count fails. A new, removed or renamed test fails until the current-state
 * documents agree with the test list. Dated pass evidence and phrases about an old addition are
 * not checked as current counts.
 *
 * The check also compares the data files with each other, so a lesson file without a curriculum
 * entry, a dangling source reference, an unused record, a missing inventory row or an unpublished
 * publisher fails here too.
 *
 * Pass `--list` to print every remaining claim with the sentence it reads. The script reads local
 * files and runs the Playwright test list; it writes no file.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkDocCountClaims, findCountClaims } from '../packages/course-core/src/docCounts.ts';
import { replaceCountsBlock, renderCountsBlock } from '../packages/course-core/src/countsBlock.ts';
import {
  BROWSER_TEST_DOCS,
  browserTestFacts,
  checkBrowserTestCounts,
} from '../packages/course-core/src/browserTestDocs.ts';
import {
  COUNTS_BLOCK_END,
  COUNTS_BLOCK_START,
  CURRENT_STATE_FILE,
  formatFacts,
  loadCourseCounts,
} from './lib/course-counts.mjs';
import { formatBrowserTestCounts, loadBrowserTestCounts } from './lib/browser-tests.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const { facts, failures } = loadCourseCounts(root);
const browser = loadBrowserTestCounts(root);
failures.push(...browser.failures);
const browserFacts = browser.counts === null ? null : browserTestFacts(browser.counts);

const CONTENT_CLAIMS = [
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
for (const file of BROWSER_TEST_DOCS) {
  try {
    docs.set(file, readFileSync(path.join(root, file), 'utf8'));
  } catch {
    failures.push(`${file}: listed for the check but cannot be read.`);
  }
}

const contentReport = checkDocCountClaims(docs, facts, CONTENT_CLAIMS);
failures.push(...contentReport.failures);
let checked = contentReport.checked;

if (browserFacts !== null) {
  const browserReport = checkBrowserTestCounts(docs, browserFacts);
  failures.push(...browserReport.failures);
  checked += browserReport.checked;
}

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
    failures.push(
      `${CURRENT_STATE_FILE}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

if (process.argv.includes('--list')) {
  for (const claim of CONTENT_CLAIMS) {
    const text = docs.get(claim.file) ?? '';
    for (const match of findCountClaims(text, claim.pattern, claim.group)) {
      console.log(`${claim.file} [${claim.label}] ${match.value} :: ...${match.excerpt}...`);
    }
  }
}

console.log(formatFacts(facts));
if (browserFacts !== null) console.log(formatBrowserTestCounts(browserFacts));
console.log(
  `Generated block: ${CURRENT_STATE_FILE} (${COUNTS_BLOCK_START} to ${COUNTS_BLOCK_END}).`,
);
console.log(
  `Docs checked: ${docs.size}. Inline claims: ${CONTENT_CLAIMS.length}. Values checked: ${checked}.`,
);

if (failures.length > 0) {
  console.error(`Count problems (${failures.length}):`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error(
    'Fix the data, run `npm run report:counts`, or update the claim and documents when a sentence or test count changed.',
  );
  process.exit(1);
}

console.log('The generated block, every inline claim and the Chromium test counts agree with the tree.');
