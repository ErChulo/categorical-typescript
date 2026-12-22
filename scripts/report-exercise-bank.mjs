#!/usr/bin/env node
/**
 * Write the actual exercise-bank counts and their gaps.
 *
 *   npm run report:bank          write docs/EXERCISE-BANK-REPORT.md
 *   npm run check:bank           fail when the committed report is stale
 *
 * The bank is authored data. An empty bank writes a report of zeros, not an error,
 * so the gap is visible without pretending coverage exists. The check ignores the
 * generated date, so a current report does not go stale at midnight.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  BANK_TARGETS,
  evaluateExerciseBank,
  parseExerciseBank,
  renderExerciseBankReport,
} from '../packages/course-core/src/exerciseBank.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const bankPath = `${root}apps/web/src/content/exercise-bank.json`;
const reportPath = `${root}docs/EXERCISE-BANK-REPORT.md`;
const checkOnly = process.argv.includes('--check');

/** @typedef {typeof import('../apps/web/src/content/exercise-bank.json')} ExerciseBankJson */
/** @typedef {import('../packages/course-core/src/exerciseBank.ts').BankDocument} BankDocument */
/** @typedef {import('../packages/course-core/src/exerciseBank.ts').BankItem} BankItem */
/** @typedef {ExerciseBankJson['items'][number]} ExerciseBankItemJson */

// Compile-time guards: a renamed JSON key fails the typecheck.
/** @type {Exclude<keyof ExerciseBankJson, keyof BankDocument> extends never ? true : never} */
const bankKeysMatch = true;
/** @type {Exclude<keyof ExerciseBankItemJson, keyof BankItem> extends never ? true : never} */
const bankItemKeysMatch = true;
/** @type {Exclude<keyof ExerciseBankItemJson['provenance'], keyof BankItem['provenance']> extends never ? true : never} */
const bankProvenanceKeysMatch = true;
/** @type {Exclude<keyof ExerciseBankItemJson['prompt'], keyof BankItem['prompt']> extends never ? true : never} */
const bankPromptKeysMatch = true;
/** @type {Exclude<keyof ExerciseBankItemJson['solution'], keyof BankItem['solution']> extends never ? true : never} */
const bankSolutionKeysMatch = true;
/** @type {Exclude<keyof ExerciseBankItemJson['rubric'], keyof BankItem['rubric']> extends never ? true : never} */
const bankRubricKeysMatch = true;
/** @type {Exclude<keyof ExerciseBankItemJson['hints'][number], keyof BankItem['hints'][number]> extends never ? true : never} */
const bankHintKeysMatch = true;

/** @type {ExerciseBankJson} */
const raw = JSON.parse(readFileSync(bankPath, 'utf8'));
const parsed = parseExerciseBank(raw);
if (!parsed.ok) {
  console.error('The exercise bank does not match its schema:');
  for (const error of parsed.errors) console.error(`  ${error.field}: ${error.message}`);
  process.exit(1);
}

const report = evaluateExerciseBank(parsed.items);
const { counts } = report;
const generatedAt = new Date().toISOString().slice(0, 10);
const markdown = renderExerciseBankReport(report, generatedAt);

/**
 * Drop the date, so only the content decides whether the report is stale.
 *
 * @param {string} text
 * @returns {string}
 */
const withoutDate = (text) => text.replace(/^Generated: \d{4}-\d{2}-\d{2}\./m, 'Generated: <date>.');

if (checkOnly) {
  const committed = existsSync(reportPath) ? readFileSync(reportPath, 'utf8') : '';
  if (withoutDate(committed) !== withoutDate(markdown)) {
    console.error('docs/EXERCISE-BANK-REPORT.md is stale.');
    console.error('Run `npm run report:bank` and commit the result.');
    process.exit(1);
  }
  console.log('docs/EXERCISE-BANK-REPORT.md matches the exercise bank.');
  process.exit(0);
}

writeFileSync(reportPath, markdown);

console.log(`Verified items: ${counts.total}`);
console.log(`Draft or blocked: ${counts.draft}`);
console.log(`Mechanics: ${counts.mechanics} / ${BANK_TARGETS.mechanics}`);
console.log(`Other: ${counts.other} / ${BANK_TARGETS.other}`);
console.log(`Group gaps: ${report.codeGaps.length}`);
console.log(`Written: docs/EXERCISE-BANK-REPORT.md`);
