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
    en: 'You can start a typed project, run its checks and read its errors.',
    es: 'Puedes empezar un proyecto tipado, ejecutar sus comprobaciones y leer sus errores.',
  },
  B: {
    en: 'You can say what a value does at run time, after the types are gone.',
    es: 'Puedes decir qué hace un valor en ejecución, cuando los tipos ya no están.',
  },
  C: {
    en: 'You can read a rule as sets, functions and predicates, and compose the functions.',
    es: 'Puedes leer una regla como conjuntos, funciones y predicados, y componer las funciones.',
  },
  D: {
    en: 'You can select a data shape that permits only the cases of the rule.',
    es: 'Puedes elegir una forma de datos que permite solo los casos de la regla.',
  },
  E: {
    en: 'You can make the compiler find a wrong use before the program runs.',
    es: 'Puedes hacer que el compilador encuentre un uso incorrecto antes de ejecutar el programa.',
  },
  F: {
    en: 'You can write a rule one time and use it for lists, missing values, errors and nested data.',
    es: 'Puedes escribir una regla una vez y usarla con listas, valores ausentes, errores y datos anidados.',
  },
  G: {
    en: 'You can turn prose into a model and connect each requirement to its code and its test.',
    es: 'Puedes convertir un texto en un modelo y conectar cada requisito con su código y su prueba.',
  },
  H: {
    en: 'You can put the rule in a program that handles failures, waits, input and other people.',
    es: 'Puedes poner la regla en un programa que trata fallos, esperas, entradas y a otras personas.',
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
      en: 'Paths, files, pipes, exit status and environment variables. Learn to read a command before you run it.',
      es: 'Rutas, archivos, tuberías, código de salida y variables de entorno. Aprende a leer un comando antes de ejecutarlo.',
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
      en: 'Node, npm, package.json, scripts, lockfiles and a project skeleton that another machine can rebuild.',
      es: 'Node, npm, package.json, scripts, archivos de bloqueo y un esqueleto de proyecto que otra máquina puede reconstruir.',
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
      en: 'tsconfig options, strictness, compile versus transpile, source maps, and ES modules against CommonJS.',
      es: 'Opciones de tsconfig, rigor, compilar frente a transpilar, mapas de código y módulos ES frente a CommonJS.',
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
      en: 'Read compiler errors, debug a running program, write the first test, and keep small Git commits.',
      es: 'Lee errores del compilador, depura un programa en ejecución, escribe la primera prueba y mantiene commits pequeños en Git.',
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
      en: 'Equality, coercion, NaN, scopes, closures, iterators, dates, JSON and numeric limits. Money and periods, done correctly.',
      es: 'Igualdad, coerción, NaN, ámbitos, clausuras, iteradores, fechas, JSON y límites numéricos. Dinero y periodos, bien hechos.',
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
      en: 'A type is a set of values. unknown, any, void and never sit at the edges of that idea.',
      es: 'Un tipo es un conjunto de valores. unknown, any, void y never están en los bordes de esa idea.',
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
      en: 'A typed function is an arrow from a domain to a codomain. The signature is a contract.',
      es: 'Una función tipada es una flecha de un dominio a un codominio. La firma es un contrato.',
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
      en: 'Identity, composition, associativity and unit laws. Tests of the laws.',
      es: 'Identidad, composición, asociatividad y leyes de unidad. Pruebas de las leyes.',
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
      en: 'Truth tables, De Morgan, quantifiers over finite data, and type guards as logic in the type system.',
      es: 'Tablas de verdad, De Morgan, cuantificadores sobre datos finitos y guardas de tipo como lógica en el sistema de tipos.',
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
      en: 'Records and tuples as products, plus optional and readonly records; a regular array is not a fixed binary product.',
      es: 'Registros y tuplas como productos, más registros opcionales y de solo lectura; un arreglo regular no es un producto binario fijo.',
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
      en: 'Literal types first, then discriminated unions, exhaustiveness and parse-don\u2019t-validate.',
      es: 'Primero tipos literales, luego uniones discriminadas, exhaustividad y validar-al-construir.',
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
      en: 'Unit as terminal, never as initial, and the difference between a type and a runtime event.',
      es: 'Unit como terminal, never como inicial y la diferencia entre un tipo y un evento en ejecución.',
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
      en: 'A function type is an exponential. Currying and partial application make that visible.',
      es: 'Un tipo de función es un exponencial. El currying y la aplicación parcial lo hacen visible.',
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
      en: 'Existence and uniqueness stated precisely, then used to prove two representations are the same.',
      es: 'Existencia y unicidad dichas con precisión, y luego usadas para probar que dos representaciones son la misma.',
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
      en: 'Why assignment compiles, how inference fills gaps, and how control flow narrows a union.',
      es: 'Por qué compila una asignación, cómo la inferencia llena huecos y cómo el flujo de control estrecha una unión.',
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
      en: 'The algebra of union and intersection, and how interfaces and aliases differ in practice.',
      es: 'El álgebra de la unión y la intersección, y en qué se diferencian interfaces y alias en la práctica.',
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
      en: 'Type parameters, constraints, defaults and inference sites. Reuse without leaking any.',
      es: 'Parámetros de tipo, restricciones, valores por defecto y sitios de inferencia. Reutiliza sin filtrar any.',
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
      en: 'Covariance, contravariance, invariance, and the soundness holes TypeScript accepts.',
      es: 'Covarianza, contravarianza, invarianza y los huecos de solidez que TypeScript acepta.',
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
      en: 'keyof, typeof, indexed access and mapped types turn a shape into another shape without repetition.',
      es: 'keyof, typeof, acceso por índice y tipos mapeados convierten una forma en otra sin repetición.',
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
      en: 'Conditional types, distribution, infer, and template literal types for names that must agree.',
      es: 'Tipos condicionales, distribución, infer y tipos literales de plantilla para nombres que deben coincidir.',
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
      en: 'Recursive types and their limits, utility types, branded types, type-level tests, and emulated HKT.',
      es: 'Tipos recursivos y sus límites, tipos de utilidad, tipos marcados, pruebas a nivel de tipo y HKT emulados.',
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
      en: 'One law at a time. Associativity, identity, and folding a list into one value.',
      es: 'Una ley a la vez. Asociatividad, identidad y plegar una lista en un valor.',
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
      en: 'Map over a context, check the two functor laws, and see bifunctors and contravariant functors.',
      es: 'Mapea sobre un contexto, verifica las dos leyes de funtor y conoce bifuntores y funtores contravariantes.',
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
      en: 'A function that works for every type parameter, and the square that must commute.',
      es: 'Una función que sirve para todo parámetro de tipo y el cuadrado que debe conmutar.',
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
      en: 'Combine independent computations and collect every error instead of stopping at the first.',
      es: 'Combina cálculos independientes y recoge todos los errores en vez de parar en el primero.',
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
      en: 'Sequencing that depends on a value, three laws, and composition of effectful arrows.',
      es: 'Secuenciar según un valor, tres leyes y composición de flechas con efecto.',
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
      en: 'The dual picture: a value with context. Useful for audit and period control, rare elsewhere.',
      es: 'La imagen dual: un valor con contexto. Útil para auditoría y control de periodos, raro en otros sitios.',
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
      en: 'Reduce to one value, or walk a structure while effects happen in a known order.',
      es: 'Reduce a un valor, o recorre una estructura mientras los efectos ocurren en un orden conocido.',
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
      en: 'F-algebras, catamorphisms, coalgebras and anamorphisms, and when plain recursion is better.',
      es: 'F-álgebras, catamorfismos, coálgebras y anamorfismos, y cuándo la recursión simple es mejor.',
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
      en: 'The three ideas that explain why a refactor is safe, kept short and tied to code.',
      es: 'Las tres ideas que explican por qué una refactorización es segura, breves y ligadas al código.',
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
      en: 'Lenses, prisms and traversals: read and update deep data without mutation.',
      es: 'Lentes, prismas y recorridos: lee y actualiza datos profundos sin mutación.',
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
      en: 'Stack effects, lift between layers, and see why the stack order changes behaviour.',
      es: 'Apila efectos, eleva entre capas y observa por qué el orden de la pila cambia el comportamiento.',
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
      en: 'Rewrite a business rule so it has one reading, then tag entities, conditions and ambiguity.',
      es: 'Reescribe una regla de negocio para que tenga una sola lectura y marca entidades, condiciones y ambigüedad.',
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
      en: 'Predicates and axioms, then a commutative diagram with stated assumptions and honest status.',
      es: 'Predicados y axiomas, luego un diagrama conmutativo con supuestos declarados y estado honesto.',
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
      en: 'Pullback against SQL join, with duplicate rows, nulls and bag semantics made explicit.',
      es: 'El retroceso frente al join de SQL, con filas duplicadas, nulos y semántica de bolsa explícitos.',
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
      en: 'Make illegal states unrepresentable, and write the invariants as tests, not comments.',
      es: 'Haz los estados ilegales irrepresentables y escribe los invariantes como pruebas, no como comentarios.',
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
      en: 'Requirement ID to type to function to test, with stale links marked instead of ignored.',
      es: 'Del identificador de requisito al tipo, la función y la prueba, marcando enlaces obsoletos en vez de ignorarlos.',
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
      en: 'Option, Result, Either, an error taxonomy, and unknown at the boundary.',
      es: 'Option, Result, Either, una taxonomía de errores y unknown en la frontera.',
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
      en: 'The event loop, Promise semantics, cancellation with AbortSignal, and bounded concurrency.',
      es: 'El bucle de eventos, la semántica de Promise, la cancelación con AbortSignal y la concurrencia acotada.',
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
      en: 'Ports and adapters, persistent structures, and schema checks at every external boundary.',
      es: 'Puertos y adaptadores, estructuras persistentes y validación de esquema en cada frontera externa.',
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
      en: 'Generators, shrinking, independent oracles, and seeds that make a failure reproducible.',
      es: 'Generadores, reducción, oráculos independientes y semillas que hacen reproducible un fallo.',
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
      en: 'Classes and decorators where they help, a functional core inside an imperative shell.',
      es: 'Clases y decoradores donde ayudan, un núcleo funcional dentro de una cáscara imperativa.',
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
      en: 'fp-ts and Effect as separate choices, complexity measurement, and shipping a typed package.',
      es: 'fp-ts y Effect como opciones separadas, medición de complejidad y publicación de un paquete tipado.',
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
