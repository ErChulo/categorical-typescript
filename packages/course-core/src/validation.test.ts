import { describe, expect, it } from 'vitest';
import type { Capstone, CourseModule } from './curriculum.ts';
import { BASELINE_IDS, validateCurriculum, type IssueCode } from './validation.ts';

const baseModule = (id: string, baseline: readonly string[], prerequisites: string[]): CourseModule => ({
  id,
  phase: 'A',
  baseline,
  prerequisites,
  title: { en: id, es: id },
  summary: { en: id, es: id },
  domain: 'tooling',
  lessons: [],
});

const fullBaseline = (): CourseModule[] => [
  baseModule('M01', BASELINE_IDS.slice(0, 43), []),
  baseModule('M02', BASELINE_IDS.slice(43), ['M01']),
];

const baseCapstone = (id: string, prerequisites: readonly string[]): Capstone => ({
  id,
  title: { en: id, es: id },
  domain: 'pensions',
  required: true,
  baseline: [],
  prerequisites,
});

const codes = (modules: readonly CourseModule[]): IssueCode[] =>
  validateCurriculum(modules).map((issue) => issue.code);
const capstoneCodes = (capstones: readonly Capstone[]): IssueCode[] =>
  validateCurriculum(fullBaseline(), capstones).map((issue) => issue.code);

describe('validateCurriculum', () => {
  it('accepts a valid graph', () => {
    expect(validateCurriculum(fullBaseline())).toEqual([]);
  });

  it('rejects a missing prerequisite', () => {
    const modules = [baseModule('M01', BASELINE_IDS.slice(0, 43), ['M99'])];
    expect(codes(modules)).toContain('MISSING_PREREQUISITE');
  });

  it('rejects a self reference', () => {
    const modules = [baseModule('M01', BASELINE_IDS, ['M01'])];
    expect(codes(modules)).toContain('SELF_PREREQUISITE');
  });

  it('rejects a cycle', () => {
    const modules = [
      baseModule('M01', BASELINE_IDS.slice(0, 43), ['M02']),
      baseModule('M02', BASELINE_IDS.slice(43), ['M01']),
    ];
    expect(codes(modules)).toContain('CYCLE');
  });

  it('rejects a prerequisite that comes later in teaching order', () => {
    const modules = [
      baseModule('M01', BASELINE_IDS.slice(0, 43), ['M02']),
      baseModule('M02', BASELINE_IDS.slice(43), []),
    ];
    expect(codes(modules)).toContain('NOT_TOPOLOGICAL');
  });

  it('reports an unmapped baseline module', () => {
    const modules = [baseModule('M01', BASELINE_IDS.slice(1), [])];
    expect(codes(modules)).toContain('BASELINE_MISSING');
  });

  it('reports a duplicated baseline module', () => {
    const modules = [baseModule('M01', [...BASELINE_IDS, '01'], [])];
    expect(codes(modules)).toContain('BASELINE_DUPLICATE');
  });

  it('reports a duplicate module id', () => {
    const modules = [
      baseModule('M01', BASELINE_IDS.slice(0, 43), []),
      baseModule('M01', BASELINE_IDS.slice(43), []),
    ];
    expect(codes(modules)).toContain('DUPLICATE_ID');
  });

  it('accepts a capstone graph with module and capstone prerequisites', () => {
    expect(
      capstoneCodes([baseCapstone('C01', ['M01']), baseCapstone('C02', ['C01'])]),
    ).toEqual([]);
  });

  it('rejects a missing, self or cyclic capstone prerequisite', () => {
    expect(capstoneCodes([baseCapstone('C01', ['M99'])])).toContain(
      'CAPSTONE_MISSING_PREREQUISITE',
    );
    expect(capstoneCodes([baseCapstone('C01', ['C01'])])).toContain(
      'CAPSTONE_SELF_PREREQUISITE',
    );
    expect(
      capstoneCodes([baseCapstone('C01', ['C02']), baseCapstone('C02', ['C01'])]),
    ).toContain('CAPSTONE_CYCLE');
  });

  it('knows all 85 baseline numbers', () => {
    expect(BASELINE_IDS).toHaveLength(85);
    expect(BASELINE_IDS[0]).toBe('01');
    expect(BASELINE_IDS.at(-1)).toBe('85');
  });
});
