#!/usr/bin/env node
/**
 * Source snapshot tool.
 *
 * Default: read every snapshot named by `sources/manifest.json`, compute its SHA-256 and
 * report a mismatch. It writes nothing.
 *
 * `--write`: record the computed hash and the retrieval date in the manifest.
 * `--download`: fetch a snapshot that is missing, so a fresh clone can rebuild the corpus.
 * The official URL is tried first. If it does not answer, the Wayback Machine raw copy
 * (`/web/2025id_/`) is used, and `snapshotUrl` and `via` record which one answered.
 *
 * No network call happens unless `--download` is given.
 */

import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const MANIFEST = 'sources/manifest.json';
const write = process.argv.includes('--write');
const download = process.argv.includes('--download');
const today = new Date().toISOString().slice(0, 10);

/**
 * @param {Buffer} buffer
 * @returns {string}
 */
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');

/** @typedef {typeof import('../sources/manifest.json')} ManifestJson */
/** @type {ManifestJson} */
const manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
let changed = false;
let problems = 0;

for (const source of manifest.sources) {
  /** @type {Buffer | null} */
  let buffer = null;
  try {
    buffer = await readFile(source.snapshot);
  } catch {
    buffer = null;
  }

  if (buffer === null && download) {
    const attempts = [
      { url: source.url, via: 'official-site' },
      { url: `https://web.archive.org/web/2025id_/${source.url}`, via: 'web-archive' },
    ];
    for (const attempt of attempts) {
      try {
        const response = await fetch(attempt.url, { redirect: 'follow' });
        if (!response.ok) continue;
        buffer = Buffer.from(await response.arrayBuffer());
        source.snapshotUrl = response.url || attempt.url;
        source.via = attempt.via;
        source.retrievedAt = today;
        await writeFile(source.snapshot, buffer);
        break;
      } catch {
        // Try the next source of the same page.
      }
    }
  }

  if (buffer === null) {
    console.error(`missing snapshot: ${source.snapshot} (run with --download)`);
    problems += 1;
    continue;
  }

  const hash = sha256(buffer);
  if (source.sha256 !== hash) {
    console.log(`${source.sha256 === '' ? 'recorded' : 'CHANGED '} ${source.id} ${hash}`);
    if (write) {
      source.sha256 = hash;
      changed = true;
    } else {
      problems += 1;
    }
  }
}

if (write && (changed || manifest.updatedAt !== today)) {
  manifest.updatedAt = today;
  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`manifest updated: ${MANIFEST}`);
}

console.log(`sources: ${manifest.sources.length}, problems: ${problems}`);
process.exitCode = problems === 0 ? 0 : 1;
