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
  '/en/capstone/C01',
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
    await seedPreviewProgress(page);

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

test('an orientation change keeps the preview lesson visible', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await seedPreviewProgress(page);
  await page.goto('/en/preview/M14.L2');
  const heading = page.getByRole('heading', { level: 1, name: /M14\.L2/ });
  await expect(heading).toBeVisible();
  await expect(page.locator('.lesson-body')).toBeVisible();

  await page.setViewportSize({ width: 1180, height: 820 });
  await expect(heading).toBeVisible();
  await expect(page.locator('.lesson-body')).toBeVisible();
  expect(await pageOverflow(page)).toBeLessThanOrEqual(1);
});
