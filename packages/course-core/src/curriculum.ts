/**
 * Curriculum graph data. Pure data, no browser imports, no clock reads.
 *
 * Source: docs/CURRICULUM-COVERAGE.md (crosswalk of the 85 baseline modules).
 * Prerequisites are a straight chain, except that M13 starts the reviewed pilot band with no
 * module prerequisite because M01 to M12 have no reviewed assessment. M14 still requires M13.
 * Later content may add cross-links when an exercise needs one, and validateCurriculum rejects
 * a cycle.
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
        title: { en: 'Value equality and coercion', es: 'Igualdad de valores y coerción' },
      },
      {
        id: 'M05.L2',
        authored: true,
        title: { en: 'Closures, iterators and numeric limits', es: 'Clausuras, iteradores y límites numéricos' },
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
        title: { en: 'Types as sets of values', es: 'Tipos como conjuntos de valores' },
      },
      {
        id: 'M06.L2',
        authored: true,
        title: { en: 'unknown, any, void and never', es: 'unknown, any, void y never' },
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
        title: { en: 'Typed functions as morphisms', es: 'Funciones tipadas como morfismos' },
      },
      {
        id: 'M07.L2',
        authored: true,
        title: { en: 'Function types and function values', es: 'Tipos de función y valores de función' },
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
      en: 'Identity, composition, associativity and unit laws, with samples and tests.',
      es: 'Identidad, composición, asociatividad y leyes de unidad, con muestras y pruebas.',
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
        title: { en: 'Structural typing and assignability', es: 'Tipado estructural y asignabilidad' },
      },
      {
        id: 'M15.L2',
        authored: true,
        title: { en: 'Inference, contextual typing and narrowing', es: 'Inferencia, tipado contextual y estrechamiento' },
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
        title: { en: 'Union and intersection types', es: 'Tipos unión e intersección' },
      },
      {
        id: 'M16.L2',
        authored: true,
        title: { en: 'Interfaces, type aliases and declaration merging', es: 'Interfaces, alias de tipo y fusión de declaraciones' },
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
        title: { en: 'Generic types and inference', es: 'Tipos genéricos e inferencia' },
      },
      {
        id: 'M17.L2',
        authored: true,
        title: { en: 'Generic constraints and defaults', es: 'Restricciones y valores por defecto genéricos' },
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
        title: { en: 'Variance and function assignability', es: 'Varianza y asignabilidad de funciones' },
      },
      {
        id: 'M18.L2',
        authored: true,
        title: { en: 'Soundness limits', es: 'Límites de solidez' },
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
        title: { en: 'Keys and indexed access', es: 'Claves y acceso indexado' },
      },
      {
        id: 'M19.L2',
        authored: true,
        title: { en: 'Mapped types and key remapping', es: 'Tipos mapeados y remapeo de claves' },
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
        title: { en: 'Conditional types and distribution', es: 'Tipos condicionales y distribución' },
      },
      {
        id: 'M20.L2',
        authored: true,
        title: { en: 'Template literal types and inference', es: 'Tipos literales de plantilla e inferencia' },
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
        title: { en: 'Recursive and utility types', es: 'Tipos recursivos y de utilidad' },
      },
      {
        id: 'M21.L2',
        authored: true,
        title: { en: 'Branded types and higher-kinded emulation', es: 'Tipos de marca y emulación de tipos de orden superior' },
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
        title: { en: 'Semigroups and associative operations', es: 'Semigrupos y operaciones asociativas' },
      },
      {
        id: 'M22.L2',
        authored: true,
        title: { en: 'Monoids, identity and folding', es: 'Monoides, identidad y plegado' },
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
        title: { en: 'Functors and the functor laws', es: 'Funtores y las leyes de funtor' },
      },
      {
        id: 'M23.L2',
        authored: true,
        title: { en: 'Bifunctors and contravariant positions', es: 'Bifuntores y posiciones contravariantes' },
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
        title: { en: 'Natural transformations', es: 'Transformaciones naturales' },
      },
      {
        id: 'M24.L2',
        authored: true,
        title: { en: 'Naturality squares', es: 'Cuadrados de naturalidad' },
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
        title: { en: 'Applicative functors', es: 'Funtores aplicativos' },
      },
      {
        id: 'M25.L2',
        authored: true,
        title: { en: 'Independent validation', es: 'Validación independiente' },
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
        title: { en: 'Monads and their laws', es: 'Mónadas y sus leyes' },
      },
      {
        id: 'M26.L2',
        authored: true,
        title: { en: 'Kleisli composition', es: 'Composición de Kleisli' },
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
        title: { en: 'Comonads and context', es: 'Comónadas y contexto' },
      },
      {
        id: 'M27.L2',
        authored: true,
        title: { en: 'Cokleisli composition', es: 'Composición de cokleisli' },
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
        title: { en: 'Foldable structures and order', es: 'Estructuras plegables y orden' },
      },
      {
        id: 'M28.L2',
        authored: true,
        title: { en: 'Traversable structures and effects', es: 'Estructuras recorribles y efectos' },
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
        title: { en: 'F-algebras and catamorphisms', es: 'F-álgebras y catamorfismos' },
      },
      {
        id: 'M29.L2',
        authored: true,
        title: { en: 'Coalgebras and recursion schemes', es: 'Coálgebras y esquemas de recursión' },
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
        title: { en: 'Adjunctions and unit-counit pairs', es: 'Adjunciones y pares unidad-counidad' },
      },
      {
        id: 'M30.L2',
        authored: true,
        title: { en: 'Yoneda, representables and profunctors', es: 'Yoneda, representables y profuntores' },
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
        title: { en: 'Lenses and immutable updates', es: 'Lentes y actualizaciones inmutables' },
      },
      {
        id: 'M31.L2',
        authored: true,
        title: { en: 'Prisms, traversals and optic laws', es: 'Prismas, recorridos y leyes de ópticas' },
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
        title: { en: 'Monad transformers and lifted effects', es: 'Transformadores de mónadas y efectos elevados' },
      },
      {
        id: 'M32.L2',
        authored: true,
        title: { en: 'Effect order in a monad stack', es: 'Orden de efectos en una pila de mónadas' },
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
        title: { en: 'Controlled language for business rules', es: 'Lenguaje controlado para reglas de negocio' },
      },
      {
        id: 'M33.L2',
        authored: true,
        title: { en: 'Semantic annotation of rules', es: 'Anotación semántica de reglas' },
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
        title: { en: 'Predicates, axioms and specifications', es: 'Predicados, axiomas y especificaciones' },
      },
      {
        id: 'M34.L2',
        authored: true,
        title: { en: 'Commutative diagrams and universal properties', es: 'Diagramas conmutativos y propiedades universales' },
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
        title: { en: 'Limits and colimits', es: 'Límites y colimits' },
      },
      {
        id: 'M35.L2',
        authored: true,
        title: { en: 'Pullbacks, joins and bag semantics', es: 'Retrocesos, joins y semántica de bolsa' },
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
        title: { en: 'Invariants and algebraic modeling', es: 'Invariantes y modelado algebraico' },
      },
      {
        id: 'M36.L2',
        authored: true,
        title: { en: 'State machines and transitions', es: 'Máquinas de estado y transiciones' },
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
        title: { en: 'Requirement traceability', es: 'Trazabilidad de requisitos' },
      },
      {
        id: 'M37.L2',
        authored: true,
        title: { en: 'From specification to code', es: 'De la especificación al código' },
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
        title: { en: 'Option, Result and Either', es: 'Option, Result y Either' },
      },
      {
        id: 'M38.L2',
        authored: true,
        title: { en: 'Error taxonomy and unknown values', es: 'Taxonomía de errores y valores unknown' },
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
        title: { en: 'Promises, tasks and cancellation', es: 'Promesas, tareas y cancelación' },
      },
      {
        id: 'M39.L2',
        authored: true,
        title: { en: 'Bounded concurrency and worker pools', es: 'Concurrencia acotada y grupos de trabajadores' },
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
        title: { en: 'Dependency injection and immutable updates', es: 'Inyección de dependencias y actualizaciones inmutables' },
      },
      {
        id: 'M40.L2',
        authored: true,
        title: { en: 'Runtime validation at boundaries', es: 'Validación en tiempo de ejecución en las fronteras' },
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
        title: { en: 'Property tests and shrinking', es: 'Pruebas de propiedades y reducción' },
      },
      {
        id: 'M41.L2',
        authored: true,
        title: { en: 'Verifying algebraic laws', es: 'Verificación de leyes algebraicas' },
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
        title: { en: 'Classes, interfaces and decorators', es: 'Clases, interfaces y decoradores' },
      },
      {
        id: 'M42.L2',
        authored: true,
        title: { en: 'Functional core and imperative shell', es: 'Núcleo funcional y cáscara imperativa' },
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
      en: 'External library choices, complexity measurement, and shipping a typed package.',
      es: 'Opciones de bibliotecas externas, medición de complejidad y publicación de un paquete tipado.',
    },
    lessons: [
      {
        id: 'M43.L1',
        authored: true,
        title: { en: 'Choosing libraries and measuring work', es: 'Elegir bibliotecas y medir el trabajo' },
      },
      {
        id: 'M43.L2',
        authored: true,
        title: { en: 'Shipping a typed package', es: 'Publicar un paquete tipado' },
      },
    ],
  },
];

/** M13 starts the reviewed pilot; M01 to M12 have no reviewed assessment, so M13 has no gate. */
export const PILOT_ENTRY_MODULE_ID = 'M13';

/** Prerequisites form a chain, restarted at the reviewed pilot entry M13. */
export const COURSE_MODULES: readonly CourseModule[] = moduleSeeds.map((seed, index) => {
  const previous = index === 0 ? undefined : moduleSeeds[index - 1];
  const prerequisites =
    previous === undefined || seed.id === PILOT_ENTRY_MODULE_ID ? [] : [previous.id];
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
 * C01 is the pilot capstone entry: it opens after the two reviewed pilot modules (M13, M14),
 * because M01 to M12 and M15 to M43 have no reviewed assessments. C02 opens after C01, C03
 * opens after C02, C04 opens after C03, C05 opens after C04 and C06 chains after C05.
 * The optional projects open after the same reviewed pilot modules.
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
  { id: 'C04', title: { en: 'DB pension valuation engine', es: 'Motor de valoración de pensión de beneficio definido' }, domain: 'pensions', required: true, baseline: [], prerequisites: ['C03'] },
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

export const COURSE_REVISION = '2026.1';
