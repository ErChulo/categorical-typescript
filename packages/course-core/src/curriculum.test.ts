import { describe, expect, it } from 'vitest';
import {
  CAPSTONES,
  COURSE_MODULES,
  COURSE_REVISION,
  PHASE_TITLES,
  authoredLessons,
  writtenModules,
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

  it('chains the written modules from M01 and never needs a module with no written lesson', () => {
    const written = writtenModules(COURSE_MODULES);
    expect(written.map((module) => module.id)).toEqual([
      ...new Set(COURSE_MODULES.flatMap(authoredLessons).map((id) => id.slice(0, 3))),
    ]);
    expect(written[0]?.id).toBe('M01');
    written.forEach((module, index) => {
      expect(module.prerequisites).toEqual(index === 0 ? [] : [written[index - 1]?.id]);
    });
    const ids = written.map((module) => module.id);
    for (const module of [...COURSE_MODULES, ...CAPSTONES]) {
      for (const id of module.prerequisites) {
        if (id.startsWith('M')) expect(ids).toContain(id);
      }
    }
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

  it('opens the pilot capstone after M13 and M14 and chains the required prerequisites', () => {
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
    expect(authored).toEqual(['M01.L1', 'M01.L2', 'M02.L1', 'M02.L2', 'M03.L1', 'M03.L2', 'M03.L3', 'M04.L1', 'M04.L2', 'M05.L1', 'M05.L2', 'M06.L1', 'M06.L2', 'M07.L1', 'M07.L2', 'M08.L1', 'M08.L2', 'M09.L1', 'M09.L2', 'M10.L1', 'M10.L2', 'M11.L1', 'M11.L2', 'M12.L1', 'M12.L2', 'M13.L1', 'M13.L2', 'M14.L1', 'M14.L2', 'M15.L1', 'M15.L2', 'M16.L1', 'M16.L2', 'M17.L1', 'M17.L2', 'M18.L1', 'M18.L2', 'M19.L1', 'M19.L2', 'M20.L1', 'M20.L2', 'M21.L1', 'M21.L2', 'M22.L1', 'M22.L2', 'M23.L1', 'M23.L2', 'M24.L1', 'M24.L2', 'M25.L1', 'M25.L2', 'M26.L1', 'M26.L2', 'M27.L1', 'M27.L2', 'M28.L1', 'M28.L2', 'M29.L1', 'M29.L2', 'M30.L1', 'M30.L2', 'M31.L1', 'M31.L2', 'M32.L1', 'M32.L2', 'M33.L1', 'M33.L2', 'M34.L1', 'M34.L2', 'M35.L1', 'M35.L2', 'M36.L1', 'M36.L2', 'M37.L1', 'M37.L2', 'M38.L1', 'M38.L2', 'M39.L1', 'M39.L2', 'M40.L1', 'M40.L2', 'M41.L1', 'M41.L2', 'M42.L1', 'M42.L2', 'M43.L1', 'M43.L2']);
  });
});
