import { writeFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import type { ModuleProgress, ProgressRecord } from '@ct/course-core';
import { seedPreviewProgress } from './preview.ts';

/**
 * Browser smoke tests for the shell (OI-031). Each test starts from a fresh browser context,
 * so IndexedDB and localStorage are empty and no draft leaks from another test.
 */

const CHAPTER = '/en/chapter/M01';
const NOW = '2026-12-15T00:00:00.000Z';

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
  await expect(page.getByRole('link', { name: 'M13 →' })).toBeVisible();
  await expect(page.getByText('No module can pass yet.')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Course completion checklist' })).toBeVisible();
  await expect(page.getByText('Certificates are not issued in this revision.')).toBeVisible();
  await expect(page.getByText('Before the certificate')).toHaveCount(0);

  // The Sources panel reads the local manifest: 72 records, grouped by document.
  // The page is opened by URL because the topbar nav moves into the drawer below 1000 px.
  await page.goto('/en/sources');
  await expect(page.getByRole('heading', { level: 1, name: 'Sources' })).toBeVisible();
  await expect(page.locator('li.source-card')).toHaveCount(82); // 72 sources and 10 licences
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

test('the composition preview steps and respects reduced motion', async ({ page }) => {
  await seedPreviewProgress(page, ['M07']);
  await page.goto('/en/preview/M08.L1');
  await expect(page.getByRole('status').filter({ hasText: /^Preview\./ })).toBeVisible();

  const trace = page.locator('.composition-trace');
  await expect(page.locator('.composition-lab')).toBeVisible();
  await expect(trace).toHaveText('Step 1: the value 5 waits at A.');

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(trace).toHaveText('Step 2: f sends 5 to 10.');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(trace).toHaveText('Step 3: g sends 10 to 20. The composition gives 20.');
  await expect(page.locator('.composition-node-value')).toHaveText(['5', '10', '20']);

  // The preview shows the same body as the lesson: the worked example and the sources.
  await expect(page.getByRole('heading', { name: 'Worked example' })).toBeVisible();
  await expect(page.getByText('Sources for this lesson')).toBeVisible();
  await expect(page.locator('.composition-code li.is-active')).toHaveCount(3);

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(trace).toHaveText('Step 1: the value 5 waits at A.');
  await page.getByRole('button', { name: 'Play' }).click();
  await expect(trace).toHaveText('Step 2: f sends 5 to 10.');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.getByText('Motion is off')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play' })).toBeDisabled();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(trace).toHaveText('Step 2: f sends 5 to 10.');
});

test('locked lesson previews are blocked and store no progress', async ({ page }) => {
  for (const lang of ['en', 'es'] as const) {
    await page.goto(`/${lang}/preview/M08.L1`);
    const heading = lang === 'en' ? 'Lesson preview locked' : 'Vista previa de lección bloqueada';
    const message =
      lang === 'en'
        ? 'This lesson is locked. Pass M07 first.'
        : 'Esta lección está bloqueada. Aprueba M07 primero.';
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.getByRole('status')).toHaveText(message);
    await expect(page.locator('.composition-lab')).toHaveCount(0);
    await expect(page.locator('.lesson-body')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1, name: /M08\.L1/ })).toHaveCount(0);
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

test('the preview stores no progress', async ({ page }) => {
  await seedPreviewProgress(page, ['M07']);
  await page.goto('/en/preview/M08.L1');
  await expect(page.locator('.composition-lab')).toBeVisible();
  const before = await page.evaluate(() => ({
    local: localStorage.getItem('ct.progress.v1'),
    session: Object.keys(sessionStorage),
  }));
  expect(before.local).not.toBeNull();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('.composition-trace')).toHaveText('Step 2: f sends 5 to 10.');

  const stored = await page.evaluate(async () => ({
    local: localStorage.getItem('ct.progress.v1'),
    session: Object.keys(sessionStorage),
    databases: (await indexedDB.databases()).map((database) => database.name ?? ''),
  }));
  expect(stored.local).toBe(before.local);
  expect(stored.session).toEqual([]);
  expect(stored.databases).toEqual([]);
});

test('lesson 09.2 preview shows the quantifier boundary in both languages', async ({ page }) => {
  await seedPreviewProgress(page, ['M08']);
  await page.goto('/en/preview/M09.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'M09.L2 Predicates, quantifiers and guards' }),
  ).toBeVisible();
  await expect(page.locator('ol.practice > li')).toHaveCount(3);
  await expect(page.locator('.source-ref-list > li')).toHaveCount(2);
  await expect(page.locator('.warn-text')).toHaveCount(0);

  const second = page.locator('ol.practice > li').nth(1);
  await expect(second.locator('p').first()).toContainText(
    'Is the empty array a first-order domain in the cited book?',
  );
  await second.locator('summary').click();
  await expect(second.locator('details > p')).toContainText('programming boundary');
  await expect(second.locator('details > p')).toContainText('at least one member');
  await expect(second.locator('details > p')).toContainText(
    'does not define a quantifier over an empty domain',
  );

  await page.goto('/es/preview/M09.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'M09.L2 Predicados, cuantificadores y guardas' }),
  ).toBeVisible();
  await expect(page.locator('ol.practice > li')).toHaveCount(3);
  await expect(page.locator('.source-ref-list > li')).toHaveCount(2);
  await expect(page.locator('.warn-text')).toHaveCount(0);

  const secondSpanish = page.locator('ol.practice > li').nth(1);
  await expect(secondSpanish.locator('p').first()).toContainText(
    '¿El arreglo vacío es un dominio de primer orden en el libro citado?',
  );
  await secondSpanish.locator('summary').click();
  await expect(secondSpanish.locator('details > p')).toContainText('límite de programación');
  await expect(secondSpanish.locator('details > p')).toContainText('al menos un miembro');
  await expect(secondSpanish.locator('details > p')).toContainText(
    'no define un cuantificador sobre un dominio vacío',
  );
});

test('lesson 10.2 preview shows optional and readonly records in both languages', async ({ page }) => {
  await seedPreviewProgress(page, ['M09']);
  await page.goto('/en/preview/M10.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'M10.L2 Optional and readonly records' }),
  ).toBeVisible();
  await expect(page.locator('ol.example-steps > li')).toHaveCount(17);
  await expect(page.locator('ol.practice > li')).toHaveCount(3);
  await expect(page.locator('.source-ref-list > li')).toHaveCount(3);
  await expect(page.locator('.warn-text')).toHaveCount(0);
  await expect(page.locator('.example-code').filter({ hasText: '@ts-expect-error' })).toHaveCount(1);

  const third = page.locator('ol.practice > li').nth(2);
  await expect(third.locator('p').first()).toContainText('What does JSON.stringify');
  await third.locator('summary').click();
  await expect(third.locator('details > p')).toContainText('{"id":"C1"}');
  await expect(third.locator('details > p')).toContainText('Validate the id, member and optional date');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);

  await page.goto('/es/preview/M10.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'M10.L2 Registros opcionales y de solo lectura' }),
  ).toBeVisible();
  await expect(page.locator('ol.example-steps > li')).toHaveCount(17);
  await expect(page.locator('ol.practice > li')).toHaveCount(3);
  await expect(page.locator('.source-ref-list > li')).toHaveCount(3);
  await expect(page.locator('.warn-text')).toHaveCount(0);
  await expect(page.locator('.example-code').filter({ hasText: '@ts-expect-error' })).toHaveCount(1);

  const thirdSpanish = page.locator('ol.practice > li').nth(2);
  await expect(thirdSpanish.locator('p').first()).toContainText('¿Qué devuelve JSON.stringify');
  await thirdSpanish.locator('summary').click();
  await expect(thirdSpanish.locator('details > p')).toContainText('Devuelve {"id":"C1"}');
  await expect(thirdSpanish.locator('details > p')).toContainText('Valida el id');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);
});

test('lesson 11.2 preview shows coproducts and discriminated unions in both languages', async ({ page }) => {
  await seedPreviewProgress(page, ['M10']);
  await page.goto('/en/preview/M11.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'M11.L2 Coproducts and discriminated unions' }),
  ).toBeVisible();
  await expect(page.locator('ol.example-steps > li')).toHaveCount(23);
  await expect(page.locator('ol.practice > li')).toHaveCount(3);
  await expect(page.locator('.source-ref-list > li')).toHaveCount(3);
  await expect(page.locator('.warn-text')).toHaveCount(0);
  await expect(page.locator('.example-code').filter({ hasText: '@ts-expect-error' })).toHaveCount(3);

  const third = page.locator('ol.practice > li').nth(2);
  await expect(third.locator('p').first()).toContainText('with a monthly alternative');
  await third.locator('summary').click();
  await expect(third.locator('details > p')).toContainText('fails with TS2322');
  await expect(third.locator('details > p')).toContainText(
    'every tag in the declared union has a case',
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);

  await page.goto('/es/preview/M11.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'M11.L2 Coproductos y uniones discriminadas' }),
  ).toBeVisible();
  await expect(page.locator('ol.example-steps > li')).toHaveCount(23);
  await expect(page.locator('ol.practice > li')).toHaveCount(3);
  await expect(page.locator('.source-ref-list > li')).toHaveCount(3);
  await expect(page.locator('.warn-text')).toHaveCount(0);
  await expect(page.locator('.example-code').filter({ hasText: '@ts-expect-error' })).toHaveCount(3);

  const thirdSpanish = page.locator('ol.practice > li').nth(2);
  await expect(thirdSpanish.locator('p').first()).toContainText('con una alternativa mensual');
  await thirdSpanish.locator('summary').click();
  await expect(thirdSpanish.locator('details > p')).toContainText('falla con TS2322');
  await expect(thirdSpanish.locator('details > p')).toContainText(
    'cada etiqueta de la unión declarada tiene un caso',
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);
});

test('lesson 12.2 preview distinguishes never, void and unit in both languages', async ({ page }) => {
  await seedPreviewProgress(page, ['M11']);
  await page.goto('/en/preview/M12.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'M12.L2 Never, void and unit' }),
  ).toBeVisible();
  await expect(page.locator('ol.example-steps > li')).toHaveCount(14);
  await expect(page.locator('ol.practice > li')).toHaveCount(3);
  await expect(page.locator('.source-ref-list > li')).toHaveCount(4);
  await expect(page.locator('.warn-text')).toHaveCount(0);
  await expect(page.locator('.example-code').filter({ hasText: '@ts-expect-error' })).toHaveCount(1);

  const third = page.locator('ol.practice > li').nth(2);
  await expect(third.locator('p').first()).toContainText('Classify');
  await third.locator('summary').click();
  await expect(third.locator('details > p')).toContainText('initial object');
  await expect(third.locator('details > p')).toContainText('missing JSON property');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);

  await page.goto('/es/preview/M12.L2');
  await expect(
    page.getByRole('heading', { level: 1, name: 'M12.L2 Never, void y unidad' }),
  ).toBeVisible();
  await expect(page.locator('ol.example-steps > li')).toHaveCount(14);
  await expect(page.locator('ol.practice > li')).toHaveCount(3);
  await expect(page.locator('.source-ref-list > li')).toHaveCount(4);
  await expect(page.locator('.warn-text')).toHaveCount(0);
  await expect(page.locator('.example-code').filter({ hasText: '@ts-expect-error' })).toHaveCount(1);

  const thirdSpanish = page.locator('ol.practice > li').nth(2);
  await expect(thirdSpanish.locator('p').first()).toContainText('Clasifica');
  await thirdSpanish.locator('summary').click();
  await expect(thirdSpanish.locator('details > p')).toContainText('objeto inicial');
  await expect(thirdSpanish.locator('details > p')).toContainText('propiedad JSON faltante');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);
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
  await seedPreviewProgress(page, ['M13']);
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

/** Complete both lessons and pass a reviewed module through the interface, with no seed. */
async function passReviewedModule(page: Page, scenario: ReviewedAssessmentScenario): Promise<void> {
  await page.goto(`/en/chapter/${scenario.moduleId}`);
  await page.getByRole('button', { name: 'Mark lesson complete' }).first().click();
  await expect(page.getByRole('button', { name: 'Mark lesson complete' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await expect(page.locator('.lesson-actions')).toContainText(['Lesson complete', 'Lesson complete']);
  await page.goto(`/en/assessment/${scenario.moduleId}`);
  await fillAssessmentAttempt(page, scenario.goodFacts, scenario.evidenceText);
  await page.getByRole('button', { name: 'Submit attempt' }).click();
  await expect
    .poll(async () => (await readStoredModule(page, scenario.moduleId))?.passedAt ?? null)
    .not.toBeNull();
}

test('the fresh M13 assessment hides reference answers until all three attempts are used', async ({ page }) => {
  await page.goto('/en/assessment/M13');
  await expect(page.getByRole('button', { name: 'Submit attempt' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Reference answers' })).toHaveCount(0);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (attempt > 0) await page.waitForTimeout(1100);
    await fillAssessmentAttempt(page, CRITICAL_ERROR_FACTS, 'Attempt with wrong exact answers.');
    await expect(page.getByText('This part scores 0 of 20.')).toHaveCount(5);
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
    if (prerequisiteId === null) {
      // M13 is the reviewed pilot entry: the dashboard and chapter both link to its assessment.
      await page.goto('/en/dashboard');
      await page.getByRole('link', { name: 'M13 →' }).click();
      await expect(page).toHaveURL(/\/en\/chapter\/M13$/);
      await expect(page.locator('.banner-warn')).toHaveCount(0);
      await page.getByRole('link', { name: 'Open the assessment' }).click();
      await expect(page).toHaveURL(/\/en\/assessment\/M13$/);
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
    await expect(page.getByText('This part scores 0 of 20.')).toHaveCount(5);
    await expect(page.getByText('This part scores 20 of 20.')).toHaveCount(0);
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
    await page.waitForTimeout(1100);
    await fillAssessmentAttempt(page, scenario.goodFacts, scenario.evidenceText);
    await expect(page.getByText('This part scores 20 of 20.')).toHaveCount(5);
    await page.getByRole('button', { name: 'Submit attempt' }).click();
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
  await expect(nextSection.getByRole('link', { name: 'M01 →' })).toHaveCount(0);
  await nextSection.getByRole('link', { name: 'M14 →' }).click();
  await expect(page).toHaveURL(/\/en\/chapter\/M14$/);
});

test('the lesson workspace uses a wide screen and stays inside a phone', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await seedPreviewProgress(page, ['M07']);
  await page.goto('/en/preview/M08.L1');
  await expect(page.locator('.composition-lab')).toBeVisible();

  const wide = await page.evaluate(() => {
    const lab = document.querySelector('.composition-lab');
    const prose = document.querySelector('.lesson-body > .lesson-section');
    const stage = document.querySelector('.composition-stage');
    return {
      viewport: window.innerWidth,
      scroll: document.documentElement.scrollWidth,
      lab: lab === null ? 0 : lab.getBoundingClientRect().width,
      prose: prose === null ? 0 : prose.getBoundingClientRect().width,
      columns: stage === null ? '' : getComputedStyle(stage).gridTemplateColumns,
    };
  });
  expect(wide.lab).toBeGreaterThan(1200);
  expect(wide.prose).toBeLessThan(900);
  expect(wide.scroll).toBeLessThanOrEqual(wide.viewport + 1);
  const tracks = wide.columns.split(' ');
  expect(tracks).toHaveLength(3);
  expect(Math.round(Number.parseFloat(tracks[1] ?? '0'))).toBe(12);
  expect(Number.parseFloat(tracks[0] ?? '0')).toBeGreaterThan(Number.parseFloat(tracks[2] ?? '0'));

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('button', { name: 'Next' })).toBeVisible();
  const narrow = await page.evaluate(() => ({
    viewport: window.innerWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(narrow.scroll).toBeLessThanOrEqual(narrow.viewport + 1);
});
