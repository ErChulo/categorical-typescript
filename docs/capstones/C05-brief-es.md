# C05 — Motor configurable de reglas de negocio de Larkspur (ficticio)

Estado: enunciado de piloto revisado, 2026-12-18. La evaluación de cinco partes está
registrada como `reviewed` en `apps/web/src/content/capstone-assessments.json`. El registro de
revisión y los límites están en [`C05-review.md`](C05-review.md). Inglés:
[`C05-brief-en.md`](C05-brief-en.md).

## Aviso de dominio ficticio

Todos los registros de casos, identificadores de reglas, prioridades, umbrales, efectos,
valores, números, fechas y reglas de este enunciado son sintéticos. Las reglas son **reglas
ficticias del curso Categorical TypeScript C05**, escritas el 2026-12-18. No son reglas de
pensiones, siniestros, suscripción, facturación, impuestos, legales, contables ni de
administración de planes. No se describe ni se cita ningún plan, póliza, tabla, estatuto,
reglamento, empleador ni registro real de casos. Las unidades anuales y las unidades de valor
presente son unidades ficticias del curso, no dinero. Los identificadores de reglas y el
conjunto de reglas son ejemplos sintéticos, no un lenguaje de reglas ni un producto comercial
real. Este enunciado en español está emparejado con el enunciado en inglés de
[`C05-brief-en.md`](C05-brief-en.md); ambos son para el estudiante y deben conservar el mismo
significado.

## Enunciado del proyecto

### Título

C05 — Motor configurable de reglas de negocio de Larkspur (ficticio)

### Situación

La oficina ficticia del plan Larkspur cambia a menudo sus reglas de ajuste de pensiones. Cada
cambio modifica hoy el código dentro de varias funciones, así que quien revisa no puede ver
todo el conjunto de reglas en un solo lugar y dos copias pueden discrepar. La oficina necesita
un motor TypeScript puro y pequeño que lea las reglas como datos, evalúe condiciones
explícitas sin una rama oculta, ordene las reglas coincidentes de forma determinista y
registre cada efecto que aplica. Las reglas son solo datos: el motor nunca usa `eval`,
`new Function`, código generado ni nombres de propiedades dinámicos para ejecutarlas.

Construyes una biblioteca pura que recibe un conjunto de reglas confiable y hechos confiables
de un caso, evalúa condiciones, selecciona las reglas habilitadas que coinciden en orden de
prioridad, aplica efectos enteros exactos con los suelos indicados y devuelve una traza de cada
decisión. El espacio de trabajo de la aplicación solo guarda tu código y tus notas; ejecutas
TypeScript en tu propia terminal o editor. C04 es el proyecto final previo: C05 toma hechos
confiables del caso asignados desde un resultado de valoración de C04 y su registro de
participante, además de un conjunto de reglas confiable. La asignación lee `participantId`
como `caseId`, la etiqueta `tag` del resultado como `retirementTag`, `serviceMonths` del
participante como `serviceMonths`, y `annualUnits` y `presentValueUnits` del resultado como los
mismos campos (usa 0 para `not-eligible`, cuyo resultado no tiene esos campos). `dependentCount`
es una entrada sintética confiable adicional del caso de prueba, no un campo de valoración de
C04. C05 no define un conversor de C04 y no valida entradas no confiables, no clasifica la
jubilación, no calcula unidades acumuladas ni calcula valores presentes.

### Alcance

Dentro del alcance:

- Hechos de caso confiables y de solo lectura con una `RetirementTag` de C04, un identificador
  canónico de caso, meses enteros de servicio, unidades anuales, unidades de valor presente y
  número de dependientes.
- Una configuración confiable de conjunto de reglas: reglas de solo lectura con un
  identificador único, prioridad entera no negativa, indicador de habilitación, condición
  etiquetada y efecto etiquetado.
- Condiciones etiquetadas con etiquetas exactas, comparaciones numéricas inclusivas,
  combinadores `all`, `any` y `not`, y coincidencia exhaustiva sobre cada variante de condición
  y de efecto.
- Selección determinista de reglas habilitadas que coinciden por prioridad ascendente y luego
  por identificador ascendente en el orden de texto predeterminado de JavaScript.
- Efectos enteros exactos con un solo paso de suelo indicado para el escalado, una traza
  completa de decisiones y motivos de revisión ordenados.
- Derivaciones finitas de los ejemplos, una tabla de verificación, pruebas deterministas y
  evidencia escrita.

Fuera del alcance:

- Analizar, validar o reparar JSON, formularios de usuario o archivos de reglas no confiables.
  El conjunto de reglas y los hechos del caso son configuración confiable con los invariantes
  de este enunciado.
- Evaluar expresiones arbitrarias, rutas de propiedades, expresiones regulares, guiones,
  reglas JSON con claves dinámicas, `eval`, `new Function` ni código generado.
- Reglas, tasas, límites o decisiones reales de pensiones, siniestros, suscripción,
  facturación, impuestos, legales, contables o de administración de planes.
- Dinero, moneda, unidades fraccionarias o redondeo más allá del único suelo entero indicado.
- Fórmulas de valoración de C04 (C04), una aplicación actuarial completa sin conexión (C06),
  persistencia, React, API del navegador, fechas, relojes, red ni aleatoriedad.
- Compilar o ejecutar código del estudiante en el navegador (ADR 0014).

### Hechos confiables del caso y modelo de reglas

Define estos tipos con campos de solo lectura y uniones literales:

```ts
export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';

export type NumericField =
  | 'serviceMonths'
  | 'annualUnits'
  | 'presentValueUnits'
  | 'dependentCount';

export type CaseFacts = {
  readonly caseId: string;
  readonly retirementTag: RetirementTag;
  readonly serviceMonths: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
  readonly dependentCount: number;
};

export type Condition =
  | { readonly kind: 'tag-is'; readonly tag: RetirementTag }
  | { readonly kind: 'at-least'; readonly field: NumericField; readonly value: number }
  | { readonly kind: 'at-most'; readonly field: NumericField; readonly value: number }
  | { readonly kind: 'all'; readonly conditions: readonly Condition[] }
  | { readonly kind: 'any'; readonly conditions: readonly Condition[] }
  | { readonly kind: 'not'; readonly condition: Condition };

export type ReviewReason = 'low-service' | 'large-adjustment' | 'manual-review';

export type AddUnitsEffect = { readonly kind: 'add-units'; readonly amount: number };
export type CapUnitsEffect = { readonly kind: 'cap-units'; readonly maximum: number };
export type ScalePermilleEffect = { readonly kind: 'scale-permille'; readonly permille: number };
export type FlagReviewEffect = { readonly kind: 'flag-review'; readonly reason: ReviewReason };

export type RuleEffect =
  | AddUnitsEffect
  | CapUnitsEffect
  | ScalePermilleEffect
  | FlagReviewEffect;

export type Rule = {
  readonly id: string;
  readonly priority: number;
  readonly enabled: boolean;
  readonly when: Condition;
  readonly then: RuleEffect;
};

export type RuleSet = {
  readonly id: string;
  readonly rules: readonly Rule[];
};
```

Los hechos del caso son valores validados y confiables asignados desde un resultado de
valoración de C04 y el registro de participante, o datos de prueba equivalentes. `caseId` es
el `participantId` de C04, un identificador canónico no vacío como `LK-102`; `retirementTag`
es una de las cuatro etiquetas de resultado de C04; `serviceMonths` viene del registro
confiable del participante y es un entero de 0 a 720; `annualUnits` y `presentValueUnits`
vienen del resultado de C04 (usa 0 para `not-eligible`) y son enteros de 0 a 2000 y de 0 a
20000; y `dependentCount` es una entrada sintética confiable adicional del caso de prueba que
C04 no produce, un entero de 0 a 10. Un caso `not-eligible` está permitido y normalmente tiene cero unidades anuales y de valor
presente. C05 no analiza valores desconocidos, no emite problemas de validación ni adivina
valores faltantes. `annualUnits` y `presentValueUnits` son unidades ficticias del curso, no
dinero.

Un conjunto de reglas es configuración confiable. Sus campos cumplen estos invariantes:

- El `id` del conjunto de reglas y el `id` de cada regla son textos no vacíos, y los
  identificadores de reglas son únicos dentro del conjunto de reglas.
- `priority` es un entero no negativo. Una prioridad menor se ejecuta antes.
- `enabled` es un booleano. Una regla deshabilitada nunca se selecciona, aunque su condición
  coincida.
- Para `at-least`, `at-most`, `add-units` y `cap-units`, cada número es un entero no negativo.
  Para `scale-permille`, `permille` es un entero de 0 a 1000 inclusive.
- Una `Condition` es una de las seis variantes etiquetadas. `all` y `any` contienen cero o más
  condiciones hijas. Un `RuleEffect` es una de las cuatro variantes etiquetadas. Ninguna
  variante lleva campos desconocidos adicionales.
- Todos los valores son confiables. El motor no valida, normaliza ni repara un conjunto de
  reglas en tiempo de ejecución, y no modifica el conjunto de reglas ni los hechos del caso.

Una permille es una milésima (1/1000). Define este caso de ejemplo ficticio exacto y este
conjunto de reglas:

```ts
export const SAMPLE_CASE: CaseFacts = {
  caseId: 'LK-102',
  retirementTag: 'early',
  serviceMonths: 372,
  annualUnits: 258,
  presentValueUnits: 2580,
  dependentCount: 2,
};

export const SAMPLE_RULES: RuleSet = {
  id: 'larkspur-rules-2026-12-18',
  rules: [
    {
      id: 'R01',
      priority: 10,
      enabled: true,
      when: { kind: 'tag-is', tag: 'normal' },
      then: { kind: 'add-units', amount: 40 },
    },
    {
      id: 'R02',
      priority: 20,
      enabled: true,
      when: {
        kind: 'all',
        conditions: [
          { kind: 'tag-is', tag: 'early' },
          { kind: 'at-least', field: 'serviceMonths', value: 360 },
        ],
      },
      then: { kind: 'scale-permille', permille: 900 },
    },
    {
      id: 'R03',
      priority: 25,
      enabled: true,
      when: {
        kind: 'any',
        conditions: [
          { kind: 'tag-is', tag: 'not-eligible' },
          { kind: 'at-least', field: 'dependentCount', value: 3 },
        ],
      },
      then: { kind: 'flag-review', reason: 'manual-review' },
    },
    {
      id: 'R04',
      priority: 30,
      enabled: true,
      when: { kind: 'not', condition: { kind: 'tag-is', tag: 'not-eligible' } },
      then: { kind: 'add-units', amount: 30 },
    },
    {
      id: 'R05',
      priority: 40,
      enabled: true,
      when: { kind: 'at-most', field: 'presentValueUnits', value: 3000 },
      then: { kind: 'cap-units', maximum: 280 },
    },
    {
      id: 'R06',
      priority: 40,
      enabled: true,
      when: { kind: 'at-least', field: 'dependentCount', value: 2 },
      then: { kind: 'flag-review', reason: 'low-service' },
    },
    {
      id: 'R07',
      priority: 50,
      enabled: true,
      when: { kind: 'at-least', field: 'annualUnits', value: 200 },
      then: { kind: 'cap-units', maximum: 250 },
    },
    {
      id: 'R08',
      priority: 5,
      enabled: false,
      when: { kind: 'tag-is', tag: 'early' },
      then: { kind: 'add-units', amount: 999 },
    },
    {
      id: 'R09',
      priority: 60,
      enabled: true,
      when: { kind: 'tag-is', tag: 'deferred' },
      then: { kind: 'scale-permille', permille: 500 },
    },
  ],
};
```

### Evaluación de condiciones y límites exactos

Escribe:

```ts
export function matches(condition: Condition, facts: CaseFacts): boolean;
```

Usa un `switch` exhaustivo sobre los seis valores de `kind` y una rama predeterminada
`assertNever(value: never): never`. No uses una conversión sin comprobar ni una rama
alternativa silenciosa. La semántica es exacta:

- `tag-is` es verdadero cuando `facts.retirementTag` es igual a la etiqueta literal `tag`.
- `at-least` es verdadero cuando `facts[field] >= value`. El límite es inclusivo.
- `at-most` es verdadero cuando `facts[field] <= value`. El límite es inclusivo.
- `all` es verdadero cuando todas las condiciones hijas son verdaderas. Un `all` vacío es
  verdadero.
- `any` es verdadero cuando al menos una condición hija es verdadera. Un `any` vacío es falso.
- `not` es verdadero cuando su condición hija es falsa.

Las comparaciones numéricas leen solo el `NumericField` indicado y nunca comparan textos o
etiquetas como números. `matches` no modifica `condition` ni `facts`, y llamadas repetidas con
las mismas entradas devuelven el mismo booleano.

### Selección de reglas y orden de prioridad

Escribe:

```ts
export function selectRules(ruleSet: RuleSet, facts: CaseFacts): readonly Rule[];
```

`selectRules` devuelve solo las reglas cuyo `enabled` es verdadero y cuya condición `when`
coincide con los hechos. Ordena las reglas seleccionadas por `priority` numérica ascendente;
cuando dos reglas tienen la misma prioridad, ordena por `id` ascendente en el orden de texto
predeterminado de JavaScript (unidades de código UTF-16; no uses comparación dependiente de la
configuración regional). El resultado no debe depender del orden de `ruleSet.rules`: invertir
la entrada devuelve los mismos identificadores de reglas seleccionadas. Devuelve una lista
vacía cuando ninguna regla coincide. No valides, quites reglas duplicadas, repares la
configuración ni modifiques el conjunto de reglas o los hechos.

### Efectos, coincidencia exhaustiva y suelos exactos

Define el manejador de efectos y las funciones de efecto:

```ts
export function matchEffect<A>(
  effect: RuleEffect,
  handlers: {
    readonly addUnits: (effect: AddUnitsEffect) => A;
    readonly capUnits: (effect: CapUnitsEffect) => A;
    readonly scalePermille: (effect: ScalePermilleEffect) => A;
    readonly flagReview: (effect: FlagReviewEffect) => A;
  },
): A;

export function applyEffect(effect: RuleEffect, units: number): number;
```

`matchEffect` compila con el tipo genérico de manejadores declarado, usa un `switch` exhaustivo
sobre los cuatro valores de `kind` con una rama predeterminada `assertNever`, pasa el efecto
estrechado al manejador correspondiente y rechaza en tiempo de compilación un manejador faltante
o una etiqueta nueva sin conversiones sin comprobar ni ramas alternativas silenciosas.

`applyEffect(effect, units)` recibe `units` enteras no negativas y devuelve un entero no
negativo exacto:

- `add-units`: devuelve `units + effect.amount`.
- `cap-units`: devuelve `Math.min(units, effect.maximum)`.
- `scale-permille`: devuelve `Math.floor((units * effect.permille) / 1000)`. Este único suelo
  entero es el único paso de redondeo.
- `flag-review`: devuelve `units` sin cambios.

La función no modifica sus argumentos. Por ejemplo, escalar 258 por 900 permille da
`Math.floor(232.2) = 232`, y escalar 5 por 333 permille da `Math.floor(1.665) = 1`.

### Traza de ejecución y ejecución determinista

Define la decisión, la ejecución y las funciones de ejecución:

```ts
export type RuleDecision = {
  readonly ruleId: string;
  readonly priority: number;
  readonly effect: RuleEffect;
  readonly unitsBefore: number;
  readonly unitsAfter: number;
};

export type RuleRun = {
  readonly caseId: string;
  readonly ruleSetId: string;
  readonly initialUnits: number;
  readonly decisions: readonly RuleDecision[];
  readonly finalUnits: number;
  readonly reviewReasons: readonly ReviewReason[];
};

export function runRules(ruleSet: RuleSet, facts: CaseFacts): RuleRun;
```

`runRules(ruleSet, facts)` selecciona las reglas con `selectRules`, empieza con
`initialUnits = facts.annualUnits` y aplica cada regla seleccionada en orden. Para cada regla
registra `ruleId`, `priority`, el efecto aplicado, `unitsBefore` y `unitsAfter`. Cuando el
efecto es `flag-review`, las unidades no cambian y el motivo se añade a `reviewReasons` en el
orden de las decisiones; los motivos duplicados se conservan si dos decisiones marcan el mismo
motivo. `finalUnits` es el último `unitsAfter`, o `initialUnits` cuando no hay decisiones. Sin
reglas seleccionadas, `decisions` y `reviewReasons` están vacías y `finalUnits` es igual a
`initialUnits`. Usa `matchEffect` o un `switch` exhaustivo con `assertNever` para cada efecto.
La ejecución no modifica `ruleSet` ni `facts`; llamadas repetidas con entradas iguales o
congeladas devuelven resultados iguales, e invertir `ruleSet.rules` devuelve la misma
ejecución.

Para `SAMPLE_CASE`, solo `R02`, `R04`, `R05`, `R06`, `R07` y `R08` tienen condiciones que
coinciden. `R08` está deshabilitada, así que se ejecutan cinco reglas en este orden: `R02`
(prioridad 20), `R04` (30), `R05` (40), `R06` (40) y `R07` (50). `R05` se ejecuta antes que
`R06` porque `R05` es lexicográficamente menor. La traza de unidades es 258 → 232 (escala por
900 permille) → 262 (suma 30) → 262 (tope en 280) → 262 (marca `low-service`) → 250 (tope en
250).

### Derivaciones de ejemplo

| Comprobación | Valor | Derivación |
|---|---|---|
| Conteo de reglas | `9` | `SAMPLE_RULES.rules` tiene nueve entradas (`R01` a `R09`). |
| Conteo de reglas habilitadas | `8` | Solo `R08` tiene `enabled: false`. |
| Conteo de condiciones coincidentes | `6` | `R02`, `R04`, `R05`, `R06`, `R07` y `R08` coinciden con `SAMPLE_CASE`, incluida `R08` deshabilitada. |
| Prioridad coincidente más pequeña | `5` | `R08` deshabilitada tiene prioridad `5`; cuenta igual porque su condición coincide. |
| Identificadores de reglas seleccionadas | `R02,R04,R05,R06,R07` | Coincidencias habilitadas ordenadas por prioridad y luego por identificador. |
| Orden de prioridad igual | `R05,R06` | Ambas tienen prioridad `40`; `R05` va antes que `R06`. |
| Unidades tras la escala | `232` | `Math.floor((258 * 900) / 1000) = Math.floor(232.2)`. |
| Unidades tras la suma | `262` | `232 + 30`. |
| Conteo de decisiones | `5` | Cada una de las cinco reglas seleccionadas añade una decisión. |
| Unidades finales | `250` | `262` sigue en `262` con el tope `280`, `flag-review` no cambia unidades y el tope `250` devuelve `250`. |
| Motivos de revisión | `low-service` | Solo `R06` marca una revisión (`R03` no coincide). |

### API requerida y estructura de archivos

El proyecto es una biblioteca TypeScript con al menos estas exportaciones (la división de
archivos es tu elección; se recomienda una división pequeña por responsabilidad):

```ts
export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
export type NumericField =
  | 'serviceMonths'
  | 'annualUnits'
  | 'presentValueUnits'
  | 'dependentCount';
export type CaseFacts = {
  readonly caseId: string;
  readonly retirementTag: RetirementTag;
  readonly serviceMonths: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
  readonly dependentCount: number;
};
export type Condition =
  | { readonly kind: 'tag-is'; readonly tag: RetirementTag }
  | { readonly kind: 'at-least'; readonly field: NumericField; readonly value: number }
  | { readonly kind: 'at-most'; readonly field: NumericField; readonly value: number }
  | { readonly kind: 'all'; readonly conditions: readonly Condition[] }
  | { readonly kind: 'any'; readonly conditions: readonly Condition[] }
  | { readonly kind: 'not'; readonly condition: Condition };
export type ReviewReason = 'low-service' | 'large-adjustment' | 'manual-review';
export type AddUnitsEffect = { readonly kind: 'add-units'; readonly amount: number };
export type CapUnitsEffect = { readonly kind: 'cap-units'; readonly maximum: number };
export type ScalePermilleEffect = { readonly kind: 'scale-permille'; readonly permille: number };
export type FlagReviewEffect = { readonly kind: 'flag-review'; readonly reason: ReviewReason };
export type RuleEffect =
  | AddUnitsEffect
  | CapUnitsEffect
  | ScalePermilleEffect
  | FlagReviewEffect;
export type Rule = {
  readonly id: string;
  readonly priority: number;
  readonly enabled: boolean;
  readonly when: Condition;
  readonly then: RuleEffect;
};
export type RuleSet = {
  readonly id: string;
  readonly rules: readonly Rule[];
};
export type RuleDecision = {
  readonly ruleId: string;
  readonly priority: number;
  readonly effect: RuleEffect;
  readonly unitsBefore: number;
  readonly unitsAfter: number;
};
export type RuleRun = {
  readonly caseId: string;
  readonly ruleSetId: string;
  readonly initialUnits: number;
  readonly decisions: readonly RuleDecision[];
  readonly finalUnits: number;
  readonly reviewReasons: readonly ReviewReason[];
};
export const SAMPLE_CASE: CaseFacts;
export const SAMPLE_RULES: RuleSet;
export function matches(condition: Condition, facts: CaseFacts): boolean;
export function selectRules(ruleSet: RuleSet, facts: CaseFacts): readonly Rule[];
export function matchEffect<A>(
  effect: RuleEffect,
  handlers: {
    readonly addUnits: (effect: AddUnitsEffect) => A;
    readonly capUnits: (effect: CapUnitsEffect) => A;
    readonly scalePermille: (effect: ScalePermilleEffect) => A;
    readonly flagReview: (effect: FlagReviewEffect) => A;
  },
): A;
export function applyEffect(effect: RuleEffect, units: number): number;
export function runRules(ruleSet: RuleSet, facts: CaseFacts): RuleRun;
```

### Verificación y límites honestos

Usa el compilador TypeScript 7.0.2 fijado con `strict` habilitado y Node.js de la línea base
del curso. Sin `any`, sin conversiones sin comprobar y sin errores suprimidos inesperados o sin
comentario. Si usas `@ts-expect-error` para una prueba negativa de compilación, cada directiva
debe estar activa, comentada y justificada.

Ejecuta `npx tsc --noEmit` y luego el comando de pruebas de tu propio proyecto. Registra el
comando real y su código de salida. Las pruebas deben cubrir:

- Modelo y configuración: todos los tipos de solo lectura, el conteo de reglas de ejemplo, el
  conteo de reglas habilitadas, identificadores únicos, límites enteros y que el motor no
  supone campos adicionales.
- Evaluación de condiciones: cada tipo de condición, límites numéricos inclusivos,
  coincidencias exactas de etiquetas, `all` vacío verdadero, `any` vacío falso, combinadores
  anidados y `assertNever`.
- Selección de reglas: filtrado solo de habilitadas, orden de prioridad, desempate por
  identificador, orden invertido de entrada, conjuntos de reglas vacíos y ausencia de
  modificación.
- Efectos: los cuatro manejadores, valores estrechados de efectos, suma, tope, suelos exactos
  de escala incluso con división no exacta y `flag-review` sin cambiar unidades, sin ramas
  alternativas silenciosas.
- Traza de ejecución: decisiones, prioridades, unidades antes y después, motivos de revisión en
  orden de decisiones, motivos duplicados, ejecuciones sin coincidencias y llamadas repetidas
  con entradas congeladas.
- Pureza y alcance: llamadas repetidas con entradas congeladas devuelven resultados iguales, las
  entradas no se modifican y la biblioteca no importa React, almacenamiento, navegador, red,
  reloj, aleatoriedad, `eval` ni `new Function`.

El compilador comprueba los tipos declarados. No demuestra que una función sea total o pura
para toda entrada, y las pruebas comprueban ejemplos, no todos los valores. Cada regla,
umbral, prioridad, efecto y unidad de este enunciado es sintético y se aplica solo a los
ejemplos anteriores. C05 no toma decisiones reales de pensiones, siniestros, suscripción,
facturación, impuestos, legales ni de administración de planes, y sus unidades no son dinero.
La compilación del navegador no tiene compilador de TypeScript ni entorno de ejecución, así que
toda la evidencia de ejecución viene de tu terminal o editor.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Los tipos, constantes y API requeridos existen con campos de solo lectura, uniones literales, sumas etiquetadas, sin `any` y sin aserciones de tipo sin comprobar. |
| AC-02 | `SAMPLE_CASE` y `SAMPLE_RULES` coinciden exactamente con el enunciado y cumplen los invariantes de caso y de conjunto de reglas; las funciones leen sus campos en vez de fijar números de Larkspur. |
| AC-03 | `matches` usa un `switch` exhaustivo sobre los seis tipos de condición con `assertNever`, implementa coincidencia exacta de etiquetas, comparaciones numéricas inclusivas, `all`, `any` y `not`, y trata `all` vacío y `any` vacío como se indica. |
| AC-04 | `selectRules` devuelve solo reglas habilitadas cuyas condiciones coinciden, ordena por prioridad ascendente y luego por identificador ascendente en el orden de texto predeterminado de JavaScript, es independiente del orden de entrada y devuelve una lista vacía cuando ninguna coincide. |
| AC-05 | `AddUnitsEffect`, `CapUnitsEffect`, `ScalePermilleEffect`, `FlagReviewEffect` y `RuleEffect` coinciden con el enunciado, y `RuleEffect` es una unión discriminada sobre las cuatro variantes etiquetadas. |
| AC-06 | `matchEffect` compila con el tipo genérico de manejadores declarado, usa un `switch` exhaustivo con `assertNever`, pasa el efecto estrechado al manejador y rechaza en tiempo de compilación un manejador faltante o una etiqueta nueva. |
| AC-07 | `applyEffect` implementa suma, tope, escala exacta con una división entera hacia abajo por 1000 y `flag-review` sin cambiar unidades; devuelve enteros no negativos y coincide con las derivaciones de ejemplo. |
| AC-08 | `runRules` selecciona reglas con `selectRules`, empieza en `facts.annualUnits`, aplica efectos en orden, registra `ruleId`, `priority`, efecto, `unitsBefore` y `unitsAfter`, y calcula `finalUnits`. |
| AC-09 | `RuleDecision` y `RuleRun` coinciden con el enunciado; `reviewReasons` enumera un motivo por cada decisión `flag-review` en orden, conserva duplicados y las ejecuciones sin coincidencias tienen decisiones y motivos vacíos con unidades sin cambios. |
| AC-10 | El motor es determinista y puro: no modifica reglas ni hechos, no usa `eval`, `new Function`, código generado, E/S, red, React, navegador, almacenamiento, reloj ni aleatoriedad; las entradas congeladas devuelven resultados iguales. |
| AC-11 | La evidencia deriva todos los valores de ejemplo de la tabla de verificación, incluidos el conteo de condiciones coincidentes, la prioridad mínima coincidente, el orden seleccionado, el orden de desempate por identificador, las unidades tras escala y suma, el conteo de decisiones y las unidades finales, y coincide con las comprobaciones de la evaluación. |
| AC-12 | El proyecto pasa `npx tsc --noEmit` con TypeScript 7.0.2 y `strict`; ningún error se suprime sin una directiva activa, comentada y justificada de prueba negativa. |
| AC-13 | Pruebas deterministas cubren AC-03 a AC-11, incluidos cada tipo de condición y efecto, límites, combinadores vacíos, desempates, entrada invertida, ausencia de coincidencias, todas las derivaciones de ejemplo y la prueba negativa de compilación; la evidencia registra el comando y resultado reales de las pruebas. |
| AC-14 | Las exportaciones de la API requerida compilan con las firmas declaradas y los archivos auxiliares permanecen dentro del alcance de la biblioteca pura. Las notas de evidencia caben en el límite de 2.000 caracteres del proyecto final y los cinco campos de evidencia de parte no están en blanco. Enumeran archivos, comandos reales, resultados observados, decisiones de diseño, todas las derivaciones y límites, no afirman resultados que no ocurrieron, etiquetan todos los datos y reglas como ficticios con la fuente y la fecha anteriores y se mantienen dentro del alcance de C05. |
