# D01 — Flujo de siniestros y reservas de Juniper Ridge (ficticio)

Estado: brief piloto opcional revisado, 2026-12-19. La evaluación de cinco partes está
registrada como `reviewed` en `apps/web/src/content/capstone-assessments.json`. El registro de
revisión y sus límites están en [`D01-review.md`](D01-review.md). Inglés:
[`D01-brief-en.md`](D01-brief-en.md).

## Aviso de dominio ficticio

Todos los nombres de oficina, identificadores de siniestro, identificadores de póliza, canales,
niveles de cobertura, bandas de reserva, números, fechas, factores, tarifas, límites y reglas de este brief
son sintéticos. Los datos y las reglas son **datos ficticios del curso Categorical TypeScript
D01**, escritos el 2026-12-19. No son datos ni reglas de seguros, siniestros, suscripción,
reservas, actuariales, contabilidad, impuestos, facturación, legales ni regulatorios. No se
describe ni se cita ninguna aseguradora, póliza, reclamante, siniestro, tabla de reservas,
estatuto, regulación, oficina ni registro real. `claimedUnits`, `reserveUnits`, `paidUnits`,
`deductibleUnits`, `payableUnits`, `appliedUnits` y `excessUnits` son unidades sintéticas del
curso, no dinero. Este brief en español está emparejado con el brief en inglés
[`D01-brief-en.md`](D01-brief-en.md); ambos son para el estudiante y deben mantener el mismo
significado.

## Brief del proyecto

### Título

D01 — Flujo de siniestros y reservas de Juniper Ridge (ficticio): flujo tipado de recepción,
reserva y pagos de siniestros

### Situación

La oficina ficticia de siniestros Juniper Ridge necesita una biblioteca pequeña y confiable de
TypeScript para sus avisos de siniestro sintéticos. La oficina recibe avisos de siniestro por
tres canales. Debe normalizar y validar cada aviso, clasificar el siniestro en una banda de
reserva, calcular una reserva inicial, aplicar pagos entre una franquicia y una reserva hasta
que el siniestro se liquide, y resumir un lote de siniestros. Los revisores necesitan reglas
exactas que puedan probar sin conexión de red ni un sistema real de siniestros.

Construyes una **biblioteca funcional pura de TypeScript**. Posee el modelo readonly, la
validación, las reglas de reserva, la asignación de pagos, el reducer de siniestros, el
procesador de lotes y el resumen. No usa React, APIs del navegador, almacenamiento, red, reloj,
llamadas aleatorias, `any`, conversiones de tipo no comprobadas ni errores suprimidos
inesperados. El espacio de trabajo de la app de este curso guarda solo tu código fuente y tus
notas; ejecutas TypeScript y las pruebas en tu propia terminal o editor. D01 es un capstone
opcional de dominio, independiente de C01 a C06, y se abre después de los módulos piloto
revisados M13 y M14. No depende de una biblioteca de pensiones ni de un sistema de siniestros.

### Alcance

Dentro del alcance:

- Un modelo tipado y readonly de aviso de siniestro y registro de siniestro con uniones
  literales para canal, nivel de cobertura, banda de reserva, estado y tipo de acción.
- Una función estricta `parseClaimNotice` para valores no confiables con problemas acumulados
  en un orden fijo, normalización de identificadores y comprobación de claves extra.
- Umbrales deterministas de bandas de reserva, franquicias por nivel, factores por banda,
  tarifas por canal y una fórmula de reserva inicial.
- Asignación pura de pagos entre franquicia, reserva y exceso, con un reducer de siniestros que
  aplica cambios de estado legales y devuelve el mismo estado en una operación sin efecto.
- Un procesador de pagos por lote que omite instrucciones desconocidas, cerradas o no pagables,
  conserva el orden de los siniestros y suma las unidades aplicadas y en exceso.
- Un resumen del flujo con cantidad de siniestros, conteos por banda, conteos por estado,
  totales de reserva, pagable, pagado y restante, y un conteo de liquidados.
- Avisos de muestra finitos, pagos de muestra, una tabla de verificación, pruebas unitarias
  deterministas y evidencia escrita.

Fuera del alcance:

- Reglas reales de seguros, siniestros, suscripción, reservas, actuariales, contabilidad,
  impuestos, facturación o legales, dinero, moneda, intereses, tasas de siniestralidad,
  mortalidad, prima o datos reales de pólizas.
- Backend, base de datos, cuentas, inicio de sesión, almacenamiento en servidor,
  sincronización en la nube, importación o exportación de archivos, correo electrónico,
  telemetría, analítica, un LLM, una clave de API, un SDK de proveedor o un CDN en tiempo de
  ejecución.
- Editar, compilar o ejecutar código del estudiante en el navegador del curso (ADR 0014).
- Almacenamiento a prueba de manipulación o una afirmación de seguridad. C01 a C06 ya cubren una
  compuerta de capstone de solo comprobaciones; D01 reutiliza esa compuerta sin cambiarla.
- Cumplimiento regulatorio real, certificación de accesibilidad o certificación de español.
  Las comprobaciones automatizadas y la revisión del autor son evidencia, no certificación.

### Modelo y avisos de muestra

Define estos tipos con campos readonly y uniones literales:

```ts
export type ClaimChannel = 'web' | 'phone' | 'broker';
export type CoverageTier = 'basic' | 'extended' | 'catastrophe';
export type ReserveBand = 'small' | 'medium' | 'large';
export type ClaimStatus =
  | 'intake'
  | 'review'
  | 'approved'
  | 'partial-paid'
  | 'settled'
  | 'closed'
  | 'denied';

export type ClaimNotice = {
  readonly claimId: string;
  readonly policyId: string;
  readonly channel: ClaimChannel;
  readonly coverageTier: CoverageTier;
  readonly reportedLagDays: number;
  readonly claimedUnits: number;
};

export type ClaimRecord = {
  readonly claimId: string;
  readonly policyId: string;
  readonly channel: ClaimChannel;
  readonly coverageTier: CoverageTier;
  readonly reportedLagDays: number;
  readonly claimedUnits: number;
  readonly reserveUnits: number;
  readonly paidUnits: number;
  readonly status: ClaimStatus;
};

export type ClaimAction =
  | { readonly kind: 'start-review' }
  | { readonly kind: 'approve' }
  | { readonly kind: 'deny' }
  | { readonly kind: 'apply-payment'; readonly paymentUnits: number }
  | { readonly kind: 'close' }
  | { readonly kind: 'reopen' };

export type PaymentInstruction = {
  readonly claimId: string;
  readonly paymentUnits: number;
};
```

Un `ClaimNotice` es válido en memoria cuando sus identificadores coinciden con los patrones
canónicos que usa el analizador, su canal y nivel de cobertura son literales válidos,
`reportedLagDays` es un entero de 0 a 365 y `claimedUnits` es un entero de 1 a 50000.
`ClaimRecord` agrega `reserveUnits`, `paidUnits` y `status`. Los registros confiables cumplen
las reglas de transición siguientes y nunca provienen de una entrada no validada.

Define esta lista exacta de avisos de muestra ficticios:

```ts
export const SAMPLE_NOTICES: readonly ClaimNotice[] = [
  {
    claimId: 'JR-101',
    policyId: 'PL-2026',
    channel: 'web',
    coverageTier: 'basic',
    reportedLagDays: 3,
    claimedUnits: 400,
  },
  {
    claimId: 'JR-102',
    policyId: 'PL-2026',
    channel: 'phone',
    coverageTier: 'extended',
    reportedLagDays: 12,
    claimedUnits: 900,
  },
  {
    claimId: 'JR-103',
    policyId: 'PL-2027',
    channel: 'broker',
    coverageTier: 'catastrophe',
    reportedLagDays: 45,
    claimedUnits: 1500,
  },
  {
    claimId: 'JR-104',
    policyId: 'PL-2027',
    channel: 'web',
    coverageTier: 'extended',
    reportedLagDays: 1,
    claimedUnits: 2600,
  },
  {
    claimId: 'JR-105',
    policyId: 'PL-2028',
    channel: 'broker',
    coverageTier: 'basic',
    reportedLagDays: 120,
    claimedUnits: 650,
  },
  {
    claimId: 'JR-106',
    policyId: 'PL-2028',
    channel: 'phone',
    coverageTier: 'basic',
    reportedLagDays: 7,
    claimedUnits: 500,
  },
];
```

Los seis avisos usan identificadores de siniestro `JR-101` a `JR-106`, únicos dentro de la
muestra. Son filas sintéticas del curso y no se derivan de una aseguradora ni póliza real.

### Validación y normalización de recepción

Un aviso importado o analizado no es confiable. Define:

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
  | { readonly ok: true; readonly notice: ClaimNotice }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
```

Escribe:

```ts
export function parseClaimNotice(raw: unknown): ParseResult;
```

`parseClaimNotice(raw)` nunca lanza una excepción por una entrada inválida. Devuelve
`ok: false` con todos los problemas independientes y sin aviso parcial, u `ok: true` con el
aviso normalizado. Sigue este orden y estas reglas exactas:

1. Si `raw` no es un objeto plano (así que `null`, un arreglo, un primitivo, una función, una
   `Date`, un `Map` o una instancia de clase falla), devuelve un problema en la ruta `$` con el
   código `not-object` y detente.
2. Valida los campos en este orden: `claimId`, `policyId`, `channel`, `coverageTier`,
   `reportedLagDays`, `claimedUnits`. Cada campo escalar produce como máximo un problema.
3. Las claves extra en cualquier posición después de los seis campos conocidos dan
   `unknown-key` en el nombre de la clave, en orden ascendente de cadena JavaScript por defecto
   (`sort()`).
4. `claimId`: ausente o `undefined` da `missing-field`; un valor que no es cadena da
   `invalid-type`; en otro caso recorta el espacio en blanco alrededor y convierte a mayúsculas.
   Si el valor normalizado no coincide con `/^JR-\d{3}$/`, da `invalid-id`; en otro caso
   conserva el valor normalizado.
5. `policyId`: ausente o `undefined` da `missing-field`; un valor que no es cadena da
   `invalid-type`; en otro caso recorta el espacio en blanco alrededor y convierte a mayúsculas.
   Si el valor normalizado no coincide con `/^PL-\d{4}$/`, da `invalid-id`; en otro caso
   conserva el valor normalizado.
6. `channel`: ausente o `undefined` da `missing-field`; un valor que no es cadena da
   `invalid-type`; una cadena distinta de `'web'`, `'phone'` o `'broker'` da `invalid-option`.
7. `coverageTier`: ausente o `undefined` da `missing-field`; un valor que no es cadena da
   `invalid-type`; una cadena distinta de `'basic'`, `'extended'` o `'catastrophe'` da
   `invalid-option`.
8. `reportedLagDays`: ausente o `undefined` da `missing-field`; un valor que no es número o no
   es finito da `invalid-type`; un número finito no entero da `not-integer`; un valor menor que
   0 o mayor que 365 da `out-of-range`.
9. `claimedUnits`: ausente o `undefined` da `missing-field`; un valor que no es número o no es
   finito da `invalid-type`; un número finito no entero da `not-integer`; un valor menor que 1
   o mayor que 50000 da `out-of-range`.
10. Si existe algún problema, devuelve `ok: false` con todos los problemas exactamente en el
    orden anterior. En otro caso devuelve `ok: true` y el `ClaimNotice` normalizado.

Usa estos dos fixtures exactos en tus pruebas:

```ts
const RAW_VALID_NOTICE = {
  claimId: '  jr-107  ',
  policyId: ' pl-2030 ',
  channel: 'broker',
  coverageTier: 'extended',
  reportedLagDays: 10,
  claimedUnits: 750,
};

const RAW_INVALID_NOTICE = {
  claimId: '  ',
  policyId: 'PL-2026',
  channel: 7,
  coverageTier: 'platinum',
  reportedLagDays: 12.5,
  claimedUnits: 60000,
  zeta: true,
  alpha: 1,
};
```

`parseClaimNotice(RAW_VALID_NOTICE)` devuelve `ok: true` con el identificador de siniestro
`JR-107` y el identificador de póliza `PL-2030`. `parseClaimNotice(RAW_INVALID_NOTICE)`
devuelve `ok: false` con estos siete problemas en este orden exacto:

- `claimId` (`invalid-id`)
- `channel` (`invalid-type`)
- `coverageTier` (`invalid-option`)
- `reportedLagDays` (`not-integer`)
- `claimedUnits` (`out-of-range`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

### Bandas de reserva, franquicias y reserva inicial

Define estos tipos y funciones auxiliares:

```ts
export type PaymentAllocation = {
  readonly deductibleUnits: number;
  readonly reserveUnits: number;
  readonly excessUnits: number;
  readonly appliedUnits: number;
  readonly nextPaidUnits: number;
};

export function deductibleUnits(tier: CoverageTier): number;
export function bandFactorPermille(band: ReserveBand): number;
export function channelFeeUnits(channel: ClaimChannel): number;
export function claimBand(claimedUnits: number): ReserveBand;
export function initialReserveUnits(notice: ClaimNotice): number;
export function toClaimRecord(notice: ClaimNotice): ClaimRecord;
```

Usa un `switch` exhaustivo con una rama por defecto `assertNever(value: never): never` sobre
cada unión literal en `deductibleUnits`, `bandFactorPermille` y `channelFeeUnits`. No uses una
conversión no comprobada ni un respaldo silencioso. Las reglas monótonas exactas de reserva son
sintéticas:

- `claimBand(claimedUnits)`: `'small'` cuando `claimedUnits <= 500`; `'medium'` cuando
  `claimedUnits > 500` y `claimedUnits <= 2000`; `'large'` cuando `claimedUnits > 2000`.
- `deductibleUnits(tier)`: `'basic'` da `100`; `'extended'` da `40`; `'catastrophe'` da `0`.
- `bandFactorPermille(band)`: `'small'` da `800`; `'medium'` da `1000`; `'large'` da `1200`.
- `channelFeeUnits(channel)`: `'web'` da `0`; `'phone'` da `25`; `'broker'` da `40`.
- `initialReserveUnits(notice)` es
  `Math.floor((Math.max(notice.claimedUnits - deductibleUnits(notice.coverageTier), 0) * bandFactorPermille(claimBand(notice.claimedUnits))) / 1000) + channelFeeUnits(notice.channel)`.
  Usa aritmética entera en ese orden; no redondees hacia arriba y no uses división de punto
  flotante distinta del `Math.floor` indicado.
- `toClaimRecord(notice)` devuelve un registro nuevo con los mismos campos del aviso,
  `reserveUnits` establecido en `initialReserveUnits(notice)`, `paidUnits: 0` y
  `status: 'intake'`. Nunca muta `notice`.

### Asignación de pagos, reducer de siniestros y procesamiento por lotes

Define estos tipos y funciones:

```ts
export type ClaimStatusCounts = Readonly<Record<ClaimStatus, number>>;

export type PipelineSummary = {
  readonly claimCount: number;
  readonly bandCounts: Readonly<Record<ReserveBand, number>>;
  readonly statusCounts: ClaimStatusCounts;
  readonly totalReserveUnits: number;
  readonly totalPayableUnits: number;
  readonly totalPaidUnits: number;
  readonly remainingReserveUnits: number;
  readonly remainingPayableUnits: number;
  readonly settledCount: number;
};

export type BatchResult = {
  readonly claims: readonly ClaimRecord[];
  readonly appliedUnits: number;
  readonly excessUnits: number;
  readonly ignoredPaymentCount: number;
};

export function payableUnits(claim: ClaimRecord): number;
export function remainingReserveUnits(claim: ClaimRecord): number;
export function remainingPayableUnits(claim: ClaimRecord): number;
export function allocatePayment(claim: ClaimRecord, paymentUnits: number): PaymentAllocation;
export function reduceClaim(claim: ClaimRecord, action: ClaimAction): ClaimRecord;
export function processPayments(
  claims: readonly ClaimRecord[],
  payments: readonly PaymentInstruction[],
): BatchResult;
export function pipelineSummary(claims: readonly ClaimRecord[]): PipelineSummary;
```

La semántica es exacta:

- `payableUnits(claim)` es `deductibleUnits(claim.coverageTier) + claim.reserveUnits`.
- `remainingReserveUnits(claim)` es
  `Math.max(claim.reserveUnits - Math.max(claim.paidUnits - deductibleUnits(claim.coverageTier), 0), 0)`.
  La franquicia se cubre primero; solo las unidades pagadas por encima de la franquicia reducen
  la reserva.
- `remainingPayableUnits(claim)` es
  `Math.max(payableUnits(claim) - claim.paidUnits, 0)`.
- `allocatePayment(claim, paymentUnits)` devuelve ceros para `deductibleUnits`, `reserveUnits`,
  `excessUnits` y `appliedUnits`, y `nextPaidUnits: claim.paidUnits`, cuando `paymentUnits` no
  es un entero positivo. En otro caso:
  - `deductibleRemaining = Math.max(deductibleUnits(claim.coverageTier) - claim.paidUnits, 0)`.
  - `toDeductible = Math.min(paymentUnits, deductibleRemaining)`.
  - `afterDeductible = paymentUnits - toDeductible`.
  - `toReserve = Math.min(afterDeductible, remainingReserveUnits(claim))`.
  - `excessUnits = afterDeductible - toReserve`.
  - `appliedUnits = toDeductible + toReserve`.
  - `nextPaidUnits = claim.paidUnits + appliedUnits`.
  - Devuelve esos campos como `deductibleUnits`, `reserveUnits`, `excessUnits`, `appliedUnits`
    y `nextPaidUnits`. La asignación no comprueba el estado; `reduceClaim` sí lo hace.
- `reduceClaim(claim, action)` usa un `switch` exhaustivo sobre `action.kind` con
  `assertNever(action)` por defecto. Devuelve un registro nuevo cuando ocurre un cambio,
  devuelve el mismo valor `claim` para cada acción sin efecto o inválida y nunca muta `claim`:
  - `'start-review'` establece `status: 'review'` solo desde `'intake'`.
  - `'approve'` establece `status: 'approved'` solo desde `'review'`.
  - `'deny'` establece `status: 'denied'` solo desde `'intake'` o `'review'`.
  - `'apply-payment'` actúa solo desde `'approved'` o `'partial-paid'`. Llama a
    `allocatePayment`; cuando `appliedUnits` es 0, devuelve el mismo siniestro. En otro caso
    establece `paidUnits` en `nextPaidUnits` y establece `status` en `'settled'` cuando
    `nextPaidUnits >= payableUnits(claim)`, y en `'partial-paid'` en otro caso.
  - `'close'` establece `status: 'closed'` solo desde `'settled'`.
  - `'reopen'` establece `status: 'review'` solo desde `'closed'` o `'denied'` y conserva
    `reserveUnits` y `paidUnits` sin cambios.
- `processPayments(claims, payments)` nunca muta sus entradas. Empieza con una copia de la lista
  de siniestros y recorre `payments` en orden. Para cada instrucción, busca el primer siniestro
  con el `claimId` coincidente. Cuando no existe un siniestro, o su estado no es `'approved'` ni
  `'partial-paid'`, o `allocatePayment` devuelve `appliedUnits: 0`, cuenta la instrucción en
  `ignoredPaymentCount` y continúa. En otro caso aplica el pago mediante `reduceClaim`,
  reemplaza ese siniestro en su lugar en la lista copiada, suma `appliedUnits` y `excessUnits`
  de la asignación a los totales del lote y continúa. Devuelve `claims` en el orden guardado,
  `appliedUnits`, `excessUnits` e `ignoredPaymentCount`.
- `pipelineSummary(claims)` devuelve los campos totales sobre todos los siniestros dados:
  - `claimCount` es la cantidad de siniestros.
  - `bandCounts` inicializa `small`, `medium` y `large` en 0 y cuenta cada siniestro con
    `claimBand(claim.claimedUnits)`.
  - `statusCounts` inicializa cada clave de `ClaimStatus` (`intake`, `review`, `approved`,
    `partial-paid`, `settled`, `closed`, `denied`) en 0 y cuenta cada estado de siniestro.
  - `totalReserveUnits` suma `reserveUnits`; `totalPaidUnits` suma `paidUnits`;
    `totalPayableUnits` suma `payableUnits(claim)`.
  - `remainingReserveUnits` suma `remainingReserveUnits(claim)`; `remainingPayableUnits` suma
    `remainingPayableUnits(claim)`.
  - `settledCount` cuenta los siniestros cuyo estado es `'settled'` o `'closed'`.
  - Una lista vacía de siniestros devuelve todo en cero.

Define las instrucciones exactas de pago de muestra ficticias:

```ts
export const SAMPLE_PAYMENTS: readonly PaymentInstruction[] = [
  { claimId: 'JR-101', paymentUnits: 150 },
  { claimId: 'JR-102', paymentUnits: 1000 },
  { claimId: 'JR-103', paymentUnits: 500 },
  { claimId: 'JR-104', paymentUnits: 3200 },
  { claimId: 'JR-105', paymentUnits: 100 },
  { claimId: 'JR-106', paymentUnits: 500 },
];
```

El lote de muestra empieza convirtiendo `SAMPLE_NOTICES` con `toClaimRecord`, luego despacha
`'start-review'` y `'approve'` a cada siniestro, y después llama a
`processPayments(approvedClaims, SAMPLE_PAYMENTS)`. Los siniestros resultantes se resumen con
`pipelineSummary`.

### API requerida y diseño de archivos

La biblioteca debe exportar al menos estos nombres con los tipos y firmas declarados. La
división en archivos es tu elección; se recomienda una división pequeña por responsabilidad.
Mantén el módulo puro y libre de React, APIs del navegador, almacenamiento, red, reloj y
llamadas aleatorias.

```ts
export type ClaimChannel = 'web' | 'phone' | 'broker';
export type CoverageTier = 'basic' | 'extended' | 'catastrophe';
export type ReserveBand = 'small' | 'medium' | 'large';
export type ClaimStatus =
  | 'intake'
  | 'review'
  | 'approved'
  | 'partial-paid'
  | 'settled'
  | 'closed'
  | 'denied';
export type ClaimNotice = {
  readonly claimId: string;
  readonly policyId: string;
  readonly channel: ClaimChannel;
  readonly coverageTier: CoverageTier;
  readonly reportedLagDays: number;
  readonly claimedUnits: number;
};
export type ClaimRecord = {
  readonly claimId: string;
  readonly policyId: string;
  readonly channel: ClaimChannel;
  readonly coverageTier: CoverageTier;
  readonly reportedLagDays: number;
  readonly claimedUnits: number;
  readonly reserveUnits: number;
  readonly paidUnits: number;
  readonly status: ClaimStatus;
};
export type ClaimAction =
  | { readonly kind: 'start-review' }
  | { readonly kind: 'approve' }
  | { readonly kind: 'deny' }
  | { readonly kind: 'apply-payment'; readonly paymentUnits: number }
  | { readonly kind: 'close' }
  | { readonly kind: 'reopen' };
export type PaymentInstruction = {
  readonly claimId: string;
  readonly paymentUnits: number;
};
export type PaymentAllocation = {
  readonly deductibleUnits: number;
  readonly reserveUnits: number;
  readonly excessUnits: number;
  readonly appliedUnits: number;
  readonly nextPaidUnits: number;
};
export type ClaimStatusCounts = Readonly<Record<ClaimStatus, number>>;
export type PipelineSummary = {
  readonly claimCount: number;
  readonly bandCounts: Readonly<Record<ReserveBand, number>>;
  readonly statusCounts: ClaimStatusCounts;
  readonly totalReserveUnits: number;
  readonly totalPayableUnits: number;
  readonly totalPaidUnits: number;
  readonly remainingReserveUnits: number;
  readonly remainingPayableUnits: number;
  readonly settledCount: number;
};
export type BatchResult = {
  readonly claims: readonly ClaimRecord[];
  readonly appliedUnits: number;
  readonly excessUnits: number;
  readonly ignoredPaymentCount: number;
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
  | { readonly ok: true; readonly notice: ClaimNotice }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
export const SAMPLE_NOTICES: readonly ClaimNotice[];
export const SAMPLE_PAYMENTS: readonly PaymentInstruction[];
export function parseClaimNotice(raw: unknown): ParseResult;
export function deductibleUnits(tier: CoverageTier): number;
export function bandFactorPermille(band: ReserveBand): number;
export function channelFeeUnits(channel: ClaimChannel): number;
export function claimBand(claimedUnits: number): ReserveBand;
export function initialReserveUnits(notice: ClaimNotice): number;
export function toClaimRecord(notice: ClaimNotice): ClaimRecord;
export function payableUnits(claim: ClaimRecord): number;
export function remainingReserveUnits(claim: ClaimRecord): number;
export function remainingPayableUnits(claim: ClaimRecord): number;
export function allocatePayment(claim: ClaimRecord, paymentUnits: number): PaymentAllocation;
export function reduceClaim(claim: ClaimRecord, action: ClaimAction): ClaimRecord;
export function processPayments(
  claims: readonly ClaimRecord[],
  payments: readonly PaymentInstruction[],
): BatchResult;
export function pipelineSummary(claims: readonly ClaimRecord[]): PipelineSummary;
```

### Derivaciones de muestra

| Comprobación | Valor | Derivación |
|---|---|---|
| Cantidad de avisos de muestra | `6` | `SAMPLE_NOTICES` tiene seis filas, `JR-101` a `JR-106`. |
| Cantidad de problemas del aviso inválido | `7` | `RAW_INVALID_NOTICE` da `claimId` (`invalid-id`), `channel` (`invalid-type`), `coverageTier` (`invalid-option`), `reportedLagDays` (`not-integer`), `claimedUnits` (`out-of-range`), `alpha` (`unknown-key`) y `zeta` (`unknown-key`). |
| Secuencia de bandas | `small,medium,medium,large,medium,small` | Umbrales `<= 500` small, `<= 2000` medium, luego large sobre `400, 900, 1500, 2600, 650, 500`. |
| Reservas iniciales por fila | `240, 885, 1540, 3072, 590, 345` | `JR-101`: `floor((400-100)*800/1000)+0=240`; `JR-102`: `floor((900-40)*1000/1000)+25=885`; `JR-103`: `floor((1500-0)*1000/1000)+40=1540`; `JR-104`: `floor((2600-40)*1200/1000)+0=3072`; `JR-105`: `floor((650-100)*1000/1000)+40=590`; `JR-106`: `floor((500-100)*800/1000)+25=345`. |
| Reserva inicial total | `6672` | `240 + 885 + 1540 + 3072 + 590 + 345 = 6672`. |
| Total pagable | `7052` | Las franquicias son `100 + 40 + 0 + 40 + 100 + 100 = 380`; `6672 + 380 = 7052`. |
| Asignación a reserva de JR-102 | `885` | El siniestro aprobado `JR-102` tiene franquicia 40, reserva 885 y pagable 925. Un pago de 1000 llena la franquicia (40), llena la reserva (885) y deja 75 en exceso; la asignación a reserva es 885. |
| Unidades en exceso de JR-104 | `88` | El siniestro aprobado `JR-104` tiene franquicia 40, reserva 3072 y pagable 3112. Un pago de 3200 aplica 3112 y deja `3200 - 3112 = 88` en exceso. |
| Cantidad de liquidados tras los pagos | `3` | El lote de muestra paga por completo `JR-102`, `JR-104` y `JR-106`; `JR-101`, `JR-103` y `JR-105` quedan parcialmente pagados. |
| Reserva restante tras los pagos | `1820` | A `JR-101` le quedan `240 - 50 = 190`; `JR-103` tiene `1540 - 500 = 1040`; `JR-105` pagó solo su franquicia de 100, así que su reserva sigue en 590; `190 + 1040 + 590 = 1820`. |
| Total de unidades aplicadas tras los pagos | `5232` | `150 + 925 + 500 + 3112 + 100 + 445 = 5232`. |
| Total de unidades en exceso tras los pagos | `218` | `0 + 75 + 0 + 88 + 0 + 55 = 218`. |

Tabla de pagos de muestra:

| Siniestro | Pago | Franquicia asignada | Reserva asignada | Exceso | Aplicado | Siguiente pagado | Siguiente estado |
|---|---:|---:|---:|---:|---:|---:|---|
| `JR-101` | 150 | 100 | 50 | 0 | 150 | 150 | `partial-paid` |
| `JR-102` | 1000 | 40 | 885 | 75 | 925 | 925 | `settled` |
| `JR-103` | 500 | 0 | 500 | 0 | 500 | 500 | `partial-paid` |
| `JR-104` | 3200 | 40 | 3072 | 88 | 3112 | 3112 | `settled` |
| `JR-105` | 100 | 100 | 0 | 0 | 100 | 100 | `partial-paid` |
| `JR-106` | 500 | 100 | 345 | 55 | 445 | 445 | `settled` |

El resumen del lote de muestra tiene `claimCount: 6`,
`bandCounts: { small: 2, medium: 3, large: 1 }`,
`statusCounts: { intake: 0, review: 0, approved: 0, 'partial-paid': 3, settled: 3, closed: 0, denied: 0 }`,
`totalReserveUnits: 6672`, `totalPayableUnits: 7052`, `totalPaidUnits: 5232`,
`remainingReserveUnits: 1820`, `remainingPayableUnits: 1820` y `settledCount: 3`.

### Verificación y límites honestos

Usa el compilador TypeScript 7.0.2 fijado con `strict` activado y Node.js de la línea base del
curso. Ejecuta `npx tsc --noEmit`, luego tu comando de pruebas en tu propia terminal o editor.
Registra cada comando real y su código de salida. Las pruebas deben cubrir:

- Modelo y avisos de muestra: campos readonly, uniones literales, identificadores únicos,
  rangos válidos, filas exactas de muestra y límites de registros confiables.
- Análisis de recepción: cada código de problema, orden de campos, orden de claves extra, rechazo
  de objetos que no son planos, normalización, valores límite, ausencia de aviso parcial y
  ninguna excepción lanzada por una entrada inválida.
- Reglas de reserva: límites de bandas, cada franquicia por nivel, cada factor por banda, cada
  tarifa por canal, reservas iniciales por fila de muestra, inmutabilidad de `toClaimRecord` y
  reserva inicial total.
- Pagos y reducer: cada tipo de acción, transiciones legales e ilegales, identidad en
  operaciones sin efecto, asignación primero a franquicia y luego a reserva, exceso por
  sobrepago, estados parcial y liquidado, reapertura de cerrados y denegados, entradas congeladas
  y pureza.
- Procesamiento por lotes: totales aplicados y en exceso de la muestra, instrucciones
  desconocidas y no pagables omitidas, orden guardado de siniestros, instrucciones secuenciales,
  lote vacío y ninguna mutación.
- Resumen: conteos por banda, los siete conteos por estado, totales, reserva y pagable
  restantes, conteo de liquidados y resumen vacío.
- Determinismo y evidencia: llamadas repetidas con entradas iguales o congeladas devuelven
  resultados iguales, las diez respuestas exactas se derivan en las pruebas y la evidencia
  registra archivos, decisiones de diseño, comandos, códigos de salida, derivaciones y límites.

El compilador comprueba los tipos declarados. No demuestra que una función sea pura para cada
entrada ni que cada prueba cubra cada valor. Cada aviso, póliza, siniestro, nivel, factor,
tarifa, número y unidad es sintético y se aplica solo a la muestra. D01 no toma decisiones
reales de seguros, siniestros, suscripción, reservas, actuariales, contabilidad, impuestos,
facturación ni legales. La app del curso no compila ni ejecuta el código fuente de tu proyecto
(ADR 0014). La compuerta de capstone de solo comprobaciones del curso comprueba tus respuestas
exactas, los cinco campos de evidencia por parte y las notas; no verifica tu biblioteca ni tus
pruebas por ti.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Los tipos, constantes y API requeridos existen con campos readonly, uniones literales, uniones etiquetadas, sin `any`, sin conversión de tipo no comprobada y sin errores suprimidos inesperados. |
| AC-02 | `SAMPLE_NOTICES` y `SAMPLE_PAYMENTS` coinciden exactamente con el brief; las funciones leen campos y nunca fijan valores de muestra. |
| AC-03 | `parseClaimNotice` valida cada campo en el orden indicado, rechaza objetos que no son planos, normaliza identificadores, ordena claves extra, acumula cada problema independiente y nunca lanza una excepción ni devuelve un aviso parcial. |
| AC-04 | `claimBand`, `deductibleUnits`, `bandFactorPermille`, `channelFeeUnits`, `initialReserveUnits` y `toClaimRecord` cumplen los umbrales, factores, tarifas, aritmética entera e inmutabilidad exactos; se derivan las reservas por fila de muestra y la reserva total. |
| AC-05 | `allocatePayment` aplica los pagos primero a la franquicia y luego a la reserva, informa el exceso, devuelve ceros para pagos no positivos o no enteros y no muta el siniestro. |
| AC-06 | `reduceClaim` maneja cada tipo de acción con `switch` exhaustivo y `assertNever`, aplica las transiciones de estado exactas, devuelve el mismo valor para acciones sin efecto o inválidas y nunca muta la entrada. |
| AC-07 | `payableUnits`, `remainingReserveUnits` y `remainingPayableUnits` implementan las reglas indicadas para siniestros parciales y liquidados; las pruebas cubren los límites de faltantes. |
| AC-08 | `processPayments` recorre las instrucciones en orden, omite siniestros desconocidos o no pagables, conserva el orden de los siniestros, acumula los totales aplicados y en exceso y nunca muta las entradas. |
| AC-09 | `pipelineSummary` devuelve la cantidad de siniestros, todos los conteos por banda y estado, los totales de reserva, pagable, pagado y restante y el conteo de liquidados, incluidos ceros para una lista vacía. |
| AC-10 | Pruebas deterministas cubren AC-02 a AC-09, incluidos cada código de análisis, cada tipo de acción, valores límite, entradas congeladas, identidad en operaciones sin efecto y todas las derivaciones de muestra. |
| AC-11 | Todas las funciones son puras: sin React, navegador, almacenamiento, red, reloj, llamada aleatoria, `eval`, `new Function` ni código fuente generado; llamadas repetidas con entradas iguales dan resultados iguales. |
| AC-12 | La API requerida compila con las firmas declaradas, cada uno de los cinco campos de evidencia por parte no está en blanco, las notas del capstone caben dentro del límite de 2.000 caracteres, la evidencia enumera archivos, comandos, códigos de salida, decisiones de diseño, todas las derivaciones de muestra y límites, etiqueta todos los datos y reglas como ficticios con la fuente y la fecha anteriores, y no afirma cumplimiento real de seguros o siniestros, revisión humana ni certificación de español. |
