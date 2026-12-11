import { writeFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

/**
 * Six browser smoke tests for the shell (OI-031). Each test starts from a fresh browser context,
 * so IndexedDB and localStorage are empty and no draft leaks from another test.
 */

const CHAPTER = '/en/chapter/M01';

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

async function openChapter(page: Page): Promise<void> {
  await page.goto(CHAPTER);
  await expect(page.locator('.exercise-editor .cm-content')).toBeVisible();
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
    'Glossary',
    'Sources',
    'Settings',
  ]);
  // The card reads "Start module 01" or "Continue where you stopped" when progress exists.
  await expect(page.getByRole('heading', { name: 'Modules passed' })).toBeVisible();

  // The Sources panel reads the local manifest: sixteen records, grouped by document.
  // The page is opened by URL because the topbar nav moves into the drawer below 1000 px.
  await page.goto('/en/sources');
  await expect(page.getByRole('heading', { level: 1, name: 'Sources' })).toBeVisible();
  await expect(page.locator('li.source-card')).toHaveCount(17); // 16 sources and 1 licence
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
