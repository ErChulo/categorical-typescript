const e=`# C01 — Motor de servicio acreditado y consolidación de Larkspur (ficticio)

Estado: guía escrita y revisada por agentes. Ninguna persona experta la revisó.

## Aviso de dominio ficticio

En este proyecto no hay nada real. El plan Larkspur, su gente, sus números y sus reglas son inventados. Son **reglas ficticias del curso para Categorical TypeScript C01**, escritas el 2026-12-17, y no vienen de ninguna ley, norma fiscal, tabla actuarial ni plan de pensiones real. Así que, por favor, no las uses para calcular la pensión de nadie.

## Enunciado del proyecto

### Título

C01 — Motor de servicio acreditado y consolidación de Larkspur (ficticio)

### Situación

En la oficina Larkspur, una hoja de cálculo decide quién puede jubilarse. En realidad son varias, y ahí está el problema. En una, el límite de edad está escrito dentro de una fórmula. En otra, un número que falta cuenta como cero, así que alguien sin registro de pronto no tiene servicio. Y si una persona encaja en dos reglas a la vez, cada hoja tiene su propia opinión sobre cuál gana.

Vas a sustituirlas por una pequeña biblioteca en TypeScript. Tiene un portero a la entrada que convierte datos desconocidos en \`Facts\` comprobados o te dice exactamente qué está mal. Detrás de la puerta solo hay funciones puras: una para la consolidación y otra que decide quién tiene derecho a qué. Los límites del plan no están enterrados en el código. Son datos que se entregan, así que otro plan puede usar las mismas funciones con otros números.

El código lo escribes y lo ejecutas en tu ordenador, en tu editor y tu terminal. Esta aplicación guarda tus notas y tus respuestas. No puede ejecutar tu proyecto por ti.

### Por dónde empezar

El resto de esta página es exacto a propósito. Es la medida de tu código, así que úsalo para consultar y no intentes aprenderlo de memoria. Este es un buen orden para trabajar:

1. Escribe los tipos. Si están bien, el compilador te ayudará con todo lo demás.
2. Escribe \`vestingPercent\`. Es una escalera, corta y rápida de probar, y ya la primera tarde tendrás algo en verde.
3. Escribe \`eligibility\`. Aquí el orden de las reglas lo es todo.
4. Ahora el portero, \`parseFacts\`. Es la parte más larga, pero todos los campos funcionan igual.
5. Al final vienen \`toCurried\`, \`project\` y \`matchEligibility\`. Son solo unas líneas cada una.

En dos cosas tropieza casi todo el mundo. La primera son los límites: ¿es «más de» o «al menos»? Prueba el número del límite y también el anterior. La segunda es la persona que ha dejado la empresa. Eso por sí solo no decide nada, porque antes se pregunta por las reglas anteriores.

Y si te atascas, vuelve a los módulos 13 y 14. Allí ya has escrito una función que recibe primero las reglas y después las personas.

### Alcance

Dentro del alcance:

- Tipos del dominio con uniones literales y campos de solo lectura.
- Validación estricta de los datos del participante con errores acumulados.
- El calendario de consolidación de seis tramos como función pura y total.
- Reglas de elegibilidad con un orden de prioridad explícito y umbrales del plan dados como datos.
- Proyección de la decisión y una coincidencia exhaustiva sobre cada etiqueta de elegibilidad.
- Mapas genéricos para currificar y descurrificar, y una regla de elegibilidad configurada.
- Comprobación de tipos, pruebas deterministas y evidencia escrita de verificación.

Fuera del alcance:

- Importes de prestaciones, tasas de acumulación, factores de reducción anticipada, equivalencia
  actuarial, ajustes por costo de vida, supervivientes, impuestos, fechas de pago y valores
  presentes.
- Fechas, zonas horarias, años bisiestos y conversión de calendario. El motor recibe una foto
  ya reducida a años completos y meses enteros acreditados.
- Persistencia, React, almacenamiento, API del navegador, llamadas de red, aleatoriedad y lectura
  del reloj.
- Análisis de reglas del plan no confiables. \`PlanRules\` es configuración tipada y confiable para
  C01.

### Datos y límites

\`Facts\` describe a un participante en una foto:

| Campo | Tipo y límite | Significado |
|---|---|---|
| \`ageYears\` | entero, 0 a 120 inclusive | Años completos de edad en la foto. |
| \`serviceMonths\` | entero, 0 a 600 inclusive | Meses enteros acreditados de servicio en la foto. |
| \`status\` | \`'active' \\| 'terminated'\` | Estado de empleo en la foto. |

Un objeto sin procesar tiene exactamente estas tres claves. Las claves faltantes y las claves
extra son errores de validación. Los límites son inclusivos. Los valores validados de \`Facts\`
forman un conjunto finito, así que los conteos finitos usan la cardinalidad del producto.

### Reglas del plan

\`PlanRules\` contiene cuatro umbrales confiables:

| Campo | Valor válido | Valor de Larkspur |
|---|---|---|
| \`normalAgeYears\` | entero de 1 a 120 | 65 |
| \`earlyAgeYears\` | entero de 0 a 119, menor que \`normalAgeYears\` | 55 |
| \`earlyServiceMonths\` | entero de 0 a 600, al menos \`vestingThresholdMonths\` | 360 |
| \`vestingThresholdMonths\` | entero de 1 a 600 | 60 |

\`LARKSPUR_RULES\` es
\`{ normalAgeYears: 65, earlyAgeYears: 55, earlyServiceMonths: 360, vestingThresholdMonths: 60 }\`.
Las funciones de decisión deben leer estos campos; no deben fijar en el código 65, 55, 360 ni 60.

### Contrato de validación

\`parseFacts(raw: unknown)\` devuelve
\`{ ok: true; value: Facts }\` o \`{ ok: false; errors: readonly ValidationError[] }\`.
Nunca lanza una excepción con una entrada inválida.

Si \`raw\` no es un objeto plano (incluidos \`null\`, los arreglos y los valores primitivos),
devuelve un error con el campo \`$\` y el código \`NOT_A_RECORD\`.

Para un objeto plano, revisa los tres campos en este orden y agrega todos los errores
independientes:

| Condición | Código |
|---|---|
| Falta \`ageYears\` | \`AGE_REQUIRED\` |
| \`ageYears\` existe pero no es un entero finito | \`AGE_NOT_INTEGER\` |
| \`ageYears\` es un entero fuera de 0 a 120 | \`AGE_OUT_OF_RANGE\` |
| Falta \`serviceMonths\` | \`SERVICE_REQUIRED\` |
| \`serviceMonths\` existe pero no es un entero finito | \`SERVICE_NOT_INTEGER\` |
| \`serviceMonths\` es un entero fuera de 0 a 600 | \`SERVICE_OUT_OF_RANGE\` |
| Falta \`status\` | \`STATUS_REQUIRED\` |
| \`status\` no es \`'active'\` ni \`'terminated'\` | \`STATUS_UNKNOWN\` |
| Cada clave extra | \`UNKNOWN_FIELD\` |

Un campo produce como máximo un error. Los errores de claves extra siguen a las comprobaciones
de los tres campos, en orden ascendente de clave, uno por clave extra. Los campos desconocidos o
faltantes no se sustituyen por valores por defecto. Un análisis fallido no devuelve ningún valor
\`Facts\`.

### Calendario de consolidación

\`vestingPercent(serviceMonths: number): VestingPercent\` es pura y total sobre \`number\`.
Devuelve 0 para cualquier valor no finito (\`NaN\`, \`Infinity\`, \`-Infinity\`) o cualquier valor
menor que 60. En los demás casos, los tramos son:

| Meses de servicio acreditados (\`m\`) | \`VestingPercent\` |
|---|---|
| no finito o \`m < 60\` | 0 |
| \`60 <= m < 120\` | 20 |
| \`120 <= m < 180\` | 40 |
| \`180 <= m < 240\` | 60 |
| \`240 <= m < 300\` | 80 |
| \`m >= 300\` | 100 |

Los \`Facts\` validados siempre aportan meses enteros de 0 a 600. Los valores finitos negativos
están por debajo de 60 y devuelven 0. \`VestingPercent\` es la unión literal
\`0 | 20 | 40 | 60 | 80 | 100\`, no \`number\`.

### Reglas de elegibilidad y precedencia

\`eligibility(rules: PlanRules, facts: Facts): Eligibility\` revisa las reglas en este orden
exacto. Gana la primera coincidencia.

| Prioridad | Etiqueta | Condición |
|---|---|---|
| 1 | \`normal\` | \`facts.ageYears >= rules.normalAgeYears\` y \`facts.serviceMonths >= rules.vestingThresholdMonths\` |
| 2 | \`early\` | \`facts.ageYears >= rules.earlyAgeYears\` y \`facts.ageYears < rules.normalAgeYears\` y \`facts.serviceMonths >= rules.earlyServiceMonths\` |
| 3 | \`deferred-vested\` | \`facts.status === 'terminated'\` y \`facts.serviceMonths >= rules.vestingThresholdMonths\` |
| 4 | \`not-eligible\` | en cualquier otro caso |

\`Eligibility\` es \`'normal' | 'early' | 'deferred-vested' | 'not-eligible'\`.
El estado terminado nunca salta una regla anterior: solo la regla 3 lee \`facts.status\`.

\`Decision\` es el producto
\`{ readonly eligibility: Eligibility; readonly vestingPercent: VestingPercent }\`.
\`project(rules, facts)\` devuelve ambos campos desde los mismos datos validados.

\`matchEligibility<A>(eligibility: Eligibility, cases: Readonly<Record<Eligibility, A>>): A\`
asigna cada etiqueta al valor de su rama. \`Record<Eligibility, A>\` exige las cuatro claves, así
que una rama faltante no compila. Implementa el cuerpo con un \`switch\` sobre las cuatro
etiquetas y un \`default\` con \`assertNever(value: never): never\`; el parámetro \`never\` rechaza
una etiqueta no manejada si la unión crece.

### Currificación y vista exponencial

\`eligibility\` es un mapa de dos argumentos \`PlanRules × Facts → Eligibility\`. Currificar lo
convierte en \`PlanRules → (Facts → Eligibility)\`, el tipo de una regla configurada una vez por
plan y reutilizada para muchos participantes.

Mapas genéricos requeridos:

\`\`\`ts
export function toCurried<A, B, C>(
  fn: (a: A, b: B) => C,
): (a: A) => (b: B) => C;

export function fromCurried<A, B, C>(
  fn: (a: A) => (b: B) => C,
): (a: A, b: B) => C;

export const makeEligibilityRule = toCurried(eligibility);
\`\`\`

\`toCurried\` y \`fromCurried\` satisfacen dos ecuaciones de ida y vuelta para cada entrada:

- \`fromCurried(toCurried(f))(a, b) = f(a, b)\`
- \`toCurried(fromCurried(g))(a)(b) = g(a)(b)\`

Sea \`eval(rule, facts) = rule(facts)\`. Con \`toCurried(g): A → (B → C)\`, la propiedad universal
es \`eval ∘ (toCurried(g) × id_B) = g\`. \`makeEligibilityRule\` debe llamar a
\`toCurried(eligibility)\` y no debe duplicar las ramas de elegibilidad.

Los tipos \`(A × B) → C\` y \`A → (B → C)\` son isomorfos. Para conjuntos finitos sus cardinalidades
coinciden: \`|C|^(|A| × |B|) = (|C|^|B|)^|A|\`.

### API requerida y diseño de archivos

El proyecto es una biblioteca de TypeScript con al menos estas exportaciones (la división en
archivos es tu elección; se recomienda una división pequeña por responsabilidad):

\`\`\`ts
export type EmploymentStatus = 'active' | 'terminated';
export type VestingPercent = 0 | 20 | 40 | 60 | 80 | 100;
export type Eligibility = 'normal' | 'early' | 'deferred-vested' | 'not-eligible';

export type Facts = {
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: EmploymentStatus;
};

export type PlanRules = {
  readonly normalAgeYears: number;
  readonly earlyAgeYears: number;
  readonly earlyServiceMonths: number;
  readonly vestingThresholdMonths: number;
};

export type Decision = {
  readonly eligibility: Eligibility;
  readonly vestingPercent: VestingPercent;
};

export type ValidationErrorCode =
  | 'NOT_A_RECORD'
  | 'AGE_REQUIRED'
  | 'AGE_NOT_INTEGER'
  | 'AGE_OUT_OF_RANGE'
  | 'SERVICE_REQUIRED'
  | 'SERVICE_NOT_INTEGER'
  | 'SERVICE_OUT_OF_RANGE'
  | 'STATUS_REQUIRED'
  | 'STATUS_UNKNOWN'
  | 'UNKNOWN_FIELD';

export type ValidationError =
  | { readonly field: 'ageYears'; readonly code: 'AGE_REQUIRED' | 'AGE_NOT_INTEGER' | 'AGE_OUT_OF_RANGE' }
  | { readonly field: 'serviceMonths'; readonly code: 'SERVICE_REQUIRED' | 'SERVICE_NOT_INTEGER' | 'SERVICE_OUT_OF_RANGE' }
  | { readonly field: 'status'; readonly code: 'STATUS_REQUIRED' | 'STATUS_UNKNOWN' }
  | { readonly field: '$'; readonly code: 'NOT_A_RECORD' }
  | { readonly field: string; readonly code: 'UNKNOWN_FIELD' };

export type ValidationResult =
  | { readonly ok: true; readonly value: Facts }
  | { readonly ok: false; readonly errors: readonly ValidationError[] };

export const LARKSPUR_RULES: PlanRules = {
  normalAgeYears: 65,
  earlyAgeYears: 55,
  earlyServiceMonths: 360,
  vestingThresholdMonths: 60,
};

export function parseFacts(raw: unknown): ValidationResult;
export function vestingPercent(serviceMonths: number): VestingPercent;
export function eligibility(rules: PlanRules, facts: Facts): Eligibility;
export function project(rules: PlanRules, facts: Facts): Decision;
export function matchEligibility<A>(
  eligibility: Eligibility,
  cases: Readonly<Record<Eligibility, A>>,
): A;
export function toCurried<A, B, C>(
  fn: (a: A, b: B) => C,
): (a: A) => (b: B) => C;
export function fromCurried<A, B, C>(
  fn: (a: A) => (b: B) => C,
): (a: A, b: B) => C;
export const makeEligibilityRule: (rules: PlanRules) => (facts: Facts) => Eligibility;
\`\`\`

### Verificación y límites honestos

Usa el compilador TypeScript 7.0.2 fijado con \`strict\` activado y Node.js de la base del curso.
Sin \`any\`, sin conversiones sin comprobar y sin errores suprimidos inesperados o sin comentario.
Si usas \`@ts-expect-error\` para una prueba negativa de compilación, cada directiva debe estar
activa, comentada y justificada.

Ejecuta \`npx tsc --noEmit\` y después el comando de pruebas de tu propio proyecto. Registra el
comando real y el estado de salida. Las pruebas deben cubrir:

- Validación: límites válidos 0 y 120 para la edad, 0 y 600 para el servicio, ambos estados,
  claves faltantes, claves extra, valores no enteros, valores fuera de rango, estado desconocido
  y varios errores acumulados en orden de campo. Las entradas inválidas devuelven un resultado y
  nunca lanzan una excepción.
- Consolidación: ambos lados de cada umbral (59/60, 119/120, 179/180, 239/240, 299/300), 0 y
  600, y valores no finitos.
- Elegibilidad: cada etiqueta, casos de precedencia, igualdad en los umbrales y un segundo
  conjunto válido de \`PlanRules\` con números distintos que cambie al menos un resultado.
- Proyección y coincidencia: \`project\` coincide con \`eligibility\` y \`vestingPercent\`;
  \`matchEligibility\` devuelve cada rama y rechaza una rama faltante en una prueba solo de
  compilación.
- Currificación: ambas ecuaciones de ida y vuelta con al menos dos conjuntos de reglas y de
  datos; ambos sentidos coinciden con la llamada directa; las llamadas configuradas una vez usan
  solo sus propios datos.
- Pureza y alcance: llamadas repetidas con entradas congeladas devuelven el mismo resultado, las
  entradas no se modifican y la biblioteca no importa React, almacenamiento, navegador, red,
  reloj ni API aleatoria.

El compilador revisa los tipos declarados. No demuestra que una función sea total o pura para
cada entrada, y las pruebas revisan muestras, no cada valor. C01 no calcula importes de
prestaciones, equivalencia actuarial, fechas de pago, impuestos, ajustes por costo de vida ni
derecho legal. La versión del navegador no tiene compilador de TypeScript ni entorno aislado de
ejecución, así que toda la evidencia de ejecución viene de tu terminal o editor.

## Criterios de aceptación

| ID | Criterio de aceptación |
|---|---|
| AC-01 | Existen los tipos y la API requeridos con campos de solo lectura, uniones literales \`Eligibility\` y \`VestingPercent\`, sin \`any\` y sin conversión de tipo sin comprobar que evada la validación. |
| AC-02 | \`LARKSPUR_RULES\` equivale a los cuatro valores del enunciado. Los valores de \`PlanRules\` cumplen las invariantes indicadas (\`earlyAgeYears < normalAgeYears\`, \`vestingThresholdMonths <= earlyServiceMonths\` y los límites numéricos); las funciones de decisión usan los campos de las reglas en vez de los números fijos de Larkspur. |
| AC-03 | \`parseFacts\` implementa las reglas de claves exactas, enteros, rangos y estado; devuelve un éxito o un fallo tipado sin lanzar excepciones; emite los códigos de error indicados con campos tipados y códigos literales en la unión \`ValidationError\`; y acumula los errores de edad, servicio, estado y claves extra en el orden indicado. |
| AC-04 | \`parseFacts\` rechaza claves faltantes, claves extra, valores no enteros (incluidas fracciones, \`NaN\` e \`Infinity\`), enteros fuera de rango y valores de estado desconocidos, y acepta ambos límites inclusivos y ambos estados. |
| AC-05 | \`vestingPercent\` implementa los seis tramos con umbrales exactos, devuelve solo uno de los seis valores literales, devuelve 0 para valores no finitos y valores menores que 60, y es pura y total sobre \`number\`. |
| AC-06 | \`eligibility\` aplica normal, early, deferred-vested y not-eligible en ese orden exacto de prioridad, usa los umbrales de \`PlanRules\` y devuelve solo las cuatro etiquetas. Se debe mostrar que un segundo conjunto válido de reglas cambia un resultado. |
| AC-07 | \`project\` devuelve \`{ eligibility, vestingPercent }\` desde los mismos datos validados sin duplicar los umbrales de las reglas. \`matchEligibility\` usa un \`switch\` sobre las cuatro etiquetas con un \`default\` de \`assertNever\`; una rama faltante o una etiqueta nueva no manejada no compila. |
| AC-08 | \`toCurried\` y \`fromCurried\` genéricos compilan con los tipos declarados; \`makeEligibilityRule = toCurried(eligibility)\`; ambas ecuaciones de ida y vuelta se enuncian y se comprueban con muestras en ambos sentidos. La evidencia nombra la ecuación de propiedad universal y distingue la demostración de la definición de las pruebas con muestras. |
| AC-09 | La evidencia analiza la alcanzabilidad en \`Eligibility × VestingPercent\` con \`LARKSPUR_RULES\`, distingue los pares alcanzables de los inalcanzables con motivos y no supone que todo el producto sea alcanzable. |
| AC-10 | La biblioteca es determinista y pura: no modifica las entradas, no usa \`Date\`, \`Math.random\`, E/S, red, React, navegador ni API de almacenamiento; las llamadas repetidas con entradas congeladas devuelven resultados iguales. |
| AC-11 | El proyecto pasa \`npx tsc --noEmit\` con TypeScript 7.0.2 y \`strict\`; ningún error se suprime sin una directiva negativa activa, explícita y comentada. |
| AC-12 | Las pruebas deterministas cubren la validación (AC-03, AC-04), cada límite de consolidación (AC-05), cada etiqueta y caso de precedencia de elegibilidad más un segundo conjunto de reglas (AC-06), la proyección y la coincidencia exhaustiva (AC-07), ambas ecuaciones de currificación (AC-08) y la pureza (AC-10). La evidencia registra el comando de pruebas real y el resultado. |
| AC-13 | Las notas de evidencia caben en el límite de 2.000 caracteres del proyecto final y los cinco campos de evidencia de las partes no están vacíos. Nombran archivos, comandos, resultados observados, las decisiones clave de diseño, el análisis de alcanzabilidad y los límites. No afirman resultados que no ocurrieron. |
| AC-14 | Todos los datos y reglas se etiquetan como ficticios con la fuente y la fecha anteriores. El proyecto se mantiene dentro del alcance de C01: sin importes de prestaciones, cálculos actuariales, reglas reales del plan ni datos personales, y sin dependencias de ejecución más allá de TypeScript y Node. |
`;export{e as default};
//# sourceMappingURL=C01-brief-es-D00OZ1Nw.js.map
