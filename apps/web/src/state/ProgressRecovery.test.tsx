// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../i18n/index.tsx';
import { STORAGE_KEY } from '../storage/progressStore.ts';
import { ProgressProvider, useProgress } from './ProgressContext.tsx';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const BAD = '{"schemaVersion":6,"courseRevision":"broken"}';

let container: HTMLDivElement;
let root: Root;
let originalCreate: typeof URL.createObjectURL;
let originalRevoke: typeof URL.revokeObjectURL;

function Child() {
  const { record } = useProgress();
  return <p data-testid="child">run={record.activeRunId}</p>;
}

async function waitFor<T>(check: () => T | null | undefined, label: string): Promise<T> {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const value = check();
    if (value !== null && value !== undefined) return value;
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
  }
  throw new Error(`Timed out waiting for ${label}.`);
}

function findButton(label: string): HTMLButtonElement | undefined {
  return Array.from(container.querySelectorAll('button')).find(
    (item) => item.textContent?.trim() === label,
  );
}

async function render(lang: 'en' | 'es'): Promise<void> {
  await act(async () => {
    root.render(
      <I18nProvider lang={lang}>
        <ProgressProvider initialLanguage={lang} initialTheme="light">
          <Child />
        </ProgressProvider>
      </I18nProvider>,
    );
  });
}

beforeEach(() => {
  localStorage.clear();
  originalCreate = URL.createObjectURL;
  originalRevoke = URL.revokeObjectURL;
  URL.createObjectURL = vi.fn(() => 'blob:rejected');
  URL.revokeObjectURL = vi.fn();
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
  URL.createObjectURL = originalCreate;
  URL.revokeObjectURL = originalRevoke;
  vi.restoreAllMocks();
});

describe('rejected progress recovery', () => {
  it('keeps the rejected text, downloads it, and starts fresh only after confirmation', async () => {
    localStorage.setItem(STORAGE_KEY, BAD);
    await render('en');
    await waitFor(
      () => (container.querySelector('h1')?.textContent === "Something's wrong with your saved progress" ? true : null),
      'the recovery screen',
    );
    expect(container.querySelector('[data-testid="child"]')).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBe(BAD);
    expect(container.textContent).toContain('Nothing has been deleted: it\'s still in this browser.');

    let clicked: { download: string; href: string } | null = null;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicked = { download: this.download, href: this.href };
    });
    await act(async () => {
      findButton('Download rejected copy')?.click();
    });
    expect(clicked).toEqual({
      download: expect.stringMatching(/^categorical-typescript-rejected-progress-.*\.txt$/),
      href: 'blob:rejected',
    });
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(container.textContent).toContain('Rejected copy downloaded.');
    expect(localStorage.getItem(STORAGE_KEY)).toBe(BAD);

    await act(async () => {
      findButton('Start fresh progress')?.click();
    });
    expect(findButton('Yes, start fresh progress')).toBeDefined();
    expect(container.textContent).toContain('This removes the rejected copy from this browser');
    await act(async () => {
      findButton('Cancel')?.click();
    });
    expect(findButton('Yes, start fresh progress')).toBeUndefined();
    expect(localStorage.getItem(STORAGE_KEY)).toBe(BAD);

    await act(async () => {
      findButton('Start fresh progress')?.click();
    });
    await act(async () => {
      findButton('Yes, start fresh progress')?.click();
    });
    const child = await waitFor(
      () => container.querySelector('[data-testid="child"]')?.textContent ?? null,
      'fresh progress',
    );
    expect(child).toBe('run=RUN-0001');
    await waitFor(
      () =>
        localStorage.getItem(STORAGE_KEY) !== null && localStorage.getItem(STORAGE_KEY) !== BAD
          ? true
          : null,
      'the fresh saved record',
    );
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as {
      activeRunId?: string | null;
    };
    expect(saved.activeRunId).toBe('RUN-0001');
  });

  it('shows the recovery actions in Spanish', async () => {
    localStorage.setItem(STORAGE_KEY, BAD);
    await render('es');
    await waitFor(
      () =>
        container.querySelector('h1')?.textContent === 'Algo va mal con tu progreso guardado'
          ? true
          : null,
      'the Spanish recovery screen',
    );
    expect(findButton('Descargar copia rechazada')).toBeDefined();
    expect(findButton('Empezar con progreso nuevo')).toBeDefined();
    expect(localStorage.getItem(STORAGE_KEY)).toBe(BAD);
  });
});
