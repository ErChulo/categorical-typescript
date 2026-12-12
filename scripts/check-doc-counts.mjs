#!/usr/bin/env node
/**
 * Current-state count check.
 *
 *   npm run check:counts
 *
 * Compares the lesson, source, licence, reference, editorial and concept counts that the
 * current-state documents state with the values that the tree actually holds:
 *
 *   - the curriculum graph (`COURSE_MODULES`) and the lesson files;
 *   - `sources/manifest.json` and the stored snapshots;
 *   - `docs/editorial-inventory.json`;
 *   - `apps/web/src/content/concepts.json`.
 *
 * The check also compares those four sources with each other, so a lesson file without an
 * inventory row, a dangling source reference or an uncited record fails here too.
 *
 * A claim is one number in one sentence. When a sentence moves or is rewritten, update the claim
 * list; a missing claim is a failure, so a rewrite cannot silently remove the check. History files
 * (the changelog, the ADRs, the amendments and the gap notes) keep old counts on purpose and are
 * not scanned.
 *
 * The script reads local files only and writes no file.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COURSE_MODULES } from '../packages/course-core/src/curriculum.ts';
import { checkDocCountClaims } from '../packages/course-core/src/docCounts.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const readJson = (file) => JSON.parse(readFileSync(path.join(root, file), 'utf8'));
const lessonFolder = path.join(root, 'apps', 'web', 'src', 'content', 'lessons');

const manifest = readJson('sources/manifest.json');
const inventory = readJson('docs/editorial-inventory.json');
const registry = readJson('apps/web/src/content/concepts.json');
const lessons = readdirSync(lessonFolder)
  .filter((file) => /^m\d{2}\.l\d+\.json$/i.test(file))
  .sort()
  .map((file) => JSON.parse(readFileSync(path.join(lessonFolder, file), 'utf8')));

const sourceById = new Map(manifest.sources.map((source) => [source.id, source]));
const refIds = (lesson) =>
  lesson.provenance.sourceRefs.map((ref) => (typeof ref === 'string' ? ref : ref.sourceId));
const allRefs = lessons.flatMap(refIds);
const uniqueRefs = new Set(allRefs);
const idsFor = (prefix) => [
  ...new Set(lessons.filter((lesson) => lesson.id.startsWith(prefix)).flatMap(refIds)),
];
const m02 = idsFor('M02');
const m03 = idsFor('M03');
const licenceCount = (ids) =>
  new Set(ids.map((id) => sourceById.get(id)?.license).filter((value) => value !== undefined)).size;
const m01l1 = lessons.find((lesson) => lesson.id === 'M01.L1');
const m03TypeScriptIds = m03.filter((id) => sourceById.get(id)?.publisher === 'Microsoft');
const conceptModuleIds = new Set(
  registry.concepts
    .map((concept) => (concept.status === 'reviewed' ? concept.introducedIn : concept.plannedModule))
    .filter((value) => value !== undefined)
    .map((value) => String(value).split('.')[0]),
);
const snapshotCount = (ids) =>
  new Set(ids.map((id) => sourceById.get(id)?.snapshot).filter((value) => value !== undefined)).size;
const publisherCount = (ids, publisher) =>
  ids.filter((id) => sourceById.get(id)?.publisher === publisher).length;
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
const kindCount = (kind) => inventory.entries.filter((entry) => entry.kind === kind).length;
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
  m03Sources: m03.length,
  m03Pages: snapshotCount(m03),
  m03Licences: licenceCount(m03),
  m03TypeScript: publisherCount(m03, 'Microsoft'),
  m03TypeScriptPages: snapshotCount(m03TypeScriptIds),
  m03Node: publisherCount(m03, 'OpenJS Foundation'),
  gnuSources: publisherTotal('Free Software Foundation'),
  npmSources: publisherTotal('npm, Inc.'),
  typeScriptSources: publisherTotal('Microsoft'),
  nodeSources: publisherTotal('OpenJS Foundation'),
  wikimediaSources: publisherTotal('Wikimedia Foundation'),
  snapshotFiles: snapshotFiles.length,
  sourceSnapshots,
  licenceEvidence,
  apiLicenceRecords,
  ex002Lessons: classifications.filter((classes) => classes.includes('EX-002')).length,
  ex003Lessons: classifications.filter(
    (classes) => classes.includes('EX-003') || classes.includes('EX-004'),
  ).length,
};

const DOCS = [
  'README.md',
  'PRODUCT.md',
  'docs/ACCEPTANCE-GATES.md',
  'docs/CONTENT-SCHEMA.md',
  'docs/CURRICULUM-COVERAGE.md',
  'docs/OI-049-PLAN.md',
  'docs/OPEN-ITEMS.md',
  'docs/PEDAGOGICAL-EDITORIAL-AUDIT.md',
  'docs/PROVENANCE.md',
  'docs/REQUIREMENTS.md',
  'docs/TEST-PLAN.md',
];

const CLAIMS = [
  { file: 'README.md', label: 'eight lessons', pattern: /The (\w+) lessons are pending drafts/, fact: 'lessons' },
  { file: 'README.md', label: '48 source references', pattern: /pending drafts with (\d+) source references/, fact: 'references' },

  { file: 'PRODUCT.md', label: 'eight lessons', pattern: /curriculum graph, (\w+) lessons,/, fact: 'lessons' },
  { file: 'PRODUCT.md', label: '43 modules', pattern: /(\d+) modules in eight phases/, fact: 'modules' },

  { file: 'docs/PROVENANCE.md', label: 'All 40 records', pattern: /All (\d+) records are cited by a lesson/, fact: 'sources' },
  { file: 'docs/PROVENANCE.md', label: 'eight lessons', pattern: /Today the (\w+) lessons are `pending`/, fact: 'lessons' },
  { file: 'docs/PROVENANCE.md', label: '48 references', pattern: /`pending` drafts with (\d+) references/, fact: 'references' },
  { file: 'docs/PROVENANCE.md', label: '13 module 02 records', pattern: /(\d+) module 02 records from/, fact: 'm02Sources' },
  { file: 'docs/PROVENANCE.md', label: '11 module 02 pages', pattern: /module 02 records from (\d+) pages/, fact: 'm02Pages' },
  { file: 'docs/PROVENANCE.md', label: 'ten module 03 records', pattern: /(\w+) module 03 records from/, fact: 'm03Sources' },
  { file: 'docs/PROVENANCE.md', label: 'ten module 03 pages', pattern: /module 03 records from (\w+) pages/, fact: 'm03Pages' },

  { file: 'docs/ACCEPTANCE-GATES.md', label: 'TypeScript records', pattern: /(\w+) TypeScript records from \w+ official pages/, fact: 'm03TypeScript' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'TypeScript pages', pattern: /\w+ TypeScript records from (\w+) official pages/, fact: 'm03TypeScriptPages' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'two Node.js records', pattern: /official pages and (\w+) Node\.js records were retrieved/, fact: 'm03Node' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '40 records with publisher', pattern: /`sources\/manifest\.json` holds (\d+) records with publisher/, fact: 'sources' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '40 source records', pattern: /lists the (\d+) source records/, fact: 'sources' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '7 licence records', pattern: /source records and (\d+) licence records/, fact: 'licences' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'ten module 03 records', pattern: /corpus comparison of the (\w+) module 03 records/, fact: 'm03Sources' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'eight TypeScript records in module 03', pattern: /module 03 records \((\w+) TypeScript/, fact: 'm03TypeScript' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'two Node.js records in module 03', pattern: /TypeScript and (\w+) Node\.js\)/, fact: 'm03Node' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'seven EX-002 drafts', pattern: /(\w+) are `EX-002` drafts and one is/, fact: 'ex002Lessons' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'one EX-003/EX-004 draft', pattern: /`EX-002` drafts and (\w+) is `EX-003`/, fact: 'ex003Lessons' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '48 references', pattern: /specific sections \((\d+) references\)/, fact: 'references' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'eight draft lessons', pattern: /(\w+) draft lessons carry both languages/, fact: 'lessons' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '40 records in G24.12', pattern: /The manifest holds (\d+) records:/, fact: 'sources' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '16 GNU records', pattern: /records: (\d+) GNU shell records/, fact: 'gnuSources' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '11 npm records', pattern: /, (\d+) npm documentation records/, fact: 'npmSources' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '8 TypeScript records', pattern: /, (\d+) TypeScript records,/, fact: 'typeScriptSources' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'Node.js records', pattern: /(\d+) Node\.js records and 1 Wikimedia record/, fact: 'nodeSources' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'Wikimedia record', pattern: /Node\.js records and (\d+) Wikimedia record/, fact: 'wikimediaSources' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'eight lessons are drafts', pattern: /the (\w+) lessons are drafts/, fact: 'lessons' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'modules in the registry', pattern: /covers all (\d+) modules:/, fact: 'conceptModules' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '13 reviewed concepts', pattern: /(\d+) reviewed concepts with assessed items/, fact: 'reviewedConcepts' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '78 planned concepts', pattern: /(\d+) planned concepts with a target module/, fact: 'plannedConcepts' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'eight lessons carry practice', pattern: /(\w+) lessons carry a small practice set/, fact: 'lessons' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '40 records with licences', pattern: /holds (\d+) records with licences and hashes/, fact: 'sources' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '20 learner-facing items', pattern: /covered all (\d+) learner-facing items/, fact: 'inventoryEntries' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: '48 references in the closing note', pattern: /are pending drafts with (\d+) source references/, fact: 'references' },

  { file: 'docs/REQUIREMENTS.md', label: '40 records in R-J03', pattern: /holds every field for (\d+) records/, fact: 'sources' },
  { file: 'docs/REQUIREMENTS.md', label: '46 snapshot files', pattern: /(\d+) snapshot files hold/, fact: 'snapshotFiles' },
  { file: 'docs/REQUIREMENTS.md', label: '38 source snapshots', pattern: /snapshot files hold (\d+) source snapshots/, fact: 'sourceSnapshots' },
  { file: 'docs/REQUIREMENTS.md', label: '40 records in R-J04', pattern: /source snapshots for (\d+) records/, fact: 'sources' },
  { file: 'docs/REQUIREMENTS.md', label: 'seven licence evidence files', pattern: /records, (\w+) licence evidence files/, fact: 'licenceEvidence' },
  { file: 'docs/REQUIREMENTS.md', label: 'one API licence record', pattern: /and (\w+) GitHub API licence record/, fact: 'apiLicenceRecords' },
  { file: 'docs/REQUIREMENTS.md', label: 'eight authored lessons', pattern: /all (\w+) authored lessons record/, fact: 'lessons' },
  { file: 'docs/REQUIREMENTS.md', label: 'seven EX-002 drafts', pattern: /; (\w+) are `EX-002` drafts/, fact: 'ex002Lessons' },
  { file: 'docs/REQUIREMENTS.md', label: 'one EX-003/EX-004 draft', pattern: /and (\w+) is `EX-003`\/`EX-004`/, fact: 'ex003Lessons' },
  { file: 'docs/REQUIREMENTS.md', label: '13 reviewed concepts in R-O01', pattern: /with (\d+) reviewed and \d+ planned concepts/, fact: 'reviewedConcepts' },
  { file: 'docs/REQUIREMENTS.md', label: '78 planned concepts in R-O01', pattern: /reviewed and (\d+) planned concepts/, fact: 'plannedConcepts' },
  { file: 'docs/REQUIREMENTS.md', label: 'eight lessons in R-Q01', pattern: /NOT STARTED: (\w+) lessons carry a small practice set/, fact: 'lessons' },
  { file: 'docs/REQUIREMENTS.md', label: '13 reviewed concepts in R-Q03', pattern: /PARTIAL: (\d+) reviewed concepts have assessed items/, fact: 'reviewedConcepts' },
  { file: 'docs/REQUIREMENTS.md', label: '78 planned concepts in R-Q03', pattern: /(\d+) planned concepts do not/, fact: 'plannedConcepts' },
  { file: 'docs/REQUIREMENTS.md', label: '8 lessons in R-V02', pattern: /covers the (\d+) lessons, the glossary/, fact: 'lessons' },
  { file: 'docs/REQUIREMENTS.md', label: '20 items in R-V03', pattern: /passed all (\d+) learner-facing items/, fact: 'inventoryEntries' },
  { file: 'docs/REQUIREMENTS.md', label: '40 records in R-V10', pattern: /(\d+) source records and provenance checks pass/, fact: 'sources' },
  { file: 'docs/REQUIREMENTS.md', label: '20 items in R-V13', pattern: /passed all (\d+) learner-facing items with no material defect/, fact: 'inventoryEntries' },

  { file: 'docs/OPEN-ITEMS.md', label: 'eight lessons in OI-004', pattern: /applied to (\w+) lessons only/, fact: 'lessons' },
  { file: 'docs/OPEN-ITEMS.md', label: 'draft lessons', pattern: /covers the (\d+) draft lessons, \d+ glossary terms/, fact: 'inventoryLesson' },
  { file: 'docs/OPEN-ITEMS.md', label: 'glossary terms', pattern: /covers the \d+ draft lessons, (\d+) glossary terms/, fact: 'inventoryGlossary' },
  { file: 'docs/OPEN-ITEMS.md', label: 'interface dictionaries', pattern: /(\d+) interface dictionaries, the Excel track and \d+ caption/, fact: 'inventoryUi' },
  { file: 'docs/OPEN-ITEMS.md', label: 'caption', pattern: /interface dictionaries, the Excel track and (\d+) caption/, fact: 'inventoryCaption' },
  { file: 'docs/OPEN-ITEMS.md', label: '39 modules with no content', pattern: /(\d+) of (\d+) modules have no content/, group: 1, fact: 'emptyModules' },
  { file: 'docs/OPEN-ITEMS.md', label: '43 modules', pattern: /(\d+) of (\d+) modules have no content/, group: 2, fact: 'modules' },
  { file: 'docs/OPEN-ITEMS.md', label: '13 M02 source records', pattern: /written with (\d+) cited source records/, fact: 'm02Sources' },
  { file: 'docs/OPEN-ITEMS.md', label: '10 M03 source records', pattern: /written with (\d+) cited records/, fact: 'm03Sources' },

  { file: 'docs/PEDAGOGICAL-EDITORIAL-AUDIT.md', label: '20 inventory rows', pattern: /inventory now holds (\d+) rows/, fact: 'inventoryEntries' },
  { file: 'docs/PEDAGOGICAL-EDITORIAL-AUDIT.md', label: '20 reviewed rows', pattern: /rows: (\d+) `reviewed`/, fact: 'reviewedEntries' },
  { file: 'docs/PEDAGOGICAL-EDITORIAL-AUDIT.md', label: '0 blocked rows', pattern: /`reviewed`, (\d+) `blocked`/, fact: 'blockedEntries' },
  { file: 'docs/PEDAGOGICAL-EDITORIAL-AUDIT.md', label: '0 not-reviewed rows', pattern: /`blocked`, (\d+) `not-reviewed`/, fact: 'notReviewedEntries' },
  { file: 'docs/PEDAGOGICAL-EDITORIAL-AUDIT.md', label: '40 source records', pattern: /Provenance now has (\d+) source records/, fact: 'sources' },
  { file: 'docs/PEDAGOGICAL-EDITORIAL-AUDIT.md', label: '48 references', pattern: /now has \d+ source records and (\d+) references/, fact: 'references' },
  { file: 'docs/PEDAGOGICAL-EDITORIAL-AUDIT.md', label: 'ten module 03 records', pattern: /Module 03 added (\w+) records/, fact: 'm03Sources' },

  { file: 'docs/CURRICULUM-COVERAGE.md', label: '43 course modules', pattern: /(\d+) course modules/, fact: 'modules' },
  { file: 'docs/CURRICULUM-COVERAGE.md', label: '43 core modules', pattern: /(\d+) core modules/, fact: 'modules' },

  { file: 'docs/ACCEPTANCE-GATES.md', label: 'GNU manual sections', pattern: /cite (\d+) GNU manual sections/, fact: 'gnuSources' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'draft lessons', pattern: /the (\d+) draft lessons/, fact: 'lessons' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'lessons in the hint row', pattern: /The (\w+) lessons have no hint field/, fact: 'lessons' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'lessons with reviews', pattern: /all (\w+) lessons passed separate-agent/, fact: 'lessons' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'modules with no content', pattern: /(\d+) modules have no content/, fact: 'emptyModules' },
  { file: 'docs/ACCEPTANCE-GATES.md', label: 'learner-facing items', pattern: /[Aa]ll (\d+) (?:learner-facing )?items/, fact: 'inventoryEntries' },

  { file: 'docs/PROVENANCE.md', label: 'lessons with reviews', pattern: /All (\w+) lessons have a separate-agent/, fact: 'lessons' },

  { file: 'docs/REQUIREMENTS.md', label: 'modules with no content', pattern: /(\d+) modules have no content/, fact: 'emptyModules' },
  { file: 'docs/REQUIREMENTS.md', label: 'learner-facing items', pattern: /[Aa]ll (\d+) (?:learner-facing )?items/, fact: 'inventoryEntries' },

  { file: 'docs/OPEN-ITEMS.md', label: 'reviewed items', pattern: /[Aa]ll (\d+) items/, fact: 'reviewedEntries' },

  { file: 'docs/CONTENT-SCHEMA.md', label: 'modules in the registry', pattern: /registry now covers all (\d+) modules:/, fact: 'conceptModules' },
  { file: 'docs/CONTENT-SCHEMA.md', label: 'reviewed concepts', pattern: /(\d+) concepts are reviewed and \d+ are planned/, fact: 'reviewedConcepts' },
  { file: 'docs/CONTENT-SCHEMA.md', label: 'planned concepts', pattern: /reviewed and (\d+) are planned/, fact: 'plannedConcepts' },

  { file: 'docs/OI-049-PLAN.md', label: 'M02 records', pattern: /All (\w+) records were retrieved/, fact: 'm02Sources' },
  { file: 'docs/OI-049-PLAN.md', label: 'M03 source records', pattern: /the (\w+) source records, the (\w+) licence evidence files/, group: 1, fact: 'm03Sources' },
  { file: 'docs/OI-049-PLAN.md', label: 'M03 licence evidence', pattern: /the (\w+) source records, the (\w+) licence evidence files/, group: 2, fact: 'm03Licences' },
  { file: 'docs/OI-049-PLAN.md', label: 'M02 records in the work order', pattern: /Done 2026-12-12: (\w+) records, \w+ licence records/, fact: 'm02Sources' },
  { file: 'docs/OI-049-PLAN.md', label: 'M03 records in the work order', pattern: /Written 2026-12-12: (\w+) records and (\w+) licence evidence files/, group: 1, fact: 'm03Sources' },
  { file: 'docs/OI-049-PLAN.md', label: 'M03 licences in the work order', pattern: /Written 2026-12-12: (\w+) records and (\w+) licence evidence files/, group: 2, fact: 'm03Licences' },

  { file: 'docs/TEST-PLAN.md', label: 'lesson 1.1 references', pattern: /the (\w+) references of lesson 1.1/, fact: 'm01l1References' },
];

const failures = [];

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

const unused = manifest.sources.filter((source) => !uniqueRefs.has(source.id)).map((source) => source.id);
if (unused.length > 0) {
  failures.push(`Manifest records that no lesson cites: ${unused.join(', ')}.`);
}

const licenceIds = new Set(manifest.licenses.map((licence) => licence.id));
const badLicences = manifest.sources.filter((source) => !licenceIds.has(source.license));
if (badLicences.length > 0) {
  failures.push(`Manifest records with an unknown licence: ${badLicences.map((source) => source.id).join(', ')}.`);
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
  failures.push(`Inventory kinds add up to ${kindTotal}, but the file holds ${inventory.entries.length} rows.`);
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

const docs = new Map();
for (const file of DOCS) {
  try {
    docs.set(file, readFileSync(path.join(root, file), 'utf8'));
  } catch {
    failures.push(`${file}: listed for the check but cannot be read.`);
  }
}

const report = checkDocCountClaims(docs, facts, CLAIMS);
failures.push(...report.failures);

console.log(
  `Facts: ${facts.sources} sources, ${facts.licences} licences, ${facts.references} references, ` +
    `${facts.lessons} lessons, ${facts.inventoryEntries} inventory rows (${facts.reviewedEntries} reviewed), ` +
    `${facts.reviewedConcepts} reviewed and ${facts.plannedConcepts} planned concepts in ${facts.modules} modules.`,
);
console.log(
  `Module 03: ${facts.m03Sources} records (${facts.m03TypeScript} TypeScript, ${facts.m03Node} Node.js) ` +
    `on ${facts.m03Pages} pages. Module 02: ${facts.m02Sources} records on ${facts.m02Pages} pages.`,
);
console.log(`Docs checked: ${docs.size}. Count claims: ${CLAIMS.length}. Values checked: ${report.checked}.`);

if (failures.length > 0) {
  console.error(`Count problems (${failures.length}):`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error('Fix the document, or update the claim list when a sentence moved.');
  process.exit(1);
}

console.log('Every checked count agrees with the manifest, the inventory and the curriculum.');
