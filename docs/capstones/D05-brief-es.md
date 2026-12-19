# D05 — Motor de integridad relacional de Oakhollow (ficticio)

Estado: brief opcional revisado del piloto, 2026-12-19. La evaluación de cinco partes está
registrada como `reviewed` en `apps/web/src/content/capstone-assessments.json`. El registro de
revisión y los límites están en [`D05-review.md`](D05-review.md). Inglés:
[`D05-brief-en.md`](D05-brief-en.md).

## Aviso de dominio ficticio

Todos los nombres de registro, identificadores de departamento, identificadores de empleado,
identificadores de asignación, códigos de proyecto, regiones, presupuestos, salarios, grados,
horas, unidades, umbrales, comprobaciones y reglas de este brief son sintéticos. Los datos,
fórmulas, comprobaciones y reglas son **datos ficticios del curso Categorical TypeScript D05**,
escritos el 2026-12-19. No son datos, reglas ni asesoría reales de bases de datos, SQL, motores
de almacenamiento, recursos humanos, nómina, presupuesto, auditoría, contabilidad, finanzas,
derecho, cumplimiento ni regulación. No se describe ni se cita ninguna organización,
departamento, persona, empleado, proyecto, esquema de base de datos, producto de base de datos,
norma o registro reales. Los valores de presupuesto, salario y horas usan unidades sintéticas
del registro, no dinero ni tiempo de trabajo medido. Este brief en español está emparejado con el
brief en inglés en [`D05-brief-en.md`](D05-brief-en.md); ambos son para el estudiante y deben
mantener el mismo significado.

## Brief del proyecto

### Título

D05 — Motor de integridad relacional de Oakhollow (ficticio): filas tipadas del registro, entrada
estricta de empleados, comprobaciones de claves, comprobaciones de referencias, planes de
borrado y auditoría de integridad

### Situación

El registro relacional ficticio Oakhollow necesita una biblioteca pequeña y confiable de
TypeScript para sus ejercicios sintéticos de integridad relacional. El registro contiene
departamentos, empleados y asignaciones. La biblioteca valida filas de empleado no confiables,
detecta claves primarias y claves únicas compuestas duplicadas, comprueba claves foráneas y
presupuestos de departamento, planifica borrados restringidos o en cascada e informa un resumen
completo de integridad. Los revisores necesitan reglas exactas que puedan probar sin servidor de
base de datos, conexión de red, datos de organización real ni servicio externo.

Construyes una **biblioteca funcional pura de TypeScript**. Es dueña del modelo relacional
readonly, la entrada estricta de filas de empleado, las comprobaciones de claves primarias y
únicas compuestas, las comprobaciones de claves foráneas y presupuesto, la planificación de
borrados y la auditoría del registro. No usa React, APIs del navegador, almacenamiento, red,
reloj, llamadas aleatorias, `any`, conversiones de tipo no comprobadas ni errores suprimidos
inesperados. El espacio de trabajo de la aplicación en este curso guarda solo tu código y tus
notas; ejecutas TypeScript y las pruebas en tu propia terminal o editor. D05 es un proyecto final
opcional de dominio, independiente de C01 a C06, D01, D02, D03 y D04, y se abre después de los
módulos piloto revisados M13 y M14. No depende de un producto de base de datos, controlador SQL,
ORM, biblioteca de pensiones, de siniestros, de bonos, de libros, paquetes estadísticos ni fuente
de datos real.

### Alcance

Dentro del alcance:

- Un modelo tipado y readonly de departamento, empleado y asignación, resultado de análisis,
  resultado de claves, resultado de referencias, plan de borrado, resultado de borrado, problema
  de integridad e informe de integridad, con uniones literales para región, estado de empleado,
  códigos de análisis, códigos de claves, códigos de referencias, objetivo de borrado, política
  de borrado y códigos de integridad.
- Una función estricta `parseEmployeeRow` para valores no confiables con problemas acumulados en
  un orden fijo, normalización de identificadores, comprobaciones de campos escalares,
  comprobaciones de opciones literales y comprobaciones de claves extra.
- Validación determinista de claves primarias de departamento y de empleado, claves primarias de
  asignación y la clave única compuesta `(employeeId, projectCode)`.
- Comprobaciones deterministas de claves foráneas para el departamento del empleado y el empleado
  de la asignación, además de la regla de presupuesto de departamento que exige que el total de
  salarios de los empleados no supere el presupuesto del departamento.
- Planificación determinista de borrado de un departamento o de un empleado con las políticas
  `restrict` y `cascade`, informando identificadores bloqueantes o identificadores eliminados y
  los conteos y las horas restantes.
- Una auditoría del registro que acumula problemas de claves, referencias y presupuesto en un
  orden fijo e informa siempre conteos, totales, cantidad de problemas y `ok`.
- Departamentos, empleados y asignaciones finitos de muestra, datos de prueba inválidos, una
  tabla de verificación, pruebas unitarias deterministas y evidencia escrita.

Fuera del alcance:

- Una base de datos real, analizador SQL, planificador de consultas, motor de almacenamiento,
  gestor de transacciones, reversión, control de concurrencia, bloqueo, nivel de aislamiento,
  herramienta de migración, ORM, estrategia de índices o esquema de producción. La biblioteca
  trabaja solo con arreglos sintéticos.
- Reglas, asesoría o decisiones reales de recursos humanos, nómina, salarios, grados,
  presupuesto, auditoría, contabilidad, impuestos, derecho, cumplimiento o regulación. Las filas
  y reglas son ejercicios aritméticos del curso con unidades sintéticas.
- Un backend, servidor de base de datos, cuentas, inicio de sesión, almacenamiento en servidor,
  sincronización en la nube, importación o exportación de archivos, correo, telemetría,
  analítica, un LLM, una clave de API, un SDK de proveedor o una CDN en tiempo de ejecución.
- Editar código del estudiante, compilar o ejecutar el código del estudiante en el navegador
  del curso (ADR 0014).
- Cumplimiento a prueba de manipulación o una afirmación de seguridad. C01 a C06 ya cubren una
  compuerta de proyecto final de solo comprobaciones; D05 reutiliza esa compuerta sin cambiarla.
- Cumplimiento real de bases de datos, auditoría, finanzas, derecho o regulación, certificación
  de accesibilidad o certificación de español. Las comprobaciones automáticas y la revisión del
  autor son evidencia, no certificación.

### Modelo y datos de muestra

Define estos tipos con campos readonly y uniones literales:

```ts
export type Region = 'north' | 'south' | 'east' | 'west';

export type EmployeeStatus = 'active' | 'probation';

export type Department = {
  readonly departmentId: string;
  readonly region: Region;
  readonly budgetUnits: number;
};

export type Employee = {
  readonly employeeId: string;
  readonly departmentId: string;
  readonly status: EmployeeStatus;
  readonly grade: number;
  readonly salaryUnits: number;
};

export type Assignment = {
  readonly assignmentId: string;
  readonly employeeId: string;
  readonly projectCode: string;
  readonly hoursUnits: number;
};
```

Un `Department` confiable tiene un `departmentId` que coincide con `/^DP-\d{3}$/`, una `Region`
válida y un `budgetUnits` entero de 100 a 2000. Un `Employee` confiable tiene un `employeeId` que
coincide con `/^EM-\d{3}$/`, un `departmentId` que coincide con `/^DP-\d{3}$/`, un
`EmployeeStatus` válido, un `grade` entero de 1 a 5 y un `salaryUnits` entero de 100 a 900. Una
`Assignment` confiable tiene un `assignmentId` que coincide con `/^AS-\d{3}$/`, un `employeeId`
que coincide con `/^EM-\d{3}$/`, un `projectCode` que coincide con `/^PR-\d{3}$/` y un
`hoursUnits` entero de 1 a 200. Las constantes confiables y los empleados analizados siguen estas
reglas de campos. Las listas confiables usadas como entradas tienen identificadores de
departamento, empleado y asignación únicos y pares `(employeeId, projectCode)` únicos; las reglas
de referencias y presupuesto las comprueban las funciones de la biblioteca. La entrada de
empleado no confiable pasa por `parseEmployeeRow`.

Define esta lista exacta de departamentos de muestra ficticios, lista de empleados de muestra y
lista de asignaciones de muestra:

```ts
export const SAMPLE_DEPARTMENTS: readonly Department[] = [
  { departmentId: 'DP-101', region: 'north', budgetUnits: 1200 },
  { departmentId: 'DP-102', region: 'south', budgetUnits: 800 },
  { departmentId: 'DP-103', region: 'north', budgetUnits: 800 },
  { departmentId: 'DP-104', region: 'west', budgetUnits: 600 },
];

export const SAMPLE_EMPLOYEES: readonly Employee[] = [
  {
    employeeId: 'EM-101',
    departmentId: 'DP-101',
    status: 'active',
    grade: 3,
    salaryUnits: 420,
  },
  {
    employeeId: 'EM-102',
    departmentId: 'DP-101',
    status: 'active',
    grade: 5,
    salaryUnits: 650,
  },
  {
    employeeId: 'EM-103',
    departmentId: 'DP-102',
    status: 'probation',
    grade: 2,
    salaryUnits: 350,
  },
  {
    employeeId: 'EM-104',
    departmentId: 'DP-103',
    status: 'active',
    grade: 4,
    salaryUnits: 560,
  },
  {
    employeeId: 'EM-105',
    departmentId: 'DP-102',
    status: 'probation',
    grade: 1,
    salaryUnits: 300,
  },
  {
    employeeId: 'EM-106',
    departmentId: 'DP-104',
    status: 'active',
    grade: 3,
    salaryUnits: 480,
  },
];

export const SAMPLE_ASSIGNMENTS: readonly Assignment[] = [
  { assignmentId: 'AS-101', employeeId: 'EM-101', projectCode: 'PR-201', hoursUnits: 40 },
  { assignmentId: 'AS-102', employeeId: 'EM-101', projectCode: 'PR-202', hoursUnits: 25 },
  { assignmentId: 'AS-103', employeeId: 'EM-102', projectCode: 'PR-201', hoursUnits: 60 },
  { assignmentId: 'AS-104', employeeId: 'EM-103', projectCode: 'PR-201', hoursUnits: 30 },
  { assignmentId: 'AS-105', employeeId: 'EM-103', projectCode: 'PR-202', hoursUnits: 20 },
  { assignmentId: 'AS-106', employeeId: 'EM-104', projectCode: 'PR-203', hoursUnits: 45 },
  { assignmentId: 'AS-107', employeeId: 'EM-105', projectCode: 'PR-201', hoursUnits: 15 },
];
```

Los departamentos de muestra usan los identificadores `DP-101` a `DP-104`, los empleados de
muestra usan los identificadores `EM-101` a `EM-106`, las asignaciones de muestra usan los
identificadores `AS-101` a `AS-107` y los códigos de proyecto `PR-201` a `PR-203`. Las tres
listas son filas sintéticas del curso y no se derivan de una organización, departamento,
persona, nómina, proyecto o base de datos real.

### Validación y normalización de la entrada de filas de empleado

Una fila de empleado entrante no es confiable. Define:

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
  | { readonly ok: true; readonly employee: Employee }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };

export function parseEmployeeRow(raw: unknown): ParseResult;
```

`parseEmployeeRow(raw)` nunca lanza una excepción por entrada incorrecta. Devuelve `ok: false`
con cada problema independiente y sin empleado parcial, u `ok: true` con un empleado normalizado
nuevo. Nunca muta `raw`. Sigue este orden exacto y estas reglas:

1. Si `raw` no es un objeto plano (prototipo `Object.prototype` o `null`; así que `null`, un
   arreglo, un primitivo, una función, una `Date`, un `Map` o una instancia de clase falla),
   devuelve un problema en la ruta `$` con el código `not-object` y detente.
2. Valida los campos escalares en este orden: `employeeId`, `departmentId`, `status`, `grade`,
   `salaryUnits`. Cada campo escalar produce como máximo un problema en la ruta `field`.
3. `employeeId`: si falta o es `undefined`, da `employeeId` (`missing-field`); un valor que no es
   cadena da `employeeId` (`invalid-type`); en otro caso recorta el espacio en blanco alrededor
   y convierte a mayúsculas. Si el valor normalizado no coincide con `/^EM-\d{3}$/`, da
   `employeeId` (`invalid-id`); en otro caso conserva el valor normalizado.
4. `departmentId`: si falta o es `undefined`, da `departmentId` (`missing-field`); un valor que
   no es cadena da `departmentId` (`invalid-type`); en otro caso recorta el espacio en blanco
   alrededor y convierte a mayúsculas. Si el valor normalizado no coincide con `/^DP-\d{3}$/`,
   da `departmentId` (`invalid-id`); en otro caso conserva el valor normalizado.
5. `status`: si falta o es `undefined`, da `status` (`missing-field`); un valor que no es cadena
   da `status` (`invalid-type`); una cadena distinta de `'active'` o `'probation'` da `status`
   (`invalid-option`); en otro caso conserva el valor. No recortes ni cambies mayúsculas o
   minúsculas.
6. `grade`: si falta o es `undefined`, da `grade` (`missing-field`); un valor que no es número o
   no es finito da `grade` (`invalid-type`); un número finito no entero da `grade`
   (`not-integer`); un valor menor que 1 o mayor que 5 da `grade` (`out-of-range`); en otro caso
   conserva el valor.
7. `salaryUnits`: si falta o es `undefined`, da `salaryUnits` (`missing-field`); un valor que no
   es número o no es finito da `salaryUnits` (`invalid-type`); un número finito no entero da
   `salaryUnits` (`not-integer`); un valor menor que 100 o mayor que 900 da `salaryUnits`
   (`out-of-range`); en otro caso conserva el valor.
8. Después de los campos escalares, las claves extra del objeto de nivel superior (claves
   distintas de `employeeId`, `departmentId`, `status`, `grade` y `salaryUnits`), dondequiera que
   aparezcan, dan `unknown-key` en el nombre de la clave en orden de cadena predeterminado de
   JavaScript ascendente (`sort()`), agregadas después de todos los problemas escalares.
9. Si existe algún problema, devuelve `ok: false` con cada problema en exactamente el orden
   anterior y sin empleado parcial. En otro caso devuelve `ok: true` y el nuevo `Employee`
   normalizado con `employeeId` y `departmentId` normalizados y `status`, `grade` y
   `salaryUnits` sin cambios. El resultado analizado no se muta y la entrada no se cambia.

Usa estos dos datos de prueba exactos en tus pruebas:

```ts
const RAW_VALID_EMPLOYEE = {
  employeeId: '  em-307 ',
  departmentId: ' dp-102 ',
  status: 'probation',
  grade: 2,
  salaryUnits: 375,
};

const RAW_INVALID_EMPLOYEE = {
  employeeId: '  ',
  departmentId: 'dept-9',
  status: 'paused',
  grade: 6,
  salaryUnits: 99.5,
  alpha: 1,
  zeta: 2,
};
```

`parseEmployeeRow(RAW_VALID_EMPLOYEE)` devuelve `ok: true` con identificador de empleado
`EM-307`, identificador de departamento `DP-102`, estado `probation`, grado `2` y salario `375`.
`parseEmployeeRow(RAW_INVALID_EMPLOYEE)` devuelve `ok: false` con estos siete problemas en este
orden exacto:

- `employeeId` (`invalid-id`)
- `departmentId` (`invalid-id`)
- `status` (`invalid-option`)
- `grade` (`out-of-range`)
- `salaryUnits` (`not-integer`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

### Claves primarias y claves únicas compuestas

Define estos tipos y función:

```ts
export type KeyCode = 'duplicate-primary-key' | 'duplicate-unique-key';

export type KeyIssue = {
  readonly path: string;
  readonly code: KeyCode;
};

export type KeyResult =
  | {
      readonly ok: true;
      readonly departmentCount: number;
      readonly employeeCount: number;
      readonly assignmentCount: number;
      readonly distinctAssignedEmployeeCount: number;
      readonly totalHoursUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly KeyIssue[] };

export function validateKeys(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): KeyResult;
```

La semántica es exacta:

- Procesa las tablas en el orden fijo departamentos, empleados, asignaciones, y recorre cada
  tabla en orden almacenado. Registra cada clave en su primera aparición aunque existan otros
  problemas.
- Para cada departamento en el índice `i`: si su `departmentId` ya apareció en un departamento
  anterior, agrega `{ path: 'departments[i].departmentId', code: 'duplicate-primary-key' }`; en
  otro caso registra ese `departmentId`.
- Para cada empleado en el índice `i`: si su `employeeId` ya apareció en un empleado anterior,
  agrega `{ path: 'employees[i].employeeId', code: 'duplicate-primary-key' }`; en otro caso
  registra ese `employeeId`.
- Para cada asignación en el índice `i`, primero comprueba su clave primaria: si su
  `assignmentId` ya apareció en una asignación anterior, agrega
  `{ path: 'assignments[i].assignmentId', code: 'duplicate-primary-key' }`; en otro caso registra
  ese `assignmentId`. Luego comprueba su clave única compuesta `(employeeId, projectCode)`: si el
  par ya apareció en una asignación anterior, agrega
  `{ path: 'assignments[i].employeeId+projectCode', code: 'duplicate-unique-key' }`; en otro caso
  registra ese par. Dentro de una fila, el problema de clave primaria va antes del problema de
  clave compuesta.
- Acumula cada problema independiente en exactamente ese orden: todos los problemas de clave
  primaria de departamentos, luego todos los de clave primaria de empleados, luego todos los
  problemas de asignaciones en orden almacenado.
- Si existe algún problema, devuelve `ok: false` con cada error en ese orden exacto y sin las
  propiedades `departmentCount`, `employeeCount`, `assignmentCount`,
  `distinctAssignedEmployeeCount` ni `totalHoursUnits`. No calcules ni devuelvas totales
  parciales.
- En otro caso devuelve `ok: true` con `departmentCount`, `employeeCount` y `assignmentCount`
  iguales a las longitudes de entrada, `distinctAssignedEmployeeCount` igual a la cantidad de
  valores `employeeId` distintos referenciados por asignaciones y `totalHoursUnits` igual a la
  suma de `hoursUnits` sobre las asignaciones en orden almacenado. Las listas vacías tienen éxito
  con conteos y totales cero.
- Nunca muta las entradas ni sus elementos.

Usa estos datos de prueba exactos de claves inválidas en tus pruebas:

```ts
const INVALID_KEY_DEPARTMENTS: readonly Department[] = [
  { departmentId: 'DP-201', region: 'north', budgetUnits: 800 },
  { departmentId: 'DP-202', region: 'south', budgetUnits: 700 },
  { departmentId: 'DP-201', region: 'east', budgetUnits: 600 },
];

const INVALID_KEY_EMPLOYEES: readonly Employee[] = [
  {
    employeeId: 'EM-201',
    departmentId: 'DP-201',
    status: 'active',
    grade: 2,
    salaryUnits: 400,
  },
  {
    employeeId: 'EM-201',
    departmentId: 'DP-202',
    status: 'probation',
    grade: 1,
    salaryUnits: 350,
  },
  {
    employeeId: 'EM-202',
    departmentId: 'DP-202',
    status: 'active',
    grade: 3,
    salaryUnits: 450,
  },
];

const INVALID_KEY_ASSIGNMENTS: readonly Assignment[] = [
  { assignmentId: 'AS-201', employeeId: 'EM-201', projectCode: 'PR-301', hoursUnits: 10 },
  { assignmentId: 'AS-201', employeeId: 'EM-202', projectCode: 'PR-302', hoursUnits: 12 },
  { assignmentId: 'AS-203', employeeId: 'EM-202', projectCode: 'PR-302', hoursUnits: 14 },
  { assignmentId: 'AS-204', employeeId: 'EM-201', projectCode: 'PR-301', hoursUnits: 16 },
];
```

`validateKeys(INVALID_KEY_DEPARTMENTS, INVALID_KEY_EMPLOYEES, INVALID_KEY_ASSIGNMENTS)`
devuelve `ok: false` con estos cinco problemas en este orden exacto:

- `departments[2].departmentId` (`duplicate-primary-key`)
- `employees[1].employeeId` (`duplicate-primary-key`)
- `assignments[1].assignmentId` (`duplicate-primary-key`)
- `assignments[2].employeeId+projectCode` (`duplicate-unique-key`)
- `assignments[3].employeeId+projectCode` (`duplicate-unique-key`)

Las filas de los datos de prueba de claves inválidas obedecen los límites de campos. Sus
problemas son solo problemas de claves. Para `SAMPLE_DEPARTMENTS`, `SAMPLE_EMPLOYEES` y
`SAMPLE_ASSIGNMENTS`, `validateKeys` devuelve `ok: true` con `departmentCount: 4`,
`employeeCount: 6`, `assignmentCount: 7`, `distinctAssignedEmployeeCount: 5` y
`totalHoursUnits: 235`.

### Claves foráneas y comprobaciones de presupuesto de departamento

Define estos tipos y función:

```ts
export type ReferenceCode =
  | 'unknown-department'
  | 'unknown-employee'
  | 'department-over-budget';

export type ReferenceIssue = {
  readonly path: string;
  readonly code: ReferenceCode;
};

export type ReferenceResult =
  | {
      readonly ok: true;
      readonly departmentCount: number;
      readonly employeeCount: number;
      readonly assignedEmployeeCount: number;
      readonly totalSalaryUnits: number;
      readonly totalBudgetUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly ReferenceIssue[] };

export function checkReferences(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): ReferenceResult;
```

La semántica es exacta:

- Acumula cada problema independiente en este orden exacto:
  1. Recorre los empleados en orden almacenado. Si `employee.departmentId` no está en el conjunto
     de valores `departmentId` de `departments`, agrega
     `{ path: 'employees[i].departmentId', code: 'unknown-department' }`.
  2. Recorre las asignaciones en orden almacenado. Si `assignment.employeeId` no está en el
     conjunto de valores `employeeId` de `employees`, agrega
     `{ path: 'assignments[i].employeeId', code: 'unknown-employee' }`.
  3. Recorre los departamentos en orden almacenado. Calcula `salaryTotal` como la suma de
     `salaryUnits` de todos los empleados cuyo `departmentId` es igual al `departmentId` de ese
     departamento, en orden almacenado. Si `salaryTotal > budgetUnits`, agrega
     `{ path: 'departments[i].departmentId', code: 'department-over-budget' }`. Los valores
     iguales se permiten; solo un total de salarios estrictamente mayor es un problema. Se agrega
     un problema por fila de departamento aunque varios empleados contribuyan al exceso.
- Si existe algún problema, devuelve `ok: false` con cada error en ese orden exacto y sin las
  propiedades `departmentCount`, `employeeCount`, `assignedEmployeeCount`, `totalSalaryUnits`
  ni `totalBudgetUnits`. No calcules ni devuelvas totales parciales.
- En otro caso devuelve `ok: true` con `departmentCount` igual a `departments.length`,
  `employeeCount` igual a `employees.length`, `assignedEmployeeCount` igual a la cantidad de
  valores `employeeId` distintos referenciados por asignaciones, `totalSalaryUnits` igual a la
  suma de todos los `salaryUnits` de empleados y `totalBudgetUnits` igual a la suma de todos los
  `budgetUnits` de departamentos. Las listas vacías tienen éxito con conteos y totales cero.
- Nunca muta las entradas ni sus elementos.

Usa estos datos de prueba exactos de referencias inválidas en tus pruebas:

```ts
const INVALID_REFERENCE_DEPARTMENTS: readonly Department[] = [
  { departmentId: 'DP-301', region: 'north', budgetUnits: 500 },
  { departmentId: 'DP-302', region: 'south', budgetUnits: 300 },
  { departmentId: 'DP-303', region: 'west', budgetUnits: 700 },
];

const INVALID_REFERENCE_EMPLOYEES: readonly Employee[] = [
  {
    employeeId: 'EM-301',
    departmentId: 'DP-301',
    status: 'active',
    grade: 2,
    salaryUnits: 400,
  },
  {
    employeeId: 'EM-302',
    departmentId: 'DP-301',
    status: 'active',
    grade: 3,
    salaryUnits: 450,
  },
  {
    employeeId: 'EM-303',
    departmentId: 'DP-999',
    status: 'probation',
    grade: 1,
    salaryUnits: 300,
  },
  {
    employeeId: 'EM-304',
    departmentId: 'DP-302',
    status: 'active',
    grade: 4,
    salaryUnits: 350,
  },
  {
    employeeId: 'EM-305',
    departmentId: 'DP-302',
    status: 'active',
    grade: 2,
    salaryUnits: 250,
  },
];

const INVALID_REFERENCE_ASSIGNMENTS: readonly Assignment[] = [
  { assignmentId: 'AS-301', employeeId: 'EM-301', projectCode: 'PR-401', hoursUnits: 20 },
  { assignmentId: 'AS-302', employeeId: 'EM-999', projectCode: 'PR-402', hoursUnits: 10 },
  { assignmentId: 'AS-303', employeeId: 'EM-301', projectCode: 'PR-403', hoursUnits: 30 },
  { assignmentId: 'AS-304', employeeId: 'EM-998', projectCode: 'PR-404', hoursUnits: 15 },
];
```

Llama a `checkReferences` con `INVALID_REFERENCE_DEPARTMENTS`, `INVALID_REFERENCE_EMPLOYEES`
e `INVALID_REFERENCE_ASSIGNMENTS`; devuelve `ok: false` con estos cinco problemas en este orden
exacto:

- `employees[2].departmentId` (`unknown-department`): `EM-303` apunta a `DP-999`.
- `assignments[1].employeeId` (`unknown-employee`): `AS-302` apunta a `EM-999`.
- `assignments[3].employeeId` (`unknown-employee`): `AS-304` apunta a `EM-998`.
- `departments[0].departmentId` (`department-over-budget`): `DP-301` tiene salarios
  `400+450=850`, por encima de su presupuesto `500`.
- `departments[1].departmentId` (`department-over-budget`): `DP-302` tiene salarios
  `350+250=600`, por encima de su presupuesto `300`.

`DP-303` no tiene empleados coincidentes, así que su total de salarios es `0` y no tiene
problema. Para `SAMPLE_DEPARTMENTS`, `SAMPLE_EMPLOYEES` y `SAMPLE_ASSIGNMENTS`,
`checkReferences` devuelve `ok: true` con `departmentCount: 4`, `employeeCount: 6`,
`assignedEmployeeCount: 5`, `totalSalaryUnits: 2760` y `totalBudgetUnits: 3400`. Los totales de
salarios por departamento son `1070 <= 1200`, `650 <= 800`, `560 <= 800` y `480 <= 600`.

### Planes de borrado referencial

Define estos tipos y función:

```ts
export type DeleteTarget = 'department' | 'employee';
export type DeletePolicy = 'restrict' | 'cascade';

export type DeletePlan = {
  readonly target: DeleteTarget;
  readonly targetId: string;
  readonly policy: DeletePolicy;
  readonly deletedDepartmentIds: readonly string[];
  readonly deletedEmployeeIds: readonly string[];
  readonly deletedAssignmentIds: readonly string[];
  readonly remainingDepartmentCount: number;
  readonly remainingEmployeeCount: number;
  readonly remainingAssignmentCount: number;
  readonly remainingHoursUnits: number;
};

export type DeleteResult =
  | { readonly ok: true; readonly plan: DeletePlan }
  | {
      readonly ok: false;
      readonly code: 'target-not-found' | 'delete-restricted';
      readonly blockingIds: readonly string[];
    };

export function planDelete(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
  target: DeleteTarget,
  targetId: string,
  policy: DeletePolicy,
): DeleteResult;
```

Usa un `switch` exhaustivo con una rama predeterminada `assertNever(value: never): never` sobre
`DeleteTarget` donde se use un switch. No uses conversiones no comprobadas ni respaldos
silenciosos. La semántica es exacta:

- Busca la fila objetivo en orden almacenado. Para el objetivo `department`, compara
  `department.departmentId === targetId`; para el objetivo `employee`, compara
  `employee.employeeId === targetId`. Si no existe fila objetivo, devuelve
  `{ ok: false, code: 'target-not-found', blockingIds: [] }`.
- Determina los dependientes:
  - Para un objetivo de departamento, `dependentEmployees` son los empleados cuyo
    `departmentId` es igual a `targetId`, en orden almacenado. `dependentAssignments` son las
    asignaciones cuyo `employeeId` es uno de esos identificadores de empleados dependientes, en
    orden almacenado.
  - Para un objetivo de empleado, no hay empleados dependientes. `dependentAssignments` son las
    asignaciones cuyo `employeeId` es igual a `targetId`, en orden almacenado.
- Construye `blockingIds`: para un objetivo de departamento, los identificadores de empleados
  dependientes en orden almacenado seguidos de los identificadores de asignaciones dependientes
  en orden almacenado; para un objetivo de empleado, los identificadores de asignaciones
  dependientes en orden almacenado.
- Si `policy` es `'restrict'` y `blockingIds` no está vacío, devuelve
  `{ ok: false, code: 'delete-restricted', blockingIds }` y no elimina nada. Si `policy` es
  `'restrict'` y `blockingIds` está vacío, continúa y elimina solo la fila objetivo. Si `policy`
  es `'cascade'`, continúa y elimina la fila objetivo junto con todos los dependientes.
- Al tener éxito, devuelve `ok: true` con un nuevo `DeletePlan` que contiene:
  - `target`, `targetId` y `policy` copiados de los argumentos.
  - `deletedDepartmentIds`: `[targetId]` para un objetivo de departamento o `[]` para un
    objetivo de empleado.
  - `deletedEmployeeIds`: `[targetId]` para un objetivo de empleado o los identificadores de
    empleados dependientes en orden almacenado para un objetivo de departamento.
  - `deletedAssignmentIds`: los identificadores de asignaciones dependientes en orden
    almacenado.
  - `remainingDepartmentCount`, `remainingEmployeeCount` y `remainingAssignmentCount`: las
    longitudes de las listas de entrada menos las longitudes de las listas de identificadores
    eliminados correspondientes.
  - `remainingHoursUnits`: la suma de `hoursUnits` sobre las asignaciones cuyo `assignmentId` no
    está en `deletedAssignmentIds`, en orden almacenado. Las entradas confiables tienen
    identificadores de asignación únicos.
- Nunca muta `departments`, `employees`, `assignments` ni sus elementos.

Para el registro de muestra, borrar el departamento `DP-102` con `restrict` devuelve `ok: false`,
código `delete-restricted` y `blockingIds` `['EM-103', 'EM-105', 'AS-104', 'AS-105', 'AS-107']`.
Los empleados dependientes son `EM-103` y `EM-105`; sus asignaciones dependientes
son `AS-104`, `AS-105` y `AS-107`, así que la lista bloqueante tiene cinco identificadores.
Borrar `DP-102` con `cascade` tiene éxito con `deletedDepartmentIds: ['DP-102']`,
`deletedEmployeeIds: ['EM-103', 'EM-105']`,
`deletedAssignmentIds: ['AS-104', 'AS-105', 'AS-107']`, `remainingDepartmentCount: 3`,
`remainingEmployeeCount: 4`, `remainingAssignmentCount: 4` y `remainingHoursUnits: 170` porque
las asignaciones restantes son `AS-101` (`40`), `AS-102` (`25`), `AS-103` (`60`) y `AS-106`
(`45`), y `40+25+60+45=170`. Borrar el empleado `EM-103` con `restrict` devuelve
`blockingIds: ['AS-104', 'AS-105']`; con `cascade` elimina `EM-103`, `AS-104` y `AS-105` y deja
`185` horas. El empleado `EM-106` no tiene asignaciones, así que cualquiera de las dos políticas
elimina solo `EM-106` y deja `235` horas.

### Auditoría del registro

Define estos tipos y función:

```ts
export type IntegrityCode =
  | 'duplicate-primary-key'
  | 'duplicate-unique-key'
  | 'unknown-department'
  | 'unknown-employee'
  | 'department-over-budget';

export type IntegrityIssue = {
  readonly path: string;
  readonly code: IntegrityCode;
};

export type IntegrityReport = {
  readonly ok: boolean;
  readonly departmentCount: number;
  readonly employeeCount: number;
  readonly assignmentCount: number;
  readonly totalBudgetUnits: number;
  readonly totalSalaryUnits: number;
  readonly totalHoursUnits: number;
  readonly issueCount: number;
  readonly issues: readonly IntegrityIssue[];
};

export function auditRegistry(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): IntegrityReport;
```

La semántica es exacta:

- Acumula cada problema independiente en este orden exacto:
  1. Todos los problemas de claves en el mismo orden que `validateKeys`: duplicados de clave
     primaria de departamentos en orden almacenado, luego duplicados de clave primaria de
     empleados en orden almacenado, luego problemas de asignaciones en orden almacenado con el
     problema de clave primaria de cada fila antes de su problema de clave compuesta.
  2. Problemas `unknown-department` para empleados en orden almacenado, luego problemas
     `unknown-employee` para asignaciones en orden almacenado, usando las mismas reglas que
     `checkReferences`.
  3. Problemas `department-over-budget` para departamentos en orden almacenado, usando la misma
     regla que `checkReferences`: un problema por fila de departamento cuando la suma de
     `salaryUnits` de todos los empleados cuyo `departmentId` coincide con ese departamento es
     estrictamente mayor que `budgetUnits`. Cuenta cada fila de empleado coincidente en orden
     almacenado, incluido un empleado cuyo `employeeId` está duplicado; los empleados con un
     departamento desconocido no contribuyen a ningún departamento.
- Devuelve siempre un nuevo `IntegrityReport`, aunque existan problemas. Contiene:
  - `ok`: `true` cuando `issues.length === 0`; en otro caso `false`.
  - `departmentCount`, `employeeCount` y `assignmentCount`: las longitudes de las listas de
    entrada.
  - `totalBudgetUnits`: suma de todos los `budgetUnits` de departamentos.
  - `totalSalaryUnits`: suma de todos los `salaryUnits` de empleados.
  - `totalHoursUnits`: suma de todos los `hoursUnits` de asignaciones.
  - `issueCount`: `issues.length`.
  - `issues`: los problemas acumulados en orden exacto.
- Nunca muta las entradas ni sus elementos.

Usa estos datos de prueba exactos de registro inválido en tus pruebas:

```ts
const INVALID_REGISTRY_DEPARTMENTS: readonly Department[] = [
  { departmentId: 'DP-401', region: 'north', budgetUnits: 500 },
  { departmentId: 'DP-402', region: 'south', budgetUnits: 300 },
  { departmentId: 'DP-403', region: 'west', budgetUnits: 700 },
];

const INVALID_REGISTRY_EMPLOYEES: readonly Employee[] = [
  {
    employeeId: 'EM-401',
    departmentId: 'DP-401',
    status: 'active',
    grade: 2,
    salaryUnits: 400,
  },
  {
    employeeId: 'EM-402',
    departmentId: 'DP-402',
    status: 'active',
    grade: 3,
    salaryUnits: 450,
  },
  {
    employeeId: 'EM-403',
    departmentId: 'DP-999',
    status: 'probation',
    grade: 1,
    salaryUnits: 300,
  },
  {
    employeeId: 'EM-401',
    departmentId: 'DP-402',
    status: 'probation',
    grade: 1,
    salaryUnits: 100,
  },
];

const INVALID_REGISTRY_ASSIGNMENTS: readonly Assignment[] = [
  { assignmentId: 'AS-401', employeeId: 'EM-401', projectCode: 'PR-501', hoursUnits: 10 },
  { assignmentId: 'AS-402', employeeId: 'EM-402', projectCode: 'PR-502', hoursUnits: 20 },
  { assignmentId: 'AS-402', employeeId: 'EM-403', projectCode: 'PR-503', hoursUnits: 30 },
  { assignmentId: 'AS-404', employeeId: 'EM-403', projectCode: 'PR-503', hoursUnits: 40 },
  { assignmentId: 'AS-405', employeeId: 'EM-999', projectCode: 'PR-505', hoursUnits: 50 },
];
```

Llama a `auditRegistry` con `INVALID_REGISTRY_DEPARTMENTS`, `INVALID_REGISTRY_EMPLOYEES` e
`INVALID_REGISTRY_ASSIGNMENTS`; devuelve `ok: false` con `departmentCount: 3`, `employeeCount: 4`,
`assignmentCount: 5`, `totalBudgetUnits: 1500`, `totalSalaryUnits: 1250`,
`totalHoursUnits: 150`, `issueCount: 6` y estos problemas en este orden exacto:

- `employees[3].employeeId` (`duplicate-primary-key`)
- `assignments[2].assignmentId` (`duplicate-primary-key`)
- `assignments[3].employeeId+projectCode` (`duplicate-unique-key`)
- `employees[2].departmentId` (`unknown-department`)
- `assignments[4].employeeId` (`unknown-employee`)
- `departments[1].departmentId` (`department-over-budget`)

El problema de presupuesto viene de `DP-402`: los empleados `EM-402` (`450`) y la fila
duplicada `EM-401` (`100`) coinciden con `DP-402`, así que `450+100=550` supera el presupuesto
`300`. `DP-401` tiene solo `400` en salarios frente a un presupuesto `500`, y `DP-403` no tiene
empleados coincidentes. Para `SAMPLE_DEPARTMENTS`, `SAMPLE_EMPLOYEES` y `SAMPLE_ASSIGNMENTS`,
`auditRegistry` devuelve `ok: true`, conteos `4`, `6` y `7`, totales `3400`, `2760` y `235`,
`issueCount: 0` e `issues: []`.

### API requerida y diseño de archivos

La biblioteca debe exportar al menos estos nombres con los tipos y firmas declarados. La
división de archivos es tu elección; se recomienda una división pequeña por responsabilidad.
Mantén el módulo puro y libre de React, APIs del navegador, almacenamiento, red, reloj y
llamadas aleatorias.

```ts
export type Region = 'north' | 'south' | 'east' | 'west';
export type EmployeeStatus = 'active' | 'probation';
export type Department = {
  readonly departmentId: string;
  readonly region: Region;
  readonly budgetUnits: number;
};
export type Employee = {
  readonly employeeId: string;
  readonly departmentId: string;
  readonly status: EmployeeStatus;
  readonly grade: number;
  readonly salaryUnits: number;
};
export type Assignment = {
  readonly assignmentId: string;
  readonly employeeId: string;
  readonly projectCode: string;
  readonly hoursUnits: number;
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
  | { readonly ok: true; readonly employee: Employee }
  | { readonly ok: false; readonly errors: readonly ParseIssue[] };
export type KeyCode = 'duplicate-primary-key' | 'duplicate-unique-key';
export type KeyIssue = {
  readonly path: string;
  readonly code: KeyCode;
};
export type KeyResult =
  | {
      readonly ok: true;
      readonly departmentCount: number;
      readonly employeeCount: number;
      readonly assignmentCount: number;
      readonly distinctAssignedEmployeeCount: number;
      readonly totalHoursUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly KeyIssue[] };
export type ReferenceCode =
  | 'unknown-department'
  | 'unknown-employee'
  | 'department-over-budget';
export type ReferenceIssue = {
  readonly path: string;
  readonly code: ReferenceCode;
};
export type ReferenceResult =
  | {
      readonly ok: true;
      readonly departmentCount: number;
      readonly employeeCount: number;
      readonly assignedEmployeeCount: number;
      readonly totalSalaryUnits: number;
      readonly totalBudgetUnits: number;
    }
  | { readonly ok: false; readonly errors: readonly ReferenceIssue[] };
export type DeleteTarget = 'department' | 'employee';
export type DeletePolicy = 'restrict' | 'cascade';
export type DeletePlan = {
  readonly target: DeleteTarget;
  readonly targetId: string;
  readonly policy: DeletePolicy;
  readonly deletedDepartmentIds: readonly string[];
  readonly deletedEmployeeIds: readonly string[];
  readonly deletedAssignmentIds: readonly string[];
  readonly remainingDepartmentCount: number;
  readonly remainingEmployeeCount: number;
  readonly remainingAssignmentCount: number;
  readonly remainingHoursUnits: number;
};
export type DeleteResult =
  | { readonly ok: true; readonly plan: DeletePlan }
  | {
      readonly ok: false;
      readonly code: 'target-not-found' | 'delete-restricted';
      readonly blockingIds: readonly string[];
    };
export type IntegrityCode =
  | 'duplicate-primary-key'
  | 'duplicate-unique-key'
  | 'unknown-department'
  | 'unknown-employee'
  | 'department-over-budget';
export type IntegrityIssue = {
  readonly path: string;
  readonly code: IntegrityCode;
};
export type IntegrityReport = {
  readonly ok: boolean;
  readonly departmentCount: number;
  readonly employeeCount: number;
  readonly assignmentCount: number;
  readonly totalBudgetUnits: number;
  readonly totalSalaryUnits: number;
  readonly totalHoursUnits: number;
  readonly issueCount: number;
  readonly issues: readonly IntegrityIssue[];
};
export const SAMPLE_DEPARTMENTS: readonly Department[];
export const SAMPLE_EMPLOYEES: readonly Employee[];
export const SAMPLE_ASSIGNMENTS: readonly Assignment[];
export function parseEmployeeRow(raw: unknown): ParseResult;
export function validateKeys(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): KeyResult;
export function checkReferences(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): ReferenceResult;
export function planDelete(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
  target: DeleteTarget,
  targetId: string,
  policy: DeletePolicy,
): DeleteResult;
export function auditRegistry(
  departments: readonly Department[],
  employees: readonly Employee[],
  assignments: readonly Assignment[],
): IntegrityReport;
```

### Derivaciones de muestra

| Comprobación | Valor | Derivación |
|---|---|---|
| Cantidad de empleados de muestra | `6` | `SAMPLE_EMPLOYEES` tiene seis filas, `EM-101` a `EM-106`. |
| Cantidad de problemas de empleado inválido | `7` | `RAW_INVALID_EMPLOYEE` da `employeeId` (`invalid-id`), `departmentId` (`invalid-id`), `status` (`invalid-option`), `grade` (`out-of-range`), `salaryUnits` (`not-integer`), `alpha` (`unknown-key`) y `zeta` (`unknown-key`). |
| Cantidad de asignaciones de muestra | `7` | `SAMPLE_ASSIGNMENTS` tiene siete filas, `AS-101` a `AS-107`. |
| Cantidad de problemas de claves inválidas | `5` | `INVALID_KEY_*` da `departments[2].departmentId` (`duplicate-primary-key`), `employees[1].employeeId` (`duplicate-primary-key`), `assignments[1].assignmentId` (`duplicate-primary-key`), `assignments[2].employeeId+projectCode` (`duplicate-unique-key`) y `assignments[3].employeeId+projectCode` (`duplicate-unique-key`). |
| Cantidad de departamentos de muestra | `4` | `SAMPLE_DEPARTMENTS` tiene cuatro filas, `DP-101` a `DP-104`. |
| Cantidad de problemas de referencias | `5` | `INVALID_REFERENCE_*` da `employees[2].departmentId` (`unknown-department`), `assignments[1].employeeId` (`unknown-employee`), `assignments[3].employeeId` (`unknown-employee`), `departments[0].departmentId` (`department-over-budget`) y `departments[1].departmentId` (`department-over-budget`). |
| Cantidad de identificadores bloqueantes en restrict | `5` | Borrar `DP-102` con `restrict` bloquea en los empleados `EM-103`, `EM-105` y las asignaciones `AS-104`, `AS-105`, `AS-107`, así que `2+3=5`. |
| Unidades de horas restantes en cascade | `170` | Borrar `DP-102` con `cascade` elimina `AS-104`, `AS-105` y `AS-107`; las horas restantes son `40+25+60+45=170`. |
| Unidades totales de horas de muestra | `235` | Las horas de asignaciones de muestra son `40+25+60+30+20+45+15=235`. |
| Cantidad de problemas de auditoría | `6` | `INVALID_REGISTRY_*` da `employees[3].employeeId` (`duplicate-primary-key`), `assignments[2].assignmentId` (`duplicate-primary-key`), `assignments[3].employeeId+projectCode` (`duplicate-unique-key`), `employees[2].departmentId` (`unknown-department`), `assignments[4].employeeId` (`unknown-employee`) y `departments[1].departmentId` (`department-over-budget`). |

El registro de muestra no tiene problemas de integridad. Los datos de prueba inválidos son filas
válidas en sus campos cuyos problemas son reglas de claves, referencias, presupuesto o auditoría,
según se indica en cada sección.

### Verificación y límites honestos

Usa el compilador fijado TypeScript 7.0.2 con `strict` habilitado y Node.js de la línea base del
curso. Ejecuta `npx tsc --noEmit`, luego tu comando de pruebas en tu propia terminal o editor.
Registra cada comando real y su código de salida. Las pruebas deben cubrir:

- Modelo y datos de muestra: campos readonly, uniones literales, identificadores únicos, rangos
  válidos, filas de muestra exactas, conteos totales, horas totales y límites de llamadas
  confiables.
- Entrada de empleados: cada código de análisis, orden escalar, normalización de identificadores,
  coincidencia exacta de opciones, cada regla de campo escalar y de tipo, valores límite, claves
  extra en cualquier lugar en orden alfabético, rechazo de valores que no son objetos planos, sin
  empleado parcial, sin excepción por entrada incorrecta y sin mutación de entrada cruda
  congelada.
- Claves: claves primarias duplicadas para cada tabla, orden de la clave única compuesta,
  registro de primeras apariciones entre tipos de clave, listas vacías, orden de fallos, sin
  conteos ni totales parciales al fallar, conteos y totales correctos al tener éxito y entradas
  congeladas.
- Referencias y presupuestos: departamentos desconocidos en orden de empleados, empleados
  desconocidos en orden de asignaciones, sumas de salarios por departamento, regla de
  presupuesto estrictamente mayor, éxito con presupuesto igual, orden de fallos, sin totales
  parciales al fallar, conteos y totales correctos al tener éxito y entradas congeladas.
- Planes de borrado: ambos objetivos y ambas políticas, switch exhaustivo con `assertNever`,
  objetivo inexistente, orden bloqueante de restrict, éxito de restrict sin dependientes,
  identificadores eliminados de cascade, conteos y horas restantes, sin mutación y entradas
  congeladas.
- Auditoría y evidencia: cada problema de clave, referencia y presupuesto en orden exacto,
  totales en éxito y fallo, `ok`, `issueCount`, listas vacías, llamadas repetidas deterministas,
  las diez respuestas exactas derivadas en pruebas y evidencia que registra archivos, decisiones
  de diseño, comandos, códigos de salida, derivaciones y límites.

El compilador comprueba los tipos declarados. No demuestra que una función sea pura para toda
entrada ni que cada prueba cubra cada valor. Cada departamento, empleado, asignación,
presupuesto, salario, grado, hora y unidad es sintético y se aplica solo a la muestra. D05 es un
ejercicio determinista del curso; no toma ni ofrece decisiones ni asesoría reales de bases de
datos, recursos humanos, nómina, presupuesto, auditoría, contabilidad, finanzas, derecho ni
cumplimiento, y no describe ni valida un producto o esquema de base de datos real. La aplicación
del curso no compila ni ejecuta el código fuente de tu proyecto (ADR 0014). La compuerta de solo
comprobaciones del curso comprueba tus respuestas exactas, cinco campos de evidencia por parte y
notas; no verifica tu código de biblioteca ni tus pruebas por ti. Las comprobaciones automáticas
y la revisión del autor no son revisión humana, certificación de español ni cumplimiento
regulatorio.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Los tipos, constantes y API requeridos existen con campos readonly, uniones literales y sin `any`, conversiones de tipo no comprobadas ni errores suprimidos inesperados. |
| AC-02 | `SAMPLE_DEPARTMENTS`, `SAMPLE_EMPLOYEES` y `SAMPLE_ASSIGNMENTS` coinciden exactamente con el brief con identificadores únicos válidos; las funciones leen campos y nunca fijan valores de muestra. |
| AC-03 | `parseEmployeeRow` rechaza valores que no son objetos planos, valida los campos escalares en el orden indicado con como máximo un problema por campo escalar, normaliza ambos identificadores, compara `status` de forma exacta, acumula cada problema independiente, nunca lanza una excepción por entrada incorrecta y no devuelve un empleado parcial. |
| AC-04 | `parseEmployeeRow` aplica cada regla de tipo, entero, opción, identificador y rango, agrega al final los problemas de claves extra de nivel superior ordenados, aplica los límites de identificadores y devuelve un empleado normalizado nuevo sin mutación. |
| AC-05 | `validateKeys` informa claves primarias duplicadas de departamento, empleado y asignación y pares `(employeeId, projectCode)` duplicados de asignación en el orden indicado, registra primeras apariciones entre tipos de clave, no devuelve conteos ni totales parciales al fallar, devuelve conteos exactos, empleados asignados distintos y horas totales al tener éxito y maneja entradas vacías y congeladas. |
| AC-06 | `checkReferences` informa departamentos desconocidos en orden de empleados, empleados desconocidos en orden de asignaciones y problemas de presupuesto de departamento en orden de departamentos con comparación estrictamente mayor, no devuelve totales parciales al fallar, devuelve conteos y totales exactos al tener éxito y nunca muta las entradas. |
| AC-07 | `planDelete` usa un `switch` exhaustivo con `assertNever` sobre `DeleteTarget`, maneja ambos objetivos y ambas políticas, informa `target-not-found` e identificadores bloqueantes de restrict en el orden indicado, devuelve identificadores eliminados, conteos y horas restantes exactos al tener éxito y nunca muta las entradas. |
| AC-08 | `auditRegistry` acumula cada problema de clave, referencia y presupuesto en el orden indicado, devuelve siempre `ok`, conteos, totales, `issueCount` y problemas, calcula totales en éxito y fallo y nunca muta las entradas. |
| AC-09 | Pruebas deterministas derivan cada valor de muestra, incluidas las diez respuestas exactas con aritmética intermedia y razonamiento por fila. |
| AC-10 | Las pruebas cubren cada código de análisis, cada tipo de clave, regla de referencia y presupuesto, valores límite, listas vacías, claves extra ordenadas, claves primarias y compuestas duplicadas, planes restrict y cascade, objetivos inexistentes, entradas congeladas, llamadas repetidas y las diez respuestas. |
| AC-11 | Todas las funciones son puras: sin React, navegador, almacenamiento, red, reloj, llamada a `Math.random`, `eval`, `new Function` ni código fuente generado; llamadas repetidas con entradas iguales dan resultados iguales; la biblioteca se mantiene dentro del alcance de D05 sin afirmaciones reales de base de datos ni cumplimiento. |
| AC-12 | La API requerida compila con las firmas declaradas; cada uno de los cinco campos de evidencia por parte no está en blanco; las notas del proyecto final caben dentro del límite de 2.000 caracteres; la evidencia enumera archivos, comandos, códigos de salida, decisiones de diseño, todas las derivaciones de muestra y límites, etiqueta todos los datos y reglas como ficticios con fuente y fecha anteriores, y no afirma cumplimiento real de bases de datos, auditoría, derecho, finanzas ni regulación, revisión humana ni certificación de español. |
