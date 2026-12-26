import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { COURSE_MODULES, writtenModules } from '@ct/course-core';

/**
 * The path of a new learner in a real browser: every written lesson opens at once, and the
 * dashboard leads from M01 to course completion. No record is seeded.
 */

interface AuthoredAssessment {
  readonly moduleId?: string;
  readonly capstoneId?: string;
  readonly parts: readonly { readonly checks: readonly { readonly answers: readonly string[] }[] }[];
}

function authored(file: string): readonly AuthoredAssessment[] {
  const path = join(__dirname, '../../apps/web/src/content', file);
  const data = JSON.parse(readFileSync(path, 'utf8')) as {
    readonly assessments: readonly AuthoredAssessment[];
  };
  return data.assessments;
}

const ANSWERS = new Map(
  [...authored('assessments.json'), ...authored('capstone-assessments.json')].map((assessment) => [
    assessment.moduleId ?? assessment.capstoneId ?? '',
    assessment.parts.flatMap((part) => part.checks.map((check) => check.answers[0] ?? '')),
  ]),
);

const WRITTEN = writtenModules(COURSE_MODULES).map((module) => ({
  id: module.id,
  lessons: module.lessons.filter((lesson) => lesson.authored).map((lesson) => lesson.id),
}));

async function answerEverything(page: Page, id: string): Promise<void> {
  const answers = ANSWERS.get(id) ?? [];
  expect(answers, `${id} answers`).toHaveLength(10);
  const questions = page.locator('.question');
  await expect(questions).toHaveCount(10);
  for (const [index, answer] of answers.entries()) {
    const typed = questions.nth(index).locator('.fact-check-input');
    if ((await typed.count()) === 1) await typed.fill(answer);
    else await questions.nth(index).locator(`input[type="radio"][value="${answer}"]`).check();
  }
  const evidence = page.locator('.assessment-part textarea, .assessment-parts textarea');
  await expect(evidence).toHaveCount(5);
  for (let index = 0; index < 5; index += 1) await evidence.nth(index).fill('Work shown.');
}

test.use({ actionTimeout: 10_000 });

test('every written lesson opens from fresh progress in both languages', async ({ page }) => {
  test.setTimeout(300_000);
  let opened = 0;
  for (const lang of ['en', 'es'] as const) {
    for (const module of WRITTEN) {
      for (const lesson of module.lessons) {
        await page.goto(`/${lang}/chapter/${module.id}#lesson-${lesson}`);
        const details = page.locator(`details[data-lesson-anchor="${lesson}"]`);
        await expect(details, `${lang} ${lesson}`).toHaveAttribute('open', '');
        await expect(details.locator('.lesson-summary')).toBeVisible();
        await expect(details.locator('.lesson-section').first()).toBeVisible();
        opened += 1;
      }
    }
  }
  expect(opened).toBe(WRITTEN.flatMap((module) => module.lessons).length * 2);
  expect(opened).toBeGreaterThanOrEqual(87 * 2);
});

test('a new learner follows the dashboard from M01 to course completion', async ({ page }) => {
  test.setTimeout(480_000);
  const path: string[] = [];
  for (const module of WRITTEN) {
    for (const lesson of module.lessons) {
      await page.goto('/en/dashboard');
      await page.getByRole('link', { name: `${lesson} →` }).click();
      const details = page.locator(`details[data-lesson-anchor="${lesson}"]`);
      await expect(details).toHaveAttribute('open', '');
      await details.getByRole('button', { name: 'Mark lesson complete' }).click();
      await expect(details.locator('.lesson-actions')).toContainText('Lesson complete');
      path.push(lesson);
    }
    await page.goto('/en/dashboard');
    await page.getByRole('link', { name: `${module.id} assessment →` }).click();
    await answerEverything(page, module.id);
    await page.getByRole('button', { name: 'Check my answers' }).click();
    await page.getByRole('button', { name: 'Finish and record my result' }).click();
    await expect(page.getByRole('heading', { name: `You passed ${module.id}` })).toBeVisible();
    path.push(module.id);
  }
  expect(path[0]).toBe('M01.L1');

  await page.goto('/en/dashboard');
  await expect(
    page.getByRole('heading', { name: 'You passed every module' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Course complete' })).toHaveCount(0);

  for (const id of ['C01', 'C02', 'C03', 'C04', 'C05', 'C06']) {
    await page.goto(`/en/capstone/${id}`);
    await answerEverything(page, id);
    await page.getByLabel('Evidence and notes').fill('Ran npx tsc --noEmit and my tests.');
    await expect(page.getByRole('status').filter({ hasText: /^Saved$/ }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Check my answers' }).click();
    await page.getByRole('button', { name: 'Finish and record my result' }).click();
    await expect(
      page.getByText(`Capstone ${id} is passed: answers checked, code not verified.`),
    ).toBeVisible();
  }

  await page.goto('/en/dashboard');
  await expect(page.getByRole('heading', { name: 'Course complete' })).toBeVisible();
  await expect(page.getByText('Every mandatory item is met.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Course complete' })).toBeVisible();
});
