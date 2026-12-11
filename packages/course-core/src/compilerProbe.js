// @ts-check
/**
 * Browser compiler probe. Pure: the facts of an installed package come in, a verdict goes out.
 *
 * OI-035 is open because TypeScript 7.0.2 publishes no browser compiler. The condition can
 * change with a release, so `npm run typescript:check` reads the installed package and asks
 * this module what a browser could load:
 * - a `browser` field in `package.json`;
 * - an `exports` entry for `./browser`, or an export with a `browser` condition;
 * - a known browser entry file, such as `lib/typescript.js` from older releases;
 * - any `.wasm` file in the package.
 *
 * A package with any of these is evidence to reopen OI-035. This module reads no file and
 * holds no clock; the caller passes the facts. Plain JavaScript with JSDoc so the maintenance
 * script and the tests load the same file, and Node needs no type-stripping flag.
 */

/**
 * Entry files that older TypeScript releases shipped for the browser. `lib/tsserverlibrary.js` is
 * not in this list: it targets Node and needs the file system, so it is not a browser entry.
 */
export const BROWSER_ENTRY_FILES = ['lib/typescript.js', 'lib/typescriptServices.js'];

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
const isObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * @typedef {object} CompilerPackageFacts
 * @property {string | null} version The version the package declares.
 * @property {unknown} browser The `browser` field of `package.json`.
 * @property {unknown} exports The `exports` field of `package.json`.
 * @property {readonly string[]} files Paths inside the package, relative and with `/`.
 */

/**
 * @typedef {object} CompilerProbe
 * @property {string | null} version
 * @property {string | null} browserEntry The field or file a browser would load, or null.
 * @property {readonly string[]} wasm Every WebAssembly file, sorted.
 * @property {boolean} canRunInBrowser True when a browser entry or a WebAssembly file exists.
 */

/**
 * @param {unknown} exportsField
 * @returns {string | null}
 */
function browserExport(exportsField) {
  if (!isObject(exportsField)) return null;
  for (const [key, value] of Object.entries(exportsField)) {
    if (key === './browser') return `exports ${key}`;
    if (isObject(value) && 'browser' in value) return `exports ${key} browser condition`;
  }
  return null;
}

/**
 * @param {CompilerPackageFacts} facts
 * @returns {CompilerProbe}
 */
export function probeCompilerPackage(facts) {
  /** @type {string | null} */
  let browserEntry = null;

  if (typeof facts.browser === 'string') browserEntry = `package.json browser: ${facts.browser}`;
  else if (isObject(facts.browser)) browserEntry = 'package.json browser map';

  if (browserEntry === null) browserEntry = browserExport(facts.exports);
  if (browserEntry === null) {
    browserEntry = BROWSER_ENTRY_FILES.find((file) => facts.files.includes(file)) ?? null;
  }

  const wasm = [...new Set(facts.files.filter((file) => file.endsWith('.wasm')))].sort();

  return {
    version: facts.version,
    browserEntry,
    wasm,
    canRunInBrowser: browserEntry !== null || wasm.length > 0,
  };
}
