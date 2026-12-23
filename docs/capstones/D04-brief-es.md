# D04 — Motor de simulación con semilla y regresión de Fernhill (ficticio)

Estado: guía escrita y revisada por agentes. Ninguna persona experta la revisó.

## Aviso de dominio ficticio

Todos los nombres de estudio, identificadores de ejecución, identificadores de pares, semillas,
pesos, desplazamientos, valores de sorteo, coordenadas, unidades, umbrales, comprobaciones y
reglas de este brief son sintéticos. Los datos, fórmulas, comprobaciones y reglas son **datos
ficticios del curso Categorical TypeScript D04**, escritos el 2026-12-19. No son datos, reglas ni
asesoría reales de simulación, muestreo, estadística, regresión, pronóstico, ciencia, finanzas o
inversión. No se describe ni se cita ninguna población, experimento, muestra, conjunto de datos,
método estadístico, modelo de pronóstico, norma o registro real. Los valores de sorteo, las
coordenadas x, las coordenadas y, los totales y los diagnósticos usan unidades sintéticas de
simulación, no cantidades medidas ni dinero; los valores que terminan en `MilliUnits` o `Milli`
están escalados por 1.000 y redondeados según la regla indicada. El generador usa constantes
sintéticas del curso, no una norma real de números aleatorios, y no es adecuado para
criptografía, seguridad, sorteos de lotería, muestreo sin sesgo ni trabajo de Monte Carlo. Este
brief en español está emparejado con el brief en inglés en `D04-brief-en.md`;
ambos son para el estudiante y deben mantener el mismo significado.

## Brief del proyecto

### Título

D04 — Motor de simulación con semilla y regresión de Fernhill (ficticio): entrada tipada de
simulación, sorteos deterministas, ajuste de regresión lineal y resumen de diagnóstico

### Situación

El estudio estadístico ficticio Fernhill necesita una biblioteca pequeña y confiable de
TypeScript para sus ejercicios sintéticos de simulación y regresión. El estudio describe
ejecuciones de simulación con semilla con dos canales, pesos y desplazamientos, genera sorteos
enteros repetibles, valida lotes pequeños de observaciones sintéticas, ajusta una regresión
lineal simple e informa valores de diagnóstico exactos. Los revisores necesitan reglas exactas
que puedan probar sin conexión de red, sin un conjunto de datos real, sin una biblioteca de
generadores aleatorios y sin un servicio externo.

Construyes una **biblioteca funcional pura de TypeScript**. Es dueña del modelo readonly, la
entrada estricta de solicitudes, el generador determinista, el resumen de muestra, la validación
de observaciones, el ajuste de regresión, la predicción y el resumen de estudio. No usa React,
APIs del navegador, almacenamiento, red, reloj, llamadas aleatorias, `any`, conversiones de tipo
no comprobadas ni errores suprimidos inesperados. El espacio de trabajo de la aplicación en este
curso guarda solo tu código y tus notas; ejecutas TypeScript y las pruebas en tu propia terminal
o editor. D04 es un proyecto final opcional de dominio, independiente de C01 a C06, D01, D02 y
D03, y se abre después de los módulos M13 y M14. No depende de una biblioteca
de pensiones, de siniestros, de bonos, de libros ni de paquetes estadísticos, ni de una fuente
de datos real.

### Alcance

Dentro del alcance:

- Un modelo tipado y readonly de solicitud de simulación, resultado de análisis de solicitud,
  resumen de muestra, observación, resultado de lote de observaciones, ajuste de regresión,
  resultado de regresión, resumen de estudio y resultado de resumen, con uniones literales para
  el canal y los códigos de error.
- Una función estricta `parseSimulationRequest` para valores no confiables con problemas
  acumulados en un orden fijo, normalización del identificador de ejecución, comprobaciones de
  campos escalares, comprobaciones de pesos y comprobaciones de claves extra.
- Un generador determinista con semilla de dos canales, ciclo de pesos y una regla exacta de
  sorteo.
- Validación determinista de lotes para identificadores de pares duplicados, muy pocas
  observaciones y varianza x cero, y un ajuste de regresión lineal con fórmulas exactas de
  mínimos cuadrados ordinarios, diagnósticos escalados y redondeados y predicción.
- Solicitudes de simulación y observaciones de muestra finitas, una tabla de los resultados que derives,
  pruebas unitarias deterministas y evidencia escrita.

Fuera del alcance:

- Simulación, muestreo, análisis estadístico, software de regresión, pronóstico, inferencia
  causal, pruebas de hipótesis, intervalos de confianza, afirmaciones de calidad de predicción,
  afirmaciones científicas, asesoría financiera o asesoría de inversión reales. El ajuste es un
  ejercicio aritmético sintético.
- Generación real de números aleatorios, generadores criptográficos, semillas para seguridad,
  muestreo sin sesgo, integración de Monte Carlo, validación de conjuntos de datos reales o
  reemplazo de un paquete de estadística.
- Un backend, base de datos, cuentas, inicio de sesión, almacenamiento en servidor,
  sincronización en la nube, importación o exportación de archivos, correo, telemetría,
  analítica, un LLM, una clave de API, un SDK de proveedor o una CDN en tiempo de ejecución.
- Editar código del estudiante, compilar o ejecutar el código del estudiante en el navegador
  del curso (ADR 0014).
- Cumplimiento a prueba de manipulación o una afirmación de seguridad. C01 a C06 ya cubren una
  compuerta de proyecto final de solo comprobaciones; D04 reutiliza esa compuerta sin cambiarla.
- Cumplimiento estadístico, científico, financiero o regulatorio real, certificación de
  accesibilidad o certificación de español. Las comprobaciones automáticas y la revisión del
  autor son evidencia, no certificación.

### Modelo y datos de muestra

Define estos tipos con campos readonly y uniones literales:

```ts
export type Channel = 'baseline' | 'stress';

export type SimulationRequest = {
  readonly runId: string;
  readonly channel: Channel;
  readonly seed: number;
  readonly drawCount: number;
  readonly offsetUnits: number;
  readonly weights: readonly number[];
};

export type Observation = {
  readonly pairId: string;
  readonly xUnits: number;
  readonly yUnits: number;
};
```

Una `SimulationRequest` confiable tiene un `runId` que coincide con `/^SIM-\d{3}$/`, un
`Channel` válido, un `seed` entero de 1 a 999, un `drawCount` entero de 1 a 12, un
`offsetUnits` entero de 0 a 100 y de 2 a 4 `weights` que son enteros de 1 a 100. Las constantes
confiables y las solicitudes analizadas siguen estas reglas; la entrada no confiable pasa por
`parseSimulationRequest`. Las solicitudes confiables tienen identificadores de ejecución únicos.

Una `Observation` confiable tiene un `pairId` que coincide con `/^OB-\d{3}$/`, un `xUnits`
entero de 0 a 100 y un `yUnits` entero de 0 a 1000. Un lote de observaciones válido tiene al
menos 3 observaciones, identificadores de pares únicos y al menos dos valores distintos de
`xUnits`. Las observaciones y constantes confiables siguen estas reglas; `validateObservationBatch`
comprueba las reglas del lote que dependen de toda la lista.

Define esta lista de solicitudes de muestra ficticia y esta lista de observaciones de muestra
exactas:

```ts
export const SAMPLE_REQUESTS: readonly SimulationRequest[] = [
  {
    runId: 'SIM-101',
    channel: 'baseline',
    seed: 7,
    drawCount: 4,
    offsetUnits: 10,
    weights: [5, 15],
  },
  {
    runId: 'SIM-102',
    channel: 'stress',
    seed: 42,
    drawCount: 5,
    offsetUnits: 20,
    weights: [1, 9, 4],
  },
  {
    runId: 'SIM-103',
    channel: 'baseline',
    seed: 900,
    drawCount: 3,
    offsetUnits: 0,
    weights: [10, 20, 30, 40],
  },
];

export const SAMPLE_OBSERVATIONS: readonly Observation[] = [
  { pairId: 'OB-101', xUnits: 1, yUnits: 6 },
  { pairId: 'OB-102', xUnits: 2, yUnits: 5 },
  { pairId: 'OB-103', xUnits: 3, yUnits: 10 },
  { pairId: 'OB-104', xUnits: 4, yUnits: 12 },
  { pairId: 'OB-105', xUnits: 5, yUnits: 11 },
  { pairId: 'OB-106', xUnits: 6, yUnits: 16 },
];
```

Las solicitudes de muestra usan los identificadores de ejecución `SIM-101` a `SIM-103` y las
cantidades de sorteos `4, 5, 3`. Las observaciones de muestra usan los identificadores de pares
`OB-101` a `OB-106`. Ambas listas son filas sintéticas del curso y no se derivan de un
experimento, población, muestra o conjunto de datos real.

### Validación y normalización de la entrada de solicitudes

Una solicitud de simulación entrante no es confiable. Define:

```ts
export type ParseCode =
  | 'not-object'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key';

export type ParseIssue = {
  readonly path: string;
  readonly code: ParseCode;
};

export type ParseResult =
  | { readonly ok: true; readonly request: SimulationRequest }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };

export function parseSimulationRequest(raw: unknown): ParseResult;
```

`parseSimulationRequest(raw)` nunca lanza una excepción por entrada incorrecta. Devuelve
`ok: false` con cada problema independiente y sin solicitud parcial, u `ok: true` con una
solicitud normalizada nueva. Nunca muta `raw`. Sigue este orden exacto y estas reglas:

1. Si `raw` no es un objeto plano (así que `null`, un arreglo, un primitivo, una función, una
   `Date`, un `Map` o una instancia de clase falla), devuelve un problema en la ruta `$` con el
   código `not-object` y detente.
2. Valida los campos escalares de nivel superior en este orden: `runId`, `channel`, `seed`,
   `drawCount`, `offsetUnits`. Cada campo escalar produce como máximo un problema en la ruta
   `field`.
3. Valida `weights`. Si falta o es `undefined`, da `weights` (`missing-field`). Si no es un
   arreglo, da `weights` (`invalid-type`). Si es un arreglo, primero comprueba su cantidad de
   elementos: menos de 2 o más de 4 elementos da `weights` (`out-of-range`). Luego valida cada
   elemento presente en orden de índice aunque la cantidad esté fuera de rango. Para cada peso en
   el índice `i`, ruta `weights[i]`: un elemento `undefined` (incluido un hueco en un arreglo
   disperso) da `missing-field`; un valor que no es número o no es finito da `invalid-type`; un
   número finito no entero da `not-integer`; un valor menor que 1 o mayor que 100 da
   `out-of-range`; en otro caso conserva el valor.
4. Después de comprobar `weights` y cada peso, las claves extra del objeto de nivel superior
   (claves distintas de `runId`, `channel`, `seed`, `drawCount`, `offsetUnits` y `weights`),
   dondequiera que aparezcan, dan `unknown-key` en el nombre de la clave en orden de cadena
   predeterminado de JavaScript ascendente (`sort()`), agregadas después de todos los problemas
   de pesos.
5. `runId`: si falta o es `undefined`, da `missing-field`; un valor que no es cadena da
   `invalid-type`; en otro caso recorta el espacio en blanco alrededor y convierte a mayúsculas.
   Si el valor normalizado no coincide con `/^SIM-\d{3}$/`, da `invalid-id`; en otro caso
   conserva el valor normalizado.
6. `channel`: si falta o es `undefined`, da `missing-field`; un valor que no es cadena da
   `invalid-type`; una cadena distinta de `'baseline'` o `'stress'` da `invalid-option`; en
   otro caso conserva el valor. No recortes ni cambies mayúsculas o minúsculas.
7. `seed`: si falta o es `undefined`, da `missing-field`; un valor que no es número o no es
   finito da `invalid-type`; un número finito no entero da `not-integer`; un valor menor que 1 o
   mayor que 999 da `out-of-range`; en otro caso conserva el valor.
8. `drawCount`: si falta o es `undefined`, da `missing-field`; un valor que no es número o no es
   finito da `invalid-type`; un número finito no entero da `not-integer`; un valor menor que 1 o
   mayor que 12 da `out-of-range`; en otro caso conserva el valor.
9. `offsetUnits`: si falta o es `undefined`, da `missing-field`; un valor que no es número o no
   es finito da `invalid-type`; un número finito no entero da `not-integer`; un valor menor que 0
   o mayor que 100 da `out-of-range`; en otro caso conserva el valor.
10. Si existe algún problema, devuelve `ok: false` con cada problema en exactamente el orden
    anterior y sin solicitud parcial. En otro caso devuelve `ok: true` y la nueva
    `SimulationRequest` normalizada con `runId` normalizado, `channel`, `seed`, `drawCount` y
    `offsetUnits` sin cambios, y un arreglo `weights` nuevo. El resultado analizado no se muta y
    la entrada no se cambia.

Usa estos dos datos de prueba exactos en tus pruebas:

```ts
const RAW_VALID_REQUEST = {
  runId: '  sim-301 ',
  channel: 'stress',
  seed: 15,
  drawCount: 2,
  offsetUnits: 5,
  weights: [4, 8],
};

const RAW_INVALID_REQUEST = {
  runId: '  ',
  channel: 'turbo',
  seed: 1000,
  drawCount: 2.5,
  offsetUnits: 25,
  weights: [0, 'heavy', 101],
  alpha: 1,
  zeta: 2,
};
```

`parseSimulationRequest(RAW_VALID_REQUEST)` devuelve `ok: true` con el identificador `SIM-301`, el
canal `stress`, la semilla `15`, el número de extracciones `2`, el desplazamiento `5` y los pesos
`[4, 8]`.
`parseSimulationRequest(RAW_INVALID_REQUEST)` devuelve `ok: false`. Deriva cada
problema y su posición en el orden con las reglas anteriores.

### Sorteos con semilla y totales de muestra

Define estas funciones y tipo:

```ts
export type SampleSummary = {
  readonly drawCount: number;
  readonly totalUnits: number;
  readonly minUnits: number;
  readonly maxUnits: number;
  readonly meanMilliUnits: number;
  readonly rangeUnits: number;
};

export function nextSeedState(seed: number, channel: Channel): number;
export function drawUnits(request: SimulationRequest): readonly number[];
export function summarizeSample(request: SimulationRequest): SampleSummary;
```

Usa un `switch` exhaustivo con una rama predeterminada `assertNever(value: never): never` sobre
`Channel` donde se use un switch. No uses conversiones no comprobadas ni respaldos silenciosos.
Las reglas ficticias exactas, con constantes sintéticas elegidas solo para este ejercicio del
curso, son:

- `nextSeedState(seed, channel)` acepta un estado entero confiable de 0 a 999 y devuelve un
  entero de 0 a 999. Para `'baseline'`, devuelve `(seed * 17 + 29) % 1000`. Para `'stress'`,
  devuelve `(seed * 23 + 41) % 1000`.
- `drawUnits(request)` empieza con `state = request.seed`. Para cada índice `i` de `0` a
  `request.drawCount - 1`, primero asigna `state = nextSeedState(state, request.channel)`, luego
  toma `weight = request.weights[i % request.weights.length]`, luego agrega
  `(state + request.offsetUnits + weight) % 1000` a una lista nueva. Devuelve la lista nueva.
  Los pesos hacen ciclo desde el índice 0 cuando la cantidad de sorteos es mayor que la cantidad
  de pesos. Nunca muta la solicitud ni sus pesos.
- `summarizeSample(request)` llama a `drawUnits(request)` y devuelve un resumen nuevo con
  `drawCount` igual a la cantidad de sorteos, `totalUnits` igual a su suma, `minUnits` y
  `maxUnits` iguales al sorteo menor y al mayor, `meanMilliUnits` igual a
  `Math.round((totalUnits * 1000) / drawCount)`, y `rangeUnits` igual a
  `maxUnits - minUnits`. `Math.round` redondea las mitades hacia infinito positivo, y un cero
  redondeado se devuelve como `0`. Una solicitud confiable tiene al menos un sorteo. Nunca muta
  la solicitud.
- `drawUnits` y `summarizeSample` leen campos de la solicitud. No fijan valores de muestra.

Esta es una secuencia resuelta. Para `SIM-103`, los estados de `baseline` son `329, 622, 603`, el
desplazamiento es `0`, los tres primeros pesos son `10, 20, 30` y las extracciones son
`339, 642, 633`. Su suma es `1614`. La extracción menor es `339` y la mayor es `642`, así que el
rango es `303`. La media es `538000` miliunidades. Deriva las otras dos solicitudes de ejemplo de
la misma manera.

### Modelo de observaciones y validación de lotes

Define estos tipos y función:

```ts
export type BatchCode = 'too-few-observations' | 'duplicate-pair' | 'zero-x-variance';

export type BatchIssue = {
  readonly path: string;
  readonly code: BatchCode;
};

export type BatchResult =
  | {
      readonly ok: true;
      readonly observationCount: number;
      readonly xSumUnits: number;
      readonly ySumUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };

export function validateObservationBatch(
  observations: readonly Observation[],
): BatchResult;
```

La semántica es exacta:

- Valida cada observación en orden almacenado antes de construir cualquier total. Acumula cada
  problema independiente. Para cada observación en el índice `i`: si su `pairId` ya apareció en
  una observación anterior, agrega `{ path: 'observations[i].pairId', code: 'duplicate-pair' }`.
  Registra cada identificador de par en su primera aparición aunque existan otros problemas.
- Después de la pasada de pares duplicados, si `observations.length` es menor que 3, agrega
  `{ path: 'observations', code: 'too-few-observations' }`. En otro caso, si todas las
  observaciones tienen el mismo `xUnits` que la primera observación, agrega
  `{ path: 'observations', code: 'zero-x-variance' }`.
- Si existe algún problema, devuelve `ok: false` con cada error en ese orden exacto y sin las
  propiedades `observationCount`, `xSumUnits` ni `ySumUnits`. No calcules ni devuelvas totales
  parciales.
- En otro caso devuelve `ok: true` con `observationCount: observations.length`, `xSumUnits`
  igual a la suma de todos los `xUnits` y `ySumUnits` igual a la suma de todos los `yUnits`.
  Nunca muta `observations` ni sus elementos.
- Una lista vacía da `ok: false` con un problema `too-few-observations`. Una lista con menos de
  3 observaciones da `too-few-observations` y no da también `zero-x-variance`.

Usa este lote inválido exacto en tus pruebas:

```ts
const INVALID_OBSERVATION_BATCH: readonly Observation[] = [
  { pairId: 'OB-201', xUnits: 5, yUnits: 10 },
  { pairId: 'OB-201', xUnits: 5, yUnits: 11 },
  { pairId: 'OB-201', xUnits: 5, yUnits: 12 },
];
```

`validateObservationBatch(INVALID_OBSERVATION_BATCH)` devuelve `ok: false`. Deriva cada
problema y su posición en el orden con las reglas anteriores.

### Ajuste de regresión lineal y diagnósticos

Define estos tipos y funciones:

```ts
export type RegressionFit = {
  readonly observationCount: number;
  readonly xSumUnits: number;
  readonly ySumUnits: number;
  readonly xMeanMilliUnits: number;
  readonly yMeanMilliUnits: number;
  readonly slopeMilliUnits: number;
  readonly interceptMilliUnits: number;
  readonly residualSumMilliUnits: number;
  readonly residualSquaresMilliUnits: number;
  readonly totalSquaresMilliUnits: number;
  readonly rSquaredMilli: number;
};

export type RegressionResult =
  | { readonly ok: true; readonly fit: RegressionFit }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };

export function fitRegression(observations: readonly Observation[]): RegressionResult;
export function predictYMilliUnits(fit: RegressionFit, xUnits: number): number;
```

La semántica es exacta:

- `fitRegression(observations)` primero aplica la misma validación que
  `validateObservationBatch`. Si el lote falla, devuelve `ok: false` con los mismos errores en
  el mismo orden y sin la propiedad `fit`.
- En otro caso, sea `n` la cantidad de observaciones y calcula `sumX`, `sumY`, `sumXX` y
  `sumXY` sobre las observaciones en orden almacenado. Calcula `meanX = sumX / n` y
  `meanY = sumY / n`. Calcula `numerator = n * sumXY - sumX * sumY` y
  `denominator = n * sumXX - sumX * sumX`. Un lote válido tiene un denominador distinto de cero.
  Asigna `slope = numerator / denominator` e `intercept = meanY - slope * meanX`.
- Para cada observación en orden almacenado, calcula
  `predicted = slope * xUnits + intercept` y `residual = yUnits - predicted`. Suma los residuos
  en `residualSum`, sus cuadrados en `residualSquares` y los cuadrados de `yUnits - meanY` en
  `totalSquares`.
- Define `roundWhole(value)` como `Math.round(value)` con un cero redondeado devuelto como `0`
  (nunca `-0`). Define `roundMilli(value)` como `roundWhole(value * 1000)`. `Math.round`
  redondea las mitades hacia infinito positivo.
- Al tener éxito, devuelve `ok: true` con un nuevo `RegressionFit` que contiene:
  - `observationCount`: `n`.
  - `xSumUnits`: `sumX`; `ySumUnits`: `sumY`.
  - `xMeanMilliUnits`: `roundMilli(meanX)`; `yMeanMilliUnits`: `roundMilli(meanY)`.
  - `slopeMilliUnits`: `roundMilli(slope)`; `interceptMilliUnits`: `roundMilli(intercept)`.
  - `residualSumMilliUnits`: `roundMilli(residualSum)`.
  - `residualSquaresMilliUnits`: `roundMilli(residualSquares)`.
  - `totalSquaresMilliUnits`: `roundMilli(totalSquares)`.
  - `rSquaredMilli`: `1000` cuando `totalSquares === 0`; en otro caso
    `roundWhole((1 - residualSquares / totalSquares) * 1000)`.
- `predictYMilliUnits(fit, xUnits)` devuelve
  `fit.slopeMilliUnits * xUnits + fit.interceptMilliUnits`. Usa los campos redondeados del ajuste
  y nunca muta `fit`. El argumento confiable `xUnits` es un entero de 0 a 100.
- `fitRegression` nunca muta `observations` ni sus elementos.

Deriva el ajuste de `SAMPLE_OBSERVATIONS` con estas fórmulas. Como comprobación pequeña de las
fórmulas, los puntos `(0, 1)`, `(1, 4)` y `(2, 7)` están en una recta. Su pendiente es `3000`
miliunidades, su intersección es `1000` miliunidades, la suma de los cuadrados de sus residuos es
`0` y su R cuadrado es `1000` milésimas.

### Resumen de estudio

Define estos tipos y función:

```ts
export type StudySummary = {
  readonly runId: string;
  readonly drawCount: number;
  readonly drawTotalUnits: number;
  readonly drawMeanMilliUnits: number;
  readonly drawRangeUnits: number;
  readonly observationCount: number;
  readonly slopeMilliUnits: number;
  readonly interceptMilliUnits: number;
  readonly residualSquaresMilliUnits: number;
  readonly rSquaredMilli: number;
};

export type StudySummaryResult =
  | { readonly ok: true; readonly summary: StudySummary }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };

export function summarizeStudy(
  request: SimulationRequest,
  observations: readonly Observation[],
): StudySummaryResult;
```

La semántica es exacta:

- `summarizeStudy(request, observations)` llama a `summarizeSample(request)` y a
  `fitRegression(observations)`. Si la regresión falla, devuelve `ok: false` con los mismos
  errores y sin la propiedad `summary`.
- En otro caso devuelve `ok: true` con un nuevo `StudySummary` que contiene:
  - `runId`: `request.runId`.
  - `drawCount`, `drawTotalUnits`, `drawMeanMilliUnits` y `drawRangeUnits`: los valores
    correspondientes `drawCount`, `totalUnits`, `meanMilliUnits` y `rangeUnits` de
    `summarizeSample(request)`.
  - `observationCount`, `slopeMilliUnits`, `interceptMilliUnits`,
    `residualSquaresMilliUnits` y `rSquaredMilli`: los campos correspondientes del ajuste de
    regresión.
- Nunca muta `request`, `observations` ni sus elementos.

### API requerida y diseño de archivos

La biblioteca debe exportar al menos estos nombres con los tipos y firmas declarados. La
división de archivos es tu elección; se recomienda una división pequeña por responsabilidad.
Mantén el módulo puro y libre de React, APIs del navegador, almacenamiento, red, reloj y
llamadas aleatorias.

```ts
export type Channel = 'baseline' | 'stress';
export type SimulationRequest = {
  readonly runId: string;
  readonly channel: Channel;
  readonly seed: number;
  readonly drawCount: number;
  readonly offsetUnits: number;
  readonly weights: readonly number[];
};
export type Observation = {
  readonly pairId: string;
  readonly xUnits: number;
  readonly yUnits: number;
};
export type ParseCode =
  | 'not-object'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key';
export type ParseIssue = {
  readonly path: string;
  readonly code: ParseCode;
};
export type ParseResult =
  | { readonly ok: true; readonly request: SimulationRequest }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
export type SampleSummary = {
  readonly drawCount: number;
  readonly totalUnits: number;
  readonly minUnits: number;
  readonly maxUnits: number;
  readonly meanMilliUnits: number;
  readonly rangeUnits: number;
};
export type BatchCode = 'too-few-observations' | 'duplicate-pair' | 'zero-x-variance';
export type BatchIssue = {
  readonly path: string;
  readonly code: BatchCode;
};
export type BatchResult =
  | {
      readonly ok: true;
      readonly observationCount: number;
      readonly xSumUnits: number;
      readonly ySumUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };
export type RegressionFit = {
  readonly observationCount: number;
  readonly xSumUnits: number;
  readonly ySumUnits: number;
  readonly xMeanMilliUnits: number;
  readonly yMeanMilliUnits: number;
  readonly slopeMilliUnits: number;
  readonly interceptMilliUnits: number;
  readonly residualSumMilliUnits: number;
  readonly residualSquaresMilliUnits: number;
  readonly totalSquaresMilliUnits: number;
  readonly rSquaredMilli: number;
};
export type RegressionResult =
  | { readonly ok: true; readonly fit: RegressionFit }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };
export type StudySummary = {
  readonly runId: string;
  readonly drawCount: number;
  readonly drawTotalUnits: number;
  readonly drawMeanMilliUnits: number;
  readonly drawRangeUnits: number;
  readonly observationCount: number;
  readonly slopeMilliUnits: number;
  readonly interceptMilliUnits: number;
  readonly residualSquaresMilliUnits: number;
  readonly rSquaredMilli: number;
};
export type StudySummaryResult =
  | { readonly ok: true; readonly summary: StudySummary }
  | { readonly ok: false; readonly errors: readonly BatchIssue[] };
export const SAMPLE_REQUESTS: readonly SimulationRequest[];
export const SAMPLE_OBSERVATIONS: readonly Observation[];
export function parseSimulationRequest(raw: unknown): ParseResult;
export function nextSeedState(seed: number, channel: Channel): number;
export function drawUnits(request: SimulationRequest): readonly number[];
export function summarizeSample(request: SimulationRequest): SampleSummary;
export function validateObservationBatch(
  observations: readonly Observation[],
): BatchResult;
export function fitRegression(observations: readonly Observation[]): RegressionResult;
export function predictYMilliUnits(fit: RegressionFit, xUnits: number): number;
export function summarizeStudy(
  request: SimulationRequest,
  observations: readonly Observation[],
): StudySummaryResult;
```

### Comprueba tus resultados

La evaluación pide algunos resultados de los datos de ejemplo. Deriva a mano cada valor con las
reglas anteriores. Después compáralo con la salida de tu código. Esta guía no muestra los valores.
Si los dos resultados son distintos, busca la regla que leíste o programaste de otra manera.

### Verificación y límites honestos

Usa el compilador fijado TypeScript 7.0.2 con `strict` habilitado y Node.js de la línea base del
curso. Ejecuta `npx tsc --noEmit`, luego tu comando de pruebas en tu propia terminal o editor.
Registra cada comando real y su código de salida. Las pruebas deben cubrir:

- Modelo y datos de muestra: campos readonly, uniones literales, identificadores únicos, rangos
  válidos, filas y solicitudes de muestra exactas, total de cantidades de sorteos y límites de
  llamadas confiables.
- Entrada de solicitudes: cada código de análisis, orden de campos escalares de nivel superior,
  límites de cantidad de pesos 2 y 4, huecos y `undefined` explícito en pesos, cada regla de
  campo escalar y de peso, claves extra en cualquier lugar en orden alfabético, normalización de
  identificadores, coincidencia exacta de canal, valores límite, sin solicitud parcial, sin
  excepción por entrada incorrecta y sin mutación de entrada cruda congelada.
- Sorteos con semilla: ambas fórmulas de canal, switch exhaustivo, ciclo de pesos, secuencias de
  sorteos de muestra, totales, mínimo, máximo, media redondeada, rango y entradas congeladas.
- Validación de observaciones: orden de pares duplicados, listas con muy pocas observaciones
  incluida la vacía, varianza x cero, orden de fallos y sin totales parciales al fallar, sumas
  correctas y entradas congeladas.
- Regresión: propagación de lote inválido, suma, media, pendiente, intercepto, suma de residuos,
  cuadrados de residuos, cuadrados totales, redondeo de mitades y cero negativo, regla de R
  cuadrado con cuadrados totales cero, predicción desde el ajuste redondeado, comportamiento de
  redondeo fraccionario y entradas congeladas.
- Resumen de estudio y evidencia: cada campo de resumen en ambas ejecuciones de muestra,
  observaciones inválidas sin resumen, llamadas repetidas deterministas, las diez respuestas
  exactas derivadas en pruebas y evidencia que registra archivos, decisiones de diseño,
  comandos, códigos de salida, derivaciones y límites.

El compilador comprueba los tipos declarados. No demuestra que una función sea pura para toda
entrada ni que cada prueba cubra cada valor. Cada solicitud, observación, sorteo, coordenada,
valor de ajuste y unidad es sintético y se aplica solo a la muestra. D04 es un ejercicio
determinista del curso; no toma ni ofrece decisiones ni asesoría reales de simulación, muestreo,
estadística, regresión, pronóstico, ciencia, finanzas o inversión. El generador sintético no es
una norma real de números aleatorios y no se debe usar para seguridad ni muestreo sin sesgo. La
aplicación del curso no compila ni ejecuta el código fuente de tu proyecto (ADR 0014). La
compuerta de solo comprobaciones del curso comprueba tus respuestas exactas, cinco campos de
evidencia por parte y notas; no verifica tu código de biblioteca ni tus pruebas por ti. Las
comprobaciones automáticas y la revisión por agentes no son revisión humana, certificación de
español ni cumplimiento estadístico.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Los tipos, constantes y API requeridos existen con campos readonly, uniones literales y sin `any`, conversiones de tipo no comprobadas ni errores suprimidos inesperados. |
| AC-02 | `SAMPLE_REQUESTS` y `SAMPLE_OBSERVATIONS` coinciden exactamente con el brief con identificadores únicos válidos; las funciones leen campos y nunca fijan valores de muestra. |
| AC-03 | `parseSimulationRequest` rechaza valores que no son objetos planos, valida los campos escalares en orden con como máximo un problema por campo escalar, normaliza `runId`, acumula cada problema independiente, nunca lanza una excepción por entrada incorrecta y no devuelve una solicitud parcial. |
| AC-04 | `parseSimulationRequest` valida la cantidad del arreglo de pesos y cada peso en orden de índice incluidos huecos y `undefined`, aplica cada rango y tipo, y agrega los problemas de claves extra de nivel superior ordenados al final. |
| AC-05 | `nextSeedState` usa `switch` exhaustivo con `assertNever` para ambos canales; `drawUnits` hace ciclo de pesos y devuelve los sorteos exactos; `summarizeSample` devuelve la cantidad de sorteos, los totales, el mínimo, el máximo, la media redondeada y el rango exactos sin mutación. |
| AC-06 | `validateObservationBatch` informa identificadores de pares duplicados en orden almacenado, luego `too-few-observations` para menos de 3 observaciones, luego `zero-x-variance` para al menos 3 valores x iguales, no devuelve totales parciales al fallar, devuelve sumas exactas al tener éxito y nunca muta las entradas. |
| AC-07 | `fitRegression` reutiliza la validación de lotes, calcula la pendiente, el intercepto, la suma de residuos, los cuadrados de residuos, los cuadrados totales y los campos de diagnóstico redondeados exactos de mínimos cuadrados ordinarios con mitades hacia infinito positivo y cero normalizado a `0`, aplica la regla de R cuadrado con cuadrados totales cero, no devuelve `fit` al fallar y nunca muta las entradas. |
| AC-08 | `predictYMilliUnits` usa la pendiente y el intercepto redondeados; `summarizeStudy` combina campos de muestra y ajuste, propaga errores de lote sin resumen y nunca muta sus entradas. |
| AC-09 | Pruebas deterministas derivan cada valor de muestra, incluidas las diez respuestas exactas con aritmética intermedia y razonamiento por fila. |
| AC-10 | Las pruebas cubren cada código de análisis, cada rama de canal, ciclo de pesos, límites de cantidad y rango, huecos, claves extra ordenadas, lotes duplicados, cortos y con varianza x cero, redondeo, predicción, entradas vacías y congeladas y llamadas repetidas. |
| AC-11 | Todas las funciones son puras: sin React, navegador, almacenamiento, red, reloj, llamada a `Math.random`, `eval`, `new Function` ni código fuente generado; llamadas repetidas con entradas iguales dan resultados iguales; la biblioteca se mantiene dentro del alcance de D04 sin afirmaciones estadísticas ni de pronóstico reales. |
| AC-12 | La API requerida compila con las firmas declaradas; cada uno de los cinco campos de evidencia por parte no está en blanco; las notas del proyecto final caben dentro del límite de 2.000 caracteres; la evidencia enumera archivos, comandos, códigos de salida, decisiones de diseño, todas las derivaciones de muestra y límites, etiqueta todos los datos y reglas como ficticios con fuente y fecha anteriores, y no afirma cumplimiento estadístico, científico ni financiero real, revisión humana ni certificación de español. |
