// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { LessonChart } from '@ct/course-core';
import { getLesson } from '../content/index.ts';
import { I18nProvider } from '../i18n/index.tsx';
import { PensionChart } from './PensionChart.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
});

function chartOf(lessonId: string, kind: LessonChart['kind']): LessonChart {
  const found = getLesson(lessonId)?.sections.find((section) => section.chart?.kind === kind)?.chart;
  if (found === undefined) throw new Error(`missing chart ${kind}`);
  return found;
}

/** Moves the slider as a browser does, and gives the line below it. */
function readAt(value: number): string | null | undefined {
  const slider = container.querySelector<HTMLInputElement>('input[type="range"]')!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(slider, String(value));
    slider.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const reading = container.querySelector('.chart-reading p')?.textContent;
  expect(slider.getAttribute('aria-valuetext')).toContain(reading);
  return reading;
}

describe('PensionChart', () => {
  it.each<[string, LessonChart['kind'], 'en' | 'es', [number, string][]]>([
    ['M07.L1', 'service-timeline', 'es', [[2.5, 'Banda: ninguna'], [3, 'Banda: parcial'], [5, 'Banda: total']]],
    ['M07.L1', 'vesting-steps', 'en', [[2.5, 'percentFromYears(2.5) = 0'], [3, 'percentFromYears(3) = 50']]],
    [
      'M07.L2',
      'cash-flow',
      'en',
      [[3, '0 ÷ 0 → no rate'], [4, '0 ÷ 100\u00a0000 → 0%'], [6, '12\u00a0000 ÷ 120\u00a0000 → 10%']],
    ],
  ])('%s %s in %s gives the result for each position', (lessonId, kind, lang, readings) => {
    act(() => {
      root.render(
        <I18nProvider lang={lang}>
          <PensionChart chart={chartOf(lessonId, kind)} />
        </I18nProvider>,
      );
    });
    for (const [value, text] of readings) expect(readAt(value)).toBe(text);
  });

  it('shows the time for each number of workers, and says when the rule does not permit it', () => {
    act(() => {
      root.render(
        <I18nProvider lang="en">
          <PensionChart chart={chartOf('M39.L2', 'schedule')} />
        </I18nProvider>,
      );
    });
    const status = () => container.querySelector('.chart-reading [role="status"]')?.textContent;
    expect(status()).toBe('The last answer comes after 4 s.');
    act(() => {
      container.querySelectorAll<HTMLButtonElement>('.chart-choice')[2]!.click();
    });
    expect(status()).toBe('The last answer comes after 3 s. The rule permits only 2 at the same time.');
  });
});
