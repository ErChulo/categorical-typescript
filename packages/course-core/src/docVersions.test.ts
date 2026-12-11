import { describe, expect, it } from 'vitest';
import {
  describeVersionMismatches,
  findVersionClaims,
  findVersionMismatches,
} from './docVersions.js';

const expected = { typescript: '7.0.2', lessonSchema: '3' };

describe('doc version claims', () => {
  it('finds every current-state form of the pin', () => {
    const text = [
      '`typescript: "7.0.2"` with no `^` or `~` in the root.',
      '{"typescript": "7.0.2"}',
      'package `typescript@7.0.2` exports no browser compiler API.',
      'Target and installed compiler: TypeScript 7.0.2.',
      '| TypeScript | 7.0.2 | tested |',
    ].join('\n');

    const claims = findVersionClaims(text);
    expect(claims.map((claim) => [claim.line, claim.kind, claim.found])).toEqual([
      [1, 'typescript', '7.0.2'],
      [2, 'typescript', '7.0.2'],
      [3, 'typescript', '7.0.2'],
      [4, 'typescript', '7.0.2'],
      [5, 'typescript', '7.0.2'],
    ]);
  });

  it('finds the lesson schema forms', () => {
    const text = [
      'Lesson schema v3 requires `version` in every file.',
      '  src/content/  lesson JSON (schema v3), loader',
      '## Document, version 3',
    ].join('\n');

    expect(findVersionClaims(text).map((claim) => claim.found)).toEqual(['3', '3', '3']);
    expect(findVersionClaims(text).every((claim) => claim.kind === 'lesson-schema')).toBe(true);
  });

  it('ignores history and partial releases', () => {
    const text = [
      'a real 5.9.3 to 7.0.2 upgrade ran every check',
      'TypeScript 7.1 is at release candidate (2026-12-04).',
      'The 7.0 announcement (2026-07-08) was read.',
      'schema v1 with `courseRevision`',
    ].join('\n');

    expect(findVersionClaims(text)).toEqual([]);
  });

  it('passes when every claim agrees with the expected version', () => {
    const claims = findVersionClaims('`typescript: "7.0.2"`\nLesson schema v3');
    expect(findVersionMismatches(claims, expected)).toEqual([]);
  });

  it('reports a stale pin with its line and both versions', () => {
    const claims = findVersionClaims('intro\n`typescript: "5.9.3"`');
    const report = describeVersionMismatches('docs/ACCEPTANCE-GATES.md', findVersionMismatches(claims, expected));
    expect(report).toEqual(['docs/ACCEPTANCE-GATES.md:2: TypeScript 5.9.3 disagrees with 7.0.2']);
  });

  it('reports a stale lesson schema claim', () => {
    const claims = findVersionClaims('Lesson schema v2 requires `version`.');
    const report = describeVersionMismatches('docs/ARCHITECTURE.md', findVersionMismatches(claims, expected));
    expect(report).toEqual(['docs/ARCHITECTURE.md:1: lesson schema 2 disagrees with 3']);
  });

  it('reports every mismatch in line order', () => {
    const claims = findVersionClaims('TypeScript 5.9.3\nLesson schema v2\n| TypeScript | 6.0.0 |');
    const mismatches = findVersionMismatches(claims, expected);
    expect(mismatches.map((item) => item.claim.line)).toEqual([1, 2, 3]);
    expect(mismatches.map((item) => item.expected)).toEqual(['7.0.2', '3', '7.0.2']);
  });

  it('returns no claims for a text without versions', () => {
    expect(findVersionClaims('No version is stated here.')).toEqual([]);
  });
});
