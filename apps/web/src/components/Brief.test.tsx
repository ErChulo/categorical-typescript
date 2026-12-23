// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { CAPSTONES } from '@ct/course-core';
import { describe, expect, it } from 'vitest';
import { I18nProvider } from '../i18n/index.tsx';
import { BriefText } from './Brief.tsx';

const sources = import.meta.glob<string>('../../../../docs/capstones/*-brief-*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const render = (source: string): HTMLElement => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(
    <I18nProvider lang="en">
      <BriefText source={source} />
    </I18nProvider>,
  );
  return host;
};

describe('BriefText', () => {
  it('shows headings, nested lists, tables, code and bold text', () => {
    const host = render(
      '# T\n\n## A `x`\n\nOne\n**two `y`**.\n\n1. a\n   b\n   - c\n2. d\n\n| H | I |\n|---|---|\n| `p \\| q` | r |\n\n```ts\nconst a = 1;\n\n- 2;\n```\n',
    );
    expect(host.querySelector('h1')).toBeNull();
    expect(host.querySelector('h3 code')?.textContent).toBe('x');
    expect(host.querySelector('p')?.textContent).toBe('One two y.');
    expect(host.querySelector('p strong code')?.textContent).toBe('y');
    expect(host.querySelectorAll('ol > li')).toHaveLength(2);
    expect(host.querySelector('ol > li > ul > li')?.textContent).toBe('c');
    expect(host.querySelector('td code')?.textContent).toBe('p | q');
    expect(host.querySelector('pre')?.textContent).toContain('const a = 1;\n\n- 2;');
  });

  for (const { id } of CAPSTONES) {
    for (const lang of ['en', 'es']) {
      it(`shows the whole ${id} brief (${lang})`, () => {
        const source = sources[`../../../../docs/capstones/${id}-brief-${lang}.md`];
        if (source === undefined) throw new Error('missing brief');
        const host = render(source);
        const prose = source.replace(/^```[^\n]*\n[\s\S]*?^```$/gm, '');
        const count = (pattern: RegExp): number => prose.match(pattern)?.length ?? 0;
        expect(host.querySelectorAll('h3, h4')).toHaveLength(count(/^###? /gm));
        expect(host.querySelectorAll('li')).toHaveLength(count(/^\s*(?:-|\d+\.) /gm));
        expect(host.querySelectorAll('tr')).toHaveLength(count(/^\|/gm) - count(/^\|[-:|]+$/gm));
        expect(host.querySelectorAll('pre')).toHaveLength((source.match(/^```/gm)?.length ?? 0) / 2);
        for (const pre of host.querySelectorAll('pre')) pre.remove();
        const words = (text: string): string => text.replace(/[`\s|*]/g, '');
        const expected = prose
          .replace(/^# .*$/m, '')
          .replace(/^#+ /gm, '')
          .replace(/^\|[-:|]+$/gm, '')
          .replace(/^\s*(?:-|\d+\.) /gm, '')
          .replace(/\\\|/g, '');
        expect(words(host.textContent ?? '')).toBe(words(expected));
      });
    }
  }
});
