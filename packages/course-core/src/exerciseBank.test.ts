import { describe, expect, it } from 'vitest';
import {
  BANK_TARGETS,
  countExerciseBank,
  evaluateExerciseBank,
  normalizePrompt,
  parseExerciseBank,
  renderExerciseBankReport,
  validateExerciseBank,
  type BankItem,
} from './exerciseBank.ts';

const item = (patch: Partial<BankItem> = {}): BankItem => ({
  id: 'B-TS01-0001',
  version: 1,
  lessonId: 'M01.L1',
  conceptIds: ['C-SHELL-PATHS'],
  group: 'mechanics',
  code: 'TS01',
  domain: null,
  difficulty: 1,
  prompt: { en: 'Name the type of x.', es: 'Nombra el tipo de x.' },
  solution: { en: 'number', es: 'number' },
  rubric: { en: 'A complete answer names the type.', es: 'Una respuesta completa nombra el tipo.' },
  fixtures: ['FX-001'],
  hints: [],
  provenance: {
    classification: ['EX-001'],
    origin: 'official-example',
    sourceRefs: ['SRC-TS-HANDBOOK'],
    reviewStatus: 'verified',
  },
  ...patch,
});

const context = {
  lessonIds: ['M01.L1'],
  conceptIds: ['C-SHELL-PATHS'],
};

describe('parseExerciseBank', () => {
  it('accepts one complete mechanics item', () => {
    expect(parseExerciseBank({ version: 1, items: [item()] }).ok).toBe(true);
  });

  it('rejects a mechanics item with an MA code', () => {
    const parsed = parseExerciseBank({
      version: 1,
      items: [item({ code: 'MA01' })],
    });
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.errors.map((error) => error.field)).toContain('items.0.code');
  });

  it('rejects an applied item with no domain', () => {
    const parsed = parseExerciseBank({
      version: 1,
      items: [item({ group: 'applied', code: 'MA06', difficulty: 5, domain: null })],
    });
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.errors.map((error) => error.field)).toContain('items.0.domain');
  });

  it('rejects MA07 below L6', () => {
    const parsed = parseExerciseBank({
      version: 1,
      items: [
        item({
          group: 'applied',
          code: 'MA07',
          difficulty: 5,
          domain: 'pensions',
        }),
      ],
    });
    expect(parsed.ok).toBe(false);
  });

  it('rejects a verified item with no fixture', () => {
    const parsed = parseExerciseBank({ version: 1, items: [item({ fixtures: [] })] });
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.errors.map((error) => error.field)).toContain('items.0.fixtures');
  });

  it('rejects an unknown bank version', () => {
    expect(parseExerciseBank({ version: 2, items: [] }).ok).toBe(false);
  });
});

describe('validateExerciseBank', () => {
  it('accepts a known item', () => {
    expect(validateExerciseBank([item()], context)).toEqual([]);
  });

  it('reports an unknown lesson and concept', () => {
    const issues = validateExerciseBank(
      [item({ lessonId: 'M99.L1', conceptIds: ['C-GONE'] })],
      context,
    );
    expect(issues.map((issue) => issue.code)).toEqual(
      expect.arrayContaining(['UNKNOWN_LESSON', 'UNKNOWN_CONCEPT']),
    );
  });

  it('reports a duplicate id and a duplicate prompt', () => {
    const issues = validateExerciseBank(
      [item(), item({ prompt: { en: '  Name the type of X! ', es: 'x' } })],
      context,
    );
    expect(issues.map((issue) => issue.code)).toEqual(
      expect.arrayContaining(['DUPLICATE_ID', 'DUPLICATE_PROMPT']),
    );
  });

  it('reports a missing variant', () => {
    const issues = validateExerciseBank([item({ variantOf: 'B-TS01-0999' })], context);
    expect(issues.map((issue) => issue.code)).toContain('UNKNOWN_VARIANT');
  });
});

describe('countExerciseBank', () => {
  it('counts only verified items toward targets', () => {
    const draft = item({
      id: 'B-TS01-0002',
      difficulty: 3,
      prompt: { en: 'Another prompt.', es: 'Otro enunciado.' },
      provenance: { ...item().provenance, reviewStatus: 'draft' },
      fixtures: [],
    });
    const counts = countExerciseBank([item(), draft]);
    expect(counts.total).toBe(1);
    expect(counts.mechanics).toBe(1);
    expect(counts.other).toBe(0);
    expect(counts.byCode.TS01).toBe(1);
    expect(counts.byDifficulty[3] ?? 0).toBe(0);
    expect(counts.draft).toBe(1);
    expect(counts.total + counts.draft).toBe(2);
  });

  it('does not let a draft item close a group gap', () => {
    const report = evaluateExerciseBank([
      item({ provenance: { ...item().provenance, reviewStatus: 'draft' }, fixtures: [] }),
    ]);
    expect(report.counts.total).toBe(0);
    expect(report.counts.draft).toBe(1);
    expect(report.codeGaps).toHaveLength(27);
    expect(report.met.codes).toBe(false);
    expect(report.met.total).toBe(false);
  });

  it('reports every target as unmet on an empty bank', () => {
    const report = evaluateExerciseBank([]);
    expect(report.counts.total).toBe(0);
    expect(report.counts.total + report.counts.draft).toBe(0);
    expect(report.met.total).toBe(false);
    expect(report.met.mechanics).toBe(false);
    expect(report.met.codes).toBe(false);
    expect(report.met.domains).toBe(false);
    expect(report.met.difficulty).toBe(false);
    expect(report.met.otherLevels).toBe(false);
    expect(report.codeGaps).toHaveLength(27);
    expect(BANK_TARGETS.total).toBe(1025);
  });

  it('does not meet the difficulty floor with one verified item', () => {
    const report = evaluateExerciseBank([item()]);
    expect(report.met.difficulty).toBe(false);
  });

  it('renders the verified and draft split, and an empty bank fails the floor', () => {
    const report = evaluateExerciseBank([]);
    const markdown = renderExerciseBankReport(report, '2026-12-11');
    expect(markdown).toContain('| Verified exercises (counted) | 1025 | 0 | no |');
    expect(markdown).toContain('| Draft or blocked items (not counted) | — | 0 | — |');
    expect(markdown).toContain('level floor not met');
  });

  it('normalises a prompt for duplicate detection', () => {
    expect(normalizePrompt('  Qué es X?  ')).toBe(normalizePrompt('que es x'));
  });
});
