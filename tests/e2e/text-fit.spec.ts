import { expect, test, type Page } from '@playwright/test';
import { startAsEarlierLearner } from './preview.ts';

/**
 * Automatic mobile text-fit checks (OI-038, RL12). The viewport-overflow matrix in
 * `responsive.spec.ts` catches page-level scrolling; this spec checks that visible text stays
 * inside the viewport, is not clipped by an ancestor with hidden overflow, and that compact
 * controls and dates keep their text inside their own boxes at 320 px and 390 px in both
 * languages. Intentionally scrollable code and table regions are skipped because they own
 * their local horizontal scroll.
 */

const ROUTES = [
  '/dashboard',
  '/curriculum',
  '/chapter/M01',
  '/chapter/M13',
  '/assessment/M13',
  '/capstone/C01',
  '/excel',
  '/excel/XL04',
  '/workbench',
  '/glossary',
  '/sources',
  '/settings',
] as const;

async function textFitIssues(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const root = document.querySelector('#main');
    if (root === null) return ['#main is missing'];
    const issues: string[] = [];
    const viewport = window.innerWidth;

    function isHidden(element: Element): boolean {
      const style = getComputedStyle(element);
      return style.display === 'none' || style.visibility === 'hidden';
    }

    function insideScrollRegion(element: Element): boolean {
      for (
        let parent = element.parentElement;
        parent !== null && parent !== document.body && parent !== root;
        parent = parent.parentElement
      ) {
        const style = getComputedStyle(parent);
        if (
          style.overflowX === 'auto' ||
          style.overflowX === 'scroll' ||
          parent.classList.contains('cm-scroller') ||
          parent.classList.contains('cm-editor')
        ) {
          return true;
        }
      }
      return false;
    }

    const blocks = root.querySelectorAll(
      'h1,h2,h3,h4,p,li,dt,dd,button,a,summary,label,figcaption,.tag,small,strong,blockquote,caption,th,td',
    );
    for (const element of blocks) {
      if (element.closest('.sr-only,[hidden],svg,[aria-hidden="true"]')) continue;
      if (isHidden(element)) continue;
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      if (insideScrollRegion(element)) continue;
      const style = getComputedStyle(element);
      const label = `${element.tagName.toLowerCase()}.${String(element.className || '').replace(/\s+/g, '.')}`;
      if (
        element.matches('button, a.button, summary, label, .tag, .run-date') &&
        element.scrollWidth > element.clientWidth + 1
      ) {
        issues.push(`control text overflows its box: ${label} "${(element.textContent ?? '').trim().slice(0, 40)}"`);
      }
      if (
        (style.overflowX === 'hidden' || style.overflowX === 'clip') &&
        element.scrollWidth > element.clientWidth + 1
      ) {
        issues.push(`block clips its content: ${label}`);
      }
    }

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node !== null) {
      const text = (node.textContent ?? '').trim();
      const parent = node.parentElement;
      if (
        text !== '' &&
        parent !== null &&
        !parent.closest('pre,.cm-editor,.sr-only,[hidden],svg,[aria-hidden="true"]') &&
        !isHidden(parent) &&
        !insideScrollRegion(parent)
      ) {
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          if (rect.width <= 0 || rect.height <= 0) continue;
          if (rect.left < -1 || rect.right > viewport + 1) {
            issues.push(`text outside the viewport: "${text.slice(0, 40)}"`);
            break;
          }
          let clipped = false;
          for (
            let ancestor = parent;
            ancestor !== null && ancestor !== root;
            ancestor = ancestor.parentElement
          ) {
            const style = getComputedStyle(ancestor);
            if (style.overflowX === 'hidden' || style.overflowX === 'clip') {
              const box = ancestor.getBoundingClientRect();
              if (rect.left < box.left - 1 || rect.right > box.right + 1) {
                issues.push(
                  `text clipped by ${ancestor.tagName.toLowerCase()}.${String(ancestor.className || '').replace(/\s+/g, '.')}: "${text.slice(0, 40)}"`,
                );
                clipped = true;
                break;
              }
            }
          }
          if (clipped) break;
        }
      }
      node = walker.nextNode();
    }

    return [...new Set(issues)].slice(0, 12);
  });
}

async function expectTextFits(page: Page, label: string): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow, `${label}: page-level horizontal overflow`).toBeLessThanOrEqual(1);
  expect(await textFitIssues(page), `${label}: text-fit issues`).toEqual([]);
}

for (const lang of ['en', 'es'] as const) {
  test(`mobile text fits at 320 px and 390 px in ${lang === 'en' ? 'English' : 'Spanish'}`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    for (const width of [320, 390] as const) {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
      for (const route of ROUTES) {
        const url = `/${lang}${route}`;
        await page.goto(url);
        await expect(page.locator('#main h1').first(), `${url} at ${width} px`).toBeVisible();
        // The records of a closed source group must fit too.
        await page.evaluate(() => {
          for (const group of document.querySelectorAll<HTMLDetailsElement>('details.source-document')) {
            group.open = true;
          }
        });
        await expectTextFits(page, `${url} at ${width} px`);
      }
    }
  });
}

test('M13 assignment, practice set and run history details fit at 320 px', async ({ page }) => {
  test.setTimeout(90_000);
  await startAsEarlierLearner(page);
  await page.setViewportSize({ width: 320, height: 568 });
  for (const lang of ['en', 'es'] as const) {
    const url = `/${lang}/assessment/M13`;
    await page.goto(url);
    await expect(page.locator('#main h1').first()).toBeVisible();
    const practiceButton = page.getByRole('button', {
      name: /Give me (some practice|other questions)|Quiero (practicar|otras preguntas)/,
    });
    await expect(practiceButton).toBeVisible();
    await practiceButton.click();
    await expect(page.locator('.practice-item')).toHaveCount(3);
    await page.locator('.practice-item summary').first().click();
    await expectTextFits(page, `${url} with practice set`);

    await page.goto(`/${lang}/dashboard`);
    await expect(page.locator('#main h1').first()).toBeVisible();
    await expectTextFits(page, `/${lang}/dashboard run history`);
  }
});
