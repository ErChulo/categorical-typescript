# C04 — Motor de valoración de pensión de beneficio definido de Larkspur (ficticio)

Estado: enunciado de piloto revisado, 2026-12-18. La evaluación de cinco partes está
registrada como `reviewed` en `apps/web/src/content/capstone-assessments.json`. El registro de
revisión y los límites están en [`C04-review.md`](C04-review.md). Inglés:
[`C04-brief-en.md`](C04-brief-en.md).

## Aviso de dominio ficticio

Todos los registros de participantes, valores de base, pesos de pago, fórmulas de pensión,
edades, números, fechas y reglas de este enunciado son sintéticos. Las reglas son **reglas
ficticias del curso Categorical TypeScript C04**, escritas el 2026-12-18. No son reglas
actuariales, de pensiones, de mortalidad, de interés, de descuento, de inflación, de
financiamiento, de contabilidad, legales, fiscales ni de administración de planes. No se
describe ni se cita ningún plan, tabla, estatuto, reglamento, empleador ni registro real de
participantes. Las unidades de valoración, las unidades anuales y las unidades de valor
presente son unidades ficticias del curso, no dinero. Los pesos de pago son factores ficticios
de valoración, no factores de descuento, probabilidades de supervivencia ni factores de valor
presente de una tabla real. Este enunciado en español está emparejado con el enunciado en
inglés de [`C04-brief-en.md`](C04-brief-en.md); ambos son para el estudiante y deben conservar
el mismo significado.

## Enunciado del proyecto

### Título

C04 — Motor de valoración de pensión de beneficio definido de Larkspur (ficticio)

### Situación

La oficina ficticia del plan Larkspur valora pensiones de beneficio definido en hojas de
cálculo. Cada hoja oculta su tasa de acumulación, sus umbrales de edad de jubilación, sus
factores de reducción y aumento y sus pesos de pago, así que dos hojas pueden dar números
distintos para el mismo participante. La oficina necesita una biblioteca TypeScript pura y
pequeña donde cada supuesto de la base de valoración sea un dato explícito, cada paso sea
determinista y un caso ausente no pueda caer en silencio a otra rama.

Construyes una biblioteca pura que recibe registros validados de participantes y una base de
valoración, calcula unidades anuales sintéticas acumuladas, clasifica el resultado de
jubilación, aplica el ajuste indicado, calcula un valor presente a cuatro años, construye una
cartera ordenada de resultados etiquetados y la resume. El espacio de trabajo de la aplicación
solo guarda tu código y tus notas; ejecutas TypeScript en tu propia terminal o editor. C03 es el
proyecto final previo: C04 toma la forma de participante validado y conciliado de C03
(`participantId` canónico, `ageYears`, `serviceMonths`, `status` y `annualUnits`) y confía en
ella. C04 no valida entradas no confiables ni concilia registros en conflicto.

### Alcance

Dentro del alcance:

- Registros de participantes de solo lectura y confiables que coinciden con la forma
  `Participant` de C03 y dos bases de valoración ficticias explícitas con campos enteros y
  pesos de pago a cuatro años.
- Acumulación entera exacta con un solo paso de redondeo hacia abajo indicado, clasificación de
  jubilación relativa a la base con un orden de prioridad fijo y resultados de valoración
  etiquetados con ajustes por jubilación anticipada y diferida.
- Coincidencia exhaustiva sobre cada etiqueta de resultado con `assertNever`.
- Un flujo de pago nivelado a cuatro años, un valor presente entero ponderado exacto, una
  cartera ordenada por identificador y un resumen de conteos y totales.
- Derivaciones finitas de los ejemplos, una tabla de verificación, pruebas deterministas y
  evidencia escrita.

Fuera del alcance:

- Analizar, validar, quitar duplicados o conciliar registros no confiables. Eso es C03.
- Supuestos actuariales o de pensiones reales: tablas de mortalidad, tasas de interés o
  descuento, inflación, proyección salarial, financiamiento, pasivos, contabilidad, impuestos,
  derecho legal o administración de planes.
- Dinero, moneda, unidades fraccionarias o redondeo más allá del único redondeo entero hacia
  abajo indicado.
- Un motor configurable de reglas de negocio (C05) o una aplicación actuarial completa sin
  conexión (C06).
- Fechas, zonas horarias, calendarios, lectura del reloj, CSV, archivos, formularios,
  almacenamiento, red, React, API del navegador y aleatoriedad.
- Compilar o ejecutar código del estudiante en el navegador (ADR 0014).

### Registros confiables, bases e invariantes

Define estos tipos con campos de solo lectura y uniones literales:

```ts
export type BasisId = 'larkspur-a' | 'larkspur-b';

export type Status = 'active' | 'terminated';

export type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};

export type ValuationBasis = {
  readonly id: BasisId;
  readonly normalAgeYears: number;
  readonly earlyAgeYears: number;
  readonly vestingThresholdMonths: number;
  readonly earlyServiceMonths: number;
  readonly accrualPermille: number;
  readonly earlyReductionPermillePerMonth: number;
  readonly deferredAugmentationPermille: number;
  readonly paymentWeights: readonly [number, number, number, number];
};
```

`Participant` tiene los mismos cinco campos de solo lectura que el registro de C03. Las
entradas son valores validados y confiables de C03 o datos de prueba equivalentes:
identificadores canónicos como `LK-101`, edades enteras de 0 a 120, meses enteros de servicio de
0 a 720, ambos estados y `annualUnits` entero de 0 a 1000. C04 no analiza valores desconocidos,
no emite problemas de validación ni adivina valores faltantes. Quien llama pasa una lista con
identificadores canónicos únicos cuando se espera una cartera. `annualUnits` son unidades
ficticias del curso, no dinero.

Una base de valoración es configuración confiable. Sus campos cumplen estos invariantes:

- `earlyAgeYears < normalAgeYears`.
- `vestingThresholdMonths <= earlyServiceMonths`.
- `accrualPermille` y `deferredAugmentationPermille` son enteros no negativos.
- `earlyReductionPermillePerMonth` es un entero no negativo y
  `earlyReductionPermillePerMonth * 12 * (normalAgeYears - earlyAgeYears) <= 1000`, así que el
  factor de reducción por jubilación anticipada queda entre 0 y 1000 milésimas.
- `paymentWeights` tiene cuatro pesos enteros no negativos.

Una milésima es una parte de mil (1/1000). Define estas dos bases ficticias exactas:

```ts
export const BASIS_A: ValuationBasis = {
  id: 'larkspur-a',
  normalAgeYears: 65,
  earlyAgeYears: 55,
  vestingThresholdMonths: 60,
  earlyServiceMonths: 360,
  accrualPermille: 20,
  earlyReductionPermillePerMonth: 5,
  deferredAugmentationPermille: 50,
  paymentWeights: [4, 3, 2, 1],
};

export const BASIS_B: ValuationBasis = {
  id: 'larkspur-b',
  normalAgeYears: 66,
  earlyAgeYears: 56,
  vestingThresholdMonths: 60,
  earlyServiceMonths: 360,
  accrualPermille: 25,
  earlyReductionPermillePerMonth: 4,
  deferredAugmentationPermille: 80,
  paymentWeights: [3, 2, 1, 1],
};
```

Las dos bases son supuestos sintéticos distintos. La valoración siempre es relativa a la base
indicada; el motor debe leer los campos de la base y no debe fijar los números de Larkspur en el
código.

### Cartera de ejemplo

Usa esta cartera sintética validada para las derivaciones finitas:

```ts
const SAMPLE_ROSTER: readonly Participant[] = [
  { participantId: 'LK-101', ageYears: 67, serviceMonths: 420, status: 'active', annualUnits: 800 },
  { participantId: 'LK-102', ageYears: 58, serviceMonths: 372, status: 'active', annualUnits: 720 },
  { participantId: 'LK-103', ageYears: 52, serviceMonths: 240, status: 'terminated', annualUnits: 500 },
  { participantId: 'LK-104', ageYears: 60, serviceMonths: 360, status: 'terminated', annualUnits: 600 },
  { participantId: 'LK-105', ageYears: 40, serviceMonths: 24, status: 'active', annualUnits: 900 },
  { participantId: 'LK-106', ageYears: 65, serviceMonths: 180, status: 'terminated', annualUnits: 600 },
];
```

### Unidades anuales acumuladas

`accruedAnnualUnits(participant: Participant, basis: ValuationBasis): number` calcula un monto
anual sintético acumulado con aritmética entera exacta:

```text
floor(participant.annualUnits * participant.serviceMonths * basis.accrualPermille / 12000)
```

Impleméntalo con `Math.floor` alrededor de ese producto exacto dividido entre 12000. El divisor
combina 12 meses y 1000 milésimas. Todas las entradas son enteros no negativos y el producto
cabe exactamente en un entero seguro de JavaScript. Este único redondeo entero hacia abajo es
el único paso de redondeo. El resultado no depende del orden del arreglo, del reloj ni de estado
oculto. La función no modifica sus argumentos.

### Clasificación de jubilación y orden de prioridad

`RetirementTag` es `'normal' | 'early' | 'deferred' | 'not-eligible'`.

`classify(participant: Participant, basis: ValuationBasis): RetirementTag` revisa las reglas en
este orden exacto. La primera coincidencia gana:

| Prioridad | Etiqueta | Condición |
|---|---|---|
| 1 | `normal` | `participant.ageYears >= basis.normalAgeYears` y `participant.serviceMonths >= basis.vestingThresholdMonths` |
| 2 | `early` | `participant.ageYears >= basis.earlyAgeYears` y `participant.ageYears < basis.normalAgeYears` y `participant.serviceMonths >= basis.earlyServiceMonths` |
| 3 | `deferred` | `participant.status === 'terminated'` y `participant.serviceMonths >= basis.vestingThresholdMonths` |
| 4 | `not-eligible` | en cualquier otro caso |

Los umbrales son inclusivos como se indican. El estado nunca salta una regla anterior: un
participante `terminated` que cumple `normal` o `early` recibe esa etiqueta anterior. La función
lee cada umbral de edad y servicio de la base y devuelve solo una de las cuatro etiquetas
literales. Un participante puede recibir una etiqueta distinta con otra base cuando cambian los
umbrales de la base.

### Resultados, ajustes y coincidencia exhaustiva

Define las cuatro variantes de resultado y su suma con campos de solo lectura:

```ts
export type NormalOutcome = {
  readonly tag: 'normal';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};

export type EarlyOutcome = {
  readonly tag: 'early';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly earlyMonths: number;
  readonly reductionPermille: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};

export type DeferredOutcome = {
  readonly tag: 'deferred';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly augmentationPermille: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};

export type NotEligibleOutcome = {
  readonly tag: 'not-eligible';
  readonly participantId: string;
};

export type ValuationOutcome =
  | NormalOutcome
  | EarlyOutcome
  | DeferredOutcome
  | NotEligibleOutcome;
```

`valueParticipant(participant: Participant, basis: ValuationBasis): ValuationOutcome` usa
`classify` y `accruedAnnualUnits` y aplica exactamente estas reglas:

- `normal`: `accruedAnnualUnits` es el monto acumulado, `annualUnits` es igual a
  `accruedAnnualUnits` y `presentValueUnits` es el valor presente de `levelStream(annualUnits)`
  con la base.
- `early`: `accruedAnnualUnits` es el monto acumulado,
  `earlyMonths = (basis.normalAgeYears - participant.ageYears) * 12`,
  `reductionPermille = earlyMonths * basis.earlyReductionPermillePerMonth`,
  `annualUnits = Math.floor((accruedAnnualUnits * (1000 - reductionPermille)) / 1000)` y
  `presentValueUnits` es el valor presente de `levelStream(annualUnits)` con la base. El
  invariante de la base mantiene `1000 - reductionPermille` entre 0 y 1000.
- `deferred`: `accruedAnnualUnits` es el monto acumulado,
  `augmentationPermille = basis.deferredAugmentationPermille`,
  `annualUnits = Math.floor((accruedAnnualUnits * (1000 + augmentationPermille)) / 1000)` y
  `presentValueUnits` es el valor presente de `levelStream(annualUnits)` con la base.
- `not-eligible`: devuelve `{ tag: 'not-eligible', participantId: participant.participantId }`;
  no tiene unidades anuales ni unidades de valor presente.

Cada redondeo hacia abajo de arriba se aplica una vez en el paso indicado; no redondees valores
intermedios en otro lugar. La función nunca modifica sus argumentos.

`matchValuation<A>(outcome, cases)` recibe un resultado y un objeto de manejadores de solo
lectura:

```ts
export function matchValuation<A>(
  outcome: ValuationOutcome,
  cases: {
    readonly normal: (outcome: NormalOutcome) => A;
    readonly early: (outcome: EarlyOutcome) => A;
    readonly deferred: (outcome: DeferredOutcome) => A;
    readonly notEligible: (outcome: NotEligibleOutcome) => A;
  },
): A;
```

Impleméntalo con un `switch` exhaustivo sobre los cuatro resultados etiquetados, pasa el
resultado estrechado al manejador correspondiente y usa una rama predeterminada
`assertNever(value: never): never`. Un manejador faltante o una etiqueta nueva sin manejar debe
fallar al compilar. No uses conversiones sin comprobar ni una alternativa silenciosa. La
etiqueta `not-eligible` usa la clave de manejador `notEligible`.

### Valor presente y cartera ordenada

Un `PaymentStream` es una tupla de solo lectura de cuatro pagos anuales sintéticos enteros:

```ts
export type PaymentStream = readonly [number, number, number, number];

export function levelStream(annualUnits: number): PaymentStream;
export function presentValueUnits(basis: ValuationBasis, stream: PaymentStream): number;
```

`levelStream(annualUnits)` devuelve `[annualUnits, annualUnits, annualUnits, annualUnits]`.

`presentValueUnits(basis, stream)` devuelve la suma ponderada entera exacta
`stream[0] * basis.paymentWeights[0] + stream[1] * basis.paymentWeights[1] + stream[2] * basis.paymentWeights[2] + stream[3] * basis.paymentWeights[3]`.
No usa punto flotante ni redondeo. Los pesos pertenecen a la base; no los fijes en el código.

`valuePortfolio(participants: readonly Participant[], basis: ValuationBasis): readonly ValuationOutcome[]`
recibe participantes validados y confiables con identificadores canónicos únicos y devuelve
exactamente un resultado por participante, ordenado por `participantId` en orden ascendente de
cadena predeterminado de JavaScript (unidades de código UTF-16; no uses comparación dependiente
de la configuración regional). Calcula cada resultado con `valueParticipant`. El resultado no
debe depender del orden del arreglo de entrada: invertir la entrada devuelve una lista ordenada
igual. Devuelve una lista vacía para una entrada vacía. No valides, quites duplicados ni
modifiques la entrada, y no cambies el resultado cuando se pasa la misma entrada otra vez.

### Resumen

Define el resumen de solo lectura y la función:

```ts
export type ValuationSummary = {
  readonly normal: number;
  readonly early: number;
  readonly deferred: number;
  readonly notEligible: number;
  readonly total: number;
  readonly totalAnnualUnits: number;
  readonly totalPresentValueUnits: number;
};

export function summarizeValuation(
  entries: readonly ValuationOutcome[],
): ValuationSummary;
```

`summarizeValuation(entries)` recorre cada entrada con `matchValuation` de forma exhaustiva.
Cuenta las entradas de cada una de las cuatro etiquetas y fija `total` al número de entradas.
`totalAnnualUnits` suma `annualUnits` una vez por cada entrada `normal`, `early` y `deferred`, y
suma cero por una entrada `not-eligible`. `totalPresentValueUnits` suma `presentValueUnits` una
vez por cada entrada `normal`, `early` y `deferred`, y suma cero por una entrada `not-eligible`.
No cuentes dos veces, no incluyas entradas no elegibles en los totales de unidades y no
modifiques `entries`. Una lista vacía devuelve todo en cero.

### API requerida y estructura de archivos

El proyecto es una biblioteca TypeScript con al menos estas exportaciones (la división en
archivos es tu elección; se recomienda una división pequeña por responsabilidad):

```ts
export type BasisId = 'larkspur-a' | 'larkspur-b';
export type Status = 'active' | 'terminated';
export type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};
export type ValuationBasis = {
  readonly id: BasisId;
  readonly normalAgeYears: number;
  readonly earlyAgeYears: number;
  readonly vestingThresholdMonths: number;
  readonly earlyServiceMonths: number;
  readonly accrualPermille: number;
  readonly earlyReductionPermillePerMonth: number;
  readonly deferredAugmentationPermille: number;
  readonly paymentWeights: readonly [number, number, number, number];
};
export const BASIS_A: ValuationBasis;
export const BASIS_B: ValuationBasis;

export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
export type PaymentStream = readonly [number, number, number, number];

export function accruedAnnualUnits(participant: Participant, basis: ValuationBasis): number;
export function classify(participant: Participant, basis: ValuationBasis): RetirementTag;
export function levelStream(annualUnits: number): PaymentStream;
export function presentValueUnits(basis: ValuationBasis, stream: PaymentStream): number;

export type NormalOutcome = {
  readonly tag: 'normal';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};
export type EarlyOutcome = {
  readonly tag: 'early';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly earlyMonths: number;
  readonly reductionPermille: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};
export type DeferredOutcome = {
  readonly tag: 'deferred';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly augmentationPermille: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};
export type NotEligibleOutcome = {
  readonly tag: 'not-eligible';
  readonly participantId: string;
};
export type ValuationOutcome =
  | NormalOutcome
  | EarlyOutcome
  | DeferredOutcome
  | NotEligibleOutcome;

export function valueParticipant(
  participant: Participant,
  basis: ValuationBasis,
): ValuationOutcome;
export function matchValuation<A>(
  outcome: ValuationOutcome,
  cases: {
    readonly normal: (outcome: NormalOutcome) => A;
    readonly early: (outcome: EarlyOutcome) => A;
    readonly deferred: (outcome: DeferredOutcome) => A;
    readonly notEligible: (outcome: NotEligibleOutcome) => A;
  },
): A;
export function valuePortfolio(
  participants: readonly Participant[],
  basis: ValuationBasis,
): readonly ValuationOutcome[];

export type ValuationSummary = {
  readonly normal: number;
  readonly early: number;
  readonly deferred: number;
  readonly notEligible: number;
  readonly total: number;
  readonly totalAnnualUnits: number;
  readonly totalPresentValueUnits: number;
};
export function summarizeValuation(
  entries: readonly ValuationOutcome[],
): ValuationSummary;
```

### Verificación y límites honestos

Usa el compilador fijado TypeScript 7.0.2 con `strict` activado y Node.js de la base del curso.
Sin `any`, sin conversiones sin comprobar y sin errores suprimidos inesperados o sin comentario.
Si usas `@ts-expect-error` para una prueba negativa de compilación, cada directiva debe estar
activa, comentada y justificada.

Ejecuta `npx tsc --noEmit`, luego el comando de prueba de tu propio proyecto. Registra el comando
real y el código de salida. Las pruebas deben cubrir:

- Acumulación: producto exacto y división entera hacia abajo, casos de división no exacta, ambas
  bases, las derivaciones de acumulación de ejemplo y ninguna modificación.
- Clasificación: cada etiqueta, cada límite inclusivo, la regla de que el estado no salta una
  banda anterior, ambos estados, ambas bases y un ejemplo cuya etiqueta cambia con la base.
- Resultados y ajustes: fórmulas y campos de normal, anticipada y diferida, meses anticipados,
  milésimas de reducción, aumento diferido, ambos redondeos hacia abajo, el resultado no
  elegible y cada derivación de ejemplo.
- Valor presente y cartera: `PaymentStream`, `levelStream`, suma ponderada con ambas bases,
  valores presentes para cada etiqueta valorada, identificadores ordenados, independencia del
  orden invertido, una entrada por participante, entrada vacía, el conteo de entradas de ejemplo
  y ninguna modificación.
- Coincidencia exhaustiva: cada manejador, el valor estrechado del manejador, una prueba de
  compilación con un manejador faltante y `assertNever`.
- Resumen: conteos de cada etiqueta, `total`, totales anuales y de valor presente, entrada
  vacía, ningún conteo doble, exclusión de unidades no elegibles y los valores de resumen de
  ejemplo.
- Pureza y alcance: llamadas repetidas con entradas congeladas devuelven resultados iguales, las
  entradas no se modifican y la biblioteca no importa React, almacenamiento, navegador, red,
  reloj ni API aleatoria.

El compilador comprueba los tipos declarados. No demuestra que una función sea total o pura para
toda entrada, y las pruebas comprueban ejemplos, no cada valor. Cada regla de valoración,
umbral y peso de este enunciado es sintético y se aplica solo a los ejemplos de arriba. C04 no
calcula pensiones reales, pasivos, aportes, financiamiento, pagos, impuestos, ganancias o
pérdidas actuariales ni ningún resultado de administración de planes, y sus valores presentes no
son valores presentes reales. La compilación del navegador no tiene compilador TypeScript ni
entorno aislado de ejecución, así que toda la evidencia de ejecución viene de tu terminal o
editor.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Los tipos, constantes y API requeridos existen con campos de solo lectura, uniones literales, sumas etiquetadas, sin `any` y sin aserciones de tipo sin comprobar. |
| AC-02 | `BASIS_A` y `BASIS_B` coinciden exactamente con el enunciado y cumplen los invariantes de la base; la acumulación, la clasificación y la valoración leen campos de la base en vez de fijar números de Larkspur. |
| AC-03 | `accruedAnnualUnits` calcula el producto entero exacto indicado con una división entera hacia abajo entre 12000, devuelve unidades anuales sintéticas enteras, no modifica las entradas y coincide con las derivaciones de ejemplo con ambas bases. |
| AC-04 | `classify` aplica `normal`, `early`, `deferred` y `not-eligible` en el orden exacto de prioridad, trata los umbrales como inclusivos, no deja que el estado salte una banda anterior, usa los umbrales de la base y maneja ambas bases. |
| AC-05 | `PaymentStream`, `levelStream` y `presentValueUnits` coinciden con el enunciado; `presentValueUnits` usa sumas ponderadas enteras exactas con pesos de la base, sin punto flotante ni redondeo oculto. |
| AC-06 | `NormalOutcome`, `EarlyOutcome`, `DeferredOutcome`, `NotEligibleOutcome` y `ValuationOutcome` coinciden con el enunciado; `valueParticipant` usa `classify` y `accruedAnnualUnits`, aplica los pasos indicados de ajuste y redondeo hacia abajo, calcula valores presentes para etiquetas valoradas, omite campos de valor para `not-eligible` y no modifica las entradas. |
| AC-07 | La evidencia deriva las milésimas de reducción anticipada, las unidades anuales anticipadas, el aumento diferido, los valores normales, la ausencia de valor no elegible y los valores presentes de la cartera de ejemplo; las derivaciones coinciden con las comprobaciones de la evaluación. |
| AC-08 | `valuePortfolio` devuelve exactamente un resultado por participante confiable ordenado por identificador ascendente con el orden de cadena predeterminado de JavaScript, es independiente del orden de entrada, devuelve una lista vacía para entrada vacía, no valida ni quita duplicados y no modifica las entradas. |
| AC-09 | `matchValuation` compila con el tipo genérico de manejadores declarado, usa un `switch` exhaustivo sobre las cuatro etiquetas con `assertNever`, pasa el resultado estrechado al manejador y rechaza en compilación un manejador faltante o una etiqueta nueva sin conversiones sin comprobar ni alternativa silenciosa. |
| AC-10 | `summarizeValuation` usa `matchValuation` de forma exhaustiva, cuenta cada etiqueta, fija `total` al número de entradas, suma unidades anuales y de valor presente una vez para resultados valorados, suma cero para `not-eligible`, maneja entrada vacía y no modifica las entradas. |
| AC-11 | La biblioteca es determinista y pura: sin modificación de entradas, sin `Date`, `Math.random`, E/S, red, React, API del navegador ni almacenamiento; llamadas repetidas con entradas congeladas devuelven resultados iguales. |
| AC-12 | El proyecto pasa `npx tsc --noEmit` con TypeScript 7.0.2 y `strict`; ningún error se suprime sin una directiva negativa explícita y activa con un comentario. |
| AC-13 | Pruebas deterministas cubren AC-03 a AC-11, incluidas ambas bases, cada etiqueta, todos los manejadores, valores límite, ambos redondeos hacia abajo, ordenamiento, independencia del orden, entrada vacía, todas las derivaciones de ejemplo y la prueba negativa de compilación; la evidencia registra el comando y resultado real de la prueba. |
| AC-14 | Las exportaciones de API requeridas compilan con las firmas declaradas y cualquier archivo auxiliar queda dentro del alcance puro de la biblioteca. Las notas de evidencia caben en el límite de 2.000 caracteres del proyecto final y los cinco campos de evidencia por parte no están en blanco. Incluyen archivos, comandos reales, resultados observados, decisiones de diseño, todas las derivaciones y límites, no afirman resultados que no ocurrieron, etiquetan todos los datos y reglas como ficticios con la fuente y fecha de arriba y se mantienen dentro del alcance de C04. |
