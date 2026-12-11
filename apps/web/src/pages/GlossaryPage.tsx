import { useI18n } from '../i18n/index.tsx';

interface Term {
  readonly term: string;
  readonly en: string;
  readonly es: string;
  readonly notation: string;
  readonly module: string;
}

const TERMS: readonly Term[] = [
  {
    term: 'Type',
    en: 'A set of values. A value either belongs to the type or does not.',
    es: 'Un tipo es un conjunto de valores. Un valor pertenece al tipo o no pertenece.',
    notation: 'x : T',
    module: 'M06',
  },
  {
    term: 'Morphism',
    en: 'An arrow from one object to another. In this course, a typed total function: every input value has exactly one output.',
    es: 'Un morfismo es una flecha de un objeto a otro. En este curso, una función total y tipada: cada valor de entrada tiene exactamente una salida.',
    notation: 'f : A → B',
    module: 'M07',
  },
  {
    term: 'Composition',
    en: 'Run f first, then g. In g ∘ f the right arrow runs first, and the result is one arrow from the source of f to the target of g.',
    es: 'Una composición ejecuta f primero y luego g. En g ∘ f, el resultado es una flecha del origen de f al destino de g.',
    notation: 'g ∘ f : A → C',
    module: 'M08',
  },
  {
    term: 'Identity',
    en: 'The arrow that changes no value. Composing with it on either side gives back the same arrow.',
    es: 'La identidad es la flecha que no cambia ningún valor. Componer con ella por cualquier lado devuelve la misma flecha.',
    notation: 'id_A : A → A',
    module: 'M08',
  },
  {
    term: 'Product',
    en: 'A pair of values with two projections that give each value back. A record is the usual TypeScript form.',
    es: 'Un producto es un par de valores con dos proyecciones que devuelven cada valor. Un registro es la forma habitual en TypeScript.',
    notation: 'A × B, π₁, π₂',
    module: 'M10',
  },
  {
    term: 'Coproduct',
    en: 'A type whose values are one case or the other. A discriminated union is the usual TypeScript form; the tag keeps the two cases apart.',
    es: 'Un coproducto es un tipo cuyos valores son uno u otro caso. Una unión discriminada es la forma habitual en TypeScript; la etiqueta mantiene separados los dos casos.',
    notation: 'A + B, ι₁, ι₂',
    module: 'M11',
  },
  {
    term: 'Functor',
    en: 'A map that sends each type to a type and each function to a function, and keeps identity and composition.',
    es: 'Un funtor es una correspondencia que lleva cada tipo a un tipo y cada función a una función, y conserva la identidad y la composición.',
    notation: 'F<A> → F<B>',
    module: 'M23',
  },
  {
    term: 'Monoid',
    en: 'A way to combine values that is associative and has a neutral value. Combining any value with the neutral value returns that value.',
    es: 'Un monoide es una forma de combinar valores que es asociativa y tiene un valor neutro. Combinar cualquier valor con el neutro devuelve ese valor.',
    notation: '(M, ⊕, e)',
    module: 'M22',
  },
];

export function GlossaryPage() {
  const { t, lang } = useI18n();

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{t('glossary.title')}</h1>
        <p className="lead">{t('glossary.lead')}</p>
      </header>

      <div className="table-scroll">
        <table className="table">
        <thead>
          <tr>
            <th scope="col">{lang === 'es' ? 'Término' : 'Term'}</th>
            <th scope="col">{t('glossary.notation')}</th>
            <th scope="col">{lang === 'es' ? 'Significado' : 'Meaning'}</th>
            <th scope="col">{lang === 'es' ? 'Módulo' : 'Module'}</th>
          </tr>
        </thead>
        <tbody>
          {TERMS.map((item) => (
            <tr key={item.term}>
              <th scope="row">{item.term}</th>
              <td className="mono small">{item.notation}</td>
              <td>{lang === 'es' ? item.es : item.en}</td>
              <td className="mono small">{item.module}</td>
            </tr>
          ))}
        </tbody>
        </table>
      </div>

      <p className="small muted">{t('chapter.fiction')}</p>
    </div>
  );
}
