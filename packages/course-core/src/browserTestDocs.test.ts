import { describe, expect, it } from 'vitest';
import {
  browserProjectProblems,
  browserTestFacts,
  checkBrowserTestCounts,
} from './browserTestDocs.ts';
import type { PlaywrightTestCounts } from './playwrightList.ts';

const counts: PlaywrightTestCounts = {
  chromium: 45,
  byFile: {
    'tests/e2e/smoke.spec.ts': 25,
    'tests/e2e/responsive.spec.ts': 17,
    'tests/e2e/workbench.spec.ts': 3,
  },
  otherProjects: {},
};

describe('browser test count facts', () => {
  it('maps Playwright counts to the total and per-spec facts', () => {
    expect(browserTestFacts(counts)).toEqual({
      chromiumTests: 45,
      chromiumSmokeTests: 25,
      chromiumResponsiveTests: 17,
      chromiumWorkbenchTests: 3,
      byFile: counts.byFile,
    });
    expect(
      browserTestFacts({ chromium: 1, byFile: {}, otherProjects: {} }),
    ).toEqual({
      chromiumTests: 1,
      chromiumSmokeTests: 0,
      chromiumResponsiveTests: 0,
      chromiumWorkbenchTests: 0,
      byFile: {},
    });
  });

  it('reports tests outside the chromium project', () => {
    expect(browserProjectProblems(counts)).toEqual([]);
    expect(
      browserProjectProblems({ ...counts, otherProjects: { firefox: 2, webkit: 1 } }),
    ).toEqual([
      'Playwright project "firefox" holds 2 tests outside Chromium; the documented counts cover Chromium only.',
      'Playwright project "webkit" holds 1 test outside Chromium; the documented counts cover Chromium only.',
    ]);
  });
});

describe('browser count check', () => {
  const facts = browserTestFacts(counts);

  it('catches alternate total wording in any checked document', () => {
    const docs = new Map([['README.md', 'The Chromium suite has 46 tests.']]);

    const report = checkBrowserTestCounts(docs, facts);

    expect(report.checked).toBe(1);
    expect(report.failures).toHaveLength(1);
    expect(report.failures.join('\n')).toContain('says 46, expected 45');
  });

  it('reports each wrong numeric or word count once', () => {
    const cases = [
      { sentence: 'The suite has 46 Chromium tests.', expected: 'says 46, expected 45' },
      {
        sentence: '`tests/e2e/workbench.spec.ts` has 4 Chromium tests.',
        expected: 'says 4, expected 3',
      },
      {
        sentence: 'four populated-workbench tests in `tests/e2e/workbench.spec.ts`.',
        expected: 'says 4, expected 3',
      },
      { sentence: '`npm run test:e2e` runs all 44.', expected: 'says 44, expected 45' },
    ];

    for (const { sentence, expected } of cases) {
      const report = checkBrowserTestCounts(new Map([['docs/TEST-PLAN.md', sentence]]), facts);

      expect(report.checked).toBe(1);
      expect(report.failures).toHaveLength(1);
      expect(report.failures[0]).toContain(expected);
    }
  });

  it('accepts matching counts and skips dated past-run evidence', () => {
    const docs = new Map([
      ['README.md', 'The Chromium suite has 45 tests.'],
      ['docs/CURRENT-STATE.md', '| Chromium browser tests | 45 |'],
      [
        'docs/TEST-PLAN.md',
        '`npm run test:e2e` runs 45 Chromium tests. `tests/e2e/workbench.spec.ts` holds three tests. `tests/e2e/smoke.spec.ts` holds twenty-five smoke tests. CI installs the system libraries and runs all 45 Chromium tests.',
      ],
      [
        'docs/RESPONSIVE-LAYOUT-AUDIT.md',
        '`tests/e2e/responsive.spec.ts` has 17 tests. The workbench file holds 3 tests in `tests/e2e/workbench.spec.ts`, for 45 Chromium tests in total. The populated-workbench spec adds four tests in `tests/e2e/workbench.spec.ts` in an old update.',
      ],
      [
        'docs/ACCEPTANCE-GATES.md',
        '`tests/e2e/workbench.spec.ts` has three Chromium tests and `tests/e2e/workbench.spec.ts` has three Chromium workbench tests. All 44 Chromium tests passed locally on 2026-12-17. There are three populated-workbench tests in `tests/e2e/workbench.spec.ts`.',
      ],
      [
        'docs/OPEN-ITEMS.md',
        'It holds 45 Chromium tests: 17 tests in `tests/e2e/responsive.spec.ts` and 3 tests in `tests/e2e/workbench.spec.ts`; `npm run test:e2e` runs all 45.',
      ],
    ]);

    const report = checkBrowserTestCounts(docs, facts);

    expect(report.failures).toEqual([]);
    expect(report.checked).toBe(16);
  });
});
