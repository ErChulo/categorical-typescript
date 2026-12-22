#!/usr/bin/env node
/**
 * Source update report.
 *
 * `npm run sources:update -- <version>` reads the version manifest, the feature inventory, the
 * lesson files and the source manifest, then writes a checklist to
 * `docs/version-reports/source-update-<version>.md`. It names the features and the lessons the
 * release can touch, and says whether a TypeScript source record exists at all.
 *
 * The report is a plan, not evidence. This script uses no network, runs no check and publishes
 * nothing. A maintainer does the retrieval, the comparison and the review, then ticks the steps.
 *
 * Usage:
 *   npm run sources:update -- --version 7.1.0 [--note "why now"]
 *
 * The report builder is `packages/course-core/src/sourceUpdate.js`: plain JavaScript, the same file
 * the core tests load. Node 22.11 needs no flag for it, and `checkJs` type-checks it in
 * `npm run typecheck`.
 */

import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const VERSION_FILE = 'version.json';
const MANIFEST = 'sources/manifest.json';
const LESSON_DIR = 'apps/web/src/content/lessons';
const REPORT_DIR = 'docs/version-reports';

// Shapes come from the JSON files, so a renamed field fails the typecheck.
/** @typedef {typeof import('../version.json')} VersionJson */
/** @typedef {typeof import('../docs/typescript-features.json')} FeaturesJson */
/** @typedef {typeof import('../sources/manifest.json')} ManifestJson */
/** @typedef {typeof import('../apps/web/src/content/lessons/m05.l1.json')} LessonJson */

/**
 * @param {string} flag
 * @returns {string | null}
 */
const valueOf = (flag) => {
  const index = process.argv.indexOf(flag);
  return index === -1 ? null : (process.argv[index + 1] ?? null);
};

/** @param {string} message */
const fail = (message) => {
  console.error(`sources-update: ${message}`);
  process.exitCode = 1;
};

const semver = /^\d+\.\d+\.\d+$/;

/** @type {VersionJson} */
const manifestVersion = JSON.parse(await readFile(VERSION_FILE, 'utf8'));
const requested = valueOf('--version') ?? manifestVersion.latestKnownVersion;
const note = valueOf('--note');

if (!semver.test(requested ?? '')) {
  fail(`--version needs an exact stable version like 7.1.0, not ${JSON.stringify(requested)}`);
} else {
  /** @type {FeaturesJson} */
  const featuresFile = JSON.parse(await readFile(manifestVersion.featuresFile, 'utf8'));
  const featureRows = featuresFile.features ?? [];
  /** @type {ManifestJson} */
  const sourceManifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
  const sourceRows = sourceManifest.sources ?? [];

  const lessonFiles = (await readdir(LESSON_DIR)).filter((name) => name.endsWith('.json')).sort();
  const lessons = [];
  for (const file of lessonFiles) {
    /** @type {LessonJson} */
    const lesson = JSON.parse(await readFile(join(LESSON_DIR, file), 'utf8'));
    lessons.push({
      id: lesson.id,
      minimum: lesson.version.minimum,
      features: lesson.version.features,
      compatibility: lesson.version.compatibility,
    });
  }

  const { buildSourceUpdateReport } = await import(
    '../packages/course-core/src/sourceUpdate.js'
  );

  const report = buildSourceUpdateReport({
    currentVersion: manifestVersion.targetVersion,
    nextVersion: requested,
    generatedAt: new Date().toISOString(),
    features: featureRows.map((feature) => ({
      id: feature.id,
      feature: feature.feature,
      introducedIn: feature.introducedIn,
      chapter: feature.chapter ?? null,
      status: feature.status,
    })),
    lessons,
    sources: sourceRows.map((source) => ({
      id: source.id,
      title: source.title,
      publisher: source.publisher,
      version: source.version,
      concepts: source.concepts ?? [],
    })),
  });

  const body = note === null ? report.markdown : `${report.markdown}\n## Why now\n\n${note}\n`;
  const path = join(REPORT_DIR, `source-update-${requested}.md`);
  await mkdir(REPORT_DIR, { recursive: true });
  await writeFile(path, body);

  console.log(`report: ${path}`);
  console.log(`course teaches: ${manifestVersion.targetVersion}, requested: ${requested}`);
  console.log(`features touched: ${report.affectedFeatures.length ? report.affectedFeatures.join(', ') : 'none'}`);
  console.log(`lessons touched: ${report.affectedLessons.length ? report.affectedLessons.join(', ') : 'none'}`);
  console.log(`TypeScript source records: ${report.needsCorpusRecord ? 'none' : report.typescriptSources.join(', ')}`);
  console.log(`steps left: ${report.steps.length}. Nothing was fetched, edited or published.`);
}
