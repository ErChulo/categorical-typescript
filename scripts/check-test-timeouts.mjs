#!/usr/bin/env node
/**
 * Test timeout check.
 *
 *   npm run check:timeouts
 *
 * Fails when a test spec under `tests/` sets a timeout or a fixed wait with a bare number, or
 * with a name that is not imported from `tests/e2e/timeouts.ts`. Every spec timeout budget
 * lives in that one module. Config files are not specs and stay outside this check.
 *
 * The script reads local files only and writes no file. Pass `--root=<dir>` to check another
 * tree; the self-test in `scripts/check-test-timeouts.test.mjs` uses that option.
 */

import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootArg = process.argv.find((arg) => arg.startsWith('--root='));
const root =
  rootArg === undefined
    ? fileURLToPath(new URL('..', import.meta.url))
    : path.resolve(rootArg.slice('--root='.length));
const testsDir = path.join(root, 'tests');
const sharedModule = path.join(root, 'tests', 'e2e', 'timeouts.ts');

const REGEX_KEYWORDS = new Set([
  'return',
  'case',
  'throw',
  'typeof',
  'void',
  'delete',
  'in',
  'of',
  'await',
  'yield',
]);
const REGEX_PRECEDERS = new Set([
  '(',
  '[',
  '{',
  ',',
  ';',
  ':',
  '=',
  '!',
  '?',
  '&',
  '|',
  '+',
  '-',
  '*',
  '%',
  '~',
  '^',
  '<',
  '>',
]);
const NUMBER = /(?<![\w$])\d[\w.]*/;
const SINGLE_IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
const MEMBER_IDENTIFIER = /^([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)$/;
const SHARED_EXPORTS = new Set(
  [...readFileSync(sharedModule, 'utf8').matchAll(/\bexport\s+const\s+([A-Za-z_$][\w$]*)/g)].map(
    (match) => match[1],
  ),
);

/**
 * @typedef {{ file: string, line: number, message: string }} Problem
 * @typedef {{ names: Set<string>, namespaces: Set<string> }} SharedImports
 */

/**
 * @param {string} folder
 * @returns {string[]}
 */
function specFiles(folder) {
  /** @type {string[]} */
  const files = [];
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) files.push(...specFiles(full));
    else if (entry.name.endsWith('.spec.ts')) files.push(full);
  }
  return files.sort();
}

/**
 * @param {string} text
 * @param {number} index
 * @returns {number}
 */
function lineAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text[i] === '\n') line += 1;
  }
  return line;
}

/**
 * @param {string} source
 * @param {number} index
 * @returns {boolean}
 */
function startsRegex(source, index) {
  let j = index - 1;
  while (j >= 0 && /\s/.test(source[j] ?? '')) j -= 1;
  if (j < 0) return true;
  if (/[A-Za-z0-9_$]/.test(source[j] ?? '')) {
    let k = j;
    while (k >= 0 && /[A-Za-z0-9_$]/.test(source[k] ?? '')) k -= 1;
    return REGEX_KEYWORDS.has(source.slice(k + 1, j + 1));
  }
  return REGEX_PRECEDERS.has(source[j] ?? '');
}

/**
 * Replace comments with spaces. When `maskStrings` is true, also replace string, template
 * and regex contents. Offsets and newlines stay in place so line numbers match the source.
 *
 * @param {string} source
 * @param {boolean} maskStrings
 * @returns {string}
 */
function scrub(source, maskStrings) {
  const out = source.split('');
  /**
   * @param {number} start
   * @param {number} end
   */
  const blank = (start, end) => {
    for (let k = start; k < end; k += 1) {
      if (out[k] !== '\n' && out[k] !== '\r') out[k] = ' ';
    }
  };
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === '/' && next === '/') {
      const start = i;
      while (i < source.length && source[i] !== '\n') i += 1;
      blank(start, i);
      continue;
    }
    if (ch === '/' && next === '*') {
      const start = i;
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) i += 1;
      i = Math.min(source.length, i + 2);
      blank(start, i);
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      const start = i;
      const quote = ch;
      i += 1;
      while (i < source.length && source[i] !== quote) {
        i += source[i] === '\\' ? 2 : 1;
      }
      i = Math.min(source.length, i + 1);
      if (maskStrings) blank(start, i);
      continue;
    }
    if (ch === '/' && startsRegex(source, i)) {
      const start = i;
      let inClass = false;
      i += 1;
      while (i < source.length) {
        const current = source[i];
        if (current === '\\') {
          i += 2;
          continue;
        }
        if (current === '\n') break;
        if (current === '[') inClass = true;
        else if (current === ']') inClass = false;
        else if (current === '/' && !inClass) {
          i += 1;
          break;
        }
        i += 1;
      }
      while (i < source.length && /[a-z]/i.test(source[i] ?? '')) i += 1;
      if (maskStrings) blank(start, i);
      continue;
    }
    i += 1;
  }
  return out.join('');
}

/**
 * @param {string} file
 * @param {string} text
 * @returns {SharedImports}
 */
function sharedImports(file, text) {
  /** @type {Set<string>} */
  const names = new Set();
  /** @type {Set<string>} */
  const namespaces = new Set();
  /**
   * @param {string} specifier
   * @returns {boolean}
   */
  const resolvesToShared = (specifier) => {
    const target = path.resolve(path.dirname(file), specifier);
    return target === sharedModule || `${target}.ts` === sharedModule;
  };
  const named = /\bimport\s+(?:type\s+)?\{([\s\S]*?)\}\s+from\s+(['"])([^'"]+)\2/g;
  for (const match of text.matchAll(named)) {
    if (!resolvesToShared(match[3] ?? '')) continue;
    for (const part of (match[1] ?? '').split(',')) {
      const cleaned = part.trim().replace(/^type\s+/, '');
      if (cleaned === '') continue;
      const alias = cleaned.split(/\s+as\s+/);
      names.add((alias[1] ?? alias[0] ?? '').trim());
    }
  }
  const namespace = /\bimport\s+\*\s+as\s+([A-Za-z_$][\w$]*)\s+from\s+(['"])([^'"]+)\2/g;
  for (const match of text.matchAll(namespace)) {
    if (resolvesToShared(match[3] ?? '')) namespaces.add(match[1] ?? '');
  }
  return { names, namespaces };
}

/**
 * @param {string} text
 * @param {number} open
 * @param {string} openChar
 * @param {string} closeChar
 * @returns {number}
 */
function findClose(text, open, openChar, closeChar) {
  let depth = 0;
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === openChar) depth += 1;
    else if (text[i] === closeChar) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * @param {string} text
 * @param {number} start
 * @returns {number}
 */
function valueEnd(text, start) {
  let depth = 0;
  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(' || ch === '[' || ch === '{') depth += 1;
    else if (ch === ')' || ch === ']' || ch === '}') {
      if (depth === 0) return i;
      depth -= 1;
    } else if (depth === 0 && (ch === ',' || ch === ';' || ch === '\n')) {
      return i;
    }
  }
  return text.length;
}

const files = specFiles(testsDir);
/** @type {Problem[]} */
const problems = [];
let sites = 0;

/**
 * @param {string} file
 * @param {number} line
 * @param {string} message
 */
function report(file, line, message) {
  problems.push({ file, line, message });
}

/**
 * @param {string} file
 * @param {number} line
 * @param {string} context
 * @param {string} value
 * @param {SharedImports} allowed
 */
function checkValue(file, line, context, value, allowed) {
  const text = value.trim();
  if (NUMBER.test(text)) {
    report(
      file,
      line,
      `bare timeout number \`${text}\` in ${context}; use a shared constant from tests/e2e/timeouts.ts.`,
    );
    return;
  }
  if (SINGLE_IDENTIFIER.test(text) && allowed.names.has(text)) return;
  const member = MEMBER_IDENTIFIER.exec(text);
  if (
    member !== null &&
    allowed.namespaces.has(member[1] ?? '') &&
    SHARED_EXPORTS.has(member[2] ?? '')
  ) {
    return;
  }
  report(
    file,
    line,
    `timeout value \`${text}\` in ${context} is not a shared constant from tests/e2e/timeouts.ts.`,
  );
}

for (const fullPath of files) {
  const relative = path.relative(root, fullPath).split(path.sep).join('/');
  const source = readFileSync(fullPath, 'utf8');
  const code = scrub(source, true);
  const allowed = sharedImports(fullPath, scrub(source, false));

  const calls = /\b(?:setTimeout|waitForTimeout|setDefaultTimeout|setDefaultNavigationTimeout)\s*\(/g;
  for (const match of code.matchAll(calls)) {
    const open = match.index + match[0].length - 1;
    const close = findClose(code, open, '(', ')');
    const name = match[0].replace(/\s*\($/, '');
    const line = lineAt(code, match.index);
    if (close === -1) {
      report(relative, line, `cannot read the closing parenthesis of ${name}().`);
      continue;
    }
    sites += 1;
    checkValue(relative, line, `${name}()`, code.slice(open + 1, close), allowed);
  }

  const options = /\b(?:[A-Za-z_$][\w$]*)?[Tt]imeout\s*:\s*/g;
  for (const match of code.matchAll(options)) {
    const start = match.index + match[0].length;
    const value = code.slice(start, valueEnd(code, start)).trim();
    if (value === '' || value === 'number') continue;
    sites += 1;
    const key = match[0].replace(/\s*:\s*$/, '');
    checkValue(relative, lineAt(code, match.index), `option ${key}:`, value, allowed);
  }
}

console.log(
  `Test specs checked: ${files.length}. Timeout sites: ${sites}. Shared module: tests/e2e/timeouts.ts.`,
);

if (problems.length > 0) {
  const ordered = [...problems].sort(
    (a, b) => a.file.localeCompare(b.file) || a.line - b.line,
  );
  console.error(`Timeout problems (${ordered.length}):`);
  for (const problem of ordered) console.error(`  ${problem.file}:${problem.line}: ${problem.message}`);
  console.error('Use named constants from tests/e2e/timeouts.ts for test timeouts and fixed waits.');
  process.exit(1);
}

console.log('Every test timeout uses a shared constant from tests/e2e/timeouts.ts.');
