#!/usr/bin/env node
/**
 * Write the actual exercise-bank counts and their gaps.
 *
 *   npm run report:bank
 *
 * The bank is authored data. An empty bank writes a report of zeros, not an error,
 * so the gap is visible without pretending coverage exists.
 */

import { readFileSync, writeFileSync } from 'node:fs';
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
writeFileSync(reportPath, renderExerciseBankReport(report, generatedAt));

console.log(`Verified items: ${counts.total}`);
console.log(`Draft or blocked: ${counts.draft}`);
console.log(`Mechanics: ${counts.mechanics} / ${BANK_TARGETS.mechanics}`);
console.log(`Other: ${counts.other} / ${BANK_TARGETS.other}`);
console.log(`Group gaps: ${report.codeGaps.length}`);
console.log(`Written: docs/EXERCISE-BANK-REPORT.md`);
