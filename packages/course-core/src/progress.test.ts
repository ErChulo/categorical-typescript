import { describe, expect, it } from 'vitest';
import { COURSE_MODULES, COURSE_REVISION } from './curriculum.ts';
import {
  PROGRESS_SCHEMA_VERSION,
  addAttempt,
  attemptsFor,
  courseProgress,
  createEmptyRecord,
  deriveModuleStatus,
  lessonProgress,
  markLessonComplete,
  markModulePassed,
  resetLessonProgress,
  withLanguage,
} from './progress.ts';
import { gradeAttempt, type Attempt, type Variant } from './grading.ts';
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

  it('opens the reviewed M13 pilot from fresh progress and keeps M14 gated by M13', () => {
    const record = empty();
    const m12 = modules.find((module) => module.id === 'M12')!;
    const m13 = modules.find((module) => module.id === 'M13')!;
    const m14 = modules.find((module) => module.id === 'M14')!;
    expect(m12.prerequisites).toEqual(['M11']);
    expect(m13.prerequisites).toEqual([]);
    expect(m14.prerequisites).toEqual(['M13']);
    expect(deriveModuleStatus(record, m12, modules)).toBe('LOCKED');
    expect(deriveModuleStatus(record, m13, modules)).toBe('AVAILABLE');
    expect(deriveModuleStatus(record, m14, modules)).toBe('LOCKED');

    let withLessons = record;
    for (const lessonId of ['M13.L1', 'M13.L2']) {
      const result = markLessonComplete(withLessons, m13, lessonId, NOW);
      if (!result.ok) throw new Error(result.error);
      withLessons = result.record;
    }
    const graded = gradeAttempt({
      assessmentId: 'M13',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: ['p0', 'p1', 'p2', 'p3', 'p4'].map((part) => ({
        part,
        points: 20,
        evidence: 'Derived.',
      })),
      criticalErrors: [],
    });
    if (!graded.ok) throw new Error(graded.error);
    const passed = markModulePassed(withLessons, m13, graded.attempt, NOW);
    if (!passed.ok) throw new Error(passed.error);
    expect(deriveModuleStatus(passed.record, m13, modules)).toBe('PASSED');
    expect(deriveModuleStatus(passed.record, m14, modules)).toBe('AVAILABLE');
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

  it('locks a module when a pass stamp lacks its prerequisite chain', () => {
    const ownPass = (modulePassedAt: string): { lessonsCompleted: string[]; passedAt: string; attempts: [] } => ({
      lessonsCompleted: [],
      passedAt: NOW,
      attempts: [],
    });
    expect(
      deriveModuleStatus(
        { ...empty(), modules: { M02: ownPass(NOW) } },
        m02,
        modules,
      ),
    ).toBe('LOCKED');
    const forged = {
      ...empty(),
      modules: { M02: ownPass(NOW), M03: ownPass(NOW) },
    };
    expect(deriveModuleStatus(forged, modules[2]!, modules)).toBe('LOCKED');
    expect(
      deriveModuleStatus(
        { ...forged, modules: { ...forged.modules, M01: ownPass(NOW) } },
        modules[2]!,
        modules,
      ),
    ).toBe('PASSED');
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
    expect(cleared.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
  });
});

const attemptAt = (variant: Variant, points = 20): Attempt => {
  const result = gradeAttempt({
    assessmentId: 'M01',
    at: NOW,
    variant,
    hintsUsed: 1,
    scores: [0, 1, 2, 3, 4].map((index) => ({
      part: `p${index}`,
      points,
      evidence: 'Derived.',
    })),
    criticalErrors: [],
  });
  if (!result.ok) throw new Error(result.error);
  return result.attempt;
};

const passedAttempt = (): Attempt => {
  const result = gradeAttempt({
    assessmentId: 'M01',
    at: NOW,
    variant: 1,
    hintsUsed: 0,
    scores: [0, 1, 2, 3, 4].map((index) => ({ part: `p${index}`, points: 20, evidence: 'Derived.' })),
    criticalErrors: [],
  });
  if (!result.ok) throw new Error(result.error);
  return result.attempt;
};

describe('attempt history', () => {
  it('stores attempts in order and keeps the record immutable', () => {
    const first = addAttempt(empty(), 'M01', attemptAt(1), NOW);
    expect(attemptsFor(first, 'M01')).toHaveLength(1);

    const later = '2026-12-09T11:00:00.000Z';
    const second = addAttempt(first, 'M01', attemptAt(2, 10), later);
    expect(attemptsFor(second, 'M01').map((attempt) => attempt.variant)).toEqual([1, 2]);
    expect(attemptsFor(first, 'M01')).toHaveLength(1);
    expect(second.updatedAt).toBe(later);
  });

  it('returns no attempts for an unknown module', () => {
    expect(attemptsFor(empty(), 'M99')).toEqual([]);
  });

  it('keeps attempts when a module passes', () => {
    const first = markLessonComplete(empty(), m01, 'M01.L1', NOW);
    if (!first.ok) throw new Error('expected ok');
    const second = markLessonComplete(first.record, m01, 'M01.L2', NOW);
    if (!second.ok) throw new Error('expected ok');
    const stored = addAttempt(second.record, m01.id, passedAttempt(), NOW);

    const result = markModulePassed(stored, m01, passedAttempt(), NOW);
    if (!result.ok) throw new Error(result.error);
    expect(result.record.modules['M01']?.passedAt).toBe(NOW);
    expect(attemptsFor(result.record, 'M01')).toHaveLength(1);
  });
});

describe('module pass', () => {
  it('refuses a pass before the authored lessons are complete', () => {
    const result = markModulePassed(empty(), m01, passedAttempt(), NOW);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('M01.L1');
  });

  it('refuses a pass while a prerequisite is unpassed', () => {
    const first = markLessonComplete(empty(), m02, 'M02.L1', NOW);
    if (!first.ok) throw new Error('expected ok');
    const second = markLessonComplete(first.record, m02, 'M02.L2', NOW);
    if (!second.ok) throw new Error('expected ok');
    const attempt = gradeAttempt({
      assessmentId: 'M02',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: [0, 1, 2, 3, 4].map((index) => ({
        part: `p${index}`,
        points: 20,
        evidence: 'Derived.',
      })),
      criticalErrors: [],
    });
    if (!attempt.ok) throw new Error(attempt.error);
    const result = markModulePassed(second.record, m02, attempt.attempt, NOW);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('M01');
  });

  it('refuses a failed attempt', () => {
    const first = markLessonComplete(empty(), m01, 'M01.L1', NOW);
    if (!first.ok) throw new Error('expected ok');
    const second = markLessonComplete(first.record, m01, 'M01.L2', NOW);
    if (!second.ok) throw new Error('expected ok');

    const failed = gradeAttempt({
      assessmentId: 'M01',
      at: NOW,
      variant: 1,
      hintsUsed: 0,
      scores: [0, 1, 2, 3, 4].map((index) => ({ part: `p${index}`, points: 10, evidence: 'Derived.' })),
      criticalErrors: [],
    });
    if (!failed.ok) throw new Error('expected a graded attempt');
    expect(markModulePassed(second.record, m01, failed.attempt, NOW).ok).toBe(false);
    expect(deriveModuleStatus(second.record, m01, modules)).toBe('IN_PROGRESS');
  });

  it('passes the module with complete lessons and a passed attempt', () => {
    const first = markLessonComplete(empty(), m01, 'M01.L1', NOW);
    if (!first.ok) throw new Error('expected ok');
    const second = markLessonComplete(first.record, m01, 'M01.L2', NOW);
    if (!second.ok) throw new Error('expected ok');

    const result = markModulePassed(second.record, m01, passedAttempt(), NOW);
    if (!result.ok) throw new Error(result.error);
    expect(result.record.modules['M01']?.passedAt).toBe(NOW);
    expect(deriveModuleStatus(result.record, m01, modules)).toBe('PASSED');
    expect(deriveModuleStatus(result.record, m02, modules)).toBe('AVAILABLE');
    expect(courseProgress(result.record, modules).passed).toBe(1);
  });

  it('keeps the first pass time', () => {
    const first = markLessonComplete(empty(), m01, 'M01.L1', NOW);
    if (!first.ok) throw new Error('expected ok');
    const second = markLessonComplete(first.record, m01, 'M01.L2', NOW);
    if (!second.ok) throw new Error('expected ok');
    const passed = markModulePassed(second.record, m01, passedAttempt(), NOW);
    if (!passed.ok) throw new Error(passed.error);
    const later = markModulePassed(passed.record, m01, passedAttempt(), '2027-01-01T00:00:00.000Z');
    if (!later.ok) throw new Error(later.error);
    expect(later.record.modules['M01']?.passedAt).toBe(NOW);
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
    expect(parsed).toEqual({ ok: false, error: 'File is too large. The limit is 1 MB.' });
  });

  it('reports where a shape error is', () => {
    const tampered = { ...empty(), modules: { M01: { lessonsCompleted: 'x', passedAt: null } } };
    const parsed = parseProgressText(JSON.stringify(tampered));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('modules.M01');
  });

  it('migrates a version 1 file and keeps its lessons', () => {
    const v1 = {
      schemaVersion: 1,
      courseRevision: COURSE_REVISION,
      language: 'es',
      theme: 'light',
      modules: { M01: { lessonsCompleted: ['M01.L1'], passedAt: null } },
      createdAt: NOW,
      updatedAt: NOW,
    };

    const parsed = parseProgressText(JSON.stringify(v1));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.record.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
    expect(parsed.record.language).toBe('es');
    expect(parsed.record.modules['M01']).toEqual({
      lessonsCompleted: ['M01.L1'],
      passedAt: null,
      attempts: [],
    });
  });

  it('round trips a record with two attempts', () => {
    const record = addAttempt(
      addAttempt(empty(), 'M01', attemptAt(1), NOW),
      'M01',
      attemptAt(2, 10),
      NOW,
    );

    const parsed = parseProgressText(serializeProgress(record));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.record).toEqual(record);
  });

  it('rejects a stored attempt with six parts', () => {
    const stored = addAttempt(empty(), 'M01', attemptAt(1), NOW);
    const tampered = JSON.parse(serializeProgress(stored)) as {
      modules: { M01: { attempts: { scores: unknown[] }[] } };
    };
    tampered.modules.M01.attempts[0]!.scores = [0, 1, 2, 3, 4, 5].map((index) => ({
      part: `p${index}`,
      points: 20,
      evidence: 'Derived.',
    }));

    const parsed = parseProgressText(JSON.stringify(tampered));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain('attempts.0.scores');
  });

  it('rejects a stored attempt with an unknown variant', () => {
    const stored = addAttempt(empty(), 'M01', attemptAt(1), NOW);
    const tampered = JSON.parse(serializeProgress(stored)) as {
      modules: { M01: { attempts: { variant: number }[] } };
    };
    tampered.modules.M01.attempts[0]!.variant = 4;
    expect(parseProgressText(JSON.stringify(tampered)).ok).toBe(false);
  });
});
