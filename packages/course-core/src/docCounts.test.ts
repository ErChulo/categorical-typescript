import { describe, expect, it } from 'vitest';
import {
  checkDocCountClaims,
  findCountClaims,
  normalizeDocText,
  parseCountToken,
  type DocCountClaim,
} from './docCounts.js';

describe('count claims in documents', () => {
  it('reads digits, number words and compounds', () => {
    expect(parseCountToken('40')).toBe(40);
    expect(parseCountToken('eight')).toBe(8);
    expect(parseCountToken('thirteen')).toBe(13);
    expect(parseCountToken('thirty-nine')).toBe(39);
    expect(parseCountToken('twenty one')).toBe(21);
    expect(parseCountToken('many')).toBeNull();
    expect(parseCountToken('twenty-eight')).toBe(28);
  });

  it('matches a claim across a line break', () => {
    const text = 'All\n40 records are cited\nby a lesson.';
    const [found] = findCountClaims(text, /All (\d+) records are cited/);
    expect(found?.value).toBe(40);
    expect(found?.excerpt).toContain('All 40 records are cited');
  });

  it('returns no match when the sentence is absent', () => {
    expect(findCountClaims('The tree holds no source record.', /holds (\d+) records/)).toEqual([]);
  });

  it('collapses white space for matching', () => {
    expect(normalizeDocText('a\n  b\tc')).toBe('a b c');
  });

  it('passes when every claim agrees', () => {
    const docs = new Map([['README.md', 'The eight lessons cite 48 source references.']]);
    const claims: DocCountClaim[] = [
      { file: 'README.md', label: 'lessons', pattern: /The (\w+) lessons/, fact: 'lessons' },
      {
        file: 'README.md',
        label: 'references',
        pattern: /cite (\d+) source references/,
        fact: 'references',
      },
    ];
    const report = checkDocCountClaims(docs, { lessons: 8, references: 48 }, claims);
    expect(report.checked).toBe(2);
    expect(report.failures).toEqual([]);
  });

  it('names the file, the claim, the found value and the expected value', () => {
    const docs = new Map([['README.md', 'The five lessons cite 48 source references.']]);
    const claims: DocCountClaim[] = [
      { file: 'README.md', label: 'lessons', pattern: /The (\w+) lessons/, fact: 'lessons' },
    ];
    const report = checkDocCountClaims(docs, { lessons: 8 }, claims);
    expect(report.checked).toBe(1);
    expect(report.failures).toHaveLength(1);
    expect(report.failures[0]).toContain('README.md');
    expect(report.failures[0]).toContain('lessons');
    expect(report.failures[0]).toContain('says 5, expected 8');
  });

  it('fails when the sentence moved, so a rewrite cannot drop the check', () => {
    const docs = new Map([['README.md', 'The lessons are drafts.']]);
    const claims: DocCountClaim[] = [
      { file: 'README.md', label: 'lessons', pattern: /The (\w+) lessons/, fact: 'lessons' },
    ];
    const report = checkDocCountClaims(docs, { lessons: 8 }, claims);
    expect(report.failures[0]).toContain('no "lessons" count found');
  });

  it('checks every occurrence and the selected capture group', () => {
    const docs = new Map([['A.md', '13 of 43 modules have content; 12 of 43 modules do not.']]);
    const claims: DocCountClaim[] = [
      {
        file: 'A.md',
        label: 'modules with no content',
        pattern: /(\d+) of (\d+) modules/g,
        group: 1,
        fact: 'emptyModules',
      },
      { file: 'A.md', label: 'modules', pattern: /(\d+) of (\d+) modules/g, group: 2, fact: 'modules' },
    ];
    const report = checkDocCountClaims(docs, { emptyModules: 13, modules: 43 }, claims);
    expect(report.checked).toBe(4);
    expect(report.failures).toHaveLength(1);
    expect(report.failures[0]).toContain('says 12, expected 13');
  });

  it('fails when a claim names an unknown fact or an unread file', () => {
    const docs = new Map([['README.md', 'The eight lessons.']]);
    const claims: DocCountClaim[] = [
      { file: 'README.md', label: 'lessons', pattern: /The (\w+) lessons/, fact: 'missing' },
      { file: 'docs/GONE.md', label: 'rows', pattern: /(\d+) rows/, fact: 'rows' },
    ];
    const report = checkDocCountClaims(docs, { lessons: 8, rows: 20 }, claims);
    expect(report.checked).toBe(0);
    expect(report.failures).toHaveLength(2);
    expect(report.failures.join('\n')).toContain('unknown fact "missing"');
    expect(report.failures.join('\n')).toContain('not read');
  });
});
