import { expect, test, type Page } from '@playwright/test';
import { gradeAttempt, type Attempt } from '@ct/course-core';
import { PREVIEW_NOW, PROGRESS_KEY } from './preview.ts';
import {
  CONTRAST_AUDIT_TIMEOUT_MS,
  DOM_AND_OFFLINE_TIMEOUT_MS,
  PAGE_READY_TIMEOUT_MS,
  RENDER_SETTLE_WAIT_MS,
  THEME_SETTLE_WAIT_MS,
} from './timeouts.ts';

/**
 * Automated accessibility audit (OI-010, G18, RL13).
 *
 * This checks measured contrast and DOM accessibility in Chromium across both themes and both
 * languages on representative routes. It does not replace a screen-reader pass with NVDA,
 * VoiceOver or TalkBack; `docs/A11Y-AUDIT.md` records that limit.
 */

const ROUTES = [
  '/dashboard',
  '/curriculum',
  '/chapter/M01',
  '/preview/M14.L2',
  '/workbench',
  '/settings',
  '/assessment/M13',
  '/capstone/C01',
  '/glossary',
  '/sources',
] as const;

type Theme = 'light' | 'dark';
type Lang = 'en' | 'es';

interface ContrastFinding {
  readonly selector: string;
  readonly text: string;
  readonly foreground: string;
  readonly background: string;
  readonly ratio: number;
  readonly threshold: number;
  readonly fontSize: string;
  readonly fontWeight: string;
}

interface ContrastReport {
  readonly findings: readonly ContrastFinding[];
  readonly checkedTextNodes: number;
}

interface DomFinding {
  readonly check: string;
  readonly detail: string;
}

interface TargetFinding {
  readonly selector: string;
  readonly text: string;
  readonly width: number;
  readonly height: number;
}

function previewAttempt(): Attempt {
  const graded = gradeAttempt({
    assessmentId: 'M13',
    at: PREVIEW_NOW,
    variant: 1,
    hintsUsed: 0,
    scores: ['exp-counts', 'payment-rule-types', 'curry-counts', 'curried-payment-rule', 'curry-uncurry'].map(
      (part) => ({ part, points: 20, evidence: 'Reviewed assessment evidence.' }),
    ),
    criticalErrors: [],
  });
  if (!graded.ok) throw new Error(graded.error);
  return graded.attempt;
}

/** Seed only the synchronous preview mirror so M14.L2 is unlocked for the preview route. */
async function withPreviewMirror<T>(page: Page, run: () => Promise<T>): Promise<T> {
  const previous = await page.evaluate((key) => localStorage.getItem(key), PROGRESS_KEY);
  const attempt = previewAttempt();
  await page.evaluate(
    ({ at, key, pilotAttempt }) => {
      localStorage.setItem(
        key,
        JSON.stringify({
          schemaVersion: 3,
          courseRevision: '2026.1',
          language: 'en',
          theme: 'light',
          modules: {
            M13: {
              lessonsCompleted: ['M13.L1', 'M13.L2'],
              passedAt: at,
              attempts: [pilotAttempt],
            },
          },
          activeRunId: null,
          runs: [],
          chapterCycles: [],
          runAttempts: [],
          capstones: {},
          createdAt: at,
          updatedAt: at,
        }),
      );
    },
    { at: PREVIEW_NOW, key: PROGRESS_KEY, pilotAttempt: attempt },
  );
  try {
    return await run();
  } finally {
    await page.evaluate(
      ({ key, value }) => {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      },
      { key: PROGRESS_KEY, value: previous },
    );
  }
}

async function openRoute(page: Page, lang: Lang, route: string, theme: Theme): Promise<void> {
  const open = async (): Promise<void> => {
    await page.goto(`/${lang}${route}`, { waitUntil: 'domcontentloaded' });
    await page.locator('#main').waitFor({ state: 'visible', timeout: PAGE_READY_TIMEOUT_MS });
    await page.waitForFunction(() => document.fonts.status === 'loaded').catch(() => undefined);
    await page.waitForTimeout(RENDER_SETTLE_WAIT_MS);
    if (route !== '/preview/M14.L2') {
      const current = await page.locator('html').getAttribute('data-theme');
      if (current !== theme) {
        const name: Record<Lang, Record<Theme, string>> = {
          en: { light: 'Light', dark: 'Dark' },
          es: { light: 'Claro', dark: 'Oscuro' },
        };
        await page.getByRole('button', { name: name[lang][theme], exact: true }).first().click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await page.waitForTimeout(THEME_SETTLE_WAIT_MS);
      }
    }
  };
  if (route === '/preview/M14.L2') {
    await withPreviewMirror(page, open);
  } else {
    await open();
  }
}

async function contrastReport(page: Page): Promise<ContrastReport> {
  return page.evaluate(() => {
    type RGBA = readonly [number, number, number, number];
    const canvas: RGBA = [255, 255, 255, 1];
    const parse = (raw: string): RGBA | null => {
      const value = raw.trim().toLowerCase();
      if (value === 'transparent' || value === 'rgba(0, 0, 0, 0)') return [0, 0, 0, 0];
      const match = /^rgba?\(([^)]+)\)$/.exec(value);
      if (match === null) return null;
      const parts = match[1]!.split(/[\s,/]+/).filter((part) => part !== '').map(Number);
      if (parts.length < 3 || parts.slice(0, 3).some((part) => Number.isNaN(part))) return null;
      return [parts[0]!, parts[1]!, parts[2]!, parts.length >= 4 ? parts[3]! : 1];
    };
    const over = (top: RGBA, bottom: RGBA): RGBA => {
      const alpha = top[3];
      return [
        top[0] * alpha + bottom[0] * (1 - alpha),
        top[1] * alpha + bottom[1] * (1 - alpha),
        top[2] * alpha + bottom[2] * (1 - alpha),
        1,
      ];
    };
    const luminance = (color: RGBA): number => {
      const channel = (value: number): number => {
        const scaled = value / 255;
        return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(color[0]) + 0.7152 * channel(color[1]) + 0.0722 * channel(color[2]);
    };
    const contrast = (foreground: RGBA, background: RGBA): number => {
      const a = luminance(foreground);
      const b = luminance(background);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    };
    const asCss = (color: RGBA): string =>
      `rgb(${Math.round(color[0])}, ${Math.round(color[1])}, ${Math.round(color[2])})`;
    const selectorOf = (element: Element): string => {
      const tag = element.tagName.toLowerCase();
      const id = element.id === '' ? '' : `#${element.id}`;
      const classes = Array.from(element.classList)
        .filter((name) => !name.startsWith('cm-'))
        .slice(0, 3)
        .map((name) => `.${name}`)
        .join('');
      return `${tag}${id}${classes}`;
    };
    const backgroundColor = (element: Element): RGBA => {
      const chain: Element[] = [];
      for (let node: Element | null = element; node !== null; node = node.parentElement) {
        chain.push(node);
      }
      chain.reverse();
      let result: RGBA = canvas;
      for (const node of chain) {
        const style = getComputedStyle(node);
        if (style.backgroundImage !== 'none') continue;
        const color = parse(style.backgroundColor);
        if (color !== null && color[3] > 0) result = over(color, result);
      }
      return result;
    };
    const isExcluded = (element: Element): boolean => {
      if (element.closest('.sr-only') !== null) return true;
      const skip = element.closest('.skip-link');
      if (skip !== null && document.activeElement !== skip) return true;
      if (element.closest('script, style, noscript, option, optgroup, title, desc, select, textarea') !== null) {
        return true;
      }
      if (element.closest('button:disabled, input:disabled, select:disabled, textarea:disabled, [aria-disabled="true"]') !== null) {
        return true;
      }
      if (element.closest('[hidden]') !== null) return true;
      if (element instanceof SVGElement) return true;
      const check = (
        element as Element & {
          checkVisibility?: (options?: Record<string, boolean>) => boolean;
        }
      ).checkVisibility;
      if (typeof check === 'function') {
        return !check.call(element, {
          checkOpacity: true,
          checkVisibilityCSS: true,
          contentVisibilityAuto: true,
        });
      }
      return false;
    };

    const findings: ContrastFinding[] = [];
    const seen = new Set<string>();
    let checkedTextNodes = 0;

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      const text = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (text === '') continue;
      const parent = node.parentElement;
      if (parent === null || isExcluded(parent)) continue;

      const range = document.createRange();
      range.selectNodeContents(node);
      const hasBox = Array.from(range.getClientRects()).some(
        (rect) => rect.width > 0.1 && rect.height > 0.1,
      );
      if (!hasBox) continue;

      const style = getComputedStyle(parent);
      if (style.visibility === 'hidden' || style.display === 'none') continue;
      const fontSize = parseFloat(style.fontSize);
      if (!Number.isFinite(fontSize) || fontSize <= 0) continue;

      const foregroundRaw = style.webkitTextFillColor || style.color;
      const foreground = parse(foregroundRaw);
      if (foreground === null) continue;
      const background = backgroundColor(parent);
      const effectiveForeground = over(foreground, background);
      const ratio = contrast(effectiveForeground, background);
      const weight = Number.parseInt(style.fontWeight, 10);
      const bold = Number.isFinite(weight) ? weight >= 700 : false;
      const large = fontSize >= 24 || (fontSize >= 18.66 && bold);
      const threshold = large ? 3 : 4.5;
      checkedTextNodes += 1;
      if (ratio + 1e-9 >= threshold) continue;

      const selector = selectorOf(parent);
      const key = `${selector}|${asCss(effectiveForeground)}|${asCss(background)}|${ratio.toFixed(2)}|${threshold}`;
      if (seen.has(key)) continue;
      seen.add(key);
      findings.push({
        selector,
        text: text.slice(0, 48),
        foreground: asCss(effectiveForeground),
        background: asCss(background),
        ratio: Math.round(ratio * 100) / 100,
        threshold,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
      });
    }

    return { findings, checkedTextNodes };
  });
}

async function domFindings(page: Page, lang: Lang, requireSkipLink: boolean): Promise<DomFinding[]> {
  return page.evaluate(
    ({ expectedLang, needSkipLink }) => {
      const findings: DomFinding[] = [];
      const isVisible = (element: Element): boolean => {
        if (element.closest('.sr-only') !== null) return false;
        const check = (
          element as Element & {
            checkVisibility?: (options?: Record<string, boolean>) => boolean;
          }
        ).checkVisibility;
        if (typeof check === 'function') {
          return check.call(element, { checkVisibilityCSS: true, contentVisibilityAuto: true });
        }
        return true;
      };
      const rectVisible = (element: Element): boolean => {
        const rect = element.getBoundingClientRect();
        return rect.width > 0.1 && rect.height > 0.1;
      };
      const describe = (element: Element): string => {
        const tag = element.tagName.toLowerCase();
        const id = element.id === '' ? '' : `#${element.id}`;
        const classes = Array.from(element.classList)
          .slice(0, 3)
          .map((name) => `.${name}`)
          .join('');
        return `${tag}${id}${classes}`;
      };

      if (document.documentElement.lang !== expectedLang) {
        findings.push({
          check: 'html-lang',
          detail: `html lang is "${document.documentElement.lang}", expected "${expectedLang}"`,
        });
      }
      const mains = Array.from(document.querySelectorAll('main'));
      if (mains.length !== 1 || document.querySelector('main#main') === null) {
        findings.push({ check: 'main-landmark', detail: `found ${mains.length} main elements; need one main#main` });
      }

      const visibleH1 = Array.from(document.querySelectorAll('h1')).filter(
        (element) => isVisible(element) && rectVisible(element),
      );
      if (visibleH1.length !== 1) {
        findings.push({
          check: 'single-h1',
          detail: `found ${visibleH1.length} visible h1 elements: ${visibleH1.map(describe).join(', ')}`,
        });
      }

      let previous = 0;
      for (const heading of Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))) {
        if (!isVisible(heading) || !rectVisible(heading)) continue;
        if (heading.closest('#main') === null) continue;
        const level = Number(heading.tagName.slice(1));
        if (previous !== 0 && level > previous + 1) {
          findings.push({
            check: 'heading-order',
            detail: `${describe(heading)} jumps from h${previous} to h${level}: ${(heading.textContent ?? '').trim().slice(0, 40)}`,
          });
        }
        previous = level;
      }

      const ids = new Map<string, number>();
      for (const element of Array.from(document.querySelectorAll('[id]'))) {
        const id = element.id;
        if (id === '') continue;
        ids.set(id, (ids.get(id) ?? 0) + 1);
      }
      for (const [id, count] of ids) {
        if (count > 1) {
          findings.push({ check: 'duplicate-id', detail: `id "${id}" occurs ${count} times` });
        }
      }

      const accessibleName = (element: Element): string => {
        const labelledBy = element.getAttribute('aria-labelledby');
        if (labelledBy !== null && labelledBy.trim() !== '') {
          const text = labelledBy
            .split(/\s+/)
            .map((id) => document.getElementById(id)?.textContent ?? '')
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
          if (text !== '') return text;
        }
        const ariaLabel = element.getAttribute('aria-label');
        if (ariaLabel !== null && ariaLabel.trim() !== '') return ariaLabel.trim();
        if (
          element instanceof HTMLInputElement ||
          element instanceof HTMLSelectElement ||
          element instanceof HTMLTextAreaElement
        ) {
          const labels = Array.from(element.labels ?? [])
            .map((label) => (label.textContent ?? '').trim())
            .join(' ')
            .trim();
          if (labels !== '') return labels;
          if (element instanceof HTMLInputElement && ['button', 'submit', 'reset'].includes(element.type)) {
            if (element.value.trim() !== '') return element.value.trim();
          }
        }
        const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
        if (text !== '') return text;
        const title = element.getAttribute('title');
        if (title !== null && title.trim() !== '') return title.trim();
        return '';
      };

      for (const control of Array.from(
        document.querySelectorAll(
          'button, a[href], input:not([type="hidden"]), select, textarea, [contenteditable="true"]',
        ),
      )) {
        const check = (
          control as Element & {
            checkVisibility?: (options?: Record<string, boolean>) => boolean;
          }
        ).checkVisibility;
        if (typeof check === 'function' && !check.call(control, { checkVisibilityCSS: true, contentVisibilityAuto: true })) {
          continue;
        }
        if (control.closest('[hidden], [inert]') !== null) continue;
        if (accessibleName(control) === '') {
          findings.push({
            check: 'accessible-name',
            detail: `${describe(control)}${control instanceof HTMLInputElement ? `[type=${control.type}]` : ''} has no accessible name`,
          });
        }
      }

      for (const image of Array.from(document.querySelectorAll('img'))) {
        if (!image.hasAttribute('alt')) {
          findings.push({ check: 'image-alt', detail: `${describe(image)} has no alt attribute` });
        }
      }

      if (needSkipLink) {
        const skip = document.querySelector<HTMLAnchorElement>('a.skip-link');
        if (skip === null) {
          findings.push({ check: 'skip-link', detail: 'no a.skip-link element' });
        } else {
          const href = skip.getAttribute('href') ?? '';
          if (href !== '#main' || document.getElementById('main') === null) {
            findings.push({ check: 'skip-link-target', detail: `skip link href "${href}" does not target #main` });
          }
        }
      }

      return findings;
    },
    { expectedLang: lang, needSkipLink: requireSkipLink },
  );
}

async function mobileTargetFindings(page: Page): Promise<TargetFinding[]> {
  return page.evaluate(() => {
    const findings: TargetFinding[] = [];
    const selector =
      'button, input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), select, textarea, a.button, a.topbar-link, a.rail-link';
    const seen = new Set<string>();
    for (const element of Array.from(document.querySelectorAll(selector))) {
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      if (element.closest('.sr-only, [hidden], [inert]') !== null) continue;
      const check = (
        element as Element & {
          checkVisibility?: (options?: Record<string, boolean>) => boolean;
        }
      ).checkVisibility;
      if (typeof check === 'function' && !check.call(element, { checkVisibilityCSS: true, contentVisibilityAuto: true })) {
        continue;
      }
      const rect = element.getBoundingClientRect();
      if (rect.width < 0.1 || rect.height < 0.1) continue;
      if (rect.width >= 24 && rect.height >= 24) continue;
      const tag = element.tagName.toLowerCase();
      const id = element.id === '' ? '' : `#${element.id}`;
      const classes = Array.from(element.classList)
        .slice(0, 3)
        .map((name) => `.${name}`)
        .join('');
      const label = `${tag}${id}${classes}`;
      if (seen.has(label)) continue;
      seen.add(label);
      findings.push({
        selector: label,
        text: (element.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40),
        width: Math.round(rect.width * 10) / 10,
        height: Math.round(rect.height * 10) / 10,
      });
    }
    return findings;
  });
}

test('text contrast meets WCAG AA in both themes and languages', async ({ page }) => {
  test.setTimeout(CONTRAST_AUDIT_TIMEOUT_MS);
  await page.setViewportSize({ width: 1280, height: 900 });
  const failures: string[] = [];
  const aggregate = new Map<string, { finding: ContrastFinding; route: string; theme: Theme; lang: Lang }>();
  let checked = 0;

  const collect = async (lang: Lang, route: string, theme: Theme, label: string): Promise<void> => {
    // Open every disclosure so practice answers and code blocks inside them are audited too.
    await page.evaluate(() => {
      for (const details of Array.from(document.querySelectorAll('details'))) details.open = true;
    });
    await page.waitForTimeout(RENDER_SETTLE_WAIT_MS);
    const report = await contrastReport(page);
    checked += report.checkedTextNodes;
    for (const finding of report.findings) {
      const key = `${finding.selector}|${finding.foreground}|${finding.background}|${finding.ratio}|${finding.threshold}`;
      if (!aggregate.has(key)) {
        aggregate.set(key, { finding, route: label, theme, lang });
      }
    }
  };

  for (const theme of ['light', 'dark'] as const) {
    for (const lang of ['en', 'es'] as const) {
      for (const route of ROUTES) {
        if (theme === 'dark' && route === '/preview/M14.L2') continue;
        await openRoute(page, lang, route, theme);
        await collect(lang, route, route === '/preview/M14.L2' ? 'light' : theme, `/${lang}${route}`);

        if (route === '/settings') {
          const restart = lang === 'es' ? 'Reiniciar el curso' : 'Restart course';
          await page.getByRole('button', { name: restart, exact: true }).click();
          await page.locator('.button-danger').waitFor({ state: 'visible' });
          await collect(lang, route, theme, `/${lang}${route} (restart confirmation)`);
          await page.keyboard.press('Escape');
          await expect(page.locator('.button-danger')).toHaveCount(0);
        }
      }
    }
  }

  for (const { finding, route, theme, lang } of aggregate.values()) {
    failures.push(
      `${lang} ${theme} ${route}: ${finding.selector} "${finding.text}" ${finding.foreground} on ${finding.background} = ${finding.ratio.toFixed(2)}:1 (needs ${finding.threshold}:1; ${finding.fontSize}, weight ${finding.fontWeight})`,
    );
  }

  expect(checked, 'no text nodes were audited').toBeGreaterThan(0);
  expect(
    failures,
    `WCAG AA text contrast failures (${failures.length} unique):\n${failures.join('\n')}`,
  ).toEqual([]);
});

test('pages have valid landmarks, names, headings, ids and skip links; mobile controls are 24 px', async ({
  page,
}) => {
  test.setTimeout(DOM_AND_OFFLINE_TIMEOUT_MS);
  await page.setViewportSize({ width: 1280, height: 900 });
  const findings: string[] = [];
  const aggregate = new Set<string>();

  for (const lang of ['en', 'es'] as const) {
    for (const route of ROUTES) {
      await openRoute(page, lang, route, 'light');
      for (const finding of await domFindings(page, lang, route !== '/preview/M14.L2')) {
        aggregate.add(`${lang} ${route}: ${finding.check}: ${finding.detail}`);
      }
    }
  }

  // Keyboard skip link: the first Tab stop must show the skip link inside the viewport.
  await page.goto('/en/dashboard', { waitUntil: 'domcontentloaded' });
  await page.locator('#main').waitFor({ state: 'visible' });
  await page.keyboard.press('Tab');
  const skip = await page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    const rect = active?.getBoundingClientRect();
    return {
      tag: active?.tagName ?? '',
      className: active?.className ?? '',
      text: (active?.textContent ?? '').trim(),
      left: rect?.left ?? -1,
      top: rect?.top ?? -1,
      width: rect?.width ?? 0,
      height: rect?.height ?? 0,
      viewport: window.innerWidth,
    };
  });
  if (
    skip.tag !== 'A' ||
    !skip.className.includes('skip-link') ||
    skip.width < 1 ||
    skip.height < 1 ||
    skip.left < 0 ||
    skip.top < 0 ||
    skip.left >= skip.viewport
  ) {
    findings.push(`keyboard: first Tab focus is not a visible skip link: ${JSON.stringify(skip)}`);
  }
  await page.keyboard.press('Enter');
  if (!page.url().includes('#main')) {
    findings.push(`keyboard: activating the skip link did not move to #main (${page.url()})`);
  }

  // WCAG 2.2 AA target size (minimum): controls at 390 px are at least 24 x 24 CSS px.
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/dashboard', '/settings', '/assessment/M13', '/workbench', '/chapter/M01'] as const) {
    await page.goto(`/en${route}`, { waitUntil: 'domcontentloaded' });
    await page.locator('#main').waitFor({ state: 'visible' });
    await page.waitForTimeout(RENDER_SETTLE_WAIT_MS);
    for (const finding of await mobileTargetFindings(page)) {
      aggregate.add(
        `mobile ${route}: small target ${finding.selector} (${finding.width}x${finding.height}) "${finding.text}"`,
      );
    }
  }

  for (const item of aggregate) findings.push(item);
  expect(
    findings,
    `Accessibility findings (${findings.length}):\n${findings.join('\n')}`,
  ).toEqual([]);
});
