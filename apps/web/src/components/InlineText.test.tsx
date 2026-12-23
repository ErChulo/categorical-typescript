import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ASSESSMENTS, LESSONS } from '../content/index.ts';
import { InlineText } from './InlineText.tsx';

const html = (text: string): string => renderToStaticMarkup(<InlineText text={text} />);

describe('inline code in content text', () => {
  it('shows the part between backticks as code and nothing else as a mark', () => {
    expect(html('Use `a ** b` and 2 * 3 * 4.')).toBe(
      'Use <code class="inline-code">a ** b</code> and 2 * 3 * 4.',
    );
    expect(html('Write ``(n) => `line ${n}` ``.')).toBe(
      'Write <code class="inline-code">(n) =&gt; `line ${n}`</code>.',
    );
  });

  it('leaves no unpaired backtick in a lesson or an assessment', () => {
    const texts: string[] = [];
    const collect = (value: unknown): void => {
      if (typeof value !== 'object' || value === null) return;
      if ('en' in value && 'es' in value) texts.push(String(value.en), String(value.es));
      else for (const item of Object.values(value)) collect(item);
    };
    for (const item of [...LESSONS.values(), ...ASSESSMENTS.values()]) collect(item);
    expect(texts.length).toBeGreaterThan(1000);
    for (const text of texts) {
      const outside = html(text).replace(/<code[^>]*>.*?<\/code>/gs, '');
      expect(outside, text).not.toContain('`');
    }
  });
});
