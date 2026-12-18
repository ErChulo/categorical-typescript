import { describe, expect, it } from 'vitest';
import { countPlaywrightTests } from './playwrightList.js';

function chromiumSpec(file: string | undefined, count = 1) {
  return {
    title: 'a test',
    ...(file === undefined ? {} : { file }),
    tests: Array.from({ length: count }, () => ({ projectName: 'chromium' })),
  };
}

describe('countPlaywrightTests', () => {
  it('counts chromium tests across nested suites and groups them by file', () => {
    const report = {
      errors: [],
      suites: [
        { title: 'responsive.spec.ts', file: 'responsive.spec.ts', specs: [chromiumSpec('responsive.spec.ts', 17)] },
        {
          title: 'workbench.spec.ts',
          file: 'workbench.spec.ts',
          specs: [],
          suites: [
            { title: 'desktop', file: 'workbench.spec.ts', specs: [chromiumSpec('workbench.spec.ts')] },
            { title: 'mobile', file: 'workbench.spec.ts', specs: [chromiumSpec(undefined, 2)] },
          ],
        },
      ],
    };

    expect(countPlaywrightTests(report)).toEqual({
      chromium: 20,
      byFile: {
        'tests/e2e/responsive.spec.ts': 17,
        'tests/e2e/workbench.spec.ts': 3,
      },
      otherProjects: {},
    });
  });

  it('normalizes paths and keeps other projects separate', () => {
    const report = {
      suites: [
        {
          title: 'smoke.spec.ts',
          file: 'tests\\e2e\\smoke.spec.ts',
          specs: [
            {
              tests: [{ projectName: 'chromium' }, { projectName: 'firefox' }, { projectName: 'webkit' }],
            },
          ],
        },
      ],
    };

    expect(countPlaywrightTests(report)).toEqual({
      chromium: 1,
      byFile: { 'tests/e2e/smoke.spec.ts': 1 },
      otherProjects: { firefox: 1, webkit: 1 },
    });
  });

  it('fails when Playwright reports errors', () => {
    const report = { errors: [{ message: 'syntax error in workbench.spec.ts' }], suites: [] };

    expect(() => countPlaywrightTests(report)).toThrow(/syntax error in workbench\.spec\.ts/);
  });

  it('fails when the report holds no chromium tests', () => {
    const report = { suites: [{ specs: [{ tests: [{ projectName: 'firefox' }] }] }] };

    expect(() => countPlaywrightTests(report)).toThrow(/no chromium tests/);
  });
});
