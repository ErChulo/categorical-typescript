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
    es: 'Un conjunto de valores. Un valor pertenece al tipo o no pertenece.',
    notation: 'x : T',
    module: 'M06',
  },
  {
    term: 'Morphism',
    en: 'An arrow from one object to another. In this course, a typed total function.',
    es: 'Una flecha de un objeto a otro. En este curso, una función total y tipada.',
    notation: 'f : A → B',
    module: 'M07',
  },
  {
    term: 'Composition',
    en: 'Apply one arrow, then the next. The result is one arrow from the first source to the last target.',
    es: 'Aplica una flecha y luego la siguiente. El resultado es una flecha del primer origen al último destino.',
    notation: 'g ∘ f : A → C',
    module: 'M08',
  },
  {
    term: 'Identity',
    en: 'The arrow that changes nothing. Composing with it gives back the same arrow.',
    es: 'La flecha que no cambia nada. Componer con ella devuelve la misma flecha.',
    notation: 'id_A : A → A',
    module: 'M08',
  },
  {
    term: 'Product',
    en: 'A pair of values with two projections. A record is the usual TypeScript form.',
    es: 'Un par de valores con dos proyecciones. Un registro es la forma habitual en TypeScript.',
    notation: 'A × B, π₁, π₂',
    module: 'M10',
  },
  {
    term: 'Coproduct',
    en: 'One value from a choice of two. A discriminated union is the usual TypeScript form.',
    es: 'Un valor de una elección entre dos. Una unión discriminada es la forma habitual en TypeScript.',
    notation: 'A + B, ι₁, ι₂',
    module: 'M11',
  },
  {
    term: 'Functor',
    en: 'A structure you can map over without changing its shape.',
    es: 'Una estructura sobre la que puedes mapear sin cambiar su forma.',
    notation: 'F<A> → F<B>',
    module: 'M23',
  },
  {
    term: 'Monoid',
    en: 'A way to combine values that is associative and has an empty value.',
    es: 'Una forma de combinar valores que es asociativa y tiene un valor vacío.',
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

      <section className="panel">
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
      </section>

      <p className="small muted">{t('chapter.fiction')}</p>
    </div>
  );
}
