import { Link } from 'react-router-dom';
import type { LocalizedText } from '@ct/course-core';
import { InlineText } from '../components/InlineText.tsx';
import { useI18n } from '../i18n/index.tsx';

interface Term {
  readonly term: LocalizedText;
  readonly en: string;
  readonly es: string;
  readonly notation: string;
  readonly module: string;
}

const TERMS: readonly Term[] = [
  {
    term: { en: 'Type', es: 'Tipo' },
    en: 'A set of values. A value either belongs to the type or does not.',
    es: 'Un tipo es un conjunto de valores. Un valor pertenece al tipo o no pertenece.',
    notation: 'x : T',
    module: 'M06',
  },
  {
    term: { en: 'Morphism', es: 'Morfismo' },
    en: 'An arrow from one type to another. In this course, a typed total function: every input value has exactly one output.',
    es: 'Un morfismo es una flecha de un tipo a otro. En este curso, una función total y tipada: cada valor de entrada tiene exactamente una salida.',
    notation: 'f : A → B',
    module: 'M07',
  },
  {
    term: { en: 'Composition', es: 'Composición' },
    en: 'Run f first, then g. In g ∘ f the right arrow runs first, and the result is one arrow from the source of f to the target of g.',
    es: 'Una composición ejecuta f primero y luego g. En g ∘ f, el resultado es una flecha del origen de f al destino de g.',
    notation: 'g ∘ f : A → C',
    module: 'M08',
  },
  {
    term: { en: 'Identity', es: 'Identidad' },
    en: 'The arrow that changes no value. Compose it with any arrow on either side and you get that arrow back.',
    es: 'La identidad es la flecha que no cambia ningún valor. Componla con cualquier flecha por cualquier lado y recuperas esa flecha.',
    notation: 'id_A : A → A',
    module: 'M08',
  },
  {
    term: { en: 'Product', es: 'Producto' },
    en: 'A type of pairs: A × B holds one value of A and one value of B. The first projection π₁ returns the A value; π₂ returns the B value. A record is the usual TypeScript form.',
    es: 'Un producto es un tipo de pares: A × B contiene un valor de A y un valor de B. La primera proyección π₁ devuelve el valor de A; π₂ devuelve el de B. Un registro es la forma habitual en TypeScript.',
    notation: 'A × B, π₁, π₂',
    module: 'M10',
  },
  {
    term: { en: 'Coproduct', es: 'Coproducto' },
    en: 'A type whose values are one case or the other. A discriminated union is the usual TypeScript form; the tag keeps the two cases apart.',
    es: 'Un coproducto es un tipo cuyos valores son uno u otro caso. Una unión discriminada es la forma habitual en TypeScript; la etiqueta mantiene separados los dos casos.',
    notation: 'A + B, ι₁, ι₂',
    module: 'M11',
  },
  {
    term: { en: 'Functor', es: 'Funtor' },
    en: 'A map that sends each type to a type and each function to a function, and keeps identity and composition.',
    es: 'Un funtor es una correspondencia que lleva cada tipo a un tipo y cada función a una función, y conserva la identidad y la composición.',
    notation: 'F<A> → F<B>',
    module: 'M23',
  },
  {
    term: { en: 'Monoid', es: 'Monoide' },
    en: 'A way to combine values that is associative and has a neutral value. Combining any value with the neutral value returns that value.',
    es: 'Un monoide es una forma de combinar valores que es asociativa y tiene un valor neutro. Combinar cualquier valor con el neutro devuelve ese valor.',
    notation: '(M, ⊕, e)',
    module: 'M22',
  },
  {
    term: { en: 'Predicate', es: 'Predicado' },
    en: 'A function that answers true or false for each value. It selects the values that a rule is about.',
    es: 'Una función que responde verdadero o falso para cada valor. Elige los valores de los que trata una regla.',
    notation: 'p : A → boolean',
    module: 'M09',
  },
  {
    term: { en: 'Initial object', es: 'Objeto inicial' },
    en: 'It has exactly one arrow to each object. In this course it is the type with no values, never.',
    es: 'Tiene exactamente una flecha hacia cada objeto. En este curso es el tipo sin valores, never.',
    notation: '0 → A',
    module: 'M12',
  },
  {
    term: { en: 'Terminal object', es: 'Objeto terminal' },
    en: 'Each object has exactly one arrow to it. In this course it is a type with one value.',
    es: 'Cada objeto tiene exactamente una flecha hacia él. En este curso es un tipo con un valor.',
    notation: 'A → 1',
    module: 'M12',
  },
  {
    term: { en: 'Exponential object', es: 'Objeto exponencial' },
    en: 'The type of all functions from A to B, with an arrow that applies a function to its argument.',
    es: 'El tipo de todas las funciones de A a B, con una flecha que aplica una función a su argumento.',
    notation: 'B^A',
    module: 'M13',
  },
  {
    term: { en: 'Isomorphism', es: 'Isomorfismo' },
    en: 'Two arrows in opposite directions. Each round trip returns the value that you started with, so no information is lost.',
    es: 'Dos flechas en direcciones opuestas. Cada ida y vuelta devuelve el valor con el que empezaste, así que no se pierde información.',
    notation: 'A ≅ B',
    module: 'M14',
  },
  {
    term: { en: 'Universal property', es: 'Propiedad universal' },
    en: 'A description of an object by its arrows: for each other object of the correct form, exactly one arrow makes the figure commute.',
    es: 'Una descripción de un objeto por sus flechas: para cada otro objeto de la forma correcta, exactamente una flecha hace que la figura conmute.',
    notation: '∃! h',
    module: 'M14',
  },
  {
    term: { en: 'Variance', es: 'Varianza' },
    en: 'What occurs to the direction of ≤ when you put types in a generic type: it stays, it turns, or no direction is left.',
    es: 'Lo que ocurre con la dirección de ≤ cuando pones tipos en un tipo genérico: se conserva, se invierte o no queda ninguna.',
    notation: 'F<A> ≤ F<B>',
    module: 'M18',
  },
  {
    term: { en: 'Natural transformation', es: 'Transformación natural' },
    en: 'A family of functions from F<A> to G<A>, one for each type A. You can map before it or after it, and the result is the same.',
    es: 'Una familia de funciones de F<A> a G<A>, una para cada tipo A. Puedes aplicar map antes o después, y el resultado es el mismo.',
    notation: 'F<A> → G<A>',
    module: 'M24',
  },
  {
    term: { en: 'Commutative diagram', es: 'Diagrama conmutativo' },
    en: 'A figure of objects and arrows. It states that two paths with the same start and the same end give the same result.',
    es: 'Una figura de objetos y flechas. Declara que dos caminos con el mismo inicio y el mismo final dan el mismo resultado.',
    notation: 'q ∘ p = s ∘ r',
    module: 'M24',
  },
  {
    term: { en: 'Monad', es: 'Mónada' },
    en: 'A type constructor with ok and flatMap that obey three laws. It joins steps that each give a result in the same structure.',
    es: 'Un constructor de tipos con ok y flatMap que cumplen tres leyes. Une pasos que dan, cada uno, un resultado en la misma estructura.',
    notation: 'A → M<B>',
    module: 'M26',
  },
  {
    term: { en: 'Algebra', es: 'Álgebra' },
    en: 'A function that receives one level whose parts are already results, and gives the result of that level.',
    es: 'Una función que recibe un nivel cuyas partes ya son resultados, y da el resultado de ese nivel.',
    notation: 'F<R> → R',
    module: 'M29',
  },
  {
    term: { en: 'Homomorphism', es: 'Homomorfismo' },
    en: 'A function between two monoids. Combine first or apply the function first: the result is the same.',
    es: 'Una función entre dos monoides. Combina primero o aplica primero la función: el resultado es el mismo.',
    notation: 'h(a ⊕ b) = h(a) ⊕ h(b)',
    module: 'M30',
  },
  {
    term: { en: 'Equalizer', es: 'Ecualizador' },
    en: 'The part of a type for which two functions give the same result.',
    es: 'La parte de un tipo para la que dos funciones dan el mismo resultado.',
    notation: 'f ∘ e = g ∘ e',
    module: 'M35',
  },
  {
    term: { en: 'Pullback', es: 'Pullback' },
    en: 'All the pairs whose two parts give the same key. A join of two tables is an example.',
    es: 'Todos los pares cuyas dos partes dan la misma clave. Una unión de dos tablas es un ejemplo.',
    notation: 'f(a) = g(b)',
    module: 'M35',
  },
  {
    term: { en: 'State machine', es: 'Máquina de estados' },
    en: 'A set of states, a set of events and the transitions that the rule permits.',
    es: 'Un conjunto de estados, un conjunto de eventos y las transiciones que la regla permite.',
    notation: '(state, event) → state',
    module: 'M36',
  },
].sort((a, b) => a.module.localeCompare(b.module));

export function GlossaryPage() {
  const { t, lang, pick } = useI18n();

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{t('glossary.title')}</h1>
        <p className="lead">{t('glossary.lead')}</p>
      </header>

      <div className="table-scroll">
        {/* The roles stay when the phone layout changes the display of the table. */}
        <table className="table glossary-table" role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">{lang === 'es' ? 'Término' : 'Term'}</th>
            <th scope="col" role="columnheader">{t('glossary.notation')}</th>
            <th scope="col" role="columnheader">{lang === 'es' ? 'Significado' : 'Meaning'}</th>
            <th scope="col" role="columnheader">{lang === 'es' ? 'Módulo' : 'Module'}</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {TERMS.map((item) => (
            <tr key={item.term.en} role="row">
              <th scope="row" role="rowheader">{pick(item.term)}</th>
              <td role="cell">
                <InlineText text={`\`${item.notation}\``} />
              </td>
              <td role="cell">{lang === 'es' ? item.es : item.en}</td>
              <td className="mono small" role="cell">
                <Link to={`/${lang}/chapter/${item.module}`}>{item.module}</Link>
              </td>
            </tr>
          ))}
        </tbody>
        </table>
      </div>

      <p className="small muted">{t('chapter.fiction')}</p>
    </div>
  );
}
