// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../i18n/index.tsx';
import { figureGraph } from './figureLayout.ts';
import { getLesson } from '../content/index.ts';
import { CompositionLab } from './CompositionLab.tsx';
import { DiagramFigure } from './DiagramFigure.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const visual = {
  kind: 'composition' as const,
  title: { en: 'Step through the composition', es: 'Recorre la composición paso a paso' },
  caption: { en: 'Choose an input.', es: 'Elige una entrada.' },
  model: { min: 0, max: 20, initial: 5, factor: 2, offset: 10 },
};

let container: HTMLDivElement;
let root: Root;

function renderLab(node: ReactNode = <CompositionLab visual={visual} />): void {
  act(() => {
    root.render(<I18nProvider lang="en">{node}</I18nProvider>);
  });
}

function button(label: string): HTMLButtonElement {
  const found = Array.from(container.querySelectorAll('button')).find(
    (item) => item.textContent?.trim() === label,
  );
  if (found === undefined) throw new Error(`missing button ${label}`);
  return found;
}

function click(label: string): void {
  act(() => {
    button(label).click();
  });
}

beforeEach(() => {
  localStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('CompositionLab interactions', () => {
  it('steps through the values, resets and plays one step', () => {
    vi.useFakeTimers();
    try {
      renderLab();
    const trace = (): string | null | undefined =>
      container.querySelector('.composition-trace')?.textContent;
    expect(trace()).toBe('Step 1: the value 5 waits at A.');

    click('Next');
    expect(trace()).toBe('Step 2: f sends 5 to 10.');
    click('Next');
    expect(trace()).toBe('Step 3: g sends 10 to 20. The composition gives 20.');
    expect(
      Array.from(container.querySelectorAll('.composition-node-value')).map(
        (item) => item.textContent,
      ),
    ).toEqual(['5', '10', '20']);
    // The composite h is one more step: h(5) = 2 * 5 + 10 = 20.
    expect(button('Next').disabled).toBe(false);
    click('Next');
    expect(trace()).toBe('Step 4: h sends 5 directly to 20. The two paths agree.');
    expect(button('Next').disabled).toBe(true);
    expect(container.querySelectorAll('.composition-code li.is-active')).toHaveLength(3);

      click('Reset');
      expect(trace()).toBe('Step 1: the value 5 waits at A.');
      click('Play');
      act(() => {
        vi.advanceTimersByTime(900);
      });
      expect(trace()).toBe('Step 2: f sends 5 to 10.');
    } finally {
      vi.useRealTimers();
    }
  });

  it('moves a value only after Next, and stops when the learner goes back', () => {
    renderLab();
    const dots = (): number => container.querySelectorAll('.traveller').length;
    expect(dots()).toBe(0);
    click('Next');
    expect(dots()).toBe(1);
    expect(container.querySelectorAll('.composition-node-value.is-arriving')).toHaveLength(1);
    click('Previous');
    expect(dots()).toBe(0);
    click('Next');
    click('Next');
    click('Next');
    // h arrives at a value that is already there.
    expect(container.querySelectorAll('.traveller.is-second')).toHaveLength(1);
    expect(container.querySelectorAll('.is-arriving')).toHaveLength(0);
    click('Reset');
    expect(dots()).toBe(0);
  });

  it('moves a value in a lesson figure only while a path is selected', () => {
    const figure = getLesson('M30.L2')?.sections.find((section) => section.figure)?.figure;
    if (figure === undefined) throw new Error('missing figure');
    expect(figureGraph(figure).pairs).toHaveLength(1);
    renderLab(<DiagramFigure figure={figure} />);
    const dots = (): number => container.querySelectorAll('.traveller').length;
    const path = (index: number): void => {
      act(() => {
        container.querySelectorAll<HTMLButtonElement>('.diagram-path')[index]?.click();
      });
    };
    expect(dots()).toBe(0);
    path(0);
    expect(dots()).toBe(3);
    path(1);
    expect(dots()).toBe(1);
    path(1);
    expect(dots()).toBe(0);
    // The values stay in the page for a screen reader and for a browser with no motion.
    expect(container.textContent).toContain('1020.00 EUR');
  });

  it('disables Play and shows the notice when motion is reduced', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    renderLab();
    expect(container.textContent).toContain('Motion is off');
    expect(button('Play').disabled).toBe(true);
    click('Next');
    expect(container.querySelector('.composition-trace')?.textContent).toBe(
      'Step 2: f sends 5 to 10.',
    );
  });

  it('saves the expanded choice and traps focus until Escape', () => {
    renderLab();
    const lab = container.querySelector('.composition-lab');
    click('Expand panel');
    expect(lab?.classList.contains('is-expanded')).toBe(true);
    expect(localStorage.getItem('ct.layout.v1')).toContain('"expanded":true');
    expect(button('Collapse panel')).toBeTruthy();

    click('Focus mode');
    expect(lab?.getAttribute('role')).toBe('dialog');
    expect(document.body.style.overflow).toBe('hidden');
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(lab?.getAttribute('role')).toBeNull();
    expect(document.body.style.overflow).not.toBe('hidden');

    click('Restore size');
    expect(lab?.classList.contains('is-expanded')).toBe(false);
    expect(localStorage.getItem('ct.layout.v1')).toBeNull();
  });

  it('resizes the panels by keyboard and clamps the display to the minimum width', () => {
    const originalClient = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
    const originalRect = HTMLElement.prototype.getBoundingClientRect;
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get: () => 1200,
    });
    HTMLElement.prototype.getBoundingClientRect = () =>
      ({
        width: 1000,
        height: 400,
        top: 0,
        left: 0,
        right: 1000,
        bottom: 400,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    class FakeResizeObserver {
      constructor(private readonly callback: ResizeObserverCallback) {}
      observe(): void {
        this.callback([], this as unknown as ResizeObserver);
      }
      unobserve(): void {}
      disconnect(): void {}
    }
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);

    try {
      renderLab();
      const lab = container.querySelector('.composition-lab');
      expect(lab?.classList.contains('is-two-column')).toBe(true);
      const handle = container.querySelector<HTMLElement>('.composition-resizer');
      if (handle === null) throw new Error('missing resize handle');
      expect(handle.getAttribute('aria-valuenow')).toBe('62');

      act(() => {
        handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
      });
      expect(handle.getAttribute('aria-valuenow')).toBe('30');
      expect(JSON.parse(localStorage.getItem('ct.layout.v1') ?? '{}')).toMatchObject({
        split: 0.15,
      });

      act(() => {
        handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
      });
      expect(handle.getAttribute('aria-valuenow')).toBe('70');
      expect(JSON.parse(localStorage.getItem('ct.layout.v1') ?? '{}')).toMatchObject({
        split: 0.85,
      });

      act(() => {
        handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      });
      const moved = Number(handle.getAttribute('aria-valuenow'));
      expect(moved).toBeLessThan(70);
      expect(moved).toBeGreaterThan(30);
    } finally {
      if (originalClient === undefined) delete (HTMLElement.prototype as { clientWidth?: number }).clientWidth;
      else Object.defineProperty(HTMLElement.prototype, 'clientWidth', originalClient);
      HTMLElement.prototype.getBoundingClientRect = originalRect;
    }
  });
});
