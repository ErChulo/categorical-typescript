/**
 * Curriculum graph data. Pure data, no browser imports, no clock reads.
 *
 * Source: docs/CURRICULUM-COVERAGE.md (crosswalk of the 85 baseline modules).
 * Prerequisites are a chain through the written modules. A module with no written lesson is on
 * the roadmap: nobody can pass it, so it is not a prerequisite (ADR 0027). Prerequisites are
 * advice for lessons and a gate for module and capstone passes. validateCurriculum rejects a
 * cycle.
 */

export type PhaseId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export type DomainId =
  | 'tooling'
  | 'mathematics'
  | 'types'
  | 'category-theory'
  | 'requirements'
  | 'production'
  | 'pensions'
  | 'insurance'
  | 'finance'
  | 'accounting'
  | 'statistics'
  | 'databases'
  | 'physics';

export interface LocalizedText {
  readonly en: string;
  readonly es: string;
}

export interface LessonRef {
  readonly id: string;
  readonly title: LocalizedText;
  /** True when the lesson body exists in apps/web/src/content. */
  readonly authored: boolean;
}

export interface CourseModule {
  readonly id: string;
  readonly phase: PhaseId;
  /** Baseline module numbers from the owner specification, §4. */
  readonly baseline: readonly string[];
  readonly prerequisites: readonly string[];
  readonly title: LocalizedText;
  readonly summary: LocalizedText;
  readonly domain: DomainId;
  readonly lessons: readonly LessonRef[];
}

export interface Capstone {
  readonly id: string;
  readonly title: LocalizedText;
  readonly domain: DomainId;
  readonly required: boolean;
  /** Baseline module numbers this capstone completes. Baseline 85 lives here. */
  readonly baseline: readonly string[];
  /** Module or capstone ids that must be passed before the workspace opens. */
  readonly prerequisites: readonly string[];
}

export const PHASE_TITLES: Readonly<Record<PhaseId, LocalizedText>> = {
  A: { en: 'Phase A: Toolchain', es: 'Fase A: Herramientas' },
  B: { en: 'Phase B: Language substrate', es: 'Fase B: Base del lenguaje' },
  C: { en: 'Phase C: Sets, functions, logic', es: 'Fase C: Conjuntos, funciones, lógica' },
  D: { en: 'Phase D: Data shapes', es: 'Fase D: Formas de datos' },
  E: { en: 'Phase E: Type engineering', es: 'Fase E: Ingeniería de tipos' },
  F: { en: 'Phase F: Categorical programming', es: 'Fase F: Programación categórica' },
  G: { en: 'Phase G: Formal requirements', es: 'Fase G: Requisitos formales' },
  H: { en: 'Phase H: Production engineering', es: 'Fase H: Ingeniería de producción' },
};

/** What a learner can do at the end of each phase. */
export const PHASE_OUTCOMES: Readonly<Record<PhaseId, LocalizedText>> = {
  A: {
    en: 'You can start a project with types, run its checks, and read what the compiler tells you when something\'s wrong.',
    es: 'Puedes empezar un proyecto con tipos, ejecutar sus comprobaciones y leer lo que te dice el compilador cuando algo va mal.',
  },
  B: {
    en: 'You can say what a value really does while the program runs, when the types are long gone.',
    es: 'Puedes decir qué hace de verdad un valor mientras el programa se ejecuta, cuando los tipos ya no están.',
  },
  C: {
    en: 'You can take a rule apart into sets, functions and yes-or-no questions, and put the functions together again.',
    es: 'Puedes desmontar una regla en conjuntos, funciones y preguntas de sí o no, y volver a unir las funciones.',
  },
  D: {
    en: 'You can choose a shape for your data in which only the cases of the rule fit, and nothing else.',
    es: 'Puedes elegir para tus datos una forma en la que solo caben los casos de la regla, y nada más.',
  },
  E: {
    en: 'You can let the compiler find a mistake before the program has run even once.',
    es: 'Puedes dejar que el compilador encuentre un error antes de que el programa se haya ejecutado ni una vez.',
  },
  F: {
    en: 'You can write a rule once and use it on lists, on missing values, on errors and on data inside data.',
    es: 'Puedes escribir una regla una sola vez y usarla con listas, con valores que faltan, con errores y con datos dentro de datos.',
  },
  G: {
    en: 'You can turn a piece of prose into a model, and say for each requirement which code and which test belong to it.',
    es: 'Puedes convertir un texto en un modelo y decir, para cada requisito, qué código y qué prueba le corresponden.',
  },
  H: {
    en: 'You can put the rule into a real program, where things fail, answers take time and other people work with your code.',
    es: 'Puedes llevar la regla a un programa de verdad, donde las cosas fallan, las respuestas tardan y otras personas trabajan con tu código.',
  },
};

type ModuleSeed = {
  id: string;
  phase: PhaseId;
  baseline: string[];
  title: LocalizedText;
  summary: LocalizedText;
  domain: DomainId;
  lessons?: LessonRef[];
};

const moduleSeeds: readonly ModuleSeed[] = [
  {
    id: 'M01',
    phase: 'A',
    baseline: ['01'],
    domain: 'tooling',
    title: { en: 'Shell and files', es: 'Terminal y archivos' },
    summary: {
      en: 'Some commands delete things without asking. So first you learn to read a command, and only then to run it: paths, files, pipes, exit codes and variables.',
      es: 'Hay comandos que borran sin preguntar. Por eso primero aprendes a leer un comando y solo después a ejecutarlo: rutas, archivos, tuberías, códigos de salida y variables.',
    },
    lessons: [
      {
        id: 'M01.L1',
        authored: true,
        title: { en: 'Prompt, paths and safe commands', es: 'Símbolo del sistema, rutas y comandos seguros' },
      },
      {
        id: 'M01.L2',
        authored: true,
        title: { en: 'Files and folders', es: 'Archivos y carpetas' },
      },
      {
        id: 'M01.L3',
        authored: false,
        title: { en: 'Pipes, redirection and exit status', es: 'Tuberías, redirección y código de salida' },
      },
      {
        id: 'M01.L4',
        authored: false,
        title: { en: 'Environment variables and PATH', es: 'Variables de entorno y PATH' },
      },
      {
        id: 'M01.L5',
        authored: false,
        title: { en: 'Bash and PowerShell side by side', es: 'Bash y PowerShell lado a lado' },
      },
      {
        id: 'M01.L6',
        authored: false,
        title: { en: 'Simulated terminal versus real execution', es: 'Terminal simulado frente a ejecución real' },
      },
    ],
  },
  {
    id: 'M02',
    phase: 'A',
    baseline: ['02', '03'],
    domain: 'tooling',
    title: { en: 'Node and reproducible installs', es: 'Node e instalaciones reproducibles' },
    summary: {
      en: '"It works on my computer" doesn\'t help anybody else. You build a small project with Node and npm that another computer can rebuild exactly.',
      es: '«En mi ordenador funciona» no le sirve a nadie más. Construyes un pequeño proyecto con Node y npm que otro ordenador puede reconstruir igual.',
    },
    lessons: [
      {
        id: 'M02.L1',
        authored: true,
        title: { en: 'Node, npm and one toolchain', es: 'Node, npm y una cadena de herramientas' },
      },
      {
        id: 'M02.L2',
        authored: true,
        title: { en: 'package.json, scripts and a lockfile', es: 'package.json, scripts y un archivo de bloqueo' },
      },
    ],
  },
  {
    id: 'M03',
    phase: 'A',
    baseline: ['04', '05', '06'],
    domain: 'tooling',
    title: { en: 'The compiler', es: 'El compilador' },
    summary: {
      en: 'What does the compiler actually do with your file, and how strict should it be? You set its options, and see what\'s left of your code afterwards.',
      es: '¿Qué hace en realidad el compilador con tu archivo, y cómo de estricto debe ser? Ajustas sus opciones y ves qué queda después de tu código.',
    },
    lessons: [
      {
        id: 'M03.L1',
        authored: true,
        title: { en: 'tsconfig and strictness', es: 'tsconfig y rigor' },
      },
      {
        id: 'M03.L2',
        authored: true,
        title: { en: 'Compile, transpile and source maps', es: 'Compilar, transpilar y mapas de código' },
      },
      {
        id: 'M03.L3',
        authored: true,
        title: { en: 'ES modules and CommonJS', es: 'Módulos ES y CommonJS' },
      },
    ],
  },
  {
    id: 'M04',
    phase: 'A',
    baseline: ['07'],
    domain: 'tooling',
    title: { en: 'Diagnostics, tests, Git', es: 'Diagnóstico, pruebas, Git' },
    summary: {
      en: 'An error message looks like a wall, but it tells you where to look. You read one, follow a program while it runs, write your first test and save the work in Git.',
      es: 'Un mensaje de error parece un muro, pero te dice dónde mirar. Lees uno, sigues un programa mientras se ejecuta, escribes tu primera prueba y guardas el trabajo en Git.',
    },
    lessons: [
      {
        id: 'M04.L1',
        authored: true,
        title: { en: 'Read a diagnostic and debug', es: 'Leer un diagnóstico y depurar' },
      },
      {
        id: 'M04.L2',
        authored: true,
        title: { en: 'A first test and a small commit', es: 'Una primera prueba y un commit pequeño' },
      },
    ],
  },
  {
    id: 'M05',
    phase: 'B',
    baseline: ['additions: JavaScript runtime'],
    domain: 'tooling',
    title: { en: 'JavaScript runtime semantics', es: 'Semántica del tiempo de ejecución de JavaScript' },
    summary: {
      en: '0.1 + 0.2 isn\'t quite 0.3 on a computer, and with money that matters. You find out what values really do when the program runs, and how to count money without losing any.',
      es: 'En un ordenador, 0.1 + 0.2 no es exactamente 0.3, y con dinero eso importa. Descubres qué hacen de verdad los valores en ejecución y cómo contar dinero sin perder nada.',
    },
    lessons: [
      {
        id: 'M05.L1',
        authored: true,
        title: { en: 'Equality and money at runtime', es: 'Igualdad y dinero en ejecución' },
      },
      {
        id: 'M05.L2',
        authored: true,
        title: { en: 'Closures and lazy sequences', es: 'Clausuras y secuencias perezosas' },
      },
    ],
  },
  {
    id: 'M06',
    phase: 'C',
    baseline: ['08'],
    domain: 'mathematics',
    title: { en: 'Values, types, sets', es: 'Valores, tipos, conjuntos' },
    summary: {
      en: 'What does a type actually say? It says which values are allowed, so it\'s a set. That one idea also explains the strange ones: `unknown`, `any`, `void` and `never`.',
      es: '¿Qué dice en realidad un tipo? Dice qué valores están permitidos, así que es un conjunto. Esa sola idea explica también los raros: `unknown`, `any`, `void` y `never`.',
    },
    lessons: [
      {
        id: 'M06.L1',
        authored: true,
        title: { en: 'A type is a set of values', es: 'Un tipo es un conjunto de valores' },
      },
      {
        id: 'M06.L2',
        authored: true,
        title: { en: 'Data from outside: unknown, any and never', es: 'Datos de fuera: unknown, any y never' },
      },
    ],
  },
  {
    id: 'M07',
    phase: 'C',
    baseline: ['09'],
    domain: 'mathematics',
    title: { en: 'Morphisms', es: 'Morfismos' },
    summary: {
      en: 'A function is an arrow: it starts at one set and arrives at another. Its first line is a promise, and you learn to notice when a function doesn\'t keep it.',
      es: 'Una función es una flecha: sale de un conjunto y llega a otro. Su primera línea es una promesa, y aprendes a notar cuándo una función no la cumple.',
    },
    lessons: [
      {
        id: 'M07.L1',
        authored: true,
        title: { en: 'Functions as arrows with a domain and a codomain', es: 'Funciones como flechas con dominio y codominio' },
      },
      {
        id: 'M07.L2',
        authored: true,
        title: { en: 'Function types and total functions', es: 'Tipos de función y funciones totales' },
      },
    ],
  },
  {
    id: 'M08',
    phase: 'C',
    baseline: ['10', '11'],
    domain: 'category-theory',
    title: { en: 'Identity and composition', es: 'Identidad y composición' },
    summary: {
      en: 'Two small steps make one bigger step. That\'s composition, the idea that carries the whole course. You also meet the step that does nothing, and test the laws of both.',
      es: 'Dos pasos pequeños forman uno más grande. Eso es la composición, la idea que sostiene todo el curso. Conoces también el paso que no hace nada, y pruebas las leyes de ambos.',
    },
    lessons: [
      {
        id: 'M08.L1',
        authored: true,
        title: { en: 'Composition and identity', es: 'Composición e identidad' },
      },
      {
        id: 'M08.L2',
        authored: true,
        title: { en: 'Laws and tests', es: 'Leyes y pruebas' },
      },
    ],
  },
  {
    id: 'M09',
    phase: 'C',
    baseline: ['12', '13'],
    domain: 'mathematics',
    title: { en: 'Logic and predicates', es: 'Lógica y predicados' },
    summary: {
      en: '"Not old enough or not here long enough": is that the same as "not both"? You work it out with truth tables, and then write yes-or-no questions that the compiler understands too.',
      es: '«No tiene la edad o no lleva bastante tiempo»: ¿es lo mismo que «no cumple las dos cosas»? Lo averiguas con tablas de verdad y luego escribes preguntas de sí o no que también entiende el compilador.',
    },
    lessons: [
      {
        id: 'M09.L1',
        authored: true,
        title: { en: 'Propositions and Boolean expressions', es: 'Proposiciones y expresiones booleanas' },
      },
      {
        id: 'M09.L2',
        authored: true,
        title: { en: 'Predicates, quantifiers and guards', es: 'Predicados, cuantificadores y guardas' },
      },
    ],
  },
  {
    id: 'M10',
    phase: 'D',
    baseline: ['14'],
    domain: 'types',
    title: { en: 'Products', es: 'Productos' },
    summary: {
      en: 'A person has a name and a salary and a start date. Whenever you say "and", you\'re building a product. You also learn what to do with a field that may be missing.',
      es: 'Una persona tiene un nombre y un salario y una fecha de alta. Cuando dices «y», estás construyendo un producto. Aprendes también qué hacer con un campo que puede faltar.',
    },
    lessons: [
      {
        id: 'M10.L1',
        authored: true,
        title: { en: 'Products, records and tuples', es: 'Productos, registros y tuplas' },
      },
      {
        id: 'M10.L2',
        authored: true,
        title: { en: 'Optional and readonly records', es: 'Registros opcionales y de solo lectura' },
      },
    ],
  },
  {
    id: 'M11',
    phase: 'D',
    baseline: ['15', '23'],
    domain: 'types',
    title: { en: 'Sums', es: 'Sumas' },
    summary: {
      en: 'A payment is approved or refused, never both. Whenever you say "or", you\'re building a sum. And if you forget a case, the compiler tells you.',
      es: 'Un pago está aprobado o rechazado, nunca las dos cosas. Cuando dices «o», estás construyendo una suma. Y si olvidas un caso, el compilador te avisa.',
    },
    lessons: [
      {
        id: 'M11.L1',
        authored: true,
        title: { en: 'Literal types and tags', es: 'Tipos literales y etiquetas' },
      },
      {
        id: 'M11.L2',
        authored: true,
        title: { en: 'Coproducts and discriminated unions', es: 'Coproductos y uniones discriminadas' },
      },
    ],
  },
  {
    id: 'M12',
    phase: 'D',
    baseline: ['16'],
    domain: 'types',
    title: { en: 'Initial and terminal objects', es: 'Objetos inicial y terminal' },
    summary: {
      en: 'One type has no values at all, and another has exactly one. They look useless, but they\'re the zero and the one of this algebra, and you\'ll need them everywhere.',
      es: 'Un tipo no tiene ningún valor y otro tiene exactamente uno. Parecen inútiles, pero son el cero y el uno de esta álgebra, y te harán falta en todas partes.',
    },
    lessons: [
      {
        id: 'M12.L1',
        authored: true,
        title: { en: 'Initial and terminal objects', es: 'Objetos inicial y terminal' },
      },
      {
        id: 'M12.L2',
        authored: true,
        title: { en: 'Never, void and unit', es: 'Never, void y unidad' },
      },
    ],
  },
  {
    id: 'M13',
    phase: 'D',
    baseline: ['17'],
    domain: 'types',
    title: { en: 'Exponential objects', es: 'Objetos exponenciales' },
    summary: {
      en: 'A function can be a value too: you can store it, hand it over and get it back. Then you can give it one input today and the other one tomorrow.',
      es: 'Una función también puede ser un valor: puedes guardarla, entregarla y recibirla. Y entonces puedes darle una entrada hoy y la otra mañana.',
    },
    lessons: [
      {
        id: 'M13.L1',
        authored: true,
        title: { en: 'Function types and exponential objects', es: 'Tipos de función y objetos exponenciales' },
      },
      {
        id: 'M13.L2',
        authored: true,
        title: { en: 'Currying and partial application', es: 'Currificación y aplicación parcial' },
      },
    ],
  },
  {
    id: 'M14',
    phase: 'D',
    baseline: ['18', '19'],
    domain: 'category-theory',
    title: { en: 'Universal properties and isomorphisms', es: 'Propiedades universales e isomorfismos' },
    summary: {
      en: 'Two people store the same data in different ways. Who\'s right? Perhaps both. You learn to show that two shapes hold the same information, and why some constructions are the only possible ones.',
      es: 'Dos personas guardan los mismos datos de formas distintas. ¿Quién tiene razón? Quizá las dos. Aprendes a mostrar que dos formas guardan la misma información y por qué algunas construcciones son las únicas posibles.',
    },
    lessons: [
      {
        id: 'M14.L1',
        authored: true,
        title: { en: 'Cartesian closed categories', es: 'Categorías cerradas cartesianas' },
      },
      {
        id: 'M14.L2',
        authored: true,
        title: { en: 'Isomorphisms and equivalent representations', es: 'Isomorfismos y representaciones equivalentes' },
      },
    ],
  },
  {
    id: 'M15',
    phase: 'E',
    baseline: ['20', '21', '22'],
    domain: 'types',
    title: { en: 'Structural typing, inference, narrowing', es: 'Tipado estructural, inferencia, estrechamiento' },
    summary: {
      en: 'TypeScript doesn\'t ask what your type is called, but what\'s in it. You use that to ask for less, and you see how the compiler learns from your own checks.',
      es: 'TypeScript no pregunta cómo se llama tu tipo, sino qué hay dentro. Lo aprovechas para pedir menos, y ves cómo el compilador aprende de tus propias comprobaciones.',
    },
    lessons: [
      {
        id: 'M15.L1',
        authored: true,
        title: { en: 'Ask only for the fields that the rule reads', es: 'Pide solo los campos que lee la regla' },
      },
      {
        id: 'M15.L2',
        authored: true,
        title: { en: 'Let the compiler follow your check', es: 'Deja que el compilador siga tu comprobación' },
      },
    ],
  },
  {
    id: 'M16',
    phase: 'E',
    baseline: ['24', '25'],
    domain: 'types',
    title: { en: 'Unions, intersections, interfaces', es: 'Uniones, intersecciones, interfaces' },
    summary: {
      en: '"Either this or that" and "this and that as well" are both easy to write. What happens when the two parts contradict each other is less obvious, so you look at exactly that.',
      es: '«Esto o aquello» y «esto y además aquello» se escriben con facilidad. Qué pasa cuando las dos partes se contradicen ya no es tan evidente, así que miras justo eso.',
    },
    lessons: [
      {
        id: 'M16.L1',
        authored: true,
        title: { en: 'Say "or" and "and" in a type', es: 'Di «o» e «y» en un tipo' },
      },
      {
        id: 'M16.L2',
        authored: true,
        title: { en: 'Extend a record without a silent conflict', es: 'Extiende un registro sin un conflicto silencioso' },
      },
    ],
  },
  {
    id: 'M17',
    phase: 'E',
    baseline: ['26'],
    domain: 'types',
    title: { en: 'Generics', es: 'Genéricos' },
    summary: {
      en: 'You\'ve written the same function three times, for three types? Then write it once, with a blank for the type. You also learn to say what has to fit in the blank.',
      es: '¿Has escrito la misma función tres veces, para tres tipos? Entonces escríbela una vez, con un hueco para el tipo. Aprendes también a decir qué tiene que caber en el hueco.',
    },
    lessons: [
      {
        id: 'M17.L1',
        authored: true,
        title: { en: 'One algorithm for many types', es: 'Un algoritmo para muchos tipos' },
      },
      {
        id: 'M17.L2',
        authored: true,
        title: { en: 'Constraints, keys and default types', es: 'Restricciones, claves y tipos por defecto' },
      },
    ],
  },
  {
    id: 'M18',
    phase: 'E',
    baseline: ['27'],
    domain: 'types',
    title: { en: 'Variance', es: 'Varianza' },
    summary: {
      en: 'A check for everybody also works for a small group. The other way round, it doesn\'t. You learn which direction is safe, and where the compiler looks the other way.',
      es: 'Una comprobación para todo el mundo sirve también para un grupo pequeño. Al revés, no. Aprendes qué dirección es segura y dónde el compilador mira hacia otro lado.',
    },
    lessons: [
      {
        id: 'M18.L1',
        authored: true,
        title: { en: 'Reuse a check for a smaller group', es: 'Reutiliza una comprobación en un grupo más pequeño' },
      },
      {
        id: 'M18.L2',
        authored: true,
        title: { en: 'Find the errors that the compiler permits', es: 'Encuentra los errores que permite el compilador' },
      },
    ],
  },
  {
    id: 'M19',
    phase: 'E',
    baseline: ['28', '29'],
    domain: 'types',
    title: { en: 'Keys and mapped types', es: 'Claves y tipos mapeados' },
    summary: {
      en: 'Every new field means changes in five places, and you\'ll forget one of them. So let the compiler work out the other types from the first.',
      es: 'Cada campo nuevo obliga a cambiar cinco sitios, y alguno se te olvidará. Así que deja que el compilador calcule los demás tipos a partir del primero.',
    },
    lessons: [
      {
        id: 'M19.L1',
        authored: true,
        title: { en: 'Correct one field with the correct type', es: 'Corrige un campo con el tipo correcto' },
      },
      {
        id: 'M19.L2',
        authored: true,
        title: { en: 'Make one table from each record type', es: 'Crea una tabla a partir de cada tipo de registro' },
      },
    ],
  },
  {
    id: 'M20',
    phase: 'E',
    baseline: ['30', '31', '32', '33'],
    domain: 'types',
    title: { en: 'Conditional types', es: 'Tipos condicionales' },
    summary: {
      en: 'A type can ask a question too: "if it\'s this event, then those data". You use that to bring each event to its own function, and to work out names that have to match.',
      es: 'Un tipo también puede hacer una pregunta: «si es este evento, entonces esos datos». Lo usas para llevar cada evento a su propia función y para calcular nombres que tienen que coincidir.',
    },
    lessons: [
      {
        id: 'M20.L1',
        authored: true,
        title: { en: 'Give each event to its own function', es: 'Da cada evento a su propia función' },
      },
      {
        id: 'M20.L2',
        authored: true,
        title: { en: 'Calculate the names of the columns', es: 'Calcula los nombres de las columnas' },
      },
    ],
  },
  {
    id: 'M21',
    phase: 'E',
    baseline: ['34', '35', '36', '37', '38', '39'],
    domain: 'types',
    title: { en: 'Recursive, utility, branded, HKT', es: 'Recursivos, utilidad, marcados, HKT' },
    summary: {
      en: 'A company owns companies that own companies. And 12 can be months or years. You give both problems to the type, so that nobody has to remember them.',
      es: 'Una empresa tiene empresas que tienen empresas. Y 12 pueden ser meses o años. Le das los dos problemas al tipo, para que nadie tenga que acordarse de ellos.',
    },
    lessons: [
      {
        id: 'M21.L1',
        authored: true,
        title: { en: 'Add the companies of a group', es: 'Suma las empresas de un grupo' },
      },
      {
        id: 'M21.L2',
        authored: true,
        title: { en: 'Do not mix a month and a year', es: 'No mezcles un mes y un año' },
      },
    ],
  },
  {
    id: 'M22',
    phase: 'F',
    baseline: ['40', '41'],
    domain: 'category-theory',
    title: { en: 'Semigroups and monoids', es: 'Semigrupos y monoides' },
    summary: {
      en: 'Three people each add up part of a list. When may you simply add their results, and what does somebody with an empty list hand in?',
      es: 'Tres personas suman cada una un trozo de una lista. ¿Cuándo puedes sumar sin más sus resultados, y qué entrega quien tiene una lista vacía?',
    },
    lessons: [
      {
        id: 'M22.L1',
        authored: true,
        title: { en: 'Combine partial results: associativity', es: 'Combinar resultados parciales: asociatividad' },
      },
      {
        id: 'M22.L2',
        authored: true,
        title: { en: 'Monoids: an identity for the empty case', es: 'Monoides: una identidad para el caso vacío' },
      },
    ],
  },
  {
    id: 'M23',
    phase: 'F',
    baseline: ['42', '43', '44'],
    domain: 'category-theory',
    title: { en: 'Functors', es: 'Funtores' },
    summary: {
      en: 'You have a rule for one salary and a whole list of them, or perhaps none. You learn to take the rule inside without touching the box around it.',
      es: 'Tienes una regla para un salario y una lista entera de salarios, o quizá ninguno. Aprendes a llevar la regla adentro sin tocar la caja que los rodea.',
    },
    lessons: [
      {
        id: 'M23.L1',
        authored: true,
        title: { en: 'Map a rule over a structure', es: 'Aplicar una regla sobre una estructura' },
      },
      {
        id: 'M23.L2',
        authored: true,
        title: { en: 'Two directions: bimap and contramap', es: 'Dos direcciones: bimap y contramap' },
      },
    ],
  },
  {
    id: 'M24',
    phase: 'F',
    baseline: ['45'],
    domain: 'category-theory',
    title: { en: 'Natural transformations', es: 'Transformaciones naturales' },
    summary: {
      en: 'Take the first of the list, and then convert it. Or convert everything first, and then take the first. Does it matter? For some functions it never does, and you find out why.',
      es: 'Tomas el primero de la lista y después lo conviertes. O lo conviertes todo y después tomas el primero. ¿Importa? Con algunas funciones no importa nunca, y averiguas por qué.',
    },
    lessons: [
      {
        id: 'M24.L1',
        authored: true,
        title: { en: 'Change the structure, keep the values', es: 'Cambiar la estructura y conservar los valores' },
      },
      {
        id: 'M24.L2',
        authored: true,
        title: { en: 'Naturality squares: when two orders agree', es: 'Cuadrados de naturalidad: cuándo coinciden dos órdenes' },
      },
    ],
  },
  {
    id: 'M25',
    phase: 'F',
    baseline: ['46'],
    domain: 'category-theory',
    title: { en: 'Applicative', es: 'Aplicativo' },
    summary: {
      en: 'A form that shows you only one error at a time is maddening. If the fields don\'t depend on each other, you can check them all and report everything at once.',
      es: 'Un formulario que te enseña los errores de uno en uno desespera. Si los campos no dependen unos de otros, puedes comprobarlos todos y avisar de todo a la vez.',
    },
    lessons: [
      {
        id: 'M25.L1',
        authored: true,
        title: { en: 'Join values that do not depend on each other', es: 'Une valores que no dependen entre sí' },
      },
      {
        id: 'M25.L2',
        authored: true,
        title: { en: 'Show all the errors together', es: 'Muestra todos los errores juntos' },
      },
    ],
  },
  {
    id: 'M26',
    phase: 'F',
    baseline: ['47', '48'],
    domain: 'category-theory',
    title: { en: 'Monads and Kleisli', es: 'Mónadas y Kleisli' },
    summary: {
      en: 'Find the person, then their plan, then the rate, and each step can go wrong. You learn to chain such steps without writing the same `if` after each one.',
      es: 'Busca a la persona, después su plan, después el porcentaje, y cada paso puede fallar. Aprendes a encadenar pasos así sin escribir el mismo `if` después de cada uno.',
    },
    lessons: [
      {
        id: 'M26.L1',
        authored: true,
        title: { en: 'Steps that can fail, one after another', es: 'Pasos que pueden fallar, uno tras otro' },
      },
      {
        id: 'M26.L2',
        authored: true,
        title: { en: 'Compose rules that can fail', es: 'Componer reglas que pueden fallar' },
      },
    ],
  },
  {
    id: 'M27',
    phase: 'F',
    baseline: ['49'],
    domain: 'category-theory',
    title: { en: 'Comonads', es: 'Comónadas' },
    summary: {
      en: 'What was the average of the last three months, for every month? For that, a rule has to see its neighbors. You\'ll rarely need this idea, but here it fits perfectly.',
      es: '¿Cuál fue la media de los tres últimos meses, en cada mes? Para eso, una regla tiene que ver a sus vecinos. Pocas veces necesitarás esta idea, pero aquí encaja de maravilla.',
    },
    lessons: [
      {
        id: 'M27.L1',
        authored: true,
        title: { en: 'Calculate a value from its neighbors', es: 'Calcula un valor a partir de sus vecinos' },
      },
      {
        id: 'M27.L2',
        authored: true,
        title: { en: 'Compose two rules that look at neighbors', es: 'Compón dos reglas que miran a los vecinos' },
      },
    ],
  },
  {
    id: 'M28',
    phase: 'F',
    baseline: ['50', '51'],
    domain: 'category-theory',
    title: { en: 'Foldable and Traversable', es: 'Plegables y Recorribles' },
    summary: {
      en: 'Adding up, counting, finding the largest: the walk through the data is always the same. So you write it once. Then you walk again, this time with steps that can fail.',
      es: 'Sumar, contar, buscar el mayor: el recorrido por los datos es siempre el mismo. Así que lo escribes una vez. Después lo recorres de nuevo, esta vez con pasos que pueden fallar.',
    },
    lessons: [
      {
        id: 'M28.L1',
        authored: true,
        title: { en: 'Separate the walk from the calculation', es: 'Separa el recorrido del cálculo' },
      },
      {
        id: 'M28.L2',
        authored: true,
        title: { en: 'Turn a list of results into one result', es: 'Convierte una lista de resultados en un resultado' },
      },
    ],
  },
  {
    id: 'M29',
    phase: 'F',
    baseline: ['52', '53', '54'],
    domain: 'category-theory',
    title: { en: 'Recursion schemes', es: 'Esquemas de recursión' },
    summary: {
      en: 'One formula can be calculated, printed or checked. You describe it once and give it several meanings. And you see when an ordinary recursive function would be the better choice.',
      es: 'Una fórmula se puede calcular, escribir o comprobar. La describes una vez y le das varios significados. Y ves cuándo sería mejor una función recursiva normal.',
    },
    lessons: [
      {
        id: 'M29.L1',
        authored: true,
        title: { en: 'Give one formula many meanings', es: 'Da muchos significados a una fórmula' },
      },
      {
        id: 'M29.L2',
        authored: true,
        title: { en: 'Build a payment plan from a debt', es: 'Crea un plan de pagos a partir de una deuda' },
      },
    ],
  },
  {
    id: 'M30',
    phase: 'F',
    baseline: ['55', '56', '57'],
    domain: 'category-theory',
    title: { en: 'Adjunctions, Yoneda, profunctors', es: 'Adjunciones, Yoneda, profuntores' },
    summary: {
      en: 'Three abstract ideas with frightening names. Each one answers a practical question: may I rewrite this code like that, or does something change?',
      es: 'Tres ideas abstractas con nombres que asustan. Cada una responde a una pregunta práctica: ¿puedo reescribir este código así, o cambia algo?',
    },
    lessons: [
      {
        id: 'M30.L1',
        authored: true,
        title: { en: 'Join partial reports without an error', es: 'Une informes parciales sin errores' },
      },
      {
        id: 'M30.L2',
        authored: true,
        title: { en: 'Do three steps in one pass', es: 'Haz tres pasos en un recorrido' },
      },
    ],
  },
  {
    id: 'M31',
    phase: 'F',
    baseline: ['58'],
    domain: 'category-theory',
    title: { en: 'Optics', es: 'Ópticas' },
    summary: {
      en: 'Changing a street name deep inside a record shouldn\'t need ten lines of copying. You build small tools that look at one spot and change only that.',
      es: 'Cambiar el nombre de una calle en lo más hondo de un registro no debería costar diez líneas de copias. Construyes pequeñas herramientas que miran un punto y cambian solo ese.',
    },
    lessons: [
      {
        id: 'M31.L1',
        authored: true,
        title: { en: 'Change one deep field', es: 'Cambia un campo profundo' },
      },
      {
        id: 'M31.L2',
        authored: true,
        title: { en: 'Change only the payments that match', es: 'Cambia solo los pagos que coinciden' },
      },
    ],
  },
  {
    id: 'M32',
    phase: 'F',
    baseline: ['59'],
    domain: 'category-theory',
    title: { en: 'Monad transformers', es: 'Transformadores de mónadas' },
    summary: {
      en: 'Your steps can fail, and you want to keep a record as well. What\'s left of the record after a failure? That depends on which one you put on the outside.',
      es: 'Tus pasos pueden fallar, y además quieres guardar un registro. ¿Qué queda del registro después de un fallo? Depende de cuál pongas por fuera.',
    },
    lessons: [
      {
        id: 'M32.L1',
        authored: true,
        title: { en: 'Search and keep a record', es: 'Busca y guarda un registro' },
      },
      {
        id: 'M32.L2',
        authored: true,
        title: { en: 'Decide what stays after a failure', es: 'Decide qué queda después de un fallo' },
      },
    ],
  },
  {
    id: 'M33',
    phase: 'G',
    baseline: ['60', '61'],
    domain: 'requirements',
    title: { en: 'Controlled language and annotation', es: 'Lenguaje controlado y anotación' },
    summary: {
      en: '"Members over 65 with five years\' service." Two people read that and build two different programs. You learn to write a rule so that it can only be read in one way.',
      es: '«Miembros mayores de 65 con cinco años de servicio». Dos personas lo leen y construyen dos programas distintos. Aprendes a escribir una regla que solo se puede leer de una manera.',
    },
    lessons: [
      {
        id: 'M33.L1',
        authored: true,
        title: { en: 'Write a rule with one meaning', es: 'Escribe una regla con un solo significado' },
      },
      {
        id: 'M33.L2',
        authored: true,
        title: { en: 'Connect the words of a rule to the code', es: 'Conecta las palabras de una regla con el código' },
      },
    ],
  },
  {
    id: 'M34',
    phase: 'G',
    baseline: ['62', '63', '64'],
    domain: 'requirements',
    title: { en: 'Specification and diagrams', es: 'Especificación y diagramas' },
    summary: {
      en: 'First say what has to be true, and leave open how it\'s done. Then draw two ways to the same result, and say honestly whether you\'ve proved that they agree or only tried a few cases.',
      es: 'Primero di qué tiene que ser verdad y deja abierto cómo se hace. Después dibuja dos caminos al mismo resultado, y di con sinceridad si has demostrado que coinciden o solo has probado unos casos.',
    },
    lessons: [
      {
        id: 'M34.L1',
        authored: true,
        title: { en: 'Say what, and not how', es: 'Di qué, y no cómo' },
      },
      {
        id: 'M34.L2',
        authored: true,
        title: { en: 'Compare two paths with one result', es: 'Compara dos caminos con un resultado' },
      },
    ],
  },
  {
    id: 'M35',
    phase: 'G',
    baseline: ['65', '66', '67'],
    domain: 'databases',
    title: { en: 'Limits, colimits, pullbacks', es: 'Límites, colímites, retrocesos' },
    summary: {
      en: 'You join two lists and suddenly have more rows than before. Where do they come from? You compare the mathematical join with the one in SQL, with its duplicates and missing values.',
      es: 'Unes dos listas y de pronto tienes más filas que antes. ¿De dónde salen? Comparas la unión matemática con el join de SQL, con sus repetidos y sus valores ausentes.',
    },
    lessons: [
      {
        id: 'M35.L1',
        authored: true,
        title: { en: 'Keep only the results that agree', es: 'Conserva solo los resultados que coinciden' },
      },
      {
        id: 'M35.L2',
        authored: true,
        title: { en: 'Join two lists with a common key', es: 'Une dos listas con una clave común' },
      },
    ],
  },
  {
    id: 'M36',
    phase: 'G',
    baseline: ['68', '69', '70'],
    domain: 'requirements',
    title: { en: 'Invariants, algebraic modeling, state machines', es: 'Invariantes, modelado algebraico, máquinas de estado' },
    summary: {
      en: 'A payment that has been paid and cancelled at the same time shouldn\'t exist. So you build the data in such a way that nobody can even write it down.',
      es: 'Un pago que está pagado y cancelado a la vez no debería existir. Así que construyes los datos de tal manera que nadie pueda ni escribirlo.',
    },
    lessons: [
      {
        id: 'M36.L1',
        authored: true,
        title: { en: 'Keep one fact always true', es: 'Mantén un hecho siempre verdadero' },
      },
      {
        id: 'M36.L2',
        authored: true,
        title: { en: 'Permit only the correct next step', es: 'Permite solo el siguiente paso correcto' },
      },
    ],
  },
  {
    id: 'M37',
    phase: 'G',
    baseline: ['71', '72'],
    domain: 'requirements',
    title: { en: 'Traceability and spec-to-code', es: 'Trazabilidad y especificación a código' },
    summary: {
      en: 'The rule has changed. Which code and which tests does that affect? If each requirement has a number that you find again everywhere, that\'s a question of seconds.',
      es: 'La regla ha cambiado. ¿A qué código y a qué pruebas afecta? Si cada requisito tiene un número que vuelves a encontrar en todas partes, es cuestión de segundos.',
    },
    lessons: [
      {
        id: 'M37.L1',
        authored: true,
        title: { en: 'Connect each requirement to a test', es: 'Conecta cada requisito con una prueba' },
      },
      {
        id: 'M37.L2',
        authored: true,
        title: { en: 'Go from a rule to a decision table', es: 'Pasa de una regla a una tabla de decisión' },
      },
    ],
  },
  {
    id: 'M38',
    phase: 'H',
    baseline: ['73'],
    domain: 'production',
    title: { en: 'Functional error handling', es: 'Manejo funcional de errores' },
    summary: {
      en: 'An exception comes out of nowhere, and the type hadn\'t said a word about it. You put failures into the answer, and sort them by who has to do something about them.',
      es: 'Una excepción sale de la nada, y el tipo no había dicho ni palabra. Pones los fallos en la respuesta y los ordenas según quién tiene que hacer algo.',
    },
    lessons: [
      {
        id: 'M38.L1',
        authored: true,
        title: { en: 'Show a failure in the type', es: 'Muestra un fallo en el tipo' },
      },
      {
        id: 'M38.L2',
        authored: true,
        title: { en: 'Decide who must act after a failure', es: 'Decide quién debe actuar después de un fallo' },
      },
    ],
  },
  {
    id: 'M39',
    phase: 'H',
    baseline: ['74'],
    domain: 'production',
    title: { en: 'Async and concurrency', es: 'Asincronía y concurrencia' },
    summary: {
      en: 'Answers from outside take time, and some never come. You learn to wait without standing still, to give up in good order, and to ask a few at once but not all of them.',
      es: 'Las respuestas de fuera tardan, y algunas no llegan nunca. Aprendes a esperar sin quedarte parado, a desistir con orden y a preguntar a unos cuantos a la vez, pero no a todos.',
    },
    lessons: [
      {
        id: 'M39.L1',
        authored: true,
        title: { en: 'Wait for an answer, and stop waiting', es: 'Espera una respuesta y deja de esperar' },
      },
      {
        id: 'M39.L2',
        authored: true,
        title: { en: 'Ask a few at the same time', es: 'Pregunta a unos pocos al mismo tiempo' },
      },
    ],
  },
  {
    id: 'M40',
    phase: 'H',
    baseline: ['75', '76', '77'],
    domain: 'production',
    title: { en: 'DI, immutability, validation', es: 'Inyección, inmutabilidad, validación' },
    summary: {
      en: 'A function that looks at the clock gives a different answer tomorrow, so how do you test it? You hand it the day. And whatever comes from outside gets checked at the door.',
      es: 'Una función que mira el reloj da mañana otra respuesta, así que ¿cómo la pruebas? Le entregas el día. Y lo que viene de fuera se comprueba en la puerta.',
    },
    lessons: [
      {
        id: 'M40.L1',
        authored: true,
        title: { en: 'Give the day to the function', es: 'Da el día a la función' },
      },
      {
        id: 'M40.L2',
        authored: true,
        title: { en: 'Check the data at the door', es: 'Comprueba los datos en la puerta' },
      },
    ],
  },
  {
    id: 'M41',
    phase: 'H',
    baseline: ['78', '79'],
    domain: 'production',
    title: { en: 'Property tests and law verification', es: 'Pruebas de propiedades y verificación de leyes' },
    summary: {
      en: 'You test the cases that you think of. The mistake is in one that you don\'t. So let the computer invent hundreds of cases and show you the smallest one that breaks your code.',
      es: 'Pruebas los casos que se te ocurren. El error está en uno que no se te ocurre. Así que deja que el ordenador invente cientos de casos y te enseñe el más pequeño que rompe tu código.',
    },
    lessons: [
      {
        id: 'M41.L1',
        authored: true,
        title: { en: 'Let the computer look for the mistake', es: 'Deja que el ordenador busque el error' },
      },
      {
        id: 'M41.L2',
        authored: true,
        title: { en: 'Check a law for each case', es: 'Comprueba una ley con cada caso' },
      },
    ],
  },
  {
    id: 'M42',
    phase: 'H',
    baseline: ['80', '81'],
    domain: 'production',
    title: { en: 'OO interop and architecture', es: 'Interoperabilidad OO y arquitectura' },
    summary: {
      en: 'A lot of code out there uses classes, and you\'ll have to work with it. You learn to get along with them, and to keep the calculation in the middle, away from everything that can go wrong outside.',
      es: 'Ahí fuera hay mucho código con clases, y tendrás que trabajar con él. Aprendes a llevarte bien con ellas y a dejar el cálculo en el centro, lejos de todo lo que puede fallar fuera.',
    },
    lessons: [
      {
        id: 'M42.L1',
        authored: true,
        title: { en: 'Work with a class', es: 'Trabaja con una clase' },
      },
      {
        id: 'M42.L2',
        authored: true,
        title: { en: 'Put the calculation in the center', es: 'Pon el cálculo en el centro' },
      },
    ],
  },
  {
    id: 'M43',
    phase: 'H',
    baseline: ['82', '83', '84'],
    domain: 'production',
    title: { en: 'Libraries, performance, packaging', es: 'Bibliotecas, rendimiento, empaquetado' },
    summary: {
      en: 'Which library should you take, if any? And how do you hand your code to others so that it doesn\'t get slower or break for them? You decide with measurements, not by feeling.',
      es: '¿Qué biblioteca eliges, si es que eliges alguna? ¿Y cómo entregas tu código a otros sin que se vuelva lento o se les rompa? Lo decides midiendo, no por intuición.',
    },
    lessons: [
      {
        id: 'M43.L1',
        authored: true,
        title: { en: 'Decide if you need a library', es: 'Decide si necesitas una biblioteca' },
      },
      {
        id: 'M43.L2',
        authored: true,
        title: { en: 'Give your code to other people', es: 'Da tu código a otras personas' },
      },
    ],
  },
];

const isWritten = (module: { readonly lessons?: readonly LessonRef[] }): boolean =>
  (module.lessons ?? []).some((lesson) => lesson.authored);

/** Each module needs the last written module before it. The chain skips the roadmap modules. */
export const COURSE_MODULES: readonly CourseModule[] = moduleSeeds.map((seed, index) => {
  const previous = moduleSeeds.slice(0, index).filter(isWritten).at(-1);
  const prerequisites = previous === undefined ? [] : [previous.id];
  return {
    id: seed.id,
    phase: seed.phase,
    baseline: seed.baseline,
    prerequisites,
    title: seed.title,
    summary: seed.summary,
    domain: seed.domain,
    lessons: seed.lessons ?? [],
  };
});

/**
 * C01 opens after M13 and M14. C02 opens after C01, C03 opens after C02, C04 opens after C03,
 * C05 opens after C04 and C06 chains after C05. The optional projects open after M13 and M14.
 *
 * C01 through C06 and all optional D01 through D06 have reviewed pilot assessments in
 * `apps/web/src/content/capstone-assessments.json` (ADR 0015 through ADR 0026). Every
 * capstone needs a reviewed definition in `assessment.ts` before its project can record a
 * pass.
 */
export const CAPSTONES: readonly Capstone[] = [
  { id: 'C01', title: { en: 'Pension eligibility and vesting engine', es: 'Motor de elegibilidad y consolidación de pensión' }, domain: 'pensions', required: true, baseline: ['85'], prerequisites: ['M13', 'M14'] },
  { id: 'C02', title: { en: 'Actuarial equivalence library', es: 'Biblioteca de equivalencia actuarial' }, domain: 'pensions', required: true, baseline: [], prerequisites: ['C01'] },
  { id: 'C03', title: { en: 'Participant data validation and reconciliation', es: 'Validación y conciliación de datos de participantes' }, domain: 'pensions', required: true, baseline: [], prerequisites: ['C02'] },
  { id: 'C04', title: { en: 'Benefit classification and weighting exercise', es: 'Ejercicio de clasificación y ponderación de beneficios' }, domain: 'pensions', required: true, baseline: [], prerequisites: ['C03'] },
  { id: 'C05', title: { en: 'Configurable business-rule engine', es: 'Motor configurable de reglas de negocio' }, domain: 'pensions', required: true, baseline: [], prerequisites: ['C04'] },
  { id: 'C06', title: { en: 'Complete offline actuarial SPA', es: 'Aplicación actuarial sin conexión' }, domain: 'pensions', required: true, baseline: [], prerequisites: ['C05'] },
  { id: 'D01', title: { en: 'Claims and reserve pipeline', es: 'Flujo de siniestros y reservas' }, domain: 'insurance', required: false, baseline: [], prerequisites: ['M13', 'M14'] },
  { id: 'D02', title: { en: 'Bond cash-flow and duration engine', es: 'Motor de flujos de bonos y duración' }, domain: 'finance', required: false, baseline: [], prerequisites: ['M13', 'M14'] },
  { id: 'D03', title: { en: 'Double-entry ledger balancing', es: 'Cuadre de libro diario por partida doble' }, domain: 'accounting', required: false, baseline: [], prerequisites: ['M13', 'M14'] },
  { id: 'D04', title: { en: 'Seeded simulation and regression', es: 'Simulación con semilla y regresión' }, domain: 'statistics', required: false, baseline: [], prerequisites: ['M13', 'M14'] },
  { id: 'D05', title: { en: 'Relational integrity engine', es: 'Motor de integridad relacional' }, domain: 'databases', required: false, baseline: [], prerequisites: ['M13', 'M14'] },
  { id: 'D06', title: { en: 'Dimensional mechanics and thermodynamics', es: 'Mecánica dimensional y termodinámica' }, domain: 'physics', required: false, baseline: [], prerequisites: ['M13', 'M14'] },
];

/** Maximum length of the written evidence stored with a capstone pass. */
export const CAPSTONE_EVIDENCE_MAX = 2000;

/** Ids of the lessons in one module that have a written body. */
export function authoredLessons(module: CourseModule): readonly string[] {
  return module.lessons.filter((lesson) => lesson.authored).map((lesson) => lesson.id);
}

/** The modules with at least one written lesson. Course completion counts only these modules. */
export function writtenModules(modules: readonly CourseModule[]): readonly CourseModule[] {
  return modules.filter(isWritten);
}

/**
 * Every module and capstone whose current mastery depends on one chapter. The chapter itself is
 * included. A chapter reset archives and clears exactly this set (AMD-012 §8, G32.11).
 */
export function chapterResetScope(
  modules: readonly CourseModule[],
  capstones: readonly Capstone[],
  chapterId: string,
): { readonly modules: readonly string[]; readonly capstones: readonly string[] } {
  const affectedModules = new Set<string>([chapterId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const module of modules) {
      if (
        !affectedModules.has(module.id) &&
        module.prerequisites.some((id) => affectedModules.has(id))
      ) {
        affectedModules.add(module.id);
        changed = true;
      }
    }
  }

  const affectedCapstones = new Set<string>();
  changed = true;
  while (changed) {
    changed = false;
    for (const capstone of capstones) {
      if (
        !affectedCapstones.has(capstone.id) &&
        capstone.prerequisites.some(
          (id) => affectedModules.has(id) || affectedCapstones.has(id),
        )
      ) {
        affectedCapstones.add(capstone.id);
        changed = true;
      }
    }
  }

  return {
    modules: modules.filter((module) => affectedModules.has(module.id)).map((module) => module.id),
    capstones: capstones
      .filter((capstone) => affectedCapstones.has(capstone.id))
      .map((capstone) => capstone.id),
  };
}

export const COURSE_REVISION = '2026.4';

/**
 * Older course revisions that still load, oldest first. `gated` lists the modules that got a new
 * prerequisite in the next revision. A learner who already has work in such a module keeps the
 * old rule for it: the migration adds the module to `waivedPrerequisites`.
 */
export const EARLIER_REVISIONS: readonly {
  readonly revision: string;
  readonly gated: readonly string[];
}[] = [
  { revision: '2026.1', gated: ['M13'] },
  // Version 1.1 adds M05, M06 and M07 before M08.
  { revision: '2026.2', gated: ['M08'] },
  // Version 1.2 adds M15 and M16 before M17, M18 to M21 before M22, and M25 before M26.
  { revision: '2026.3', gated: ['M17', 'M22', 'M26'] },
];

/**
 * Lessons that a later release added to a module that had an assessment before. An older pass of
 * the module stays valid without them. A new pass needs them.
 */
export const LESSONS_ADDED_LATER: readonly string[] = ['M08.L2'];
