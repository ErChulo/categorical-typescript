import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * RL15: compare the hosted static build (apps/web/dist served by `vite preview`) with the
 * single-file offline build (apps/web/dist-offline/index.html opened from `file:`).
 *
 * The comparison checks the same routes, viewports, languages and themes in both builds: no
 * page overflow, the same heading text and content, and the same landmark geometry within a
 * 2 px rounding tolerance. A second test checks that the offline file keeps navigation, theme
 * and editor draft persistence.
 */

const OFFLINE_URL = pathToFileURL(resolve('apps/web/dist-offline/index.html')).href;

const ROUTES = [
  '/dashboard',
  '/curriculum',
  '/chapter/M01',
  '/chapter/M13',
  '/assessment/M13',
  '/capstone/C01',
  '/preview/M08.L1',
  '/preview/M13.L2',
  '/excel',
  '/excel/XL04',
  '/workbench',
  '/glossary',
  '/sources',
  '/settings',
] as const;

type Theme = 'light' | 'dark';
type Build = 'hosted' | 'offline';

interface LayoutBlock {
  readonly tag: string;
  readonly cls: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

interface Layout {
  readonly lang: string;
  readonly theme: string;
  readonly overflow: number;
  readonly header: { x: number; y: number; w: number; h: number } | null;
  readonly main: { x: number; y: number; w: number; h: number } | null;
  readonly h1: string;
  readonly text: string;
  readonly blocks: readonly LayoutBlock[];
}

function buildUrl(build: Build, lang: 'en' | 'es', route: string): string {
  if (build === 'hosted') return `/${lang}${route}`;
  return `${OFFLINE_URL}#/${lang}${route}`;
}

async function settle(page: Page): Promise<void> {
  await expect(page.locator('#main')).toBeVisible();
  await expect(page.locator('#main .loading')).toHaveCount(0);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
  await page.evaluate(() => window.scrollTo(0, 0));
}

async function setTheme(page: Page, lang: 'en' | 'es', theme: Theme): Promise<void> {
  if (theme === 'light') return;
  await page.getByRole('button', { name: lang === 'en' ? 'Dark' : 'Oscuro', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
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
    .toBe('dark');
}

async function readLayout(page: Page): Promise<Layout> {
  return page.evaluate(() => {
    const rect = (element: Element | null): { x: number; y: number; w: number; h: number } | null => {
      if (element === null) return null;
      const r = element.getBoundingClientRect();
      return {
        x: Math.round(r.x),
        y: Math.round(r.top + window.scrollY),
        w: Math.round(r.width),
        h: Math.round(r.height),
      };
    };
    const main = document.querySelector('#main');
    const blocks: LayoutBlock[] = [];
    if (main !== null) {
      for (const element of main.querySelectorAll(
        'h1,h2,h3,section,article,form,table,.banner,.module-head,.lesson-body',
      )) {
        const r = element.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) continue;
        if (blocks.length >= 60) break;
        const box = rect(element);
        if (box === null) continue;
        blocks.push({
          tag: element.tagName,
          cls: typeof element.className === 'string' ? element.className.slice(0, 48) : '',
          ...box,
        });
      }
    }
    return {
      lang: document.documentElement.lang,
      theme: document.documentElement.dataset.theme ?? '',
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      header: rect(document.querySelector('.topbar')),
      main: rect(main),
      h1: main?.querySelector('h1')?.textContent?.trim() ?? '',
      // These values depend on the origin and on when each record was first written:
      // - the run seed picks a different six-item assignment in each browser origin (all ids
      //   have the same width);
      // - the hosted build reports "Up to date" and the offline file reports its last verified
      //   version, by design;
      // - fresh records carry their own save and run start timestamps.
      text: (main?.textContent ?? '')
        .replace(/B-MA02-\d{4}/g, 'B-MA02-XXXX')
        .replace('Offline — last verified version', 'VERSION_STATUS')
        .replace('Sin conexión — última versión verificada', 'VERSION_STATUS')
        .replace('Up to date', 'VERSION_STATUS')
        .replace('Actualizado', 'VERSION_STATUS')
        .replace(/\d{4}-\d{2}-\d{2} \d{2}:\d{2} [A-Za-z0-9:+\-]+/g, 'TIMESTAMP')
        .replace(/\s+/g, ' ')
        .trim(),
      blocks,
    };
  });
}

function expectClose(actual: number, expected: number, label: string): void {
  expect(Math.abs(actual - expected), label).toBeLessThanOrEqual(2);
}

function compareLayouts(hosted: Layout, offline: Layout, label: string): void {
  expect(offline.overflow, `${label}: offline overflow`).toBeLessThanOrEqual(1);
  expect(hosted.overflow, `${label}: hosted overflow`).toBeLessThanOrEqual(1);
  expect(offline.lang, `${label}: language`).toBe(hosted.lang);
  expect(offline.theme, `${label}: theme`).toBe(hosted.theme);
  expect(offline.h1, `${label}: heading`).toBe(hosted.h1);
  expect(offline.text, `${label}: main text`).toBe(hosted.text);
  if (hosted.header === null || offline.header === null) {
    expect(offline.header, `${label}: header`).toEqual(hosted.header);
  } else {
    expectClose(offline.header.w, hosted.header.w, `${label}: header width`);
    expectClose(offline.header.h, hosted.header.h, `${label}: header height`);
  }
  if (hosted.main === null || offline.main === null) {
    expect(offline.main, `${label}: main`).toEqual(hosted.main);
  } else {
    expectClose(offline.main.x, hosted.main.x, `${label}: main x`);
    expectClose(offline.main.w, hosted.main.w, `${label}: main width`);
    expectClose(offline.main.h, hosted.main.h, `${label}: main height`);
  }
  expect(offline.blocks.length, `${label}: block count`).toBe(hosted.blocks.length);
  for (let index = 0; index < hosted.blocks.length; index += 1) {
    const left = hosted.blocks[index];
    const right = offline.blocks[index];
    if (left === undefined || right === undefined) throw new Error(`${label}: missing block ${index}`);
    expect(right.tag, `${label}: block ${index} tag`).toBe(left.tag);
    expect(right.cls, `${label}: block ${index} class`).toBe(left.cls);
    expectClose(right.x, left.x, `${label}: block ${index} x`);
    expectClose(right.y, left.y, `${label}: block ${index} y`);
    expectClose(right.w, left.w, `${label}: block ${index} width`);
    expectClose(right.h, left.h, `${label}: block ${index} height`);
  }
}

test('the offline single file matches the hosted build layout across routes, sizes, languages and themes', async ({
  page,
}) => {
  test.setTimeout(360_000);
  const cases: readonly { width: number; height: number; lang: 'en' | 'es'; theme: Theme }[] = [
    { width: 1920, height: 1080, lang: 'en', theme: 'light' },
    { width: 1024, height: 768, lang: 'en', theme: 'light' },
    { width: 390, height: 844, lang: 'en', theme: 'light' },
    { width: 320, height: 568, lang: 'en', theme: 'light' },
    { width: 1920, height: 1080, lang: 'es', theme: 'dark' },
    { width: 390, height: 844, lang: 'es', theme: 'dark' },
  ];

  for (const testCase of cases) {
    const { width, height, lang, theme } = testCase;
    await page.setViewportSize({ width, height });
    const layouts: Record<Build, Map<string, Layout>> = {
      hosted: new Map(),
      offline: new Map(),
    };
    for (const build of ['hosted', 'offline'] as const) {
      await page.goto(buildUrl(build, lang, '/dashboard'));
      await settle(page);
      await setTheme(page, lang, theme);
      for (const route of ROUTES) {
        await page.goto(buildUrl(build, lang, route));
        await settle(page);
        if (route === '/workbench') {
          // The page saves a short time after it opens. Read it when the status is final.
          await expect(page.getByText(/^(Saved in this browser\.|Guardado en este navegador\.)$/)).toBeVisible();
          // Only the hosted build has the compiler (ADR 0030). This is the one permitted difference, so
          // the test checks the panel of each build and compares the rest of the page.
          const panel = page.locator('.workbench-run');
          await expect(panel.getByRole('button')).toHaveCount(build === 'hosted' ? 1 : 0);
          await expect(panel).toContainText(build === 'hosted' ? '14 MB' : 'tsc');
          await panel.evaluate((element) => element.replaceChildren('COMPILER_PANEL'));
        }
        await expect(page.locator('html'), `${build} ${route} theme`).toHaveAttribute(
          'data-theme',
          theme,
        );
        await expect(page.locator('html'), `${build} ${route} lang`).toHaveAttribute('lang', lang);
        layouts[build].set(route, await readLayout(page));
      }
    }
    for (const route of ROUTES) {
      const hosted = layouts.hosted.get(route);
      const offline = layouts.offline.get(route);
      if (hosted === undefined || offline === undefined) {
        throw new Error(`missing layout for ${route}`);
      }
      compareLayouts(hosted, offline, `${lang} ${theme} ${width}x${height} ${route}`);
    }
  }
});

test('the offline single file keeps navigation, theme and editor draft persistence', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(buildUrl('offline', 'en', '/dashboard'));
  await settle(page);

  const menu = page.locator('.menu-button');
  await menu.click();
  await expect(page.locator('#sidebar')).toBeVisible();
  await page.locator('#sidebar').getByRole('link', { name: 'Curriculum' }).click();
  await expect(page).toHaveURL(/#\/en\/curriculum$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Curriculum' })).toBeVisible();

  await page.getByRole('button', { name: 'Dark', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await settle(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.goto(buildUrl('offline', 'en', '/chapter/M01'));
  await settle(page);
  const editor = page.locator('.exercise-editor .cm-content');
  await expect(editor).toBeVisible();
  await editor.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Backspace');
  await page.keyboard.insertText('# offline draft\nmkdir -p offline-check');
  await expect(page.getByRole('status').filter({ hasText: /^Saved$/ })).toBeVisible();
  await page.reload();
  await settle(page);
  await expect(page.locator('.exercise-editor .cm-content')).toContainText('# offline draft');
  await expect(page.locator('.exercise-editor .cm-content')).toContainText('mkdir -p offline-check');
});
