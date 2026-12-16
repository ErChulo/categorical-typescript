import { describe, expect, it } from 'vitest';
import {
  CAPSTONES,
  COURSE_MODULES,
  COURSE_REVISION,
  PHASE_TITLES,
  PILOT_ENTRY_MODULE_ID,
} from './curriculum.ts';
import { BASELINE_IDS, validateCurriculum } from './validation.ts';

describe('curriculum data', () => {
  it('has no graph problems', () => {
    expect(validateCurriculum(COURSE_MODULES, CAPSTONES)).toEqual([]);
  });

  it('delivers 43 modules', () => {
    expect(COURSE_MODULES).toHaveLength(43);
  });

  it('covers all 85 baseline modules exactly once, modules and capstones together', () => {
    const known = (id: string): boolean => BASELINE_IDS.includes(id);
    const fromModules = COURSE_MODULES.flatMap((module) => module.baseline).filter(known);
    const fromCapstones = CAPSTONES.flatMap((capstone) => capstone.baseline).filter(known);
    const mapped = [...fromModules, ...fromCapstones];
    expect(mapped).toHaveLength(85);
    expect(new Set(mapped).size).toBe(85);
  });

  it('keeps ids unique and ordered', () => {
    const ids = COURSE_MODULES.map((module) => module.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids[0]).toBe('M01');
    expect(ids.at(-1)).toBe('M43');
  });

  it('chains prerequisites and restarts at the reviewed pilot entry M13', () => {
    expect(COURSE_MODULES[0]?.prerequisites).toEqual([]);
    COURSE_MODULES.slice(1).forEach((module, index) => {
      const expected = module.id === PILOT_ENTRY_MODULE_ID ? [] : [COURSE_MODULES[index]?.id];
      expect(module.prerequisites).toEqual(expected);
    });
    expect(PILOT_ENTRY_MODULE_ID).toBe('M13');
  });

  it('has bilingual titles and summaries', () => {
    for (const module of COURSE_MODULES) {
      expect(module.title.en.length).toBeGreaterThan(0);
      expect(module.title.es.length).toBeGreaterThan(0);
      expect(module.summary.en.length).toBeGreaterThan(0);
      expect(module.summary.es.length).toBeGreaterThan(0);
      expect(PHASE_TITLES[module.phase].es.length).toBeGreaterThan(0);
    }
  });

  it('has 12 capstones, six of them required pension projects', () => {
    expect(CAPSTONES).toHaveLength(12);
    expect(CAPSTONES.filter((item) => item.required)).toHaveLength(6);
  });

  it('opens the pilot capstone after M13 and M14 and leaves every capstone review-pending', () => {
    const c01 = CAPSTONES.find((capstone) => capstone.id === 'C01');
    expect(c01?.prerequisites).toEqual(['M13', 'M14']);
    const required = CAPSTONES.filter((capstone) => capstone.required);
    expect(required.map((capstone) => capstone.id)).toEqual([
      'C01',
      'C02',
      'C03',
      'C04',
      'C05',
      'C06',
    ]);
    expect(required.slice(1).map((capstone) => capstone.prerequisites)).toEqual([
      ['C01'],
      ['C02'],
      ['C03'],
      ['C04'],
      ['C05'],
    ]);
    expect(CAPSTONES.every((capstone) => !('status' in capstone))).toBe(true);
  });

  it('pins a course revision', () => {
    expect(COURSE_REVISION).toMatch(/^\d{4}\.\d+$/);
  });

  it('authors the lessons that have content files', () => {
    const authored = COURSE_MODULES.flatMap((module) =>
      module.lessons.filter((lesson) => lesson.authored).map((lesson) => lesson.id),
    );
    expect(authored).toEqual(['M01.L1', 'M01.L2', 'M02.L1', 'M02.L2', 'M03.L1', 'M03.L2', 'M03.L3', 'M04.L1', 'M04.L2', 'M08.L1', 'M09.L1', 'M09.L2', 'M10.L1', 'M10.L2', 'M11.L1', 'M11.L2', 'M12.L1', 'M12.L2', 'M13.L1', 'M13.L2', 'M14.L1', 'M14.L2']);
  });
});
