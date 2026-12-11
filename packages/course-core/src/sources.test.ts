import { describe, expect, it } from 'vitest';
import {
  groupSourcesByDocument,
  parseSourceManifest,
  resolveSourceRefs,
  type SourceRecord,
} from './sources.ts';

const record = (overrides: Partial<Record<string, unknown>> = {}): Record<string, unknown> => ({
  id: 'SRC-BASH-PROMPT',
  publisher: 'Free Software Foundation',
  title: 'Bash Reference Manual',
  version: 'Edition 5.3',
  url: 'https://www.gnu.org/software/bash/manual/html_node/Controlling-the-Prompt.html',
  section: '6.9 Controlling the Prompt',
  anchor: 'Controlling-the-Prompt.html',
  retrievedAt: '2026-12-10',
  via: 'official-site',
  snapshotUrl: 'https://www.gnu.org/software/bash/manual/html_node/Controlling-the-Prompt.html',
  snapshot: 'sources/snapshots/bash-prompt.html',
  sha256: '198c86a0374ac3bd2a5b88d248d7e7a3d94b93102553047e97667d10c69c584e',
  method: 'curl -L --compressed; the HTML response is stored unchanged',
  license: 'GFDL-1.3',
  attribution: 'Free Software Foundation, Inc. Published under the GNU Free Documentation License 1.3.',
  concepts: ['shell-prompt'],
  excerpt: 'In addition, the following table describes the special characters.',
  revision: null,
  ...overrides,
});

const manifest = (sources: readonly unknown[] = [record()]): unknown => ({
  schemaVersion: 1,
  updatedAt: '2026-12-10',
  note: 'Test manifest.',
  licenses: [
    {
      id: 'GFDL-1.3',
      name: 'GNU Free Documentation License 1.3',
      url: 'https://www.gnu.org/licenses/fdl-1.3.html',
      redistribution: 'permitted-with-notice',
      evidence: 'sources/snapshots/license-gfdl-1.3.html',
      sha256: 'c9cf0ba21098efad8cf6517041dd598d96a8d2da95c176b513e0feaa065203c8',
    },
  ],
  sources,
});

const problemsFor = (value: unknown): readonly string[] => parseSourceManifest(value).problems;

describe('source manifest', () => {
  it('accepts a complete record and returns it typed', () => {
    const result = parseSourceManifest(manifest());
    expect(result.problems).toEqual([]);
    expect(result.manifest?.sources[0]?.id).toBe('SRC-BASH-PROMPT');
    expect(result.manifest?.licenses[0]?.redistribution).toBe('permitted-with-notice');
  });

  it('rejects a record with no excerpt', () => {
    expect(problemsFor(manifest([record({ excerpt: '  ' })]))).toContainEqual(
      expect.stringContaining('excerpt is required'),
    );
  });

  it('rejects a licence that no licence record defines', () => {
    expect(problemsFor(manifest([record({ license: 'MIT' })]))).toContainEqual(
      expect.stringContaining('licence MIT is not in licenses'),
    );
  });

  it('rejects a duplicate source id', () => {
    const problems = problemsFor(manifest([record(), record({ section: 'Other' })]));
    expect(problems).toContainEqual(expect.stringContaining('id is used twice'));
  });

  it('rejects an archive copy with no revision', () => {
    expect(problemsFor(manifest([record({ via: 'web-archive' })]))).toContainEqual(
      expect.stringContaining('needs its wayback revision'),
    );
  });

  it('rejects an excerpt longer than the limit', () => {
    expect(problemsFor(manifest([record({ excerpt: 'x'.repeat(1201) })]))).toContainEqual(
      expect.stringContaining('longer than 1200'),
    );
  });

  it('returns no manifest when any record has a problem', () => {
    expect(parseSourceManifest(manifest([record({ url: 'http://example.com' })])).manifest).toBeNull();
  });

  it('joins a lesson reference to its record', () => {
    const source = record() as unknown as SourceRecord;
    const [resolved] = resolveSourceRefs(
      [{ sourceId: 'SRC-BASH-PROMPT', locator: '6.9 Controlling the Prompt', supportedClaim: 'Claim.' }],
      [source],
    );
    expect(resolved?.source?.section).toBe('6.9 Controlling the Prompt');
  });

  it('keeps a reference whose id the manifest does not hold', () => {
    const [resolved] = resolveSourceRefs(
      [{ sourceId: 'SRC-MISSING', locator: 'x', supportedClaim: 'Claim.' }],
      [record() as unknown as SourceRecord],
    );
    expect(resolved?.source).toBeNull();
    expect(resolved?.supportedClaim).toBe('Claim.');
  });

  it('groups records by document and keeps a later edition apart', () => {
    const sources = [
      record(),
      record({ id: 'SRC-BASH-TILDE', section: '3.5.2 Tilde Expansion' }),
      record({ id: 'SRC-COREUTILS-LS', title: 'GNU Coreutils manual', version: 'GNU Coreutils 9.5' }),
      record({ id: 'SRC-COREUTILS-CP', title: 'GNU Coreutils manual', version: 'GNU Coreutils 9.9' }),
    ] as unknown as readonly SourceRecord[];
    const groups = groupSourcesByDocument(sources);

    expect(groups.map((group) => [group.title, group.version, group.sources.length])).toEqual([
      ['Bash Reference Manual', 'Edition 5.3', 2],
      ['GNU Coreutils manual', 'GNU Coreutils 9.5', 1],
      ['GNU Coreutils manual', 'GNU Coreutils 9.9', 1],
    ]);
  });
});
