import { describe, expect, it } from 'vitest';
import {
  EDITORIAL_INVENTORY_VERSION,
  inventoryCounts,
  inventoryProblems,
  parseEditorialInventory,
  type EditorialEntry,
  type EditorialInventory,
} from './editorial.ts';

const entry = (over: Partial<EditorialEntry> = {}): EditorialEntry => ({
  contentId: 'M01.L1',
  kind: 'lesson',
  language: 'both',
  title: 'Prompt, paths and safe commands',
  oldRevision: 'e0',
  newRevision: 'e1',
  prerequisites: [],
  sourceRefs: [],
  reviewerType: 'same-agent-second-pass',
  reviewState: 'reviewed',
  semanticReview: 'pass',
  proseReview: 'pass',
  parityReview: 'pass',
  checks: [{ name: 'content check', status: 'pass', evidence: 'npm run validate:content' }],
  evidencePaths: ['docs/PEDAGOGICAL-EDITORIAL-AUDIT.md'],
  disposition: 'Accepted for the reference set.',
  ...over,
});

const inventory = (entries: readonly EditorialEntry[]): EditorialInventory => ({
  version: EDITORIAL_INVENTORY_VERSION,
  entries: [...entries],
});

const LESSONS = ['M01.L1', 'M01.L2', 'M08.L1'];

describe('editorial inventory shape', () => {
  it('accepts a complete entry', () => {
    const parsed = parseEditorialInventory(inventory([entry()]));
    expect(parsed.ok).toBe(true);
  });

  it('names the field that is wrong', () => {
    const raw = { version: 1, entries: [{ ...entry(), kind: 'video' }] };
    const parsed = parseEditorialInventory(raw);
    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(parsed.error).toContain('entries.0.kind');
  });

  it('rejects an unknown version and an empty list', () => {
    expect(parseEditorialInventory({ version: 2, entries: [entry()] }).ok).toBe(false);
    expect(parseEditorialInventory({ version: 1, entries: [] }).ok).toBe(false);
  });
});

describe('editorial inventory coverage', () => {
  it('accepts an inventory that covers every lesson', () => {
    const entries = LESSONS.map((lessonId) =>
      entry({ contentId: lessonId, evidencePaths: ['docs/PEDAGOGICAL-EDITORIAL-AUDIT.md'] }),
    );
    expect(inventoryProblems(inventory(entries), LESSONS)).toEqual([]);
  });

  it('reports a lesson without an entry', () => {
    const problems = inventoryProblems(inventory([entry()]), LESSONS).join('\n');
    expect(problems).toContain('M01.L2: the lesson has no editorial inventory entry.');
    expect(problems).toContain('M08.L1: the lesson has no editorial inventory entry.');
  });

  it('reports an entry for a lesson that does not exist', () => {
    const problems = inventoryProblems(inventory([entry({ contentId: 'M99.L9' })]), LESSONS).join(
      '\n',
    );
    expect(problems).toContain('M99.L9: the entry names a lesson that does not exist.');
  });

  it('reports a duplicate id', () => {
    const problems = inventoryProblems(inventory([entry(), entry()]), LESSONS).join('\n');
    expect(problems).toContain('M01.L1: the inventory lists this id twice.');
  });

  it('requires a lesson id for a lesson entry', () => {
    const problems = inventoryProblems(
      inventory([entry({ contentId: 'GLOSSARY-TYPE', kind: 'lesson' })]),
      LESSONS,
    ).join('\n');
    expect(problems).toContain('GLOSSARY-TYPE: a lesson entry needs a lesson id such as M01.L1.');
  });

  it('accepts a non-lesson item with no lesson id', () => {
    const entries = [
      ...LESSONS.map((lessonId) => entry({ contentId: lessonId })),
      entry({
        contentId: 'UI-en',
        kind: 'ui',
        language: 'en',
        oldRevision: 'e0',
        newRevision: 'e0',
        reviewerType: 'none',
        reviewState: 'not-reviewed',
        semanticReview: 'not-run',
        proseReview: 'not-run',
        parityReview: 'not-run',
        checks: [],
        evidencePaths: ['apps/web/src/i18n/en.ts'],
        disposition: 'Not reviewed yet.',
      }),
    ];
    expect(inventoryProblems(inventory(entries), LESSONS)).toEqual([]);
  });
});

describe('editorial review claims', () => {
  it('rejects a reviewed entry with no reviewer', () => {
    const problems = inventoryProblems(
      inventory([entry({ reviewerType: 'none' })]),
      LESSONS,
    ).join('\n');
    expect(problems).toContain('a reviewed entry needs a reviewer type, not none.');
  });

  it('rejects a reviewed entry whose prose review did not pass', () => {
    const problems = inventoryProblems(
      inventory([entry({ proseReview: 'not-run' })]),
      LESSONS,
    ).join('\n');
    expect(problems).toContain('a reviewed entry needs pass in proseReview.');
  });

  it('requires evidence when a review ran', () => {
    const problems = inventoryProblems(
      inventory([entry({ evidencePaths: [] })]),
      LESSONS,
    ).join('\n');
    expect(problems).toContain('needs at least one evidence path.');
  });

  it('requires evidence when a check ran', () => {
    const entries = LESSONS.map((lessonId) =>
      entry({
        contentId: lessonId,
        reviewState: 'not-reviewed',
        reviewerType: 'none',
        semanticReview: 'not-run',
        proseReview: 'not-run',
        parityReview: 'not-run',
        checks: [{ name: 'content check', status: 'pass', evidence: 'npm run validate:content' }],
        evidencePaths: [],
      }),
    );
    const problems = inventoryProblems(inventory(entries), LESSONS).join('\n');
    expect(problems).toContain('a review or a check that ran needs an evidence path.');
  });

  it('allows an unreviewed entry with no evidence', () => {
    const entries = LESSONS.map((lessonId) =>
      entry({
        contentId: lessonId,
        oldRevision: 'e0',
        newRevision: 'e0',
        reviewerType: 'none',
        reviewState: 'not-reviewed',
        semanticReview: 'not-run',
        proseReview: 'not-run',
        parityReview: 'not-run',
        checks: [],
        evidencePaths: [],
        disposition: 'Not reviewed yet.',
      }),
    );
    expect(inventoryProblems(inventory(entries), LESSONS)).toEqual([]);
  });
});

describe('inventory counts', () => {
  it('counts each kind', () => {
    const entries = [
      entry({ contentId: 'M01.L1' }),
      entry({ contentId: 'M01.L2' }),
      entry({ contentId: 'GLOSSARY-TYPE', kind: 'glossary' }),
      entry({ contentId: 'UI-en', kind: 'ui' }),
    ];
    expect(inventoryCounts(inventory(entries))).toEqual({
      lesson: 2,
      glossary: 1,
      ui: 1,
      excel: 0,
      caption: 0,
    });
  });
});
