const e=`# C02 — Biblioteca de equivalencia actuarial de Larkspur (ficticia)

Estado: guía escrita y revisada por agentes. Ninguna persona experta la revisó.

## Aviso de dominio ficticio

En este proyecto no hay nada real. Los nombres de las bases, los pesos, los pagos y las reglas son inventados. Son **reglas ficticias del curso para Categorical TypeScript C02**, escritas el 2026-12-18. En particular, los pesos no son factores de descuento, ni intereses, ni probabilidades de supervivencia, y detrás no hay ninguna tabla real. Solo se parecen un poco, para que se vea la idea.

## Enunciado del proyecto

### Título

C02 — Biblioteca de equivalencia actuarial de Larkspur (ficticia)

### Situación

¿Qué prefieres, 100 ahora y 400 dentro de tres años, o al revés? Los dos planes pagan lo mismo en total. Y, sin embargo, casi todo el mundo elegiría uno sin dudar, porque importa cuándo llega el dinero.

La oficina Larkspur compara planes así en hojas de cálculo, y cada hoja lleva escondidos sus propios pesos. Así, los mismos dos planes son «iguales» en una pantalla y «distintos» en la siguiente, y todo el mundo piensa que alguien se ha equivocado. Nadie se ha equivocado. Solo han olvidado decir con qué estaban midiendo.

Vas a construir una pequeña biblioteca que no puede olvidarlo. Los pesos son datos con nombre, una **base**. Cada valor es un número entero exacto. Y nadie puede preguntar si dos planes son equivalentes sin decir con qué base. También escribirás unas conversiones entre funciones que dicen lo mismo de dos maneras, y ahí entra la teoría de categorías. En cuanto a costumbres, es como C01: registros de solo lectura, sumas etiquetadas, ningún caso olvidado. Pero es una biblioteca aparte.

El código lo escribes y lo ejecutas en tu ordenador. Esta aplicación guarda tus notas y tus respuestas, y no puede ejecutar tu proyecto por ti.

### Por dónde empezar

A partir de aquí el texto es exacto, porque tu código se medirá con él. Consúltalo sobre la marcha. Yo trabajaría en este orden:

1. Las dos bases y \`valueUnits\`. Son cuatro productos y una suma. Calcula antes un ejemplo a mano, para reconocer la respuesta correcta.
2. \`equivalent\`. Es una línea, pero piensa por qué necesita la base.
3. Las conversiones: \`toCurried\`, \`toHandlers\`, \`toProjections\`, y la vuelta de cada una. Déjate llevar por los tipos. Casi siempre encaja una sola cosa.
4. Las opciones y \`equivalenceClasses\`. Piensa en cajones: cada valor tiene uno, y cada plan va al cajón de su valor.

Algo que confunde a mucha gente: un cajón no es un plan. Varios planes distintos pueden valer lo mismo, y entonces están todos en un cajón. Y si cambias de base, se vuelve a ordenar todo.

### Alcance

Dentro del alcance:

- Dos bases sintéticas, valores enteros exactos de flujos y equivalencia relativa a la base.
- Una comprobación de relación de equivalencia y una partición determinista en clases.
- Opciones de pago como suma etiquetada, coincidencia exhaustiva y equivalencia de opciones.
- Conversiones genéricas de currificación, manejadores de suma y proyecciones emparejadas con
  sus idas y vueltas.
- Conteos finitos de funciones, conteos de clases y una tabla de los resultados que derives.
- Comprobación de tipos, pruebas deterministas y evidencia escrita de verificación.

Fuera del alcance:

- Equivalencia actuarial real, tablas de mortalidad o supervivencia, descuento, interés,
  valores presentes, funciones de conmutación, acumulación de prestaciones, factores de
  reducción anticipada, ajustes por costo de vida, supervivientes, impuestos, fechas de pago
  ni dinero.
- Pesos o pagos fraccionarios, redondeo y aritmética de punto flotante. Todas las entradas de
  C02 son enteros confiables dentro del dominio acotado indicado.
- Análisis o validación de flujos, datos de bases o registros de participantes no confiables.
  Eso es C03.
- Clasificación y ponderación de beneficios. Eso es C04.
- Persistencia, React, almacenamiento, API del navegador, llamadas de red, aleatoriedad y
  lectura del reloj.
- Compilar o ejecutar código del estudiante en el navegador (ADR 0014).

### Bases y flujos

\`FourNumbers\` es \`readonly [number, number, number, number]\`.

\`BasisName\` es \`'basis-a' | 'basis-b'\`. \`Basis\` tiene un \`name: BasisName\` de solo lectura y un
\`weights: FourNumbers\` de solo lectura. \`Stream\` tiene un \`payments: FourNumbers\` de solo
lectura.

Las dos bases ficticias son:

| Constante | \`name\` | \`weights\` | Suma de pesos |
|---|---|---|---|
| \`BASIS_A\` | \`'basis-a'\` | \`[4, 3, 2, 1]\` | 10 |
| \`BASIS_B\` | \`'basis-b'\` | \`[1, 2, 3, 4]\` | 10 |

Para un flujo con pagos \`[p0, p1, p2, p3]\`, \`valueUnits(basis, stream)\` devuelve el entero
exacto:

\`\`\`
p0 * w0 + p1 * w1 + p2 * w2 + p3 * w3
\`\`\`

donde \`w0\` a \`w3\` son los cuatro pesos de la base indicada. No hay división, ni redondeo, ni
operación de punto flotante. El dominio confiable de cada pago es un entero de 0 a 1000
inclusive. El dominio confiable de cada peso es un entero de 1 a 10 inclusive. Las constantes
de base cumplen ambos dominios, y cada base suma 10, así que un flujo level con cuatro pagos
iguales de \`u\` unidades tiene valor \`10 * u\` con cualquiera de las dos bases.

\`equivalent(basis, first, second)\` devuelve \`true\` cuando los dos flujos tienen el mismo
\`valueUnits\` con esa base. La equivalencia es relativa a la base: un par puede ser equivalente
con una base y no con la otra. La equivalencia con una base fija es reflexiva, simétrica y
transitiva porque es igualdad de enteros. No es una afirmación sobre ninguna norma actuarial
real, ni es equivalencia independiente de la base elegida.

Flujos de ejemplo usados en el proyecto:

- \`S = { payments: [100, 200, 300, 400] }\`
- \`R = { payments: [400, 300, 200, 100] }\`
- \`Z = { payments: [200, 0, 0, 200] }\`

Calcula los valores con ambas bases en vez de suponer un orden absoluto único. Una opción
level con cuatro pagos iguales es equivalente a un calendario con una base solo cuando
\`10 * annualUnits\` es igual al valor de ese calendario con la misma base.

### Opciones de pago, coincidencia exhaustiva y clases

\`PaymentOption\` es la suma etiquetada:

\`\`\`ts
export type PaymentOption =
  | { readonly tag: 'level'; readonly annualUnits: number }
  | { readonly tag: 'schedule'; readonly stream: Stream };
\`\`\`

Se confía que \`annualUnits\` es un entero de 0 a 1000 inclusive. \`optionStream\` devuelve
\`{ payments: [annualUnits, annualUnits, annualUnits, annualUnits] }\` para una opción \`level\`
y devuelve el flujo que lleva para una opción \`schedule\`. \`valueOption(basis, option)\`
devuelve \`valueUnits(basis, optionStream(option))\`. \`equivalentOption(basis, first, second)\`
compara \`valueOption\` con la misma base.

\`matchOption<A>(option, cases)\` recibe un objeto de manejadores de solo lectura:

\`\`\`ts
export function matchOption<A>(
  option: PaymentOption,
  cases: {
    readonly level: (annualUnits: number) => A;
    readonly schedule: (stream: Stream) => A;
  },
): A;
\`\`\`

Implémentala con un \`switch\` sobre ambas etiquetas, pasa la carga útil al manejador
correspondiente y usa una rama por defecto \`assertNever(value: never): never\`. Un manejador
faltante o una etiqueta nueva sin comprobar debe fallar al compilar. No uses una conversión
sin comprobar ni un valor por defecto silencioso.

\`equivalenceClasses(basis, streams)\` recibe una lista de solo lectura de flujos y agrupa las
entradas por \`valueUnits\` iguales con \`basis\`. Devuelve los grupos ordenados por clave de valor
ascendente; dentro de cada grupo conserva el orden de entrada, incluidas las entradas
duplicadas. Una entrada vacía devuelve una lista vacía. No muta la entrada ni ningún flujo.
Cada grupo devuelto contiene solo flujos equivalentes entre sí con \`basis\`, y dos flujos de
grupos distintos no son equivalentes.

Las clases de equivalencia parten un universo finito; no son lo mismo que los flujos
individuales. En el universo finito \`U\` de los 81 flujos cuyos cuatro pagos son 0, 100 o 200
cada uno, cada clase contiene exactamente los flujos con un valor con la base elegida. Cuenta
valores distintos para contar clases, y cuenta los flujos que producen el valor objetivo para
obtener el tamaño de una clase. Hazlo con ambas bases y compara los resultados. Las
comprobaciones piden el número de clases con \`BASIS_A\` y el tamaño de la clase de
\`Z = [200, 0, 0, 200]\` con \`BASIS_A\`.

### Currificación y vista exponencial

\`valueUnits\` es un mapa de dos argumentos \`Basis × Stream → number\`. La currificación lo
convierte en \`Basis → (Stream → number)\`, una regla configurada una vez para una base y
reutilizada con muchos flujos.

Mapas genéricos requeridos:

\`\`\`ts
export function toCurried<A, B, C>(
  fn: (a: A, b: B) => C,
): (a: A) => (b: B) => C;

export function fromCurried<A, B, C>(
  fn: (a: A) => (b: B) => C,
): (a: A, b: B) => C;

export const makeValueRule: (basis: Basis) => (stream: Stream) => number;
\`\`\`

\`makeValueRule\` debe llamar a \`toCurried(valueUnits)\` y no debe duplicar las ramas de valor.
\`toCurried\` y \`fromCurried\` cumplen dos ecuaciones de ida y vuelta para cada entrada:

- \`fromCurried(toCurried(f))(a, b) = f(a, b)\`
- \`toCurried(fromCurried(g))(a)(b) = g(a)(b)\`

Sea \`eval(rule, stream) = rule(stream)\`. Con \`g: Basis × Stream → Value\`, la propiedad
universal es \`eval ∘ (toCurried(g) × id_Stream) = g\`. La ecuación se sigue de las definiciones
por extensionalidad de funciones; las pruebas solo comprueban muestras.

Los tipos \`(A × B) → C\` y \`A → (B → C)\` son isomorfos. Para conjuntos finitos sus
cardinalidades coinciden: \`|C|^(|A| × |B|) = (|C|^|B|)^|A|\`. Trata \`Basis\` como un conjunto de
dos valores, \`Stream\` como uno de tres valores y \`Value\` como uno de cinco valores cuando
calcules los conteos de las comprobaciones.

### Isomorfismos de suma y producto

Define la suma etiquetada:

\`\`\`ts
export type Either<A, B> =
  | { readonly tag: 'left'; readonly value: A }
  | { readonly tag: 'right'; readonly value: B };
\`\`\`

Escribe estos conversores genéricos con los tipos exactos de pares y funciones de solo
lectura:

\`\`\`ts
export function toHandlers<A, B, C>(
  fn: (value: Either<A, B>) => C,
): readonly [(a: A) => C, (b: B) => C];

export function fromHandlers<A, B, C>(
  handlers: readonly [(a: A) => C, (b: B) => C],
): (value: Either<A, B>) => C;

export function toProjections<A, B, C>(
  fn: (a: A) => readonly [B, C],
): readonly [(a: A) => B, (a: A) => C];

export function fromProjections<A, B, C>(
  projections: readonly [(a: A) => B, (a: A) => C],
): (a: A) => readonly [B, C];
\`\`\`

Atestiguan los isomorfismos:

- \`(Either<A, B>) → C ≅ (A → C) × (B → C)\`
- \`A → (B × C) ≅ (A → B) × (A → C)\`

Ambas direcciones deben cumplir ambas idas y vueltas:

- \`fromHandlers(toHandlers(f)) = f\` y \`toHandlers(fromHandlers([g, h])) = [g, h]\`
  (componente a componente en el par de manejadores).
- \`fromProjections(toProjections(f)) = f\` y
  \`toProjections(fromProjections([g, h])) = [g, h]\` (componente a componente en el par de
  proyecciones).

\`fromHandlers\` debe usar un \`switch\` exhaustivo sobre las dos etiquetas con un valor por
defecto \`assertNever\`. \`toHandlers\` construye los manejadores izquierdo y derecho a partir de
\`f\`. \`toProjections\` aplica \`f\` y lee las dos posiciones del par; \`fromProjections\` devuelve un
par de solo lectura a partir de las dos proyecciones. Mantén las entradas sin cambios.

Para conjuntos finitos, usa \`|C|^|A| · |C|^|B| = |C|^(|A| + |B|)\` para la suma y
\`(|B| · |C|)^|A| = |B|^|A| · |C|^|A|\` para el producto. Las comprobaciones dan tamaños finitos
concretos para ambos conteos.

### API requerida y diseño de archivos

El proyecto es una biblioteca TypeScript con al menos estas exportaciones (la división en
archivos es tu elección; se recomienda una división pequeña por asunto):

\`\`\`ts
export type FourNumbers = readonly [number, number, number, number];
export type BasisName = 'basis-a' | 'basis-b';
export type Basis = {
  readonly name: BasisName;
  readonly weights: FourNumbers;
};
export type Stream = {
  readonly payments: FourNumbers;
};
export type Either<A, B> =
  | { readonly tag: 'left'; readonly value: A }
  | { readonly tag: 'right'; readonly value: B };
export type PaymentOption =
  | { readonly tag: 'level'; readonly annualUnits: number }
  | { readonly tag: 'schedule'; readonly stream: Stream };

export const BASIS_A: Basis;
export const BASIS_B: Basis;

export function valueUnits(basis: Basis, stream: Stream): number;
export function equivalent(basis: Basis, first: Stream, second: Stream): boolean;
export function toCurried<A, B, C>(
  fn: (a: A, b: B) => C,
): (a: A) => (b: B) => C;
export function fromCurried<A, B, C>(
  fn: (a: A) => (b: B) => C,
): (a: A, b: B) => C;
export const makeValueRule: (basis: Basis) => (stream: Stream) => number;

export function toHandlers<A, B, C>(
  fn: (value: Either<A, B>) => C,
): readonly [(a: A) => C, (b: B) => C];
export function fromHandlers<A, B, C>(
  handlers: readonly [(a: A) => C, (b: B) => C],
): (value: Either<A, B>) => C;
export function toProjections<A, B, C>(
  fn: (a: A) => readonly [B, C],
): readonly [(a: A) => B, (a: A) => C];
export function fromProjections<A, B, C>(
  projections: readonly [(a: A) => B, (a: A) => C],
): (a: A) => readonly [B, C];

export function optionStream(option: PaymentOption): Stream;
export function valueOption(basis: Basis, option: PaymentOption): number;
export function equivalentOption(
  basis: Basis,
  first: PaymentOption,
  second: PaymentOption,
): boolean;
export function matchOption<A>(
  option: PaymentOption,
  cases: {
    readonly level: (annualUnits: number) => A;
    readonly schedule: (stream: Stream) => A;
  },
): A;
export function equivalenceClasses(
  basis: Basis,
  streams: readonly Stream[],
): readonly (readonly Stream[])[];
\`\`\`

### Verificación y límites honestos

Usa el compilador TypeScript 7.0.2 fijado con \`strict\` activado y Node.js de la base del
curso. Sin \`any\`, sin conversiones sin comprobar y sin errores suprimidos inesperados o sin
comentario. Si usas \`@ts-expect-error\` para una prueba negativa de compilación, cada directiva
debe estar activa, comentada y justificada.

Ejecuta \`npx tsc --noEmit\` y luego el comando de pruebas de tu propio proyecto. Registra el
comando real y el estado de salida. Las pruebas deben cubrir:

- Bases y valores: ambas constantes de base, valores de \`S\` y \`R\` con ambas bases, equivalencia
  solo con una base, muestras de relación, entradas enteras acotadas y entradas congeladas.
- Currificación: ambas idas y vueltas con al menos dos muestras, coincidencia con la llamada
  directa con ambas bases, reglas configuradas que conservan su propia base y ambos conteos
  exponenciales finitos.
- Manejadores y proyecciones: ambas direcciones de ambas idas y vueltas, igualdad en cada rama
  o proyección de muestra, manejadores de muestra con \`Basis\` y \`Stream\`, y ambos conteos
  finitos.
- Opciones: ambas etiquetas, equivalencia level/calendario con ambas bases, cada rama de
  \`matchOption\`, una prueba de compilación de manejador faltante y \`assertNever\`.
- Clases: propiedades de relación, grupos de partición ordenados por valor, orden de entrada y
  duplicados conservados, entrada vacía, sin mutación, ambas bases, el conteo de clases y el
  tamaño de clase en \`U\`.
- Pureza y alcance: llamadas repetidas con entradas congeladas devuelven resultados iguales,
  las entradas no se mutan y la biblioteca no importa React, almacenamiento, navegador, red,
  reloj ni API aleatoria.

El compilador comprueba los tipos declarados. No demuestra que una función sea total o pura
para cada entrada, y las pruebas comprueban muestras, no cada valor. Las ecuaciones de ida y
vuelta y las propiedades de relación de equivalencia se siguen de las definiciones; los
conteos finitos y de clases aplican al universo acotado indicado. C02 no valida entradas no
confiables, no valora una pensión de beneficio definido, no usa tablas actuariales reales, no
maneja dinero ni redondeo, ni produce un resultado legal o de administración de planes. La
compilación del navegador no tiene compilador ni entorno aislado de ejecución de TypeScript,
así que toda la evidencia de ejecución viene de tu terminal o editor.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Existen los tipos y constantes requeridos con campos de solo lectura y tuplas de cuatro números de solo lectura, etiquetas literales \`BasisName\` y \`PaymentOption\`, sin \`any\` ni conversiones de tipo sin comprobar. |
| AC-02 | \`BASIS_A\` y \`BASIS_B\` igualan los nombres y pesos del enunciado. \`valueUnits\` calcula la suma ponderada entera exacta sin división, redondeo ni mutación; \`equivalent\` compara valores solo con la base indicada. |
| AC-03 | La evidencia muestra que la equivalencia con una base fija es reflexiva, simétrica y transitiva, que un par puede ser equivalente con una base y no con la otra, y que los pesos son ficticios y no factores reales de descuento, mortalidad o supervivencia. |
| AC-04 | \`PaymentOption\`, \`optionStream\`, \`valueOption\` y \`equivalentOption\` coinciden con el enunciado. \`matchOption\` recorre ambas etiquetas con \`switch\`, pasa cada carga útil al manejador correspondiente y usa \`assertNever\`; un manejador faltante o una etiqueta nueva sin tratar falla al compilar. |
| AC-05 | \`equivalenceClasses\` agrupa por unidades de valor exactas, devuelve grupos ordenados por valor ascendente, conserva el orden de entrada y los duplicados dentro de cada grupo, maneja la entrada vacía sin mutación y coincide con \`equivalent\`. |
| AC-06 | \`toCurried\` y \`fromCurried\` genéricas compilan con los tipos declarados; \`makeValueRule = toCurried(valueUnits)\`; ambas ecuaciones de ida y vuelta se enuncian y comprueban con muestras en ambas direcciones. La evidencia nombra la ecuación de propiedad universal y distingue la demostración por definición de las pruebas de muestra. |
| AC-07 | \`toHandlers\`, \`fromHandlers\`, \`toProjections\` y \`fromProjections\` genéricas compilan con los tipos declarados; ambas ecuaciones de ida y vuelta de cada isomorfismo se enuncian y comprueban, incluida la igualdad componente a componente de pares de manejadores y pares de proyecciones. |
| AC-08 | La evidencia calcula ambos conteos exponenciales finitos para \`Basis × Stream → Value\` y su forma currificada, ambos conteos finitos del isomorfismo de suma y ambos conteos finitos del isomorfismo de producto, a partir de los tamaños de conjunto indicados. |
| AC-09 | La evidencia deriva el número de clases de equivalencia en \`U\` y el tamaño de la clase de \`[200, 0, 0, 200]\` con \`BASIS_A\`, y explica por qué las clases parten los flujos en vez de ser iguales a los flujos. |
| AC-10 | La evidencia encuentra el pago level equivalente para \`[100, 200, 300, 400]\` con ambas bases, muestra qué opción level coincide con el calendario invertido \`[400, 300, 200, 100]\` con cada base e identifica la única base para una opción level de 200 unidades anuales frente al calendario invertido. |
| AC-11 | La biblioteca es determinista y pura: sin mutación de entradas, sin \`Date\`, \`Math.random\`, E/S, red, React, navegador ni API de almacenamiento; llamadas repetidas con entradas congeladas devuelven resultados iguales. |
| AC-12 | El proyecto pasa \`npx tsc --noEmit\` con TypeScript 7.0.2 y \`strict\`; ningún error se suprime sin una directiva negativa explícita, activa y comentada. |
| AC-13 | Pruebas deterministas cubren AC-02 a AC-12, incluidas ambas etiquetas de opción, cada rama de \`matchOption\`, ambas bases, propiedades de partición, entrada vacía, duplicados y pureza. La evidencia registra el comando de pruebas real y el resultado. |
| AC-14 | Las notas de evidencia caben en el límite de 2.000 caracteres del proyecto final y los cinco campos de evidencia por parte no están vacíos. Listan archivos, comandos, resultados observados, decisiones clave de diseño, el análisis de equivalencia relativa, los conteos de partición y los límites. No afirman resultados que no ocurrieron. Todos los datos y reglas se etiquetan como ficticios con la fuente y fecha anteriores; el proyecto permanece dentro del alcance de C02. |
`;export{e as default};
//# sourceMappingURL=C02-brief-es-OlLCc-tC.js.map
