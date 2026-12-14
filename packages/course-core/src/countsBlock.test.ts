import { describe, expect, it } from 'vitest';
import {
  COUNTS_BLOCK_END,
  COUNTS_BLOCK_START,
  replaceCountsBlock,
  renderCountsBlock,
  type CountsFacts,
} from './countsBlock';

const facts: CountsFacts = {
  sources: 58,
  licences: 10,
  references: 71,
  lessons: 14,
  modules: 43,
  emptyModules: 36,
  inventoryEntries: 26,
  reviewedEntries: 26,
  blockedEntries: 0,
  notReviewedEntries: 0,
  inventoryLesson: 14,
  inventoryGlossary: 8,
  inventoryUi: 2,
  inventoryExcel: 1,
  inventoryCaption: 1,
  reviewedConcepts: 19,
  plannedConcepts: 72,
  conceptModules: 43,
  m01l1References: 9,
  m02Sources: 13,
  m02Pages: 11,
  m02Licences: 2,
  m03Sources: 10,
  m03Pages: 10,
  m03Licences: 2,
  m03TypeScript: 8,
  m03TypeScriptPages: 8,
  m03Node: 2,
  m03NodePages: 2,
  m04Sources: 12,
  m04Pages: 11,
  m04Licences: 4,
  gnuSources: 16,
  npmSources: 11,
  typeScriptSources: 11,
  nodeSources: 8,
  gitSources: 5,
  wikimediaSources: 1,
  calgarySources: 3,
  arxivSources: 1,
  mozillaSources: 2,
  milewskiSources: 0,
  snapshotFiles: 66,
  sourceSnapshots: 55,
  licenceEvidence: 10,
  apiLicenceRecords: 1,
  ex002Lessons: 9,
  ex003Lessons: 5,
};

const document = `# Current state

Text before.

${COUNTS_BLOCK_START}
old block
${COUNTS_BLOCK_END}

Text after.
`;

describe('replaceCountsBlock', () => {
  it('writes the block between the markers and keeps the text around it', () => {
    const next = replaceCountsBlock(document, 'new block');

    expect(next).toBe(`# Current state

Text before.

${COUNTS_BLOCK_START}
new block
${COUNTS_BLOCK_END}

Text after.
`);
  });

  it('gives the same text when the block is written again', () => {
    const once = replaceCountsBlock(document, 'new block');
    const twice = replaceCountsBlock(once, 'new block');

    expect(twice).toBe(once);
  });

  it('drops white space around the rendered block', () => {
    const next = replaceCountsBlock(document, '\n  new block  \n\n');

    expect(next).toContain(`${COUNTS_BLOCK_START}\nnew block\n${COUNTS_BLOCK_END}`);
  });

  it('fails when the start marker is absent', () => {
    const broken = document.replace(COUNTS_BLOCK_START, '');

    expect(() => replaceCountsBlock(broken, 'new block')).toThrow(/no <!-- counts:start -->/);
  });

  it('fails when the end marker is absent', () => {
    const broken = document.replace(COUNTS_BLOCK_END, '');

    expect(() => replaceCountsBlock(broken, 'new block')).toThrow(/no <!-- counts:end -->/);
  });

  it('fails when a marker appears twice', () => {
    const broken = `${document}\n${COUNTS_BLOCK_START}\n`;

    expect(() => replaceCountsBlock(broken, 'new block')).toThrow(
      /more than one <!-- counts:start -->/,
    );
  });

  it('fails when the markers are in the wrong order', () => {
    const broken = `${COUNTS_BLOCK_END}\nold\n${COUNTS_BLOCK_START}`;

    expect(() => replaceCountsBlock(broken, 'new block')).toThrow(/wrong order/);
  });
});

describe('renderCountsBlock', () => {
  it('renders each fact in its own row', () => {
    const block = renderCountsBlock(facts);

    expect(block).toContain('| Curriculum modules | 43 |');
    expect(block).toContain('| Modules with no content | 36 |');
    expect(block).toContain('| Source records | 58 |');
    expect(block).toContain('| Reviewed concepts | 19 |');
    expect(block).toContain('| Planned concepts | 72 |');
    expect(block).toContain('| Reviewed | 26 |');
    expect(block).toContain('| Not reviewed | 0 |');
    expect(block).toContain('| Captions | 1 |');
    expect(block).toContain('| Git project (manual pages) | 5 |');
    expect(block).toContain('| University of Calgary (forall x: Calgary) | 3 |');
    expect(block).toContain('| Mozilla (MDN) | 2 |');
    expect(block).toContain('| arXiv | 1 |');
    expect(block).toContain('| Bartosz Milewski | 0 |');
    expect(block).toContain('| Module 04 | 12 | 11 | 4 |');
  });

  it('uses the page facts, not the record counts, in the module rows', () => {
    const block = renderCountsBlock({ ...facts, m03Node: 3, m03NodePages: 2 });

    expect(block).toContain('| OpenJS Foundation (Node.js) | 3 | 2 |');
    expect(block).not.toContain('| OpenJS Foundation (Node.js) | 3 | 3 |');
  });

  it('renders the module 02 records on their own page count', () => {
    const block = renderCountsBlock({ ...facts, m02Sources: 14, m02Pages: 11 });

    expect(block).toContain('| Module 02 | 14 | 11 | 2 |');
  });
});
