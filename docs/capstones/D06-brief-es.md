# D06 — Motor de mecánica dimensional y termodinámica de Brindlemoor (ficticio)

Estado: brief opcional revisado del piloto, 2026-12-19. La evaluación de cinco partes está
registrada como `reviewed` en `apps/web/src/content/capstone-assessments.json`. El registro de
revisión y los límites están en [`D06-review.md`](D06-review.md). Inglés:
[`D06-brief-en.md`](D06-brief-en.md).

## Aviso de dominio ficticio

Todos los nombres de banco, identificadores, dimensiones, tipos de cantidad, valores, límites,
tolerancias, unidades, fórmulas, comprobaciones y reglas de este brief son sintéticos. Los datos,
fórmulas, comprobaciones y reglas son **datos ficticios del curso Categorical TypeScript D06**,
escritos el 2026-12-19. No son datos, reglas ni asesoría reales de ingeniería, física,
termodinámica, mecánica, seguridad, medio ambiente, industria, derecho, regulación ni metrología.
No se describe ni se cita ninguna organización, banco de pruebas, dispositivo, material,
constante física, sistema de unidades, norma, ley o registro reales. Los valores usan
`milli-units` sintéticas y puntuaciones sintéticas en `energyUnits`, no unidades del SI,
cantidades medidas ni constantes físicas reales. Este brief en español está emparejado con el
brief en inglés en [`D06-brief-en.md`](D06-brief-en.md); ambos son para el estudiante y deben
mantener el mismo significado.

## Brief del proyecto

### Título

D06 — Motor de mecánica dimensional y termodinámica de Brindlemoor (ficticio): cantidades
tipadas, entrada estricta de filas, álgebra de dimensiones, comprobaciones de balance térmico,
puntuaciones de energía mecánica y auditoría

### Situación

El banco de pruebas ficticio Brindlemoor necesita una biblioteca pequeña y confiable de
TypeScript para sus ejercicios sintéticos de mecánica dimensional y termodinámica. El banco
contiene filas de cantidades, bancos y ejecuciones térmicas, y estados mecánicos. La biblioteca
valida filas de cantidad no confiables, comprueba la coherencia de dimensiones, comprueba el
balance térmico y los límites de calor por banco, comprueba las puntuaciones de energía mecánica
y sus límites, e informa una auditoría completa del registro. Los revisores necesitan reglas
exactas que puedan probar sin laboratorio, instrumento, conexión de red, datos de medición reales
ni servicio externo.

Construyes una **biblioteca funcional pura de TypeScript**. Es dueña del modelo dimensional
readonly, la entrada estricta de filas de cantidad, el álgebra y las comprobaciones de
dimensiones, las comprobaciones térmicas, las comprobaciones de energía mecánica y la auditoría
del registro. No usa React, APIs del navegador, almacenamiento, red, reloj, llamadas aleatorias,
`any`, conversiones de tipo no comprobadas ni errores suprimidos inesperados. El espacio de
trabajo de la aplicación en este curso guarda solo tu código y tus notas; ejecutas TypeScript y
las pruebas en tu propia terminal o editor. D06 es un proyecto final opcional de dominio,
independiente de C01 a C06 y D01 a D05, y se abre después de los módulos piloto revisados M13 y
M14. No depende de un dispositivo de laboratorio, controlador de instrumentos, paquete de
simulación numérica, biblioteca de unidades, motor de física, norma de ingeniería ni fuente de
datos real.

### Alcance

Dentro del alcance:

- Un modelo tipado y readonly de cantidades, térmica y mecánica, resultado de análisis,
  resultado de dimensiones, resultado térmico, resultado mecánico, problema de integridad e
  informe de integridad, con uniones literales para dimensiones base, tipos de cantidad y todos
  los códigos de problemas.
- Una función estricta `parseQuantityRow` para valores no confiables con problemas acumulados en
  un orden fijo, normalización de identificadores, comprobaciones de campos escalares,
  comprobaciones de opciones, comprobaciones de enteros, comprobaciones de rangos y comprobaciones
  de claves extra.
- Álgebra de dimensiones con mapas de exponentes y igualdad, formato y dimensiones esperadas
  deterministas para cada tipo de cantidad, además de comprobaciones de dimensiones en orden
  almacenado.
- Comprobaciones deterministas de ejecuciones térmicas para bancos desconocidos, desequilibrio
  de residual de energía y límites de calor por banco, con reglas de frontera estrictas e
  inclusivas indicadas abajo.
- Comprobaciones deterministas de estados mecánicos para identificadores de estado duplicados y
  puntuaciones sintéticas de energía total por encima del límite indicado.
- Una auditoría del registro que acumula problemas de dimensiones, térmicos y mecánicos en un
  orden fijo de secciones e informa siempre conteos, totales, cantidad de problemas y `ok`.
- Cantidades, bancos térmicos, ejecuciones térmicas y estados mecánicos finitos de muestra,
  datos de prueba inválidos, una tabla de derivación, pruebas unitarias deterministas y evidencia
  escrita.

Fuera del alcance:

- Un motor de física real, simulador termodinámico, sistema de conversión de unidades,
  instrumento de laboratorio, sistema de adquisición de datos, herramienta de diseño de
  ingeniería, análisis de seguridad, sistema de control o calculadora de producción. La
  biblioteca trabaja solo con arreglos sintéticos y aritmética entera.
- Reglas, asesoría o decisiones reales de ingeniería, física, termodinámica, mecánica, seguridad,
  medio ambiente, industria, metrología, derecho o regulación. Las filas, fórmulas y puntuaciones
  son ejercicios aritméticos del curso con unidades y constantes sintéticas.
- Un backend, servidor de base de datos, cuentas, inicio de sesión, almacenamiento en servidor,
  sincronización en la nube, importación o exportación de archivos, correo, telemetría,
  analítica, un LLM, una clave de API, un SDK de proveedor o una CDN en tiempo de ejecución.
- Editar código del estudiante, compilar o ejecutar el código del estudiante en el navegador del
  curso (ADR 0014).
- Cumplimiento de ingeniería, física, seguridad, medio ambiente o regulación, certificación de
  accesibilidad ni certificación de español. Las comprobaciones automatizadas y la revisión de
  autoría son evidencia, no certificación.

### Modelo y datos de muestra

Define estos tipos con campos readonly y uniones literales. Las exportaciones de tu biblioteca
deben incluir todos los tipos nombrados aquí.

```ts
export type BaseDimension = 'L' | 'M' | 'T' | 'K';

export type Dimension = {
  readonly L: number;
  readonly M: number;
  readonly T: number;
  readonly K: number;
};

export type QuantityKind =
  | 'length'
  | 'mass'
  | 'time'
  | 'temperature'
  | 'velocity'
  | 'acceleration'
  | 'force'
  | 'energy'
  | 'power';

export type Quantity = {
  readonly quantityId: string;
  readonly benchId: string;
  readonly kind: QuantityKind;
  readonly dimension: Dimension;
  readonly valueMilli: number;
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
  | { readonly ok: true; readonly quantity: Quantity }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };

export type DimensionIssueCode = 'duplicate-quantity-id' | 'dimension-mismatch';

export type DimensionIssue = {
  readonly path: string;
  readonly code: DimensionIssueCode;
};

export type DimensionResult =
  | {
      readonly ok: true;
      readonly quantityCount: number;
      readonly mechanicalCount: number;
      readonly thermalCount: number;
      readonly totalValueMilli: number;
    }
  | { readonly ok: false; readonly errors: readonly DimensionIssue[] };

export type ThermalBench = {
  readonly benchId: string;
  readonly heatLimitMilli: number;
};

export type ThermalRun = {
  readonly runId: string;
  readonly benchId: string;
  readonly heatInMilli: number;
  readonly workInMilli: number;
  readonly heatOutMilli: number;
  readonly workOutMilli: number;
};

export type ThermalIssueCode = 'unknown-bench' | 'energy-imbalance' | 'heat-limit-exceeded';

export type ThermalIssue = {
  readonly path: string;
  readonly code: ThermalIssueCode;
};

export type ThermalResult =
  | {
      readonly ok: true;
      readonly benchCount: number;
      readonly runCount: number;
      readonly totalHeatInMilli: number;
      readonly totalWorkOutMilli: number;
    }
  | { readonly ok: false; readonly errors: readonly ThermalIssue[] };

export type MechanicalState = {
  readonly stateId: string;
  readonly benchId: string;
  readonly massUnits: number;
  readonly speedUnits: number;
  readonly heightUnits: number;
};

export type MechanicalIssueCode = 'duplicate-state-id' | 'energy-over-limit';

export type MechanicalIssue = {
  readonly path: string;
  readonly code: MechanicalIssueCode;
};

export type MechanicalResult =
  | {
      readonly ok: true;
      readonly stateCount: number;
      readonly totalKineticUnits: number;
      readonly totalPotentialUnits: number;
      readonly totalEnergyUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly MechanicalIssue[] };

export type IntegrityIssueCode = DimensionIssueCode | ThermalIssueCode | MechanicalIssueCode;

export type IntegrityIssue = {
  readonly path: string;
  readonly code: IntegrityIssueCode;
};

export type IntegrityReport = {
  readonly ok: boolean;
  readonly quantityCount: number;
  readonly benchCount: number;
  readonly runCount: number;
  readonly stateCount: number;
  readonly totalValueMilli: number;
  readonly totalHeatInMilli: number;
  readonly totalWorkOutMilli: number;
  readonly totalEnergyUnits: number;
  readonly issueCount: number;
  readonly issues: readonly IntegrityIssue[];
};
```

Una `Quantity` confiable tiene un `quantityId` que coincide con `/^QT-\d{3}$/`, un `benchId`
que coincide con `/^BN-\d{3}$/`, un `QuantityKind` válido, exponentes de dimensión enteros de
`-3` a `3` y un `valueMilli` entero de `100` a `90000`. Un `ThermalBench` confiable tiene un
`benchId` que coincide con `/^BN-\d{3}$/` y un `heatLimitMilli` entero de `100` a `90000`. Una
`ThermalRun` confiable tiene un `runId` que coincide con `/^TR-\d{3}$/`, un `benchId` que
coincide con `/^BN-\d{3}$/` y valores enteros `heatInMilli`, `workInMilli`, `heatOutMilli` y
`workOutMilli` de `0` a `90000`. Un `MechanicalState` confiable tiene un `stateId` que coincide
con `/^MS-\d{3}$/`, un `benchId` que coincide con `/^BN-\d{3}$/` y valores enteros `massUnits`,
`speedUnits` y `heightUnits` de `1` a `100`. Las constantes confiables y las cantidades
analizadas siguen estas reglas de campos. Las listas confiables usadas como entradas tienen
identificadores únicos y no se analizan otra vez.

Usa esta lista exacta de cantidades de muestra:

```ts
export const SAMPLE_QUANTITIES: readonly Quantity[] = [
  {
    quantityId: 'QT-101',
    benchId: 'BN-101',
    kind: 'length',
    dimension: { L: 1, M: 0, T: 0, K: 0 },
    valueMilli: 1200,
  },
  {
    quantityId: 'QT-102',
    benchId: 'BN-101',
    kind: 'mass',
    dimension: { L: 0, M: 1, T: 0, K: 0 },
    valueMilli: 3500,
  },
  {
    quantityId: 'QT-103',
    benchId: 'BN-102',
    kind: 'time',
    dimension: { L: 0, M: 0, T: 1, K: 0 },
    valueMilli: 2500,
  },
  {
    quantityId: 'QT-104',
    benchId: 'BN-102',
    kind: 'temperature',
    dimension: { L: 0, M: 0, T: 0, K: 1 },
    valueMilli: 4000,
  },
  {
    quantityId: 'QT-105',
    benchId: 'BN-102',
    kind: 'velocity',
    dimension: { L: 1, M: 0, T: -1, K: 0 },
    valueMilli: 6000,
  },
  {
    quantityId: 'QT-106',
    benchId: 'BN-103',
    kind: 'energy',
    dimension: { L: 2, M: 1, T: -2, K: 0 },
    valueMilli: 7500,
  },
];
```

### Validación y normalización de entrada de filas de cantidad

`parseQuantityRow(raw: unknown): ParseResult` valida un valor no confiable.

- Si `raw` no es un objeto plano, devuelve
  `{ ok: false, errors: [{ path: '$', code: 'not-object' }] }`. Un objeto plano tiene
  `Object.prototype` o `null` como prototipo. Rechaza `null`, arreglos, `Date`, `Map`, `Set`,
  instancias de clase y funciones.
- Si es un objeto plano, valida los ocho campos escalares en este orden exacto: `quantityId`,
  `benchId`, `kind`, `exponentL`, `exponentM`, `exponentT`, `exponentK`, `valueMilli`.
- Cada campo escalar produce como máximo un problema. Trata un `undefined` explícito como campo
  ausente: `missing-field`. Un valor con tipo incorrecto produce `invalid-type`.
- Para `quantityId` y `benchId`: una cadena se normaliza con `trim()` y `toUpperCase()`; el valor
  normalizado debe coincidir con `/^QT-\d{3}$/` o `/^BN-\d{3}$/`; si no, informa `invalid-id` en
  ese campo.
- Para `kind`: una cadena debe ser exactamente uno de los nueve valores de `QuantityKind`; si no,
  informa `invalid-option` en `kind`. No recortes ni cambies mayúsculas y minúsculas.
- Para `exponentL`, `exponentM`, `exponentT` y `exponentK`: exige un número finito, luego un
  entero (`not-integer`), luego un valor de `-3` a `3` (`out-of-range`).
- Para `valueMilli`: exige un número finito, luego un entero (`not-integer`), luego un valor de
  `100` a `90000` (`out-of-range`).
- Después de todos los campos escalares, enumera cada clave de nivel superior distinta de las
  ocho claves conocidas, ordena esos nombres de clave con el orden de cadena predeterminado de
  JavaScript y agrega un problema `{ path: key, code: 'unknown-key' }` por cada clave en ese
  orden.
- Si existe algún problema, devuelve solo `{ ok: false, errors }` sin una cantidad parcial. Si no,
  devuelve `{ ok: true, quantity }` con `quantityId` y `benchId` normalizados y un objeto nuevo
  `dimension: { L: exponentL, M: exponentM, T: exponentT, K: exponentK }`. Nunca mutes `raw`.

Usa este dato de prueba válido exacto y este dato de prueba inválido exacto en tus pruebas:

```ts
export const RAW_VALID_QUANTITY: unknown = {
  quantityId: '  qt-307 ',
  benchId: ' bn-102 ',
  kind: 'energy',
  exponentL: 2,
  exponentM: 1,
  exponentT: -2,
  exponentK: 0,
  valueMilli: 4200,
};

export const RAW_INVALID_QUANTITY: unknown = {
  quantityId: 'QT-7',
  benchId: 'bad',
  kind: 'force-ish',
  exponentL: 2,
  exponentM: 1,
  exponentT: -2,
  exponentK: 9,
  valueMilli: 12.5,
  alpha: true,
  zeta: 1,
};
```

`RAW_VALID_QUANTITY` se analiza como `quantityId: 'QT-307'`, `benchId: 'BN-102'`,
`kind: 'energy'`, `dimension: { L: 2, M: 1, T: -2, K: 0 }` y `valueMilli: 4200`.
`parseQuantityRow(RAW_INVALID_QUANTITY)` devuelve `ok: false` con `7` problemas en este orden
exacto:

- `quantityId` (`invalid-id`)
- `benchId` (`invalid-id`)
- `kind` (`invalid-option`)
- `exponentK` (`out-of-range`)
- `valueMilli` (`not-integer`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

### Álgebra de dimensiones y comprobaciones de coherencia

Define `DIMENSIONLESS: Dimension` como `{ L: 0, M: 0, T: 0, K: 0 }`. El álgebra de exponentes
trabaja solo con los cuatro componentes base:

- `multiplyDimensions(a, b)` devuelve las sumas por componente `a.L + b.L`, `a.M + b.M`,
  `a.T + b.T` y `a.K + b.K`.
- `divideDimensions(a, b)` devuelve las diferencias por componente `a.L - b.L`, `a.M - b.M`,
  `a.T - b.T` y `a.K - b.K`.
- `equalDimensions(a, b)` es `true` solo cuando los cuatro campos de exponente son iguales.
- `formatDimension(dimension)` devuelve la cadena
  `` `L${dimension.L}M${dimension.M}T${dimension.T}K${dimension.K}` `` sin separadores. Por
  ejemplo, `formatDimension({ L: 1, M: 1, T: -2, K: 0 })` es `L1M1T-2K0`.
- `expectedDimension(kind)` devuelve un objeto `Dimension` nuevo para el tipo usando este mapa
  exacto:

```ts
export const DIMENSIONLESS: Dimension = { L: 0, M: 0, T: 0, K: 0 };

const KIND_DIMENSIONS: Readonly<Record<QuantityKind, Dimension>> = {
  length: { L: 1, M: 0, T: 0, K: 0 },
  mass: { L: 0, M: 1, T: 0, K: 0 },
  time: { L: 0, M: 0, T: 1, K: 0 },
  temperature: { L: 0, M: 0, T: 0, K: 1 },
  velocity: { L: 1, M: 0, T: -1, K: 0 },
  acceleration: { L: 1, M: 0, T: -2, K: 0 },
  force: { L: 1, M: 1, T: -2, K: 0 },
  energy: { L: 2, M: 1, T: -2, K: 0 },
  power: { L: 2, M: 1, T: -3, K: 0 },
};

export function multiplyDimensions(a: Dimension, b: Dimension): Dimension;
export function divideDimensions(a: Dimension, b: Dimension): Dimension;
export function equalDimensions(a: Dimension, b: Dimension): boolean;
export function formatDimension(dimension: Dimension): string;
export function expectedDimension(kind: QuantityKind): Dimension;
```

`validateDimensions(quantities: readonly Quantity[]): DimensionResult` comprueba cantidades
confiables en orden almacenado:

- Para cada fila en el índice `i`, primero comprueba el identificador primario. Si
  `quantityId` ya se vio, agrega
  `{ path: `quantities[${i}].quantityId`, code: 'duplicate-quantity-id' }`; si no, regístralo
  como visto. Registra la primera aparición aunque la fila tenga otro problema.
- Luego compara `row.dimension` con `expectedDimension(row.kind)` usando `equalDimensions`. Si
  difieren, agrega `{ path: `quantities[${i}].dimension`, code: 'dimension-mismatch' }`.
- Si existe algún problema, devuelve `{ ok: false, errors }` sin conteos ni totales parciales.
- Al tener éxito, devuelve:
  - `quantityCount`: cantidad de filas de entrada.
  - `mechanicalCount`: cantidad de filas con `dimension.K === 0`.
  - `thermalCount`: cantidad de filas con `dimension.K !== 0`.
  - `totalValueMilli`: suma de `valueMilli` de cada fila.
- Una entrada vacía devuelve `ok: true` con cada conteo y total igual a cero. Nunca mutes las
  entradas.

Usa este dato de prueba inválido exacto en tus pruebas:

```ts
export const INVALID_DIMENSION_QUANTITIES: readonly Quantity[] = [
  {
    quantityId: 'QT-201',
    benchId: 'BN-101',
    kind: 'length',
    dimension: { L: 1, M: 0, T: 0, K: 0 },
    valueMilli: 1000,
  },
  {
    quantityId: 'QT-201',
    benchId: 'BN-101',
    kind: 'mass',
    dimension: { L: 0, M: 1, T: 0, K: 0 },
    valueMilli: 2000,
  },
  {
    quantityId: 'QT-202',
    benchId: 'BN-101',
    kind: 'velocity',
    dimension: { L: 1, M: 0, T: 0, K: 0 },
    valueMilli: 3000,
  },
  {
    quantityId: 'QT-203',
    benchId: 'BN-102',
    kind: 'force',
    dimension: { L: 2, M: 1, T: -2, K: 0 },
    valueMilli: 4000,
  },
  {
    quantityId: 'QT-204',
    benchId: 'BN-102',
    kind: 'energy',
    dimension: { L: 2, M: 1, T: -2, K: 1 },
    valueMilli: 5000,
  },
  {
    quantityId: 'QT-205',
    benchId: 'BN-102',
    kind: 'power',
    dimension: { L: 2, M: 1, T: -2, K: 0 },
    valueMilli: 6000,
  },
];
```

`validateDimensions(INVALID_DIMENSION_QUANTITIES)` devuelve `ok: false` con `5` problemas en
este orden exacto: `quantities[1].quantityId` (`duplicate-quantity-id`),
`quantities[2].dimension` (`dimension-mismatch`), `quantities[3].dimension`
(`dimension-mismatch`), `quantities[4].dimension` (`dimension-mismatch`) y
`quantities[5].dimension` (`dimension-mismatch`). La fila `2` es una velocidad con `T: 0` en
lugar de `T: -1`; la fila `3` es una fuerza con `L: 2` en lugar de `L: 1`; la fila `4` es una
fila de energía con `K: 1` en lugar de `K: 0`; la fila `5` es una fila de potencia con `T: -2`
en lugar de `T: -3`.

### Balance térmico, comprobaciones de ejecuciones y límites de calor por banco

Exporta `BALANCE_TOLERANCE_MILLI = 25`. Define el residual sintético de una ejecución como:

```text
residualMilli = heatInMilli + workInMilli - heatOutMilli - workOutMilli
```

`checkThermalRuns(benches: readonly ThermalBench[], runs: readonly ThermalRun[]): ThermalResult`
comprueba bancos y ejecuciones confiables:

- Primero, en orden almacenado de ejecuciones, informa
  `{ path: `runs[${i}].benchId`, code: 'unknown-bench' }` cuando `run.benchId` no coincide con
  ningún identificador de banco.
- Segundo, en orden almacenado de ejecuciones, calcula el residual e informa
  `{ path: `runs[${i}].residualMilli`, code: 'energy-imbalance' }` solo cuando
  `Math.abs(residualMilli) > BALANCE_TOLERANCE_MILLI`. Un residual absoluto igual a la tolerancia
  está equilibrado.
- Tercero, en orden almacenado de bancos, suma `heatInMilli` de las ejecuciones cuyo `benchId`
  coincide con el `benchId` de ese banco. Un identificador de banco desconocido no coincide con
  ningún banco y no contribuye a ningún total de banco. Informa
  `{ path: `benches[${i}].heatLimitMilli`, code: 'heat-limit-exceeded' }` solo cuando la suma es
  estrictamente mayor que `heatLimitMilli`. Una suma igual al límite está permitida.
- Si existe algún problema, devuelve `{ ok: false, errors }` sin conteos ni totales parciales.
- Al tener éxito, devuelve:
  - `benchCount`: cantidad de bancos de entrada.
  - `runCount`: cantidad de ejecuciones de entrada.
  - `totalHeatInMilli`: suma de `heatInMilli` de cada ejecución.
  - `totalWorkOutMilli`: suma de `workOutMilli` de cada ejecución.
- Entradas vacías devuelven `ok: true` con cada conteo y total igual a cero. Nunca mutes las
  entradas.

Usa estos bancos y ejecuciones de muestra exactos:

```ts
export const BALANCE_TOLERANCE_MILLI = 25;

export const SAMPLE_THERMAL_BENCHES: readonly ThermalBench[] = [
  { benchId: 'BN-101', heatLimitMilli: 6000 },
  { benchId: 'BN-102', heatLimitMilli: 5000 },
  { benchId: 'BN-103', heatLimitMilli: 4000 },
  { benchId: 'BN-104', heatLimitMilli: 3000 },
];

export const SAMPLE_THERMAL_RUNS: readonly ThermalRun[] = [
  {
    runId: 'TR-101',
    benchId: 'BN-101',
    heatInMilli: 3000,
    workInMilli: 400,
    heatOutMilli: 2400,
    workOutMilli: 1000,
  },
  {
    runId: 'TR-102',
    benchId: 'BN-101',
    heatInMilli: 1800,
    workInMilli: 200,
    heatOutMilli: 1500,
    workOutMilli: 490,
  },
  {
    runId: 'TR-103',
    benchId: 'BN-102',
    heatInMilli: 2500,
    workInMilli: 100,
    heatOutMilli: 2000,
    workOutMilli: 580,
  },
  {
    runId: 'TR-104',
    benchId: 'BN-102',
    heatInMilli: 1600,
    workInMilli: 50,
    heatOutMilli: 1200,
    workOutMilli: 470,
  },
  {
    runId: 'TR-105',
    benchId: 'BN-103',
    heatInMilli: 3500,
    workInMilli: 150,
    heatOutMilli: 2700,
    workOutMilli: 925,
  },
];
```

Para las ejecuciones de muestra, los residuales son `0`, `10`, `20`, `-20` y `25`, así que todas
las ejecuciones están equilibradas. Los totales de calor por banco son
`BN-101: 3000+1800=4800` con límite `6000`, `BN-102: 2500+1600=4100` con límite `5000`,
`BN-103: 3500` con límite `4000`, y `BN-104: 0` con límite `3000`.
`checkThermalRuns(SAMPLE_THERMAL_BENCHES, SAMPLE_THERMAL_RUNS)` devuelve `ok: true` con
`benchCount: 4`, `runCount: 5`, `totalHeatInMilli: 12400` y
`totalWorkOutMilli: 3465`.

Usa este dato de prueba inválido exacto en tus pruebas:

```ts
export const INVALID_THERMAL_BENCHES: readonly ThermalBench[] = [
  { benchId: 'BN-201', heatLimitMilli: 2000 },
  { benchId: 'BN-202', heatLimitMilli: 2500 },
  { benchId: 'BN-203', heatLimitMilli: 2500 },
];

export const INVALID_THERMAL_RUNS: readonly ThermalRun[] = [
  {
    runId: 'TR-201',
    benchId: 'BN-201',
    heatInMilli: 1500,
    workInMilli: 100,
    heatOutMilli: 1200,
    workOutMilli: 400,
  },
  {
    runId: 'TR-202',
    benchId: 'BN-999',
    heatInMilli: 500,
    workInMilli: 50,
    heatOutMilli: 400,
    workOutMilli: 150,
  },
  {
    runId: 'TR-203',
    benchId: 'BN-202',
    heatInMilli: 1800,
    workInMilli: 200,
    heatOutMilli: 1500,
    workOutMilli: 474,
  },
  {
    runId: 'TR-204',
    benchId: 'BN-202',
    heatInMilli: 1000,
    workInMilli: 0,
    heatOutMilli: 900,
    workOutMilli: 100,
  },
  {
    runId: 'TR-205',
    benchId: 'BN-203',
    heatInMilli: 2600,
    workInMilli: 100,
    heatOutMilli: 2200,
    workOutMilli: 520,
  },
  {
    runId: 'TR-206',
    benchId: 'BN-998',
    heatInMilli: 300,
    workInMilli: 0,
    heatOutMilli: 300,
    workOutMilli: 0,
  },
];
```

`checkThermalRuns(INVALID_THERMAL_BENCHES, INVALID_THERMAL_RUNS)` devuelve `ok: false` con `5`
problemas en este orden exacto:

- `runs[1].benchId` (`unknown-bench`) para `BN-999`.
- `runs[5].benchId` (`unknown-bench`) para `BN-998`.
- `runs[2].residualMilli` (`energy-imbalance`) porque `1800+200-1500-474=26`, mayor que `25`.
- `benches[1].heatLimitMilli` (`heat-limit-exceeded`) porque `BN-202` recibe
  `1800+1000=2800`, mayor que el límite `2500`.
- `benches[2].heatLimitMilli` (`heat-limit-exceeded`) porque `BN-203` recibe `2600`, mayor que
  el límite `2500`.

`BN-201` recibe `1500` con límite `2000`, y `TR-205` tiene residual
`2600+100-2200-520=-20`, así que ninguno agrega un problema.

### Puntuaciones de energía mecánica y comprobaciones de estado

Las reglas mecánicas usan puntuaciones sintéticas del curso, no fórmulas físicas reales de
energía. Exporta `HEIGHT_ENERGY_FACTOR = 10` y `MECHANICAL_LIMIT_UNITS = 20000`. Para un estado:

```text
kineticScore = massUnits * speedUnits * speedUnits
potentialScore = massUnits * heightUnits * HEIGHT_ENERGY_FACTOR
totalEnergyScore = kineticScore + potentialScore
```

`checkMechanics(states: readonly MechanicalState[]): MechanicalResult` comprueba estados
confiables en orden almacenado:

- Para cada estado en el índice `i`, primero comprueba `stateId` en un conjunto de vistos. Si ya
  se vio, agrega `{ path: `states[${i}].stateId`, code: 'duplicate-state-id' }`; si no, regístralo
  como visto. Registra la primera aparición aunque la fila supere el límite.
- Luego calcula `totalEnergyScore` con las fórmulas de arriba y agrega
  `{ path: `states[${i}].energyUnits`, code: 'energy-over-limit' }` solo cuando la puntuación es
  estrictamente mayor que `MECHANICAL_LIMIT_UNITS`. Una puntuación igual al límite está
  permitida.
- Si existe algún problema, devuelve `{ ok: false, errors }` sin conteos ni totales parciales.
- Al tener éxito, devuelve `stateCount`, `totalKineticUnits`, `totalPotentialUnits` y
  `totalEnergyUnits` calculados con aritmética entera sobre todos los estados.
- Una entrada vacía devuelve `ok: true` con cada conteo y total igual a cero. Nunca mutes las
  entradas.

Usa estas constantes y estados de muestra exactos:

```ts
export const HEIGHT_ENERGY_FACTOR = 10;
export const MECHANICAL_LIMIT_UNITS = 20000;

export const SAMPLE_MECHANICAL_STATES: readonly MechanicalState[] = [
  { stateId: 'MS-101', benchId: 'BN-101', massUnits: 2, speedUnits: 10, heightUnits: 5 },
  { stateId: 'MS-102', benchId: 'BN-101', massUnits: 3, speedUnits: 20, heightUnits: 10 },
  { stateId: 'MS-103', benchId: 'BN-102', massUnits: 4, speedUnits: 15, heightUnits: 20 },
  { stateId: 'MS-104', benchId: 'BN-103', massUnits: 5, speedUnits: 10, heightUnits: 25 },
  { stateId: 'MS-105', benchId: 'BN-103', massUnits: 2, speedUnits: 30, heightUnits: 5 },
];
```

Para los estados de muestra, las puntuaciones cinéticas son `200`, `1200`, `900`, `500` y
`1800`; las puntuaciones potenciales son `100`, `300`, `800`, `1250` y `100`; los totales son
`300`, `1500`, `1700`, `1750` y `1900`. Cada puntuación es como máximo `20000`.
`checkMechanics(SAMPLE_MECHANICAL_STATES)` devuelve `ok: true` con `stateCount: 5`,
`totalKineticUnits: 4600`, `totalPotentialUnits: 2550` y `totalEnergyUnits: 7150`.

Usa este dato de prueba inválido exacto en tus pruebas:

```ts
export const INVALID_MECHANICAL_STATES: readonly MechanicalState[] = [
  { stateId: 'MS-201', benchId: 'BN-101', massUnits: 2, speedUnits: 10, heightUnits: 5 },
  { stateId: 'MS-201', benchId: 'BN-101', massUnits: 3, speedUnits: 20, heightUnits: 10 },
  { stateId: 'MS-202', benchId: 'BN-101', massUnits: 6, speedUnits: 50, heightUnits: 50 },
  { stateId: 'MS-203', benchId: 'BN-101', massUnits: 8, speedUnits: 50, heightUnits: 50 },
  { stateId: 'MS-204', benchId: 'BN-102', massUnits: 9, speedUnits: 50, heightUnits: 50 },
  { stateId: 'MS-205', benchId: 'BN-102', massUnits: 10, speedUnits: 50, heightUnits: 50 },
];
```

`checkMechanics(INVALID_MECHANICAL_STATES)` devuelve `ok: false` con `4` problemas en este orden
exacto:

- `states[1].stateId` (`duplicate-state-id`) porque `MS-201` se repite.
- `states[3].energyUnits` (`energy-over-limit`) porque `MS-203` obtiene
  `8*50*50 + 8*50*10 = 20000 + 4000 = 24000`.
- `states[4].energyUnits` (`energy-over-limit`) porque `MS-204` obtiene
  `9*50*50 + 9*50*10 = 22500 + 4500 = 27000`.
- `states[5].energyUnits` (`energy-over-limit`) porque `MS-205` obtiene
  `10*50*50 + 10*50*10 = 25000 + 5000 = 30000`.

`MS-202` obtiene `6*50*50 + 6*50*10 = 15000 + 3000 = 18000`, así que no tiene problema de
energía, y la fila duplicada `MS-201` obtiene `1500`, así que solo tiene el problema de duplicado.

### Auditoría del registro

`auditRegistry(quantities, benches, runs, states)` combina las tres comprobaciones en este orden
fijo de secciones:

1. Cada problema de `validateDimensions`, en su orden.
2. Cada problema de `checkThermalRuns`, en su orden.
3. Cada problema de `checkMechanics`, en su orden.

Devuelve siempre un `IntegrityReport` nuevo, aunque existan problemas. Contiene:

- `ok`: `true` cuando `issues.length === 0`; si no, `false`.
- `quantityCount`, `benchCount`, `runCount` y `stateCount`: las longitudes de las listas de
  entrada.
- `totalValueMilli`: suma de `valueMilli` de cada cantidad.
- `totalHeatInMilli`: suma de `heatInMilli` de cada ejecución.
- `totalWorkOutMilli`: suma de `workOutMilli` de cada ejecución.
- `totalEnergyUnits`: suma de `totalEnergyScore` de cada estado.
- `issueCount`: `issues.length`.
- `issues`: los problemas acumulados en orden exacto.

Calcula cada total y conteo aunque existan problemas. Las listas vacías dan `ok: true`, conteos
en cero, totales en cero, `issueCount: 0` e `issues: []`. Nunca mutes las entradas ni sus
elementos.

Usa estos datos de prueba inválidos exactos del registro en tus pruebas:

```ts
export const INVALID_REGISTRY_QUANTITIES: readonly Quantity[] = [
  {
    quantityId: 'QT-301',
    benchId: 'BN-301',
    kind: 'length',
    dimension: { L: 1, M: 0, T: 0, K: 0 },
    valueMilli: 1000,
  },
  {
    quantityId: 'QT-301',
    benchId: 'BN-301',
    kind: 'mass',
    dimension: { L: 0, M: 1, T: 0, K: 0 },
    valueMilli: 2000,
  },
  {
    quantityId: 'QT-302',
    benchId: 'BN-301',
    kind: 'velocity',
    dimension: { L: 1, M: 0, T: 0, K: 0 },
    valueMilli: 3000,
  },
];

export const INVALID_REGISTRY_BENCHES: readonly ThermalBench[] = [
  { benchId: 'BN-301', heatLimitMilli: 3000 },
  { benchId: 'BN-302', heatLimitMilli: 2500 },
];
```

```ts
export const INVALID_REGISTRY_RUNS: readonly ThermalRun[] = [
  {
    runId: 'TR-301',
    benchId: 'BN-301',
    heatInMilli: 1000,
    workInMilli: 0,
    heatOutMilli: 1000,
    workOutMilli: 0,
  },
  {
    runId: 'TR-302',
    benchId: 'BN-999',
    heatInMilli: 500,
    workInMilli: 0,
    heatOutMilli: 500,
    workOutMilli: 0,
  },
  {
    runId: 'TR-303',
    benchId: 'BN-302',
    heatInMilli: 2200,
    workInMilli: 0,
    heatOutMilli: 2000,
    workOutMilli: 100,
  },
];

export const INVALID_REGISTRY_STATES: readonly MechanicalState[] = [
  { stateId: 'MS-301', benchId: 'BN-301', massUnits: 2, speedUnits: 10, heightUnits: 5 },
  { stateId: 'MS-301', benchId: 'BN-301', massUnits: 1, speedUnits: 1, heightUnits: 1 },
  { stateId: 'MS-302', benchId: 'BN-101', massUnits: 8, speedUnits: 50, heightUnits: 50 },
];
```

Llama a `auditRegistry` con esos cuatro datos de prueba inválidos. Devuelve `ok: false` con
`quantityCount: 3`, `benchCount: 2`, `runCount: 3`, `stateCount: 3`, `totalValueMilli: 6000`,
`totalHeatInMilli: 3700`, `totalWorkOutMilli: 100`, `totalEnergyUnits: 24311`,
`issueCount: 6` y estos problemas en este orden exacto:

- `quantities[1].quantityId` (`duplicate-quantity-id`)
- `quantities[2].dimension` (`dimension-mismatch`)
- `runs[1].benchId` (`unknown-bench`)
- `runs[2].residualMilli` (`energy-imbalance`)
- `states[1].stateId` (`duplicate-state-id`)
- `states[2].energyUnits` (`energy-over-limit`)

Los totales salen de `1000+2000+3000=6000` para valores, `1000+500+2200=3700` para calor de
entrada, `0+0+100=100` para trabajo de salida, y `300+11+24000=24311` para energía: la fila `0`
de `MS-301` obtiene `2*10*10 + 2*5*10 = 200+100=300`; la fila duplicada `MS-301` obtiene
`1*1*1 + 1*1*10 = 1+10=11`; y `MS-302` obtiene `8*50*50 + 8*50*10 = 20000+4000=24000`.
`TR-303` tiene residual `2200+0-2000-100=100`, y `BN-302` recibe `2200` con límite `2500`, así
que no hay problema de límite de calor. Para el registro de muestra, `auditRegistry` devuelve
`ok: true`, conteos `6`, `4`, `5` y `5`, totales `24700`, `12400`, `3465` y `7150`,
`issueCount: 0` e `issues: []`.

### API y organización de archivos requeridas

La biblioteca debe exportar al menos cada tipo del bloque de modelo y estos nombres de valores y
funciones con los tipos y firmas declarados. La división de archivos es tu elección; se
recomienda una división pequeña por responsabilidad. Mantén el módulo puro y libre de React,
APIs del navegador, almacenamiento, red, reloj y llamadas aleatorias.

```ts
export const DIMENSIONLESS: Dimension;
export const BALANCE_TOLERANCE_MILLI = 25;
export const HEIGHT_ENERGY_FACTOR = 10;
export const MECHANICAL_LIMIT_UNITS = 20000;
export const SAMPLE_QUANTITIES: readonly Quantity[];
export const RAW_VALID_QUANTITY: unknown;
export const RAW_INVALID_QUANTITY: unknown;
export const INVALID_DIMENSION_QUANTITIES: readonly Quantity[];
export const SAMPLE_THERMAL_BENCHES: readonly ThermalBench[];
export const SAMPLE_THERMAL_RUNS: readonly ThermalRun[];
export const INVALID_THERMAL_BENCHES: readonly ThermalBench[];
export const INVALID_THERMAL_RUNS: readonly ThermalRun[];
export const SAMPLE_MECHANICAL_STATES: readonly MechanicalState[];
export const INVALID_MECHANICAL_STATES: readonly MechanicalState[];
export const INVALID_REGISTRY_QUANTITIES: readonly Quantity[];
export const INVALID_REGISTRY_BENCHES: readonly ThermalBench[];
export const INVALID_REGISTRY_RUNS: readonly ThermalRun[];
export const INVALID_REGISTRY_STATES: readonly MechanicalState[];
export function multiplyDimensions(a: Dimension, b: Dimension): Dimension;
export function divideDimensions(a: Dimension, b: Dimension): Dimension;
export function equalDimensions(a: Dimension, b: Dimension): boolean;
export function formatDimension(dimension: Dimension): string;
export function expectedDimension(kind: QuantityKind): Dimension;
export function parseQuantityRow(raw: unknown): ParseResult;
export function validateDimensions(quantities: readonly Quantity[]): DimensionResult;
export function checkThermalRuns(
  benches: readonly ThermalBench[],
  runs: readonly ThermalRun[],
): ThermalResult;
export function checkMechanics(states: readonly MechanicalState[]): MechanicalResult;
export function auditRegistry(
  quantities: readonly Quantity[],
  benches: readonly ThermalBench[],
  runs: readonly ThermalRun[],
  states: readonly MechanicalState[],
): IntegrityReport;
```

### Derivaciones de muestra

| Comprobación | Valor | Derivación |
|---|---|---|
| Cantidad de cantidades de muestra | `6` | `SAMPLE_QUANTITIES` tiene seis filas, `QT-101` a `QT-106`. |
| Cantidad de problemas de cantidad inválida | `7` | `RAW_INVALID_QUANTITY` da `quantityId` (`invalid-id`), `benchId` (`invalid-id`), `kind` (`invalid-option`), `exponentK` (`out-of-range`), `valueMilli` (`not-integer`), `alpha` (`unknown-key`) y `zeta` (`unknown-key`). |
| Valor total de muestra en mili | `24700` | `1200+3500+2500+4000+6000+7500=24700`. |
| Cantidad de problemas de dimensión inválida | `5` | `INVALID_DIMENSION_QUANTITIES` da `quantities[1].quantityId` (`duplicate-quantity-id`) y discrepancias en `quantities[2].dimension`, `quantities[3].dimension`, `quantities[4].dimension` y `quantities[5].dimension`. |
| Cantidad de bancos de muestra | `4` | `SAMPLE_THERMAL_BENCHES` tiene cuatro filas, `BN-101` a `BN-104`. |
| Cantidad de problemas térmicos inválidos | `5` | `INVALID_THERMAL_BENCHES` e `INVALID_THERMAL_RUNS` dan `runs[1].benchId` (`unknown-bench`), `runs[5].benchId` (`unknown-bench`), `runs[2].residualMilli` (`energy-imbalance`), `benches[1].heatLimitMilli` (`heat-limit-exceeded`) y `benches[2].heatLimitMilli` (`heat-limit-exceeded`). |
| Cantidad de estados mecánicos de muestra | `5` | `SAMPLE_MECHANICAL_STATES` tiene cinco filas, `MS-101` a `MS-105`. |
| Cantidad de problemas mecánicos inválidos | `4` | `INVALID_MECHANICAL_STATES` da `states[1].stateId` (`duplicate-state-id`) y `energy-over-limit` en `states[3].energyUnits`, `states[4].energyUnits` y `states[5].energyUnits`. |
| Unidades de energía total de muestra | `7150` | Las puntuaciones cinéticas son `200+1200+900+500+1800=4600`; las potenciales son `100+300+800+1250+100=2550`; total `4600+2550=7150`. |
| Cantidad de problemas de auditoría | `6` | `INVALID_REGISTRY_*` da `quantities[1].quantityId` (`duplicate-quantity-id`), `quantities[2].dimension` (`dimension-mismatch`), `runs[1].benchId` (`unknown-bench`), `runs[2].residualMilli` (`energy-imbalance`), `states[1].stateId` (`duplicate-state-id`) y `states[2].energyUnits` (`energy-over-limit`). |

El registro de muestra tiene cero problemas de integridad. Los datos de prueba inválidos son
filas válidas en sus campos cuyos problemas son reglas de dimensión, balance, límite o auditoría,
como se indica en cada sección.

### Verificación y límites honestos

Usa el compilador fijado TypeScript 7.0.2 con `strict` activado y Node.js de la base del curso.
Ejecuta `npx tsc --noEmit` y luego tu comando de pruebas en tu propia terminal o editor. Registra
cada comando real y su código de salida. Las pruebas deben cubrir:

- Modelo y datos de muestra: campos readonly, uniones literales, identificadores únicos, rangos
  válidos, filas de muestra exactas, conteos totales, valor total, energía total y límites de
  llamadas confiables.
- Entrada de cantidades: cada código de análisis, orden de campos escalares, normalización de
  identificadores, coincidencia exacta de opciones, cada regla de campo y tipo, valores límite,
  claves extra en cualquier lugar con orden ordenado, rechazo de valores que no son objetos
  planos, sin cantidad parcial, sin excepción en entrada inválida y sin mutación de la entrada
  cruda congelada.
- Dimensiones: leyes de álgebra de dimensiones sobre los tipos indicados, formato, cada
  asignación de tipo esperado, identificadores duplicados, discrepancias, registro de primeras
  apariciones, listas vacías, orden de fallos, sin conteos ni totales parciales al fallar,
  conteos y totales de éxito y entradas congeladas.
- Comprobaciones térmicas: bancos desconocidos, aritmética de residuales, tolerancia de balance
  inclusiva, regla estricta de límite de calor, sumas de calor por banco, orden de fallos, sin
  totales parciales al fallar, conteos y totales de éxito y entradas congeladas.
- Comprobaciones mecánicas: puntuaciones sintéticas cinética, potencial y total, estados
  duplicados, límite estricto de energía, orden de fallos, sin totales parciales al fallar,
  conteos y totales de éxito y entradas congeladas.
- Auditoría y evidencia: cada problema de dimensión, térmico y mecánico en orden exacto, totales
  en éxito y fallo, `ok`, `issueCount`, listas vacías, llamadas repetidas deterministas, las diez
  respuestas exactas derivadas en pruebas y evidencia que registra archivos, decisiones de
  diseño, comandos, códigos de salida, derivaciones y límites.

El compilador comprueba los tipos declarados. No demuestra que una función sea pura para toda
entrada ni que cada prueba cubra cada valor. Cada banco, cantidad, ejecución, estado, límite,
tolerancia, puntuación y unidad es sintético y se aplica solo a la muestra. D06 es un ejercicio
determinista del curso; no toma ni ofrece decisiones o asesoría reales de ingeniería, física,
termodinámica, mecánica, seguridad, medio ambiente, industria, metrología, derecho o regulación,
y no describe ni valida un instrumento, sistema de unidades o norma de ingeniería reales. La
aplicación del curso no compila ni ejecuta el código fuente de tu proyecto (ADR 0014). La
compuerta de solo comprobaciones del curso comprueba tus respuestas exactas, cinco campos de
evidencia por parte y notas; no verifica tu código de biblioteca ni tus pruebas por ti. Las
comprobaciones automatizadas y la revisión de autoría no son revisión humana, certificación de
español ni cumplimiento regulatorio.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Los tipos, constantes y API requeridos existen con campos readonly, uniones literales y sin `any`, conversiones de tipo no comprobadas ni errores suprimidos inesperados. |
| AC-02 | `SAMPLE_QUANTITIES`, `SAMPLE_THERMAL_BENCHES`, `SAMPLE_THERMAL_RUNS` y `SAMPLE_MECHANICAL_STATES` coinciden exactamente con el brief con identificadores únicos válidos; las funciones leen campos y nunca fijan valores de muestra. |
| AC-03 | `parseQuantityRow` rechaza valores que no son objetos planos, valida campos escalares en el orden indicado con como máximo un problema por campo escalar, normaliza ambos identificadores, compara `kind` de forma exacta, acumula cada problema independiente, nunca lanza una excepción por entrada inválida y no devuelve una cantidad parcial. |
| AC-04 | `parseQuantityRow` aplica cada regla de tipo, entero, opción, identificador, exponente y valor, agrega al final los problemas de claves extra de nivel superior ordenados, aplica límites y devuelve una cantidad normalizada nueva sin mutación. |
| AC-05 | Las funciones de álgebra de dimensiones usan exponentes por componente, igualdad estructural, formato canónico y el mapa exacto de tipos; `validateDimensions` informa identificadores duplicados y discrepancias de tipo en el orden indicado, registra primeras apariciones, no devuelve totales parciales al fallar, devuelve conteos exactos y valor total al tener éxito y maneja entradas vacías y congeladas. |
| AC-06 | `checkThermalRuns` informa bancos desconocidos, desequilibrio sobre la tolerancia y exceso de calor en el orden indicado con tolerancia inclusiva y comparación estricta de límite de calor, no devuelve totales parciales al fallar, devuelve conteos y totales exactos al tener éxito y nunca muta entradas. |
| AC-07 | `checkMechanics` calcula puntuaciones sintéticas cinética, potencial y total, informa estados duplicados y energía sobre el límite en el orden indicado con comparación estrictamente mayor, no devuelve totales parciales al fallar, devuelve conteos y totales exactos al tener éxito y nunca muta entradas. |
| AC-08 | `auditRegistry` acumula cada problema de dimensión, térmico y mecánico en el orden indicado, devuelve siempre `ok`, conteos, totales, `issueCount` y problemas, calcula totales en éxito y fallo y nunca muta entradas. |
| AC-09 | Pruebas deterministas derivan cada valor de muestra, incluidas las diez respuestas exactas con aritmética intermedia y razonamiento por fila. |
| AC-10 | Las pruebas cubren cada código de análisis, cada código de problema de dimensión, térmico y mecánico, valores límite, listas vacías, claves extra ordenadas, identificadores duplicados, entradas congeladas, llamadas repetidas y las diez respuestas. |
| AC-11 | Todas las funciones son puras: sin React, navegador, almacenamiento, red, reloj, llamada a `Math.random`, `eval`, `new Function` ni código generado; llamadas repetidas con entradas iguales dan resultados iguales; la biblioteca permanece dentro del alcance de D06 sin afirmaciones reales de ingeniería, física o seguridad. |
| AC-12 | La API requerida compila con las firmas declaradas; cada uno de los cinco campos de evidencia por parte no está en blanco; las notas del proyecto caben dentro del límite de 2,000 caracteres; la evidencia enumera archivos, comandos, códigos de salida, decisiones de diseño, todas las derivaciones de muestra y límites, etiqueta todos los datos y reglas como ficticios con fuente y fecha arriba, y no afirma resultados reales de ingeniería, física, termodinámica, seguridad, medio ambiente, derecho o regulación, revisión humana ni certificación de español. |
