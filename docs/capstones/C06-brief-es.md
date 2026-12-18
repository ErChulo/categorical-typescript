# C06 — Mesa de trabajo actuarial sin conexión Larkspur (ficticia)

Estado: brief piloto revisado, 2026-12-18. La evaluación de cinco partes está registrada
como `reviewed` en `apps/web/src/content/capstone-assessments.json`. El registro de revisión
y sus límites están en [`C06-review.md`](C06-review.md). Inglés:
[`C06-brief-en.md`](C06-brief-en.md).

## Aviso de dominio ficticio

Todos los nombres de planes, identificadores de casos, identificadores de espacios de trabajo,
filas de participantes, etiquetas, unidades, motivos de revisión, números, fechas y reglas de
este brief son sintéticos. Los datos y las reglas son **datos ficticios del curso Categorical
TypeScript C06**, escritos el 2026-12-18. No son datos ni reglas de pensiones, actuariales,
reclamaciones, suscripción, facturación, impuestos, legales, contables ni de administración de
planes. No se describe ni se cita ningún plan, póliza, tabla, estatuto, regulación, empleador,
oficina ni registro real de participantes. `annualUnits`, `presentValueUnits` y `finalUnits`
son unidades sintéticas del curso, no dinero. Este brief en español está emparejado con el
brief en inglés [`C06-brief-en.md`](C06-brief-en.md); ambos son para el estudiante y deben
mantener el mismo significado.

## Brief del proyecto

### Título

C06 — Mesa de trabajo actuarial sin conexión Larkspur (ficticia): SPA actuarial completa sin
conexión

### Situación

La oficina ficticia del plan Larkspur tiene bibliotecas puras separadas de C01 a C05:
elegibilidad, equivalencia actuarial, conciliación de participantes, valoración de beneficios
definidos y reglas de negocio configurables. Los revisores pueden ejecutar cada biblioteca de
forma aislada, pero no pueden revisar una cartera completa en una sola aplicación de navegador
sin conexión de red. Necesitan una aplicación de página única local-first que conserve filas
de casos confiables, permita filtrar casos y limpiar o restaurar marcas de revisión, registre
un caso seleccionado, importe y exporte un espacio de trabajo versionado, sobreviva recargas y
fallos de almacenamiento, funcione en inglés y español y siga siendo utilizable en una
pantalla pequeña sin red.

Construyes la SPA actuarial completa sin conexión alrededor de un **núcleo funcional puro** y
un **shell imperativo**. El núcleo posee el modelo del espacio de trabajo, el reducer, los
selectores, la validación de importación, la migración de la versión 1, la exportación
canónica y los datos de muestra. El shell posee el renderizado de React o DOM, los adaptadores
de IndexedDB y `localStorage`, la importación de archivos y la descarga, la selección de
idioma, el foco y la compilación sin conexión. El espacio de trabajo de la app de este curso
guarda solo tu código fuente y tus notas; ejecutas TypeScript, las pruebas y las compilaciones
en tu propia terminal o editor. C05 es el capstone prerrequisito: C06 trata la forma de
participante validada y las unidades de resultado de C04 y los resultados de ejecución de
reglas de C05 como filas de casos confiables. No recalcula fórmulas de valoración, no concilia
registros crudos de participantes ni vuelve a ejecutar reglas de C05, y no valida entradas no
confiables de participantes o reglas.

### Alcance

Dentro del alcance:

- Un modelo de espacio de trabajo tipado y readonly con formato versionado, filas de casos
  confiables, marcas de revisión, filtros, selección, selección de base e identificadores de
  revisiones limpiadas.
- Un reducer puro y selectores sobre el espacio de trabajo con coincidencia exhaustiva,
  actualizaciones inmutables, orden determinista de filtros, reparación de selección y
  proyecciones de modelo de vista.
- Validación estricta de JSON importado no confiable, problemas acumulados en un orden fijo,
  migración de versión 1 a versión 2 y exportación JSON compacta canónica.
- Una SPA de navegador local-first con resumen, selector de base, filtros, lista de casos, panel
  de detalle, controles de revisión, importación y exportación, estado de guardado, respaldo
  de almacenamiento y estados de error visibles.
- Textos completos de interfaz en inglés y español, acceso por teclado, controles etiquetados,
  regiones vivas de estado y alerta, foco visible, ajuste de texto y diseño móvil desde 320 px
  de ancho.
- Una compilación estática alojada y una compilación sin conexión de un solo archivo que se
  abre desde `file:` con todos los recursos locales y sin peticiones de red.
- Derivaciones de muestra finitas, una tabla de verificación, pruebas unitarias y de navegador
  deterministas y evidencia escrita.

Fuera del alcance:

- Recalcular la conciliación de C03, la valoración de C04, las reglas de C05, la elegibilidad
  de C01 o la equivalencia de C02 en C06. Las filas son entradas confiables de esos capstones
  o fixtures equivalentes.
- Analizar registros crudos de participantes, normalizar identificadores, validar conjuntos de
  reglas o fusionar registros en conflicto.
- Reglas reales de pensiones, actuariales, reclamaciones, suscripción, facturación, impuestos,
  legales, contables o de administración de planes, dinero, moneda, intereses, mortalidad o
  datos reales de planes.
- Backend, cuentas, inicio de sesión, almacenamiento en servidor, sincronización en la nube,
  correo electrónico, telemetría, analítica, un LLM, una clave de API, un SDK de proveedor o
  un CDN en tiempo de ejecución.
- Editar, compilar o ejecutar código del estudiante en el navegador del curso (ADR 0014).
- Almacenamiento a prueba de manipulación o una afirmación de seguridad. Un archivo o
  almacén local del navegador pertenece al usuario y puede inspeccionarse o editarse; C06
  rechaza visiblemente una entrada malformada y nunca afirma impedir que un usuario local
  decidido la modifique.
- Cumplimiento regulatorio real, certificación de accesibilidad o certificación de español.
  Las comprobaciones automatizadas y la revisión del autor son evidencia, no certificación.

### Modelo confiable y espacio de trabajo de muestra

Define estos tipos con campos readonly y uniones literales:

```ts
export type BasisId = 'larkspur-a' | 'larkspur-b';
export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
export type ReviewReason = 'low-service' | 'large-adjustment' | 'manual-review';
export type CaseFilter = 'all' | 'review' | 'eligible';
export type CaseStatus = 'review-open' | 'review-cleared' | 'no-review';
export type EmptyState = 'no-cases' | 'no-review-matches' | 'no-eligible-matches' | null;

export type WorkbenchCase = {
  readonly caseId: string;
  readonly retirementTag: RetirementTag;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
  readonly finalUnits: number;
  readonly reviewReasons: readonly ReviewReason[];
};

export type Workspace = {
  readonly format: 'larkspur-workbench';
  readonly version: 2;
  readonly workspaceId: string;
  readonly basisId: BasisId;
  readonly selectedCaseId: string | null;
  readonly filter: CaseFilter;
  readonly cases: readonly WorkbenchCase[];
  readonly clearedReviewIds: readonly string[];
};

export type WorkbenchAction =
  | { readonly kind: 'select-basis'; readonly basisId: BasisId }
  | { readonly kind: 'set-filter'; readonly filter: CaseFilter }
  | { readonly kind: 'select-case'; readonly caseId: string | null }
  | { readonly kind: 'clear-review'; readonly caseId: string }
  | { readonly kind: 'restore-review'; readonly caseId: string };
```

Un espacio de trabajo es confiable en memoria y estricto en la frontera de importación. Los
valores válidos cumplen estas invariantes:

- `format` es el literal `'larkspur-workbench'` y `version` es el literal `2`.
- `workspaceId` es un identificador no vacío en minúsculas que coincide con
  `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`, como `larkspur-demo-2026-12-18`.
- `basisId` es `'larkspur-a'` o `'larkspur-b'`. Es la base ficticia de visualización
  seleccionada, no un disparador de recálculo: las filas confiables conservan sus unidades
  guardadas.
- `filter` es `'all'`, `'review'` o `'eligible'`.
- `cases` conserva su orden guardado. Cada `caseId` coincide con `/^LK-\d{3}$/` y es único
  dentro del espacio de trabajo. `retirementTag` es una de las cuatro etiquetas literales.
  `annualUnits`, `presentValueUnits` y `finalUnits` son enteros no negativos; los límites de
  importación son 0 a 2000 para `annualUnits`, 0 a 20000 para `presentValueUnits` y 0 a 10000
  para `finalUnits`. `reviewReasons` es un arreglo de cero o más literales `ReviewReason`
  válidos; se permiten motivos duplicados y se conservan en orden.
- `selectedCaseId` es `null` o coincide con uno de los identificadores de caso.
- `clearedReviewIds` es un arreglo de identificadores de caso únicos, y cada caso listado
  tiene al menos un motivo de revisión. El orden se conserva en el orden de las acciones.
- Las filas de casos son registros ensamblados confiables: `annualUnits` y
  `presentValueUnits` provienen de un resultado de C04 (0 para `not-eligible`), mientras que
  `finalUnits` y `reviewReasons` tienen la forma de un resultado de ejecución de reglas de C05.
  C06 no vuelve a derivar esos valores y nunca codifica valores de muestra dentro de las
  funciones.

Define este espacio de trabajo de muestra ficticio exacto:

```ts
export const SAMPLE_WORKSPACE: Workspace = {
  format: 'larkspur-workbench',
  version: 2,
  workspaceId: 'larkspur-demo-2026-12-18',
  basisId: 'larkspur-a',
  selectedCaseId: 'LK-102',
  filter: 'all',
  cases: [
    {
      caseId: 'LK-101',
      retirementTag: 'normal',
      annualUnits: 560,
      presentValueUnits: 5600,
      finalUnits: 250,
      reviewReasons: [],
    },
    {
      caseId: 'LK-102',
      retirementTag: 'early',
      annualUnits: 258,
      presentValueUnits: 2580,
      finalUnits: 250,
      reviewReasons: ['low-service'],
    },
    {
      caseId: 'LK-103',
      retirementTag: 'deferred',
      annualUnits: 210,
      presentValueUnits: 2100,
      finalUnits: 120,
      reviewReasons: [],
    },
    {
      caseId: 'LK-104',
      retirementTag: 'early',
      annualUnits: 252,
      presentValueUnits: 2520,
      finalUnits: 250,
      reviewReasons: [],
    },
    {
      caseId: 'LK-105',
      retirementTag: 'not-eligible',
      annualUnits: 0,
      presentValueUnits: 0,
      finalUnits: 0,
      reviewReasons: ['manual-review'],
    },
    {
      caseId: 'LK-106',
      retirementTag: 'normal',
      annualUnits: 180,
      presentValueUnits: 1800,
      finalUnits: 250,
      reviewReasons: ['manual-review', 'low-service'],
    },
  ],
  clearedReviewIds: [],
};
```

Las seis filas emparejan las unidades de resultado ficticias de C04 `BASIS_A` para `LK-101` a
`LK-106` con resultados de revisión con forma de C05. `LK-102` coincide con las unidades
anuales, las unidades de valor presente y el resultado de ejecución de reglas de `SAMPLE_CASE`
de C05; las otras filas usan resultados de revisión sintéticos adicionales de la mesa de
trabajo y no se producen ejecutando `SAMPLE_RULES` de C05. C06 trata cada fila como entrada
confiable. `clearedReviewIds` empieza vacío y ningún filtro se limpia ni se oculta.

### Reducer, filtros y selectores

Define estos tipos adicionales:

```ts
export type StatusCounts = {
  readonly open: number;
  readonly cleared: number;
  readonly none: number;
};

export type WorkbenchView = {
  readonly visibleCaseIds: readonly string[];
  readonly visibleFinalUnits: number;
  readonly openReviewCount: number;
  readonly selectedCaseId: string | null;
  readonly emptyState: EmptyState;
};
```

Escribe:

```ts
export function isVisible(state: Workspace, row: WorkbenchCase): boolean;
export function visibleCases(state: Workspace): readonly WorkbenchCase[];
export function caseStatus(
  row: WorkbenchCase,
  clearedReviewIds: readonly string[],
): CaseStatus;
export function statusCounts(state: Workspace): StatusCounts;
export function viewWorkbench(state: Workspace): WorkbenchView;
export function reduceWorkspace(state: Workspace, action: WorkbenchAction): Workspace;
```

Usa un `switch` exhaustivo sobre cada valor de `filter` en `isVisible` y cada valor de
`action.kind` en `reduceWorkspace`, cada uno con una rama por defecto
`assertNever(value: never): never`. No uses una conversión no comprobada ni un respaldo
silencioso. La semántica es exacta:

- `isVisible`:
  - `'all'` muestra todos los casos en el orden guardado.
  - `'review'` muestra un caso cuando `row.reviewReasons.length > 0` y
    `state.clearedReviewIds` no incluye `row.caseId`.
  - `'eligible'` muestra un caso cuando `row.retirementTag !== 'not-eligible'`.
- `visibleCases` filtra `state.cases` con `isVisible` y conserva el orden guardado.
- `caseStatus(row, clearedReviewIds)` devuelve `'no-review'` cuando `reviewReasons` está
  vacío, `'review-cleared'` cuando el caso tiene motivos de revisión y su id está en
  `clearedReviewIds`, y `'review-open'` en caso contrario.
- `statusCounts` cuenta cada caso de `state.cases` como abierto, limpiado o ninguno según
  `caseStatus`.
- `viewWorkbench` devuelve:
  - `visibleCaseIds`: los identificadores de `visibleCases(state)` en el orden guardado.
  - `visibleFinalUnits`: la suma de `finalUnits` sobre `visibleCases(state)`, o 0 cuando no
    hay ninguno.
  - `openReviewCount`: el número de casos cuyo `caseStatus` es `'review-open'`, en todo el
    espacio de trabajo, no solo en los casos visibles.
  - `selectedCaseId`: `state.selectedCaseId` cuando no es `null` y su caso es visible; en
    caso contrario, `null`.
  - `emptyState`: `null` cuando al menos un caso es visible. Cuando ningún caso es visible,
    es `'no-cases'` para `'all'`, `'no-review-matches'` para `'review'` y
    `'no-eligible-matches'` para `'eligible'`.
- `reduceWorkspace` devuelve un espacio de trabajo nuevo y nunca muta `state`, sus casos, sus
  motivos de revisión ni sus identificadores limpiados:
  - `'select-basis'` establece `basisId` en el valor de la acción.
  - `'set-filter'` establece `filter`. Si `selectedCaseId` no es `null` y su caso no es visible
    bajo el nuevo filtro, lo establece en el identificador del primer caso visible en el orden
    guardado, o `null` cuando ningún caso es visible. Una selección `null` sigue siendo `null`.
  - `'select-case'` establece `selectedCaseId` en `null` cuando el valor de la acción es
    `null`. Para un identificador no nulo, selecciona ese caso solo cuando existe y es visible
    bajo el filtro actual; en caso contrario devuelve el mismo valor de estado sin cambios.
  - `'clear-review'` no hace nada y devuelve el mismo valor de estado cuando el caso no
    existe, no tiene motivos de revisión o ya está en `clearedReviewIds`. En caso contrario
    agrega el identificador a `clearedReviewIds`. Cuando `filter` es `'review'`, el caso
    limpiado era el caso seleccionado y el caso limpiado ya no es visible, establece
    `selectedCaseId` en el identificador del primer caso visible en el orden guardado, o
    `null` cuando ninguno es visible. Para otros filtros, la selección no cambia.
  - `'restore-review'` elimina el identificador de `clearedReviewIds` cuando está presente,
    conservando el orden de los ids restantes y dejando la selección sin cambios. Si no está
    presente, devuelve el mismo valor de estado.
  - Llamadas repetidas con entradas iguales o congeladas devuelven resultados iguales, y
    ninguna función reordena casos ni muta sus argumentos.

### Validación de importación, migración y exportación canónica

Un espacio de trabajo importado es JSON no confiable. Define estos tipos de importación:

```ts
export type ImportCode =
  | 'not-object'
  | 'unknown-format'
  | 'unsupported-version'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'duplicate-id'
  | 'unknown-case'
  | 'unknown-key';

export type ImportIssue = {
  readonly path: string;
  readonly code: ImportCode;
};

export type ImportResult =
  | { readonly ok: true; readonly workspace: Workspace; readonly migratedFrom: 1 | null }
  | { readonly ok: false; readonly errors: readonly ImportIssue[] };
```

Escribe:

```ts
export function parseWorkspaceImport(raw: unknown): ImportResult;
export function serializeWorkspace(state: Workspace): string;
```

`parseWorkspaceImport(raw)` nunca lanza una excepción por una entrada inválida. Devuelve
`ok: false` con todos los problemas independientes y sin espacio de trabajo parcial, u
`ok: true` con el espacio de trabajo validado y `migratedFrom`. Sigue este orden y estas
reglas exactas:

1. Si `raw` no es un objeto plano (así que `null`, un arreglo, un primitivo, una función, un
   `Date`, un `Map` o una instancia de clase falla), devuelve un problema en la ruta `$` con el
   código `not-object` y detente.
2. Comprueba el encabezado en este orden:
   - `format`: ausente o `undefined` da `missing-field`; un valor que no es cadena da
     `invalid-type`; una cadena distinta de `'larkspur-workbench'` da `unknown-format`.
   - `version`: ausente o `undefined` da `missing-field`; un valor que no es número o no es
     finito da `invalid-type`; un valor finito no entero da `not-integer`; un entero distinto
     de `1` o `2` da `unsupported-version`.
   Si `format` o `version` tiene algún problema, devuelve esos problemas de encabezado y
   detente. No inspecciones otros campos.
3. Los campos conocidos de nivel superior son `format`, `version`, `workspaceId`, `basisId`,
   `selectedCaseId`, `cases` y, solo para la versión 2, `filter` y `clearedReviewIds`. En la
   versión 1, `filter` y `clearedReviewIds` son claves extra y producen `unknown-key`. Valida
   en este orden de campos: `workspaceId`, `basisId`, `filter` (solo versión 2), `cases`,
   `selectedCaseId`, `clearedReviewIds` (solo versión 2), y luego cada clave extra de nivel
   superior en orden ascendente de cadena JavaScript por defecto (`sort()`). Cada campo
   escalar produce como máximo un problema.
4. `workspaceId`: ausente o `undefined` da `missing-field`; un valor que no es cadena da
   `invalid-type`; una cadena que no coincide con `/^[a-z0-9]+(?:-[a-z0-9]+)*$/` da
   `invalid-id`. No lo recortes ni lo normalices.
5. `basisId`: ausente o `undefined` da `missing-field`; un valor que no es cadena da
   `invalid-type`; una cadena distinta de `'larkspur-a'` o `'larkspur-b'` da
   `invalid-option`.
6. `filter` (solo versión 2): ausente o `undefined` da `missing-field`; un valor que no es
   cadena da `invalid-type`; una cadena distinta de `'all'`, `'review'` o `'eligible'` da
   `invalid-option`. Para la versión 1, usa `'all'`.
7. `cases`: ausente o `undefined` da un problema en `cases` con `missing-field`; un valor que
   no es arreglo da un problema en `cases` con `invalid-type` y sin comprobaciones de
   elementos. Para un arreglo, visita los elementos en orden de índice. Un elemento que no es
   objeto da un problema en `cases.<index>` con `not-object`; no inspecciones sus campos.
   Para un elemento objeto, valida sus campos en este orden, con rutas prefijadas por
   `cases.<index>.`:
   - `caseId`: `missing-field` cuando está ausente o es `undefined`; `invalid-type` cuando no
     es cadena; `invalid-id` cuando no coincide con `/^LK-\d{3}$/`; `duplicate-id` cuando una
     fila registrada anterior ya lo usó. Registra un id de caso único y sintácticamente válido
     en el mapa de referencia incluso cuando otro campo de esa fila tiene un problema; una
     fila duplicada no reemplaza el registro anterior.
   - `retirementTag`: `missing-field`; `invalid-type` para un valor que no es cadena;
     `invalid-option` para una cadena distinta de las cuatro etiquetas.
   - `annualUnits`, `presentValueUnits`, `finalUnits` en este orden: `missing-field` cuando
     está ausente o es `undefined`; `invalid-type` para un valor que no es número o no es
     finito; `not-integer` para un valor finito no entero; `out-of-range` fuera de 0 a 2000
     para `annualUnits`, 0 a 20000 para `presentValueUnits` y 0 a 10000 para `finalUnits`.
   - `reviewReasons`: ausente o `undefined` da `missing-field`; un valor que no es arreglo da
     `invalid-type`. Para un arreglo, visita los elementos en orden de índice: un valor que no
     es cadena da `invalid-type` en `cases.<index>.reviewReasons.<reasonIndex>`; una cadena
     distinta de los tres literales válidos da `invalid-option` en esa ruta. Un caso tiene
     revisión para la comprobación de referencias limpiadas cuando su campo `reviewReasons`
     es un arreglo que contiene al menos un literal de motivo válido.
   - Claves extra dentro de la fila de caso, en orden ascendente de cadena por defecto, cada
     una da `unknown-key` en `cases.<index>.<key>`.
8. `selectedCaseId`: ausente o `undefined` da `missing-field`; `null` es válido; un valor que
   no es cadena ni `null` da `invalid-type`; una cadena ausente de los ids de caso registrados
   da `unknown-case`.
9. `clearedReviewIds` (solo versión 2): ausente o `undefined` da `missing-field`; un valor que
   no es arreglo da `invalid-type`. Para un arreglo, visita los elementos en orden de índice en
   `clearedReviewIds.<index>`: un valor que no es cadena da `invalid-type`; una cadena que no
   coincide con `/^LK-\d{3}$/` da `invalid-id`; una cadena ausente de los ids de caso
   registrados da `unknown-case`; un caso registrado sin ningún motivo de revisión válido da
   `invalid-option`; un identificador ya aceptado antes en este arreglo da `duplicate-id`.
   Para la versión 1, usa `[]`.
10. Las claves extra de nivel superior dan `unknown-key` en la clave, en orden ascendente de
    cadena por defecto.
11. Si existe algún problema, devuelve `ok: false` con todos los problemas exactamente en el
    orden anterior. En caso contrario devuelve `ok: true`, `migratedFrom: 1` para la versión 1
    o `null` para la versión 2, y el espacio de trabajo de versión 2 con los campos validados,
    `cases` en el orden de entrada y `clearedReviewIds` como se validó (vacío para la versión
    1).

Usa estos dos fixtures exactos en tus pruebas:

```ts
const RAW_V1_IMPORT = {
  format: 'larkspur-workbench',
  version: 1,
  workspaceId: 'legacy-demo',
  basisId: 'larkspur-b',
  selectedCaseId: 'LK-102',
  cases: [
    {
      caseId: 'LK-101',
      retirementTag: 'normal',
      annualUnits: 560,
      presentValueUnits: 5600,
      finalUnits: 250,
      reviewReasons: [],
    },
    {
      caseId: 'LK-102',
      retirementTag: 'early',
      annualUnits: 258,
      presentValueUnits: 2580,
      finalUnits: 250,
      reviewReasons: ['low-service'],
    },
    {
      caseId: 'LK-103',
      retirementTag: 'deferred',
      annualUnits: 210,
      presentValueUnits: 2100,
      finalUnits: 120,
      reviewReasons: [],
    },
  ],
};

const RAW_INVALID_IMPORT = {
  format: 'larkspur-workbench',
  version: 2,
  workspaceId: '',
  basisId: 'larkspur-a',
  filter: 'review',
  cases: [
    {
      caseId: 'LK-101',
      retirementTag: 'normal',
      annualUnits: 560,
      presentValueUnits: 5600,
      finalUnits: 250,
      reviewReasons: [],
    },
    {
      caseId: 'LK-102',
      retirementTag: 'early',
      annualUnits: 258,
      presentValueUnits: 2580,
      finalUnits: 250,
      reviewReasons: ['low-service'],
      extra: true,
    },
    {
      caseId: 'LK-102',
      retirementTag: 'unknown',
      annualUnits: 258,
      presentValueUnits: 2580,
      finalUnits: 250,
      reviewReasons: [],
    },
  ],
  selectedCaseId: 'LK-102',
  clearedReviewIds: ['LK-102', 'LK-102', 'LK-999'],
  extra: 1,
};
```

`serializeWorkspace(state)` devuelve JSON compacto sin espacios en blanco, usando este orden
fijo de claves de nivel superior: `format`, `version`, `workspaceId`, `basisId`,
`selectedCaseId`, `filter`, `cases`, `clearedReviewIds`. Cada caso usa el orden fijo de claves
`caseId`, `retirementTag`, `annualUnits`, `presentValueUnits`, `finalUnits`,
`reviewReasons`. Conserva el orden de `cases`, `reviewReasons` y `clearedReviewIds`. Escribe
`version: 2` y el literal de formato. No agregues campos derivados. Llamadas repetidas
devuelven la misma cadena; analizar la cadena serializada con `parseWorkspaceImport` devuelve
`ok: true`, `migratedFrom: null` y un espacio de trabajo igual al estado de entrada.

### Aplicación de navegador, almacenamiento y entrega sin conexión

Construye la aplicación de navegador con una pila empaquetada localmente. La aplicación del
curso usa React 19, Vite 7 y TypeScript 7.0.2; otra pila estática local es aceptable solo si
cumple todos los requisitos de este brief. Mantén el módulo puro de la mesa de trabajo libre de
React, APIs del navegador, almacenamiento, red, reloj y llamadas aleatorias. El shell
imperativo importa el núcleo y posee los efectos secundarios.

La SPA debe incluir estas capacidades visibles para el usuario en ambos idiomas:

- Una página con un `h1` claro, el aviso de mesa de trabajo ficticia, el identificador del
  espacio de trabajo, selector de idioma, selector de base y estado sin conexión. El selector
  de base cambia `basisId` mediante el reducer; no recalcula filas confiables.
- Un resumen que muestra la cantidad de casos visibles, el total de revisiones abiertas y las
  unidades finales visibles del modelo de vista, con etiquetas localizadas y redacción de
  unidades sintéticas.
- Controles de filtro para todos los casos, casos con revisión abierta y casos elegibles. El
  filtro activo se expone programáticamente, no solo con color.
- Una lista o tabla de casos en el orden guardado, adaptable a 320 px y 390 px, con un nombre
  accesible para cada fila o botón que incluye su identificador de caso y su estado. Seleccionar
  una fila despacha `select-case`; la fila seleccionada se identifica por texto o un estado
  ARIA, no solo por color.
- Un panel de detalle del caso seleccionado que muestra identificador, etiqueta de retiro,
  unidades anuales, unidades de valor presente, unidades finales, motivos de revisión y un
  estado textual (`review-open`, `review-cleared` o `no-review` traducido a ambos idiomas).
  Cuando el caso seleccionado tiene motivos de revisión, muestra una acción para limpiar la
  revisión o una acción para restaurarla según corresponda. Limpiar el caso seleccionado bajo
  el filtro de revisión debe mostrar el siguiente caso seleccionado del modelo de vista o un
  estado vacío.
- Estados vacíos para un espacio de trabajo vacío, sin coincidencias de revisión y sin
  coincidencias de elegibles, con texto localizado que nombra el filtro activo. Muestra el
  aviso ficticio y la etiqueta de unidades en ambos idiomas.
- Controles de importación y exportación. La exportación descarga la cadena JSON canónica con
  un nombre de archivo que incluye el identificador del espacio de trabajo. La importación lee
  un archivo JSON local, trata el JSON inválido de forma visible y llama a
  `parseWorkspaceImport`. Una importación fallida deja el espacio de trabajo actual sin
  cambios y enumera las rutas y códigos de los problemas de forma legible. Una importación
  exitosa reemplaza el espacio de trabajo, lo guarda y anuncia el resultado; una importación
  migrada de versión 1 informa que se migró.
- Un estado de guardado visible (`saved`, `saving` o un mensaje de fallo específico) en una
  región de estado. Los fallos de almacenamiento y los datos almacenados rechazados usan una
  región de alerta. Las actualizaciones de estado nunca dejan una pantalla obsoleta o en
  blanco.
- Acceso por teclado y tecnología de asistencia: regiones semánticas y encabezados, enlace
  para saltar al contenido principal, controles de formulario etiquetados, foco visible, orden
  lógico de tabulación, sin trampa de teclado, controles de al menos 24 px en móvil y acciones
  principales de al menos 44 px en pantallas táctiles cuando sea factible, mensajes de estado
  en vivo en `role="status"` y mensajes de error en `role="alert"`, sin significado solo por
  color y sin movimiento obligatorio para usar la aplicación. Si se usa movimiento, respeta
  `prefers-reduced-motion`.
- Diccionarios completos en inglés y español con igual significado para cada etiqueta visible,
  estado, estado vacío, mensaje de validación y aviso ficticio. Las palabras clave dentro de
  código o códigos de problema no se traducen. El cambio de idioma conserva el estado del
  espacio de trabajo y el idioma elegido tras recargar. El texto en español se ajusta a 320 px
  y 390 px sin desbordamiento de página ni controles recortados.

Comportamiento de almacenamiento:

- Usa `larkspur.workbench.v2` como clave local principal o nombre de almacén de objetos.
  Guarda `serializeWorkspace(state)`. Carga mediante `parseWorkspaceImport`; acepta registros
  migrados de versión 1 y guarda la forma migrada de versión 2.
- Intenta IndexedDB primero, luego `localStorage` y luego un respaldo en memoria. Cuando un
  respaldo está activo, muestra una advertencia visible de que los cambios pueden no
  sobrevivir a la recarga. Informa los fallos de almacenamiento en la región de alerta y
  conserva el espacio de trabajo en memoria hasta que un guardado posterior tenga éxito.
- Si los datos almacenados fallan la validación, no los sobrescribas en silencio. Muestra una
  alerta clara con el resumen de problemas, ofrece el texto almacenado en bruto para descarga y
  exige confirmación explícita antes de reemplazarlo con un espacio de trabajo de muestra
  nuevo. Esto refleja el patrón de recuperación de la aplicación del curso sin afirmar que el
  almacenamiento del lado del cliente sea a prueba de manipulación.
- Recargar restaura el espacio de trabajo, incluidos filtro, selección, base, revisiones
  limpiadas y filas confiables. La exportación e importación de ida y vuelta conservan los
  mismos campos. La preferencia de idioma también sobrevive a la recarga.

Comportamiento sin conexión y de compilación:

- `npx tsc --noEmit` pasa con TypeScript 7.0.2 y `strict`. No uses `any`, conversiones de tipo
  no comprobadas ni errores suprimidos inesperados o sin comentario. Si usas
  `@ts-expect-error` para una prueba de compilación negativa, cada directiva debe estar activa,
  comentada y justificada.
- `npm run build` escribe una compilación estática alojada en `dist/` con `index.html` y solo
  recursos o fragmentos locales. `npm run build:offline` escribe un
  `dist-offline/index.html` autocontenido que se abre desde `file:` y funciona con el acceso a
  la red desactivado.
- Empaqueta código, estilos, fuentes y recursos localmente. No uses un CDN en tiempo de
  ejecución, fuente externa, script externo, imagen remota, analítica, telemetría, dependencia
  de service worker en tiempo de ejecución, Worker, WebAssembly, backend, LLM ni clave de API.
  La aplicación no debe hacer peticiones de red para funcionar. Ningún `eval`,
  `new Function` ni código generado ejecuta reglas de dominio. Un respaldo estático documentado
  sirve las rutas de la SPA alojada si el host necesita reescrituras de rutas.
- Usa `unknown` en las fronteras de almacenamiento e importación y analiza antes de usar. No
  confíes en extensiones de archivo, claves de objeto ni salida de `JSON.parse` sin validación.

### API y estructura de archivos requeridas

El módulo puro de la mesa de trabajo debe exportar al menos estos nombres con los tipos y
firmas declarados. La división de archivos es tu elección; se recomienda una división pequeña
por responsabilidad. Los archivos de interfaz, almacenamiento y compilación quedan fuera del
núcleo puro.

```ts
export type BasisId = 'larkspur-a' | 'larkspur-b';
export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
export type ReviewReason = 'low-service' | 'large-adjustment' | 'manual-review';
export type CaseFilter = 'all' | 'review' | 'eligible';
export type CaseStatus = 'review-open' | 'review-cleared' | 'no-review';
export type EmptyState = 'no-cases' | 'no-review-matches' | 'no-eligible-matches' | null;
export type WorkbenchCase = {
  readonly caseId: string;
  readonly retirementTag: RetirementTag;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
  readonly finalUnits: number;
  readonly reviewReasons: readonly ReviewReason[];
};
export type Workspace = {
  readonly format: 'larkspur-workbench';
  readonly version: 2;
  readonly workspaceId: string;
  readonly basisId: BasisId;
  readonly selectedCaseId: string | null;
  readonly filter: CaseFilter;
  readonly cases: readonly WorkbenchCase[];
  readonly clearedReviewIds: readonly string[];
};
export type WorkbenchAction =
  | { readonly kind: 'select-basis'; readonly basisId: BasisId }
  | { readonly kind: 'set-filter'; readonly filter: CaseFilter }
  | { readonly kind: 'select-case'; readonly caseId: string | null }
  | { readonly kind: 'clear-review'; readonly caseId: string }
  | { readonly kind: 'restore-review'; readonly caseId: string };
export type StatusCounts = {
  readonly open: number;
  readonly cleared: number;
  readonly none: number;
};
export type WorkbenchView = {
  readonly visibleCaseIds: readonly string[];
  readonly visibleFinalUnits: number;
  readonly openReviewCount: number;
  readonly selectedCaseId: string | null;
  readonly emptyState: EmptyState;
};
export type ImportCode =
  | 'not-object'
  | 'unknown-format'
  | 'unsupported-version'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'duplicate-id'
  | 'unknown-case'
  | 'unknown-key';
export type ImportIssue = {
  readonly path: string;
  readonly code: ImportCode;
};
export type ImportResult =
  | { readonly ok: true; readonly workspace: Workspace; readonly migratedFrom: 1 | null }
  | { readonly ok: false; readonly errors: readonly ImportIssue[] };
export const SAMPLE_WORKSPACE: Workspace;
export function isVisible(state: Workspace, row: WorkbenchCase): boolean;
export function visibleCases(state: Workspace): readonly WorkbenchCase[];
export function caseStatus(
  row: WorkbenchCase,
  clearedReviewIds: readonly string[],
): CaseStatus;
export function statusCounts(state: Workspace): StatusCounts;
export function viewWorkbench(state: Workspace): WorkbenchView;
export function reduceWorkspace(state: Workspace, action: WorkbenchAction): Workspace;
export function parseWorkspaceImport(raw: unknown): ImportResult;
export function serializeWorkspace(state: Workspace): string;
```

### Derivaciones de muestra

| Comprobación | Valor | Derivación |
|---|---|---|
| Cantidad de casos | `6` | `SAMPLE_WORKSPACE.cases` tiene seis filas, `LK-101` a `LK-106`. |
| Entradas de motivos de revisión | `4` | `LK-102` tiene uno, `LK-105` tiene uno y `LK-106` tiene dos; las otras filas suman cero. |
| Casos con revisión abierta | `3` | `LK-102`, `LK-105` y `LK-106` tienen motivos de revisión y `clearedReviewIds` está vacío. |
| Identificadores del filtro de revisión | `LK-102,LK-105,LK-106` | El filtro de revisión conserva los casos con revisión abierta en el orden guardado. |
| Selección tras limpiar | `LK-105` | Bajo el filtro de revisión con `LK-102` seleccionado, limpiar `LK-102` lo oculta; `LK-105` es el primer caso visible restante. |
| Unidades finales visibles del filtro de revisión | `500` | `LK-102` (`250`) + `LK-105` (`0`) + `LK-106` (`250`). |
| Estado vacío tras limpiar todas las revisiones | `no-review-matches` | Limpiar `LK-102`, `LK-105` y `LK-106` bajo el filtro de revisión no deja ningún caso visible y mantiene `filter: 'review'`. |
| Cantidad de problemas de importación inválida | `7` | `workspaceId` (`invalid-id`), `cases.1.extra` (`unknown-key`), `cases.2.caseId` (`duplicate-id`), `cases.2.retirementTag` (`invalid-option`), `clearedReviewIds.1` (`duplicate-id`), `clearedReviewIds.2` (`unknown-case`) y `extra` (`unknown-key`). |
| Casos migrados de versión 1 | `3` | `RAW_V1_IMPORT` tiene filas válidas `LK-101`, `LK-102` y `LK-103`; la migración agrega `filter: 'all'`, `clearedReviewIds: []` y `version: 2`. |
| Total de unidades finales | `1120` | `250 + 250 + 120 + 250 + 0 + 250`. |
| Longitud de exportación canónica | `980` | El JSON compacto de `serializeWorkspace(SAMPLE_WORKSPACE)` tiene 980 unidades de código UTF-16. |

### Verificación y límites honestos

Usa el compilador TypeScript 7.0.2 fijado con `strict` habilitado y Node.js de la línea base
del curso. Ejecuta `npx tsc --noEmit`, luego tu comando de pruebas, `npm run build` y
`npm run build:offline` en tu propia terminal o editor. Registra cada comando real y su estado
de salida. Las pruebas deben cubrir:

- Modelo y configuración: tipos, campos readonly, invariantes del espacio de trabajo de
  muestra, ids únicos, rangos enteros, motivos de revisión duplicados y alcance de filas
  confiables.
- Reducer y selectores: cada tipo de acción, cada filtro, reparación de selección, limpiar y
  restaurar revisiones, casos desconocidos y ocultos, espacios de trabajo vacíos, entradas
  congeladas, inmutabilidad y derivaciones de muestra.
- Importación y migración: cada código de problema y orden de validación, parada de
  encabezado, valores por defecto de la migración de versión 1, ida y vuelta de versión 2,
  versiones no soportadas, claves extra, ids duplicados, ids de referencia inválidos y ausencia
  de espacio de trabajo parcial al fallar.
- Serialización: orden fijo de claves, salida compacta, llamadas repetidas deterministas,
  longitud de muestra, igualdad de ida y vuelta y ausencia de campos derivados en la
  exportación.
- Interfaz y accesibilidad: acciones de filtro, selección, revisión, importación y exportación
  solo con teclado, etiquetas, regiones, encabezados, regiones vivas, foco visible, textos
  bilingües con igual significado, estado no basado solo en color, diseño a 320 px y 390 px sin
  desbordamiento de página ni español recortado.
- Persistencia y fallos: restauración tras recargar, rutas de IndexedDB y `localStorage`,
  advertencia de respaldo en memoria, alerta de fallo de escritura, datos almacenados
  rechazados conservados hasta confirmación explícita, importación de JSON inválido e
  importación analizada fallida que deja el espacio de trabajo sin cambios.
- Compilación sin conexión: compilación estática alojada y archivo único sin conexión abierto
  con la red desactivada, sin peticiones en tiempo de ejecución, sin CDN, sin fuentes externas,
  sin backend y sin `eval` ni `new Function`.

El compilador comprueba los tipos declarados. No prueba que una función sea pura para toda
entrada, que todos los navegadores funcionen ni que un lector de pantalla anuncie cada
control. Las pruebas comprueban muestras, no todos los valores. Cada caso, espacio de trabajo,
regla, número y unidad es sintético y se aplica solo a la muestra. C06 no toma decisiones
reales de pensiones, actuariales, reclamaciones, suscripción, facturación, impuestos, legales,
contables ni de administración de planes. El almacenamiento local del navegador no es seguro
contra un usuario que controla el navegador, y la aplicación del curso no compila ni ejecuta el
código fuente de tu proyecto (ADR 0014). El gate de solo comprobaciones del curso comprueba
tus respuestas exactas, evidencia y notas; no verifica por ti tu código SPA, pruebas,
compilación ni archivo sin conexión.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Existen los tipos, constantes y API requeridos con campos readonly, uniones literales, uniones etiquetadas, sin `any`, sin conversiones de tipo no comprobadas y sin errores suprimidos inesperados. |
| AC-02 | `SAMPLE_WORKSPACE` coincide exactamente con el brief y cumple cada invariante del modelo; las funciones leen campos y nunca codifican valores de muestra de Larkspur. |
| AC-03 | `reduceWorkspace` maneja cada tipo de acción e `isVisible` maneja cada valor de filtro con `switch` exhaustivo y `assertNever`, y todas las funciones del núcleo son deterministas, inmutables y puras. |
| AC-04 | Filtros, reparación de selección, limpieza y restauración de revisiones coinciden con las reglas indicadas, incluidos casos desconocidos y ocultos, estados vacíos tras limpiar y entradas congeladas; los ids del filtro de revisión y la selección tras limpiar se derivan en la evidencia. |
| AC-05 | `parseWorkspaceImport` valida encabezado, orden de campos, tipos, límites enteros, opciones, campos faltantes y versiones no soportadas con las rutas y códigos exactos, nunca lanza por entrada inválida y deriva la cantidad de problemas de `RAW_INVALID_IMPORT`. |
| AC-06 | Filas de casos y referencias validan ids canónicos únicos, claves extra en orden ordenado, arreglos de revisión, existencia del caso seleccionado, existencia de revisiones limpiadas, presencia de revisión e ids limpiados duplicados según lo indicado. |
| AC-07 | Las importaciones de versión 1 migran a versión 2 con `filter: 'all'`, `clearedReviewIds` vacío y `migratedFrom: 1`; las de versión 2 devuelven `migratedFrom: null`; se deriva la cantidad de casos migrados de `RAW_V1_IMPORT`. |
| AC-08 | `serializeWorkspace` escribe JSON compacto en el orden fijo de claves, conserva el orden de arreglos, excluye campos derivados y hace ida y vuelta mediante `parseWorkspaceImport`; se deriva su longitud de muestra. |
| AC-09 | `caseStatus`, `statusCounts` y `viewWorkbench` implementan sus reglas exactas, incluida la cantidad de revisiones abiertas en todo el espacio de trabajo, unidades finales visibles, selección solo visible y los tres estados vacíos; se derivan las unidades del filtro de revisión y el estado vacío tras limpiar todo. |
| AC-10 | La interfaz de navegador ofrece el resumen, selector de base, filtros, lista de casos, panel de detalle, controles de revisión, importación/exportación y estado de guardado requeridos con textos completos en inglés y español, regiones semánticas, etiquetas, acceso por teclado, foco visible, regiones vivas, estado no basado solo en color, respeto de movimiento reducido y sin desbordamiento a 320 px ni 390 px. |
| AC-11 | El proyecto pasa `npx tsc --noEmit` con TypeScript 7.0.2 strict; la compilación estática alojada y la compilación sin conexión de un solo archivo contienen solo recursos locales, funcionan con la red desactivada, no hacen peticiones de red en tiempo de ejecución y no usan CDN, fuentes externas, telemetría, backend, LLM, clave de API, `eval` ni `new Function`. |
| AC-12 | La persistencia intenta IndexedDB, `localStorage` y memoria en orden, guarda datos canónicos del espacio de trabajo, restaura filtro, selección, base, revisiones limpiadas, filas e idioma, informa fallos de escritura y advertencias de respaldo, nunca sobrescribe en silencio datos almacenados rechazados y deja el espacio de trabajo actual sin cambios ante una importación fallida. |
| AC-13 | Pruebas deterministas cubren AC-02 a AC-12, incluidos todos los tipos de acción del reducer, todos los códigos de validación, migración, ida y vuelta, modelo de vista, rutas de almacenamiento, fallos, flujos de interfaz en ambos idiomas, anchos móviles y la compilación sin conexión; la evidencia registra los comandos reales y los resultados observados. |
| AC-14 | Las exportaciones de API requeridas compilan con las firmas declaradas, los archivos puros del núcleo quedan libres de importaciones de React, navegador, almacenamiento, red, reloj y aleatoriedad, cada uno de los cinco campos de evidencia de parte no está en blanco y las notas del capstone caben dentro del límite de 2.000 caracteres. La evidencia enumera archivos, comandos, estados de salida, decisiones de diseño, todas las derivaciones de muestra y límites, etiqueta todos los datos y reglas como ficticios con la fuente y fecha anteriores, y se mantiene dentro del alcance de C06. |
