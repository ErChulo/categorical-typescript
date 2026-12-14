/**
 * The generated counts block in `docs/CURRENT-STATE.md`.
 *
 * The block sits between two markers. One command writes it and the check compares the committed
 * text with a fresh render. Each marker may appear once, so a stray copy cannot hide a stale block.
 * The helpers are pure: the caller reads the files and builds the facts.
 */

export const COUNTS_BLOCK_START = '<!-- counts:start -->';
export const COUNTS_BLOCK_END = '<!-- counts:end -->';

/** Every number in the block. The facts loader in `scripts/lib/` fills this shape. */
export interface CountsFacts {
  readonly sources: number;
  readonly licences: number;
  readonly references: number;
  readonly lessons: number;
  readonly modules: number;
  readonly emptyModules: number;
  readonly inventoryEntries: number;
  readonly reviewedEntries: number;
  readonly blockedEntries: number;
  readonly notReviewedEntries: number;
  readonly inventoryLesson: number;
  readonly inventoryGlossary: number;
  readonly inventoryUi: number;
  readonly inventoryExcel: number;
  readonly inventoryCaption: number;
  readonly reviewedConcepts: number;
  readonly plannedConcepts: number;
  readonly conceptModules: number;
  readonly m01l1References: number;
  readonly m02Sources: number;
  readonly m02Pages: number;
  readonly m02Licences: number;
  readonly m03Sources: number;
  readonly m03Pages: number;
  readonly m03Licences: number;
  readonly m03TypeScript: number;
  readonly m03TypeScriptPages: number;
  readonly m03Node: number;
  readonly m03NodePages: number;
  readonly m04Sources: number;
  readonly m04Pages: number;
  readonly m04Licences: number;
  readonly gnuSources: number;
  readonly npmSources: number;
  readonly typeScriptSources: number;
  readonly nodeSources: number;
  readonly gitSources: number;
  readonly wikimediaSources: number;
  readonly calgarySources: number;
  readonly arxivSources: number;
  readonly mozillaSources: number;
  readonly milewskiSources: number;
  readonly snapshotFiles: number;
  readonly sourceSnapshots: number;
  readonly licenceEvidence: number;
  readonly apiLicenceRecords: number;
  readonly ex002Lessons: number;
  readonly ex003Lessons: number;
}

/** Return the only index of a marker, or throw a message that names the problem. */
function markerIndex(document: string, marker: string): number {
  const first = document.indexOf(marker);
  if (first < 0) throw new Error(`the document has no ${marker} marker`);
  if (document.indexOf(marker, first + marker.length) >= 0) {
    throw new Error(`the document has more than one ${marker} marker`);
  }
  return first;
}

/**
 * Put a rendered block between the markers and keep every byte outside them. The block loses
 * leading and trailing white space, so a render and a re-render give the same text.
 */
export function replaceCountsBlock(document: string, block: string): string {
  const start = markerIndex(document, COUNTS_BLOCK_START);
  const end = markerIndex(document, COUNTS_BLOCK_END);
  if (end < start) throw new Error('the counts block markers are in the wrong order');
  const before = document.slice(0, start + COUNTS_BLOCK_START.length);
  const after = document.slice(end);
  return `${before}\n${block.trim()}\n${after}`;
}

type Cell = string | number;
const table = (
  headers: readonly string[],
  rules: readonly string[],
  rows: readonly (readonly Cell[])[],
): string =>
  [
    `| ${headers.join(' | ')} |`,
    `| ${rules.join(' | ')} |`,
    ...rows.map((row) => `| ${row.join(' | ')} |`),
  ].join('\n');

/** Render the block between the markers. Each row reads one fact, so a wrong fact stays visible. */
export function renderCountsBlock(facts: CountsFacts): string {
  return [
    '## Content',
    '',
    table(['Measure', 'Value'], ['---', '---:'], [
      ['Curriculum modules', facts.modules],
      ['Modules with no content', facts.emptyModules],
      ['Authored lessons', facts.lessons],
      ['Source references in lessons', facts.references],
    ]),
    '',
    '## Source records',
    '',
    table(['Measure', 'Value'], ['---', '---:'], [
      ['Source records', facts.sources],
      ['Licences', facts.licences],
      ['Snapshot files', facts.snapshotFiles],
      ['Source snapshots', facts.sourceSnapshots],
      ['Licence evidence files', facts.licenceEvidence],
      ['GitHub API licence records', facts.apiLicenceRecords],
    ]),
    '',
    table(['Publisher', 'Source records'], ['---', '---:'], [
      ['Free Software Foundation (GNU manuals)', facts.gnuSources],
      ['npm, Inc.', facts.npmSources],
      ['Microsoft (TypeScript)', facts.typeScriptSources],
      ['OpenJS Foundation (Node.js)', facts.nodeSources],
      ['Git project (manual pages)', facts.gitSources],
      ['Wikimedia Foundation', facts.wikimediaSources],
      ['University of Calgary (forall x: Calgary)', facts.calgarySources],
      ['Mozilla (MDN)', facts.mozillaSources],
      ['arXiv', facts.arxivSources],
      ['Bartosz Milewski', facts.milewskiSources],
    ]),
    '',
    '## Module evidence',
    '',
    table(
      ['Module', 'Source records', 'Pages', 'Licence ids'],
      ['---', '---:', '---:', '---:'],
      [
        ['Module 02', facts.m02Sources, facts.m02Pages, facts.m02Licences],
        ['Module 03', facts.m03Sources, facts.m03Pages, facts.m03Licences],
        ['Module 04', facts.m04Sources, facts.m04Pages, facts.m04Licences],
      ],
    ),
    '',
    table(['Module 03 records by publisher', 'Records', 'Pages'], ['---', '---:', '---:'], [
      ['Microsoft (TypeScript)', facts.m03TypeScript, facts.m03TypeScriptPages],
      ['OpenJS Foundation (Node.js)', facts.m03Node, facts.m03NodePages],
    ]),
    '',
    '## Editorial inventory',
    '',
    table(['Measure', 'Value'], ['---', '---:'], [
      ['Rows', facts.inventoryEntries],
      ['Reviewed', facts.reviewedEntries],
      ['Blocked', facts.blockedEntries],
      ['Not reviewed', facts.notReviewedEntries],
    ]),
    '',
    table(['Kind', 'Rows'], ['---', '---:'], [
      ['Lessons', facts.inventoryLesson],
      ['Glossary terms', facts.inventoryGlossary],
      ['Interface dictionaries', facts.inventoryUi],
      ['Excel track', facts.inventoryExcel],
      ['Captions', facts.inventoryCaption],
    ]),
    '',
    '## Concepts',
    '',
    table(['Measure', 'Value'], ['---', '---:'], [
      ['Reviewed concepts', facts.reviewedConcepts],
      ['Planned concepts', facts.plannedConcepts],
      ['Modules with a concept record', facts.conceptModules],
    ]),
    '',
    '## Provenance classes',
    '',
    table(['Measure', 'Value'], ['---', '---:'], [
      ['Lessons classified `EX-002`', facts.ex002Lessons],
      ['Lessons classified `EX-003` or `EX-004`', facts.ex003Lessons],
      ['References in lesson 1.1', facts.m01l1References],
    ]),
  ].join('\n');
}
