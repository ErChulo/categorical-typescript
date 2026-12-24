import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nProvider } from '../i18n/index.tsx';
import { CompositionLab } from './CompositionLab.tsx';

const visual = {
  kind: 'composition' as const,
  title: { en: 'Step through the composition', es: 'Recorre la composición paso a paso' },
  caption: { en: 'Choose an input.', es: 'Elige una entrada.' },
  model: { min: 0, max: 20, initial: 5, factor: 2, offset: 10 },
};

const render = (lang: 'en' | 'es'): string =>
  renderToStaticMarkup(
    <I18nProvider lang={lang}>
      <CompositionLab visual={visual} />
    </I18nProvider>,
  );

describe('CompositionLab', () => {
  it('renders the first state with pending values and the controls', () => {
    const html = render('en');
    expect(html).toContain('Step 1: the value 5 waits at A.');
    expect(html).toContain('pending');
    expect(html).toContain('g ∘ f');
    expect(html).toContain('Input value');
    expect(html).toContain('Reset');
  });

  it('renders the Spanish labels with the same model values', () => {
    const html = render('es').replace(/<[^>]+>/g, '');
    expect(html).toContain('Paso 1: el valor 5 espera en A.');
    expect(html).toContain('Valor de entrada');
    expect(html).toContain('2 * x');
    expect(html).toContain('y + 10');
  });

  it('shows the code that the model describes, not a second copy of the arithmetic', () => {
    // The highlighter puts each token in its own element, so compare the text.
    const html = render('en').replace(/<[^>]+>/g, '');
    expect(html).toContain('const f = (x: number): number =&gt; 2 * x;');
    expect(html).toContain('const g = (y: number): number =&gt; y + 10;');
    expect(html).toContain('const h = (x: number): number =&gt; g(f(x));');
  });
});
