import type { LocalizedText } from '@ct/course-core';

export interface Term {
  readonly term: LocalizedText;
  /** The words to find in a lesson. A term with a common second meaning, such as product, has none. */
  readonly find?: LocalizedText;
  readonly en: string;
  readonly es: string;
  readonly notation: string;
  readonly module: string;
}

export const TERMS: readonly Term[] = [
  {
    term: { en: 'Type', es: 'Tipo' },
    en: 'A set of values. A value either belongs to the type or does not.',
    es: 'Un tipo es un conjunto de valores. Un valor pertenece al tipo o no pertenece.',
    notation: 'x : T',
    module: 'M06',
  },
  {
    term: { en: 'Morphism', es: 'Morfismo' },
    find: { en: 'morphisms?', es: 'morfismos?' },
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
    find: { en: 'coproducts?', es: 'coproductos?' },
    en: 'A type whose values are one case or the other. A discriminated union is the usual TypeScript form; the tag keeps the two cases apart.',
    es: 'Un coproducto es un tipo cuyos valores son uno u otro caso. Una unión discriminada es la forma habitual en TypeScript; la etiqueta mantiene separados los dos casos.',
    notation: 'A + B, ι₁, ι₂',
    module: 'M11',
  },
  {
    term: { en: 'Functor', es: 'Funtor' },
    find: { en: 'functors?', es: 'funtor(?:es)?' },
    en: 'A map that sends each type to a type and each function to a function, and keeps identity and composition.',
    es: 'Un funtor es una correspondencia que lleva cada tipo a un tipo y cada función a una función, y conserva la identidad y la composición.',
    notation: 'F<A> → F<B>',
    module: 'M23',
  },
  {
    term: { en: 'Monoid', es: 'Monoide' },
    find: { en: 'monoids?', es: 'monoides?' },
    en: 'A way to combine values that is associative and has a neutral value. Combining any value with the neutral value returns that value.',
    es: 'Un monoide es una forma de combinar valores que es asociativa y tiene un valor neutro. Combinar cualquier valor con el neutro devuelve ese valor.',
    notation: '(M, ⊕, e)',
    module: 'M22',
  },
  {
    term: { en: 'Predicate', es: 'Predicado' },
    find: { en: 'predicates?', es: 'predicados?' },
    en: 'A function that answers true or false for each value. It selects the values that a rule is about.',
    es: 'Una función que responde verdadero o falso para cada valor. Elige los valores de los que trata una regla.',
    notation: 'p : A → boolean',
    module: 'M09',
  },
  {
    term: { en: 'Initial object', es: 'Objeto inicial' },
    find: { en: 'initial objects?', es: 'objetos? inicial(?:es)?' },
    en: 'It has exactly one arrow to each object. In this course it is the type with no values, never.',
    es: 'Tiene exactamente una flecha hacia cada objeto. En este curso es el tipo sin valores, never.',
    notation: '0 → A',
    module: 'M12',
  },
  {
    term: { en: 'Terminal object', es: 'Objeto terminal' },
    find: { en: 'terminal objects?', es: 'objetos? terminal(?:es)?' },
    en: 'Each object has exactly one arrow to it. In this course it is a type with one value.',
    es: 'Cada objeto tiene exactamente una flecha hacia él. En este curso es un tipo con un valor.',
    notation: 'A → 1',
    module: 'M12',
  },
  {
    term: { en: 'Exponential object', es: 'Objeto exponencial' },
    find: { en: 'exponential objects?', es: 'objetos? exponencial(?:es)?' },
    en: 'The type of all functions from A to B, with an arrow that applies a function to its argument.',
    es: 'El tipo de todas las funciones de A a B, con una flecha que aplica una función a su argumento.',
    notation: 'B^A',
    module: 'M13',
  },
  {
    term: { en: 'Isomorphism', es: 'Isomorfismo' },
    find: { en: 'isomorphisms?', es: 'isomorfismos?' },
    en: 'Two arrows in opposite directions. Each round trip returns the value that you started with, so no information is lost.',
    es: 'Dos flechas en direcciones opuestas. Cada ida y vuelta devuelve el valor con el que empezaste, así que no se pierde información.',
    notation: 'A ≅ B',
    module: 'M14',
  },
  {
    term: { en: 'Universal property', es: 'Propiedad universal' },
    find: { en: 'universal propert(?:y|ies)', es: 'propiedad(?:es)? universal(?:es)?' },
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
    find: { en: 'natural transformations?', es: 'transformaci(?:ón|ones) natural(?:es)?' },
    en: 'A family of functions from F<A> to G<A>, one for each type A. You can map before it or after it, and the result is the same.',
    es: 'Una familia de funciones de F<A> a G<A>, una para cada tipo A. Puedes aplicar map antes o después, y el resultado es el mismo.',
    notation: 'F<A> → G<A>',
    module: 'M24',
  },
  {
    term: { en: 'Commutative diagram', es: 'Diagrama conmutativo' },
    find: { en: 'commutative diagrams?', es: 'diagramas? conmutativos?' },
    en: 'A figure of objects and arrows. It states that two paths with the same start and the same end give the same result.',
    es: 'Una figura de objetos y flechas. Declara que dos caminos con el mismo inicio y el mismo final dan el mismo resultado.',
    notation: 'q ∘ p = s ∘ r',
    module: 'M24',
  },
  {
    term: { en: 'Monad', es: 'Mónada' },
    find: { en: 'monads?', es: 'mónadas?' },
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
    find: { en: 'homomorphisms?', es: 'homomorfismos?' },
    en: 'A function between two monoids. Combine first or apply the function first: the result is the same.',
    es: 'Una función entre dos monoides. Combina primero o aplica primero la función: el resultado es el mismo.',
    notation: 'h(a ⊕ b) = h(a) ⊕ h(b)',
    module: 'M30',
  },
  {
    term: { en: 'Equalizer', es: 'Ecualizador' },
    find: { en: 'equalizers?', es: 'ecualizador(?:es)?' },
    en: 'The part of a type for which two functions give the same result.',
    es: 'La parte de un tipo para la que dos funciones dan el mismo resultado.',
    notation: 'f ∘ e = g ∘ e',
    module: 'M35',
  },
  {
    term: { en: 'Pullback', es: 'Pullback' },
    find: { en: 'pullbacks?', es: 'pullbacks?' },
    en: 'All the pairs whose two parts give the same key. A join of two tables is an example.',
    es: 'Todos los pares cuyas dos partes dan la misma clave. Una unión de dos tablas es un ejemplo.',
    notation: 'f(a) = g(b)',
    module: 'M35',
  },
  {
    term: { en: 'State machine', es: 'Máquina de estados' },
    find: { en: 'state machines?', es: 'máquinas? de estados' },
    en: 'A set of states, a set of events and the transitions that the rule permits.',
    es: 'Un conjunto de estados, un conjunto de eventos y las transiciones que la regla permite.',
    notation: '(state, event) → state',
    module: 'M36',
  },
  {
    term: { en: 'Semigroup', es: 'Semigrupo' },
    find: { en: 'semigroups?', es: 'semigrupos?' },
    en: 'A set with an associative operation. It does not need a neutral value.',
    es: 'Un conjunto con una operación asociativa. No necesita un valor neutro.',
    notation: '(S, •)',
    module: 'M22',
  },
  {
    term: { en: 'Applicative', es: 'Aplicativo' },
    find: { en: 'applicatives?', es: 'aplicativos?' },
    en: 'A functor with two more operations, of and map2, that obey laws. It applies a function of two values to two containers.',
    es: 'Un funtor con dos operaciones más, of y map2, que cumplen leyes. Aplica una función de dos valores a dos contenedores.',
    notation: 'map2(f) : (F<A>, F<B>) → F<C>',
    module: 'M25',
  },
  {
    term: { en: 'Comonad', es: 'Comónada' },
    find: { en: 'comonads?', es: 'comónadas?' },
    en: 'A monad with the arrows in the other direction. The context is in the input: extract reads the value of the current position.',
    es: 'Una mónada con las flechas en la otra dirección. El contexto está en la entrada: extract lee el valor de la posición actual.',
    notation: 'W<A> → B',
    module: 'M27',
  },
  {
    term: { en: 'Lens', es: 'Lente' },
    find: { en: 'lens(?:es)?', es: 'lentes?' },
    en: 'Two functions, get and set, for one part of a value. A good lens obeys three laws.',
    es: 'Dos funciones, get y set, para una parte de un valor. Una buena lente cumple tres leyes.',
    notation: 'math:get(set(s, a)) = a',
    module: 'M31',
  },
];

/** The page anchor of a term. It is the same in both languages. */
export const termAnchor = (term: Term): string =>
  `term-${term.term.en.toLowerCase().replace(/\s+/g, '-')}`;
