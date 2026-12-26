const e=`# C03 — Biblioteca de validación y conciliación de datos de participantes de Larkspur (ficticia)

Estado: guía escrita y revisada por agentes. Ninguna persona experta la revisó.

## Aviso de dominio ficticio

En este proyecto no hay nada real. Las personas, sus números, las dos oficinas y todas las reglas son inventadas. Son **reglas ficticias del curso para Categorical TypeScript C03**, escritas el 2026-12-18. No son reglas de nóminas, de privacidad, de impuestos ni de administración de un plan de pensiones. Las unidades anuales también son inventadas: no son dinero, ni salario, ni horas, ni aportaciones.

## Enunciado del proyecto

### Título

C03 — Biblioteca de validación y conciliación de datos de participantes de Larkspur (ficticia)

### Situación

Dos oficinas llevan una lista de las mismas personas. Claro, las listas no coinciden. En una falta una edad. En la otra, alguien ha escrito \`lk-041\` con un espacio delante. Alguien aparece dos veces. Y sobre una persona las dos oficinas cuentan historias totalmente distintas.

¿Qué harías si tuvieras que sacar de ahí una sola lista? Primero revisarías cada lista por separado. Después las pondrías una al lado de otra. Y donde se contradicen no elegirías una sin más. Pondrías un signo de interrogación y preguntarías a alguien.

Eso es exactamente lo que va a hacer tu biblioteca. Comprueba datos desconocidos y comunica todo lo que está mal, en un orden del que te puedes fiar. Arregla los id. Compara dos listas comprobadas y pone a cada persona en una de cuatro cajas. Y suma solo aquello de lo que podemos estar seguros. Las herramientas ya las conoces de C01 y C02: registros de solo lectura, sumas etiquetadas y un \`switch\` que no puede olvidar a nadie.

El código lo escribes y lo ejecutas en tu ordenador. Esta aplicación guarda tus notas y tus respuestas, y no puede ejecutar tu proyecto por ti.

### Por dónde empezar

Lo que sigue es exacto a propósito, hasta en el orden de los mensajes de error. No hace falta que lo recuerdes, solo que lo encuentres. Un buen orden para trabajar:

1. Escribe una pequeña función por campo: «aquí tienes un valor, ¿qué le pasa?». Así \`parseParticipant\` solo tiene que preguntarles una tras otra.
2. Escribe \`parseParticipants\` alrededor. Lo único que añade es el número del registro delante y la pregunta por los repetidos.
3. Escribe \`reconcile\`. Empieza con todos los id, ordenados, cada uno una vez. Después es una pregunta por id: ¿quién conoce a esta persona?
4. Escribe \`matchReconciliation\` y úsala enseguida para el resumen.

¿Dónde se suele tropezar? En lo que «falta»: si un campo está pero contiene \`undefined\`, también falta. En los repetidos: \`lk-041\` y \`LK-041\` son la misma persona, así que primero arregla y después compara. Y en los conflictos, porque es muy tentador decidir quién tiene razón. No lo hagas. Eso lo decide una persona.

### Alcance

Dentro del alcance:

- Validación estricta de registros individuales y lotes no confiables, con identificadores
  normalizados, límites, códigos de problema, problemas acumulados y detección de duplicados.
- Resultados de validación etiquetados y una suma de conciliación etiquetada con coincidencia
  exhaustiva.
- Conciliación determinista por identificador, orden canónico de campos en conflicto, cuatro
  resultados de partición y un resumen con unidades anuales confirmadas.
- Tus propias derivaciones de los resultados de ejemplo y pruebas deterministas.
- Comprobación de tipos, comandos de prueba y evidencia escrita de verificación.

Fuera del alcance:

- Reglas reales de participantes, nómina, pensiones, impuestos, privacidad, identidad o
  administración de planes.
- Leer CSV, hojas de cálculo, archivos, formularios, almacenamiento, red o variables del
  entorno.
- Dinero, unidades fraccionarias, redondeo, pesos ocultos, equivalencia actuarial o valoración
  de beneficios. C04 clasifica beneficios y aplica pesos ficticios.
- Adivinar o fusionar valores en conflicto automáticamente. Un conflicto se informa para que
  una persona lo resuelva.
- React, almacenamiento, API del navegador, llamadas de red, aleatoriedad y lectura del reloj.
- Compilar o ejecutar código del estudiante en el navegador (ADR 0014).

### Registros de participantes y frontera de validación

Define estos tipos con campos de solo lectura y uniones literales:

\`\`\`ts
export type Status = 'active' | 'terminated';

export type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};

export type ValidationCode =
  | 'not-object'
  | 'not-array'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key'
  | 'duplicate-id';

export type ValidationIssue = {
  readonly path: string;
  readonly code: ValidationCode;
};

export type ValidationResult<A> =
  | { readonly ok: true; readonly value: A }
  | { readonly ok: false; readonly errors: readonly ValidationIssue[] };
\`\`\`

Las cinco claves conocidas son exactamente \`participantId\`, \`ageYears\`, \`serviceMonths\`,
\`status\` y \`annualUnits\`.

Los rangos canónicos permitidos son:

| Campo | Regla |
|---|---|
| \`participantId\` | Cadena. Recorta los espacios y luego pasa las letras a mayúsculas. El valor normalizado debe coincidir con \`/^LK-\\d{3}$/\`. |
| \`ageYears\` | Entero de 0 a 120 inclusive. |
| \`serviceMonths\` | Entero de 0 a 720 inclusive. |
| \`status\` | Cadena literal \`'active'\` o \`'terminated'\`. |
| \`annualUnits\` | Entero de 0 a 1000 inclusive. Unidades sintéticas, no dinero. |

\`parseParticipant(raw: unknown)\` devuelve un \`ValidationResult<Participant>\`:

1. Si \`raw\` no es un objeto que no sea arreglo (así que \`null\`, un arreglo, un primitivo o una
   función falla), devuelve un problema con ruta \`$\` y código \`not-object\`. No continúes.
2. En caso contrario, revisa los campos conocidos en este orden exacto: \`participantId\`,
   \`ageYears\`, \`serviceMonths\`, \`status\`, \`annualUnits\`. Cada campo conocido agrega como máximo
   un problema, usando la primera regla que coincida:
   - La clave falta o su valor es \`undefined\`: \`missing-field\`.
   - \`participantId\`: un valor que no es cadena es \`invalid-type\`; una cadena cuya forma
     recortada y en mayúsculas no coincide con el patrón del identificador es \`invalid-id\`.
   - \`ageYears\`, \`serviceMonths\`, \`annualUnits\`: un valor que no es número o no es finito es
     \`invalid-type\`; un número finito que no es entero es \`not-integer\`; un entero fuera de su
     rango es \`out-of-range\`.
   - \`status\`: un valor que no es cadena es \`invalid-type\`; una cadena que no es uno de los dos
     literales es \`invalid-option\`.
3. Después de los campos conocidos, informa cada clave extra propia que no esté en el conjunto
   conocido, en orden ascendente de la ordenación de cadenas predeterminada de JavaScript
   (unidades de código UTF-16), cada una con ruta igual a la clave y código \`unknown-key\`.
4. Si hay algún problema, devuelve \`ok: false\` con los problemas acumulados y no construyas un
   \`Participant\`. En caso contrario, devuelve \`ok: true\` con el participante de solo lectura
   que tiene el identificador normalizado y los valores validados.

El analizador es puro: no modifica \`raw\` ni ningún valor anidado. Quien llama debe revisar \`ok\`
antes de usar un participante; un resultado fallido no lleva un participante parcialmente
válido.

Ejemplo de registro individual mal formado:

\`\`\`ts
const rawMalformed = {
  participantId: '   ',
  ageYears: 121,
  serviceMonths: 120,
  status: 'retired',
  source: 'roster',
};
\`\`\`

La evaluación pide el número total de problemas de este ejemplo y el código de su primer
problema. Deriva ambos de las reglas anteriores; no adivines.

### Análisis por lotes e identificadores duplicados

\`parseParticipants(raw: unknown)\` devuelve un \`ValidationResult<readonly Participant[]>\`:

1. Si \`raw\` no es un arreglo, devuelve un problema con ruta \`$\` y código \`not-array\`.
2. Recorre los elementos en el orden de índice de entrada. Analiza cada elemento con las mismas
   reglas que \`parseParticipant\`. Para cada problema de un elemento inválido, antepón a su ruta
   \`<index>.\` (por ejemplo, un elemento que no es objeto en el índice 2 tiene ruta \`2.$\`) y
   agrégalo a los problemas del lote. Continúa con los elementos siguientes; no te detengas en
   la primera fila mala.
3. Para un elemento cuyos campos son válidos, calcula su identificador canónico. Si ese
   identificador ya apareció en un elemento válido anterior, agrega un problema con ruta
   \`<index>.participantId\` y código \`duplicate-id\`, y no agregues ese elemento repetido a la
   lista de valores. Conserva el elemento válido anterior. La comprobación de duplicados se
   aplica solo a un elemento que por lo demás es válido, y un identificador repetido recibe un
   problema en la posición de ese elemento.
4. Devuelve \`ok: true\` con la lista de solo lectura de participantes válidos solo cuando no se
   reunió ningún problema. Un arreglo vacío devuelve \`ok: true\` con una lista vacía. Si hay
   algún problema, devuelve \`ok: false\` con todos los problemas en orden de elemento; dentro de
   un elemento conserva el orden de los campos conocidos, el orden ordenado de las claves
   desconocidas y luego cualquier problema de identificador duplicado. No devuelvas una lista
   parcial cuando falla.

Ejemplo de lote sin procesar:

\`\`\`ts
const rawBatch = [
  {
    participantId: ' lk-007 ',
    ageYears: 34,
    serviceMonths: 48,
    status: 'active',
    annualUnits: 120,
  },
  {
    participantId: 'LK-002',
    ageYears: '47',
    serviceMonths: 180,
    status: 'active',
    annualUnits: 240,
    note: 'late',
  },
  {
    participantId: 'lk-007',
    ageYears: 34,
    serviceMonths: 48,
    status: 'active',
    annualUnits: 120,
  },
  {
    participantId: 'LK-003',
    ageYears: 58,
    serviceMonths: 420,
    status: 'terminated',
    annualUnits: 360,
  },
];
\`\`\`

La evaluación pide el identificador canónico del primer elemento y el número total de
problemas de este lote. Deriva ambos de las reglas anteriores.

### Conciliación y coincidencia exhaustiva

Ambas entradas de \`reconcile(roster, payroll)\` son arreglos de participantes validados y
confiables con identificadores canónicos únicos, como los valores devueltos por una llamada
correcta a \`parseParticipants\`. No los valides de nuevo dentro de \`reconcile\`.

Define la unión de campos en conflicto en orden canónico, seguida de la suma etiquetada de
conciliación:

\`\`\`ts
export type ConflictField = 'ageYears' | 'serviceMonths' | 'status' | 'annualUnits';

export type MatchedEntry = {
  readonly tag: 'matched';
  readonly participant: Participant;
};

export type ConflictEntry = {
  readonly tag: 'conflict';
  readonly participantId: string;
  readonly roster: Participant;
  readonly payroll: Participant;
  readonly fields: readonly ConflictField[];
};

export type RosterOnlyEntry = {
  readonly tag: 'roster-only';
  readonly participant: Participant;
};

export type PayrollOnlyEntry = {
  readonly tag: 'payroll-only';
  readonly participant: Participant;
};

export type Reconciliation =
  | MatchedEntry
  | ConflictEntry
  | RosterOnlyEntry
  | PayrollOnlyEntry;
\`\`\`

\`reconcile(roster, payroll)\` construye la unión ordenada de identificadores canónicos (orden
ascendente de cadenas predeterminado de JavaScript) y emite exactamente una entrada por cada
identificador, en ese orden:

- Presente en ambos arreglos e igual en todos los campos: \`{ tag: 'matched', participant }\`,
  donde \`participant\` es el participante de \`roster\`. El identificador es igual en ambos
  registros; la igualdad compara \`ageYears\`, \`serviceMonths\`, \`status\` y \`annualUnits\`.
- Presente en ambos arreglos y distinto en al menos un campo: una entrada \`conflict\` con el
  \`participantId\` canónico, ambos participantes completos (\`roster\` y \`payroll\`) y \`fields\`,
  los campos que difieren en orden canónico \`ageYears\`, \`serviceMonths\`, \`status\`,
  \`annualUnits\`. Nunca elijas un lado ni adivines una corrección.
- Presente solo en el roster: \`{ tag: 'roster-only', participant }\`.
- Presente solo en la nómina: \`{ tag: 'payroll-only', participant }\`.

\`reconcile\` no debe depender de la posición en el arreglo ni del orden de entrada. Invertir
cualquiera de las entradas produce las mismas entradas ordenadas, y ninguna entrada se modifica.

\`matchReconciliation<A>(entry, cases)\` recibe una entrada y un objeto de manejadores de solo
lectura:

\`\`\`ts
export function matchReconciliation<A>(
  entry: Reconciliation,
  cases: {
    readonly matched: (entry: MatchedEntry) => A;
    readonly conflict: (entry: ConflictEntry) => A;
    readonly rosterOnly: (entry: RosterOnlyEntry) => A;
    readonly payrollOnly: (entry: PayrollOnlyEntry) => A;
  },
): A;
\`\`\`

Impleméntala con un \`switch\` exhaustivo sobre las cuatro etiquetas, pasa la entrada estrechada
al manejador correspondiente y usa una rama por defecto \`assertNever(value: never): never\`. Un
manejador faltante o una etiqueta nueva sin manejar debe fallar al compilar. No uses una
conversión sin comprobar ni un valor por defecto silencioso.

Ejemplo de roster validado:

\`\`\`ts
const roster: readonly Participant[] = [
  { participantId: 'LK-001', ageYears: 34, serviceMonths: 48, status: 'active', annualUnits: 120 },
  { participantId: 'LK-002', ageYears: 47, serviceMonths: 180, status: 'active', annualUnits: 240 },
  { participantId: 'LK-003', ageYears: 58, serviceMonths: 420, status: 'terminated', annualUnits: 360 },
  { participantId: 'LK-004', ageYears: 29, serviceMonths: 24, status: 'active', annualUnits: 60 },
  { participantId: 'LK-006', ageYears: 61, serviceMonths: 486, status: 'active', annualUnits: 480 },
];
\`\`\`

Ejemplo de nómina validada:

\`\`\`ts
const payroll: readonly Participant[] = [
  { participantId: 'LK-001', ageYears: 34, serviceMonths: 48, status: 'active', annualUnits: 120 },
  { participantId: 'LK-002', ageYears: 47, serviceMonths: 180, status: 'active', annualUnits: 240 },
  { participantId: 'LK-003', ageYears: 58, serviceMonths: 420, status: 'active', annualUnits: 420 },
  { participantId: 'LK-005', ageYears: 39, serviceMonths: 96, status: 'active', annualUnits: 180 },
  { participantId: 'LK-006', ageYears: 61, serviceMonths: 486, status: 'active', annualUnits: 480 },
];
\`\`\`

Para \`LK-003\`, la evaluación pide cuántos campos difieren y los nombres de los campos que
difieren en orden canónico, separados por comas sin espacios. Deriva ambos de los registros de
ejemplo.

\`summarizeReconciliation(entries)\` devuelve un resumen de solo lectura:

\`\`\`ts
export type ReconciliationSummary = {
  readonly matched: number;
  readonly conflicts: number;
  readonly rosterOnly: number;
  readonly payrollOnly: number;
  readonly total: number;
  readonly confirmedAnnualUnits: number;
};

export function summarizeReconciliation(
  entries: readonly Reconciliation[],
): ReconciliationSummary;
\`\`\`

Usa \`matchReconciliation\` para recorrer las entradas. \`total\` es el número de entradas.
\`confirmedAnnualUnits\` suma \`annualUnits\` una vez por cada entrada \`matched\`, más \`annualUnits\`
por cada entrada \`roster-only\` y \`payroll-only\`. Una entrada \`conflict\` suma cero unidades
confirmadas porque su valor no está resuelto. Para los arreglos de ejemplo, la evaluación pide
\`confirmedAnnualUnits\` y el número de entradas en conflicto. Deriva ambos de las reglas
anteriores.

### API requerida y diseño de archivos

El proyecto es una biblioteca TypeScript con al menos estas exportaciones (la división en
archivos es tu elección; se recomienda una división pequeña por responsabilidad):

\`\`\`ts
export type Status = 'active' | 'terminated';
export type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};
export type ValidationCode =
  | 'not-object'
  | 'not-array'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key'
  | 'duplicate-id';
export type ValidationIssue = {
  readonly path: string;
  readonly code: ValidationCode;
};
export type ValidationResult<A> =
  | { readonly ok: true; readonly value: A }
  | { readonly ok: false; readonly errors: readonly ValidationIssue[] };

export function parseParticipant(raw: unknown): ValidationResult<Participant>;
export function parseParticipants(raw: unknown): ValidationResult<readonly Participant[]>;

export type ConflictField = 'ageYears' | 'serviceMonths' | 'status' | 'annualUnits';
export type MatchedEntry = {
  readonly tag: 'matched';
  readonly participant: Participant;
};
export type ConflictEntry = {
  readonly tag: 'conflict';
  readonly participantId: string;
  readonly roster: Participant;
  readonly payroll: Participant;
  readonly fields: readonly ConflictField[];
};
export type RosterOnlyEntry = {
  readonly tag: 'roster-only';
  readonly participant: Participant;
};
export type PayrollOnlyEntry = {
  readonly tag: 'payroll-only';
  readonly participant: Participant;
};
export type Reconciliation =
  | MatchedEntry
  | ConflictEntry
  | RosterOnlyEntry
  | PayrollOnlyEntry;

export function reconcile(
  roster: readonly Participant[],
  payroll: readonly Participant[],
): readonly Reconciliation[];

export function matchReconciliation<A>(
  entry: Reconciliation,
  cases: {
    readonly matched: (entry: MatchedEntry) => A;
    readonly conflict: (entry: ConflictEntry) => A;
    readonly rosterOnly: (entry: RosterOnlyEntry) => A;
    readonly payrollOnly: (entry: PayrollOnlyEntry) => A;
  },
): A;

export type ReconciliationSummary = {
  readonly matched: number;
  readonly conflicts: number;
  readonly rosterOnly: number;
  readonly payrollOnly: number;
  readonly total: number;
  readonly confirmedAnnualUnits: number;
};

export function summarizeReconciliation(
  entries: readonly Reconciliation[],
): ReconciliationSummary;
\`\`\`

### Verificación y límites honestos

Usa el compilador fijado TypeScript 7.0.2 con \`strict\` activado y Node.js de la línea base del
curso. Sin \`any\`, sin conversiones sin comprobar y sin errores suprimidos inesperados o sin
comentar. Si usas \`@ts-expect-error\` para una prueba negativa de compilación, cada directiva
debe estar activa, comentada y justificada.

Ejecuta \`npx tsc --noEmit\`, luego el comando de pruebas de tu propio proyecto. Registra el
comando real y su estado de salida. Las pruebas deben cubrir:

- Análisis de registros individuales: identificadores normalizados válidos, ambos estados,
  límites mínimos y máximos, valores que no son objetos, claves faltantes, tipos incorrectos,
  no enteros, números no finitos, números fuera de rango, identificadores inválidos, claves
  extra ordenadas y el ejemplo mal formado con su orden de problemas.
- Análisis por lotes: lotes válidos, arreglo vacío, valor que no es arreglo, rutas con índice,
  todos los problemas entre elementos, un identificador válido repetido, ningún valor parcial
  al fallar y los conteos del lote de ejemplo y el primer identificador normalizado.
- Conciliación: las cuatro etiquetas, unión ordenada de identificadores, independencia del
  orden de entrada, conteos de entradas y coincidencias del ejemplo, campos en conflicto de
  \`LK-003\`, ambos participantes completos del conflicto y ninguna modificación.
- Coincidencia exhaustiva: todos los manejadores, una prueba de compilación de manejador
  faltante y \`assertNever\`.
- Resumen: conteos para cada etiqueta, \`total\`, unidades anuales confirmadas contando una vez
  las coincidencias e incluyendo los registros de una sola fuente, conflictos excluidos y los
  valores de resumen del ejemplo.
- Pureza y alcance: llamadas repetidas con entradas congeladas devuelven resultados iguales, las
  entradas no se modifican y la biblioteca no importa React, almacenamiento, navegador, red,
  reloj ni API aleatoria.

El compilador revisa los tipos declarados. No demuestra que una función sea total o pura para
toda entrada, y las pruebas revisan muestras, no todos los valores. Las reglas de validación, el
orden de errores, el orden de conciliación y las reglas de resumen se derivan de este
enunciado; los conteos y totales de ejemplo se aplican a los datos sintéticos anteriores. C03
no valida datos reales de participantes, no concilia registros reales de nómina o pensiones, no
calcula beneficios ni produce un resultado legal o de administración de planes. La compilación
del navegador no tiene compilador de TypeScript ni entorno de ejecución aislado, así que toda
la evidencia de ejecución viene de tu terminal o editor.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Existen los tipos y constantes requeridos con campos de solo lectura, uniones literales, sumas etiquetadas, sin \`any\` y sin conversiones de tipo sin comprobar. |
| AC-02 | \`parseParticipant\` rechaza valores que no son objetos con ruta \`$\` y código \`not-object\`, revisa los cinco campos conocidos en el orden indicado, aplica la precedencia de problemas, ordena las claves desconocidas, normaliza identificadores y no devuelve valor cuando existe algún problema. |
| AC-03 | \`parseParticipants\` rechaza valores que no son arreglos con código \`not-array\`, antepone a cada ruta de problema el índice de su elemento, acumula todos los problemas en orden, marca un identificador canónico válido repetido más tarde con \`duplicate-id\` en su ruta de identificador, conserva el registro anterior, maneja la entrada vacía y devuelve un valor solo cuando no hay problemas. |
| AC-04 | Las pruebas y la evidencia cubren registros individuales válidos e inválidos, límites, tipos incorrectos, no enteros, números no finitos, identificadores inválidos, claves desconocidas, identificadores duplicados y el registro individual y el lote de ejemplo mal formados; los conteos de problemas derivados y el código del primer problema coinciden con las reglas. |
| AC-05 | \`Reconciliation\` y \`ConflictField\` coinciden con el enunciado; \`reconcile\` devuelve una entrada por cada identificador de la unión ordenada, compara los cuatro campos en orden canónico, registra ambos participantes completos del conflicto, no elige un lado, conserva la independencia del orden de entrada y no modifica las entradas. |
| AC-06 | \`matchReconciliation\` compila con el tipo genérico de manejadores declarado, usa un \`switch\` exhaustivo sobre las cuatro etiquetas con \`assertNever\`, pasa la entrada estrechada al manejador y rechaza en compilación un manejador faltante o una etiqueta nueva sin conversiones sin comprobar ni valor por defecto silencioso. |
| AC-07 | La evidencia de la conciliación de ejemplo deriva las entradas ordenadas, el número total de entradas y el número de coincidencias, y explica la partición de cuatro resultados sin comparar posiciones del arreglo. |
| AC-08 | La evidencia deriva cuántos campos difieren para \`LK-003\` y enumera sus nombres en orden canónico; la respuesta de la evaluación usa comas sin espacios. |
| AC-09 | \`summarizeReconciliation\` usa \`matchReconciliation\`, cuenta las cuatro etiquetas, devuelve \`total\` y calcula \`confirmedAnnualUnits\` contando una vez las coincidencias, sumando las unidades de una sola fuente y excluyendo los conflictos; los valores de ejemplo se derivan en la evidencia. |
| AC-10 | La biblioteca es determinista y pura: sin modificar entradas, sin \`Date\`, \`Math.random\`, E/S, red, React, navegador ni API de almacenamiento; llamadas repetidas con entradas congeladas devuelven resultados iguales. |
| AC-11 | El proyecto pasa \`npx tsc --noEmit\` con TypeScript 7.0.2 y \`strict\`; ningún error se suprime sin una directiva negativa explícita, activa y comentada. |
| AC-12 | Las pruebas deterministas cubren AC-02 a AC-10, incluidas todas las etiquetas y manejadores, límites, duplicados, orden, conteos y totales de ejemplo, entrada vacía, exclusión de conflictos y pureza; la evidencia registra el comando de pruebas real y el resultado. |
| AC-13 | Las exportaciones de API requeridas compilan con las firmas declaradas, y cualquier archivo auxiliar extra permanece dentro del alcance de la biblioteca pura. |
| AC-14 | Las notas de evidencia caben dentro del límite de 2.000 caracteres del proyecto final y los cinco campos de evidencia por parte no están en blanco. Enumeran archivos, comandos, resultados observados, decisiones de diseño, todas las derivaciones y límites. No afirman resultados que no ocurrieron. Todos los datos y reglas se etiquetan como ficticios con la fuente y fecha anteriores; el proyecto permanece dentro del alcance de C03. |
`;export{e as default};
//# sourceMappingURL=C03-brief-es-CWXH87hW.js.map
