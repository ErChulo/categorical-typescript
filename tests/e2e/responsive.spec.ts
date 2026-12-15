import { expect, test, type Page } from '@playwright/test';
import { seedPreviewProgress } from './preview.ts';

/**
 * The responsive matrix from AMD-010-R1 §11. Each test loads the main routes at one viewport and
 * fails on page-level horizontal overflow. This is Chromium only; Firefox, WebKit and physical
 * devices are not available here and stay unverified in `docs/RESPONSIVE-LAYOUT-AUDIT.md`.
 */

const VIEWPORTS = [
  { id: 'VP01', width: 2560, height: 1440, name: 'Large desktop' },
  { id: 'VP02', width: 1920, height: 1080, name: 'Desktop' },
  { id: 'VP03', width: 1440, height: 900, name: 'Laptop' },
  { id: 'VP04', width: 1366, height: 768, name: 'Laptop' },
  { id: 'VP05', width: 1280, height: 720, name: 'Compact laptop' },
  { id: 'VP06', width: 1180, height: 820, name: 'Tablet landscape' },
  { id: 'VP07', width: 820, height: 1180, name: 'Tablet portrait' },
  { id: 'VP08', width: 1024, height: 768, name: 'Tablet landscape' },
  { id: 'VP09', width: 768, height: 1024, name: 'Tablet portrait' },
  { id: 'VP10', width: 932, height: 430, name: 'Mobile landscape' },
  { id: 'VP11', width: 430, height: 932, name: 'Mobile portrait' },
  { id: 'VP12', width: 844, height: 390, name: 'Mobile landscape' },
  { id: 'VP13', width: 390, height: 844, name: 'Mobile portrait' },
  { id: 'VP14', width: 568, height: 320, name: 'Small mobile landscape' },
  { id: 'VP15', width: 320, height: 568, name: 'Small mobile portrait' },
] as const;

const ROUTES = [
  '/en/dashboard',
  '/en/curriculum',
  '/en/chapter/M01',
  '/en/preview/M08.L1',
  '/en/preview/M09.L2',
  '/en/excel',
  '/en/excel/XL04',
  '/en/workbench',
  '/en/glossary',
  '/en/sources',
  '/en/settings',
] as const;

async function pageOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

for (const vp of VIEWPORTS) {
  test(`${vp.id} ${vp.name} keeps every route inside the viewport`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await seedPreviewProgress(page, ['M07', 'M08']);

    await page.goto('/en/dashboard');
    await expect(page.locator('#main')).toBeVisible();
    if (vp.width < 1000) {
      await expect(page.locator('.menu-button')).toBeVisible();
    } else {
      await expect(page.locator('nav.topbar-nav')).toBeVisible();
    }

    for (const route of ROUTES) {
      await page.goto(route);
      await expect(page.locator('#main')).toBeVisible();
      const overflow = await pageOverflow(page);
      expect(overflow, `${route} at ${vp.width}x${vp.height}`).toBeLessThanOrEqual(1);
    }
  });
}

test('both languages and themes stay inside three key widths', async ({ page }) => {
  for (const width of [1920, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ['en', 'es'] as const) {
      await page.goto(`/${lang}/dashboard`);
      const dark = lang === 'es' ? 'Oscuro' : 'Dark';
      const light = lang === 'es' ? 'Claro' : 'Light';
      await page.getByRole('button', { name: dark }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      expect(await pageOverflow(page), `dark ${lang} at ${width}`).toBeLessThanOrEqual(1);
      await page.getByRole('button', { name: light }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      expect(await pageOverflow(page), `light ${lang} at ${width}`).toBeLessThanOrEqual(1);
    }
  }
});

test('an orientation change keeps the step and the values', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await seedPreviewProgress(page, ['M07']);
  await page.goto('/en/preview/M08.L1');
  const trace = page.locator('.composition-trace');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(trace).toHaveText('Step 3: g sends 10 to 20. The composition gives 20.');

  await page.setViewportSize({ width: 1180, height: 820 });
  await expect(trace).toHaveText('Step 3: g sends 10 to 20. The composition gives 20.');
  await expect(page.locator('.composition-node-value')).toHaveText(['5', '10', '20']);
  expect(await pageOverflow(page)).toBeLessThanOrEqual(1);
});

test('the panels resize by pointer and keyboard and keep a minimum size', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await seedPreviewProgress(page, ['M07']);
  await page.goto('/en/preview/M08.L1');
  const handle = page.getByRole('separator', { name: 'Resize panels' });
  await expect(handle).toBeVisible();
  await handle.scrollIntoViewIfNeeded();

  const figureWidth = (): Promise<number> =>
    page.locator('.composition-figure').evaluate((node) => node.getBoundingClientRect().width);
  const sideWidth = (): Promise<number> =>
    page.locator('.composition-side').evaluate((node) => node.getBoundingClientRect().width);

  const initial = await figureWidth();
  const box = await handle.boundingBox();
  if (box === null) throw new Error('the resize handle has no box');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x - 200, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();

  const narrower = await figureWidth();
  expect(narrower).toBeLessThan(initial - 100);
  const saved = await page.evaluate(() => localStorage.getItem('ct.layout.v1'));
  expect(saved).toContain('"split"');

  await page.reload();
  await expect(handle).toBeVisible();
  await handle.scrollIntoViewIfNeeded();
  const afterReload = await figureWidth();
  expect(Math.abs(afterReload - narrower)).toBeLessThanOrEqual(8);

  await page.getByRole('separator', { name: 'Resize panels' }).focus();
  await page.keyboard.press('Home');
  const leftMinimum = await figureWidth();
  expect(leftMinimum).toBeGreaterThanOrEqual(280);
  expect(leftMinimum).toBeLessThanOrEqual(304);

  await page.keyboard.press('End');
  expect(await figureWidth()).toBeGreaterThan(initial);
  expect(await sideWidth()).toBeGreaterThanOrEqual(280);
  expect(await sideWidth()).toBeLessThanOrEqual(304);

  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  const afterArrow = await figureWidth();
  expect(afterArrow).toBeGreaterThan(leftMinimum + 20);

  // A drag past the left edge stops at the minimum, not at zero.
  const beforeDrag = await handle.boundingBox();
  if (beforeDrag === null) throw new Error('the resize handle has no box');
  await page.mouse.move(beforeDrag.x + beforeDrag.width / 2, beforeDrag.y + beforeDrag.height / 2);
  await page.mouse.down();
  await page.mouse.move(2, beforeDrag.y + beforeDrag.height / 2, { steps: 6 });
  await page.mouse.up();
  const afterDrag = await figureWidth();
  expect(afterDrag).toBeGreaterThanOrEqual(280);
  expect(afterDrag).toBeLessThanOrEqual(304);

  // A narrow screen clamps the display only. The saved split stays as the learner left it.
  await page.getByRole('separator', { name: 'Resize panels' }).focus();
  await page.keyboard.press('End');
  const wideFigure = await figureWidth();
  const storedWide = await page.evaluate(() => localStorage.getItem('ct.layout.v1'));

  await page.setViewportSize({ width: 1000, height: 900 });
  await expect(handle).toBeVisible();
  await expect.poll(sideWidth).toBeGreaterThanOrEqual(280);
  expect(await page.evaluate(() => localStorage.getItem('ct.layout.v1'))).toBe(storedWide);

  await page.setViewportSize({ width: 1920, height: 1080 });
  await expect.poll(async () => Math.abs((await figureWidth()) - wideFigure)).toBeLessThan(6);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('separator', { name: 'Resize panels' })).toBeHidden();
});

test('the panel expands, saves the choice and enters focus mode', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await seedPreviewProgress(page, ['M07']);
  await page.goto('/en/preview/M08.L1');
  const lab = page.locator('.composition-lab');
  await expect(lab).toBeVisible();

  const diagramBefore = await page
    .locator('.composition-diagram')
    .evaluate((node) => node.getBoundingClientRect().width);
  await page.getByRole('button', { name: 'Expand panel' }).click();
  await expect(lab).toHaveClass(/is-expanded/);
  const diagramAfter = await page
    .locator('.composition-diagram')
    .evaluate((node) => node.getBoundingClientRect().width);
  expect(diagramAfter).toBeGreaterThan(diagramBefore);
  const saved = await page.evaluate(() => localStorage.getItem('ct.layout.v1'));
  expect(saved).toContain('"expanded":true');

  await page.reload();
  await expect(page.getByRole('button', { name: 'Collapse panel' })).toBeVisible();

  await page.getByRole('button', { name: 'Focus mode' }).click();
  await expect(lab).toHaveAttribute('role', 'dialog');
  await expect(page.getByRole('button', { name: 'Exit focus mode' })).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');

  // Tab and Shift+Tab must stay inside the dialog.
  const focusInside = (): Promise<boolean> =>
    page.evaluate(() => document.querySelector('.composition-lab')?.contains(document.activeElement) ?? false);
  for (let index = 0; index < 25; index += 1) {
    await page.keyboard.press('Tab');
    expect(await focusInside()).toBe(true);
  }
  for (let index = 0; index < 25; index += 1) {
    await page.keyboard.press('Shift+Tab');
    expect(await focusInside()).toBe(true);
  }

  // The last control is the resize separator; both edges wrap.
  await page.getByRole('separator', { name: 'Resize panels' }).focus();
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement?.textContent?.trim())).toBe('Collapse panel');
  await page.keyboard.press('Shift+Tab');
  expect(await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))).toBe(
    'Resize panels',
  );

  await page.keyboard.press('Escape');
  await expect(lab).not.toHaveAttribute('role', 'dialog');
  await expect(page.getByRole('button', { name: 'Focus mode' })).toBeFocused();

  await page.getByRole('button', { name: 'Restore default' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Expand panel' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('ct.layout.v1'))).toBeNull();
});
