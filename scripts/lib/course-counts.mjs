/**
 * The facts behind the generated counts block.
 *
 * Reads the curriculum, the lesson files, the source manifest and snapshots, the editorial
 * inventory and the concept registry. Returns the facts and the problems that make the facts
 * unreliable, so the writer and the check fail on the same evidence.
 *
 * The script reads local files only and writes nothing.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { COURSE_MODULES } from '../../packages/course-core/src/curriculum.ts';

export const CURRENT_STATE_FILE = 'docs/CURRENT-STATE.md';
export const COUNTS_BLOCK_START = '<!-- counts:start -->';
export const COUNTS_BLOCK_END = '<!-- counts:end -->';

// Shapes come from the JSON files, so a renamed field fails the typecheck.
/** @typedef {typeof import('../../sources/manifest.json')} SourceManifestJson */
/** @typedef {SourceManifestJson['sources'][number]} ManifestSource */
/** @typedef {typeof import('../../docs/editorial-inventory.json')} EditorialInventoryJson */
/** @typedef {typeof import('../../apps/web/src/content/concepts.json')} ConceptRegistryJson */
/** @typedef {import('../../packages/course-core/src/concepts.ts').Concept} ConceptSchema */
/** @typedef {ConceptRegistryJson['concepts'][number]} ConceptJson */
/** @typedef {ConceptJson['assessments'][number]} ConceptAssessmentJson */
/** @typedef {typeof import('../../apps/web/src/content/lessons/m05.l1.json')} LessonRecord */

// Compile-time guards: a renamed registry key fails the typecheck.
/** @type {Exclude<keyof ConceptRegistryJson, 'version' | 'concepts'> extends never ? true : never} */
const conceptRegistryKeysMatch = true;
/** @type {Exclude<keyof ConceptJson, keyof ConceptSchema> extends never ? true : never} */
const conceptKeysMatch = true;
/** @type {Exclude<keyof ConceptJson['title'], keyof ConceptSchema['title']> extends never ? true : never} */
const conceptTitleKeysMatch = true;
/** @type {Exclude<keyof ConceptAssessmentJson, keyof ConceptSchema['assessments'][number]> extends never ? true : never} */
const conceptAssessmentKeysMatch = true;

/**
 * @template T
 * @param {string} root
 * @param {string} file
 * @returns {T}
 */
const readJson = (root, file) => JSON.parse(readFileSync(path.join(root, file), 'utf8'));

/**
 * @param {string} root
 */
export function loadCourseCounts(root) {
  /** @type {string[]} */
  const failures = [];
  const lessonFolder = path.join(root, 'apps', 'web', 'src', 'content', 'lessons');

  /** @type {SourceManifestJson} */
  const manifest = readJson(root, 'sources/manifest.json');
  /** @type {EditorialInventoryJson} */
  const inventory = readJson(root, 'docs/editorial-inventory.json');
  /** @type {ConceptRegistryJson} */
  const registry = readJson(root, 'apps/web/src/content/concepts.json');
  /** @type {LessonRecord[]} */
  const lessons = readdirSync(lessonFolder)
    .filter((file) => /^m\d{2}\.l\d+\.json$/i.test(file))
    .sort()
    .map((file) => JSON.parse(readFileSync(path.join(lessonFolder, file), 'utf8')));

  /** @type {Map<string, ManifestSource>} */
  const sourceById = new Map(
    manifest.sources.map((source) => /** @type {[string, ManifestSource]} */ ([source.id, source])),
  );
  /**
   * @param {LessonRecord} lesson
   * @returns {string[]}
   */
  const refIds = (lesson) =>
    lesson.provenance.sourceRefs.map((ref) => (typeof ref === 'string' ? ref : ref.sourceId));
  const allRefs = lessons.flatMap(refIds);
  const uniqueRefs = new Set(allRefs);
  /**
   * @param {string} prefix
   * @returns {string[]}
   */
  const idsFor = (prefix) => [
    ...new Set(lessons.filter((lesson) => lesson.id.startsWith(prefix)).flatMap(refIds)),
  ];
  const m02 = idsFor('M02');
  const m03 = idsFor('M03');
  const m04 = idsFor('M04');
  /**
   * @param {string[]} ids
   * @returns {number}
   */
  const licenceCount = (ids) =>
    new Set(ids.map((id) => sourceById.get(id)?.license).filter((value) => value !== undefined))
      .size;
  const m01l1 = lessons.find((lesson) => lesson.id === 'M01.L1');
  const m03TypeScriptIds = m03.filter((id) => sourceById.get(id)?.publisher === 'Microsoft');
  const m03NodeIds = m03.filter((id) => sourceById.get(id)?.publisher === 'OpenJS Foundation');
  const conceptModuleIds = new Set(
    registry.concepts
      .map((concept) => {
        if (concept.status === 'reviewed') return concept.introducedIn;
        return 'plannedModule' in concept ? concept.plannedModule : undefined;
      })
      .filter((value) => value !== undefined)
      .map((value) => String(value).split('.')[0] ?? ''),
  );
  /**
   * @param {string[]} ids
   * @returns {number}
   */
  const snapshotCount = (ids) =>
    new Set(ids.map((id) => sourceById.get(id)?.snapshot).filter((value) => value !== undefined))
      .size;
  /**
   * @param {string[]} ids
   * @param {string} publisher
   * @returns {number}
   */
  const publisherCount = (ids, publisher) =>
    ids.filter((id) => sourceById.get(id)?.publisher === publisher).length;
  /**
   * @param {string} publisher
   * @returns {number}
   */
  const publisherTotal = (publisher) =>
    manifest.sources.filter((source) => source.publisher === publisher).length;

  const authoredIds = COURSE_MODULES.flatMap((module) =>
    module.lessons.filter((lesson) => lesson.authored).map((lesson) => lesson.id),
  ).sort();
  const authoredModules = new Set(authoredIds.map((id) => id.split('.')[0]));
  const lessonIds = lessons.map((lesson) => lesson.id).sort();
  const classifications = lessons.map((lesson) => lesson.provenance.classification ?? []);
  const lessonKind = inventory.entries.filter((entry) => entry.kind === 'lesson');
  const reviewedEntries = inventory.entries.filter((entry) => entry.reviewState === 'reviewed');
  /**
   * @param {string} kind
   * @returns {number}
   */
  const kindCount = (kind) => inventory.entries.filter((entry) => entry.kind === kind).length;
  /**
   * @param {string} status
   * @returns {number}
   */
  const statusCount = (status) =>
    registry.concepts.filter((concept) => concept.status === status).length;

  const snapshotFolder = path.join(root, 'sources', 'snapshots');
  const snapshotFiles = readdirSync(snapshotFolder).filter((file) =>
    statSync(path.join(snapshotFolder, file)).isFile(),
  );
  const sourceSnapshots = new Set(manifest.sources.map((source) => source.snapshot)).size;
  const licenceEvidence = new Set(manifest.licenses.map((licence) => licence.evidence)).size;
  const apiLicenceRecords = snapshotFiles.filter((file) => /license-api\.json$/i.test(file)).length;

  const facts = {
    sources: manifest.sources.length,
    licences: manifest.licenses.length,
    references: allRefs.length,
    lessons: lessons.length,
    modules: COURSE_MODULES.length,
    emptyModules: COURSE_MODULES.length - authoredModules.size,
    inventoryEntries: inventory.entries.length,
    reviewedEntries: reviewedEntries.length,
    blockedEntries: inventory.entries.filter((entry) => entry.reviewState === 'blocked').length,
    notReviewedEntries: inventory.entries.filter((entry) => entry.reviewState === 'not-reviewed')
      .length,
    inventoryLesson: kindCount('lesson'),
    inventoryGlossary: kindCount('glossary'),
    inventoryUi: kindCount('ui'),
    inventoryExcel: kindCount('excel'),
    inventoryCaption: kindCount('caption'),
    reviewedConcepts: statusCount('reviewed'),
    plannedConcepts: statusCount('planned'),
    conceptModules: conceptModuleIds.size,
    m01l1References: m01l1 === undefined ? 0 : refIds(m01l1).length,
    m02Sources: m02.length,
    m02Pages: snapshotCount(m02),
    m02Licences: licenceCount(m02),
    m03Sources: m03.length,
    m03Pages: snapshotCount(m03),
    m03Licences: licenceCount(m03),
    m03TypeScript: publisherCount(m03, 'Microsoft'),
    m03TypeScriptPages: snapshotCount(m03TypeScriptIds),
    m03Node: publisherCount(m03, 'OpenJS Foundation'),
    m03NodePages: snapshotCount(m03NodeIds),
    m04Sources: m04.length,
    m04Pages: snapshotCount(m04),
    m04Licences: licenceCount(m04),
    gnuSources: publisherTotal('Free Software Foundation'),
    npmSources: publisherTotal('npm, Inc.'),
    typeScriptSources: publisherTotal('Microsoft'),
    nodeSources: publisherTotal('OpenJS Foundation'),
    gitSources: publisherTotal('Git project'),
    wikimediaSources: publisherTotal('Wikimedia Foundation'),
    calgarySources: publisherTotal('University of Calgary'),
    arxivSources: publisherTotal('arXiv'),
    mozillaSources: publisherTotal('Mozilla'),
    milewskiSources: publisherTotal('Bartosz Milewski'),
    snapshotFiles: snapshotFiles.length,
    sourceSnapshots,
    licenceEvidence,
    apiLicenceRecords,
    ex002Lessons: classifications.filter((classes) => classes.includes('EX-002')).length,
    ex003Lessons: classifications.filter(
      (classes) => classes.includes('EX-003') || classes.includes('EX-004'),
    ).length,
  };

  /**
   * @param {string[]} left
   * @param {string[]} right
   * @returns {boolean}
   */
  const sameIds = (left, right) =>
    left.length === right.length && left.every((id, index) => id === right[index]);
  const inventoryLessonIds = lessonKind.map((entry) => entry.contentId).sort();
  if (!sameIds(lessonIds, authoredIds)) {
    failures.push(
      `Lesson files (${lessonIds.length}) do not match the authored curriculum lessons (${authoredIds.length}).`,
    );
  }
  if (!sameIds(inventoryLessonIds, authoredIds)) {
    failures.push(
      `Inventory lesson rows (${inventoryLessonIds.length}) do not match the authored curriculum lessons (${authoredIds.length}).`,
    );
  }

  const dangling = [...new Set(allRefs.filter((id) => !sourceById.has(id)))];
  if (dangling.length > 0) {
    failures.push(`Lesson source references without a manifest record: ${dangling.join(', ')}.`);
  }

  const unused = manifest.sources
    .filter((source) => !uniqueRefs.has(source.id))
    .map((source) => source.id);
  if (unused.length > 0) {
    failures.push(`Manifest records that no lesson cites: ${unused.join(', ')}.`);
  }

  const licenceIds = new Set(manifest.licenses.map((licence) => licence.id));
  const badLicences = manifest.sources.filter((source) => !licenceIds.has(source.license));
  if (badLicences.length > 0) {
    failures.push(
      `Manifest records with an unknown licence: ${badLicences.map((source) => source.id).join(', ')}.`,
    );
  }

  const moduleIds = new Set(COURSE_MODULES.map((module) => module.id));
  const missingConceptModules = [...moduleIds].filter((id) => !conceptModuleIds.has(id));
  const unknownConceptModules = [...conceptModuleIds].filter((id) => !moduleIds.has(id));
  if (missingConceptModules.length > 0) {
    failures.push(`Modules with no concept record: ${missingConceptModules.join(', ')}.`);
  }
  if (unknownConceptModules.length > 0) {
    failures.push(`Concept records that name an unknown module: ${unknownConceptModules.join(', ')}.`);
  }

  const duplicateInventory = inventory.entries
    .map((entry) => entry.contentId)
    .filter((id, index, all) => all.indexOf(id) !== index);
  if (duplicateInventory.length > 0) {
    failures.push(`Duplicate inventory ids: ${[...new Set(duplicateInventory)].join(', ')}.`);
  }

  const kindTotal =
    facts.inventoryLesson +
    facts.inventoryGlossary +
    facts.inventoryUi +
    facts.inventoryExcel +
    facts.inventoryCaption;
  if (kindTotal !== inventory.entries.length) {
    failures.push(
      `Inventory kinds add up to ${kindTotal}, but the file holds ${inventory.entries.length} rows.`,
    );
  }

  if (facts.reviewedConcepts + facts.plannedConcepts !== registry.concepts.length) {
    failures.push('The concept status counts do not add up to the registry size.');
  }

  const expectedSnapshotFiles = sourceSnapshots + licenceEvidence + apiLicenceRecords;
  if (snapshotFiles.length !== expectedSnapshotFiles) {
    failures.push(
      `The snapshot folder holds ${snapshotFiles.length} files, but the manifest explains ${expectedSnapshotFiles}.`,
    );
  }

  const publisherSum =
    facts.gnuSources +
    facts.npmSources +
    facts.typeScriptSources +
    facts.nodeSources +
    facts.gitSources +
    facts.wikimediaSources +
    facts.calgarySources +
    facts.arxivSources +
    facts.mozillaSources +
    facts.milewskiSources;
  if (publisherSum !== facts.sources) {
    failures.push(
      `The publisher rows add up to ${publisherSum}, but the manifest holds ${facts.sources} records.`,
    );
  }

  return { facts, failures };
}

/**
 * The one-line summary that the check and the writer print.
 *
 * @param {ReturnType<typeof loadCourseCounts>['facts']} facts
 * @returns {string}
 */
export function formatFacts(facts) {
  return (
    `${facts.sources} sources, ${facts.licences} licences, ${facts.references} references, ` +
    `${facts.lessons} lessons, ${facts.inventoryEntries} inventory rows (${facts.reviewedEntries} reviewed), ` +
    `${facts.reviewedConcepts} reviewed and ${facts.plannedConcepts} planned concepts in ${facts.modules} modules.\n` +
    `Module 03: ${facts.m03Sources} records (${facts.m03TypeScript} TypeScript, ${facts.m03Node} Node.js) ` +
    `on ${facts.m03Pages} pages. Module 04: ${facts.m04Sources} records on ${facts.m04Pages} pages. ` +
    `Module 02: ${facts.m02Sources} records on ${facts.m02Pages} pages.`
  );
}
