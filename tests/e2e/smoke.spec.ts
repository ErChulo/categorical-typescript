import { readFile, writeFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { COURSE_MODULES, type ModuleProgress, type ProgressRecord } from '@ct/course-core';
import { seedPreviewProgress } from './preview.ts';
import {
  CAPSTONE_AND_OFFLINE_TIMEOUT_MS,
  CLEARED_NOTES_WAIT_MS,
  DRAFT_AUTOSAVE_WAIT_MS,
  FORM_AUTOSAVE_WAIT_MS,
  HARNESS_SWEEP_TIMEOUT_MS,
  LONG_SWEEP_TIMEOUT_MS,
  MEDIUM_FLOW_TIMEOUT_MS,
  MULTI_STEP_FLOW_TIMEOUT_MS,
  NOTES_AUTOSAVE_WAIT_MS,
  PAGE_READY_TIMEOUT_MS,
  SHORT_FLOW_TIMEOUT_MS,
} from './timeouts.ts';

/**
 * Browser smoke tests for the shell (OI-031). Each test starts from a fresh browser context,
 * so IndexedDB and localStorage are empty and no draft leaks from another test.
 */

const CHAPTER = '/en/chapter/M01';
const NOW = '2026-12-15T00:00:00.000Z';

/** Lessons added after the initial draft: M05 to M07, M08.L2, and M17 to M43. */
const NEW_LESSON_IDS = COURSE_MODULES.flatMap((module) => {
  const number = Number(module.id.slice(1));
  const added = (number >= 5 && number <= 7) || number >= 17;
  return module.lessons
    .filter((lesson) => lesson.authored && (added || lesson.id === 'M08.L2'))
    .map((lesson) => lesson.id);
});

/** Replace the whole editor text the way a learner would: select all, delete, type. */
async function setEditorText(page: Page, text: string): Promise<void> {
  const editor = page.locator('.exercise-editor .cm-content');
  await editor.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Backspace');
  // `insertText` writes the exact bytes, including newlines, without interpreting keys.
  await page.keyboard.insertText(text);
  await expect(page.getByRole('status').filter({ hasText: /^Saved$/ })).toBeVisible();
}

/** For every date in a region, count the line boxes the date text occupies. */
async function dateLineCounts(region: Locator): Promise<{ date: string; lines: number }[]> {
  return region.evaluate((root) => {
    const text = root.textContent ?? '';
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes: { node: Text; start: number; end: number }[] = [];
    let offset = 0;
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      const value = node.textContent ?? '';
      nodes.push({ node: node as Text, start: offset, end: offset + value.length });
      offset += value.length;
    }
    return [...text.matchAll(/\d{4}-\d{2}-\d{2}/g)].map((match) => {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      const from = nodes.find((part) => start >= part.start && start < part.end);
      const to = nodes.find((part) => end > part.start && end <= part.end);
      if (from === undefined || to === undefined) return { date: match[0], lines: 0 };
      const range = document.createRange();
      range.setStart(from.node, start - from.start);
      range.setEnd(to.node, end - to.start);
      const tops = new Set(
        [...range.getClientRects()]
          .filter((rect) => rect.width > 0 && rect.height > 0)
          .map((rect) => Math.round(rect.top)),
      );
      return { date: match[0], lines: tops.size };
    });
  });
}

async function openChapter(page: Page): Promise<void> {
  await page.goto(CHAPTER);
  await expect(page.locator('.exercise-editor .cm-content')).toBeVisible();
}

/** Write a shape-valid record whose only content is a fabricated pass stamp. */
async function seedForgedPass(page: Page, moduleId: string): Promise<void> {
  await page.addInitScript(
    ({ id, at }: { id: string; at: string }) => {
      const record = {
        schemaVersion: 3,
        courseRevision: '2026.1',
        language: 'en',
        theme: 'light',
        modules: { [id]: { lessonsCompleted: [], passedAt: at, attempts: [] } },
        activeRunId: null,
        runs: [],
        chapterCycles: [],
        runAttempts: [],
        capstones: {},
        createdAt: at,
        updatedAt: at,
      };
      localStorage.setItem('ct.progress.v1', JSON.stringify(record));
    },
    { id: moduleId, at: NOW },
  );
}

test('the dashboard loads in English and gives the main routes', async ({ page }) => {
  await page.goto('/en/dashboard');

  await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
  // The topbar collapses into the drawer at narrow widths, so compare the links by text.
  const navTexts = await page.locator('nav.topbar-nav a').allInnerTexts();
  expect(navTexts).toEqual([
    'Dashboard',
    'Curriculum',
    'Workbench',
    'Excel Casting',
    'Glossary',
    'Sources',
    'Settings',
  ]);
  // The fresh card starts the reviewed pilot: M13, not the unassessed M01.
  await expect(page.getByRole('heading', { name: 'Modules passed' })).toBeVisible();
  await expect(
    page.getByText('The reviewed assessments for modules 13 and 14 can pass their module'),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Start the reviewed pilot' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'M13.L1 →' })).toHaveAttribute(
    'href',
    '/en/chapter/M13#lesson-M13.L1',
  );
  await expect(page.getByText('No module can pass yet.')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Course completion checklist' })).toBeVisible();
  await expect(page.getByText('Certificates are not issued in this revision.')).toBeVisible();
  await expect(page.getByText('Before the certificate')).toHaveCount(0);

  // The Sources panel reads the local manifest: 244 records, grouped by document.
  // The page is opened by URL because the topbar nav moves into the drawer below 1000 px.
  await page.goto('/en/sources');
  await expect(page.getByRole('heading', { level: 1, name: 'Sources' })).toBeVisible();
  await expect(page.locator('li.source-card')).toHaveCount(254); // 244 sources and 10 licences
  await expect(page.locator('#source-SRC-BASH-PROMPT')).toBeVisible();
});

test('module 01 shows both written lessons', async ({ page }) => {
  await page.goto(CHAPTER);

  await expect(page.getByRole('heading', { level: 2, name: 'Files and folders' })).toBeVisible();
  await expect(page.locator('details[data-lesson-anchor="M01.L1"]')).toHaveCount(1);
  await expect(page.locator('details[data-lesson-anchor="M01.L2"]')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 3, name: 'Exercise' })).toBeVisible();

  // Lesson 1.1 lists its nine references, and one links to the record in the Sources panel.
  const firstLesson = page.locator('details[data-lesson-anchor="M01.L1"]');
  await expect(firstLesson.locator('.source-ref-list > li')).toHaveCount(9);
  await expect(firstLesson.getByText('Sources for this lesson')).toBeVisible();
  await firstLesson.getByRole('link', { name: 'Open in the Sources panel' }).first().click();
  await expect(page).toHaveURL(/\/en\/sources#source-SRC-BASH-PROMPT$/);
  await expect(page.locator('#source-SRC-BASH-PROMPT')).toBeVisible();
});

test('the lesson harness renders every new lesson in both languages', async ({ context }) => {
  // The sweep visits 122 pages in a fresh page per lesson; Firefox and WebKit need more time.
  test.setTimeout(HARNESS_SWEEP_TIMEOUT_MS);
  expect(NEW_LESSON_IDS).toHaveLength(61);
  for (const lang of ['en', 'es'] as const) {
    for (const lessonId of NEW_LESSON_IDS) {
      // A fresh page per lesson keeps each renderer process small during this long sweep.
      const page = await context.newPage();
      try {
        await page.goto(`/lesson-harness.html?lesson=${lessonId}&lang=${lang}&theme=light`);
        await expect(page.getByRole('heading', { level: 1, name: new RegExp(lessonId.replace('.', '\\.')) })).toBeVisible();
        await expect(page.locator('.lesson-body')).toBeVisible();
        await expect(page.locator('.lesson-body > section').first().locator('li')).toHaveCount(3);
        await expect(page.locator('ol.example-steps > li').first()).toBeVisible();
        await expect(page.locator('ol.practice > li')).toHaveCount(3);
        await expect(page.locator('.source-ref-list > li').first()).toBeVisible();
        await expect(page.locator('.warn-text')).toHaveCount(0);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
          `${lessonId} ${lang} overflow`,
        ).toBe(true);
      } finally {
        await page.close();
      }
    }
  }

  // Lesson 8.2 has 19 steps, six source records and two expected-error lines in one code step.
  for (const lang of ['en', 'es'] as const) {
    const page = await context.newPage();
    try {
      await page.goto(`/lesson-harness.html?lesson=M08.L2&lang=${lang}&theme=light`);
      const title = lang === 'en' ? 'M08.L2 Laws and tests' : 'M08.L2 Leyes y pruebas';
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await expect(page.locator('ol.example-steps > li')).toHaveCount(19);
      await expect(page.locator('.source-ref-list > li')).toHaveCount(6);
      const errorCode = page.locator('.example-code').filter({ hasText: '@ts-expect-error' });
      await expect(errorCode).toHaveCount(1);
      expect(((await errorCode.textContent()) ?? '').match(/@ts-expect-error/g)?.length).toBe(2);
      const third = page.locator('ol.practice > li').nth(2);
      await expect(third.locator('p').first()).toContainText('NaN');
      await third.locator('summary').click();
      await expect(third.locator('details > p')).toContainText('assert.equal(NaN, NaN)');
    } finally {
      await page.close();
    }
  }
});

test('the sources panel shows 254 cards in both languages', async ({ page }) => {
  test.setTimeout(SHORT_FLOW_TIMEOUT_MS);
  await page.goto('/en/sources');
  await expect(page.getByRole('heading', { level: 1, name: 'Sources' })).toBeVisible({
    timeout: PAGE_READY_TIMEOUT_MS,
  });
  await expect(page.locator('li.source-card')).toHaveCount(254); // 244 records and 10 licences
  await expect(page.locator('#source-SRC-CTFP-KLEISLI-MONAD-M26')).toBeVisible();
  await expect(page.locator('#source-SRC-CTFP-KLEISLI-MONAD-M26')).toContainText(
    'identity arrow for every object',
  );

  await page.goto('/es/sources');
  await expect(page.getByRole('heading', { level: 1, name: 'Fuentes' })).toBeVisible({
    timeout: PAGE_READY_TIMEOUT_MS,
  });
  await expect(page.locator('li.source-card')).toHaveCount(254);
  await expect(page.locator('#source-SRC-CTFP-KLEISLI-MONAD-M26')).toContainText(
    'identity arrow for every object',
  );
});

test('the exercise check reports a wrong answer', async ({ page }) => {
  await openChapter(page);
  await setEditorText(page, 'echo hello');

  await page.getByRole('button', { name: 'Check my answer' }).click();

  const result = page.locator('.exercise-result-fail');
  await expect(result).toBeVisible();
  await expect(result).toContainText('Not yet. Read these lines.');
  await expect(result).toContainText('Line 1: this is not step 1 of the answer.');
});

test('the exercise check accepts the documented answer', async ({ page }) => {
  await openChapter(page);
  await setEditorText(page, 'mkdir -p practice/03\ncd practice/03\ntouch notes.txt\nls');

  await page.getByRole('button', { name: 'Check my answer' }).click();

  const result = page.locator('.exercise-result-pass');
  await expect(result).toBeVisible();
  await expect(result).toContainText('Correct. Your commands match the accepted answer.');
});

test('the language switch keeps the draft', async ({ page }) => {
  await openChapter(page);
  await setEditorText(page, '# my own note\ntouch draft.txt');

  await page.getByRole('button', { name: 'ES', exact: true }).click();

  await expect(page).toHaveURL(/\/es\/chapter\/M01$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Archivos y carpetas' })).toBeVisible();
  const text = await page.locator('.exercise-editor .cm-content').innerText();
  expect(text).toContain('# my own note');
  expect(text).toContain('touch draft.txt');
});

test('the export file brings the draft back on import', async ({ page }, testInfo) => {
  // Read the exact bytes the Export button writes. A download artifact is not kept in every
  // browser, but the Blob is the same file the reader parses.
  await page.addInitScript(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob: Blob) => {
      void blob.text().then((text) => {
        (window as unknown as { __lastExport?: string }).__lastExport = text;
      });
      return create(blob);
    };
  });

  await openChapter(page);
  await setEditorText(page, '# exported note\ntouch keep-me.txt');

  await page.goto('/en/settings');
  await page.getByRole('button', { name: 'Export progress' }).click();
  await expect(page.getByText('Progress file downloaded.')).toBeVisible();
  const exported = await page.waitForFunction(
    () => (window as unknown as { __lastExport?: string }).__lastExport ?? false,
  );
  const text = String(await exported.jsonValue());
  expect(text).toContain('M01.L2.E1');
  expect(text).toContain('touch keep-me.txt');

  // Replace the draft, then import the file that still holds the first text.
  await openChapter(page);
  await setEditorText(page, 'touch replacement.txt');
  await page.goto('/en/settings');
  const exportPath = testInfo.outputPath('categorical-typescript-export.json');
  await writeFile(exportPath, text, 'utf8');
  await page.setInputFiles('input[type=file]', exportPath);
  await expect(page.getByText('Progress imported.')).toBeVisible();

  await page.goto(CHAPTER);
  const restored = await page.locator('.exercise-editor .cm-content').innerText();
  expect(restored).toContain('# exported note');
  expect(restored).toContain('touch keep-me.txt');
  expect(restored).not.toContain('replacement');
});

test('a forged M07 pass does not unlock the M08 composition preview', async ({ page }) => {
  await seedForgedPass(page, 'M07');
  await page.goto('/en/preview/M08.L1');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Lesson preview locked' }),
  ).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('This lesson is locked. Pass M07 first.');
  await expect(page.locator('.composition-lab')).toHaveCount(0);
  await expect(page.locator('.lesson-body')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1, name: /M08\.L1/ })).toHaveCount(0);
});

test('locked lesson previews are blocked and store no progress', async ({ page }) => {
  for (const lang of ['en', 'es'] as const) {
    for (const lessonId of ['M08.L1', 'M08.L2'] as const) {
      await page.goto(`/${lang}/preview/${lessonId}`);
      const heading = lang === 'en' ? 'Lesson preview locked' : 'Vista previa de lección bloqueada';
      const message =
        lang === 'en'
          ? 'This lesson is locked. Pass M07 first.'
          : 'Esta lección está bloqueada. Aprueba M07 primero.';
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      await expect(page.getByRole('status')).toHaveText(message);
      await expect(page.locator('.composition-lab')).toHaveCount(0);
      await expect(page.locator('.lesson-body')).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 1, name: new RegExp(lessonId.replace('.', '\\.')) })).toHaveCount(0);
    }
  }

  const stored = await page.evaluate(async () => ({
    local: Object.keys(localStorage),
    session: Object.keys(sessionStorage),
    databases: (await indexedDB.databases()).map((database) => database.name ?? ''),
  }));
  expect(stored).toEqual({ local: [], session: [], databases: [] });

  await page.goto('/en/curriculum');
  const card = page.locator('li', { has: page.getByRole('heading', { name: /M08/ }) });
  await expect(card.getByRole('link', { name: 'Preview lesson' })).toHaveCount(0);
  await expect(card.getByText('Locked until M07 is passed.')).toBeVisible();

  // A forged mirror that marks M08 passed without M07 must not unlock M09.
  await page.addInitScript((at: string) => {
    const record = {
      schemaVersion: 3,
      courseRevision: '2026.1',
      language: 'en',
      theme: 'light',
      modules: { M08: { lessonsCompleted: [], passedAt: at, attempts: [] } },
      activeRunId: null,
      runs: [],
      chapterCycles: [],
      runAttempts: [],
      capstones: {},
      createdAt: at,
      updatedAt: at,
    };
    localStorage.setItem('ct.progress.v1', JSON.stringify(record));
  }, '2026-12-15T00:00:00.000Z');
  await page.goto('/en/preview/M09.L2');
  await expect(page.getByRole('heading', { level: 1, name: 'Lesson preview locked' })).toBeVisible();
  await expect(page.locator('.lesson-body')).toHaveCount(0);
});

test('hand-edited storage cannot unlock M14 or reveal reference answers', async ({ page }) => {
  await page.addInitScript((now: string) => {
    const forged = {
      schemaVersion: 3,
      courseRevision: '2026.1',
      language: 'en',
      theme: 'light',
      modules: {
        M13: { lessonsCompleted: ['M13.L1', 'M13.L2'], passedAt: now, attempts: [] },
        M14: { lessonsCompleted: ['M14.L1', 'M14.L2'], passedAt: now, attempts: [] },
      },
      activeRunId: null,
      runs: [],
      chapterCycles: [],
      runAttempts: [],
      capstones: {},
      createdAt: now,
      updatedAt: now,
    };
    localStorage.setItem('ct.progress.v1', JSON.stringify(forged));
  }, '2026-12-16T00:00:00.000Z');

  await page.goto('/en/assessment/M14');
  await expect(page.getByRole('heading', { name: 'Stored progress needs attention' })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('Validation detail:');
  await expect(page.getByRole('button', { name: 'Submit attempt' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Reference answers' })).toHaveCount(0);
  const rawBefore = await page.evaluate(() => localStorage.getItem('ct.progress.v1'));
  expect(rawBefore).toContain('"passedAt"');

  // The rejected copy stays intact until the learner downloads it and confirms a fresh start.
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download rejected copy' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^categorical-typescript-rejected-progress-.*\.txt$/);
  const rejectedPath = await download.path();
  if (rejectedPath === null) throw new Error('rejected progress download has no path');
  expect(await readFile(rejectedPath, 'utf8')).toContain('M14');
  await expect(page.getByRole('status')).toContainText('Rejected copy downloaded');
  expect(await page.evaluate(() => localStorage.getItem('ct.progress.v1'))).toBe(rawBefore);

  await page.getByRole('button', { name: 'Start fresh progress' }).click();
  await page.getByRole('button', { name: 'Yes, start fresh progress' }).click();
  await expect.poll(async () => (await readStoredProgress(page)) !== null).toBe(true);
  await expect(page.getByRole('heading', { name: 'Stored progress needs attention' })).toHaveCount(0);

  await page.goto('/en/assessment/M14');
  await expect(page.getByText('This module is locked. Pass M13 first.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Submit attempt' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Reference answers' })).toHaveCount(0);

  await page.goto('/en/preview/M14.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Lesson preview locked' }),
  ).toBeVisible();
  await expect(page.locator('.lesson-body')).toHaveCount(0);

  await page.goto('/en/dashboard');
  const modulesPassed = page.locator('section', {
    has: page.getByRole('heading', { name: 'Modules passed' }),
  });
  await expect(modulesPassed.locator('p.mono')).toHaveText('0 of 43');
});

test('the preview stores no progress', async ({ page }) => {
  await seedPreviewProgress(page);
  await page.goto('/en/preview/M14.L2');
  await expect(page.locator('.lesson-body')).toBeVisible();
  const before = await page.evaluate(() => ({
    local: localStorage.getItem('ct.progress.v1'),
    session: Object.keys(sessionStorage),
  }));
  expect(before.local).not.toBeNull();
  await page.getByRole('heading', { level: 1, name: /M14\.L2/ }).scrollIntoViewIfNeeded();

  const stored = await page.evaluate(async () => ({
    local: localStorage.getItem('ct.progress.v1'),
    session: Object.keys(sessionStorage),
    databases: (await indexedDB.databases()).map((database) => database.name ?? ''),
  }));
  expect(stored.local).toBe(before.local);
  expect(stored.session).toEqual([]);
  expect(stored.databases).toEqual([]);
});

test('forged pass stamps do not unlock later lesson previews', async ({ page }) => {
  test.setTimeout(MEDIUM_FLOW_TIMEOUT_MS);
  const cases = [
    { target: 'M09.L2', prerequisite: 'M08' },
    { target: 'M10.L2', prerequisite: 'M09' },
    { target: 'M11.L2', prerequisite: 'M10' },
    { target: 'M12.L2', prerequisite: 'M11' },
  ] as const;
  await page.goto('/en/preview/M13.L1');
  for (const item of cases) {
    await page.evaluate(
      ({ prerequisite, at }: { prerequisite: string; at: string }) => {
        const record = {
          schemaVersion: 3,
          courseRevision: '2026.1',
          language: 'en',
          theme: 'light',
          modules: {
            [prerequisite]: { lessonsCompleted: [], passedAt: at, attempts: [] },
          },
          activeRunId: null,
          runs: [],
          chapterCycles: [],
          runAttempts: [],
          capstones: {},
          createdAt: at,
          updatedAt: at,
        };
        localStorage.setItem('ct.progress.v1', JSON.stringify(record));
      },
      { prerequisite: item.prerequisite, at: NOW },
    );
    await page.goto(`/en/preview/${item.target}`);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Lesson preview locked' }),
    ).toBeVisible();
    await expect(page.getByRole('status')).toHaveText(
      `This lesson is locked. Pass ${item.prerequisite} first.`,
    );
    await expect(page.locator('.lesson-body')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1, name: new RegExp(item.target) })).toHaveCount(0);
  }
});

test('lesson 13.2 preview shows currying in both languages', async ({ page }) => {
  await page.goto('/en/preview/M13.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'M13.L2 Currying and partial application' }),
  ).toBeVisible();
  await expect(page.locator('ol.example-steps > li')).toHaveCount(16);
  await expect(page.locator('ol.practice > li')).toHaveCount(3);
  await expect(page.locator('.source-ref-list > li')).toHaveCount(2);
  await expect(page.locator('.warn-text')).toHaveCount(0);
  await expect(page.locator('.example-code').filter({ hasText: '@ts-expect-error' })).toHaveCount(1);

  const third = page.locator('ol.practice > li').nth(2);
  await expect(third.locator('p').first()).toContainText('Write generic');
  await third.locator('summary').click();
  await expect(third.locator('details > p')).toContainText('uncurry(curry(g))');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);

  await page.goto('/es/preview/M13.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'M13.L2 Currificación y aplicación parcial' }),
  ).toBeVisible();
  await expect(page.locator('ol.example-steps > li')).toHaveCount(16);
  await expect(page.locator('ol.practice > li')).toHaveCount(3);
  await expect(page.locator('.source-ref-list > li')).toHaveCount(2);
  await expect(page.locator('.warn-text')).toHaveCount(0);
  await expect(page.locator('.example-code').filter({ hasText: '@ts-expect-error' })).toHaveCount(1);

  const thirdSpanish = page.locator('ol.practice > li').nth(2);
  await expect(thirdSpanish.locator('p').first()).toContainText('Escribe');
  await thirdSpanish.locator('summary').click();
  await expect(thirdSpanish.locator('details > p')).toContainText('uncurry(curry(g))');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);
});

test('lesson 14.2 preview shows isomorphisms in both languages', async ({ page }) => {
  await seedPreviewProgress(page);
  await page.goto('/en/preview/M14.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'M14.L2 Isomorphisms and equivalent representations' }),
  ).toBeVisible();
  await expect(page.locator('ol.example-steps > li')).toHaveCount(18);
  await expect(page.locator('ol.practice > li')).toHaveCount(3);
  await expect(page.locator('.source-ref-list > li')).toHaveCount(3);
  await expect(page.locator('.warn-text')).toHaveCount(0);
  await expect(page.locator('.example-code').filter({ hasText: '@ts-expect-error' })).toHaveCount(1);

  const third = page.locator('ol.practice > li').nth(2);
  await expect(third.locator('p').first()).toContainText('Write generic');
  await third.locator('summary').click();
  await expect(third.locator('details > p')).toContainText('from(to(f))');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);

  await page.goto('/es/preview/M14.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'M14.L2 Isomorfismos y representaciones equivalentes' }),
  ).toBeVisible();
  await expect(page.locator('ol.example-steps > li')).toHaveCount(18);
  await expect(page.locator('ol.practice > li')).toHaveCount(3);
  await expect(page.locator('.source-ref-list > li')).toHaveCount(3);
  await expect(page.locator('.warn-text')).toHaveCount(0);
  await expect(page.locator('.example-code').filter({ hasText: '@ts-expect-error' })).toHaveCount(1);

  const thirdSpanish = page.locator('ol.practice > li').nth(2);
  await expect(thirdSpanish.locator('p').first()).toContainText('Escribe funciones genéricas');
  await thirdSpanish.locator('summary').click();
  await expect(thirdSpanish.locator('details > p')).toContainText('from(to(f))');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);
});

/** Read the stored progress text from IndexedDB, the same copy the app loads. */
async function readStoredProgress(page: Page): Promise<string | null> {
  return page.evaluate(async () => {
    return new Promise<string | null>((resolve, reject) => {
      const open = indexedDB.open('categorical-typescript');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        if (!db.objectStoreNames.contains('progress')) {
          db.close();
          resolve(null);
          return;
        }
        const request = db
          .transaction('progress', 'readonly')
          .objectStore('progress')
          .get('ct.progress.v1');
        request.onsuccess = () => {
          const value: unknown = request.result;
          db.close();
          resolve(typeof value === 'string' ? value : null);
        };
        request.onerror = () => {
          db.close();
          reject(request.error);
        };
      };
    });
  });
}

/** Read one module record from the stored progress. */
async function readStoredModule(page: Page, moduleId: string): Promise<ModuleProgress | null> {
  const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
  return stored.modules?.[moduleId] ?? null;
}

/** Fill the evidence, check every rubric box and fill the exact-answer inputs. */
async function fillAssessmentAttempt(
  page: Page,
  facts: readonly string[],
  evidenceText: string,
): Promise<void> {
  const evidence = page.locator('ol.assessment-parts textarea');
  await expect(evidence).toHaveCount(5);
  for (let index = 0; index < await evidence.count(); index += 1) {
    await evidence.nth(index).fill(evidenceText);
  }
  const criteria = page.locator('.rubric-check input');
  for (let index = 0; index < await criteria.count(); index += 1) {
    await criteria.nth(index).check();
  }
  const factInputs = page.locator('.fact-check-input');
  expect(await factInputs.count()).toBe(facts.length);
  for (let index = 0; index < facts.length; index += 1) {
    await factInputs.nth(index).fill(facts[index] ?? '');
  }
}

interface ReviewedAssessmentScenario {
  moduleId: string;
  prerequisiteId: string | null;
  nextModuleId: string | null;
  chapterHeading: RegExp;
  evidenceText: string;
  goodFacts: readonly string[];
  wrongAnswerError: string;
  blankAnswerError: string;
}

const CRITICAL_ERROR_FACTS = ['0', '', '', '', '', '', '', '', '', ''] as const;

const REVIEWED_ASSESSMENT_SCENARIOS: readonly ReviewedAssessmentScenario[] = [
  {
    moduleId: 'M13',
    prerequisiteId: null,
    nextModuleId: 'M14',
    chapterHeading: /M13 Exponential objects/,
    evidenceText: 'The exponential object and the curried rule, in both directions.',
    goodFacts: ['4', '1', 'TS2322', '8', '81', '81', 'TS2345', '160', '100', '200'],
    wrongAnswerError: 'Part exp-counts, check exponential-count: wrong answer.',
    blankAnswerError: 'Part exp-counts, check eval-value: no answer.',
  },
  {
    moduleId: 'M14',
    prerequisiteId: 'M13',
    nextModuleId: null,
    chapterHeading: /M14 Universal properties/,
    evidenceText: 'The three structures and the universal property, in both directions.',
    goodFacts: ['15,625', '15625', '100', 'TS2345', '64', '64', '0', 'undefined', 'basic', 'plus'],
    wrongAnswerError: 'Part ccc-counts, check first-count: wrong answer.',
    blankAnswerError: 'Part ccc-counts, check second-count: no answer.',
  },
];

const M13_SCENARIO = REVIEWED_ASSESSMENT_SCENARIOS.find((scenario) => scenario.moduleId === 'M13');
if (M13_SCENARIO === undefined) throw new Error('the M13 scenario must exist');
const M14_SCENARIO = REVIEWED_ASSESSMENT_SCENARIOS.find((scenario) => scenario.moduleId === 'M14');
if (M14_SCENARIO === undefined) throw new Error('the M14 scenario must exist');

/** The linked lesson opens and its summary lands inside the viewport. */
async function expectLessonInView(page: Page, lessonId: string): Promise<void> {
  const lesson = page.locator(`details[data-lesson-anchor="${lessonId}"]`);
  await expect(lesson).toHaveAttribute('open', '');
  await expect(lesson.locator('.lesson-summary')).toBeInViewport({ ratio: 1 });
}

/** Complete both lessons and pass a reviewed module through the interface, with no seed. */
async function passReviewedModule(page: Page, scenario: ReviewedAssessmentScenario): Promise<void> {
  await page.goto(`/en/chapter/${scenario.moduleId}`);
  await page.getByRole('button', { name: 'Mark lesson complete' }).first().click();
  await expect(page.getByRole('button', { name: 'Mark lesson complete' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await expect(page.locator('.lesson-actions')).toContainText(['Lesson complete', 'Lesson complete']);
  await page.goto(`/en/assessment/${scenario.moduleId}`);
  await expect(page.getByRole('button', { name: 'Submit attempt' })).toBeVisible();
  await fillAssessmentAttempt(page, scenario.goodFacts, scenario.evidenceText);
  await expect(page.getByText(/This part scores/)).toHaveCount(0);
  const textareas = page.locator('ol.assessment-parts textarea');
  for (let index = 0; index < (await textareas.count()); index += 1) {
    await expect(textareas.nth(index)).toHaveValue(scenario.evidenceText);
  }
  await page.getByRole('button', { name: 'Submit attempt' }).click();
  await expect
    .poll(async () => (await readStoredModule(page, scenario.moduleId))?.passedAt ?? null)
    .not.toBeNull();
}

test('the fresh M13 assessment hides reference answers until all three attempts are used', async ({ page }) => {
  test.setTimeout(SHORT_FLOW_TIMEOUT_MS);
  await page.goto('/en/assessment/M13');
  await expect(page.getByRole('button', { name: 'Submit attempt' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Reference answers' })).toHaveCount(0);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (attempt > 0) await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
    await fillAssessmentAttempt(page, CRITICAL_ERROR_FACTS, 'Attempt with wrong exact answers.');
    await expect(page.getByText(/This part scores/)).toHaveCount(0);
    await page.getByRole('button', { name: 'Submit attempt' }).click();
    if (attempt < 2) {
      await expect(page.getByRole('heading', { name: 'Reference answers' })).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Submit attempt' })).toBeVisible();
    } else {
      await expect(page.getByRole('heading', { name: 'Reference answers' })).toBeVisible();
      await expect(page.locator('.reference-answer')).toHaveCount(5);
      await expect(page.getByText('No attempts left. The limit is 3.')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Submit attempt' })).toHaveCount(0);
    }
  }
  await expect
    .poll(async () => (await readStoredModule(page, 'M13'))?.attempts.length ?? 0)
    .toBe(3);
});

test('the M13 assessment stores its selector assignment, restores it and draws non-graded practice sets', async ({
  page,
}) => {
  await page.goto('/en/assessment/M13');
  await expect(page.getByRole('button', { name: 'Submit attempt' })).toBeVisible();
  const assignmentNote = page.getByText(/Assignment: 6 verified items selected from the run seed:/);
  await expect(assignmentNote).toBeVisible();
  const storedAttempts = async () => {
    const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
    return (stored.runAttempts ?? []).map((attempt) => ({
      id: attempt.id,
      purpose: attempt.purpose,
      submittedAt: attempt.submittedAt,
      blueprintId: attempt.assignment.blueprintId,
      count: attempt.assignment.itemIds.length,
    }));
  };
  await expect.poll(storedAttempts).toEqual([
    {
      id: 'ATT-M13-001-01',
      purpose: 'assessment',
      submittedAt: null,
      blueprintId: 'M13-PILOT',
      count: 6,
    },
  ]);

  await page.reload();
  await expect(page.getByRole('button', { name: 'Submit attempt' })).toBeVisible();
  await expect(assignmentNote).toBeVisible();
  await expect.poll(async () => (await storedAttempts()).length).toBe(1);

  await page.getByRole('button', { name: 'Draw practice set' }).click();
  await expect(page.locator('.practice-item')).toHaveCount(3);
  await expect(
    page.getByText(
      'Practice set of 3 verified items. Answers are not stored and do not change your grades.',
    ),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Draw another practice set' }).click();
  await expect
    .poll(async () =>
      (await storedAttempts())
        .filter((attempt) => attempt.purpose === 'practice')
        .map((attempt) => ({ ...attempt, submittedAt: attempt.submittedAt === null ? null : 'closed' })),
    )
    .toEqual([
      {
        id: 'ATT-M13-001-P01',
        purpose: 'practice',
        submittedAt: null,
        blueprintId: 'M13-PILOT-practice',
        count: 3,
      },
      {
        id: 'ATT-M13-001-P02',
        purpose: 'practice',
        submittedAt: null,
        blueprintId: 'M13-PILOT-practice',
        count: 3,
      },
    ]);
  expect(await readStoredModule(page, 'M13')).toBeNull();
});

test('import rejects forged progress and leaves the current record unchanged', async ({ page }, testInfo) => {
  await page.goto('/en/dashboard');
  await expect.poll(async () => readStoredProgress(page)).not.toBeNull();
  const original = JSON.parse((await readStoredProgress(page)) ?? '{}') as ProgressRecord;
  const forged: ProgressRecord = {
    ...original,
    modules: {
      ...original.modules,
      M01: { lessonsCompleted: [], passedAt: NOW, attempts: [] },
    },
  };
  const exportPath = testInfo.outputPath('forged-progress.json');
  await writeFile(
    exportPath,
    JSON.stringify({
      format: 'categorical-typescript-export',
      formatVersion: 1,
      progress: forged,
      code: { schemaVersion: 1, drafts: [] },
    }),
    'utf8',
  );

  await page.goto('/en/settings');
  await page.setInputFiles('input[type=file]', exportPath);
  await expect(
    page.getByRole('status').filter({ hasText: 'Progress file rejected' }),
  ).toBeVisible();
  await expect(page.getByText('no reviewed assessment')).toBeVisible();
  await expect(page.getByText('Progress imported.')).toHaveCount(0);

  await page.goto('/en/dashboard');
  const modulesPassed = page.locator('section', {
    has: page.getByRole('heading', { name: 'Modules passed' }),
  });
  await expect(modulesPassed.locator('p.mono')).toHaveText('0 of 43');
  const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as ProgressRecord;
  expect(stored.modules['M01']?.passedAt ?? null).toBeNull();
  expect(stored.updatedAt).toBe(original.updatedAt);
});

test('the Excel track opens and leaves the core progress unchanged', async ({ page }) => {
  await page.goto('/en/dashboard');
  const modulesPassed = page.locator('section', {
    has: page.getByRole('heading', { name: 'Modules passed' }),
  });
  await expect(modulesPassed.locator('p.mono')).toHaveText('0 of 43');
  await expect.poll(async () => readStoredProgress(page)).not.toBeNull();
  const before = await readStoredProgress(page);

  await page.goto('/en/excel');
  await expect(page.getByRole('heading', { level: 1, name: 'Excel Casting' })).toBeVisible();
  await expect(page.locator('.module-list > li')).toHaveCount(15);
  await page.getByRole('link', { name: 'Open this module' }).click();
  await expect(page).toHaveURL(/\/en\/excel\/XL04$/);
  await expect(page.locator('.excel-code')).toContainText('=LET(fnDouble');

  await page.getByRole('button', { name: 'Legacy formula' }).click();
  await expect(page.locator('.excel-code')).toContainText('=2*A1+10');
  await expect(page.locator('tbody tr')).toHaveCount(4);
  await expect(page.getByRole('status').filter({ hasText: 'Not run in Excel' })).toBeVisible();

  await page.goto('/en/dashboard');
  await expect(modulesPassed.locator('p.mono')).toHaveText('0 of 43');
  const after = await readStoredProgress(page);
  expect(after).toBe(before);
});

for (const scenario of REVIEWED_ASSESSMENT_SCENARIOS) {
  const { moduleId, prerequisiteId } = scenario;

  test(`the reviewed ${moduleId} assessment records a module pass end to end`, async ({ page }) => {
    test.setTimeout(MULTI_STEP_FLOW_TIMEOUT_MS);
    if (prerequisiteId === null) {
      // M13 is the reviewed pilot entry: the dashboard links to its first lesson, then the
      // chapter links to its assessment.
      await page.goto('/en/dashboard');
      await page.getByRole('link', { name: 'M13.L1 →' }).click();
      await expect(page).toHaveURL(/\/en\/chapter\/M13#lesson-M13\.L1$/);
      await expect(page.locator('.banner-warn')).toHaveCount(0);
      await expectLessonInView(page, 'M13.L1');
      await page.getByRole('link', { name: 'Open the assessment' }).click();
      await expect(page).toHaveURL(/\/en\/assessment\/M13$/);
      await expect(page.getByRole('heading', { level: 1, name: 'Assessment' })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: 'Submit attempt' })).toBeVisible();
      await expect(page.getByText(/This module is locked\./)).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Reference answers' })).toHaveCount(0);
    } else {
      // A locked module must not show the form or reveal reference answers.
      await page.goto(`/en/assessment/${moduleId}`);
      await expect(page.getByText(`This module is locked. Pass ${prerequisiteId} first.`)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Submit attempt' })).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Reference answers' })).toHaveCount(0);

      // M14 still requires M13 to pass, so pass the real M13 pilot through the interface.
      await passReviewedModule(page, M13_SCENARIO);
    }

    await page.goto(`/en/chapter/${moduleId}`);
    await expect(
      page.getByRole('heading', { level: 1, name: scenario.chapterHeading }),
    ).toBeVisible();
    await expect(page.locator('.banner-warn')).toHaveCount(0);
    await page.getByRole('button', { name: 'Mark lesson complete' }).first().click();
    await expect(page.getByRole('button', { name: 'Mark lesson complete' })).toHaveCount(1);

    await page.goto(`/en/assessment/${moduleId}`);
    await expect(
      page.getByText(`This is an agent-reviewed assessment (${moduleId}).`),
    ).toBeVisible();
    await expect(
      page.getByText(/Reference answers appear only after a pass or three attempts\./),
    ).toBeVisible();
    await expect(page.locator('ol.assessment-parts > li')).toHaveCount(5);
    await expect(page.locator('.rubric-check input')).toHaveCount(20);
    await expect(page.locator('.fact-check-input')).toHaveCount(10);
    await expect(page.getByRole('group', { name: 'Exact answers' })).toHaveCount(5);
    await expect(page.getByRole('heading', { name: 'Reference answers' })).toHaveCount(0);

    // Every rubric box checked adds no points: a wrong or blank exact answer gives 0 and a critical error.
    await fillAssessmentAttempt(page, CRITICAL_ERROR_FACTS, scenario.evidenceText);
    await expect(page.getByText(/This part scores/)).toHaveCount(0);
    await page.getByRole('button', { name: 'Submit attempt' }).click();
    await expect(page.locator('.attempt-result')).toContainText('Critical error');
    await expect(page.locator('.attempt-result')).toContainText('Score: 0 of 100.');
    await expect(page.locator('.attempt-result')).toContainText(scenario.wrongAnswerError);
    await expect(page.locator('.attempt-result')).toContainText(scenario.blankAnswerError);
    await expect(page.getByText(/The attempt passed, but the module is not passed yet/)).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Reference answers' })).toHaveCount(0);
    await expect.poll(async () => {
      const storedModule = await readStoredModule(page, moduleId);
      return [
        storedModule?.passedAt ?? null,
        storedModule?.attempts.length ?? 0,
        storedModule?.attempts[0]?.status ?? null,
        storedModule?.attempts[0]?.passed ?? null,
      ];
    }).toEqual([null, 1, 'CRITICAL_ERROR', false]);

    // The retry with the exact answers passes, pending the last lesson. No retries remain, so
    // the reference answers appear now.
    await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
    await fillAssessmentAttempt(page, scenario.goodFacts, scenario.evidenceText);
    await expect(page.getByText(/This part scores/)).toHaveCount(0);
    await page.getByRole('button', { name: 'Submit attempt' }).click();
    await expect(page.locator('.attempt-result')).toContainText('Score: 100 of 100.');
    await expect(page.getByText(/The attempt passed, but the module is not passed yet/)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Reference answers' })).toBeVisible();
    await expect.poll(async () => {
      const storedModule = await readStoredModule(page, moduleId);
      return [storedModule?.passedAt ?? null, storedModule?.attempts.length ?? 0];
    }).toEqual([null, 2]);

    // The pass must reconcile when the last lesson arrives, not strand the learner.
    await page.goto(`/en/chapter/${moduleId}`);
    await page.getByRole('button', { name: 'Mark lesson complete' }).click();
    await expect(page.locator('.lesson-actions')).toContainText(['Lesson complete', 'Lesson complete']);
    await expect
      .poll(async () => (await readStoredModule(page, moduleId))?.passedAt ?? null)
      .not.toBeNull();

    await page.goto(`/en/assessment/${moduleId}`);
    await expect(
      page.getByText(`Module ${moduleId} is passed. The next module is available.`),
    ).toBeVisible();
    await expect(page.locator('.reference-answer')).toHaveCount(5);
    await expect(page.locator('.attempt-list')).toContainText('100');

    const storedModule = await readStoredModule(page, moduleId);
    if (storedModule === null) throw new Error(`stored progress for ${moduleId} is missing`);
    expect(storedModule.passedAt).not.toBeNull();
    expect(storedModule.attempts).toHaveLength(2);
    expect(storedModule.attempts.map((attempt) => attempt.status)).toEqual([
      'CRITICAL_ERROR',
      'PASSED',
    ]);
    expect(storedModule.attempts.map((attempt) => attempt.passed)).toEqual([false, true]);

    if (scenario.nextModuleId !== null) {
      // Passing this module must unlock the next assessment.
      await page.goto(`/en/assessment/${scenario.nextModuleId}`);
      await expect(
        page.getByText(`This module is locked. Pass ${moduleId} first.`),
      ).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Submit attempt' })).toBeVisible();
    }
  });
}

test('the dashboard continues to M14 after an M13 pass', async ({ page }) => {
  test.setTimeout(MEDIUM_FLOW_TIMEOUT_MS);
  // Prior M01 lesson work must not pull the post-pass dashboard back to M01.
  await page.goto('/en/chapter/M01');
  await page.getByRole('button', { name: 'Mark lesson complete' }).first().click();
  await expect(page.getByRole('button', { name: 'Mark lesson complete' })).toHaveCount(1);

  await passReviewedModule(page, M13_SCENARIO);
  await page.goto('/en/dashboard');

  const progressSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Modules passed' }),
  });
  await expect(progressSection.locator('p.mono')).toHaveText('1 of 43');
  await expect(page.getByRole('heading', { name: 'Start the reviewed pilot' })).toHaveCount(0);

  const nextSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Continue where you stopped' }),
  });
  await expect(nextSection.getByRole('heading', { level: 3 })).toContainText('M14');
  await expect(nextSection).toContainText('Next incomplete lesson: M14.L1.');
  await expect(nextSection.getByRole('link', { name: /^M01/ })).toHaveCount(0);
  await nextSection.getByRole('link', { name: 'M14.L1 →' }).click();
  await expect(page).toHaveURL(/\/en\/chapter\/M14#lesson-M14\.L1$/);
  await expectLessonInView(page, 'M14.L1');
});

test('the dashboard links to the assessment when all M13 lessons are done', async ({ page }) => {
  await page.goto('/en/chapter/M13');
  await page.getByRole('button', { name: 'Mark lesson complete' }).first().click();
  await expect(page.getByRole('button', { name: 'Mark lesson complete' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await expect(page.locator('.lesson-actions')).toContainText(['Lesson complete', 'Lesson complete']);

  await page.goto('/en/dashboard');
  const nextSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Continue where you stopped' }),
  });
  await expect(nextSection.getByRole('heading', { level: 3 })).toContainText('M13');
  await expect(nextSection).toContainText(
    'All written lessons are complete. Take the assessment next.',
  );
  const assessmentLink = nextSection.getByRole('link', { name: 'M13 assessment →' });
  await expect(assessmentLink).toBeVisible();
  await assessmentLink.click();
  await expect(page).toHaveURL(/\/en\/assessment\/M13$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Assessment' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('heading', { name: 'Assessment' })).toBeVisible();
});

test('the dashboard continues to M15 after M14 and falls back to M01 after M15 lessons', async ({ page }) => {
  test.setTimeout(MULTI_STEP_FLOW_TIMEOUT_MS);
  // Finish only M01.L1 before the reviewed passes, so the later fallback points to a later lesson.
  await page.goto('/en/chapter/M01');
  await page.getByRole('button', { name: 'Mark lesson complete' }).first().click();
  await expect(page.getByRole('button', { name: 'Mark lesson complete' })).toHaveCount(1);
  await passReviewedModule(page, M13_SCENARIO);
  await passReviewedModule(page, M14_SCENARIO);

  await page.goto('/en/dashboard');
  const nextSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Continue where you stopped' }),
  });
  await expect(nextSection.getByRole('heading', { level: 3 })).toContainText('M15');
  await expect(nextSection).toContainText('Next incomplete lesson: M15.L1.');
  await expect(nextSection.getByRole('link', { name: 'M15.L1 →' })).toBeVisible();
  await expect(nextSection.getByRole('link', { name: /^M01/ })).toHaveCount(0);
  await nextSection.getByRole('link', { name: 'M15.L1 →' }).click();
  await expect(page).toHaveURL(/\/en\/chapter\/M15#lesson-M15\.L1$/);
  await expectLessonInView(page, 'M15.L1');

  // Finish both written M15 lessons. M15 has no reviewed assessment, so M01.L2 is next.
  await page.getByRole('button', { name: 'Mark lesson complete' }).first().click();
  await expect(page.getByRole('button', { name: 'Mark lesson complete' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await expect(page.locator('.lesson-actions')).toContainText(['Lesson complete', 'Lesson complete']);

  await page.goto('/en/dashboard');
  const fallbackSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Continue where you stopped' }),
  });
  await expect(fallbackSection.getByRole('heading', { level: 3 })).toContainText('M01');
  await expect(fallbackSection.getByRole('link', { name: 'M01.L2 →' })).toBeVisible();
  await expect(page.getByRole('link', { name: /M15/ })).toHaveCount(0);
  await fallbackSection.getByRole('link', { name: 'M01.L2 →' }).click();
  await expect(page).toHaveURL(/\/en\/chapter\/M01#lesson-M01\.L2$/);
  await expectLessonInView(page, 'M01.L2');

  // Finish the last remaining written lesson.
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await expect(page.locator('.lesson-actions')).toContainText(['Lesson complete', 'Lesson complete']);

  await page.goto('/en/dashboard');
  await expect(page.getByRole('heading', { name: 'No written module remains' })).toBeVisible();
  await expect(
    page.getByText(
      'You completed every written lesson and every reviewed assessment in this revision.',
    ),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Continue where you stopped' })).toHaveCount(0);
  await page.getByRole('link', { name: 'View the curriculum' }).click();
  await expect(page).toHaveURL(/\/en\/curriculum$/);
});

test('the reviewed C01 through C06 pilots are locked, open after their prerequisites and record passes with exact answers', async ({ page }, testInfo) => {
  test.setTimeout(CAPSTONE_AND_OFFLINE_TIMEOUT_MS);
  await page.goto('/en/capstone/C06');
  await expect(
    page.getByRole('heading', { level: 1, name: /C06 Complete offline actuarial SPA/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: C05.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);

  await page.goto('/en/capstone/C05');
  await expect(
    page.getByRole('heading', { level: 1, name: /C05 Configurable business-rule engine/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: C04.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);

  await page.goto('/en/capstone/C04');
  await expect(
    page.getByRole('heading', { level: 1, name: /C04 DB pension valuation engine/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: C03.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);

  await page.goto('/en/capstone/C03');
  await expect(
    page.getByRole('heading', { level: 1, name: /C03 Participant data validation and reconciliation/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: C02.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);

  await page.goto('/en/capstone/C02');
  await expect(
    page.getByRole('heading', { level: 1, name: /C02 Actuarial equivalence library/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: C01.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);

  await page.goto('/en/capstone/C01');
  await expect(
    page.getByRole('heading', { level: 1, name: /C01 Pension eligibility and vesting engine/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);

  await page.goto('/en/dashboard');
  const capstoneSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Capstones' }),
  });
  const c01Card = capstoneSection.locator('li', {
    has: page.getByRole('heading', { name: /C01/ }),
  });
  await expect(
    c01Card.getByText('Locked until these prerequisites pass: M13, M14.'),
  ).toBeVisible();
  await expect(capstoneSection.getByRole('link', { name: 'Open workspace' })).toHaveCount(0);

  // Pass the reviewed pilot through the interface: M13 first, then M14.
  await passReviewedModule(page, M13_SCENARIO);
  await passReviewedModule(page, M14_SCENARIO);

  await page.goto('/en/dashboard');
  const openLink = capstoneSection.getByRole('link', { name: 'Open workspace' }).first();
  await expect(openLink).toHaveAttribute('href', '/en/capstone/C01');
  await openLink.click();
  await expect(page).toHaveURL(/\/en\/capstone\/C01$/);
  await expect(
    page.getByRole('heading', { level: 1, name: /C01 Pension eligibility and vesting engine/ }),
  ).toBeVisible();
  await expect(page.getByText(/checks-only pilot gate/)).toBeVisible();
  await expect(
    page.getByText(
      'This capstone has no authored project brief or reviewed assessment in this build.',
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/TypeScript does not run in this browser build/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toBeDisabled();

  const workspaceSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Project workspace' }),
  });
  const editor = page.locator('.capstone-editor .cm-content');
  await expect(editor).toBeVisible();
  await editor.click();
  await page.keyboard.insertText(
    'type Candidate = { age: number };\nconst eligible = (c: Candidate): boolean => c.age >= 65;',
  );
  await expect(
    workspaceSection.getByRole('status').filter({ hasText: /^Saved$/ }),
  ).toBeVisible();

  // Reload must keep the saved source draft.
  await page.reload();
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('type Candidate');
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('c.age >= 65');

  // A hand-built record that adds a C01 pass without a passing attempt fails import validation
  // and leaves the needs-attention state out of the stored record.
  const currentText = await readStoredProgress(page);
  if (currentText === null) throw new Error('stored progress is missing');
  const current = JSON.parse(currentText) as ProgressRecord;
  const forgedAt = new Date(Date.parse(current.createdAt) + 86_400_000).toISOString();
  const forged: ProgressRecord = {
    ...current,
    capstones: {
      ...current.capstones,
      C01: { passedAt: forgedAt, evidence: 'Forged capstone pass.', attempts: [] },
    },
  };
  const forgedPath = testInfo.outputPath('forged-capstone-progress.json');
  await writeFile(
    forgedPath,
    JSON.stringify({
      format: 'categorical-typescript-export',
      formatVersion: 1,
      progress: forged,
      code: { schemaVersion: 1, drafts: [] },
    }),
    'utf8',
  );
  await page.goto('/en/settings');
  await page.setInputFiles('input[type=file]', forgedPath);
  await expect(
    page.getByRole('status').filter({ hasText: 'Progress file rejected' }),
  ).toBeVisible();
  await expect(page.getByText('marked passed without a passing capstone attempt')).toBeVisible();
  await expect(page.getByText('Progress imported.')).toHaveCount(0);

  await page.goto('/en/capstone/C01');
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toBeVisible();
  await expect(page.getByText('Capstone C01 is passed.')).toHaveCount(0);
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['C01'] ?? null;
    })
    .toBeNull();

  // The reviewed pilot form has five parts, ten exact-answer checks and five evidence fields.
  await expect(page.getByRole('heading', { name: 'Capstone assessment' })).toBeVisible();
  await expect(page.locator('.assessment-part')).toHaveCount(5);
  await expect(page.locator('.fact-check-input')).toHaveCount(10);
  const partEvidence = page.locator('.assessment-part textarea');
  await expect(partEvidence).toHaveCount(5);
  const answers = [
    '3',
    '145442',
    '80',
    '300',
    'normal, early, deferred-vested, not-eligible',
    'early',
    '64',
    '4096',
    '17',
    'early',
  ];
  const factInputs = page.locator('.fact-check-input');
  for (let index = 0; index < answers.length; index += 1) {
    await factInputs.nth(index).fill(answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await partEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: exact answers derived and local tests planned.`);
  }

  // Correct answers with blank notes cannot record the attempt or a pass.
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  const notesBlocked = page.getByRole('alert');
  await expect(notesBlocked).toContainText('The attempt was not recorded.');
  await expect(notesBlocked).toContainText('Capstone C01 has no evidence.');
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['C01'] ?? null;
    })
    .toBeNull();

  // A wrong exact answer on the shipped C01 registry records a failed variant 1 attempt.
  await factInputs.nth(0).fill('999');
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Attempt 2 of 3')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['C01'];
      return entry === undefined
        ? null
        : {
            passedAt: entry.passedAt,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passedAt: null,
      attempts: [{ variant: 1, score: 80, status: 'CRITICAL_ERROR' }],
    });
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);

  // A stored attempt resets the form, so variant 2 needs fresh exact answers, part evidence and notes.
  for (let index = 0; index < answers.length; index += 1) {
    await factInputs.nth(index).fill(answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await partEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: exact answers derived and local tests passed.`);
  }
  const evidenceText =
    'Local npx tsc --noEmit and core tests passed; this browser checks exact answers only.';
  await page.getByLabel('Evidence and notes').fill(evidenceText);
  await page.waitForTimeout(NOTES_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Capstone C01 is passed.')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['C01'];
      return entry === undefined
        ? null
        : {
            passed: entry.passedAt !== null,
            evidence: entry.evidence,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passed: true,
      evidence: evidenceText,
      attempts: [
        { variant: 1, score: 80, status: 'CRITICAL_ERROR' },
        { variant: 2, score: 100, status: 'PASSED' },
      ],
    });

  await page.reload();
  await expect(page.getByText('Capstone C01 is passed.')).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);

  // The C01 pass opens C02 from the dashboard and on its own route.
  await page.goto('/en/dashboard');
  const c02Card = capstoneSection.locator('li', {
    has: page.getByRole('heading', { name: /C02/ }),
  });
  await expect(c02Card.getByRole('link', { name: 'Open workspace' })).toHaveAttribute(
    'href',
    '/en/capstone/C02',
  );
  const c03LockedCard = capstoneSection.locator('li', {
    has: page.getByRole('heading', { name: /C03/ }),
  });
  await expect(
    c03LockedCard.getByText('Locked until these prerequisites pass: C02.'),
  ).toBeVisible();
  await expect(c03LockedCard.getByRole('link', { name: 'Open workspace' })).toHaveCount(0);
  await page.goto('/en/capstone/C02');
  await expect(
    page.getByRole('heading', { level: 1, name: /C02 Actuarial equivalence library/ }),
  ).toBeVisible();
  await expect(page.getByText(/checks-only pilot gate/)).toBeVisible();
  await expect(
    page.getByText(
      'This capstone has no authored project brief or reviewed assessment in this build.',
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/TypeScript does not run in this browser build/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toBeDisabled();

  const c02Editor = page.locator('.capstone-editor .cm-content');
  await expect(c02Editor).toBeVisible();
  await c02Editor.click();
  await page.keyboard.insertText(
    'type BasisName = "basis-a" | "basis-b";\nconst weights = [4, 3, 2, 1];',
  );
  await expect(
    workspaceSection.getByRole('status').filter({ hasText: /^Saved$/ }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('type BasisName');
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('[4, 3, 2, 1]');

  await expect(page.getByRole('heading', { name: 'Capstone assessment' })).toBeVisible();
  await expect(page.locator('.assessment-part')).toHaveCount(5);
  await expect(page.locator('.fact-check-input')).toHaveCount(10);
  const c02Answers = [
    '2000',
    '3000',
    '2000',
    '15625',
    '3125',
    '36',
    '300',
    '21',
    'basis-b',
    '7',
  ];
  const c02Inputs = page.locator('.fact-check-input');
  for (let index = 0; index < c02Answers.length; index += 1) {
    await c02Inputs.nth(index).fill(c02Answers[index]!);
  }
  const c02PartEvidence = page.locator('.assessment-part textarea');
  await expect(c02PartEvidence).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) {
    await c02PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: C02 exact answers derived and local tests planned.`);
  }

  // Correct answers with blank notes cannot record the C02 attempt or a pass.
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  const c02NotesBlocked = page.getByRole('alert');
  await expect(c02NotesBlocked).toContainText('The attempt was not recorded.');
  await expect(c02NotesBlocked).toContainText('Capstone C02 has no evidence.');
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['C02'] ?? null;
    })
    .toBeNull();

  // A wrong exact answer records a failed variant 1 attempt at 80 points; the other parts pass.
  await c02Inputs.nth(0).fill('9999');
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Attempt 2 of 3')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['C02'];
      return entry === undefined
        ? null
        : {
            passedAt: entry.passedAt,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passedAt: null,
      attempts: [{ variant: 1, score: 80, status: 'CRITICAL_ERROR' }],
    });
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);

  // A stored attempt resets the form, so variant 2 needs fresh exact answers, evidence and notes.
  for (let index = 0; index < c02Answers.length; index += 1) {
    await c02Inputs.nth(index).fill(c02Answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await c02PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: C02 exact answers derived and local tests passed.`);
  }
  const c02EvidenceText =
    'Local npx tsc --noEmit and core tests passed for C02; this browser checks exact answers only.';
  await page.getByLabel('Evidence and notes').fill(c02EvidenceText);
  await page.waitForTimeout(NOTES_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Capstone C02 is passed.')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['C02'];
      return entry === undefined
        ? null
        : {
            passed: entry.passedAt !== null,
            evidence: entry.evidence,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passed: true,
      evidence: c02EvidenceText,
      attempts: [
        { variant: 1, score: 80, status: 'CRITICAL_ERROR' },
        { variant: 2, score: 100, status: 'PASSED' },
      ],
    });

  await page.reload();
  await expect(page.getByText('Capstone C02 is passed.')).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);

  // The C02 pass opens C03 from the dashboard and on its own route.
  await page.goto('/en/dashboard');
  const c03OpenCard = capstoneSection.locator('li', {
    has: page.getByRole('heading', { name: /C03/ }),
  });
  await expect(c03OpenCard.getByRole('link', { name: 'Open workspace' })).toHaveAttribute(
    'href',
    '/en/capstone/C03',
  );
  await page.goto('/en/capstone/C03');
  await expect(
    page.getByRole('heading', { level: 1, name: /C03 Participant data validation and reconciliation/ }),
  ).toBeVisible();
  await expect(page.getByText(/checks-only pilot gate/)).toBeVisible();
  await expect(
    page.getByText(
      'This capstone has no authored project brief or reviewed assessment in this build.',
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/TypeScript does not run in this browser build/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toBeDisabled();

  const c03Editor = page.locator('.capstone-editor .cm-content');
  await expect(c03Editor).toBeVisible();
  await c03Editor.click();
  await page.keyboard.insertText(
    'type Status = "active" | "terminated";\nconst bounds = { ageYears: [0, 120] };',
  );
  await expect(
    workspaceSection.getByRole('status').filter({ hasText: /^Saved$/ }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('type Status');
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('[0, 120]');

  await expect(page.getByRole('heading', { name: 'Capstone assessment' })).toBeVisible();
  await expect(page.locator('.assessment-part')).toHaveCount(5);
  await expect(page.locator('.fact-check-input')).toHaveCount(10);
  const c03Answers = [
    '5',
    'invalid-id',
    'LK-007',
    '3',
    '2',
    'status,annualUnits',
    '6',
    '3',
    '1080',
    '1',
  ];
  const c03Inputs = page.locator('.fact-check-input');
  for (let index = 0; index < c03Answers.length; index += 1) {
    await c03Inputs.nth(index).fill(c03Answers[index]!);
  }
  const c03PartEvidence = page.locator('.assessment-part textarea');
  await expect(c03PartEvidence).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) {
    await c03PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: C03 exact answers derived and local tests planned.`);
  }

  // Correct answers with blank notes cannot record the C03 attempt or a pass.
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  const c03NotesBlocked = page.getByRole('alert');
  await expect(c03NotesBlocked).toContainText('The attempt was not recorded.');
  await expect(c03NotesBlocked).toContainText('Capstone C03 has no evidence.');
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['C03'] ?? null;
    })
    .toBeNull();

  // A wrong exact answer records a failed variant 1 attempt at 80 points; the other parts pass.
  await c03Inputs.nth(0).fill('999');
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Attempt 2 of 3')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['C03'];
      return entry === undefined
        ? null
        : {
            passedAt: entry.passedAt,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passedAt: null,
      attempts: [{ variant: 1, score: 80, status: 'CRITICAL_ERROR' }],
    });
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);

  // A stored attempt resets the form, so variant 2 needs fresh exact answers, evidence and notes.
  for (let index = 0; index < c03Answers.length; index += 1) {
    await c03Inputs.nth(index).fill(c03Answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await c03PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: C03 exact answers derived and local tests passed.`);
  }
  const c03EvidenceText =
    'Local npx tsc --noEmit and core tests passed for C03; this browser checks exact answers only.';
  await page.getByLabel('Evidence and notes').fill(c03EvidenceText);
  await page.waitForTimeout(NOTES_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Capstone C03 is passed.')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['C03'];
      return entry === undefined
        ? null
        : {
            passed: entry.passedAt !== null,
            evidence: entry.evidence,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passed: true,
      evidence: c03EvidenceText,
      attempts: [
        { variant: 1, score: 80, status: 'CRITICAL_ERROR' },
        { variant: 2, score: 100, status: 'PASSED' },
      ],
    });

  await page.reload();
  await expect(page.getByText('Capstone C03 is passed.')).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);

  // The C03 pass opens C04 from the dashboard and on its own route.
  await page.goto('/en/dashboard');
  const c04OpenCard = capstoneSection.locator('li', {
    has: page.getByRole('heading', { name: /C04/ }),
  });
  await expect(c04OpenCard.getByRole('link', { name: 'Open workspace' })).toHaveAttribute(
    'href',
    '/en/capstone/C04',
  );
  await page.goto('/en/capstone/C04');
  await expect(
    page.getByRole('heading', { level: 1, name: /C04 DB pension valuation engine/ }),
  ).toBeVisible();
  await expect(page.getByText(/checks-only pilot gate/)).toBeVisible();
  await expect(
    page.getByText(
      'This capstone has no authored project brief or reviewed assessment in this build.',
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/TypeScript does not run in this browser build/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toBeDisabled();

  const c04Editor = page.locator('.capstone-editor .cm-content');
  await expect(c04Editor).toBeVisible();
  await c04Editor.click();
  await page.keyboard.insertText(
    'type BasisId = "larkspur-a" | "larkspur-b";\nconst weights = [4, 3, 2, 1];',
  );
  await expect(
    workspaceSection.getByRole('status').filter({ hasText: /^Saved$/ }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('type BasisId');
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('[4, 3, 2, 1]');

  await expect(page.getByRole('heading', { name: 'Capstone assessment' })).toBeVisible();
  await expect(page.locator('.assessment-part')).toHaveCount(5);
  await expect(page.locator('.fact-check-input')).toHaveCount(10);
  const c04Answers = [
    '560',
    '700',
    'early',
    '1',
    '420',
    '258',
    '6',
    '2580',
    '1460',
    '14600',
  ];
  const c04Inputs = page.locator('.fact-check-input');
  for (let index = 0; index < c04Answers.length; index += 1) {
    await c04Inputs.nth(index).fill(c04Answers[index]!);
  }
  const c04PartEvidence = page.locator('.assessment-part textarea');
  await expect(c04PartEvidence).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) {
    await c04PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: C04 exact answers derived and local tests planned.`);
  }

  // Correct answers with blank notes cannot record the C04 attempt or a pass.
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  const c04NotesBlocked = page.getByRole('alert');
  await expect(c04NotesBlocked).toContainText('The attempt was not recorded.');
  await expect(c04NotesBlocked).toContainText('Capstone C04 has no evidence.');
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['C04'] ?? null;
    })
    .toBeNull();

  // A wrong exact answer records a failed variant 1 attempt at 80 points; the other parts pass.
  await c04Inputs.nth(0).fill('9999');
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Attempt 2 of 3')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['C04'];
      return entry === undefined
        ? null
        : {
            passedAt: entry.passedAt,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passedAt: null,
      attempts: [{ variant: 1, score: 80, status: 'CRITICAL_ERROR' }],
    });
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);

  // A stored attempt resets the form, so variant 2 needs fresh exact answers, evidence and notes.
  for (let index = 0; index < c04Answers.length; index += 1) {
    await c04Inputs.nth(index).fill(c04Answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await c04PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: C04 exact answers derived and local tests passed.`);
  }
  const c04EvidenceText =
    'Local npx tsc --noEmit and core tests passed for C04; this browser checks exact answers only.';
  await page.getByLabel('Evidence and notes').fill(c04EvidenceText);
  await page.waitForTimeout(NOTES_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Capstone C04 is passed.')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['C04'];
      return entry === undefined
        ? null
        : {
            passed: entry.passedAt !== null,
            evidence: entry.evidence,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passed: true,
      evidence: c04EvidenceText,
      attempts: [
        { variant: 1, score: 80, status: 'CRITICAL_ERROR' },
        { variant: 2, score: 100, status: 'PASSED' },
      ],
    });

  await page.reload();
  await expect(page.getByText('Capstone C04 is passed.')).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);

  // The C04 pass opens C05 from the dashboard and on its own route.
  await page.goto('/en/dashboard');
  const c05OpenCard = capstoneSection.locator('li', {
    has: page.getByRole('heading', { name: /C05/ }),
  });
  await expect(c05OpenCard.getByRole('link', { name: 'Open workspace' })).toHaveAttribute(
    'href',
    '/en/capstone/C05',
  );
  await page.goto('/en/capstone/C05');
  await expect(
    page.getByRole('heading', { level: 1, name: /C05 Configurable business-rule engine/ }),
  ).toBeVisible();
  await expect(page.getByText(/checks-only pilot gate/)).toBeVisible();
  await expect(
    page.getByText(
      'This capstone has no authored project brief or reviewed assessment in this build.',
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/TypeScript does not run in this browser build/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toBeDisabled();

  const c05Editor = page.locator('.capstone-editor .cm-content');
  await expect(c05Editor).toBeVisible();
  await c05Editor.click();
  await page.keyboard.insertText(
    'type RetirementTag = "normal" | "early";\nconst scalePermille = 900;',
  );
  await expect(
    workspaceSection.getByRole('status').filter({ hasText: /^Saved$/ }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('type RetirementTag');
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('900');

  await expect(page.getByRole('heading', { name: 'Capstone assessment' })).toBeVisible();
  await expect(page.locator('.assessment-part')).toHaveCount(5);
  await expect(page.locator('.fact-check-input')).toHaveCount(10);
  const c05Answers = [
    '9',
    '8',
    '6',
    '5',
    'R02,R04,R05,R06,R07',
    'R05,R06',
    '232',
    '262',
    '5',
    '250',
  ];
  const c05Inputs = page.locator('.fact-check-input');
  for (let index = 0; index < c05Answers.length; index += 1) {
    await c05Inputs.nth(index).fill(c05Answers[index]!);
  }
  const c05PartEvidence = page.locator('.assessment-part textarea');
  await expect(c05PartEvidence).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) {
    await c05PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: C05 exact answers derived and local tests planned.`);
  }

  // Correct answers with blank notes cannot record the C05 attempt or a pass.
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  const c05NotesBlocked = page.getByRole('alert');
  await expect(c05NotesBlocked).toContainText('The attempt was not recorded.');
  await expect(c05NotesBlocked).toContainText('Capstone C05 has no evidence.');
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['C05'] ?? null;
    })
    .toBeNull();

  // A wrong exact answer records a failed variant 1 attempt at 80 points; the other parts pass.
  await c05Inputs.nth(0).fill('0');
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Attempt 2 of 3')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['C05'];
      return entry === undefined
        ? null
        : {
            passedAt: entry.passedAt,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passedAt: null,
      attempts: [{ variant: 1, score: 80, status: 'CRITICAL_ERROR' }],
    });
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);

  // A stored attempt resets the form, so variant 2 needs fresh exact answers, evidence and notes.
  for (let index = 0; index < c05Answers.length; index += 1) {
    await c05Inputs.nth(index).fill(c05Answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await c05PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: C05 exact answers derived and local tests passed.`);
  }
  const c05EvidenceText =
    'Local npx tsc --noEmit and core tests passed for C05; this browser checks exact answers only.';
  await page.getByLabel('Evidence and notes').fill(c05EvidenceText);
  await page.waitForTimeout(NOTES_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Capstone C05 is passed.')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['C05'];
      return entry === undefined
        ? null
        : {
            passed: entry.passedAt !== null,
            evidence: entry.evidence,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passed: true,
      evidence: c05EvidenceText,
      attempts: [
        { variant: 1, score: 80, status: 'CRITICAL_ERROR' },
        { variant: 2, score: 100, status: 'PASSED' },
      ],
    });

  await page.reload();
  await expect(page.getByText('Capstone C05 is passed.')).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);

  // The C05 pass opens C06 from the dashboard and on its own route.
  await page.goto('/en/dashboard');
  const c06OpenCard = capstoneSection.locator('li', {
    has: page.getByRole('heading', { name: /C06/ }),
  });
  await expect(c06OpenCard.getByRole('link', { name: 'Open workspace' })).toHaveAttribute(
    'href',
    '/en/capstone/C06',
  );
  await page.goto('/en/capstone/C06');
  await expect(
    page.getByRole('heading', { level: 1, name: /C06 Complete offline actuarial SPA/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: C05.'),
  ).toHaveCount(0);
  await expect(page.getByText(/checks-only pilot gate/)).toBeVisible();
  await expect(
    page.getByText(
      'This capstone has no authored project brief or reviewed assessment in this build.',
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/TypeScript does not run in this browser build/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toBeDisabled();

  const c06Editor = page.locator('.capstone-editor .cm-content');
  await expect(c06Editor).toBeVisible();
  await c06Editor.click();
  await page.keyboard.insertText(
    'type Workspace = { readonly version: 2 };\nconst workspaceId = "larkspur-demo";',
  );
  await expect(
    workspaceSection.getByRole('status').filter({ hasText: /^Saved$/ }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('type Workspace');
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('larkspur-demo');

  await expect(page.getByRole('heading', { name: 'Capstone assessment' })).toBeVisible();
  await expect(page.locator('.assessment-part')).toHaveCount(5);
  await expect(page.locator('.fact-check-input')).toHaveCount(10);
  const c06Answers = [
    '6',
    '4',
    'LK-102,LK-105,LK-106',
    'LK-105',
    '7',
    '3',
    '500',
    'no-review-matches',
    '1120',
    '980',
  ];
  const c06Inputs = page.locator('.fact-check-input');
  for (let index = 0; index < c06Answers.length; index += 1) {
    await c06Inputs.nth(index).fill(c06Answers[index]!);
  }
  const c06PartEvidence = page.locator('.assessment-part textarea');
  await expect(c06PartEvidence).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) {
    await c06PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: C06 exact answers derived and local tests planned.`);
  }

  // Correct answers with blank notes cannot record the C06 attempt or a pass.
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  const c06NotesBlocked = page.getByRole('alert');
  await expect(c06NotesBlocked).toContainText('The attempt was not recorded.');
  await expect(c06NotesBlocked).toContainText('Capstone C06 has no evidence.');
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['C06'] ?? null;
    })
    .toBeNull();

  // A wrong exact answer records a failed variant 1 attempt at 80 points; the other parts pass.
  await c06Inputs.nth(0).fill('0');
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Attempt 2 of 3')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['C06'];
      return entry === undefined
        ? null
        : {
            passedAt: entry.passedAt,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passedAt: null,
      attempts: [{ variant: 1, score: 80, status: 'CRITICAL_ERROR' }],
    });
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);

  // A stored attempt resets the form, so variant 2 needs fresh exact answers, evidence and notes.
  for (let index = 0; index < c06Answers.length; index += 1) {
    await c06Inputs.nth(index).fill(c06Answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await c06PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: C06 exact answers derived and local tests passed.`);
  }
  const c06EvidenceText =
    'Local npx tsc --noEmit, builds and tests passed for C06; this browser checks exact answers only.';
  await page.getByLabel('Evidence and notes').fill(c06EvidenceText);
  await page.waitForTimeout(NOTES_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Capstone C06 is passed.')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['C06'];
      return entry === undefined
        ? null
        : {
            passed: entry.passedAt !== null,
            evidence: entry.evidence,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passed: true,
      evidence: c06EvidenceText,
      attempts: [
        { variant: 1, score: 80, status: 'CRITICAL_ERROR' },
        { variant: 2, score: 100, status: 'PASSED' },
      ],
    });

  await page.reload();
  await expect(page.getByText('Capstone C06 is passed.')).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);
});

test('a forged capstone pass in browser storage cannot open the workspace', async ({ page }) => {
  test.setTimeout(MEDIUM_FLOW_TIMEOUT_MS);
  await page.addInitScript(
    ({ at, key }: { at: string; key: string }) => {
      const record = {
        schemaVersion: 4,
        courseRevision: '2026.1',
        language: 'en',
        theme: 'light',
        modules: {},
        activeRunId: null,
        runs: [],
        chapterCycles: [],
        runAttempts: [],
        capstones: { C01: { passedAt: at, evidence: 'Forged capstone pass.', attempts: [] } },
        createdAt: at,
        updatedAt: at,
      };
      localStorage.setItem(key, JSON.stringify(record));
    },
    { at: NOW, key: 'ct.progress.v1' },
  );
  await page.goto('/en/capstone/C01');
  await expect(page.getByRole('heading', { name: 'Stored progress needs attention' })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('Validation detail:');
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone' })).toHaveCount(0);
  await expect(page.getByText('Capstone C01 is passed.')).toHaveCount(0);
  const rawBefore = await page.evaluate(() => localStorage.getItem('ct.progress.v1'));
  expect(rawBefore).toContain('Forged capstone pass.');

  await page.getByRole('button', { name: 'Start fresh progress' }).click();
  await page.getByRole('button', { name: 'Yes, start fresh progress' }).click();
  await expect.poll(async () => (await readStoredProgress(page)) !== null).toBe(true);
  await expect(page.getByRole('heading', { name: 'Stored progress needs attention' })).toHaveCount(0);
  const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
  expect(stored.capstones?.['C01'] ?? null).toBeNull();

  await page.goto('/en/capstone/C01');
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone' })).toHaveCount(0);
  await expect(page.getByText('Capstone C01 is passed.')).toHaveCount(0);
});

test('the reviewed optional D01, D02, D03, D04, D05 and D06 capstones fit a small screen and record passes', async ({ page }) => {
  test.setTimeout(LONG_SWEEP_TIMEOUT_MS);
  await page.setViewportSize({ width: 390, height: 844 });

  // D02 is also optional and shares the M13 and M14 prerequisites; it stays locked on a fresh record.
  await page.goto('/en/capstone/D02');
  await expect(
    page.getByRole('heading', { level: 1, name: /D02 Bond cash-flow and duration engine/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toHaveCount(0);

  // D03 is also optional and shares the M13 and M14 prerequisites; it stays locked on a fresh record.
  await page.goto('/en/capstone/D03');
  await expect(
    page.getByRole('heading', { level: 1, name: /D03 Double-entry ledger balancing/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toHaveCount(0);

  // D04 is also optional and shares the M13 and M14 prerequisites; it stays locked on a fresh record.
  await page.goto('/en/capstone/D04');
  await expect(
    page.getByRole('heading', { level: 1, name: /D04 Seeded simulation and regression/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toHaveCount(0);

  // D05 is also optional and shares the M13 and M14 prerequisites; it stays locked on a fresh record.
  await page.goto('/en/capstone/D05');
  await expect(
    page.getByRole('heading', { level: 1, name: /D05 Relational integrity engine/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toHaveCount(0);

  // D06 is also optional and shares the M13 and M14 prerequisites; it stays locked on a fresh record.
  await page.goto('/en/capstone/D06');
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /D06 Dimensional mechanics and thermodynamics/,
    }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toHaveCount(0);

  // D01 is optional and opens after M13 and M14; it stays locked on a fresh record.
  await page.goto('/en/capstone/D01');
  await expect(
    page.getByRole('heading', { level: 1, name: /D01 Claims and reserve pipeline/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toHaveCount(0);

  await passReviewedModule(page, M13_SCENARIO);
  await passReviewedModule(page, M14_SCENARIO);

  await page.goto('/en/capstone/D01');
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toHaveCount(0);
  await expect(page.getByText(/checks-only pilot gate/)).toBeVisible();
  await expect(
    page.getByText(
      'This capstone has no authored project brief or reviewed assessment in this build.',
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/TypeScript does not run in this browser build/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toBeDisabled();

  const workspaceSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Project workspace' }),
  });
  const editor = page.locator('.capstone-editor .cm-content');
  await expect(editor).toBeVisible();
  await editor.click();
  await page.keyboard.insertText(
    'type Band = "small" | "medium" | "large";\nconst bands: readonly Band[] = ["small", "medium", "large"];',
  );
  await expect(
    workspaceSection.getByRole('status').filter({ hasText: /^Saved$/ }),
  ).toBeVisible();

  const draftNote = 'D01 draft notes before the reviewed attempt.';
  const notesField = page.getByRole('textbox', { name: 'Evidence and notes' });
  await notesField.fill(draftNote);
  await page.waitForTimeout(DRAFT_AUTOSAVE_WAIT_MS);
  await page.reload();
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('type Band');
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('readonly Band[]');
  await expect(page.getByRole('textbox', { name: 'Evidence and notes' })).toHaveValue(draftNote);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);
  await page.getByRole('textbox', { name: 'Evidence and notes' }).fill('');
  await page.waitForTimeout(CLEARED_NOTES_WAIT_MS);

  await expect(page.getByRole('heading', { name: 'Capstone assessment' })).toBeVisible();
  await expect(page.locator('.assessment-part')).toHaveCount(5);
  await expect(page.locator('.fact-check-input')).toHaveCount(10);
  const d01Answers = [
    '6',
    '7',
    'small,medium,medium,large,medium,small',
    '6672',
    '885',
    '88',
    '3',
    '1820',
    '5232',
    '218',
  ];
  const d01Inputs = page.locator('.fact-check-input');
  for (let index = 0; index < d01Answers.length; index += 1) {
    await d01Inputs.nth(index).fill(d01Answers[index]!);
  }
  const d01PartEvidence = page.locator('.assessment-part textarea');
  await expect(d01PartEvidence).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) {
    await d01PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: D01 exact answers derived and local tests planned.`);
  }

  // Correct answers with blank notes cannot record the D01 attempt or a pass.
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  const d01NotesBlocked = page.getByRole('alert');
  await expect(d01NotesBlocked).toContainText('The attempt was not recorded.');
  await expect(d01NotesBlocked).toContainText('Capstone D01 has no evidence.');
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['D01'] ?? null;
    })
    .toBeNull();

  // A wrong exact answer records a failed variant 1 attempt at 80 points; the other parts pass.
  await d01Inputs.nth(0).fill('0');
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Attempt 2 of 3')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['D01'];
      return entry === undefined
        ? null
        : {
            passedAt: entry.passedAt,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passedAt: null,
      attempts: [{ variant: 1, score: 80, status: 'CRITICAL_ERROR' }],
    });
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);

  // A stored attempt resets the form, so variant 2 needs fresh exact answers, evidence and notes.
  for (let index = 0; index < d01Answers.length; index += 1) {
    await d01Inputs.nth(index).fill(d01Answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await d01PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: D01 exact answers derived and local tests passed.`);
  }
  const d01EvidenceText =
    'Local npx tsc --noEmit and core tests passed for D01; this browser checks exact answers only.';
  await page.getByRole('textbox', { name: 'Evidence and notes' }).fill(d01EvidenceText);
  await page.waitForTimeout(NOTES_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Capstone D01 is passed.')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['D01'];
      return entry === undefined
        ? null
        : {
            passed: entry.passedAt !== null,
            evidence: entry.evidence,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passed: true,
      evidence: d01EvidenceText,
      attempts: [
        { variant: 1, score: 80, status: 'CRITICAL_ERROR' },
        { variant: 2, score: 100, status: 'PASSED' },
      ],
    });

  await page.reload();
  await expect(page.getByText('Capstone D01 is passed.')).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);

  // D02 is also reviewed and shares the M13 and M14 prerequisites, so it opens now.
  await page.goto('/en/capstone/D02');
  await expect(
    page.getByRole('heading', { level: 1, name: /D02 Bond cash-flow and duration engine/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toHaveCount(0);
  await expect(page.getByText(/checks-only pilot gate/)).toBeVisible();
  await expect(
    page.getByText(
      'This capstone has no authored project brief or reviewed assessment in this build.',
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/TypeScript does not run in this browser build/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toBeDisabled();

  const d02WorkspaceSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Project workspace' }),
  });
  const d02Editor = page.locator('.capstone-editor .cm-content');
  await expect(d02Editor).toBeVisible();
  await d02Editor.click();
  await page.keyboard.insertText(
    'type Frequency = "annual" | "semiannual" | "quarterly";\nconst periods = { annual: 1, semiannual: 2, quarterly: 4 } as const;',
  );
  await expect(
    d02WorkspaceSection.getByRole('status').filter({ hasText: /^Saved$/ }),
  ).toBeVisible();

  const d02DraftNote = 'D02 draft notes before the reviewed attempt.';
  const d02NotesField = page.getByRole('textbox', { name: 'Evidence and notes' });
  await d02NotesField.fill(d02DraftNote);
  await page.waitForTimeout(DRAFT_AUTOSAVE_WAIT_MS);
  await page.reload();
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('type Frequency');
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('quarterly: 4');
  await expect(page.getByRole('textbox', { name: 'Evidence and notes' })).toHaveValue(d02DraftNote);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);
  await page.getByRole('textbox', { name: 'Evidence and notes' }).fill('');
  await page.waitForTimeout(CLEARED_NOTES_WAIT_MS);

  await expect(page.getByRole('heading', { name: 'Capstone assessment' })).toBeVisible();
  await expect(page.locator('.assessment-part')).toHaveCount(5);
  await expect(page.locator('.fact-check-input')).toHaveCount(10);
  const d02Answers = [
    '6',
    '8',
    '4,6,8,2,4,4',
    '864',
    '2050',
    '2008',
    'discount,premium,premium,discount,discount,premium',
    '4972',
    '7664',
    '171',
  ];
  const d02Inputs = page.locator('.fact-check-input');
  for (let index = 0; index < d02Answers.length; index += 1) {
    await d02Inputs.nth(index).fill(d02Answers[index]!);
  }
  const d02PartEvidence = page.locator('.assessment-part textarea');
  await expect(d02PartEvidence).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) {
    await d02PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: D02 exact answers derived and local tests planned.`);
  }

  // Correct answers with blank notes cannot record the D02 attempt or a pass.
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  const d02NotesBlocked = page.getByRole('alert');
  await expect(d02NotesBlocked).toContainText('The attempt was not recorded.');
  await expect(d02NotesBlocked).toContainText('Capstone D02 has no evidence.');
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['D02'] ?? null;
    })
    .toBeNull();

  // A wrong exact answer records a failed variant 1 attempt at 80 points; the other parts pass.
  await d02Inputs.nth(0).fill('0');
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Attempt 2 of 3')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['D02'];
      return entry === undefined
        ? null
        : {
            passedAt: entry.passedAt,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passedAt: null,
      attempts: [{ variant: 1, score: 80, status: 'CRITICAL_ERROR' }],
    });
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);

  // A stored attempt resets the form, so variant 2 needs fresh exact answers, evidence and notes.
  for (let index = 0; index < d02Answers.length; index += 1) {
    await d02Inputs.nth(index).fill(d02Answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await d02PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: D02 exact answers derived and local tests passed.`);
  }
  const d02EvidenceText =
    'Local npx tsc --noEmit and core tests passed for D02; this browser checks exact answers only.';
  await page.getByRole('textbox', { name: 'Evidence and notes' }).fill(d02EvidenceText);
  await page.waitForTimeout(NOTES_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Capstone D02 is passed.')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['D02'];
      return entry === undefined
        ? null
        : {
            passed: entry.passedAt !== null,
            evidence: entry.evidence,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passed: true,
      evidence: d02EvidenceText,
      attempts: [
        { variant: 1, score: 80, status: 'CRITICAL_ERROR' },
        { variant: 2, score: 100, status: 'PASSED' },
      ],
    });

  await page.reload();
  await expect(page.getByText('Capstone D02 is passed.')).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);

  // D03 is also reviewed and shares the M13 and M14 prerequisites, so it opens now.
  await page.goto('/en/capstone/D03');
  await expect(
    page.getByRole('heading', { level: 1, name: /D03 Double-entry ledger balancing/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toHaveCount(0);
  await expect(page.getByText(/checks-only pilot gate/)).toBeVisible();
  await expect(
    page.getByText(
      'This capstone has no authored project brief or reviewed assessment in this build.',
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/TypeScript does not run in this browser build/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toBeDisabled();

  const d03WorkspaceSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Project workspace' }),
  });
  const d03Editor = page.locator('.capstone-editor .cm-content');
  await expect(d03Editor).toBeVisible();
  await d03Editor.click();
  await page.keyboard.insertText(
    'type AccountType = "asset" | "liability" | "equity" | "revenue" | "expense";\nconst normalSides: Readonly<Record<AccountType, "debit" | "credit">> = { asset: "debit", liability: "credit", equity: "credit", revenue: "credit", expense: "debit" };',
  );
  await expect(
    d03WorkspaceSection.getByRole('status').filter({ hasText: /^Saved$/ }),
  ).toBeVisible();

  const d03DraftNote = 'D03 draft notes before the reviewed attempt.';
  const d03NotesField = page.getByRole('textbox', { name: 'Evidence and notes' });
  await d03NotesField.fill(d03DraftNote);
  await page.waitForTimeout(DRAFT_AUTOSAVE_WAIT_MS);
  await page.reload();
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('type AccountType');
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('normalSides');
  await expect(page.getByRole('textbox', { name: 'Evidence and notes' })).toHaveValue(d03DraftNote);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);
  await page.getByRole('textbox', { name: 'Evidence and notes' }).fill('');
  await page.waitForTimeout(CLEARED_NOTES_WAIT_MS);

  await expect(page.getByRole('heading', { name: 'Capstone assessment' })).toBeVisible();
  await expect(page.locator('.assessment-part')).toHaveCount(5);
  await expect(page.locator('.fact-check-input')).toHaveCount(10);
  const d03Answers = [
    '6',
    '9',
    '6',
    '75',
    '3',
    '13',
    '720',
    '3325',
    '1740',
    '0',
  ];
  const d03Inputs = page.locator('.fact-check-input');
  for (let index = 0; index < d03Answers.length; index += 1) {
    await d03Inputs.nth(index).fill(d03Answers[index]!);
  }
  const d03PartEvidence = page.locator('.assessment-part textarea');
  await expect(d03PartEvidence).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) {
    await d03PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: D03 exact answers derived and local tests planned.`);
  }

  // Correct answers with blank notes cannot record the D03 attempt or a pass.
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  const d03NotesBlocked = page.getByRole('alert');
  await expect(d03NotesBlocked).toContainText('The attempt was not recorded.');
  await expect(d03NotesBlocked).toContainText('Capstone D03 has no evidence.');
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['D03'] ?? null;
    })
    .toBeNull();

  // A wrong exact answer records a failed variant 1 attempt at 80 points; the other parts pass.
  await d03Inputs.nth(0).fill('0');
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Attempt 2 of 3')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['D03'];
      return entry === undefined
        ? null
        : {
            passedAt: entry.passedAt,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passedAt: null,
      attempts: [{ variant: 1, score: 80, status: 'CRITICAL_ERROR' }],
    });
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);

  // A stored attempt resets the form, so variant 2 needs fresh exact answers, evidence and notes.
  for (let index = 0; index < d03Answers.length; index += 1) {
    await d03Inputs.nth(index).fill(d03Answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await d03PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: D03 exact answers derived and local tests passed.`);
  }
  const d03EvidenceText =
    'Local npx tsc --noEmit and core tests passed for D03; this browser checks exact answers only.';
  await page.getByRole('textbox', { name: 'Evidence and notes' }).fill(d03EvidenceText);
  await page.waitForTimeout(NOTES_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Capstone D03 is passed.')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['D03'];
      return entry === undefined
        ? null
        : {
            passed: entry.passedAt !== null,
            evidence: entry.evidence,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passed: true,
      evidence: d03EvidenceText,
      attempts: [
        { variant: 1, score: 80, status: 'CRITICAL_ERROR' },
        { variant: 2, score: 100, status: 'PASSED' },
      ],
    });

  await page.reload();
  await expect(page.getByText('Capstone D03 is passed.')).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);

  // D04 is also reviewed and shares the M13 and M14 prerequisites, so it opens now.
  await page.goto('/en/capstone/D04');
  await expect(
    page.getByRole('heading', { level: 1, name: /D04 Seeded simulation and regression/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toHaveCount(0);
  await expect(page.getByText(/checks-only pilot gate/)).toBeVisible();
  await expect(
    page.getByText(
      'This capstone has no authored project brief or reviewed assessment in this build.',
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/TypeScript does not run in this browser build/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toBeDisabled();

  const d04WorkspaceSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Project workspace' }),
  });
  const d04Editor = page.locator('.capstone-editor .cm-content');
  await expect(d04Editor).toBeVisible();
  await d04Editor.click();
  await page.keyboard.insertText(
    'type Channel = "baseline" | "stress";\nconst channels: readonly Channel[] = ["baseline", "stress"];',
  );
  await expect(
    d04WorkspaceSection.getByRole('status').filter({ hasText: /^Saved$/ }),
  ).toBeVisible();

  const d04DraftNote = 'D04 draft notes before the reviewed attempt.';
  const d04NotesField = page.getByRole('textbox', { name: 'Evidence and notes' });
  await d04NotesField.fill(d04DraftNote);
  await page.waitForTimeout(DRAFT_AUTOSAVE_WAIT_MS);
  await page.reload();
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('type Channel');
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('readonly Channel[]');
  await expect(page.getByRole('textbox', { name: 'Evidence and notes' })).toHaveValue(d04DraftNote);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);
  await page.getByRole('textbox', { name: 'Evidence and notes' }).fill('');
  await page.waitForTimeout(CLEARED_NOTES_WAIT_MS);

  await expect(page.getByRole('heading', { name: 'Capstone assessment' })).toBeVisible();
  await expect(page.locator('.assessment-part')).toHaveCount(5);
  await expect(page.locator('.fact-check-input')).toHaveCount(10);
  const d04Answers = [
    '3',
    '9',
    '1094',
    '2269',
    '6',
    '3',
    '2000',
    '12000',
    '13000',
    '854',
  ];
  const d04Inputs = page.locator('.fact-check-input');
  for (let index = 0; index < d04Answers.length; index += 1) {
    await d04Inputs.nth(index).fill(d04Answers[index]!);
  }
  const d04PartEvidence = page.locator('.assessment-part textarea');
  await expect(d04PartEvidence).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) {
    await d04PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: D04 exact answers derived and local tests planned.`);
  }

  // Correct answers with blank notes cannot record the D04 attempt or a pass.
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  const d04NotesBlocked = page.getByRole('alert');
  await expect(d04NotesBlocked).toContainText('The attempt was not recorded.');
  await expect(d04NotesBlocked).toContainText('Capstone D04 has no evidence.');
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['D04'] ?? null;
    })
    .toBeNull();

  // A wrong exact answer records a failed variant 1 attempt at 80 points; the other parts pass.
  await d04Inputs.nth(0).fill('0');
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Attempt 2 of 3')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['D04'];
      return entry === undefined
        ? null
        : {
            passedAt: entry.passedAt,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passedAt: null,
      attempts: [{ variant: 1, score: 80, status: 'CRITICAL_ERROR' }],
    });
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);

  // A stored attempt resets the form, so variant 2 needs fresh exact answers, evidence and notes.
  for (let index = 0; index < d04Answers.length; index += 1) {
    await d04Inputs.nth(index).fill(d04Answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await d04PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: D04 exact answers derived and local tests passed.`);
  }
  const d04EvidenceText =
    'Local npx tsc --noEmit and core tests passed for D04; this browser checks exact answers only.';
  await page.getByRole('textbox', { name: 'Evidence and notes' }).fill(d04EvidenceText);
  await page.waitForTimeout(NOTES_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Capstone D04 is passed.')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['D04'];
      return entry === undefined
        ? null
        : {
            passed: entry.passedAt !== null,
            evidence: entry.evidence,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passed: true,
      evidence: d04EvidenceText,
      attempts: [
        { variant: 1, score: 80, status: 'CRITICAL_ERROR' },
        { variant: 2, score: 100, status: 'PASSED' },
      ],
    });

  await page.reload();
  await expect(page.getByText('Capstone D04 is passed.')).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);

  // D05 is also reviewed and shares the M13 and M14 prerequisites, so it opens now.
  await page.goto('/en/capstone/D05');
  await expect(
    page.getByRole('heading', { level: 1, name: /D05 Relational integrity engine/ }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toHaveCount(0);
  await expect(page.getByText(/checks-only pilot gate/)).toBeVisible();
  await expect(
    page.getByText(
      'This capstone has no authored project brief or reviewed assessment in this build.',
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/TypeScript does not run in this browser build/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toBeDisabled();

  const d05WorkspaceSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Project workspace' }),
  });
  const d05Editor = page.locator('.capstone-editor .cm-content');
  await expect(d05Editor).toBeVisible();
  await d05Editor.click();
  await page.keyboard.insertText(
    'type Region = "north" | "south";\nconst region: Region = "north";',
  );
  await expect(
    d05WorkspaceSection.getByRole('status').filter({ hasText: /^Saved$/ }),
  ).toBeVisible();

  const d05DraftNote = 'D05 draft notes before the reviewed attempt.';
  const d05NotesField = page.getByRole('textbox', { name: 'Evidence and notes' });
  await d05NotesField.fill(d05DraftNote);
  await page.waitForTimeout(DRAFT_AUTOSAVE_WAIT_MS);
  await page.reload();
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('type Region');
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('const region: Region');
  await expect(page.getByRole('textbox', { name: 'Evidence and notes' })).toHaveValue(d05DraftNote);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);
  await page.getByRole('textbox', { name: 'Evidence and notes' }).fill('');
  await page.waitForTimeout(CLEARED_NOTES_WAIT_MS);

  await expect(page.getByRole('heading', { name: 'Capstone assessment' })).toBeVisible();
  await expect(page.locator('.assessment-part')).toHaveCount(5);
  await expect(page.locator('.fact-check-input')).toHaveCount(10);
  const d05Answers = [
    '6',
    '7',
    '7',
    '5',
    '4',
    '5',
    '5',
    '170',
    '235',
    '6',
  ];
  const d05Inputs = page.locator('.fact-check-input');
  for (let index = 0; index < d05Answers.length; index += 1) {
    await d05Inputs.nth(index).fill(d05Answers[index]!);
  }
  const d05PartEvidence = page.locator('.assessment-part textarea');
  await expect(d05PartEvidence).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) {
    await d05PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: D05 exact answers derived and local tests planned.`);
  }

  // Correct answers with blank notes cannot record the D05 attempt or a pass.
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  const d05NotesBlocked = page.getByRole('alert');
  await expect(d05NotesBlocked).toContainText('The attempt was not recorded.');
  await expect(d05NotesBlocked).toContainText('Capstone D05 has no evidence.');
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['D05'] ?? null;
    })
    .toBeNull();

  // A wrong exact answer records a failed variant 1 attempt at 80 points; the other parts pass.
  await d05Inputs.nth(0).fill('0');
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Attempt 2 of 3')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['D05'];
      return entry === undefined
        ? null
        : {
            passedAt: entry.passedAt,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passedAt: null,
      attempts: [{ variant: 1, score: 80, status: 'CRITICAL_ERROR' }],
    });
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);

  // A stored attempt resets the form, so variant 2 needs fresh exact answers, evidence and notes.
  for (let index = 0; index < d05Answers.length; index += 1) {
    await d05Inputs.nth(index).fill(d05Answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await d05PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: D05 exact answers derived and local tests passed.`);
  }
  const d05EvidenceText =
    'Local npx tsc --noEmit and core tests passed for D05; this browser checks exact answers only.';
  await page.getByRole('textbox', { name: 'Evidence and notes' }).fill(d05EvidenceText);
  await page.waitForTimeout(NOTES_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Capstone D05 is passed.')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['D05'];
      return entry === undefined
        ? null
        : {
            passed: entry.passedAt !== null,
            evidence: entry.evidence,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passed: true,
      evidence: d05EvidenceText,
      attempts: [
        { variant: 1, score: 80, status: 'CRITICAL_ERROR' },
        { variant: 2, score: 100, status: 'PASSED' },
      ],
    });

  await page.reload();
  await expect(page.getByText('Capstone D05 is passed.')).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);

  // D06 is also reviewed and shares the M13 and M14 prerequisites, so it opens now.
  await page.goto('/en/capstone/D06');
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /D06 Dimensional mechanics and thermodynamics/,
    }),
  ).toBeVisible();
  await expect(
    page.getByText('This capstone is locked. Pass these prerequisites first: M13, M14.'),
  ).toHaveCount(0);
  await expect(page.getByText(/checks-only pilot gate/)).toBeVisible();
  await expect(
    page.getByText(
      'This capstone has no authored project brief or reviewed assessment in this build.',
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/TypeScript does not run in this browser build/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run TypeScript' })).toBeDisabled();

  const d06WorkspaceSection = page.locator('section', {
    has: page.getByRole('heading', { name: 'Project workspace' }),
  });
  const d06Editor = page.locator('.capstone-editor .cm-content');
  await expect(d06Editor).toBeVisible();
  await d06Editor.click();
  await page.keyboard.insertText(
    'type Dimension = { readonly L: number };\nconst dimension: Dimension = { L: 1 };',
  );
  await expect(
    d06WorkspaceSection.getByRole('status').filter({ hasText: /^Saved$/ }),
  ).toBeVisible();

  const d06DraftNote = 'D06 draft notes before the reviewed attempt.';
  const d06NotesField = page.getByRole('textbox', { name: 'Evidence and notes' });
  await d06NotesField.fill(d06DraftNote);
  await page.waitForTimeout(DRAFT_AUTOSAVE_WAIT_MS);
  await page.reload();
  await expect(page.locator('.capstone-editor .cm-content')).toContainText('type Dimension');
  await expect(page.locator('.capstone-editor .cm-content')).toContainText(
    'const dimension: Dimension',
  );
  await expect(page.getByRole('textbox', { name: 'Evidence and notes' })).toHaveValue(d06DraftNote);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);
  await page.getByRole('textbox', { name: 'Evidence and notes' }).fill('');
  await page.waitForTimeout(CLEARED_NOTES_WAIT_MS);

  await expect(page.getByRole('heading', { name: 'Capstone assessment' })).toBeVisible();
  await expect(page.locator('.assessment-part')).toHaveCount(5);
  await expect(page.locator('.fact-check-input')).toHaveCount(10);
  const d06Answers = [
    '6',
    '7',
    '24700',
    '5',
    '4',
    '5',
    '5',
    '4',
    '7150',
    '6',
  ];
  const d06Inputs = page.locator('.fact-check-input');
  for (let index = 0; index < d06Answers.length; index += 1) {
    await d06Inputs.nth(index).fill(d06Answers[index]!);
  }
  const d06PartEvidence = page.locator('.assessment-part textarea');
  await expect(d06PartEvidence).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) {
    await d06PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: D06 exact answers derived and local tests planned.`);
  }

  // Correct answers with blank notes cannot record the D06 attempt or a pass.
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  const d06NotesBlocked = page.getByRole('alert');
  await expect(d06NotesBlocked).toContainText('The attempt was not recorded.');
  await expect(d06NotesBlocked).toContainText('Capstone D06 has no evidence.');
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      return stored.capstones?.['D06'] ?? null;
    })
    .toBeNull();

  // A wrong exact answer records a failed variant 1 attempt at 80 points; the other parts pass.
  await d06Inputs.nth(3).fill('0');
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Attempt 2 of 3')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['D06'];
      return entry === undefined
        ? null
        : {
            passedAt: entry.passedAt,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passedAt: null,
      attempts: [{ variant: 1, score: 80, status: 'CRITICAL_ERROR' }],
    });
  await page.waitForTimeout(FORM_AUTOSAVE_WAIT_MS);

  // A stored attempt resets the form, so variant 2 needs fresh exact answers, evidence and notes.
  for (let index = 0; index < d06Answers.length; index += 1) {
    await d06Inputs.nth(index).fill(d06Answers[index]!);
  }
  for (let index = 0; index < 5; index += 1) {
    await d06PartEvidence
      .nth(index)
      .fill(`Part ${index + 1} evidence: D06 exact answers derived and local tests passed.`);
  }
  const d06EvidenceText =
    'Local npx tsc --noEmit and core tests passed for D06; this browser checks exact answers only.';
  await page.getByRole('textbox', { name: 'Evidence and notes' }).fill(d06EvidenceText);
  await page.waitForTimeout(NOTES_AUTOSAVE_WAIT_MS);
  await page.getByRole('button', { name: 'Submit capstone attempt' }).click();
  await expect(page.getByText('Capstone D06 is passed.')).toBeVisible();
  await expect
    .poll(async () => {
      const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
      const entry = stored.capstones?.['D06'];
      return entry === undefined
        ? null
        : {
            passed: entry.passedAt !== null,
            evidence: entry.evidence,
            attempts: entry.attempts.map((attempt) => ({
              variant: attempt.variant,
              score: attempt.score,
              status: attempt.status,
            })),
          };
    })
    .toEqual({
      passed: true,
      evidence: d06EvidenceText,
      attempts: [
        { variant: 1, score: 80, status: 'CRITICAL_ERROR' },
        { variant: 2, score: 100, status: 'PASSED' },
      ],
    });

  await page.reload();
  await expect(page.getByText('Capstone D06 is passed.')).toBeVisible();
  await expect(page.locator('.capstone-editor')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit capstone attempt' })).toHaveCount(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);
});

test('Settings restart checks cancel, Escape, focus and archived history', async ({ page }) => {
  await page.goto('/en/chapter/M01');
  await page.getByRole('button', { name: 'Mark lesson complete' }).first().click();
  await expect(page.locator('.lesson-actions')).toContainText(['Lesson complete']);
  await expect.poll(async () => (await readStoredModule(page, 'M01'))?.lessonsCompleted ?? []).toEqual([
    'M01.L1',
  ]);

  await page.goto('/en/settings');
  const restart = page.getByRole('button', { name: 'Restart course', exact: true });
  const confirm = page.getByRole('button', { name: 'Yes, restart course', exact: true });
  const cancel = page.getByRole('button', { name: 'Cancel', exact: true });
  const prompt = page.getByText(
    'Archive run RUN-0001 and start a new run? Module progress and passes reset to zero.',
    { exact: true },
  );
  const notice = page.getByText('New run RUN-0002 started.', { exact: true });

  await restart.click();
  await expect(prompt).toBeVisible();
  await expect(confirm).toBeFocused();
  await cancel.click();
  await expect(prompt).toHaveCount(0);
  await expect(restart).toBeFocused();
  await expect(notice).toHaveCount(0);
  await expect.poll(async () => {
    const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
    return [stored.activeRunId, stored.runs?.length ?? 0, stored.archived?.length ?? 0];
  }).toEqual(['RUN-0001', 1, 0]);

  await restart.click();
  await expect(confirm).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(prompt).toHaveCount(0);
  await expect(restart).toBeFocused();
  await expect(notice).toHaveCount(0);
  await expect.poll(async () => {
    const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
    return [stored.activeRunId, stored.modules?.['M01']?.lessonsCompleted ?? []];
  }).toEqual(['RUN-0001', ['M01.L1']]);

  await restart.click();
  await expect(confirm).toBeFocused();
  await confirm.click();
  await expect(notice).toBeVisible();
  await expect(restart).toBeFocused();
  await expect.poll(async () => {
    const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
    return {
      activeRunId: stored.activeRunId,
      runIds: stored.runs?.map((run) => run.id) ?? [],
      archived: stored.archived?.map((entry) => ({
        kind: entry.kind,
        chapterId: entry.chapterId,
        runId: entry.runId,
        lessons: entry.modules['M01']?.lessonsCompleted ?? [],
      })) ?? [],
      currentModules: Object.keys(stored.modules ?? {}),
    };
  }).toEqual({
    activeRunId: 'RUN-0002',
    runIds: ['RUN-0001', 'RUN-0002'],
    archived: [
      { kind: 'course-restart', chapterId: null, runId: 'RUN-0001', lessons: ['M01.L1'] },
    ],
    currentModules: [],
  });

  await page.goto('/en/dashboard');
  const history = page.locator('section', {
    has: page.getByRole('heading', { name: 'Course runs' }),
  });
  await expect(history.getByRole('heading', { name: 'Archived progress' })).toBeVisible();
  await expect(history.getByRole('heading', { name: 'Course restart' })).toBeVisible();
  await expect(history).toContainText('RUN-0001');
  await expect(history).toContainText('RUN-0002');
  await expect(history).toContainText('Run RUN-0001');
  await expect(history).toContainText('M01');
  await expect(history).toContainText('Lessons complete: M01.L1');
  await expect(history).toContainText('No attempts');

  await page.reload();
  await expect(
    page
      .locator('section', { has: page.getByRole('heading', { name: 'Course runs' }) })
      .getByRole('heading', { name: 'Course restart' }),
  ).toBeVisible();
});

test('chapter reset checks cancel, Escape, focus and archived history', async ({ page }) => {
  await page.goto('/en/chapter/M01');
  await page.getByRole('button', { name: 'Mark lesson complete' }).first().click();
  await expect(page.getByRole('button', { name: 'Mark lesson complete' })).toHaveCount(1);

  const reset = page.getByRole('button', { name: 'Reset chapter', exact: true });
  const confirm = page.getByRole('button', { name: 'Yes, reset chapter', exact: true });
  const cancel = page.getByRole('button', { name: 'Cancel', exact: true });
  const prompt = page.getByText('Reset M01 and start a new cycle?', { exact: true });
  const scope = page.getByText(
    'This also clears current progress for 11 dependent chapters or capstones:',
    { exact: true },
  );
  const scopeSummary = page.getByText('Show affected items (11)', { exact: true });
  const notice = page.getByText('M01 was reset. A new cycle started.', { exact: true });

  await expect(reset).toBeVisible();
  await reset.click();
  await expect(prompt).toBeVisible();
  await expect(scope).toBeVisible();
  await expect(scopeSummary).toBeVisible();
  await expect(page.locator('.reset-scope-list')).toBeHidden();
  await expect(confirm).toBeFocused();
  await scopeSummary.click();
  await expect(page.locator('.reset-scope-list')).toBeVisible();
  await expect(page.locator('.reset-scope-list')).toContainText('M02');
  await expect(page.locator('.reset-scope-list')).toContainText('M12');
  await cancel.click();
  await expect(prompt).toHaveCount(0);
  await expect(reset).toBeFocused();
  await expect(notice).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Mark lesson complete' })).toHaveCount(1);
  await expect.poll(async () => {
    const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
    return [stored.modules?.['M01']?.lessonsCompleted ?? [], stored.archived?.length ?? 0];
  }).toEqual([['M01.L1'], 0]);

  await reset.click();
  await expect(confirm).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(prompt).toHaveCount(0);
  await expect(reset).toBeFocused();
  await expect(notice).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Mark lesson complete' })).toHaveCount(1);

  await reset.click();
  await expect(confirm).toBeFocused();
  await confirm.click();
  await expect(notice).toBeVisible();
  await expect(notice).toBeFocused();
  await expect(reset).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Mark lesson complete' })).toHaveCount(2);
  await expect.poll(async () => {
    const stored = JSON.parse((await readStoredProgress(page)) ?? '{}') as Partial<ProgressRecord>;
    return {
      activeRunId: stored.activeRunId,
      currentModules: Object.keys(stored.modules ?? {}),
      cycles: stored.chapterCycles?.map((cycle) => ({
        id: cycle.id,
        resetAt: cycle.resetAt !== null,
      })) ?? [],
      archived: stored.archived?.map((entry) => ({
        kind: entry.kind,
        chapterId: entry.chapterId,
        runId: entry.runId,
        lessons: entry.modules['M01']?.lessonsCompleted ?? [],
      })) ?? [],
    };
  }).toEqual({
    activeRunId: 'RUN-0001',
    currentModules: [],
    cycles: [{ id: 'CYC-M01-001', resetAt: false }],
    archived: [
      { kind: 'chapter-reset', chapterId: 'M01', runId: null, lessons: ['M01.L1'] },
    ],
  });

  await page.goto('/en/dashboard');
  const history = page.locator('section', {
    has: page.getByRole('heading', { name: 'Course runs' }),
  });
  await expect(history.getByRole('heading', { name: 'Archived progress' })).toBeVisible();
  await expect(history.getByRole('heading', { name: 'Chapter reset' })).toBeVisible();
  await expect(history).toContainText('Chapter: M01');
  await expect(history).toContainText('M01');
  await expect(history).toContainText('Lessons complete: M01.L1');
  await expect(history).toContainText('No attempts');

  await page.reload();
  await expect(
    page
      .locator('section', { has: page.getByRole('heading', { name: 'Course runs' }) })
      .getByRole('heading', { name: 'Chapter reset' }),
  ).toBeVisible();
});

test('run history keeps every date on one line at mobile width in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/es/chapter/M01');
  await page.getByRole('button', { name: 'Marcar lección como completa' }).first().click();
  await expect(page.getByRole('button', { name: 'Marcar lección como completa' })).toHaveCount(1);

  await page.goto('/es/settings');
  await page.getByRole('button', { name: 'Reiniciar el curso', exact: true }).click();
  await page.getByRole('button', { name: 'Sí, reiniciar el curso', exact: true }).click();
  await expect(page.getByText('Empezó la ejecución nueva RUN-0002.', { exact: true })).toBeVisible();

  const headings = { es: 'Ejecuciones del curso', en: 'Course runs' } as const;
  const archivedLines = {
    es: /^RUN-0001 iniciada el \d{4}-\d{2}-\d{2}, archivada el \d{4}-\d{2}-\d{2}$/,
    en: /^RUN-0001 started \d{4}-\d{2}-\d{2}, archived \d{4}-\d{2}-\d{2}$/,
  } as const;
  for (const lang of ['es', 'en'] as const) {
    await page.goto(`/${lang}/dashboard`);
    const history = page.locator('section', {
      has: page.getByRole('heading', { name: headings[lang] }),
    });
    const lines = history.locator('.plain-list li');
    await expect(lines).toHaveCount(2);
    await expect(lines.filter({ hasText: 'RUN-0001' })).toHaveText(archivedLines[lang]);
    await expect(lines.filter({ hasText: 'RUN-0002' })).toContainText(
      lang === 'es' ? 'activa' : 'active',
    );
    await expect(history.locator('.archive-entry')).toHaveCount(1);

    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await expect(history).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
        `${lang} page overflow at ${width} px`,
      ).toBeLessThanOrEqual(1);
      const dates = await dateLineCounts(history);
      expect(dates, `${lang} dates at ${width} px`).toHaveLength(5);
      expect(
        dates.every((entry) => entry.lines === 1),
        `${lang} split dates at ${width} px: ${JSON.stringify(dates)}`,
      ).toBe(true);
    }
  }
});

test('the lesson preview uses a wide screen and stays inside a phone', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await seedPreviewProgress(page);
  await page.goto('/en/preview/M14.L2');
  await expect(page.locator('.lesson-body')).toBeVisible();

  const wide = await page.evaluate(() => {
    const body = document.querySelector('.lesson-body');
    const prose = document.querySelector('.lesson-body > .lesson-section');
    return {
      viewport: window.innerWidth,
      scroll: document.documentElement.scrollWidth,
      body: body === null ? 0 : body.getBoundingClientRect().width,
      prose: prose === null ? 0 : prose.getBoundingClientRect().width,
    };
  });
  expect(wide.body).toBeGreaterThan(0);
  expect(wide.prose).toBeLessThan(900);
  expect(wide.scroll).toBeLessThanOrEqual(wide.viewport + 1);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('heading', { level: 1, name: /M14\.L2/ })).toBeVisible();
  const narrow = await page.evaluate(() => ({
    viewport: window.innerWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(narrow.scroll).toBeLessThanOrEqual(narrow.viewport + 1);
});
