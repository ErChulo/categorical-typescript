// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CodeBlock } from './CodeBlock.tsx';

/**
 * A theme change must re-colour the code and leave the code text untouched (G25.04).
 * The colours live in `styles.css`, so this test pins the text and the token classes,
 * not a colour value that a stylesheet could change without a rebuild.
 */

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  document.documentElement.dataset.theme = 'light';
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
  host.remove();
});

/** CodeMirror draws one `.cm-line` per line, so join the lines to recover the text. */
const codeText = (): string =>
  [...host.querySelectorAll('.cm-line')].map((line) => line.textContent ?? '').join('\n');
const tokenCount = (): number => host.querySelectorAll('.cm-content [class*="tok-"]').length;

describe('theme change', () => {
  it('keeps the code text and the token classes identical', async () => {
    await act(async () => {
      root.render(<CodeBlock text="ls -la notes/" language="bash" kind="command" />);
    });

    expect(codeText()).toBe('ls -la notes/');
    const tokensBefore = tokenCount();
    expect(tokensBefore).toBeGreaterThan(0);

    const before = codeText();
    await act(async () => {
      document.documentElement.dataset.theme = 'dark';
    });

    expect(codeText()).toBe(before);
    expect(tokenCount()).toBe(tokensBefore);

    await act(async () => {
      document.documentElement.dataset.theme = 'light';
    });
    expect(codeText()).toBe(before);
  });

  it('keeps a multi-line command byte for byte, including trailing spaces and a blank line', async () => {
    const text = 'mkdir -p notes  \n\nls notes/';
    await act(async () => {
      root.render(<CodeBlock text={text} language="bash" kind="command" />);
    });

    expect(codeText()).toBe(text);
    await act(async () => {
      document.documentElement.dataset.theme = 'dark';
    });
    expect(codeText()).toBe(text);
  });
});
