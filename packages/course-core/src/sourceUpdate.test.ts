import { describe, expect, it } from 'vitest';
import { compareVersions } from './version.ts';
import { buildSourceUpdateReport, sourceUpdateSteps } from './sourceUpdate.js';
import type { SourceUpdateInput } from './sourceUpdate.js';

const input: SourceUpdateInput = {
  currentVersion: '7.0.2',
  nextVersion: '7.1.0',
  generatedAt: '2026-12-10T21:00:00.000Z',
  features: [
    { id: 'annotations', feature: 'Type annotations', introducedIn: '1.0', chapter: 'M06', status: 'used' },
    { id: 'const-widening', feature: 'Const widening', introducedIn: '7.1', chapter: null, status: 'planned' },
    { id: 'interfaces', feature: 'Interfaces', introducedIn: '1.0', chapter: 'M06', status: 'planned' },
  ],
  lessons: [
    { id: 'M01.L1', minimum: '7.0.2', features: [], compatibility: 'compatible' },
    { id: 'M06.L1', minimum: '7.0.2', features: ['annotations'], compatibility: 'compatible' },
  ],
  sources: [
    {
      id: 'SRC-BASH-PROMPT',
      title: 'Bash Reference Manual',
      publisher: 'Free Software Foundation',
      version: 'Edition 5.3',
      concepts: ['shell-prompt'],
    },
  ],
};

describe('buildSourceUpdateReport', () => {
  it('treats a newer release as an upgrade candidate', () => {
    const report = buildSourceUpdateReport(input);
    expect(report.isUpgrade).toBe(true);
    expect(report.markdown).toContain('upgrade candidate');
  });

  it('does not call an older or equal release an upgrade', () => {
    expect(buildSourceUpdateReport({ ...input, nextVersion: '7.0.2' }).isUpgrade).toBe(false);
    expect(buildSourceUpdateReport({ ...input, nextVersion: '7.0.0' }).isUpgrade).toBe(false);
  });

  it('orders versions by number, not by text', () => {
    expect(buildSourceUpdateReport({ ...input, nextVersion: '7.10.0' }).isUpgrade).toBe(true);
    expect(buildSourceUpdateReport({ ...input, currentVersion: '7.10.0' }).isUpgrade).toBe(false);
  });

  it('lists a feature that is new in the release and a feature in use', () => {
    const report = buildSourceUpdateReport(input);
    expect(report.affectedFeatures).toEqual(['annotations', 'const-widening']);
  });

  it('leaves out a planned feature that the release does not introduce', () => {
    expect(buildSourceUpdateReport(input).affectedFeatures).not.toContain('interfaces');
  });

  it('names the lessons that use an affected feature', () => {
    expect(buildSourceUpdateReport(input).affectedLessons).toEqual(['M06.L1']);
  });

  it('says plainly that no TypeScript record exists when the manifest has none', () => {
    const report = buildSourceUpdateReport(input);
    expect(report.needsCorpusRecord).toBe(true);
    expect(report.typescriptSources).toEqual([]);
    expect(report.markdown).toContain('no corpus to compare');
  });

  it('finds TypeScript records by id prefix, title, publisher or version', () => {
    const report = buildSourceUpdateReport({
      ...input,
      sources: [
        ...input.sources,
        {
          id: 'SRC-TS-NOTES',
          title: 'Announcing TypeScript 7.1',
          publisher: 'Microsoft',
          version: '7.1',
          concepts: ['typescript'],
        },
        {
          id: 'SRC-TS-STRICT',
          title: 'strict',
          publisher: 'Microsoft',
          version: 'TypeScript 7.0.2 documentation',
          concepts: ['strict'],
        },
        {
          id: 'SRC-TS-FUNCTIONS',
          title: 'Handbook',
          publisher: 'Other',
          version: 'Edition 1',
          concepts: ['functions'],
        },
        {
          id: 'SRC-NODE-TEST',
          title: 'Test runner',
          publisher: 'OpenJS Foundation',
          version: 'Node.js v26.15.0 documentation',
          concepts: ['test-runner'],
        },
      ],
    });
    expect(report.needsCorpusRecord).toBe(false);
    expect(report.typescriptSources).toEqual([
      'SRC-TS-NOTES',
      'SRC-TS-STRICT',
      'SRC-TS-FUNCTIONS',
    ]);
    expect(report.markdown).toContain('The manifest names 3: SRC-TS-NOTES, SRC-TS-STRICT, SRC-TS-FUNCTIONS.');
  });

  it('carries every step, each unticked', () => {
    const report = buildSourceUpdateReport(input);
    expect(report.steps).toHaveLength(8);
    expect(report.steps).toEqual(sourceUpdateSteps('7.1.0'));
    const ticks = report.markdown.match(/- \[ \] /g) ?? [];
    expect(ticks).toHaveLength(8);
    expect(report.markdown).not.toContain('- [x]');
  });

  it('never claims that a step ran', () => {
    const report = buildSourceUpdateReport(input);
    expect(report.markdown).toContain('It read local files only');
    expect(report.markdown).toContain('It published nothing');
  });

  it('points a snapshot failure at the runbook', () => {
    expect(buildSourceUpdateReport(input).markdown).toContain('docs/SOURCE-UPDATE.md');
  });

  it('names the version and the date in the title', () => {
    const report = buildSourceUpdateReport(input);
    expect(report.markdown).toContain('# Source update for TypeScript 7.1.0');
    expect(report.markdown).toContain('2026-12-10T21:00:00.000Z');
  });
});

describe('the shared module', () => {
  it('orders versions the same way as compareVersions in version.ts', () => {
    const pairs: Array<[string, string]> = [
      ['7.0.2', '7.0.2'],
      ['7.0.3', '7.0.2'],
      ['7.0.2', '7.0.3'],
      ['7.10.0', '7.9.3'],
      ['7.9.3', '7.10.0'],
      ['5.9', '5.9.0'],
    ];
    for (const [a, b] of pairs) {
      const local = buildSourceUpdateReport({ ...input, currentVersion: b, nextVersion: a }).isUpgrade;
      const shared = compareVersions(a, b) > 0;
      expect(local).toBe(shared);
    }
  });
});
