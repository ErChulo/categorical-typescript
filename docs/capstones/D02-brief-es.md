# D02 — Motor de flujos de bonos y duración de Alder Basin (ficticio)

Estado: brief piloto opcional revisado, 2026-12-19. La evaluación de cinco partes está
registrada como `reviewed` en `apps/web/src/content/capstone-assessments.json`. El registro de
revisión y sus límites están en [`D02-review.md`](D02-review.md). Inglés:
[`D02-brief-en.md`](D02-brief-en.md).

## Aviso de dominio ficticio

Todos los nombres de oficina, identificadores de bonos, identificadores de emisores, frecuencias,
niveles de crédito, precios, números, fechas, diferenciales de crédito, rendimientos de mercado,
puntos básicos, factores, pisos y reglas de este brief son sintéticos. Los datos, fórmulas y
reglas son **datos ficticios del curso Categorical TypeScript D02**, escritos el 2026-12-19. No
son datos, fórmulas, reglas ni consejo reales de precios de bonos, flujos de caja, duración,
rendimiento, tasas de interés, inversión, contabilidad, impuestos, legales ni regulatorios. No
se describe ni se cita ningún bono, emisor, mesa de bonos, mercado, índice, curva de
rendimiento, estatuto, regulación, oficina ni registro real. `faceUnits`, `couponUnits`,
`principalUnits`, `totalUnits`, `undiscountedUnits`, `presentValueUnits` y los valores de
duración son unidades sintéticas del curso, no dinero. `couponRateBps`, `marketYieldBps`, los
diferenciales, rendimientos y factores de descuento son convenciones ficticias del curso en
puntos básicos o enteros, no tasas ni cotizaciones reales de mercado. Este brief en español está
emparejado con el brief en inglés [`D02-brief-en.md`](D02-brief-en.md); ambos son para el
estudiante y deben mantener el mismo significado.

## Brief del proyecto

### Título

D02 — Motor de flujos de bonos y duración de Alder Basin (ficticio): recepción tipada de bonos,
calendarios de flujos de caja, valor presente, duración y resumen de cartera

### Situación

La mesa ficticia de bonos Alder Basin necesita una biblioteca pequeña y confiable de TypeScript
para sus términos sintéticos de bonos. La mesa registra bonos con tres frecuencias de cupón y
tres niveles de crédito. Debe normalizar y validar cada hoja de términos, construir los flujos
de caja de cupones y principal, calcular rendimientos de descuento ficticios, factores de
descuento, valor presente y duración, clasificar el precio de cada bono y resumir una cartera
antes y después de una sacudida sintética de rendimiento. Los revisores necesitan reglas exactas
que puedan probar sin conexión de red, sin fuente de datos de mercado y sin un sistema real de
negociación.

Construyes una **biblioteca funcional pura de TypeScript**. Posee el modelo readonly, la
validación, el calendario de cupones, el factor de descuento, la valoración, la duración, el
lote de cartera y el resumen. No usa React, APIs del navegador, almacenamiento, red, reloj,
llamadas aleatorias, `any`, conversiones de tipo no comprobadas ni errores suprimidos
inesperados. El espacio de trabajo de la app de este curso guarda solo tu código fuente y tus
notas; ejecutas TypeScript y las pruebas en tu propia terminal o editor. D02 es un capstone
opcional de dominio, independiente de C01 a C06 y D01, y se abre después de los módulos piloto
revisados M13 y M14. No depende de una biblioteca de pensiones, de siniestros ni de un sistema
de mercado de bonos.

### Alcance

Dentro del alcance:

- Un modelo tipado y readonly de términos de bono, flujo de caja y valoración con uniones
  literales para frecuencia de cupón, nivel de crédito y clase de precio.
- Una función estricta `parseBondTerms` para valores no confiables con problemas acumulados en
  un orden fijo, normalización de identificadores y comprobación de claves extra.
- Periodos por año, diferenciales de crédito, rendimientos por periodo, cupón por periodo,
  calendario de flujos de caja y factor de descuento entero deterministas.
- Valor presente, duración en años para el factor lineal, clasificación de precio y
  valoración determinista con un rendimiento de mercado base y después de un cambio sintético de
  +100 puntos básicos.
- Valoración de cartera en el orden guardado y un resumen con conteos, totales y duraciones
  ponderadas por valor presente.
- Bonos de muestra finitos, una tabla de verificación, pruebas unitarias deterministas y
  evidencia escrita.

Fuera del alcance:

- Bonos reales, precios de bonos, curvas de rendimiento, duración, tasas de interés, riesgo de
  crédito, mercados, inversiones, contabilidad, impuestos, facturación o reglas legales reales;
  dinero, moneda, potencias de capitalización, convenciones de conteo de días, interés
  acumulado, incumplimiento, prepago, opciones de compra, inflación ni negociación.
- Backend, base de datos, cuentas, inicio de sesión, almacenamiento en servidor,
  sincronización en la nube, fuente de datos de mercado, importación o exportación de archivos,
  correo electrónico, telemetría, analítica, un LLM, una clave de API, un SDK de proveedor o un
  CDN en tiempo de ejecución.
- Editar, compilar o ejecutar código del estudiante en el navegador del curso (ADR 0014).
- Almacenamiento a prueba de manipulación o una afirmación de seguridad. C01 a C06 ya cubren una
  compuerta de capstone de solo comprobaciones; D02 reutiliza esa compuerta sin cambiarla.
- Cumplimiento financiero, de inversión o regulatorio real, certificación de accesibilidad o
  certificación de español. Las comprobaciones automatizadas y la revisión del autor son
  evidencia, no certificación.

### Modelo y bonos de muestra

Define estos tipos con campos readonly y uniones literales:

```ts
export type CouponFrequency = 'annual' | 'semiannual' | 'quarterly';
export type CreditTier = 'prime' | 'seasoned' | 'speculative';
export type PriceClass = 'premium' | 'par' | 'discount';

export type BondTerms = {
  readonly bondId: string;
  readonly issuerId: string;
  readonly frequency: CouponFrequency;
  readonly creditTier: CreditTier;
  readonly faceUnits: number;
  readonly couponRateBps: number;
  readonly yearsToMaturity: number;
};

export type CashFlow = {
  readonly period: number;
  readonly couponUnits: number;
  readonly principalUnits: number;
  readonly totalUnits: number;
};

export type BondValuation = {
  readonly terms: BondTerms;
  readonly cashFlows: readonly CashFlow[];
  readonly periodYieldBps: number;
  readonly undiscountedUnits: number;
  readonly presentValueUnits: number;
  readonly durationMilliYears: number;
  readonly priceClass: PriceClass;
};
```

Un `BondTerms` es válido en memoria cuando su identificador de bono coincide con
`/^AB-\d{3}$/`, su identificador de emisor coincide con `/^IS-\d{4}$/`, su frecuencia y nivel de
crédito son literales válidos, `faceUnits` es un entero de 100 a 100000, `couponRateBps` es un
entero de 0 a 2000 y `yearsToMaturity` es un entero de 1 a 30. Las llamadas de valoración
confiables usan un `marketYieldBps` entero no negativo de 0 a 2000, como la constante de
rendimiento de mercado base siguiente. Los valores `BondTerms` confiables nunca provienen de una
entrada no validada.

Define esta lista exacta de bonos de muestra ficticios y el rendimiento de mercado base:

```ts
export const BASE_MARKET_YIELD_BPS = 450;

export const SAMPLE_BONDS: readonly BondTerms[] = [
  {
    bondId: 'AB-101',
    issuerId: 'IS-2026',
    frequency: 'annual',
    creditTier: 'prime',
    faceUnits: 1000,
    couponRateBps: 400,
    yearsToMaturity: 4,
  },
  {
    bondId: 'AB-102',
    issuerId: 'IS-2026',
    frequency: 'semiannual',
    creditTier: 'seasoned',
    faceUnits: 1000,
    couponRateBps: 600,
    yearsToMaturity: 3,
  },
  {
    bondId: 'AB-103',
    issuerId: 'IS-2027',
    frequency: 'quarterly',
    creditTier: 'speculative',
    faceUnits: 2000,
    couponRateBps: 800,
    yearsToMaturity: 2,
  },
  {
    bondId: 'AB-104',
    issuerId: 'IS-2027',
    frequency: 'annual',
    creditTier: 'seasoned',
    faceUnits: 500,
    couponRateBps: 0,
    yearsToMaturity: 2,
  },
  {
    bondId: 'AB-105',
    issuerId: 'IS-2028',
    frequency: 'semiannual',
    creditTier: 'prime',
    faceUnits: 1500,
    couponRateBps: 500,
    yearsToMaturity: 2,
  },
  {
    bondId: 'AB-106',
    issuerId: 'IS-2028',
    frequency: 'quarterly',
    creditTier: 'seasoned',
    faceUnits: 800,
    couponRateBps: 700,
    yearsToMaturity: 1,
  },
];
```

Los seis bonos usan identificadores `AB-101` a `AB-106`, únicos dentro de la muestra. Son filas
sintéticas del curso y no se derivan de un bono, emisor o mercado real.

### Validación y normalización de entrada

Una hoja de términos de bono importada o analizada no es confiable. Define:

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
  | { readonly ok: true; readonly terms: BondTerms }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
```

Escribe:

```ts
export function parseBondTerms(raw: unknown): ParseResult;
```

`parseBondTerms(raw)` nunca lanza una excepción por una entrada inválida. Devuelve `ok: false`
con todos los problemas independientes y sin términos parciales, u `ok: true` con los términos
normalizados. Sigue este orden y estas reglas exactas:

1. Si `raw` no es un objeto plano (así que `null`, un arreglo, un primitivo, una función, una
   `Date`, un `Map` o una instancia de clase falla), devuelve un problema en la ruta `$` con el
   código `not-object` y detente.
2. Valida los campos en este orden: `bondId`, `issuerId`, `frequency`, `creditTier`,
   `faceUnits`, `couponRateBps`, `yearsToMaturity`. Cada campo escalar produce como máximo un
   problema.
3. Cualquier clave extra (una clave distinta de los siete campos conocidos), esté donde esté
   en el objeto de entrada, da `unknown-key` en el nombre de la clave. Las claves extra se
   ordenan en orden ascendente de cadena JavaScript por defecto (`sort()`) y se agregan después
   de todos los problemas de los campos escalares.
4. `bondId`: ausente o `undefined` da `missing-field`; un valor que no es cadena da
   `invalid-type`; en otro caso recorta el espacio en blanco alrededor y convierte a mayúsculas.
   Si el valor normalizado no coincide con `/^AB-\d{3}$/`, da `invalid-id`; en otro caso conserva
   el valor normalizado.
5. `issuerId`: ausente o `undefined` da `missing-field`; un valor que no es cadena da
   `invalid-type`; en otro caso recorta el espacio en blanco alrededor y convierte a mayúsculas.
   Si el valor normalizado no coincide con `/^IS-\d{4}$/`, da `invalid-id`; en otro caso conserva
   el valor normalizado.
6. `frequency`: ausente o `undefined` da `missing-field`; un valor que no es cadena da
   `invalid-type`; una cadena distinta de `'annual'`, `'semiannual'` o `'quarterly'` da
   `invalid-option`.
7. `creditTier`: ausente o `undefined` da `missing-field`; un valor que no es cadena da
   `invalid-type`; una cadena distinta de `'prime'`, `'seasoned'` o `'speculative'` da
   `invalid-option`.
8. `faceUnits`: ausente o `undefined` da `missing-field`; un valor que no es número o no es
   finito da `invalid-type`; un número finito no entero da `not-integer`; un valor menor que 100
   o mayor que 100000 da `out-of-range`.
9. `couponRateBps`: ausente o `undefined` da `missing-field`; un valor que no es número o no es
   finito da `invalid-type`; un número finito no entero da `not-integer`; un valor menor que 0 o
   mayor que 2000 da `out-of-range`.
10. `yearsToMaturity`: ausente o `undefined` da `missing-field`; un valor que no es número o no
    es finito da `invalid-type`; un número finito no entero da `not-integer`; un valor menor que
    1 o mayor que 30 da `out-of-range`.
11. Si existe algún problema, devuelve `ok: false` con todos los problemas exactamente en el
    orden anterior. En otro caso devuelve `ok: true` y el `BondTerms` normalizado.

Usa estos dos fixtures exactos en tus pruebas:

```ts
const RAW_VALID_BOND = {
  bondId: '  ab-107  ',
  issuerId: ' is-2030 ',
  frequency: 'quarterly',
  creditTier: 'seasoned',
  faceUnits: 1200,
  couponRateBps: 450,
  yearsToMaturity: 2,
};

const RAW_INVALID_BOND = {
  bondId: '  ',
  issuerId: 'IS-2030',
  frequency: 4,
  creditTier: 'gold',
  faceUnits: 99,
  couponRateBps: 12.5,
  yearsToMaturity: 40,
  zeta: true,
  alpha: 1,
};
```

`parseBondTerms(RAW_VALID_BOND)` devuelve `ok: true` con el identificador de bono `AB-107` y el
identificador de emisor `IS-2030`. `parseBondTerms(RAW_INVALID_BOND)` devuelve `ok: false` con
estos ocho problemas en este orden exacto:

- `bondId` (`invalid-id`)
- `frequency` (`invalid-type`)
- `creditTier` (`invalid-option`)
- `faceUnits` (`out-of-range`)
- `couponRateBps` (`not-integer`)
- `yearsToMaturity` (`out-of-range`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

### Calendario de cupones, diferenciales de crédito y factores de descuento

Define estas funciones auxiliares y funciones:

```ts
export function periodsPerYear(frequency: CouponFrequency): number;
export function creditSpreadBps(tier: CreditTier): number;
export function couponPerPeriodUnits(terms: BondTerms): number;
export function periodYieldBps(terms: BondTerms, marketYieldBps: number): number;
export function buildCashFlows(terms: BondTerms): readonly CashFlow[];
export function discountFactorTenThousandths(period: number, periodYieldBps: number): number;
```

Usa un `switch` exhaustivo con una rama por defecto `assertNever(value: never): never` sobre
cada unión literal en `periodsPerYear` y `creditSpreadBps`. No uses una conversión no comprobada
ni un respaldo silencioso. Las reglas ficticias exactas son sintéticas:

- `periodsPerYear(frequency)`: `'annual'` da `1`; `'semiannual'` da `2`; `'quarterly'` da `4`.
- `creditSpreadBps(tier)`: `'prime'` da `25`; `'seasoned'` da `75`; `'speculative'` da `160`.
- `couponPerPeriodUnits(terms)` es
  `Math.floor((terms.faceUnits * terms.couponRateBps) / (10000 * periodsPerYear(terms.frequency)))`.
- `periodYieldBps(terms, marketYieldBps)` es
  `Math.floor((marketYieldBps + creditSpreadBps(terms.creditTier)) / periodsPerYear(terms.frequency))`.
  Usa aritmética entera en ese orden; no redondees hacia arriba.
- `buildCashFlows(terms)` devuelve una lista nueva con un flujo por cada periodo desde `1` hasta
  `terms.yearsToMaturity * periodsPerYear(terms.frequency)` en orden ascendente. Cada flujo tiene
  `couponUnits: couponPerPeriodUnits(terms)` y `principalUnits: terms.faceUnits` en el periodo
  final y `principalUnits: 0` en cada periodo anterior. `totalUnits` es
  `couponUnits + principalUnits`. Nunca muta `terms`.
- `discountFactorTenThousandths(period, periodYieldBps)` es
  `Math.max(10000 - period * periodYieldBps, 1000)`. Es un factor de descuento ficticio lineal en
  diezmilésimas con un piso de `1000`, no una fórmula de capitalización.

### Valor presente, duración y escenarios de rendimiento

Define estas funciones:

```ts
export function presentValueUnits(flows: readonly CashFlow[], periodYieldBps: number): number;
export function durationMilliYears(
  flows: readonly CashFlow[],
  periodYieldBps: number,
  periodsPerYear: number,
): number;
export function priceClass(presentValueUnits: number, faceUnits: number): PriceClass;
export function valueBond(terms: BondTerms, marketYieldBps: number): BondValuation;
```

La semántica es exacta:

- Para un flujo, las unidades descontadas son
  `Math.floor((flow.totalUnits * discountFactorTenThousandths(flow.period, periodYieldBps)) / 10000)`.
- `presentValueUnits(flows, periodYieldBps)` suma las unidades descontadas de cada flujo en orden
  y devuelve `0` para una lista vacía. Nunca muta `flows`.
- `durationMilliYears(flows, periodYieldBps, periodsPerYear)` mide la parte del valor presente que
  quita una unidad de rendimiento anual, `D = sum((t / m) * CF) / PV`. Aquí `t` es el periodo,
  `m` es `periodsPerYear` y `CF` es `flow.totalUnits`. Sea `totalPresentValue` el valor de
  `presentValueUnits(flows, periodYieldBps)`. Si es `0`, devuelve `0`. Sea `weighted` la suma de
  `flow.period * flow.totalUnits * 1000` sobre los flujos cuyo factor de descuento está por encima
  del piso `1000`. Devuelve `Math.floor(weighted / (periodsPerYear * totalPresentValue))`.
- Por qué esta fórmula: el factor es una recta, `1 - t * y / m`, así que su pendiente en el
  rendimiento anual `y` es `-t / m`. Una división por `1 + y / m` corresponde a un factor
  compuesto. Aquí es incorrecta.
- El piso del factor: un flujo en el piso conserva su valor cuando sube el rendimiento. Suma `0` a
  `weighted` y permanece en `totalPresentValue`. Si todos los flujos están en el piso, la duración
  es `0`.
- Comprueba tu fórmula antes de los pisos: `D * PV * 0.01` debe estar cerca del valor presente que
  quita un cambio de +100 puntos básicos. Es una estimación de primer orden, no una igualdad,
  porque cada flujo descontado y cada rendimiento por periodo se redondea hacia abajo.
- `priceClass(presentValue, faceUnits)` devuelve `'premium'` cuando `presentValue > faceUnits`,
  `'par'` cuando son iguales y `'discount'` cuando `presentValue < faceUnits`.
- `valueBond(terms, marketYieldBps)` construye los flujos de caja con `buildCashFlows(terms)`,
  calcula `periodYieldBps(terms, marketYieldBps)`, el valor presente, la duración y la clase
  de precio, y devuelve un `BondValuation` con los `terms` de entrada, los `cashFlows` nuevos, el
  rendimiento por periodo, `undiscountedUnits` como la suma de cada `flow.totalUnits`, el valor
  presente, la duración y la clase de precio. Nunca muta `terms`.
- Un escenario sintético de +100 puntos básicos valora los mismos términos en
  `marketYieldBps + 100`. Por ejemplo, el escenario de muestra usa `BASE_MARKET_YIELD_BPS` y
  `BASE_MARKET_YIELD_BPS + 100`.

### Valoración de cartera y resumen

Define estos tipos y funciones:

```ts
export type FrequencyCounts = Readonly<Record<CouponFrequency, number>>;
export type CreditTierCounts = Readonly<Record<CreditTier, number>>;
export type PriceClassCounts = Readonly<Record<PriceClass, number>>;

export type PortfolioSummary = {
  readonly bondCount: number;
  readonly frequencyCounts: FrequencyCounts;
  readonly tierCounts: CreditTierCounts;
  readonly priceClassCounts: PriceClassCounts;
  readonly totalFaceUnits: number;
  readonly totalUndiscountedUnits: number;
  readonly totalPresentValueUnits: number;
  readonly weightedDurationMilliYears: number;
};

export function valuePortfolio(
  bonds: readonly BondTerms[],
  marketYieldBps: number,
): readonly BondValuation[];
export function portfolioSummary(valuations: readonly BondValuation[]): PortfolioSummary;
```

La semántica es exacta:

- `valuePortfolio(bonds, marketYieldBps)` transforma `bonds` en
  `valueBond(terms, marketYieldBps)` en el orden guardado y nunca muta `bonds`.
- `portfolioSummary(valuations)` devuelve:
  - `bondCount`: la cantidad de valoraciones.
  - `frequencyCounts`: cero para `annual`, `semiannual` y `quarterly`, luego un conteo por cada
    `valuation.terms.frequency`.
  - `tierCounts`: cero para `prime`, `seasoned` y `speculative`, luego un conteo por cada
    `valuation.terms.creditTier`.
  - `priceClassCounts`: cero para `premium`, `par` y `discount`, luego un conteo por cada
    `valuation.priceClass`.
  - `totalFaceUnits`: la suma de `valuation.terms.faceUnits`.
  - `totalUndiscountedUnits`: la suma de `valuation.undiscountedUnits`.
  - `totalPresentValueUnits`: la suma de `valuation.presentValueUnits`.
  - `weightedDurationMilliYears`: `0` cuando `totalPresentValueUnits` es `0`; en otro caso
    `Math.floor((suma sobre valoraciones de durationMilliYears * presentValueUnits) / totalPresentValueUnits)`.
  - Una lista vacía de valoraciones devuelve todos los conteos, totales, duraciones y `bondCount`
    en `0`.

La cartera de muestra empieza con `valuePortfolio(SAMPLE_BONDS, BASE_MARKET_YIELD_BPS)`, se
resume con `portfolioSummary` y se valora otra vez en `BASE_MARKET_YIELD_BPS + 100` para comparar
el valor presente total antes y después de la sacudida sintética de rendimiento.

### API requerida y diseño de archivos

La biblioteca debe exportar al menos estos nombres con los tipos y firmas declarados. La
división en archivos es tu elección; se recomienda una división pequeña por responsabilidad.
Mantén el módulo puro y libre de React, APIs del navegador, almacenamiento, red, reloj y
llamadas aleatorias.

```ts
export type CouponFrequency = 'annual' | 'semiannual' | 'quarterly';
export type CreditTier = 'prime' | 'seasoned' | 'speculative';
export type PriceClass = 'premium' | 'par' | 'discount';
export type BondTerms = {
  readonly bondId: string;
  readonly issuerId: string;
  readonly frequency: CouponFrequency;
  readonly creditTier: CreditTier;
  readonly faceUnits: number;
  readonly couponRateBps: number;
  readonly yearsToMaturity: number;
};
export type CashFlow = {
  readonly period: number;
  readonly couponUnits: number;
  readonly principalUnits: number;
  readonly totalUnits: number;
};
export type BondValuation = {
  readonly terms: BondTerms;
  readonly cashFlows: readonly CashFlow[];
  readonly periodYieldBps: number;
  readonly undiscountedUnits: number;
  readonly presentValueUnits: number;
  readonly durationMilliYears: number;
  readonly priceClass: PriceClass;
};
export type FrequencyCounts = Readonly<Record<CouponFrequency, number>>;
export type CreditTierCounts = Readonly<Record<CreditTier, number>>;
export type PriceClassCounts = Readonly<Record<PriceClass, number>>;
export type PortfolioSummary = {
  readonly bondCount: number;
  readonly frequencyCounts: FrequencyCounts;
  readonly tierCounts: CreditTierCounts;
  readonly priceClassCounts: PriceClassCounts;
  readonly totalFaceUnits: number;
  readonly totalUndiscountedUnits: number;
  readonly totalPresentValueUnits: number;
  readonly weightedDurationMilliYears: number;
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
  | { readonly ok: true; readonly terms: BondTerms }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
export const BASE_MARKET_YIELD_BPS: number;
export const SAMPLE_BONDS: readonly BondTerms[];
export function parseBondTerms(raw: unknown): ParseResult;
export function periodsPerYear(frequency: CouponFrequency): number;
export function creditSpreadBps(tier: CreditTier): number;
export function couponPerPeriodUnits(terms: BondTerms): number;
export function periodYieldBps(terms: BondTerms, marketYieldBps: number): number;
export function discountFactorTenThousandths(period: number, periodYieldBps: number): number;
export function buildCashFlows(terms: BondTerms): readonly CashFlow[];
export function presentValueUnits(flows: readonly CashFlow[], periodYieldBps: number): number;
export function durationMilliYears(
  flows: readonly CashFlow[],
  periodYieldBps: number,
  periodsPerYear: number,
): number;
export function priceClass(presentValueUnits: number, faceUnits: number): PriceClass;
export function valueBond(terms: BondTerms, marketYieldBps: number): BondValuation;
export function valuePortfolio(
  bonds: readonly BondTerms[],
  marketYieldBps: number,
): readonly BondValuation[];
export function portfolioSummary(valuations: readonly BondValuation[]): PortfolioSummary;
```

### Derivaciones de muestra

| Comprobación | Valor | Derivación |
|---|---|---|
| Cantidad de bonos de muestra | `6` | `SAMPLE_BONDS` tiene seis filas, `AB-101` a `AB-106`. |
| Cantidad de problemas de términos inválidos | `8` | `RAW_INVALID_BOND` da `bondId` (`invalid-id`), `frequency` (`invalid-type`), `creditTier` (`invalid-option`), `faceUnits` (`out-of-range`), `couponRateBps` (`not-integer`), `yearsToMaturity` (`out-of-range`), `alpha` (`unknown-key`) y `zeta` (`unknown-key`). |
| Secuencia de cantidad de periodos | `4,6,8,2,4,4` | Las filas usan años por periodos al año: `4*1=4`, `3*2=6`, `2*4=8`, `2*1=2`, `2*2=4`, `1*4=4`. |
| Total de unidades de cupón | `864` | El cupón por periodo es `40,30,40,0,37,14`; multiplica por los periodos `4,6,8,2,4,4`: `160+180+320+0+148+56=864`. |
| Valor presente de AB-103 en el rendimiento base | `2050` | Trimestral especulativo: rendimiento de descuento `450+160=610`, rendimiento por periodo `floor(610/4)=152`, cupón `floor(2000*800/(10000*4))=40`, flujo final `2040`, factores `9848,9696,9544,9392,9240,9088,8936,8784`, flujos descontados `39,38,38,37,36,36,35,1791`, suma `2050`. |
| Valor presente de AB-103 después de +100 pb | `2008` | Rendimiento de mercado `450+100=550`, rendimiento de descuento `550+160=710`, rendimiento por periodo `floor(710/4)=177`, factores `9823,9646,9469,9292,9115,8938,8761,8584`, flujos descontados `39,38,37,37,36,35,35,1751`, suma `2008`. |
| Secuencia de clase de precio | `discount,premium,premium,discount,discount,premium` | Los valores presentes base son `950,1004,2050,447,1496,810`; compáralos con los nominales `1000,1000,2000,500,1500,800`: menor es `discount`, mayor es `premium`. |
| Duración ponderada en mili-años | `2529` | Los flujos ponderados por años `4400,3315,4360,1000,3185,835` divididos por `950,1004,2050,447,1496,810` dan las duraciones por fila `4631,3301,2126,2237,2129,1030`; suma ponderada `17091177`, `floor(17091177/6757)=2529`. |
| Total de unidades sin descontar | `7664` | Los nominales suman `1000+1000+2000+500+1500+800=6800`; los cupones suman `864`; `6800+864=7664`. Los totales por fila son `1160,1180,2320,500,1648,856`. |
| Caída total de valor presente tras +100 pb | `171` | El valor presente total base es `950+1004+2050+447+1496+810=6757`; los totales a +100 son `905+972+2008+437+1462+802=6586`; `6757-6586=171`. |

Tabla de bonos de muestra:

| Bono | Periodos | Cupón por periodo | Rendimiento de descuento pb | Rendimiento por periodo pb | Sin descontar | VP a 450 | VP a 550 | Clase de precio | Duración en mili-años |
|---|---:|---:|---:|---:|---:|---:|---:|---|---:|
| `AB-101` | 4 | 40 | 475 | 475 | 1160 | 950 | 905 | `discount` | 4631 |
| `AB-102` | 6 | 30 | 525 | 262 | 1180 | 1004 | 972 | `premium` | 3301 |
| `AB-103` | 8 | 40 | 610 | 152 | 2320 | 2050 | 2008 | `premium` | 2126 |
| `AB-104` | 2 | 0 | 525 | 525 | 500 | 447 | 437 | `discount` | 2237 |
| `AB-105` | 4 | 37 | 475 | 237 | 1648 | 1496 | 1462 | `discount` | 2129 |
| `AB-106` | 4 | 14 | 525 | 131 | 856 | 810 | 802 | `premium` | 1030 |

El resumen de la cartera de muestra en `BASE_MARKET_YIELD_BPS` tiene `bondCount: 6`,
`frequencyCounts: { annual: 2, semiannual: 2, quarterly: 2 }`,
`tierCounts: { prime: 2, seasoned: 3, speculative: 1 }`,
`priceClassCounts: { premium: 3, par: 0, discount: 3 }`, `totalFaceUnits: 6800`,
`totalUndiscountedUnits: 7664`, `totalPresentValueUnits: 6757`,
y `weightedDurationMilliYears: 2529`. En
`BASE_MARKET_YIELD_BPS + 100`, `totalPresentValueUnits` es `6586`.

### Verificación y límites honestos

Usa el compilador fijado TypeScript 7.0.2 con `strict` activado y Node.js de la base del curso.
Ejecuta `npx tsc --noEmit`, luego tu comando de pruebas en tu propia terminal o editor. Registra
cada comando real y su código de salida. Las pruebas deben cubrir:

- Modelo y bonos de muestra: campos readonly, uniones literales, identificadores únicos, rangos
  válidos, filas de muestra exactas, constante de rendimiento base y límites de llamadas
  confiables.
- Análisis de entrada: cada código de problema, orden de campos, orden de claves extra, rechazo
  de objetos que no son planos, normalización, valores límite, sin términos parciales y sin
  excepciones ante entradas inválidas.
- Calendario de cupones: funciones exhaustivas de frecuencia y nivel, piso del cupón, piso del
  rendimiento por periodo, diferenciales de crédito, longitud del calendario, ubicación de cupón
  y principal, totales de unidades, piso del factor de descuento e inmutabilidad de entradas.
- Valoración y duración: piso por flujo, entradas vacías, clases de precio, valores presentes
  base y a +100, el piso de duración, un flujo en el piso del factor, la guarda de valor presente cero y
  entradas congeladas.
- Cartera: orden guardado, conteos de frecuencia/nivel/clase de precio, totales de nominal, sin
  descontar y VP, duraciones ponderadas por valor presente, resumen vacío y sin mutación.
- Determinismo y evidencia: llamadas repetidas con entradas iguales o congeladas devuelven
  resultados iguales, las diez respuestas exactas se derivan en las pruebas y la evidencia
  registra archivos, decisiones de diseño, comandos, códigos de salida, derivaciones y límites.

El compilador comprueba los tipos declarados. No demuestra que una función sea pura para toda
entrada ni que cada prueba cubra cada valor. Cada bono, emisor, precio, diferencial, factor,
número y unidad es sintético y se aplica solo a la muestra. D02 no toma ninguna decisión ni da
consejo real de bonos, mercado, inversión, finanzas, contabilidad, impuestos ni leyes. La app
del curso no compila ni ejecuta el código fuente de tu proyecto (ADR 0014). La compuerta de solo
comprobaciones del curso comprueba tus respuestas exactas, cinco campos de evidencia por parte y
tus notas; no verifica tu código de biblioteca ni tus pruebas por ti.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Los tipos, constantes y API requeridos existen con campos readonly, uniones literales y sin `any`, conversiones de tipo no comprobadas ni errores suprimidos inesperados. |
| AC-02 | `SAMPLE_BONDS` y `BASE_MARKET_YIELD_BPS` coinciden exactamente con el brief; las funciones leen campos y nunca fijan valores de muestra. |
| AC-03 | `parseBondTerms` valida cada campo en el orden indicado, rechaza objetos que no son planos, normaliza identificadores, ordena claves extra, acumula cada problema independiente y nunca lanza una excepción ni devuelve términos parciales. |
| AC-04 | `periodsPerYear` y `creditSpreadBps` usan `switch` exhaustivo con `assertNever`; `couponPerPeriodUnits`, `periodYieldBps`, `discountFactorTenThousandths` y `buildCashFlows` cumplen la aritmética entera, los pisos, la ubicación en el calendario y las reglas de inmutabilidad exactas. |
| AC-05 | `presentValueUnits` descuenta cada flujo con el factor y el piso exactos, suma los flujos en orden, devuelve cero para flujos vacíos y nunca muta las entradas. |
| AC-06 | `durationMilliYears` implementa la suma exacta ponderada por años, la regla del piso del factor, el piso entero y la guarda de cero; `valueBond` devuelve cada campo declarado de valoración sin mutar los términos. |
| AC-07 | `priceClass` distingue con exactitud premium, par y discount; `valuePortfolio` conserva el orden guardado y `portfolioSummary` devuelve cada conteo, total y duración ponderada por valor presente, incluidos ceros para una lista vacía. |
| AC-08 | Pruebas deterministas derivan cada valor de muestra, incluidos los valores presentes base y a +100, la secuencia de clases de precio, la duración ponderada, el total sin descontar y la caída de valor presente, con aritmética intermedia. |
| AC-09 | Las pruebas cubren cada código de análisis, cada rama auxiliar, valores límite, clases de precio, entradas insuficientes o vacías, entradas congeladas, llamadas repetidas y pureza de la cartera. |
| AC-10 | Todas las funciones son puras: sin React, navegador, almacenamiento, red, reloj, llamadas aleatorias, `eval`, `new Function` ni código generado; llamadas repetidas con entradas iguales dan resultados iguales. |
| AC-11 | La API requerida compila con las firmas declaradas y la biblioteca permanece dentro del alcance de D02 sin reglas ni consejo reales de finanzas, inversión, contabilidad, impuestos o leyes. |
| AC-12 | Cada uno de los cinco campos de evidencia por parte no está en blanco, las notas del capstone caben dentro del límite de 2.000 caracteres, la evidencia enumera archivos, comandos, códigos de salida, decisiones de diseño, todas las derivaciones de muestra y límites, etiqueta todos los datos y reglas como ficticios con fuente y fecha arriba, y no afirma cumplimiento financiero real, revisión humana ni certificación de español. |
