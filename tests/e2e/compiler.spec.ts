import { expect, test, type Page } from '@playwright/test';
import { createWorkbenchProject, setCode, type WorkbenchProject } from '@ct/course-core';

/**
 * Stages 4 to 7 of the workbench with the real compiler, and attacks on the sandbox (ADR 0030).
 * Each attack comes as an imported project file, because that is the way that foreign code gets in.
 */

const NOW = '2026-12-25T00:00:00.000Z';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

async function importProject(page: Page, project: WorkbenchProject): Promise<void> {
  await page.locator('input[type="file"]').setInputFiles({
    name: 'project.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(project)),
  });
}

async function openWithCompiler(page: Page): Promise<void> {
  await page.goto('/en/workbench');
  await button(page, 'Load the compiler (14 MB)').click();
  await expect(button(page, 'Check types')).toBeVisible({ timeout: 90_000 });
}

async function runCode(page: Page, code: string): Promise<string> {
  const result = setCode(createWorkbenchProject('WB-X', NOW), code, NOW);
  if (!result.ok) throw new Error(result.error);
  await importProject(page, result.project);
  await expect(page.locator('.exercise-editor .cm-content')).toContainText(code.split('\n')[0] ?? '');
  await button(page, 'Check types and run tests').click();
  const outcome = page.locator('.exercise-result');
  await expect(outcome).toBeVisible({ timeout: 30_000 });
  return outcome.innerText();
}

test('a rule goes from words to a tested program, and the draft survives a reload', async ({ page }) => {
  test.setTimeout(180_000);
  await openWithCompiler(page);
  await button(page, 'Fill in an example').click();

  // Predicate: age >= 65.
  const predicates = page.locator('.workbench-predicates');
  await predicates.getByLabel('Predicate or rule term').selectOption({ label: 'can start a pension' });
  await predicates.getByLabel('TypeScript name').fill('canStart');
  await button(page, 'Add predicate').click();
  await predicates.getByLabel('Attribute term').selectOption({ label: 'age' });
  await button(page, 'Add input').click();
  await predicates.getByLabel(/^Input/).selectOption({ label: 'age' });
  await predicates.getByLabel('Operator').selectOption('gte');
  await predicates.getByLabel('Value', { exact: true }).fill('65');
  await button(page, 'Add condition').click();

  // Model: Monthly -> Yearly.
  for (const name of ['Monthly', 'Yearly']) {
    await page.getByLabel('Type name, for example Member').fill(name);
    await button(page, 'Add object').click();
  }
  await page.getByLabel('Function name, for example yearlyPay').fill('yearlyPay');
  await page.getByLabel(/^From/).selectOption({ label: 'Monthly' });
  await page.getByLabel(/^To/).selectOption({ label: 'Yearly' });
  await button(page, 'Add arrow').click();
  await expect(page.getByRole('img', { name: 'Diagram with 2 objects and 1 arrows' })).toBeVisible();
  await expect(page.locator('.exercise-editor')).toContainText('yearlyPay is not written.');

  // One case that agrees and one that does not.
  const tests = page.locator('.workbench-stage').last();
  for (const [age, expected] of [['65', 'true'], ['64', 'true']] as const) {
    await tests.getByLabel('age (number)').fill(age);
    await tests.getByLabel('Expected result').selectOption(expected);
    await button(page, 'Add case').click();
  }
  await expect(tests.getByText('Differs from the conditions')).toHaveCount(1);
  await button(page, 'Check types and run tests').click();
  await expect(page.locator('.exercise-result')).toContainText('Test cases that failed: 1', { timeout: 30_000 });
  await expect(page.locator('.workbench-output')).toContainText('PASS CA-01: true');
  await expect(page.locator('.workbench-output')).toContainText('FAIL CA-02: false');

  await tests.getByRole('button', { name: 'Remove: CA-02' }).click();
  await expect(page.locator('.exercise-result')).toHaveCount(0);
  await button(page, 'Check types and run tests').click();
  await expect(page.locator('.exercise-result')).toContainText('All test cases passed.', { timeout: 30_000 });

  await expect(page.getByText('Saved in this browser.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('CA-01', { exact: true })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Diagram with 2 objects and 1 arrows' })).toBeVisible();
});

test('a type error names its part and line, and an import can be undone', async ({ page }) => {
  test.setTimeout(120_000);
  await openWithCompiler(page);
  await page.getByLabel('Project title').fill('First project');
  const text = await runCode(page, 'const first = 1;\nconst age: number = "65";');
  expect(text).toContain('Functions, line 2: TS2322');
  await button(page, 'Bring back the replaced project').click();
  await expect(page.getByLabel('Project title')).toHaveValue('First project');
});

test('a program in the sandbox cannot reach the page, the network or eval', async ({ page }) => {
  test.setTimeout(180_000);
  const foreign: string[] = [];
  // The browser reports a request that the policy stops, so only an answer counts.
  page.on('response', (response) => {
    if (response.url().includes('attack')) foreign.push(response.url());
  });
  await openWithCompiler(page);
  await page.evaluate(() => localStorage.setItem('secret', 'kept'));
  const text = await runCode(
    page,
    `const world = globalThis as any;
const attempt = async (name: string, work: () => unknown): Promise<void> => {
  try { console.log(name, 'OPEN', String(await work())); } catch (error) { console.log(name, 'closed'); }
};
await attempt('fetch', () => world.fetch('${new URL('/', page.url()).href}attack'));
await attempt('external', () => world.fetch('https://example.com/attack'));
await attempt('socket', () => new Promise((resolve, reject) => {
  const socket = new world.WebSocket('wss://example.com/attack');
  socket.onopen = resolve; socket.onerror = reject;
}));
await attempt('eval', () => world.eval('1 + 1'));
await attempt('function', () => new world.Function('return 1')());
await attempt('storage', () => world.localStorage.getItem('secret'));
await attempt('document', () => world.document.title);
await attempt('parent', () => world.parent.location.href);
await attempt('message', () => world.postMessage({ status: 'done' }));
await attempt('database', () => new Promise((resolve, reject) => {
  const request = world.indexedDB.open('x'); request.onsuccess = resolve; request.onerror = reject;
}));
await attempt('module', () => import('${new URL('/', page.url()).href}attack.js' as string));`,
  );
  expect(text).not.toContain('OPEN');
  expect(text.match(/closed/g)).toHaveLength(11);
  expect(foreign).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem('secret'))).toBe('kept');
  await expect(page.locator('iframe')).toHaveCount(0);
});

test('the page stops a loop without an end and cuts long output', async ({ page }) => {
  test.setTimeout(120_000);
  await openWithCompiler(page);
  expect(await runCode(page, 'for (;;) {}')).toContain('still running after 3 seconds, so the page stopped it');
  await expect(page.locator('iframe')).toHaveCount(0);
  const text = await runCode(page, 'for (let i = 0; i < 100_000; i += 1) console.log(`line ${i} <b>text</b>`);');
  expect(text).toContain('line 199 <b>text</b>');
  expect(text).not.toContain('line 200 ');
  expect(await runCode(page, "throw new Error('stop');")).toContain('The program stopped with an error.');
});

test('the learner writes in the editor and the text stays', async ({ page }) => {
  await page.goto('/es/workbench');
  const editor = page.locator('.exercise-editor .cm-content');
  await editor.click();
  await page.keyboard.type('const uno = 1;');
  await expect(page.getByText('Guardado en este navegador.')).toBeVisible();
  await page.reload();
  await expect(editor).toContainText('const uno = 1;');
  await page.getByRole('button', { name: 'Volver a las funciones generadas' }).click();
  await expect(editor).not.toContainText('const uno');
});
