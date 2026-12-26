const e=`# C04 — Ejercicio de clasificación y ponderación de beneficios de Larkspur (ficticio)

Estado: guía escrita y revisada por agentes. Ninguna persona experta la revisó.

## Aviso de dominio ficticio

En este proyecto no hay nada real. Las personas, las dos bases, los pesos, las edades y todas las fórmulas son inventadas. Son **reglas ficticias del curso para Categorical TypeScript C04**, escritas el 2026-12-18. Los pesos de los pagos no son factores de descuento ni probabilidades de supervivencia, y los totales ponderados no son valores presentes. Las unidades no son dinero. Esto es un ejercicio de programación, y nadie debería valorar una pensión con él.

## Enunciado del proyecto

### Título

C04 — Ejercicio de clasificación y ponderación de beneficios de Larkspur (ficticio)

### Situación

Dos personas de la oficina Larkspur calculan la pensión del mismo participante y les salen dos números distintos. Lo repasan juntas, línea a línea, y ninguna se ha equivocado. Solo han supuesto cosas distintas: con qué rapidez crece una pensión, cuándo se tiene edad suficiente, cuánto cuesta irse antes. Pero esos supuestos están en lo más hondo de una hoja de cálculo, y nadie los ve.

Así que esta vez los supuestos van primero. Los pondrás todos en un registro, una **base**, y se lo entregarás a cada función. Entonces puedes preguntar «¿qué saldría si…?» con solo entregar otra base. La biblioteca calcula lo que alguien ha acumulado, le asigna una de cuatro cajas, ajusta el importe y hace una lista de toda la oficina.

Empiezas donde lo dejó C03: los participantes ya están comprobados, y puedes fiarte. Aquí no se vuelve a comprobar nada.

El código lo escribes y lo ejecutas en tu ordenador. Esta aplicación guarda tus notas y tus respuestas, y no puede ejecutar tu proyecto por ti.

### Por dónde empezar

El resto de esta página es exacto, porque tus números tienen que salir exactos. Úsalo para consultar. Un buen orden:

1. Las dos bases, copiadas de esta página. Después, \`accruedAnnualUnits\`. Coge un lápiz y calcula antes a una persona.
2. \`classify\`. Esto lo conoces de C01: gana la primera regla que encaja.
3. \`weighParticipant\`. Haz una caja tras otra, empezando por \`normal\`, donde no se ajusta nada.
4. \`weightedUnits\`, \`weighPortfolio\` y \`summarizeBenefits\`. Si el resto está bien, estas ya están casi hechas.

Lo que falla más a menudo es el redondeo. En cada fórmula hay un solo sitio donde se redondea hacia abajo, justo al final del paso. Si redondeas en cualquier punto anterior, a menudo te desviarás en uno, y te pasarás la tarde buscándolo. Y si te ves escribiendo 65 dentro de una función, para: ese número vive en la base.

### Alcance

Dentro del alcance:

- Registros de participantes de solo lectura y confiables que coinciden con la forma
  \`Participant\` de C03 y dos bases de beneficios ficticias explícitas con campos enteros y
  pesos de pago a cuatro años.
- Acumulación entera exacta con un solo paso de redondeo hacia abajo indicado, clasificación de
  jubilación relativa a la base con un orden de prioridad fijo y resultados de beneficio
  etiquetados con ajustes por jubilación anticipada y diferida.
- Coincidencia exhaustiva sobre cada etiqueta de resultado con \`assertNever\`.
- Un flujo de pago nivelado a cuatro años, una suma ponderada entera exacta, una
  cartera ordenada por identificador y un resumen de conteos y totales.
- Tus propias derivaciones de los resultados de ejemplo, pruebas deterministas y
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

\`\`\`ts
export type BasisId = 'larkspur-a' | 'larkspur-b';

export type Status = 'active' | 'terminated';

export type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};

export type BenefitBasis = {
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
\`\`\`

\`Participant\` tiene los mismos cinco campos de solo lectura que el registro de C03. Las
entradas son valores validados y confiables de C03 o datos de prueba equivalentes:
identificadores canónicos como \`LK-101\`, edades enteras de 0 a 120, meses enteros de servicio de
0 a 720, ambos estados y \`annualUnits\` entero de 0 a 1000. C04 no analiza valores desconocidos,
no emite problemas de validación ni adivina valores faltantes. Quien llama pasa una lista con
identificadores canónicos únicos cuando se espera una cartera. \`annualUnits\` son unidades
ficticias del curso, no dinero.

Una base de beneficios es configuración confiable. Sus campos cumplen estos invariantes:

- \`earlyAgeYears < normalAgeYears\`.
- \`vestingThresholdMonths <= earlyServiceMonths\`.
- \`accrualPermille\` y \`deferredAugmentationPermille\` son enteros no negativos.
- \`earlyReductionPermillePerMonth\` es un entero no negativo y
  \`earlyReductionPermillePerMonth * 12 * (normalAgeYears - earlyAgeYears) <= 1000\`, así que el
  factor de reducción por jubilación anticipada queda entre 0 y 1000 milésimas.
- \`paymentWeights\` tiene cuatro pesos enteros no negativos.

Una milésima es una parte de mil (1/1000). Define estas dos bases ficticias exactas:

\`\`\`ts
export const BASIS_A: BenefitBasis = {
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

export const BASIS_B: BenefitBasis = {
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
\`\`\`

Las dos bases son supuestos sintéticos distintos. El resultado siempre es relativo a la base
indicada; la biblioteca debe leer los campos de la base y no debe fijar los números de Larkspur en el
código.

### Cartera de ejemplo

Usa esta cartera sintética validada para las derivaciones finitas:

\`\`\`ts
const SAMPLE_ROSTER: readonly Participant[] = [
  { participantId: 'LK-101', ageYears: 67, serviceMonths: 420, status: 'active', annualUnits: 800 },
  { participantId: 'LK-102', ageYears: 58, serviceMonths: 372, status: 'active', annualUnits: 720 },
  { participantId: 'LK-103', ageYears: 52, serviceMonths: 240, status: 'terminated', annualUnits: 500 },
  { participantId: 'LK-104', ageYears: 60, serviceMonths: 360, status: 'terminated', annualUnits: 600 },
  { participantId: 'LK-105', ageYears: 40, serviceMonths: 24, status: 'active', annualUnits: 900 },
  { participantId: 'LK-106', ageYears: 65, serviceMonths: 180, status: 'terminated', annualUnits: 600 },
];
\`\`\`

### Unidades anuales acumuladas

\`accruedAnnualUnits(participant: Participant, basis: BenefitBasis): number\` calcula un monto
anual sintético acumulado con aritmética entera exacta:

\`\`\`text
floor(participant.annualUnits * participant.serviceMonths * basis.accrualPermille / 12000)
\`\`\`

Impleméntalo con \`Math.floor\` alrededor de ese producto exacto dividido entre 12000. El divisor
combina 12 meses y 1000 milésimas. Todas las entradas son enteros no negativos y el producto
cabe exactamente en un entero seguro de JavaScript. Este único redondeo entero hacia abajo es
el único paso de redondeo. El resultado no depende del orden del arreglo, del reloj ni de estado
oculto. La función no modifica sus argumentos.

### Clasificación de jubilación y orden de prioridad

\`RetirementTag\` es \`'normal' | 'early' | 'deferred' | 'not-eligible'\`.

\`classify(participant: Participant, basis: BenefitBasis): RetirementTag\` revisa las reglas en
este orden exacto. La primera coincidencia gana:

| Prioridad | Etiqueta | Condición |
|---|---|---|
| 1 | \`normal\` | \`participant.ageYears >= basis.normalAgeYears\` y \`participant.serviceMonths >= basis.vestingThresholdMonths\` |
| 2 | \`early\` | \`participant.ageYears >= basis.earlyAgeYears\` y \`participant.ageYears < basis.normalAgeYears\` y \`participant.serviceMonths >= basis.earlyServiceMonths\` |
| 3 | \`deferred\` | \`participant.status === 'terminated'\` y \`participant.serviceMonths >= basis.vestingThresholdMonths\` |
| 4 | \`not-eligible\` | en cualquier otro caso |

Los umbrales son inclusivos como se indican. El estado nunca salta una regla anterior: un
participante \`terminated\` que cumple \`normal\` o \`early\` recibe esa etiqueta anterior. La función
lee cada umbral de edad y servicio de la base y devuelve solo una de las cuatro etiquetas
literales. Un participante puede recibir una etiqueta distinta con otra base cuando cambian los
umbrales de la base.

### Resultados, ajustes y coincidencia exhaustiva

Define las cuatro variantes de resultado y su suma con campos de solo lectura:

\`\`\`ts
export type NormalOutcome = {
  readonly tag: 'normal';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
};

export type EarlyOutcome = {
  readonly tag: 'early';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly earlyMonths: number;
  readonly reductionPermille: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
};

export type DeferredOutcome = {
  readonly tag: 'deferred';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly augmentationPermille: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
};

export type NotEligibleOutcome = {
  readonly tag: 'not-eligible';
  readonly participantId: string;
};

export type BenefitOutcome =
  | NormalOutcome
  | EarlyOutcome
  | DeferredOutcome
  | NotEligibleOutcome;
\`\`\`

\`weighParticipant(participant: Participant, basis: BenefitBasis): BenefitOutcome\` usa
\`classify\` y \`accruedAnnualUnits\` y aplica exactamente estas reglas:

- \`normal\`: \`accruedAnnualUnits\` es el monto acumulado, \`annualUnits\` es igual a
  \`accruedAnnualUnits\` y \`weightedUnits\` es el total ponderado de \`levelStream(annualUnits)\`
  con la base.
- \`early\`: \`accruedAnnualUnits\` es el monto acumulado,
  \`earlyMonths = (basis.normalAgeYears - participant.ageYears) * 12\`,
  \`reductionPermille = earlyMonths * basis.earlyReductionPermillePerMonth\`,
  \`annualUnits = Math.floor((accruedAnnualUnits * (1000 - reductionPermille)) / 1000)\` y
  \`weightedUnits\` es el total ponderado de \`levelStream(annualUnits)\` con la base. El
  invariante de la base mantiene \`1000 - reductionPermille\` entre 0 y 1000.
- \`deferred\`: \`accruedAnnualUnits\` es el monto acumulado,
  \`augmentationPermille = basis.deferredAugmentationPermille\`,
  \`annualUnits = Math.floor((accruedAnnualUnits * (1000 + augmentationPermille)) / 1000)\` y
  \`weightedUnits\` es el total ponderado de \`levelStream(annualUnits)\` con la base.
- \`not-eligible\`: devuelve \`{ tag: 'not-eligible', participantId: participant.participantId }\`;
  no tiene unidades anuales ni unidades ponderadas.

Cada redondeo hacia abajo de arriba se aplica una vez en el paso indicado; no redondees valores
intermedios en otro lugar. La función nunca modifica sus argumentos.

\`matchBenefit<A>(outcome, cases)\` recibe un resultado y un objeto de manejadores de solo
lectura:

\`\`\`ts
export function matchBenefit<A>(
  outcome: BenefitOutcome,
  cases: {
    readonly normal: (outcome: NormalOutcome) => A;
    readonly early: (outcome: EarlyOutcome) => A;
    readonly deferred: (outcome: DeferredOutcome) => A;
    readonly notEligible: (outcome: NotEligibleOutcome) => A;
  },
): A;
\`\`\`

Impleméntalo con un \`switch\` exhaustivo sobre los cuatro resultados etiquetados, pasa el
resultado estrechado al manejador correspondiente y usa una rama predeterminada
\`assertNever(value: never): never\`. Un manejador faltante o una etiqueta nueva sin manejar debe
fallar al compilar. No uses conversiones sin comprobar ni una alternativa silenciosa. La
etiqueta \`not-eligible\` usa la clave de manejador \`notEligible\`.

### Total ponderado y cartera ordenada

Un \`PaymentStream\` es una tupla de solo lectura de cuatro pagos anuales sintéticos enteros:

\`\`\`ts
export type PaymentStream = readonly [number, number, number, number];

export function levelStream(annualUnits: number): PaymentStream;
export function weightedUnits(basis: BenefitBasis, stream: PaymentStream): number;
\`\`\`

\`levelStream(annualUnits)\` devuelve \`[annualUnits, annualUnits, annualUnits, annualUnits]\`.

\`weightedUnits(basis, stream)\` devuelve la suma ponderada entera exacta
\`stream[0] * basis.paymentWeights[0] + stream[1] * basis.paymentWeights[1] + stream[2] * basis.paymentWeights[2] + stream[3] * basis.paymentWeights[3]\`.
No usa punto flotante ni redondeo. Los pesos pertenecen a la base; no los fijes en el código.

\`weighPortfolio(participants: readonly Participant[], basis: BenefitBasis): readonly BenefitOutcome[]\`
recibe participantes validados y confiables con identificadores canónicos únicos y devuelve
exactamente un resultado por participante, ordenado por \`participantId\` en orden ascendente de
cadena predeterminado de JavaScript (unidades de código UTF-16; no uses comparación dependiente
de la configuración regional). Calcula cada resultado con \`weighParticipant\`. El resultado no
debe depender del orden del arreglo de entrada: invertir la entrada devuelve una lista ordenada
igual. Devuelve una lista vacía para una entrada vacía. No valides, quites duplicados ni
modifiques la entrada, y no cambies el resultado cuando se pasa la misma entrada otra vez.

### Resumen

Define el resumen de solo lectura y la función:

\`\`\`ts
export type BenefitSummary = {
  readonly normal: number;
  readonly early: number;
  readonly deferred: number;
  readonly notEligible: number;
  readonly total: number;
  readonly totalAnnualUnits: number;
  readonly totalWeightedUnits: number;
};

export function summarizeBenefits(
  entries: readonly BenefitOutcome[],
): BenefitSummary;
\`\`\`

\`summarizeBenefits(entries)\` recorre cada entrada con \`matchBenefit\` de forma exhaustiva.
Cuenta las entradas de cada una de las cuatro etiquetas y fija \`total\` al número de entradas.
\`totalAnnualUnits\` suma \`annualUnits\` una vez por cada entrada \`normal\`, \`early\` y \`deferred\`, y
suma cero por una entrada \`not-eligible\`. \`totalWeightedUnits\` suma \`weightedUnits\` una
vez por cada entrada \`normal\`, \`early\` y \`deferred\`, y suma cero por una entrada \`not-eligible\`.
No cuentes dos veces, no incluyas entradas no elegibles en los totales de unidades y no
modifiques \`entries\`. Una lista vacía devuelve todo en cero.

### API requerida y estructura de archivos

El proyecto es una biblioteca TypeScript con al menos estas exportaciones (la división en
archivos es tu elección; se recomienda una división pequeña por responsabilidad):

\`\`\`ts
export type BasisId = 'larkspur-a' | 'larkspur-b';
export type Status = 'active' | 'terminated';
export type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};
export type BenefitBasis = {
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
export const BASIS_A: BenefitBasis;
export const BASIS_B: BenefitBasis;

export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
export type PaymentStream = readonly [number, number, number, number];

export function accruedAnnualUnits(participant: Participant, basis: BenefitBasis): number;
export function classify(participant: Participant, basis: BenefitBasis): RetirementTag;
export function levelStream(annualUnits: number): PaymentStream;
export function weightedUnits(basis: BenefitBasis, stream: PaymentStream): number;

export type NormalOutcome = {
  readonly tag: 'normal';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
};
export type EarlyOutcome = {
  readonly tag: 'early';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly earlyMonths: number;
  readonly reductionPermille: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
};
export type DeferredOutcome = {
  readonly tag: 'deferred';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly augmentationPermille: number;
  readonly annualUnits: number;
  readonly weightedUnits: number;
};
export type NotEligibleOutcome = {
  readonly tag: 'not-eligible';
  readonly participantId: string;
};
export type BenefitOutcome =
  | NormalOutcome
  | EarlyOutcome
  | DeferredOutcome
  | NotEligibleOutcome;

export function weighParticipant(
  participant: Participant,
  basis: BenefitBasis,
): BenefitOutcome;
export function matchBenefit<A>(
  outcome: BenefitOutcome,
  cases: {
    readonly normal: (outcome: NormalOutcome) => A;
    readonly early: (outcome: EarlyOutcome) => A;
    readonly deferred: (outcome: DeferredOutcome) => A;
    readonly notEligible: (outcome: NotEligibleOutcome) => A;
  },
): A;
export function weighPortfolio(
  participants: readonly Participant[],
  basis: BenefitBasis,
): readonly BenefitOutcome[];

export type BenefitSummary = {
  readonly normal: number;
  readonly early: number;
  readonly deferred: number;
  readonly notEligible: number;
  readonly total: number;
  readonly totalAnnualUnits: number;
  readonly totalWeightedUnits: number;
};
export function summarizeBenefits(
  entries: readonly BenefitOutcome[],
): BenefitSummary;
\`\`\`

### Verificación y límites honestos

Usa el compilador fijado TypeScript 7.0.2 con \`strict\` activado y Node.js de la base del curso.
Sin \`any\`, sin conversiones sin comprobar y sin errores suprimidos inesperados o sin comentario.
Si usas \`@ts-expect-error\` para una prueba negativa de compilación, cada directiva debe estar
activa, comentada y justificada.

Ejecuta \`npx tsc --noEmit\`, luego el comando de prueba de tu propio proyecto. Registra el comando
real y el código de salida. Las pruebas deben cubrir:

- Acumulación: producto exacto y división entera hacia abajo, casos de división no exacta, ambas
  bases, las derivaciones de acumulación de ejemplo y ninguna modificación.
- Clasificación: cada etiqueta, cada límite inclusivo, la regla de que el estado no salta una
  banda anterior, ambos estados, ambas bases y un ejemplo cuya etiqueta cambia con la base.
- Resultados y ajustes: fórmulas y campos de normal, anticipada y diferida, meses anticipados,
  milésimas de reducción, aumento diferido, ambos redondeos hacia abajo, el resultado no
  elegible y cada derivación de ejemplo.
- Total ponderado y cartera: \`PaymentStream\`, \`levelStream\`, suma ponderada con ambas bases,
  totales ponderados para cada etiqueta ponderada, identificadores ordenados, independencia del
  orden invertido, una entrada por participante, entrada vacía, el conteo de entradas de ejemplo
  y ninguna modificación.
- Coincidencia exhaustiva: cada manejador, el valor estrechado del manejador, una prueba de
  compilación con un manejador faltante y \`assertNever\`.
- Resumen: conteos de cada etiqueta, \`total\`, totales anuales y ponderados, entrada
  vacía, ningún conteo doble, exclusión de unidades no elegibles y los valores de resumen de
  ejemplo.
- Pureza y alcance: llamadas repetidas con entradas congeladas devuelven resultados iguales, las
  entradas no se modifican y la biblioteca no importa React, almacenamiento, navegador, red,
  reloj ni API aleatoria.

El compilador comprueba los tipos declarados. No demuestra que una función sea total o pura para
toda entrada, y las pruebas comprueban ejemplos, no cada valor. Cada regla de ponderación,
umbral y peso de este enunciado es sintético y se aplica solo a los ejemplos de arriba. C04 no
calcula pensiones reales, pasivos, aportes, financiamiento, pagos, impuestos, ganancias o
pérdidas actuariales ni ningún resultado de administración de planes, y sus totales ponderados no
son valores presentes. La compilación del navegador no tiene compilador TypeScript ni
entorno aislado de ejecución, así que toda la evidencia de ejecución viene de tu terminal o
editor.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Los tipos, constantes y API requeridos existen con campos de solo lectura, uniones literales, sumas etiquetadas, sin \`any\` y sin aserciones de tipo sin comprobar. |
| AC-02 | \`BASIS_A\` y \`BASIS_B\` coinciden exactamente con el enunciado y cumplen los invariantes de la base; la acumulación, la clasificación y la ponderación leen campos de la base en vez de fijar números de Larkspur. |
| AC-03 | \`accruedAnnualUnits\` calcula el producto entero exacto indicado con una división entera hacia abajo entre 12000, devuelve unidades anuales sintéticas enteras, no modifica las entradas y coincide con las derivaciones de ejemplo con ambas bases. |
| AC-04 | \`classify\` aplica \`normal\`, \`early\`, \`deferred\` y \`not-eligible\` en el orden exacto de prioridad, trata los umbrales como inclusivos, no deja que el estado salte una banda anterior, usa los umbrales de la base y maneja ambas bases. |
| AC-05 | \`PaymentStream\`, \`levelStream\` y \`weightedUnits\` coinciden con el enunciado; \`weightedUnits\` usa sumas ponderadas enteras exactas con pesos de la base, sin punto flotante ni redondeo oculto. |
| AC-06 | \`NormalOutcome\`, \`EarlyOutcome\`, \`DeferredOutcome\`, \`NotEligibleOutcome\` y \`BenefitOutcome\` coinciden con el enunciado; \`weighParticipant\` usa \`classify\` y \`accruedAnnualUnits\`, aplica los pasos indicados de ajuste y redondeo hacia abajo, calcula totales ponderados para etiquetas ponderadas, omite campos de valor para \`not-eligible\` y no modifica las entradas. |
| AC-07 | La evidencia deriva las milésimas de reducción anticipada, las unidades anuales anticipadas, el aumento diferido, los valores normales, la ausencia de valor no elegible y los totales ponderados de la cartera de ejemplo; las derivaciones coinciden con las comprobaciones de la evaluación. |
| AC-08 | \`weighPortfolio\` devuelve exactamente un resultado por participante confiable ordenado por identificador ascendente con el orden de cadena predeterminado de JavaScript, es independiente del orden de entrada, devuelve una lista vacía para entrada vacía, no valida ni quita duplicados y no modifica las entradas. |
| AC-09 | \`matchBenefit\` compila con el tipo genérico de manejadores declarado, usa un \`switch\` exhaustivo sobre las cuatro etiquetas con \`assertNever\`, pasa el resultado estrechado al manejador y rechaza en compilación un manejador faltante o una etiqueta nueva sin conversiones sin comprobar ni alternativa silenciosa. |
| AC-10 | \`summarizeBenefits\` usa \`matchBenefit\` de forma exhaustiva, cuenta cada etiqueta, fija \`total\` al número de entradas, suma unidades anuales y ponderadas una vez para resultados ponderados, suma cero para \`not-eligible\`, maneja entrada vacía y no modifica las entradas. |
| AC-11 | La biblioteca es determinista y pura: sin modificación de entradas, sin \`Date\`, \`Math.random\`, E/S, red, React, API del navegador ni almacenamiento; llamadas repetidas con entradas congeladas devuelven resultados iguales. |
| AC-12 | El proyecto pasa \`npx tsc --noEmit\` con TypeScript 7.0.2 y \`strict\`; ningún error se suprime sin una directiva negativa explícita y activa con un comentario. |
| AC-13 | Pruebas deterministas cubren AC-03 a AC-11, incluidas ambas bases, cada etiqueta, todos los manejadores, valores límite, ambos redondeos hacia abajo, ordenamiento, independencia del orden, entrada vacía, todas las derivaciones de ejemplo y la prueba negativa de compilación; la evidencia registra el comando y resultado real de la prueba. |
| AC-14 | Las exportaciones de API requeridas compilan con las firmas declaradas y cualquier archivo auxiliar queda dentro del alcance puro de la biblioteca. Las notas de evidencia caben en el límite de 2.000 caracteres del proyecto final y los cinco campos de evidencia por parte no están en blanco. Incluyen archivos, comandos reales, resultados observados, decisiones de diseño, todas las derivaciones y límites, no afirman resultados que no ocurrieron, etiquetan todos los datos y reglas como ficticios con la fuente y fecha de arriba y se mantienen dentro del alcance de C04. |
`;export{e as default};
//# sourceMappingURL=C04-brief-es-Cgs1rZ7i.js.map
