import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * File walk for the browser compiler probe.
 *
 * The walk is bounded on purpose: an installed package is small, and a probe must not hang. When
 * a bound stops the walk, `truncated` is true, so the caller can report an incomplete answer
 * instead of a confident "none".
 */

export const MAX_DEPTH = 4;
export const MAX_ENTRIES = 2000;

/**
 * @param {string} rootDir
 * @returns {{ files: string[], truncated: boolean }} Paths relative to `rootDir`, and whether the
 *   walk skipped any file or directory.
 */
export function listPackageFiles(rootDir) {
  /** @type {string[]} */
  const files = [];
  let seen = 0;
  let truncated = false;

  /**
   * @param {string} directory
   * @param {number} depth
   */
  function walk(directory, depth) {
    if (depth > MAX_DEPTH || seen >= MAX_ENTRIES) {
      truncated = true;
      return;
    }

    let entries;
    try {
      entries = readdirSync(directory, { withFileTypes: true });
    } catch {
      truncated = true;
      return;
    }

    for (const entry of entries) {
      if (seen >= MAX_ENTRIES) {
        truncated = true;
        return;
      }
      seen += 1;
      const full = join(directory, entry.name);
      if (entry.isDirectory()) walk(full, depth + 1);
      else if (entry.isFile()) files.push(full.slice(rootDir.length + 1));
    }
  }

  walk(rootDir, 0);
  return { files, truncated };
}
