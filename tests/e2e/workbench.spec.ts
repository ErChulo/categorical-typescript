import { expect, test, type Page } from '@playwright/test';
import {
  addAnnotation,
  addPredicate,
  addPredicateCondition,
  addPredicateInput,
  createWorkbenchProject,
  setRequirement,
  setTitle,
  type WorkbenchProject,
  type WorkbenchUpdate,
} from '@ct/course-core';
import {
  DB_NAME,
  DB_VERSION,
  STORES,
  WORKBENCH_KEY,
  WORKBENCH_STORE,
} from '../../apps/web/src/storage/idb.ts';

/**
 * The workbench predicate stage with long valid terms and maximum-length identifiers.
 * The browser test seeds the same IndexedDB record the app stores, then checks the
 * rendered card at desktop and touch-phone widths so wrapping and tap targets stay fixed.
 */

const NOW = '2026-12-17T00:00:00.000Z';
const PREDICATE_TERM =
  'eligibilitydeterminationforvestingandcreditedservicebenefitsunderfictionalplan';
const ATTRIBUTE_TERM =
  'creditedservicemonthsforvestingdeterminationunderfictionalbenefitplan';
const PREDICATE_NAME = 'vestAfterCreditedServiceMonthsSinceParticipation';
const FIELD_NAME = 'creditedServiceMonthsSinceParticipationStartYear';

function updated(result: WorkbenchUpdate): WorkbenchProject {
  if (!result.ok) throw new Error(result.error);
  return result.project;
}

function annotate(
  project: WorkbenchProject,
  term: string,
  role: 'predicate' | 'attribute',
  id: string,
): WorkbenchProject {
  return updated(addAnnotation(project, { term, role }, id, NOW));
}

function addInput(
  project: WorkbenchProject,
  annotationId: string,
  name: string,
  type: 'number' | 'string',
  id: string,
): WorkbenchProject {
  return updated(addPredicateInput(project, 'PD-01', { annotationId, name, type }, id, NOW));
}

function addCondition(
  project: WorkbenchProject,
  inputId: string,
  operator: 'gte' | 'contains',
  value: string,
  id: string,
): WorkbenchProject {
  return updated(addPredicateCondition(project, 'PD-01', { inputId, operator, value }, id, NOW));
}

function populatedProject(): WorkbenchProject {
  let project = createWorkbenchProject('WB-E2E', NOW);
  project = setTitle(project, 'Fictional vesting rule', NOW);
  project = setRequirement(
    project,
    'en',
    `A participant reaches ${PREDICATE_TERM} when ${ATTRIBUTE_TERM} is at least 60 and status contains act. The review records the result.`,
    NOW,
  );
  project = setRequirement(
    project,
    'es',
    'Una regla ficticia: el participante adquiere el derecho a los 60 meses y el estado está activo.',
    NOW,
  );
  project = annotate(project, PREDICATE_TERM, 'predicate', 'AN-01');
  project = annotate(project, ATTRIBUTE_TERM, 'attribute', 'AN-02');
  project = annotate(project, 'status', 'attribute', 'AN-03');
  project = annotate(project, 'review', 'predicate', 'AN-04');
  project = updated(
    addPredicate(project, { annotationId: 'AN-01', name: PREDICATE_NAME }, 'PD-01', NOW),
  );
  project = addInput(project, 'AN-02', FIELD_NAME, 'number', 'IN-01');
  project = addInput(project, 'AN-03', 'status', 'string', 'IN-02');
  project = addCondition(project, 'IN-01', 'gte', '60', 'CO-01');
  project = addCondition(project, 'IN-02', 'contains', 'act', 'CO-02');
  return project;
}

/** Seed the workbench store from the dashboard route so no autosave replaces it. */
async function seedWorkbench(page: Page): Promise<void> {
  const raw = JSON.stringify(populatedProject());
  await page.goto('/en/dashboard');
  await expect(page.getByRole('heading', { level: 1, name: 'Categorical TypeScript' })).toBeVisible();
  await page.evaluate(
    async ({
      dbName,
      dbVersion,
      stores,
      store,
      key,
      text,
    }: {
      dbName: string;
      dbVersion: number;
      stores: readonly string[];
      store: string;
      key: string;
      text: string;
    }) => {
      await new Promise<void>((resolve, reject) => {
        const open = indexedDB.open(dbName, dbVersion);
        open.onupgradeneeded = () => {
          const db = open.result;
          for (const name of stores) {
            if (!db.objectStoreNames.contains(name)) db.createObjectStore(name);
          }
        };
        open.onerror = () => reject(open.error ?? new Error('IndexedDB open failed.'));
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction(store, 'readwrite');
          tx.objectStore(store).put(text, key);
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => {
            db.close();
            reject(tx.error ?? new Error('IndexedDB write failed.'));
          };
          tx.onabort = () => {
            db.close();
            reject(tx.error ?? new Error('IndexedDB write aborted.'));
          };
        };
      });
    },
    {
      dbName: DB_NAME,
      dbVersion: DB_VERSION,
      stores: STORES,
      store: WORKBENCH_STORE,
      key: WORKBENCH_KEY,
      text: raw,
    },
  );
  await page.goto('/en/workbench');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Requirements workbench' }),
  ).toBeVisible();
  await expect(page.locator('.predicate-card')).toHaveCount(1);
}

async function expectPopulatedCard(page: Page): Promise<void> {
  const card = page.locator('.predicate-card');
  await expect(card.locator('.predicate-head')).toContainText(PREDICATE_TERM);
  await expect(card.locator('.predicate-head')).toContainText(PREDICATE_NAME);
  const inputs = card.locator('.predicate-items').first();
  await expect(inputs).toContainText(ATTRIBUTE_TERM);
  await expect(inputs).toContainText(FIELD_NAME);
  await expect(inputs).toContainText('status');
  const preview = card.locator('.predicate-preview');
  await expect(preview).toContainText(PREDICATE_NAME);
  await expect(preview).toContainText(FIELD_NAME);
  await expect(card.locator('[role="status"]')).toContainText(
    'Fill in a value for each input that a condition uses.',
  );
}

async function expectInsideWorkbench(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow, 'page horizontal overflow').toBeLessThanOrEqual(1);
  const metrics = await page.locator('.workbench-predicates').evaluate((root) => {
    const viewport = window.innerWidth;
    const outside = Array.from(root.querySelectorAll('*'))
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && (rect.left < -1 || rect.right > viewport + 1);
      })
      .map((element) => `${element.tagName}.${element.className}`);
    const cardOverflow = Array.from(root.querySelectorAll('.predicate-card')).map(
      (card) => card.scrollWidth - card.clientWidth,
    );
    const clipped = Array.from(
      root.querySelectorAll(
        '.predicate-head strong, .predicate-head .mono, .predicate-items li > span, .predicate-items code, .warn-text',
      ),
    )
      .filter((element) => element.scrollWidth > element.clientWidth + 1)
      .map((element) => `${element.tagName}.${element.className}`);
    return { outside, cardOverflow, clipped };
  });
  expect(metrics.outside).toEqual([]);
  expect(metrics.clipped).toEqual([]);
  expect(Math.max(...metrics.cardOverflow)).toBeLessThanOrEqual(1);
}

async function evaluateSampleCase(page: Page): Promise<void> {
  const card = page.locator('.predicate-card');
  await card.getByLabel(`${ATTRIBUTE_TERM} (${FIELD_NAME})`, { exact: true }).fill('60');
  await card.getByLabel('status (status)', { exact: true }).fill('currently active');
  await expect(card.locator('[role="status"]')).toContainText('Result: true');
  await card.getByLabel(`${ATTRIBUTE_TERM} (${FIELD_NAME})`, { exact: true }).fill('59');
  await expect(card.locator('[role="status"]')).toContainText('Result: false');
}

test.describe('populated workbench at desktop width', () => {
  test.use({ viewport: { width: 1440, height: 900 }, hasTouch: false, isMobile: false });

  test('renders long identifiers, preview and sample evaluation inside the card', async ({
    page,
  }) => {
    await seedWorkbench(page);
    await expectPopulatedCard(page);
    await expectInsideWorkbench(page);
    await evaluateSampleCase(page);
  });
});

for (const viewport of [
  { name: '390px', width: 390, height: 844 },
  { name: '320px', width: 320, height: 568 },
] as const) {
  test.describe(`populated workbench at mobile ${viewport.name} width`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    test('wraps long identifiers, accepts touch edits and keeps controls at least 44px', async ({
      page,
    }) => {
      await seedWorkbench(page);
      await expectPopulatedCard(page);
      await expectInsideWorkbench(page);

      expect(await page.evaluate(() => window.matchMedia('(pointer: coarse)').matches)).toBe(true);
      const controls = await page.locator('.workbench-predicates').evaluate((root) =>
        Array.from(root.querySelectorAll('.button, .input, .select'))
          .map((element) => element.getBoundingClientRect())
          .filter((rect) => rect.width > 0 && rect.height > 0)
          .map((rect) => ({ width: rect.width, height: rect.height })),
      );
      expect(controls.length).toBeGreaterThan(0);
      for (const rect of controls) {
        expect(rect.width).toBeGreaterThanOrEqual(44 - 0.5);
        expect(rect.height).toBeGreaterThanOrEqual(44 - 0.5);
      }

      const card = page.locator('.predicate-card');
      const numberInput = card.getByLabel(`${ATTRIBUTE_TERM} (${FIELD_NAME})`, { exact: true });
      await numberInput.tap();
      await numberInput.fill('60');
      const statusInput = card.getByLabel('status (status)', { exact: true });
      await statusInput.tap();
      await statusInput.fill('currently active');
      await expect(card.locator('[role="status"]')).toContainText('Result: true');

      const section = page.locator('.workbench-predicates');
      await section
        .locator('label')
        .filter({ has: page.locator('span', { hasText: /^Predicate or rule term$/ }) })
        .locator('select')
        .selectOption('AN-04');
      await section
        .locator('label')
        .filter({ has: page.locator('span', { hasText: /^TypeScript name$/ }) })
        .locator('input')
        .fill(PREDICATE_NAME);
      await page.getByRole('button', { name: 'Add predicate', exact: true }).tap();
      await expect(section.locator('[role="alert"]')).toContainText(
        `two predicates share the name ${PREDICATE_NAME}; that name is already used.`,
      );
      await expectInsideWorkbench(page);
    });
  });
}
