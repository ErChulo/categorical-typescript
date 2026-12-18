/**
 * Count tests in a Playwright JSON list report.
 *
 * `playwright test --list --reporter=json` describes every spec and project without starting a
 * browser. The check uses this count as the source of truth for the documented Chromium test
 * count, including nested describe blocks and per-file totals.
 */

export interface PlaywrightTestCounts {
  /** Number of tests in the chromium project. */
  readonly chromium: number;
  /** Chromium tests by repository-relative spec file. */
  readonly byFile: Readonly<Record<string, number>>;
  /** Test counts for any other project, so an added project stays visible. */
  readonly otherProjects: Readonly<Record<string, number>>;
}

type UnknownRecord = Record<string, unknown>;

function record(value: unknown, label: string): UnknownRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${label} is not an object.`);
  }
  return value as UnknownRecord;
}

function array(value: unknown, label: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new Error(`${label} is not an array.`);
  }
  return value;
}

function normalizeFile(file: string): string {
  const normalized = file.replace(/\\/g, '/').replace(/^\.\//, '');
  if (normalized.startsWith('tests/e2e/')) return normalized;
  return `tests/e2e/${normalized}`;
}

function errorMessage(entry: unknown): string {
  if (typeof entry === 'string') return entry;
  if (typeof entry === 'object' && entry !== null && !Array.isArray(entry)) {
    const message = (entry as UnknownRecord).message;
    if (typeof message === 'string') return message;
  }
  return JSON.stringify(entry);
}

/** Count Chromium tests and tests per file from a Playwright list report. */
export function countPlaywrightTests(report: unknown): PlaywrightTestCounts {
  const root = record(report, 'Playwright list report');
  const errors = root.errors;
  if (Array.isArray(errors) && errors.length > 0) {
    throw new Error(`Playwright reported errors: ${errors.map(errorMessage).join('; ')}`);
  }
  const suites = array(root.suites, 'Playwright list suites');
  const projectCounts: Record<string, number> = {};
  const byFile: Record<string, number> = {};
  let chromium = 0;

  const visit = (rawSuite: unknown, inheritedFile: string | null): void => {
    const suite = record(rawSuite, 'Playwright suite');
    const suiteFile = typeof suite.file === 'string' ? suite.file : inheritedFile;
    if (Array.isArray(suite.specs)) {
      for (const rawSpec of suite.specs) {
        const spec = record(rawSpec, 'Playwright spec');
        const specFile = typeof spec.file === 'string' ? spec.file : suiteFile;
        const tests = array(spec.tests, 'Playwright spec tests');
        for (const rawTest of tests) {
          const test = record(rawTest, 'Playwright test');
          const project = typeof test.projectName === 'string' ? test.projectName : 'unknown';
          projectCounts[project] = (projectCounts[project] ?? 0) + 1;
          if (project === 'chromium') {
            chromium += 1;
            const key = specFile === null ? 'unknown' : normalizeFile(specFile);
            byFile[key] = (byFile[key] ?? 0) + 1;
          }
        }
      }
    }
    if (Array.isArray(suite.suites)) {
      for (const child of suite.suites) visit(child, suiteFile);
    }
  };

  for (const suite of suites) visit(suite, null);
  if (chromium === 0) {
    throw new Error('The Playwright list report holds no chromium tests.');
  }

  const otherProjects: Record<string, number> = {};
  for (const [project, count] of Object.entries(projectCounts)) {
    if (project !== 'chromium') otherProjects[project] = count;
  }
  const sortedFiles = Object.fromEntries(
    Object.entries(byFile).sort(([left], [right]) => left.localeCompare(right)),
  );
  return { chromium, byFile: sortedFiles, otherProjects };
}
