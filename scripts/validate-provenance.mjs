#!/usr/bin/env node
/**
 * Provenance check.
 *
 * 1. The source manifest is well formed: unique ids, https URLs, a section, a hash, a
 *    licence that resolves, concepts, an excerpt and a snapshot file.
 * 2. Every snapshot still has the hash the manifest records.
 * 3. Every lesson reference resolves: the source id exists, and the locator is the
 *    source's section, its anchor or its URL.
 *
 * Exit 1 on any problem, so `npm run build` stops on a dangling reference.
 */

import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const MANIFEST = 'sources/manifest.json';
const LESSON_DIR = 'apps/web/src/content/lessons';
/** @typedef {typeof import('../sources/manifest.json')} ManifestJson */
/** @typedef {import('../packages/course-core/src/sources.ts').SourceManifest} SourceManifestSchema */
/** @typedef {import('../packages/course-core/src/sources.ts').SourceLicense} SourceLicenseSchema */
/** @typedef {import('../packages/course-core/src/sources.ts').SourceRecord} SourceRecordSchema */
/** @typedef {typeof import('../apps/web/src/content/lessons/m05.l1.json')} LessonJson */

// Compile-time guards: a renamed manifest key fails the typecheck.
/** @type {Exclude<keyof ManifestJson, keyof SourceManifestSchema> extends never ? true : never} */
const manifestKeysMatch = true;
/** @type {Exclude<keyof ManifestJson['licenses'][number], keyof SourceLicenseSchema> extends never ? true : never} */
const licenseKeysMatch = true;
/** @type {Exclude<keyof ManifestJson['sources'][number], keyof SourceRecordSchema> extends never ? true : never} */
const sourceKeysMatch = true;

/** @type {string[]} */
const problems = [];
/**
 * @param {string} where
 * @param {string} message
 */
const fail = (where, message) => problems.push(`${where}: ${message}`);

/**
 * @param {unknown} value
 * @returns {boolean}
 */
const nonEmpty = (value) => typeof value === 'string' && value.trim() !== '';
/**
 * @param {Buffer} buffer
 * @returns {string}
 */
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');

/** @type {ManifestJson} */
const manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));

if (manifest.schemaVersion !== 1) fail(MANIFEST, 'schemaVersion must be 1');
if (!Array.isArray(manifest.sources) || manifest.sources.length === 0) {
  fail(MANIFEST, 'sources must be a non-empty array');
}

/** @type {Set<string>} */
const licenseIds = new Set();
for (const [index, license] of (manifest.licenses ?? []).entries()) {
  const where = `${MANIFEST} licenses[${index}]`;
  if (!nonEmpty(license.id)) fail(where, 'id is required');
  if (!nonEmpty(license.name)) fail(where, 'name is required');
  if (!/^https:\/\//.test(license.url ?? '')) fail(where, 'url must use https');
  if (!['permitted-with-notice', 'restricted', 'unknown'].includes(license.redistribution)) {
    fail(where, 'redistribution must be permitted-with-notice, restricted or unknown');
  }
  if (!nonEmpty(license.evidence)) fail(where, 'evidence path is required');
  if (!/^[0-9a-f]{64}$/.test(license.sha256 ?? '')) fail(where, 'sha256 must be 64 hex characters');
  licenseIds.add(license.id);
}

/** @type {Map<string, ManifestJson['sources'][number]>} */
const byId = new Map();
for (const [index, source] of (manifest.sources ?? []).entries()) {
  const where = `${MANIFEST} sources[${index}]${source.id ? ` (${source.id})` : ''}`;

  if (!/^SRC-[A-Z0-9-]+$/.test(source.id ?? '')) fail(where, 'id must look like SRC-BASH-PROMPT');
  if (byId.has(source.id)) fail(where, 'id is used twice');
  byId.set(source.id, source);

  for (const field of /** @type {(keyof ManifestJson['sources'][number])[]} */ ([
    'publisher',
    'title',
    'section',
    'anchor',
    'snapshot',
    'method',
    'attribution',
    'excerpt',
  ])) {
    if (!nonEmpty(source[field])) fail(where, `${field} is required`);
  }
  if (!/^https:\/\//.test(source.url ?? '')) fail(where, 'url must use https');
  if (!/^https:\/\//.test(source.snapshotUrl ?? '')) fail(where, 'snapshotUrl must use https');
  if (!['official-site', 'web-archive'].includes(source.via)) {
    fail(where, 'via must be official-site or web-archive');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(source.retrievedAt ?? '')) {
    fail(where, 'retrievedAt must look like 2026-12-10');
  }
  if (!(source.revision === null || /^wayback-\d{14}$/.test(source.revision ?? ''))) {
    fail(where, 'revision must be null or a wayback timestamp');
  }
  if (source.via === 'web-archive' && source.revision === null) {
    fail(where, 'a web-archive source needs its wayback revision');
  }
  if (!licenseIds.has(source.license)) fail(where, `licence ${source.license} is not in licenses`);
  if (!Array.isArray(source.concepts) || source.concepts.length === 0) fail(where, 'concepts is empty');
  if ((source.excerpt ?? '').length > 1200) fail(where, 'excerpt is longer than 1200 characters');
  if (!/^[0-9a-f]{64}$/.test(source.sha256 ?? '')) fail(where, 'sha256 must be 64 hex characters');

  try {
    const buffer = await readFile(source.snapshot);
    const hash = sha256(buffer);
    if (hash !== source.sha256) {
      fail(where, `snapshot hash is ${hash}, the manifest records ${source.sha256}`);
    }
  } catch {
    fail(where, `snapshot ${source.snapshot} is missing`);
  }
}

for (const license of manifest.licenses ?? []) {
  try {
    const buffer = await readFile(license.evidence);
    const hash = sha256(buffer);
    if (hash !== license.sha256) fail(`${MANIFEST} ${license.id}`, 'licence evidence hash differs');
  } catch {
    fail(`${MANIFEST} ${license.id}`, `licence evidence ${license.evidence} is missing`);
  }
}

const files = (await readdir(LESSON_DIR)).filter((name) => name.endsWith('.json'));
/** @type {Map<string, number>} */
const used = new Map();
let references = 0;
let lessons = 0;

for (const file of files.sort()) {
  const path = `${LESSON_DIR}/${file}`;
  /** @type {LessonJson} */
  const lesson = JSON.parse(await readFile(path, 'utf8'));
  lessons += 1;
  const provenance = lesson.provenance ?? {};
  const refs = provenance.sourceRefs ?? [];

  for (const [index, ref] of refs.entries()) {
    references += 1;
    const where = `${path} ${lesson.id}.sourceRefs[${index}]`;
    const source = byId.get(ref.sourceId);
    if (source === undefined) {
      fail(where, `source ${ref.sourceId} is not in the manifest`);
      continue;
    }
    const locators = [source.section, source.anchor, source.url];
    if (!locators.includes(ref.locator)) {
      fail(where, `locator "${ref.locator}" is not a section, anchor or URL of ${ref.sourceId}`);
    }
    if (!nonEmpty(ref.supportedClaim)) fail(where, 'supportedClaim is required');
    used.set(ref.sourceId, (used.get(ref.sourceId) ?? 0) + 1);
  }

  if (provenance.status === 'verified' && refs.length === 0) {
    fail(path, 'a verified lesson needs at least one source reference');
  }
  if (provenance.status === 'pending' && (provenance.reviewStatus ?? '') !== 'draft') {
    fail(path, 'a pending lesson must be a draft');
  }
}

const unused = [...byId.keys()].filter((id) => !used.has(id));

console.log(
  `provenance: ${manifest.sources.length} sources, ${lessons} lessons, ${references} references, ${unused.length} unused sources`,
);
if (unused.length > 0) console.log(`unused: ${unused.join(', ')}`);
for (const problem of problems) console.error(`FAIL ${problem}`);
console.log(problems.length === 0 ? 'provenance check passed' : `${problems.length} problem(s)`);
process.exitCode = problems.length === 0 ? 0 : 1;
