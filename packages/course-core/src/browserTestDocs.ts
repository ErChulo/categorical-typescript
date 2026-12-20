/**
 * Documented Chromium test counts and their checked mentions.
 *
 * The counts come from the real Playwright test list. One scanner checks total and per-spec counts
 * in every listed current-state document, including number words and alternate wordings. A count
 * in a passed result or a phrase about a past addition is history, not a current count, and is
 * skipped.
 */

import { normalizeDocText, parseCountToken } from './docCounts.ts';
import type { PlaywrightTestCounts } from './playwrightList.ts';

export interface BrowserTestCountFacts {
  readonly chromiumTests: number;
  readonly chromiumSmokeTests: number;
  readonly chromiumResponsiveTests: number;
  readonly chromiumWorkbenchTests: number;
  readonly byFile: Readonly<Record<string, number>>;
}

const BROWSER_SPEC_FILES = {
  smoke: 'tests/e2e/smoke.spec.ts',
  responsive: 'tests/e2e/responsive.spec.ts',
  workbench: 'tests/e2e/workbench.spec.ts',
} as const;

/**
 * Current-state registers that can state a browser test count. Historical audit documents are
 * kept out so their dated evidence does not need changes after every new test.
 */
export const BROWSER_TEST_DOCS = [
  'README.md',
  'PRODUCT.md',
  'DESIGN.md',
  'docs/ACCEPTANCE-GATES.md',
  'docs/A11Y-AUDIT.md',
  'docs/AMD-004-GAP.md',
  'docs/AMD-005-GAP.md',
  'docs/AMD-006-GAP.md',
  'docs/AMD-007-GAP.md',
  'docs/AMD-008-GAP.md',
  'docs/AMD-009-GAP.md',
  'docs/AMD-010-GAP.md',
  'docs/ARCHITECTURE.md',
  'docs/CONTENT-SCHEMA.md',
  'docs/CROSS-BROWSER.md',
  'docs/CURRENT-STATE.md',
  'docs/ENVIRONMENT-MATRIX.md',
  'docs/GRADING.md',
  'docs/OPEN-ITEMS.md',
  'docs/PROVENANCE.md',
  'docs/REQUIREMENTS.md',
  'docs/RESPONSIVE-LAYOUT-AUDIT.md',
  'docs/TEST-PLAN.md',
  'docs/TYPESCRIPT-VERSIONS.md',
] as const;

/** Turn Playwright test counts into the facts used by the check. */
export function browserTestFacts(counts: PlaywrightTestCounts): BrowserTestCountFacts {
  return {
    chromiumTests: counts.chromium,
    chromiumSmokeTests: counts.byFile[BROWSER_SPEC_FILES.smoke] ?? 0,
    chromiumResponsiveTests: counts.byFile[BROWSER_SPEC_FILES.responsive] ?? 0,
    chromiumWorkbenchTests: counts.byFile[BROWSER_SPEC_FILES.workbench] ?? 0,
    byFile: counts.byFile,
  };
}

/** Explain any Playwright tests outside the documented Chromium project. */
export function browserProjectProblems(counts: PlaywrightTestCounts): string[] {
  return Object.entries(counts.otherProjects).map(
    ([project, count]) =>
      `Playwright project "${project}" holds ${count} ${count === 1 ? 'test' : 'tests'} outside Chromium; the documented counts cover Chromium only.`,
  );
}

type ExpectedCount = (
  match: RegExpExecArray,
  text: string,
  facts: BrowserTestCountFacts,
) => number | null;

interface BrowserMentionRule {
  readonly label: string;
  readonly pattern: RegExp;
  readonly expected: ExpectedCount;
}

const SPEC_PATH = /tests\/e2e\/[\w.-]+\.spec\.ts/;

const total: ExpectedCount = (_match, _text, facts) => facts.chromiumTests;

function specCount(path: string | undefined, facts: BrowserTestCountFacts): number {
  return path === undefined ? facts.chromiumTests : (facts.byFile[path] ?? 0);
}

const BROWSER_MENTION_RULES: readonly BrowserMentionRule[] = [
  {
    label: 'browser test suite total',
    pattern:
      /\b(?:Chromium(?:\s+browser)?|browser|Playwright)\s+(?:test\s+)?suite\s+(?:has|holds|contains|runs)\s+(\d+|[A-Za-z]+(?:-[A-Za-z]+)?)\s+tests\b/gi,
    expected: total,
  },
  {
    label: 'Chromium browser test row',
    pattern: /\|\s*Chromium browser tests\s*\|\s*(\d+|[A-Za-z]+(?:-[A-Za-z]+)?)\s*\|/gi,
    expected: total,
  },
  {
    label: 'Chromium tests mention',
    pattern: /\b(\d+|[A-Za-z]+(?:-[A-Za-z]+)?)\s+Chromium\s+(?:workbench\s+)?tests\b/gi,
    expected: (match, text, facts) => {
      const following = text.slice(
        match.index + match[0].length,
        match.index + match[0].length + 80,
      );
      if (/^\s+passed\b/i.test(following)) return null;
      if (/workbench/i.test(match[0])) return facts.chromiumWorkbenchTests;
      const before = text.slice(Math.max(0, match.index - 80), match.index);
      const prefixSpec = new RegExp(
        `(${SPEC_PATH.source})\`\\s+(?:has|holds|includes)\\s+$`,
        'i',
      ).exec(before);
      if (prefixSpec !== null) return specCount(prefixSpec[1], facts);
      const suffixSpec = new RegExp(`^\\s+in\\s+\`?(${SPEC_PATH.source})\`?`, 'i').exec(following);
      if (suffixSpec !== null) return specCount(suffixSpec[1], facts);
      return facts.chromiumTests;
    },
  },
  {
    label: 'spec file test count',
    pattern:
      /`tests\/e2e\/[\w.-]+\.spec\.ts`\s+(?:has|holds|includes)\s+(\d+|[A-Za-z]+(?:-[A-Za-z]+)?)\s+(?:smoke\s+)?tests\b/gi,
    expected: (match, _text, facts) => specCount(SPEC_PATH.exec(match[0])?.[0], facts),
  },
  {
    label: 'per-spec test count',
    pattern:
      /\b(\d+|[A-Za-z]+(?:-[A-Za-z]+)?)\s+(?:(?:smoke|responsive|populated-workbench)\s+)?tests in `(tests\/e2e\/[\w.-]+\.spec\.ts)`/gi,
    expected: (match, text, facts) => {
      const before = text.slice(Math.max(0, match.index - 25), match.index);
      if (/\badds\s+$/i.test(before)) return null;
      return specCount(match[2], facts);
    },
  },
  {
    label: 'e2e runs total',
    pattern: /`npm run test:e2e` runs all (\d+|[A-Za-z]+(?:-[A-Za-z]+)?)\b/gi,
    expected: total,
  },
];

/** Scan all listed current-state docs for Chromium counts that disagree with the real suite. */
export function checkBrowserTestCounts(
  docs: ReadonlyMap<string, string>,
  facts: BrowserTestCountFacts,
): { checked: number; failures: string[] } {
  const failures: string[] = [];
  let checked = 0;

  for (const [file, text] of docs) {
    const normalized = normalizeDocText(text);
    for (const rule of BROWSER_MENTION_RULES) {
      rule.pattern.lastIndex = 0;
      let match: RegExpExecArray | null = rule.pattern.exec(normalized);
      while (match !== null) {
        const token = match[1];
        if (token !== undefined) {
          const value = parseCountToken(token);
          const expected = value === null ? null : rule.expected(match, normalized, facts);
          if (value !== null && expected !== null) {
            checked += 1;
            if (value !== expected) {
              const start = Math.max(0, match.index - 40);
              const end = Math.min(normalized.length, match.index + match[0].length + 40);
              failures.push(
                `${file}: "${rule.label}" says ${value}, expected ${expected}: ...${normalized.slice(start, end)}...`,
              );
            }
          }
        }
        match = rule.pattern.exec(normalized);
      }
    }
  }

  return { checked, failures };
}
