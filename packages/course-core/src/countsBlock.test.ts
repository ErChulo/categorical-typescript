import { describe, expect, it } from 'vitest';
import {
  COUNTS_BLOCK_END,
  COUNTS_BLOCK_START,
  replaceCountsBlock,
  renderCountsBlock,
  type CountsFacts,
} from './countsBlock';

const facts: CountsFacts = {
  sources: 40,
  licences: 7,
  references: 48,
  lessons: 8,
  modules: 43,
  emptyModules: 39,
  inventoryEntries: 20,
  reviewedEntries: 20,
  blockedEntries: 0,
  notReviewedEntries: 0,
  inventoryLesson: 8,
  inventoryGlossary: 8,
  inventoryUi: 2,
  inventoryExcel: 1,
  inventoryCaption: 1,
  reviewedConcepts: 13,
  plannedConcepts: 78,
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
  gnuSources: 16,
  npmSources: 11,
  typeScriptSources: 8,
  nodeSources: 4,
  wikimediaSources: 1,
  snapshotFiles: 46,
  sourceSnapshots: 38,
  licenceEvidence: 7,
  apiLicenceRecords: 1,
  ex002Lessons: 7,
  ex003Lessons: 1,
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
    expect(block).toContain('| Modules with no content | 39 |');
    expect(block).toContain('| Source records | 40 |');
    expect(block).toContain('| Reviewed concepts | 13 |');
    expect(block).toContain('| Planned concepts | 78 |');
    expect(block).toContain('| Captions | 1 |');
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
