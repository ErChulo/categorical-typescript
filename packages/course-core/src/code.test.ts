import { describe, expect, it } from 'vitest';
import {
  CODE_SCHEMA_VERSION,
  buildExport,
  draftFor,
  emptyCodeDrafts,
  findCodeDraft,
  parseAppImport,
  parseCodeDrafts,
  parseCodeDraftsText,
  removeCodeDraft,
  upsertCodeDraft,
} from './code.ts';
import { createEmptyRecord } from './progress.ts';
import { serializeProgress } from './schema.ts';

const NOW = '2026-12-10T10:00:00.000Z';
const draft = (text = 'mkdir -p notes') =>
  draftFor('M01.L2.E1', text, 'bash', 'command', NOW);

const record = () => createEmptyRecord('rev-1', NOW, 'en', 'light');

describe('code drafts', () => {
  it('starts empty and adds one draft', () => {
    const set = upsertCodeDraft(emptyCodeDrafts(), draft());
    expect(set.schemaVersion).toBe(CODE_SCHEMA_VERSION);
    expect(set.drafts).toHaveLength(1);
    expect(findCodeDraft(set, 'M01.L2.E1')?.text).toBe('mkdir -p notes');
  });

  it('replaces the text of the same draft and keeps the list sorted', () => {
    let set = upsertCodeDraft(emptyCodeDrafts(), draft('ls'));
    set = upsertCodeDraft(set, draftFor('M01.L2.E2', 'pwd', 'bash', 'command', NOW));
    set = upsertCodeDraft(set, draft('ls -la'));
    expect(set.drafts.map((item) => item.id)).toEqual(['M01.L2.E1', 'M01.L2.E2']);
    expect(findCodeDraft(set, 'M01.L2.E1')?.text).toBe('ls -la');
  });

  it('removes one draft', () => {
    const set = upsertCodeDraft(emptyCodeDrafts(), draft());
    expect(removeCodeDraft(set, 'M01.L2.E1').drafts).toEqual([]);
  });

  it('keeps trailing spaces and blank lines', () => {
    const text = 'ls  \n\npwd';
    const set = upsertCodeDraft(emptyCodeDrafts(), draft(text));
    const parsed = parseCodeDraftsText(JSON.stringify(set));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(findCodeDraft(parsed.set, 'M01.L2.E1')?.text).toBe(text);
  });

  it('rejects a language that does not match the kind', () => {
    const bad = { ...emptyCodeDrafts(), drafts: [{ ...draft(), language: 'typescript' }] };
    const result = parseCodeDrafts(bad);
    expect(result.ok).toBe(false);
  });

  it('rejects two drafts with the same id', () => {
    const result = parseCodeDrafts({ ...emptyCodeDrafts(), drafts: [draft(), draft()] });
    expect(result.ok).toBe(false);
  });

  it('rejects text over the limit', () => {
    const result = parseCodeDrafts({
      ...emptyCodeDrafts(),
      drafts: [{ ...draft(), text: 'x'.repeat(4001) }],
    });
    expect(result.ok).toBe(false);
  });

  it('accepts capstone project code and notes drafts', () => {
    const set = {
      ...emptyCodeDrafts(),
      drafts: [
        draftFor('C01.PROJECT', 'type Candidate = { age: number };', 'typescript', 'code', NOW),
        draftFor('C01.NOTES', 'Ran the local tests.', 'text', 'output', NOW),
      ],
    };
    const result = parseCodeDrafts(set);
    expect(result.ok).toBe(true);
    if (result.ok) expect(findCodeDraft(result.set, 'C01.PROJECT')?.text).toContain('Candidate');
  });

  it('rejects a capstone draft with the wrong pair or over its limit', () => {
    expect(
      parseCodeDrafts({
        ...emptyCodeDrafts(),
        drafts: [draftFor('C01.PROJECT', 'x', 'text', 'output', NOW)],
      }).ok,
    ).toBe(false);
    expect(
      parseCodeDrafts({
        ...emptyCodeDrafts(),
        drafts: [draftFor('C01.NOTES', 'x'.repeat(2001), 'text', 'output', NOW)],
      }).ok,
    ).toBe(false);
    expect(
      parseCodeDrafts({
        ...emptyCodeDrafts(),
        drafts: [draftFor('M01.L2.E1', 'x'.repeat(4001), 'bash', 'command', NOW)],
      }).ok,
    ).toBe(false);
  });

  it('reports broken JSON with a clear message', () => {
    expect(parseCodeDraftsText('{')).toEqual({ ok: false, error: 'Stored code is not valid JSON.' });
  });
});

describe('export file', () => {
  it('round-trips progress and drafts, including a capstone project', () => {
    let code = upsertCodeDraft(emptyCodeDrafts(), draft());
    code = upsertCodeDraft(
      code,
      draftFor('C01.PROJECT', 'const n: number = 1;', 'typescript', 'code', NOW),
    );
    const text = JSON.stringify(buildExport(record(), code));
    const parsed = parseAppImport(text);

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.progress).toEqual(record());
    expect(parsed.code).toEqual(code);
  });

  it('imports a bare progress record from before drafts existed', () => {
    const parsed = parseAppImport(serializeProgress(record()));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.code).toEqual(emptyCodeDrafts());
  });

  it('rejects an unknown export version', () => {
    const text = JSON.stringify({ ...buildExport(record(), emptyCodeDrafts()), formatVersion: 2 });
    const parsed = parseAppImport(text);
    expect(parsed.ok).toBe(false);
  });

  it('rejects a bundle whose progress is broken', () => {
    const text = JSON.stringify({ ...buildExport(record(), emptyCodeDrafts()), progress: {} });
    const parsed = parseAppImport(text);
    expect(parsed.ok).toBe(false);
  });
});
