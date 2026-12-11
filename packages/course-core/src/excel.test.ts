import { describe, expect, it } from 'vitest';
import { COURSE_MODULES } from './curriculum.ts';
import {
  CAST_CASES,
  COMPOSITION_CAST_MODEL,
  EXCEL_DRAFT_MODULE,
  EXCEL_MODULES,
  EXCEL_PRACTICE_TARGET,
  EXCEL_PROFILES,
  castAll,
  castComposition,
} from './excel.ts';

describe('Excel casting track', () => {
  it('lists the fifteen AMD-011 modules with unique ids', () => {
    expect(EXCEL_MODULES).toHaveLength(15);
    expect(new Set(EXCEL_MODULES.map((module) => module.id)).size).toBe(15);
    expect(EXCEL_MODULES.map((module) => module.id)).toEqual([
      'XL01',
      'XL02',
      'XL03',
      'XL04',
      'XL05',
      'XL06',
      'XL07',
      'XL08',
      'XL09',
      'XL10',
      'XL11',
      'XL12',
      'XL13',
      'XL14',
      'XL15',
    ]);
  });

  it('reaches the 150 practice target without padding', () => {
    const sum = EXCEL_MODULES.reduce((total, module) => total + module.practiceTarget, 0);
    expect(sum).toBe(EXCEL_PRACTICE_TARGET);
    expect(EXCEL_MODULES.every((module) => module.practiceTarget > 0)).toBe(true);
  });

  it('resolves every prerequisite to an earlier Excel module', () => {
    const seen = new Set<string>();
    for (const module of EXCEL_MODULES) {
      for (const prerequisite of module.prerequisites) {
        expect(seen.has(prerequisite), `${module.id} needs ${prerequisite}`).toBe(true);
      }
      seen.add(module.id);
    }
  });

  it('has English and Spanish titles for every module', () => {
    for (const module of EXCEL_MODULES) {
      expect(module.title.en.trim().length).toBeGreaterThan(0);
      expect(module.title.es.trim().length).toBeGreaterThan(0);
      expect(module.title.en).not.toBe(module.title.es);
    }
  });

  it('leaves the core module count and ids unchanged', () => {
    expect(COURSE_MODULES).toHaveLength(43);
    const coreIds = new Set(COURSE_MODULES.map((module) => module.id));
    for (const module of EXCEL_MODULES) {
      expect(coreIds.has(module.id), `${module.id} must not be a core module`).toBe(false);
      expect(module.id.startsWith('XL')).toBe(true);
    }
  });

  it('marks one draft module and keeps the rest planned', () => {
    const drafts = EXCEL_MODULES.filter((module) => module.status === 'draft');
    expect(drafts.map((module) => module.id)).toEqual([EXCEL_DRAFT_MODULE]);
  });

  it('covers four profiles and four independent cases', () => {
    expect(EXCEL_PROFILES).toHaveLength(4);
    expect(CAST_CASES.map((item) => [item.input, item.expected])).toEqual([
      [5, 20],
      [0, 10],
      [-3, 4],
      [2.5, 15],
    ]);
  });

  it('keeps the amendment reference value for input 5', () => {
    expect(CAST_CASES.find((item) => item.input === 5)?.expected).toBe(20);
  });

  it('writes the modern formula from AMD-011 section 6.1', () => {
    const result = castComposition(COMPOSITION_CAST_MODEL, 'modern');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.code).toBe(
      '=LET(fnDouble,LAMBDA(x,2*x),fnAdd,LAMBDA(x,x+10),fnAdd(fnDouble(A1)))',
    );
    expect(result.language).toBe('excel');
    expect(result.execution).toBe('not-run');
  });

  it('writes the legacy formula and the VBA function', () => {
    const legacy = castComposition(COMPOSITION_CAST_MODEL, 'legacy');
    expect(legacy.ok && legacy.code).toBe('=2*A1+10');

    const vba = castComposition(COMPOSITION_CAST_MODEL, 'vba');
    expect(vba.ok).toBe(true);
    if (!vba.ok) return;
    expect(vba.language).toBe('vb');
    expect(vba.code).toContain('Option Explicit');
    expect(vba.code).toContain('Public Function ComposeExample(ByVal x As Double) As Double');
    expect(vba.code).toContain('doubled = 2# * x');
    expect(vba.code).toContain('adjusted = doubled + 10#');
  });

  it('writes an Office Script adapter that rejects a non-number', () => {
    const script = castComposition(COMPOSITION_CAST_MODEL, 'office-scripts');
    expect(script.ok).toBe(true);
    if (!script.ok) return;
    expect(script.language).toBe('typescript');
    expect(script.code).toContain('function main(workbook: ExcelScript.Workbook): void {');
    expect(script.code).toContain("if (typeof value !== 'number') throw new Error");
    expect(script.code).toContain('return g(f(x));');
  });

  it('handles a negative offset without joining two signs', () => {
    const modern = castComposition({ factor: 2, offset: -10 }, 'modern');
    const legacy = castComposition({ factor: 2, offset: -10 }, 'legacy');
    expect(modern.ok && modern.code).toContain('LAMBDA(x,x-10)');
    expect(legacy.ok && legacy.code).toBe('=2*A1-10');
  });

  it('is deterministic for every profile', () => {
    for (const profile of EXCEL_PROFILES) {
      const first = castComposition(COMPOSITION_CAST_MODEL, profile);
      const second = castComposition(COMPOSITION_CAST_MODEL, profile);
      expect(first).toEqual(second);
    }
  });

  it('reports every result as not run in a target', () => {
    const results = castAll(COMPOSITION_CAST_MODEL);
    expect(results).toHaveLength(4);
    for (const result of results) {
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.execution).toBe('not-run');
    }
  });

  it('refuses a non-finite model and emits no code', () => {
    const result = castComposition({ factor: Number.POSITIVE_INFINITY, offset: 10 }, 'modern');
    expect(result).toEqual({
      ok: false,
      reason: 'invalid-model',
      message: 'The factor and the offset must be finite numbers.',
    });
    expect('execution' in result).toBe(false);
  });
});
