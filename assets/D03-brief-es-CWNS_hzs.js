const n=`# D03 — Motor de cuadre de libro diario por partida doble de Briar Cove (ficticio)

Estado: guía escrita y revisada por agentes. Ninguna persona experta la revisó.

## Aviso de dominio ficticio

En este proyecto no hay nada real. El estudio Briar Cove, sus cuentas, sus asientos, los periodos y todos los importes son inventados. Son **datos ficticios del curso para Categorical TypeScript D03**, escritos el 2026-12-19. No siguen ninguna norma contable, y nadie debería llevar con ellos una contabilidad de verdad. Las unidades no son dinero, y un periodo no es un mes de verdad.

## Brief del proyecto

### Título

D03 — Motor de cuadre de libro diario por partida doble de Briar Cove (ficticio): entrada
tipada del libro, registro de asientos cuadrados, balance de comprobación y resumen

### Situación

Pagas 40 por papel. ¿Qué ha pasado? Hay menos dinero en la caja, y se ha gastado más en papel. Así que es un solo hecho, pero cambia algo en dos sitios. Por eso en contabilidad se apunta cada importe dos veces, una a la izquierda y otra a la derecha. Parece el doble de trabajo. Pero te da algo maravilloso: si sumas todo lo de la izquierda y todo lo de la derecha, las dos sumas tienen que ser iguales. Si no lo son, hay un fallo en el libro, y lo sabes incluso antes de saber dónde.

El estudio Briar Cove lleva sus libros justo así, y vas a construir su motor. Comprueba cada asiento, lo escribe en las cuentas solo si todos están en orden, elige periodos sueltos y hace la gran suma del final.

Este proyecto es opcional, y no necesitas ninguno de los demás. Bastan los módulos 13 y 14. El código lo escribes y lo ejecutas en tu ordenador. Esta aplicación guarda tus notas y tus respuestas, y no puede ejecutar tu proyecto por ti.

### Por dónde empezar

A partir de aquí la página es exacta. No hace falta aprenderla, solo orientarse en ella. Un buen orden:

1. Los tipos y los dos ejemplos. Lee \`JE-101\` en voz alta: ¿qué ha ido adónde?
2. \`normalSide\`, \`lineSignedUnits\`, \`entryTotals\` e \`isEntryBalanced\`. Funciones pequeñas, rápidas de probar.
3. \`postEntries\`. Primero solo las comprobaciones, y devuelve los problemas. Hasta que no estén bien, no calcules ningún saldo.
4. \`entriesInPeriod\`, \`trialBalance\` y \`summarizeLedger\`.
5. El portero, \`parseJournalEntry\`. Es el más largo de estos proyectos, porque lleva una lista dentro. Escribe una función aparte para una sola línea.

«Debe» y «haber» hacen tropezar a todo el mundo. Olvida lo que te sugieren esas palabras. Aquí significan «izquierda» y «derecha», y nada más. Una cuenta de lo que tienes crece por la izquierda. Una cuenta de lo que debes crece por la derecha. Si te quedas con eso, no necesitas saber nada más de contabilidad para este proyecto.

### Alcance

Dentro del alcance:

- Un modelo tipado y readonly de cuenta, línea de diario, asiento de diario, saldo, registro,
  balance de comprobación y resumen con uniones literales para el tipo de cuenta y el lado del
  asiento.
- Una función estricta \`parseJournalEntry\` para valores no confiables con problemas acumulados
  en un orden fijo, normalización de identificadores, comprobaciones de líneas y comprobaciones
  de claves extra.
- Funciones auxiliares exhaustivas de lado normal y línea con signo, totales de asiento y una
  comprobación de cuadre.
- Validación determinista del registro en un orden fijo de problemas y saldos de cuentas en el
  orden del plan.
- Filtro por periodo, balance de comprobación, totales de saldo normal por tipo de cuenta y una
  comprobación sintética de la ecuación contable.
- Cuentas y asientos de muestra finitos, una tabla de los resultados que derives, pruebas unitarias
  deterministas y evidencia escrita.

Fuera del alcance:

- Contabilidad, teneduría de libros, partida doble, auditoría, impuestos, informes financieros,
  normas contables, moneda, dinero, convenciones de redondeo, tasas de impuestos, aprobación de
  asientos, reversiones de registro, ajustes, depreciación, inventario, consolidación o reglas
  legales reales.
- Un backend, base de datos, cuentas, inicio de sesión, almacenamiento en servidor,
  sincronización en la nube, importación desde un sistema contable real, importación o
  exportación de archivos, correo, telemetría, analítica, un LLM, una clave de API, un SDK de
  proveedor o una CDN en tiempo de ejecución.
- Editar código del estudiante, compilar o ejecutar el código del estudiante en el navegador
  del curso (ADR 0014).
- Cumplimiento a prueba de manipulación o una afirmación de seguridad. C01 a C06 ya cubren una
  compuerta de proyecto final de solo comprobaciones; D03 reutiliza esa compuerta sin cambiarla.
- Cumplimiento contable, de auditoría o regulatorio real, certificación de accesibilidad o
  certificación de español. Las comprobaciones automáticas y la revisión por agentes son
  evidencia, no certificación.

### Modelo y libro de muestra

Define estos tipos con campos readonly y uniones literales:

\`\`\`ts
export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
export type NormalSide = 'debit' | 'credit';
export type EntrySide = 'debit' | 'credit';

export type Account = {
  readonly accountId: string;
  readonly accountType: AccountType;
  readonly openingDebitUnits: number;
  readonly openingCreditUnits: number;
};

export type JournalLine = {
  readonly accountId: string;
  readonly side: EntrySide;
  readonly amountUnits: number;
};

export type JournalEntry = {
  readonly entryId: string;
  readonly period: number;
  readonly lines: readonly JournalLine[];
};
\`\`\`

Una \`Account\` confiable tiene un identificador de cuenta que coincide con \`/^AC-\\d{3}$/\`, un
\`AccountType\` válido y \`openingDebitUnits\` y \`openingCreditUnits\` enteros no negativos. Un
\`JournalEntry\` confiable tiene un identificador de asiento que coincide con \`/^JE-\\d{3}$/\`, un
\`period\` entero de 1 a 12 y entre 2 y 20 líneas. Cada línea confiable tiene un identificador de
cuenta que coincide con \`/^AC-\\d{3}$/\`, un lado de asiento válido y un \`amountUnits\` entero de
1 a 100000. Las constantes confiables y los asientos analizados siguen estas reglas; la entrada
no confiable pasa por \`parseJournalEntry\`. Los valores confiables de \`Account\` tienen
identificadores de cuenta únicos. Los valores confiables de \`JournalEntry\` nunca provienen de
entrada no validada.

Define este plan de cuentas ficticio y este diario de muestra exactos:

\`\`\`ts
export const SAMPLE_ACCOUNTS: readonly Account[] = [
  { accountId: 'AC-101', accountType: 'asset', openingDebitUnits: 1200, openingCreditUnits: 0 },
  { accountId: 'AC-102', accountType: 'asset', openingDebitUnits: 300, openingCreditUnits: 0 },
  {
    accountId: 'AC-201',
    accountType: 'liability',
    openingDebitUnits: 0,
    openingCreditUnits: 700,
  },
  { accountId: 'AC-301', accountType: 'equity', openingDebitUnits: 0, openingCreditUnits: 800 },
  { accountId: 'AC-401', accountType: 'revenue', openingDebitUnits: 0, openingCreditUnits: 0 },
  { accountId: 'AC-501', accountType: 'expense', openingDebitUnits: 0, openingCreditUnits: 0 },
];

export const SAMPLE_ENTRIES: readonly JournalEntry[] = [
  {
    entryId: 'JE-101',
    period: 1,
    lines: [
      { accountId: 'AC-102', side: 'debit', amountUnits: 250 },
      { accountId: 'AC-201', side: 'credit', amountUnits: 250 },
    ],
  },
  {
    entryId: 'JE-102',
    period: 1,
    lines: [
      { accountId: 'AC-101', side: 'debit', amountUnits: 600 },
      { accountId: 'AC-401', side: 'credit', amountUnits: 600 },
    ],
  },
  {
    entryId: 'JE-103',
    period: 1,
    lines: [
      { accountId: 'AC-501', side: 'debit', amountUnits: 180 },
      { accountId: 'AC-101', side: 'credit', amountUnits: 180 },
    ],
  },
  {
    entryId: 'JE-104',
    period: 2,
    lines: [
      { accountId: 'AC-201', side: 'debit', amountUnits: 300 },
      { accountId: 'AC-101', side: 'credit', amountUnits: 300 },
    ],
  },
  {
    entryId: 'JE-105',
    period: 2,
    lines: [
      { accountId: 'AC-101', side: 'debit', amountUnits: 420 },
      { accountId: 'AC-401', side: 'credit', amountUnits: 420 },
    ],
  },
  {
    entryId: 'JE-106',
    period: 3,
    lines: [
      { accountId: 'AC-102', side: 'debit', amountUnits: 40 },
      { accountId: 'AC-501', side: 'debit', amountUnits: 35 },
      { accountId: 'AC-201', side: 'credit', amountUnits: 75 },
    ],
  },
];
\`\`\`

El plan usa identificadores de cuenta \`AC-101\` a \`AC-501\`; el diario usa identificadores de
asiento \`JE-101\` a \`JE-106\`. Ambas listas son filas sintéticas del curso y no derivan de un
negocio, libro o registro contable real. Los débitos iniciales suman \`1200 + 300 = 1500\` y los
créditos iniciales suman \`700 + 800 = 1500\`.

### Validación y normalización de la entrada de asientos

Un asiento de diario entrante no es confiable. Define:

\`\`\`ts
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
  | { readonly ok: true; readonly entry: JournalEntry }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
\`\`\`

Escribe:

\`\`\`ts
export function parseJournalEntry(raw: unknown): ParseResult;
\`\`\`

\`parseJournalEntry(raw)\` nunca lanza una excepción por una entrada inválida. Devuelve
\`ok: false\` con todos los problemas independientes y sin asiento parcial, u \`ok: true\` con un nuevo
asiento normalizado. Nunca modifica \`raw\`. Sigue este orden y estas reglas exactas:

1. Si \`raw\` no es un objeto plano (así que \`null\`, un arreglo, un primitivo, una función, una
   \`Date\`, un \`Map\` o una instancia de clase falla), devuelve un problema en la ruta \`$\` con el
   código \`not-object\` y detente.
2. Valida los campos escalares de nivel superior en este orden: \`entryId\`, \`period\`. Cada campo
   escalar produce como máximo un problema.
3. Valida \`lines\`. Si falta o es \`undefined\`, da \`lines\` (\`missing-field\`). Si no es un arreglo,
   da \`lines\` (\`invalid-type\`). Si es un arreglo, primero comprueba la cantidad de elementos:
   menos de 2 o más de 20 elementos da \`lines\` (\`out-of-range\`). Después valida cada elemento
   presente en orden de índice aunque la cantidad esté fuera de rango.
4. Para cada línea en el índice \`i\`, prefijo de ruta \`lines[i]\`: si el elemento no es un objeto
   plano, da un problema en \`lines[i]\` con el código \`not-object\` y omite sus campos. En otro
   caso valida sus campos escalares en este orden: \`accountId\`, \`side\`, \`amountUnits\`. Cada
   campo escalar produce como máximo un problema en la ruta \`lines[i].field\`. Después las claves
   extra de ese objeto de línea (claves distintas de esos tres campos conocidos), estén donde
   estén, dan \`unknown-key\` en \`lines[i].key\` en orden ascendente de cadena JavaScript por
   defecto (\`sort()\`), agregadas después de los problemas de campos escalares de esa línea.
5. Después de comprobar cada línea, las claves extra del objeto de nivel superior (claves
   distintas de \`entryId\`, \`period\` y \`lines\`), estén donde estén, dan \`unknown-key\` en el
   nombre de la clave en orden ascendente de cadena JavaScript por defecto (\`sort()\`), agregadas
   después de todos los problemas de líneas.
6. \`entryId\`: ausente o \`undefined\` da \`missing-field\`; un valor que no es cadena da
   \`invalid-type\`; en otro caso recorta el espacio en blanco alrededor y convierte a mayúsculas.
   Si el valor normalizado no coincide con \`/^JE-\\d{3}$/\`, da \`invalid-id\`; en otro caso conserva
   el valor normalizado.
7. \`period\`: ausente o \`undefined\` da \`missing-field\`; un valor que no es número o no es finito
   da \`invalid-type\`; un número finito no entero da \`not-integer\`; un valor menor que 1 o mayor
   que 12 da \`out-of-range\`; en otro caso conserva el valor.
8. \`accountId\` de línea: ausente o \`undefined\` da \`missing-field\`; un valor que no es cadena da
   \`invalid-type\`; en otro caso recorta el espacio en blanco alrededor y convierte a mayúsculas.
   Si el valor normalizado no coincide con \`/^AC-\\d{3}$/\`, da \`invalid-id\`; en otro caso conserva
   el valor normalizado.
9. \`side\` de línea: ausente o \`undefined\` da \`missing-field\`; un valor que no es cadena da
   \`invalid-type\`; una cadena distinta de \`'debit'\` o \`'credit'\` da \`invalid-option\`; en otro
   caso conserva el valor.
10. \`amountUnits\` de línea: ausente o \`undefined\` da \`missing-field\`; un valor que no es número
    o no es finito da \`invalid-type\`; un número finito no entero da \`not-integer\`; un valor menor
    que 1 o mayor que 100000 da \`out-of-range\`; en otro caso conserva el valor.
11. Si existe algún problema, devuelve \`ok: false\` con todos los problemas en el orden exacto
    anterior y sin asiento parcial. En otro caso devuelve \`ok: true\` y el nuevo \`JournalEntry\`
    normalizado con \`entryId\` y \`period\` normalizados y nuevos objetos de línea con
    \`accountId\` normalizado. El resultado analizado no se modifica y la entrada no cambia.

Usa estos dos datos de prueba exactos en tus pruebas:

\`\`\`ts
const RAW_VALID_ENTRY = {
  entryId: '  je-301  ',
  period: 4,
  lines: [
    { accountId: ' ac-101 ', side: 'debit', amountUnits: 125 },
    { accountId: 'AC-201', side: 'credit', amountUnits: 125 },
  ],
};

const RAW_INVALID_ENTRY = {
  entryId: '  ',
  period: 13,
  lines: [
    { accountId: 'bad-id', side: 'debit', amountUnits: 0 },
    { accountId: 'AC-101', side: 'middle', amountUnits: 12.5 },
    { accountId: 'AC-102', side: 'credit', amountUnits: 100, memo: true },
  ],
  alpha: 1,
  zeta: 2,
};
\`\`\`

\`parseJournalEntry(RAW_VALID_ENTRY)\` devuelve \`ok: true\` con el identificador de asiento \`JE-301\`,
las cuentas \`AC-101\` y \`AC-201\`, el periodo \`4\` y los lados e importes sin cambios.
\`parseJournalEntry(RAW_INVALID_ENTRY)\` devuelve \`ok: false\`. Deriva cada
problema y su posición en el orden con las reglas anteriores.

### Lados normales, líneas con signo y totales de asiento

Define estas funciones y tipo:

\`\`\`ts
export function normalSide(accountType: AccountType): NormalSide;
export function lineSignedUnits(line: JournalLine): number;
export type EntryTotals = {
  readonly debitUnits: number;
  readonly creditUnits: number;
  readonly differenceUnits: number;
};
export function entryTotals(entry: JournalEntry): EntryTotals;
export function isEntryBalanced(entry: JournalEntry): boolean;
\`\`\`

Usa \`switch\` exhaustivo con una rama por defecto \`assertNever(value: never): never\` sobre
\`AccountType\`, \`EntrySide\` y el lado de línea cuando se use un \`switch\`. No uses una conversión
no comprobada ni un respaldo silencioso. Las reglas ficticias exactas son sintéticas:

- \`normalSide(accountType)\`: \`'asset'\` y \`'expense'\` dan \`'debit'\`; \`'liability'\`, \`'equity'\` y
  \`'revenue'\` dan \`'credit'\`.
- \`lineSignedUnits(line)\` es \`line.amountUnits\` para \`'debit'\` y \`-line.amountUnits\` para
  \`'credit'\`.
- \`entryTotals(entry)\` suma \`debitUnits\` de todas las líneas \`'debit'\` y \`creditUnits\` de todas
  las líneas \`'credit'\` en orden, y luego devuelve \`differenceUnits: debitUnits - creditUnits\`.
  Un asiento sin líneas devuelve ceros en los tres campos. Nunca modifica \`entry\`.
- \`isEntryBalanced(entry)\` es \`entryTotals(entry).differenceUnits === 0\`. Nunca modifica \`entry\`.

### Validación del registro y saldos de cuentas

Define estos tipos y función:

\`\`\`ts
export type AccountBalance = {
  readonly accountId: string;
  readonly accountType: AccountType;
  readonly normalSide: NormalSide;
  readonly openingDebitUnits: number;
  readonly openingCreditUnits: number;
  readonly debitMovementUnits: number;
  readonly creditMovementUnits: number;
  readonly closingDebitUnits: number;
  readonly closingCreditUnits: number;
  readonly normalBalanceUnits: number;
};

export type PostingCode = 'unknown-account' | 'duplicate-entry' | 'unbalanced';

export type PostingIssue = {
  readonly path: string;
  readonly code: PostingCode;
};

export type PostingResult =
  | {
      readonly ok: true;
      readonly balances: readonly AccountBalance[];
      readonly entryCount: number;
    }
  | { readonly ok: false; readonly errors: readonly PostingIssue[] };

export function postEntries(
  accounts: readonly Account[],
  entries: readonly JournalEntry[],
): PostingResult;
\`\`\`

La semántica es exacta:

- \`postEntries(accounts, entries)\` valida cada asiento en orden almacenado antes de construir
  cualquier saldo. Reúne todos los problemas. Para cada asiento en el índice \`i\`:
  - Para cada línea en el índice \`j\` cuyo \`accountId\` no está presente en \`accounts\`, agrega
    \`{ path: 'entries[i].lines[j].accountId', code: 'unknown-account' }\` en orden de línea.
  - Si el identificador de asiento ya se vio en un asiento anterior, agrega
    \`{ path: 'entries[i].entryId', code: 'duplicate-entry' }\`. Registra el identificador de
    asiento en su primera aparición sin importar otros problemas.
  - Si \`isEntryBalanced(entry)\` es falso, agrega \`{ path: 'entries[i]', code: 'unbalanced' }\`.
- Para un asiento, los problemas aparecen en este orden: problemas de cuenta desconocida en
  orden de línea, luego un problema de asiento duplicado, luego un problema de asiento
  descuadrado. Los problemas aparecen en orden de asiento.
- Si existe algún problema, devuelve \`ok: false\` con todos los errores en ese orden exacto y sin
  \`balances\` ni saldos parciales.
- En otro caso construye un \`AccountBalance\` para cada cuenta en el orden de \`accounts\` y
  devuelve \`ok: true\` con esos saldos y \`entryCount: entries.length\`. Nunca modifica \`accounts\`
  ni \`entries\`. Para cada cuenta:
  - \`openingDebitUnits\` y \`openingCreditUnits\` se copian de la cuenta.
  - \`debitMovementUnits\` y \`creditMovementUnits\` son las sumas de \`amountUnits\` de las líneas
    registradas para esa cuenta en cada lado.
  - \`closingDebitUnits = openingDebitUnits + debitMovementUnits\`.
  - \`closingCreditUnits = openingCreditUnits + creditMovementUnits\`.
  - \`normalSide\` es \`normalSide(account.accountType)\`.
  - \`normalBalanceUnits\` es \`closingDebitUnits - closingCreditUnits\` cuando \`normalSide\` es
    \`'debit'\`, y \`closingCreditUnits - closingDebitUnits\` cuando \`normalSide\` es \`'credit'\`.
- Una lista vacía de asientos devuelve los saldos iniciales en el orden del plan, movimientos
  en cero y \`entryCount: 0\`.

Usa este dato de prueba exacto de registro inválido en tus pruebas:

\`\`\`ts
const INVALID_POSTING_ENTRIES: readonly JournalEntry[] = [
  {
    entryId: 'JE-201',
    period: 1,
    lines: [
      { accountId: 'AC-101', side: 'debit', amountUnits: 100 },
      { accountId: 'AC-999', side: 'credit', amountUnits: 100 },
    ],
  },
  {
    entryId: 'JE-201',
    period: 1,
    lines: [
      { accountId: 'AC-501', side: 'debit', amountUnits: 50 },
      { accountId: 'AC-101', side: 'credit', amountUnits: 40 },
    ],
  },
];
\`\`\`

\`postEntries(SAMPLE_ACCOUNTS, INVALID_POSTING_ENTRIES)\` devuelve \`ok: false\`. Deriva cada
problema y su posición en el orden con las reglas anteriores.

### Filtros de periodo y balance de comprobación

Define estos tipos y funciones:

\`\`\`ts
export type TrialBalance = {
  readonly accountCount: number;
  readonly totalDebitUnits: number;
  readonly totalCreditUnits: number;
  readonly differenceUnits: number;
  readonly balanced: boolean;
};

export function entriesInPeriod(
  entries: readonly JournalEntry[],
  period: number,
): readonly JournalEntry[];
export function trialBalance(balances: readonly AccountBalance[]): TrialBalance;
\`\`\`

La semántica es exacta:

- \`entriesInPeriod(entries, period)\` devuelve una nueva lista con cada asiento cuyo
  \`entry.period\` es igual a \`period\`, en orden almacenado. Devuelve una lista vacía cuando
  ninguno coincide y nunca modifica \`entries\`.
- \`trialBalance(balances)\` suma \`closingDebitUnits\` en \`totalDebitUnits\` y \`closingCreditUnits\`
  en \`totalCreditUnits\` en orden de la lista, establece
  \`differenceUnits: totalDebitUnits - totalCreditUnits\`, establece \`balanced\` en
  \`differenceUnits === 0\` y establece \`accountCount\` en \`balances.length\`. Una lista vacía
  devuelve \`accountCount: 0\`, todos los totales y la diferencia en \`0\`, y \`balanced: true\`.
  Nunca modifica \`balances\`.

### Resumen del libro, saldos por tipo y comprobación de ecuación

Define estos tipos y funciones:

\`\`\`ts
export type AccountTypeBalances = Readonly<Record<AccountType, number>>;

export type LedgerSummary = {
  readonly accountCount: number;
  readonly entryCount: number;
  readonly lineCount: number;
  readonly totalDebitUnits: number;
  readonly totalCreditUnits: number;
  readonly differenceUnits: number;
  readonly balanced: boolean;
  readonly typeNormalBalanceUnits: AccountTypeBalances;
  readonly accountingEquationDifferenceUnits: number;
};

export function typeNormalBalanceUnits(
  balances: readonly AccountBalance[],
): AccountTypeBalances;
export function accountingEquationDifferenceUnits(
  typeNormalBalanceUnits: AccountTypeBalances,
): number;
export function summarizeLedger(
  balances: readonly AccountBalance[],
  entries: readonly JournalEntry[],
): LedgerSummary;
\`\`\`

La semántica es exacta:

- \`typeNormalBalanceUnits(balances)\` empieza con cero para cada uno de \`asset\`, \`liability\`,
  \`equity\`, \`revenue\` y \`expense\`, y luego suma cada \`balance.normalBalanceUnits\` a la entrada
  de su \`balance.accountType\`. Una lista vacía devuelve las cinco claves con cero. Nunca
  modifica \`balances\`.
- \`accountingEquationDifferenceUnits(typeBalances)\` devuelve la comprobación sintética del
  curso \`asset - liability - equity - revenue + expense\`. Esta es una comprobación aritmética
  ficticia para el libro de muestra, no una norma contable ni una regla de informes real.
  Nunca modifica su argumento.
- \`summarizeLedger(balances, entries)\` devuelve un \`LedgerSummary\` con:
  - \`accountCount\`: la cantidad de saldos.
  - \`entryCount\`: la cantidad de asientos.
  - \`lineCount\`: la suma de \`entry.lines.length\` sobre todos los asientos en orden.
  - \`totalDebitUnits\`, \`totalCreditUnits\`, \`differenceUnits\` y \`balanced\`: los valores de
    \`trialBalance(balances)\`.
  - \`typeNormalBalanceUnits\`: el valor de \`typeNormalBalanceUnits(balances)\`.
  - \`accountingEquationDifferenceUnits\`: el valor de
    \`accountingEquationDifferenceUnits(typeNormalBalanceUnits(balances))\`.
  - Saldos y asientos vacíos devuelven todas las cantidades, totales, saldos por tipo,
    diferencia y diferencia de ecuación en \`0\` con \`balanced: true\`. Nunca modifica sus
    entradas.

### API requerida y diseño de archivos

La biblioteca debe exportar al menos estos nombres con los tipos y firmas declarados. La
división de archivos es tu elección; se recomienda una división pequeña por responsabilidad.
Mantén el módulo puro y libre de React, APIs del navegador, almacenamiento, red, reloj y
llamadas aleatorias.

\`\`\`ts
export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
export type NormalSide = 'debit' | 'credit';
export type EntrySide = 'debit' | 'credit';
export type Account = {
  readonly accountId: string;
  readonly accountType: AccountType;
  readonly openingDebitUnits: number;
  readonly openingCreditUnits: number;
};
export type JournalLine = {
  readonly accountId: string;
  readonly side: EntrySide;
  readonly amountUnits: number;
};
export type JournalEntry = {
  readonly entryId: string;
  readonly period: number;
  readonly lines: readonly JournalLine[];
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
  | { readonly ok: true; readonly entry: JournalEntry }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
export type EntryTotals = {
  readonly debitUnits: number;
  readonly creditUnits: number;
  readonly differenceUnits: number;
};
export type AccountBalance = {
  readonly accountId: string;
  readonly accountType: AccountType;
  readonly normalSide: NormalSide;
  readonly openingDebitUnits: number;
  readonly openingCreditUnits: number;
  readonly debitMovementUnits: number;
  readonly creditMovementUnits: number;
  readonly closingDebitUnits: number;
  readonly closingCreditUnits: number;
  readonly normalBalanceUnits: number;
};
export type PostingCode = 'unknown-account' | 'duplicate-entry' | 'unbalanced';
export type PostingIssue = {
  readonly path: string;
  readonly code: PostingCode;
};
export type PostingResult =
  | {
      readonly ok: true;
      readonly balances: readonly AccountBalance[];
      readonly entryCount: number;
    }
  | { readonly ok: false; readonly errors: readonly PostingIssue[] };
export type TrialBalance = {
  readonly accountCount: number;
  readonly totalDebitUnits: number;
  readonly totalCreditUnits: number;
  readonly differenceUnits: number;
  readonly balanced: boolean;
};
export type AccountTypeBalances = Readonly<Record<AccountType, number>>;
export type LedgerSummary = {
  readonly accountCount: number;
  readonly entryCount: number;
  readonly lineCount: number;
  readonly totalDebitUnits: number;
  readonly totalCreditUnits: number;
  readonly differenceUnits: number;
  readonly balanced: boolean;
  readonly typeNormalBalanceUnits: AccountTypeBalances;
  readonly accountingEquationDifferenceUnits: number;
};
export const SAMPLE_ACCOUNTS: readonly Account[];
export const SAMPLE_ENTRIES: readonly JournalEntry[];
export function parseJournalEntry(raw: unknown): ParseResult;
export function normalSide(accountType: AccountType): NormalSide;
export function lineSignedUnits(line: JournalLine): number;
export function entryTotals(entry: JournalEntry): EntryTotals;
export function isEntryBalanced(entry: JournalEntry): boolean;
export function postEntries(
  accounts: readonly Account[],
  entries: readonly JournalEntry[],
): PostingResult;
export function entriesInPeriod(
  entries: readonly JournalEntry[],
  period: number,
): readonly JournalEntry[];
export function trialBalance(balances: readonly AccountBalance[]): TrialBalance;
export function typeNormalBalanceUnits(
  balances: readonly AccountBalance[],
): AccountTypeBalances;
export function accountingEquationDifferenceUnits(
  typeNormalBalanceUnits: AccountTypeBalances,
): number;
export function summarizeLedger(
  balances: readonly AccountBalance[],
  entries: readonly JournalEntry[],
): LedgerSummary;
\`\`\`

### Comprueba tus resultados

La evaluación pide algunos resultados de los datos de ejemplo. Deriva a mano cada valor con las
reglas anteriores. Después compáralo con la salida de tu código. Esta guía no muestra los valores.
Si los dos resultados son distintos, busca la regla que leíste o programaste de otra manera.

### Verificación y límites honestos

Usa el compilador fijado TypeScript 7.0.2 con \`strict\` habilitado y Node.js de la línea base
del curso. Ejecuta \`npx tsc --noEmit\`, luego tu comando de pruebas en tu propia terminal o
editor. Registra cada comando real y su código de salida. Las pruebas deben cubrir:

- Modelo y libro de muestra: campos readonly, uniones literales, identificadores únicos,
  rangos válidos, filas y asientos de muestra exactos, totales iniciales de débito y crédito y
  límites de llamadas confiables.
- Entrada de asientos: cada código de análisis, orden de campos de nivel superior, límites de
  cantidad de líneas 2 y 20, valores y líneas de nivel superior que no son objetos planos, cada
  regla de campo de línea, \`undefined\` explícito, claves extra en cualquier lugar de objetos de
  nivel superior y de línea con orden ordenado, normalización de identificadores, importes
  límite, sin asiento parcial, sin excepción en entrada inválida y sin mutación de entrada
  congelada.
- Lados normales y totales: funciones auxiliares exhaustivas, unidades de línea con signo,
  sumas y diferencia de \`entryTotals\`, ceros de asiento vacío, \`isEntryBalanced\` y entradas
  congeladas.
- Registro: orden de problemas de cuenta desconocida, asiento duplicado y asiento descuadrado,
  acumulación entre asientos, sin saldos parciales al fallar, lista vacía de asientos, orden
  del plan, cada campo de saldo, signos de saldo normal y entradas congeladas.
- Filtros de periodo y balance de comprobación: filtro en orden almacenado, periodo vacío, sumas
  de débito por periodo, balances de comprobación cuadrados y descuadrados, balance de
  comprobación vacío y entradas congeladas.
- Resumen y evidencia: saldos normales por tipo, las cinco claves en cero de una lista vacía,
  diferencia sintética de la ecuación contable, cada campo del resumen con datos de muestra y
  vacíos, determinismo en llamadas repetidas, las diez respuestas exactas derivadas en pruebas y
  evidencia que registra archivos, decisiones de diseño, comandos, códigos de salida,
  derivaciones y límites.

El compilador comprueba los tipos declarados. No prueba que una función sea pura para toda
entrada ni que cada prueba cubra cada valor. Cada cuenta, asiento, periodo, importe, saldo y
unidad es sintético y se aplica solo a la muestra. D03 no toma ninguna decisión ni da asesoría
real de contabilidad, teneduría de libros, auditoría, impuestos, informes financieros o
derecho. La aplicación del curso no compila ni ejecuta el código de tu proyecto (ADR 0014). La
compuerta de solo comprobaciones del curso revisa tus respuestas exactas, cinco campos de
evidencia por parte y notas; no verifica tu código de biblioteca ni tus pruebas por ti. Las
comprobaciones automáticas y la revisión por agentes no son revisión humana, certificación de
español ni cumplimiento contable.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Los tipos, constantes y API requeridos existen con campos readonly, uniones literales y sin \`any\`, conversión de tipo no comprobada ni errores suprimidos inesperados. |
| AC-02 | \`SAMPLE_ACCOUNTS\` y \`SAMPLE_ENTRIES\` coinciden exactamente con el brief con identificadores válidos únicos; las funciones leen campos y nunca fijan valores de muestra. |
| AC-03 | \`parseJournalEntry\` rechaza objetos que no son planos, valida los campos de nivel superior en orden, valida los límites de cantidad de líneas, normaliza identificadores, acumula cada problema independiente, nunca lanza una excepción por entrada inválida y no devuelve asiento parcial. |
| AC-04 | El análisis de líneas rechaza objetos de línea que no son planos, valida \`accountId\`, \`side\` y \`amountUnits\` en orden y agrega problemas de claves extra ordenados por cada línea antes de los problemas de claves extra de nivel superior ordenados. |
| AC-05 | \`normalSide\` y la lógica del lado de asiento usan \`switch\` exhaustivo con \`assertNever\`; \`lineSignedUnits\`, \`entryTotals\` y \`isEntryBalanced\` coinciden con las sumas, diferencia, comportamiento vacío e inmutabilidad exactos. |
| AC-06 | \`postEntries\` valida cuentas desconocidas en orden de línea, identificadores de asiento duplicados y asientos descuadrados en ese orden exacto por asiento, acumula cada problema entre asientos y no devuelve saldos parciales cuando existe algún problema. |
| AC-07 | \`postEntries\` devuelve saldos en el orden del plan con cada campo de saldo inicial, movimiento, cierre, lado normal y saldo normal; \`trialBalance\` devuelve los totales, diferencia, indicador de cuadre, cantidad de cuentas y comportamiento de lista vacía exactos. |
| AC-08 | \`entriesInPeriod\` conserva el orden almacenado; \`typeNormalBalanceUnits\` devuelve cada clave de tipo de cuenta incluidos los ceros; \`accountingEquationDifferenceUnits\` y \`summarizeLedger\` coinciden con cada campo declarado y regla de entrada vacía. |
| AC-09 | Pruebas deterministas derivan cada valor de muestra, incluidas las diez respuestas exactas con aritmética intermedia, razonamiento por fila y la diferencia sintética de la ecuación contable. |
| AC-10 | Las pruebas cubren cada código de análisis, cada rama auxiliar, límites de cantidad de líneas e importes, claves extra en cualquier posición, orden de problemas de registro, filtros de periodo, entradas vacías y congeladas y llamadas repetidas. |
| AC-11 | Todas las funciones son puras: sin React, navegador, almacenamiento, red, reloj, llamada aleatoria, \`eval\`, \`new Function\` ni código generado; llamadas repetidas con entradas iguales dan resultados iguales; la biblioteca permanece dentro del alcance de D03 sin reglas ni asesoría contable real. |
| AC-12 | La API requerida compila con las firmas declaradas; cada uno de los cinco campos de evidencia por parte no está en blanco; las notas del proyecto final caben dentro del límite de 2.000 caracteres; la evidencia enumera archivos, comandos, códigos de salida, decisiones de diseño, todas las derivaciones de muestra y límites, etiqueta todos los datos y reglas como ficticios con fuente y fecha anteriores, y no afirma cumplimiento contable real, revisión humana ni certificación de español. |
`;export{n as default};
//# sourceMappingURL=D03-brief-es-CWNS_hzs.js.map
