import { describe, expect, it } from 'vitest';
import { COURSE_MODULES, COURSE_REVISION } from './curriculum.ts';
import {
  courseProgress,
  createEmptyRecord,
  deriveModuleStatus,
  lessonProgress,
  markLessonComplete,
  resetLessonProgress,
  withLanguage,
} from './progress.ts';
import { MAX_IMPORT_BYTES, parseProgressText, serializeProgress } from './schema.ts';

const NOW = '2026-12-09T10:00:00.000Z';
const modules = COURSE_MODULES;
const m01 = modules[0]!;
const m02 = modules[1]!;

const empty = () => createEmptyRecord(COURSE_REVISION, NOW);

describe('progress rules', () => {
  it('starts with the first module available and the rest locked', () => {
    const record = empty();
    expect(deriveModuleStatus(record, m01, modules)).toBe('AVAILABLE');
    expect(deriveModuleStatus(record, m02, modules)).toBe('LOCKED');
  });

  it('marks a module in progress after one lesson', () => {
    const result = markLessonComplete(empty(), m01, 'M01.L1', NOW);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(deriveModuleStatus(result.record, m01, modules)).toBe('IN_PROGRESS');
    expect(lessonProgress(result.record, m01)).toEqual({ done: 1, required: 2, ratio: 0.5 });
  });

  it('never reaches PASSED without assessment evidence', () => {
    const result = markLessonComplete(empty(), m01, 'M01.L1', NOW);
    if (!result.ok) throw new Error('expected ok');
    expect(deriveModuleStatus(result.record, m01, modules)).not.toBe('PASSED');
    expect(courseProgress(result.record, modules).passed).toBe(0);
  });

  it('keeps a module locked while its prerequisite is unpassed', () => {
    const result = markLessonComplete(empty(), m01, 'M01.L1', NOW);
    if (!result.ok) throw new Error('expected ok');
    expect(deriveModuleStatus(result.record, m02, modules)).toBe('LOCKED');
  });

  it('does not record a lesson twice', () => {
    const first = markLessonComplete(empty(), m01, 'M01.L1', NOW);
    if (!first.ok) throw new Error('expected ok');
    const second = markLessonComplete(first.record, m01, 'M01.L1', NOW);
    if (!second.ok) throw new Error('expected ok');
    expect(second.record.modules['M01']?.lessonsCompleted).toEqual(['M01.L1']);
  });

  it('rejects an unknown module lesson', () => {
    const result = markLessonComplete(empty(), m01, 'M01.L99', NOW);
    expect(result).toEqual({ ok: false, error: 'Unknown lesson M01.L99 in module M01.' });
  });

  it('rejects a lesson that has no content', () => {
    const result = markLessonComplete(empty(), m01, 'M01.L3', NOW);
    expect(result.ok).toBe(false);
  });

  it('keeps progress when the language changes', () => {
    const first = markLessonComplete(empty(), m01, 'M01.L1', NOW);
    if (!first.ok) throw new Error('expected ok');
    const switched = withLanguage(first.record, 'es');
    expect(switched.language).toBe('es');
    expect(switched.modules['M01']?.lessonsCompleted).toEqual(['M01.L1']);
  });

  it('resets lessons but keeps the record shape', () => {
    const first = markLessonComplete(empty(), m01, 'M01.L1', NOW);
    if (!first.ok) throw new Error('expected ok');
    const cleared = resetLessonProgress(first.record, NOW);
    expect(cleared.modules).toEqual({});
    expect(cleared.schemaVersion).toBe(1);
  });
});

describe('progress schema', () => {
  it('round trips a record', () => {
    const text = serializeProgress(empty());
    const parsed = parseProgressText(text);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.record).toEqual(empty());
  });

  it('rejects text that is not JSON', () => {
    const parsed = parseProgressText('not json');
    expect(parsed).toEqual({ ok: false, error: 'File is not valid JSON.' });
  });

  it('rejects an unknown schema version', () => {
    const tampered = { ...empty(), schemaVersion: 99 };
    const parsed = parseProgressText(JSON.stringify(tampered));
    expect(parsed.ok).toBe(false);
  });

  it('rejects unknown fields', () => {
    const tampered = { ...empty(), injected: 'x' };
    const parsed = parseProgressText(JSON.stringify(tampered));
    expect(parsed.ok).toBe(false);
  });

  it('rejects an unknown language', () => {
    const tampered = { ...empty(), language: 'fr' };
    expect(parseProgressText(JSON.stringify(tampered)).ok).toBe(false);
  });

  it('rejects an oversize file', () => {
    const parsed = parseProgressText('x'.repeat(MAX_IMPORT_BYTES + 1));
    expect(parsed).toEqual({ ok: false, error: 'File is too large. The limit is 256 kB.' });
  });

  it('reports where a shape error is', () => {
    const tampered = { ...empty(), modules: { M01: { lessonsCompleted: 'x', passedAt: null } } };
    const parsed = parseProgressText(JSON.stringify(tampered));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('modules.M01');
  });
});
