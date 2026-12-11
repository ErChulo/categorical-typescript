import { describe, expect, it } from 'vitest';
import { SOURCE_GROUPS, SOURCE_LICENSES, SOURCE_META, SOURCE_PROBLEMS, SOURCE_SOURCES } from './sources.ts';

describe('sources panel data', () => {
  it('loads the manifest with no problem', () => {
    expect(SOURCE_PROBLEMS).toEqual([]);
    expect(SOURCE_META).not.toBeNull();
  });

  it('holds the 17 source records that the manifest lists', () => {
    expect(SOURCE_SOURCES).toHaveLength(17);
    expect(new Set(SOURCE_SOURCES.map((source) => source.id)).size).toBe(17);
  });

  it('resolves every licence id', () => {
    const ids = new Set(SOURCE_LICENSES.map((license) => license.id));
    for (const source of SOURCE_SOURCES) expect(ids.has(source.license)).toBe(true);
  });

  it('groups the records into the documents they came from', () => {
    const documents = SOURCE_GROUPS.map((group) => [group.title, group.version]);
    expect(documents).toEqual([
      ['Bash Reference Manual', 'Edition 5.3'],
      ['GNU Coreutils manual', 'GNU Coreutils 9.9'],
      ['GNU Coreutils manual', 'GNU Coreutils 9.5'],
      ['Function composition', 'Wikipedia, retrieved 2026-12-11'],
    ]);
    expect(SOURCE_GROUPS.reduce((total, group) => total + group.sources.length, 0)).toBe(17);
  });
});
