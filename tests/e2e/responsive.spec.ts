import { expect, test, type Page } from '@playwright/test';
import { seedPreviewProgress, startAsEarlierLearner } from './preview.ts';

/**
 * The responsive matrix from AMD-010-R1 §11 and the responsive interaction checks for RL01 to
 * RL14. Every viewport test loads the primary routes at one viewport in both languages and both
 * themes and fails on page-level horizontal overflow. The composition panel is exercised through
 * `visual-harness.html`, which renders the real `CompositionLab` with the real M08.L1 visual data.
 * The tests start as an earlier learner, so the M13 assessment route shows its form.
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
  '/dashboard',
  '/curriculum',
  '/chapter/M01',
  '/chapter/M13',
  '/assessment/M13',
  '/assessment/M14',
  '/capstone/C01',
  '/capstone/D06',
  '/preview/M08.L1',
  '/preview/M09.L2',
  '/preview/M13.L2',
  '/excel',
  '/excel/XL04',
  '/workbench',
  '/glossary',
  '/sources',
  '/settings',
  '/not-a-route',
] as const;

const HARNESS = '/visual-harness.html?lang=en&theme=light';

type Theme = 'light' | 'dark';

async function pageOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

/** Wait until the route rendered and any storage-backed loading placeholder is gone. */
async function settle(page: Page): Promise<void> {
  await expect(page.locator('#main')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('#main .loading')).toHaveCount(0, { timeout: 15_000 });
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
}

/** Wait for the first stored record so a theme click cannot race the load. */
async function waitForStoredRecord(page: Page): Promise<void> {
  await expect
    .poll(async () =>
      page.evaluate(() => {
        try {
          const raw = localStorage.getItem('ct.progress.v1');
          if (raw === null) return false;
          const record = JSON.parse(raw) as { schemaVersion?: unknown; activeRunId?: unknown };
          return record.schemaVersion === 9 && typeof record.activeRunId === 'string';
        } catch {
          return false;
        }
      }),
    )
    .toBe(true);
}

async function waitForStoredTheme(page: Page, theme: Theme): Promise<void> {
  await expect
    .poll(async () =>
      page.evaluate(() => {
        try {
          const raw = localStorage.getItem('ct.progress.v1');
          if (raw === null) return null;
          return (JSON.parse(raw) as { theme?: unknown }).theme ?? null;
        } catch {
          return null;
        }
      }),
    )
    .toBe(theme);
}

async function expectRouteInside(
  page: Page,
  lang: 'en' | 'es',
  route: string,
  theme: Theme,
  label: string,
): Promise<void> {
  const url = `/${lang}${route}`;
  await page.goto(url);
  await settle(page);
  await expect(page.locator('html'), `${label} theme`).toHaveAttribute('data-theme', theme);
  await expect(page.locator('html'), `${label} language`).toHaveAttribute('lang', lang);
  expect(await pageOverflow(page), `${label} page overflow`).toBeLessThanOrEqual(1);
}

for (const vp of VIEWPORTS) {
  test(`${vp.id} ${vp.name} keeps every route inside the viewport in both languages and themes`, async ({
    page,
  }) => {
    test.setTimeout(300_000);
    await startAsEarlierLearner(page);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/en/dashboard');
    await settle(page);
    if (vp.width < 1000) {
      await expect(page.locator('.menu-button')).toBeVisible();
    } else {
      await expect(page.locator('nav.topbar-nav')).toBeVisible();
    }
    await waitForStoredRecord(page);

    for (const route of ROUTES) {
      await expectRouteInside(
        page,
        'en',
        route,
        'light',
        `en light ${route} at ${vp.width}x${vp.height}`,
      );
    }

    await page.goto('/en/dashboard');
    await settle(page);
    await page.getByRole('button', { name: 'Dark', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await waitForStoredTheme(page, 'dark');
    for (const route of ROUTES) {
      await expectRouteInside(
        page,
        'en',
        route,
        'dark',
        `en dark ${route} at ${vp.width}x${vp.height}`,
      );
    }

    await page.goto('/es/dashboard');
    await settle(page);
    await expectRouteInside(page, 'es', '/dashboard', 'dark', 'es dark dashboard start');
    for (const route of ROUTES) {
      await expectRouteInside(
        page,
        'es',
        route,
        'dark',
        `es dark ${route} at ${vp.width}x${vp.height}`,
      );
    }

    await page.goto('/es/dashboard');
    await settle(page);
    await page.getByRole('button', { name: 'Claro', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await waitForStoredTheme(page, 'light');
    for (const route of ROUTES) {
      await expectRouteInside(
        page,
        'es',
        route,
        'light',
        `es light ${route} at ${vp.width}x${vp.height}`,
      );
    }
  });
}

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

test('the wide workspace exceeds 1200 px and prose stays between 60 and 75 characters', async ({
  page,
}) => {
  test.setTimeout(120_000);
  for (const viewport of [
    { width: 1920, height: 1080 },
    { width: 2560, height: 1440 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto(HARNESS);
    await expect(page.locator('.composition-lab')).toBeVisible();
    const sizes = await page.evaluate(() => {
      const main = document.querySelector('#main')?.getBoundingClientRect();
      const lab = document.querySelector('.composition-lab')?.getBoundingClientRect();
      return {
        main: main?.width ?? 0,
        lab: lab?.width ?? 0,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(sizes.lab, `composition lab at ${viewport.width}`).toBeGreaterThan(1200);
    expect(sizes.lab, `composition lab cap at ${viewport.width}`).toBeLessThanOrEqual(1712.5);
    expect(sizes.main, `workspace cap at ${viewport.width}`).toBeLessThanOrEqual(1792.5);
    expect(sizes.overflow, `harness overflow at ${viewport.width}`).toBeLessThanOrEqual(1);
  }

  await page.setViewportSize({ width: 1920, height: 1080 });
  const proseRoutes = [
    '/en/chapter/M01',
    '/en/chapter/M13',
    '/en/preview/M13.L2',
    '/en/assessment/M13',
    '/en/sources',
    '/en/glossary',
    '/en/excel/XL04',
    '/en/workbench',
    '/en/curriculum',
    '/en/settings',
  ] as const;
  for (const route of proseRoutes) {
    await page.goto(route);
    await settle(page);
    const stats = await page.evaluate(() => {
      for (const group of document.querySelectorAll<HTMLDetailsElement>('details.source-document')) {
        group.open = true;
      }
      const chFor = (element: Element): number => {
        const probe = document.createElement('span');
        const style = getComputedStyle(element);
        probe.style.cssText = `position:absolute;visibility:hidden;width:1ch;font-family:${style.fontFamily};font-size:${style.fontSize};letter-spacing:${style.letterSpacing}`;
        document.body.appendChild(probe);
        const ch = probe.getBoundingClientRect().width;
        probe.remove();
        return ch;
      };
      const paragraphs: number[] = [];
      for (const element of document.querySelectorAll('#main p')) {
        const rect = element.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;
        if (element.closest('.banner, pre, .cm-editor, .sr-only, [hidden], svg')) continue;
        if (typeof element.className === 'string' && element.className.split(/\s+/).includes('banner')) {
          continue;
        }
        paragraphs.push(rect.width / chFor(element));
      }
      // A section has the full width for its rule, its code and its figure. Its text blocks do not.
      const lessonColumns = Array.from(
        document.querySelectorAll(
          '.lesson-body > .lesson-section:not(.composition-lab, .worked-example) > :is(p, ul, ol, dl, .figure-check, .evidence)',
        ),
      )
        .filter((element) => element.getBoundingClientRect().width > 0)
        .map((element) => element.getBoundingClientRect().width / chFor(element));
      return {
        count: paragraphs.length,
        maxParagraph: Math.max(0, ...paragraphs),
        minLesson: lessonColumns.length === 0 ? null : Math.min(...lessonColumns),
        maxLesson: lessonColumns.length === 0 ? null : Math.max(...lessonColumns),
      };
    });
    expect(stats.count, `${route} has prose paragraphs`).toBeGreaterThan(0);
    expect(stats.maxParagraph, `${route} longest prose line`).toBeLessThanOrEqual(75.5);
    if (
      route === '/en/chapter/M01' ||
      route === '/en/chapter/M13' ||
      route === '/en/preview/M13.L2'
    ) {
      expect(stats.minLesson, `${route} narrowest lesson column`).toBeGreaterThanOrEqual(59.5);
      expect(stats.maxLesson, `${route} widest lesson column`).toBeLessThanOrEqual(75.5);
    }
  }
});

test('the mobile drawer and the short-height header keep content reachable', async ({ page }) => {
  test.setTimeout(120_000);
  const cases = [
    { width: 568, height: 320 },
    { width: 844, height: 390 },
    { width: 932, height: 430 },
    { width: 390, height: 844 },
    { width: 320, height: 568 },
    { width: 1280, height: 720 },
    { width: 1024, height: 768 },
  ] as const;

  for (const { width, height } of cases) {
    await page.setViewportSize({ width, height });
    await page.goto('/en/dashboard');
    await settle(page);
    const metrics = await page.evaluate(() => {
      const bar = document.querySelector('.topbar')?.getBoundingClientRect();
      const main = document.querySelector('#main')?.getBoundingClientRect();
      return {
        headerBottom: bar?.bottom ?? 0,
        headerHeight: bar?.height ?? 0,
        mainTop: main?.top ?? 0,
      };
    });
    expect(metrics.headerHeight, `header height at ${width}x${height}`).toBeLessThanOrEqual(64);
    expect(metrics.mainTop, `main starts below header at ${width}x${height}`).toBeGreaterThanOrEqual(
      metrics.headerBottom - 1,
    );
    expect(await pageOverflow(page), `page overflow at ${width}x${height}`).toBeLessThanOrEqual(1);

    if (width < 1000) {
      const menu = page.locator('.menu-button');
      await expect(menu).toBeVisible();
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
      await menu.click();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      const drawer = page.locator('#sidebar.drawer');
      await expect(drawer).toBeVisible();
      const box = await drawer.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          bottom: rect.bottom,
          overflowY: getComputedStyle(element).overflowY,
          scrollHeight: element.scrollHeight,
          clientHeight: element.clientHeight,
        };
      });
      expect(box.y, `drawer top at ${width}x${height}`).toBeGreaterThanOrEqual(
        metrics.headerBottom - 1,
      );
      expect(box.bottom, `drawer bottom at ${width}x${height}`).toBeLessThanOrEqual(height + 1);
      expect(box.x).toBeGreaterThanOrEqual(-1);
      expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
      expect(['auto', 'scroll']).toContain(box.overflowY);
      await expect(drawer.getByRole('link')).toHaveCount(7);

      const last = drawer.getByRole('link', { name: 'Settings' });
      await last.scrollIntoViewIfNeeded();
      await expect(last).toBeVisible();
      const lastBox = await last.boundingBox();
      if (lastBox === null) throw new Error('the last drawer link has no box');
      expect(lastBox.y).toBeGreaterThanOrEqual(box.y - 1);
      expect(lastBox.y + lastBox.height, `last drawer link at ${width}x${height}`).toBeLessThanOrEqual(
        height + 1,
      );
      if (box.scrollHeight > box.clientHeight) {
        const scrolled = await drawer.evaluate((element) => element.scrollTop);
        expect(scrolled, `short drawer scrolls at ${width}x${height}`).toBeGreaterThan(0);
      }

      await page.keyboard.press('Escape');
      await expect(drawer).toHaveCount(0);
      await expect(menu).toBeFocused();
      await expect(menu).toHaveAttribute('aria-expanded', 'false');

      await menu.click();
      await page.locator('#sidebar').getByRole('link', { name: 'Curriculum' }).click();
      await expect(page).toHaveURL(/\/en\/curriculum$/);
      await expect(page.locator('#sidebar')).toHaveCount(0);
    } else {
      await expect(page.locator('nav.topbar-nav')).toBeVisible();
      await expect(page.locator('.menu-button')).toBeHidden();
    }
  }

  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto('/en/chapter/M01#lesson-M01.L2');
  await settle(page);
  const summary = page.locator('#lesson-M01\\.L2 .lesson-summary');
  await expect(summary).toBeVisible();
  await expect
    .poll(async () =>
      page.evaluate(() => {
        const bar = document.querySelector('.topbar')?.getBoundingClientRect();
        const target = document.querySelector('#lesson-M01\\.L2 .lesson-summary')?.getBoundingClientRect();
        return bar && target ? target.top - bar.bottom : null;
      }),
    )
    .toBeGreaterThanOrEqual(-1);
});

test('the composition panel resizes by pointer and keyboard and keeps the layout', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(HARNESS);
  const lab = page.locator('.composition-lab');
  const handle = page.locator('.composition-resizer');
  await expect(lab).toBeVisible();
  await expect(lab).toHaveClass(/is-two-column/);
  await expect(handle).toBeVisible();
  await expect(handle).toHaveAttribute('aria-valuenow', '62');

  const panelMetrics = () =>
    page.evaluate(() => {
      const figure = document.querySelector('.composition-figure')?.getBoundingClientRect();
      const side = document.querySelector('.composition-side')?.getBoundingClientRect();
      const stage = document.querySelector('.composition-stage')?.getBoundingClientRect();
      const bar = document.querySelector('.composition-resizer')?.getBoundingClientRect();
      return {
        figure: figure ? { x: figure.x, y: figure.y, width: figure.width, height: figure.height } : null,
        side: side ? { x: side.x, y: side.y, width: side.width, height: side.height } : null,
        stage: stage ? { width: stage.width, height: stage.height } : null,
        handle: bar ? { x: bar.x, y: bar.y, width: bar.width, height: bar.height } : null,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });

  const initial = await panelMetrics();
  if (initial.figure === null || initial.side === null || initial.handle === null) {
    throw new Error('the two-column composition stage is missing a panel');
  }
  expect(initial.figure.width).toBeGreaterThanOrEqual(287);
  expect(initial.side.width).toBeGreaterThanOrEqual(287);

  const startX = initial.handle.x + initial.handle.width / 2;
  const startY = initial.handle.y + initial.handle.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX - 380, startY, { steps: 6 });
  await page.mouse.up();
  await expect(handle).not.toHaveAttribute('aria-valuenow', '62');
  const dragged = await panelMetrics();
  if (dragged.figure === null || dragged.side === null) throw new Error('panels vanished after drag');
  expect(dragged.figure.width).toBeGreaterThanOrEqual(287);
  expect(dragged.side.width).toBeGreaterThanOrEqual(287);
  expect(dragged.figure.width).toBeLessThan(initial.figure.width - 100);
  expect(dragged.overflow).toBeLessThanOrEqual(1);
  const storedAfterDrag = await page.evaluate(() => {
    const raw = localStorage.getItem('ct.layout.v1');
    return raw === null ? null : (JSON.parse(raw) as { version?: unknown; split?: unknown });
  });
  expect(storedAfterDrag?.['version']).toBe(1);
  expect(typeof storedAfterDrag?.['split']).toBe('number');

  await handle.focus();
  await page.keyboard.press('Home');
  const home = await panelMetrics();
  expect(home.figure?.width ?? 0).toBeGreaterThanOrEqual(287);
  expect(Number(await handle.getAttribute('aria-valuenow'))).toBeLessThanOrEqual(25);
  await page.keyboard.press('End');
  const end = await panelMetrics();
  expect(end.side?.width ?? 0).toBeGreaterThanOrEqual(287);
  const endValue = Number(await handle.getAttribute('aria-valuenow'));
  expect(endValue).toBeGreaterThanOrEqual(75);
  await page.keyboard.press('ArrowLeft');
  const afterArrow = Number(await handle.getAttribute('aria-valuenow'));
  expect(afterArrow).toBeLessThan(endValue);
  expect(afterArrow).toBeGreaterThan(62);

  await page.reload();
  await expect(lab).toHaveClass(/is-two-column/);
  await expect(page.locator('.composition-resizer')).toHaveAttribute(
    'aria-valuenow',
    String(afterArrow),
  );

  const diagramWidth = () => page.locator('.composition-diagram').evaluate((element) => element.getBoundingClientRect().width);
  const normalWidth = await diagramWidth();
  await page.getByText('Panel size', { exact: true }).click();
  await page.getByRole('button', { name: 'Expand panel' }).click();
  await expect(lab).toHaveClass(/is-expanded/);
  await expect(page.locator('.composition-diagram')).toBeVisible();
  expect(await diagramWidth()).toBeGreaterThan(normalWidth + 1);
  expect(
    await page.evaluate(() => {
      const raw = localStorage.getItem('ct.layout.v1');
      return raw === null ? null : (JSON.parse(raw) as { expanded?: unknown }).expanded;
    }),
  ).toBe(true);
  await page.reload();
  await expect(lab).toHaveClass(/is-expanded/);
  expect(await diagramWidth()).toBeGreaterThan(normalWidth + 1);
  await page.getByText('Panel size', { exact: true }).click();
  await page.getByRole('button', { name: 'Collapse panel' }).click();
  await expect(lab).not.toHaveClass(/is-expanded/);

  const focusButton = page.getByRole('button', { name: 'Focus mode', exact: true });
  await focusButton.click();
  await expect(lab).toHaveAttribute('role', 'dialog');
  await expect(lab).toHaveAttribute('aria-modal', 'true');
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden');
  const exitFocus = page.getByRole('button', { name: 'Exit focus mode', exact: true });
  await expect(exitFocus).toBeFocused();
  const overlay = await lab.boundingBox();
  if (overlay === null) throw new Error('the focus overlay has no box');
  expect(overlay.x).toBeLessThanOrEqual(1);
  expect(overlay.y).toBeLessThanOrEqual(1);
  expect(overlay.width).toBeGreaterThanOrEqual(1440 - 1);
  expect(overlay.height).toBeGreaterThanOrEqual(900 - 1);
  for (let index = 0; index < 16; index += 1) {
    await page.keyboard.press('Tab');
    expect(
      await page.evaluate(() => document.querySelector('.composition-lab')?.contains(document.activeElement) ?? false),
      'Tab stays inside the focus dialog',
    ).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(lab).not.toHaveAttribute('role', 'dialog');
  await expect(focusButton).toBeFocused();

  await page.setViewportSize({ width: 820, height: 1180 });
  await expect(lab).not.toHaveClass(/is-two-column/);
  await expect(handle).toBeHidden();
  const stacked = await panelMetrics();
  if (stacked.figure === null || stacked.side === null) throw new Error('stacked panels are missing');
  expect(stacked.side.y).toBeGreaterThanOrEqual(stacked.figure.y + stacked.figure.height - 1);
  expect(stacked.overflow).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(lab).toHaveClass(/is-two-column/);
  await expect(handle).toHaveAttribute('aria-valuenow', String(afterArrow));

  await page.getByRole('button', { name: 'Restore size' }).click();
  await expect(lab).not.toHaveClass(/is-expanded/);
  await expect(handle).toHaveAttribute('aria-valuenow', '62');
  expect(await page.evaluate(() => localStorage.getItem('ct.layout.v1'))).toBeNull();
});

test.describe('composition panel on touch screens', () => {
  const LABELS = {
    en: {
      next: 'Next',
      reset: 'Reset',
      expand: 'Expand panel',
      collapse: 'Collapse panel',
      focus: 'Focus mode',
      exit: 'Exit focus mode',
      restore: 'Restore size',
      size: 'Panel size',
      step1: 'Step 1: the value 100 waits at A.',
      step2: 'Step 2: f sends 100 to 1200.',
      step3: 'g sends 1200 to 1500. The composition gives 1500.',
    },
    es: {
      next: 'Siguiente',
      reset: 'Reiniciar',
      expand: 'Ampliar panel',
      collapse: 'Contraer panel',
      focus: 'Modo enfoque',
      exit: 'Salir del enfoque',
      restore: 'Restaurar tamaño',
      size: 'Tamaño del panel',
      step1: 'Paso 1: el valor 100 espera en A.',
      step2: 'Paso 2: f lleva 100 a 1200.',
      step3: 'g lleva 1200 a 1500. La composición da 1500.',
    },
  } as const;

  for (const viewport of [
    { name: '390px', width: 390, height: 844 },
    { name: '320px', width: 320, height: 568 },
  ] as const) {
    test.describe(`at ${viewport.name}`, () => {
      test.use({
        viewport: { width: viewport.width, height: viewport.height },
        hasTouch: true,
        isMobile: true,
      });

      test(`touch taps operate the composition panel at ${viewport.name}`, async ({ page }) => {
      test.setTimeout(120_000);
      for (const lang of ['en', 'es'] as const) {
        const labels = LABELS[lang];
        await page.goto(`/visual-harness.html?lang=${lang}&theme=light`);
        const lab = page.locator('.composition-lab');
        await expect(lab).toBeVisible();
        expect(await page.evaluate(() => window.matchMedia('(pointer: coarse)').matches)).toBe(true);
        expect(await pageOverflow(page)).toBeLessThanOrEqual(1);

        await page.getByText(labels.size, { exact: true }).tap();
        const targets = await page.evaluate(() => {
          const nodes = Array.from(document.querySelectorAll('.composition-lab .button'));
          const range = document.querySelector('.composition-controls input[type="range"]');
          if (range !== null) nodes.push(range);
          return nodes.map((element) => {
            const rect = element.getBoundingClientRect();
            return {
              label: (element.textContent ?? element.getAttribute('aria-label') ?? element.tagName).trim(),
              width: rect.width,
              height: rect.height,
            };
          });
        });
        expect(targets.length).toBeGreaterThanOrEqual(8);
        for (const target of targets) {
          expect(target.width, `${lang} ${target.label} width at ${viewport.name}`).toBeGreaterThanOrEqual(43.5);
          expect(target.height, `${lang} ${target.label} height at ${viewport.name}`).toBeGreaterThanOrEqual(43.5);
        }

        await page.getByRole('button', { name: labels.next, exact: true }).tap();
        await expect(page.locator('.composition-trace')).toContainText(labels.step2);
        await page.getByRole('button', { name: labels.next, exact: true }).tap();
        await expect(page.locator('.composition-trace')).toContainText(labels.step3);
        await expect(page.locator('.composition-node-value')).toHaveText(['100', '1200', '1500']);
        expect(await pageOverflow(page)).toBeLessThanOrEqual(1);

        await page.getByRole('button', { name: labels.reset, exact: true }).tap();
        await expect(page.locator('.composition-trace')).toContainText(labels.step1);

        await page.getByRole('button', { name: labels.expand, exact: true }).tap();
        await expect(lab).toHaveClass(/is-expanded/);
        await page.getByRole('button', { name: labels.collapse, exact: true }).tap();
        await expect(lab).not.toHaveClass(/is-expanded/);

        await page.getByRole('button', { name: labels.focus, exact: true }).tap();
        await expect(lab).toHaveAttribute('role', 'dialog');
        await expect(page.getByRole('button', { name: labels.exit, exact: true })).toBeFocused();
        await page.getByRole('button', { name: labels.exit, exact: true }).tap();
        await expect(lab).not.toHaveAttribute('role', 'dialog');

        await page.getByRole('button', { name: labels.restore, exact: true }).tap();
        expect(await page.evaluate(() => localStorage.getItem('ct.layout.v1'))).toBeNull();
        expect(await pageOverflow(page)).toBeLessThanOrEqual(1);
      }
      });
    });
  }

  test.describe('tablet resizer', () => {
    test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });

    test('touch reaches the composition resizer at tablet width', async ({ page }) => {
    await page.goto(HARNESS);
    const lab = page.locator('.composition-lab');
    const handle = page.locator('.composition-resizer');
    await expect(lab).toHaveClass(/is-two-column/);
    await expect(handle).toBeVisible();
    const hitArea = await handle.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const cx = rect.x + rect.width / 2;
      const cy = rect.y + rect.height / 2;
      const reaches = (x: number): boolean => {
        const hit = document.elementFromPoint(x, cy);
        return hit !== null && (hit === element || element.contains(hit));
      };
      return { center: reaches(cx), left: reaches(cx - 15), right: reaches(cx + 15) };
    });
    expect(hitArea).toEqual({ center: true, left: true, right: true });
    await handle.tap();
    await expect(handle).toBeFocused();
    });
  });
});

test('composition values, diagram and playback survive resizing', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(HARNESS);
  const lab = page.locator('.composition-lab');
  await expect(lab).toHaveClass(/is-two-column/);

  const range = page.locator('.composition-controls input[type="range"]');
  await range.focus();
  for (let step = 0; step < 3; step += 1) await page.keyboard.press('ArrowRight');
  // Three steps of 10 from 100. Then 12 * 130 = 1560, and 1560 + 300 = 1860.
  await expect(page.locator('.composition-input-value')).toHaveText('130');

  const snapshot = () =>
    page.evaluate(() => {
      const labElement = document.querySelector('.composition-lab');
      const svg = document.querySelector('.composition-diagram');
      const figure = document.querySelector('.composition-figure')?.getBoundingClientRect();
      const side = document.querySelector('.composition-side')?.getBoundingClientRect();
      const svgRect = svg?.getBoundingClientRect();
      return {
        trace: document.querySelector('.composition-trace')?.textContent ?? '',
        nodes: Array.from(document.querySelectorAll('.composition-node-value')).map(
          (element) => element.textContent ?? '',
        ),
        activeLines: document.querySelectorAll('.composition-code li.is-active').length,
        viewBox: svg?.getAttribute('viewBox') ?? '',
        svgWidth: svgRect?.width ?? 0,
        svgHeight: svgRect?.height ?? 0,
        figure: figure ? { x: figure.x, y: figure.y, width: figure.width, height: figure.height } : null,
        side: side ? { x: side.x, y: side.y, width: side.width, height: side.height } : null,
        twoColumn: labElement?.classList.contains('is-two-column') ?? false,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });

  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.locator('.composition-trace')).toHaveText('Step 2: f sends 130 to 1560.');
  const before = await snapshot();
  expect(before.nodes).toEqual(['130', '1560', 'pending']);
  expect(before.activeLines).toBe(1);
  expect(before.viewBox).toBe('0 0 640 205');
  expect(before.svgWidth).toBeGreaterThan(0);
  expect(before.svgHeight).toBeGreaterThan(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(lab).not.toHaveClass(/is-two-column/);
  const narrow = await snapshot();
  expect(narrow.trace).toBe(before.trace);
  expect(narrow.nodes).toEqual(before.nodes);
  expect(narrow.activeLines).toBe(before.activeLines);
  // The narrow drawing has its own size, so its text stays at 13px.
  expect(narrow.viewBox).toBe('0 0 320 190');
  expect(narrow.overflow).toBeLessThanOrEqual(1);
  if (narrow.figure === null || narrow.side === null) throw new Error('stacked panels are missing');
  expect(narrow.side.y).toBeGreaterThanOrEqual(narrow.figure.y + narrow.figure.height - 1);
  expect(narrow.svgWidth).toBeLessThanOrEqual(narrow.figure.width + 1);
  expect(narrow.svgWidth).toBeLessThan(before.svgWidth);

  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(lab).toHaveClass(/is-two-column/);
  const medium = await snapshot();
  expect(medium.trace).toBe(before.trace);
  expect(medium.nodes).toEqual(before.nodes);
  expect(medium.viewBox).toBe('0 0 640 205');
  expect(medium.overflow).toBeLessThanOrEqual(1);
  if (medium.figure === null || medium.side === null) throw new Error('two-column panels are missing');
  expect(medium.side.x).toBeGreaterThan(medium.figure.x + medium.figure.width - 1);
  expect(medium.svgWidth).toBeLessThanOrEqual(medium.figure.width + 1);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(lab).toHaveClass(/is-two-column/);
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.locator('.composition-trace')).toHaveText('Step 1: the value 130 waits at A.');

  await page.evaluate(() => {
    const trace = document.querySelector('.composition-trace');
    if (trace === null) throw new Error('the composition trace is missing');
    const log: string[] = [];
    const record = (): void => {
      const text = trace.textContent ?? '';
      if (log[log.length - 1] !== text) log.push(text);
    };
    record();
    new MutationObserver(record).observe(trace, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    (window as unknown as { __compositionTraceLog?: string[] }).__compositionTraceLog = log;
  });

  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.waitForTimeout(250);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(lab).not.toHaveClass(/is-two-column/);
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('.composition-trace')).toContainText('Step 2: f sends 130 to 1560.', {
    timeout: 4_000,
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('.composition-trace')).toContainText(
    'Step 3: g sends 1560 to 1860. The composition gives 1860.',
    { timeout: 4_000 },
  );
  // h(8) = 2 * 8 + 10 = 26, the same value as g(f(8)).
  const direct = 'Step 4: h sends 130 directly to 1860. The two paths agree.';
  await expect(page.locator('.composition-trace')).toContainText(direct, { timeout: 4_000 });
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeDisabled();

  const log = await page.evaluate(
    () => (window as unknown as { __compositionTraceLog?: string[] }).__compositionTraceLog ?? [],
  );
  expect(log[0]).toBe('Step 1: the value 130 waits at A.');
  const step2 = log.indexOf('Step 2: f sends 130 to 1560.');
  const step3 = log.indexOf('Step 3: g sends 1560 to 1860. The composition gives 1860.');
  expect(step2).toBeGreaterThan(0);
  expect(step3).toBeGreaterThan(step2);
  const final = await snapshot();
  expect(final.nodes).toEqual(['130', '1560', '1860']);
  expect(final.trace).toBe(direct);
  expect(final.viewBox).toBe('0 0 640 205');
  expect(final.activeLines).toBe(3);
  expect(final.overflow).toBeLessThanOrEqual(1);
});

test('editor drafts, workbench entries and assessment answers survive viewport resizes', async ({
  page,
}) => {
  test.setTimeout(150_000);
  const sizes = [
    { width: 390, height: 844 },
    { width: 820, height: 1180 },
    { width: 1440, height: 900 },
  ] as const;

  await startAsEarlierLearner(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/en/chapter/M01');
  const editor = page.locator('.exercise-editor .cm-content');
  await expect(editor).toBeVisible();
  const longLine = `echo ${'x'.repeat(200)}`;
  const draft = `# keep across resize\nmkdir -p resized\n${longLine}`;
  await editor.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Backspace');
  await page.keyboard.insertText(draft);
  await expect(page.getByRole('status').filter({ hasText: /^Saved$/ })).toBeVisible();
  for (const size of sizes) {
    await page.setViewportSize(size);
    await expect(editor).toContainText('# keep across resize');
    await expect(editor).toContainText('mkdir -p resized');
    expect(await pageOverflow(page), `draft overflow at ${size.width}`).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(editor).toContainText('# keep across resize');
  const editorMetrics = await page.evaluate(() => {
    const scroller = document.querySelector('.exercise-editor .cm-scroller');
    const root = document.querySelector('.exercise-editor')?.getBoundingClientRect();
    return {
      scrollWidth: scroller?.scrollWidth ?? 0,
      clientWidth: scroller?.clientWidth ?? 0,
      editorWidth: root?.width ?? 0,
      lineCount: document.querySelectorAll('.exercise-editor .cm-line').length,
      firstLineHeight: document.querySelector('.exercise-editor .cm-line')?.getBoundingClientRect().height ?? 0,
      lastLineHeight: (() => {
        const lines = document.querySelectorAll('.exercise-editor .cm-line');
        const last = lines[lines.length - 1];
        return last === undefined ? 0 : last.getBoundingClientRect().height;
      })(),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  expect(editorMetrics.overflow, 'editor page overflow at 320 px').toBeLessThanOrEqual(1);
  expect(editorMetrics.editorWidth).toBeLessThanOrEqual(320.5);
  expect(editorMetrics.scrollWidth, 'wrapped editor content stays inside its box').toBeLessThanOrEqual(
    editorMetrics.clientWidth + 1,
  );
  expect(editorMetrics.lineCount).toBe(3);
  expect(
    editorMetrics.lastLineHeight,
    'the long editor line wraps onto several visual rows at 320 px',
  ).toBeGreaterThan(editorMetrics.firstLineHeight * 2);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/en/workbench');
  await expect(page.getByRole('heading', { level: 1, name: 'Requirements workbench' })).toBeVisible();
  await expect(page.locator('#main .loading')).toHaveCount(0);
  const title = page.getByLabel('Project title', { exact: true });
  const requirement = page.locator('label.form-field textarea[lang="en"]');
  await title.fill('Resize-safe workbench');
  await requirement.fill('Eligibility needs service months and a review.');
  await expect(
    page.getByRole('status').filter({ hasText: /^Saved in this browser\.$/ }),
  ).toBeVisible();
  for (const size of sizes) {
    await page.setViewportSize(size);
    await expect(title).toHaveValue('Resize-safe workbench');
    await expect(requirement).toHaveValue('Eligibility needs service months and a review.');
    expect(await pageOverflow(page), `workbench overflow at ${size.width}`).toBeLessThanOrEqual(1);
  }
  await page.reload();
  await expect(page.locator('#main .loading')).toHaveCount(0);
  await expect(page.getByLabel('Project title', { exact: true })).toHaveValue('Resize-safe workbench');
  await expect(page.locator('label.form-field textarea[lang="en"]')).toHaveValue(
    'Eligibility needs service months and a review.',
  );

  await page.goto('/en/assessment/M13');
  await expect(page.getByRole('button', { name: 'Check my answers' })).toBeVisible();
  const evidence = page.locator('.assessment-parts textarea').first();
  const fact = page.locator('.fact-check-input').first();
  await evidence.fill('Evidence kept across resize.');
  await fact.fill('4');
  for (const size of sizes) {
    await page.setViewportSize(size);
    await expect(evidence).toHaveValue('Evidence kept across resize.');
    await expect(fact).toHaveValue('4');
    expect(await pageOverflow(page), `assessment overflow at ${size.width}`).toBeLessThanOrEqual(1);
  }
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('reduced motion keeps key routes usable and turns off composition motion', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await startAsEarlierLearner(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(HARNESS);
    const lab = page.locator('.composition-lab');
    await expect(lab).toBeVisible();
    expect(
      await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches),
    ).toBe(true);
    await expect(lab).toContainText('Motion is off. Use Previous and Next to see each step.');
    await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeDisabled();
    const durations = await page.evaluate(() => {
      const circle = document.querySelector('.composition-box');
      const arrow = document.querySelector('.composition-arrow');
      return {
        circle: circle === null ? '0s' : getComputedStyle(circle).transitionDuration,
        arrow: arrow === null ? '0s' : getComputedStyle(arrow).transitionDuration,
      };
    });
    const seconds = (value: string): number =>
      Math.max(
        ...value.split(',').map((part) => {
          const trimmed = part.trim();
          const parsed = Number.parseFloat(trimmed);
          if (!Number.isFinite(parsed)) return 0;
          return trimmed.endsWith('ms') ? parsed / 1000 : parsed;
        }),
      );
    expect(seconds(durations.circle)).toBeLessThanOrEqual(0.01);
    expect(seconds(durations.arrow)).toBeLessThanOrEqual(0.01);

    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.locator('.composition-trace')).toHaveText('Step 2: f sends 100 to 1200.');
    // The moving dot is not shown, and the value is there immediately.
    await expect(page.locator('.traveller')).toBeHidden();
    await expect(page.locator('.composition-node-value').nth(1)).toHaveCSS('opacity', '1');
    await expect(page.locator('.composition-node-value').nth(1)).toHaveCSS('animation-name', 'none');
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.composition-trace')).toHaveText('Step 2: f sends 100 to 1200.');
    await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeDisabled();
    await expect(lab).toContainText('Motion is off');

    const routes = [
      '/en/dashboard',
      '/en/curriculum',
      '/en/chapter/M01',
      '/en/chapter/M13',
      '/en/assessment/M13',
      '/en/assessment/M14',
      '/en/capstone/C01',
      '/en/capstone/D06',
      '/en/preview/M08.L1',
      '/en/preview/M09.L2',
      '/en/preview/M13.L2',
      '/en/excel',
      '/en/excel/XL04',
      '/en/workbench',
      '/en/glossary',
      '/en/sources',
      '/en/settings',
    ] as const;
    for (const route of routes) {
      await page.goto(route);
      await settle(page);
      expect(await pageOverflow(page), `${route} overflow under reduced motion`).toBeLessThanOrEqual(1);
      const maxDuration = await page.evaluate(() => {
        let max = 0;
        for (const element of document.querySelectorAll('#main *, .topbar *')) {
          const style = getComputedStyle(element);
          for (const raw of [...style.transitionDuration.split(','), ...style.animationDuration.split(',')]) {
            const trimmed = raw.trim();
            const parsed = Number.parseFloat(trimmed);
            if (!Number.isFinite(parsed)) continue;
            const value = trimmed.endsWith('ms') ? parsed / 1000 : parsed;
            if (value > max) max = value;
          }
        }
        return max;
      });
      expect(maxDuration, `${route} motion duration under reduced motion`).toBeLessThanOrEqual(0.01);
    }

    await page.goto('/en/dashboard');
    await settle(page);
    await page.locator('.menu-button').click();
    await expect(page.locator('#sidebar')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#sidebar')).toHaveCount(0);
  });
});
