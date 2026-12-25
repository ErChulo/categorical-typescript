const p=5,e="M26.L1",d="M26",t={en:"Steps that can fail, one after another",es:"Pasos que pueden fallar, uno tras otro"},s=["C-MONADS"],a={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"present",evidence:"sections.2.figure early-exit"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},n={modules:["M25"],lessons:[]},o={minimum:"7.0.2",features:["discriminated-unions","generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-CTFP-MONAD",locator:"20.1 The Kleisli Category",supportedClaim:"If Kleisli composition is associative and has an identity arrow for each object, the functor is a monad."},{sourceId:"SRC-CTFP-KLEISLI",locator:"4.3 Kleisli Categories",supportedClaim:"A Kleisli arrow from A to B is a function from A to an embellished type derived from B."}],adaptationDescription:"The relation between monads and Kleisli composition comes from chapters 4 and 20 of Category Theory for Programmers. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Explain why `map` is not enough when each step can fail.",es:"Explicar por qué `map` no basta cuando cada paso puede fallar."},{en:"Use `flatMap` so that the first error stops the calculation.",es:"Usar `flatMap` para que el primer error detenga el cálculo."},{en:"State the three monad laws and test them.",es:"Enunciar las tres leyes de la mónada y probarlas."}],l=[{heading:{en:"From a text to a pension",es:"De un texto a una pensión"},paragraphs:[{en:'You start with the text "12", and you want an amount of money. Three things can go wrong on the way.',es:'Empiezas con el texto "12" y quieres un importe de dinero. Tres cosas pueden salir mal en el camino.'},{en:'The rule (fictional): "The office receives the years of service as text. The text must be a whole number of digits. The number must be from 0 to 50. A member needs 5 years or more for a pension. The pension is 1000 cents for each year. Give the first reason that stops the calculation."',es:"La regla (ficticia): «La oficina recibe los años de servicio como texto. El texto debe ser un número entero escrito con dígitos. El número debe estar entre 0 y 50. Un miembro necesita 5 años o más para una pensión. La pensión es de 1000 céntimos por cada año. Da el primer motivo que detiene el cálculo»."},{en:"There are three checks in a fixed order and one calculation. Each check has its own reason to stop.",es:"Hay tres comprobaciones en un orden fijo y un cálculo. Cada comprobación tiene su propio motivo para parar."}]},{heading:{en:"Return early",es:"Sal pronto de la función"},paragraphs:[{en:"The simple solution is one function with an early `return` for each check. For three checks it is short and clear, and it is a good solution. Do not replace it only because a more abstract form exists.",es:"La solución simple es una función con un `return` temprano para cada comprobación. Con tres comprobaciones es corta y clara, y es una buena solución. No la sustituyas solo porque existe una forma más abstracta."},{en:"The limit appears when a second rule needs only the first two checks. You cannot use a part of the function. If you write each check as a function that returns a `Result`, the `map` of lesson 23.1 does not join them. A map with a step that returns a `Result` gives a `Result` inside a `Result`.",es:"El límite aparece cuando una segunda regla necesita solo las dos primeras comprobaciones. No puedes usar una parte de la función. Si escribes cada comprobación como una función que devuelve un `Result`, el `map` de la lección 23.1 no las une. Un map con un paso que devuelve un `Result` da un `Result` dentro de un `Result`."}],predict:{question:{en:"Another part of the program writes `if (pensionText(text)) pay(member)`. The text is `4`. What occurs?",es:"Otra parte del programa escribe `if (pensionText(text)) pay(member)`. El texto es `4`. ¿Qué ocurre?"},options:[{text:{en:"The member gets no payment.",es:"El miembro no recibe ningún pago."},correct:!1,feedback:{en:"The function stops with a reason, but this reason is a text. A text that is not empty is a yes for `if`.",es:"La función para con un motivo, pero este motivo es un texto. Un texto que no está vacío es un sí para `if`."}},{text:{en:"The program pays the member.",es:"El programa paga al miembro."},correct:!0,feedback:{en:"The result is `'too-few-years'`, and `if` reads it as a yes. The reason to refuse becomes the permission to pay.",es:"El resultado es `'too-few-years'`, e `if` lo lee como un sí. El motivo para rechazar se convierte en el permiso para pagar."}},{text:{en:"The compiler shows an error.",es:"El compilador muestra un error."},correct:!1,feedback:{en:"`if` accepts a value of each type, so `number | string` is correct there.",es:"`if` acepta un valor de cualquier tipo, así que `number | string` es correcto ahí."}}]}},{heading:{en:"Monad",es:"Mónada"},paragraphs:[{en:"`flatMap(result, f)` has two cases. If `result` is an error, it returns that error and does not call `f`. If it is a value, it returns `f(value)`. The result has one level. The function `ok` puts a value in a `Result` without a check.",es:"`flatMap(result, f)` tiene dos casos. Si `result` es un error, devuelve ese error y no llama a `f`. Si es un valor, devuelve `f(value)`. El resultado tiene un solo nivel. La función `ok` pone un valor en un `Result` sin ninguna comprobación."},{en:"A monad on types is a type constructor with `ok` and `flatMap` that obey the three laws below. Here the type constructor is `Result` with one fixed error type.",es:"Una mónada sobre tipos es un constructor de tipos con `ok` y `flatMap` que cumplen las tres leyes de abajo. Aquí el constructor de tipos es `Result` con un tipo de error fijo."},{en:"The laws let you move code without a change of the result. You can name the first two steps without a law: `readYears` joins them, and the second rule uses it. Associativity also lets you name the last two steps as one function.",es:"Las leyes permiten mover código sin cambiar el resultado. Puedes dar nombre a los dos primeros pasos sin ninguna ley: `readYears` los une, y la segunda regla la usa. La asociatividad permite además dar nombre a los dos últimos pasos como una sola función."}],statements:[{kind:"law",name:{en:"Left identity",es:"Identidad izquierda"},formula:"flatMap(ok(x), f) = f(x)",meaning:{en:"`ok` and then a step is only the step.",es:"`ok` y después un paso es solo el paso."}},{kind:"law",name:{en:"Right identity",es:"Identidad derecha"},formula:"flatMap(r, ok) = r",meaning:{en:"A step that only repacks the value changes nothing.",es:"Un paso que solo vuelve a empaquetar el valor no cambia nada."}},{kind:"law",name:{en:"Associativity",es:"Asociatividad"},formula:"flatMap(flatMap(r, f), g) = flatMap(r, (x) => flatMap(f(x), g))",meaning:{en:"You can join the first two steps first, or the last two first.",es:"Puedes unir primero los dos primeros pasos o primero los dos últimos."}}],figure:{caption:{en:"The path down is the path of `ok`. Each step can leave it to the right. `flatMap` connects the steps, and it skips all the later steps after an error.",es:"El camino hacia abajo es el camino de `ok`. Cada paso puede salir hacia la derecha. `flatMap` conecta los pasos, y después de un error omite todos los pasos siguientes."},diagram:{schemaVersion:1,kind:"directed-graph",id:"early-exit",title:"Three steps, each with an exit",objects:[{id:"t",label:"string"},{id:"a",label:"number"},{id:"b",label:"number"},{id:"c",label:"number"},{id:"p",label:"number"},{id:"e1",label:"not-a-number"},{id:"e2",label:"out-of-range"},{id:"e3",label:"too-few-years"}],arrows:[{id:"s1",label:"parseYears",from:"t",to:"a"},{id:"s2",label:"inRange",from:"a",to:"b"},{id:"s3",label:"enoughYears",from:"b",to:"c"},{id:"s4",label:"× 1000",from:"c",to:"p"},{id:"x1",label:"error",from:"t",to:"e1"},{id:"x2",label:"error",from:"a",to:"e2"},{id:"x3",label:"error",from:"b",to:"e3"}],equations:[],layout:{nodes:[{id:"t",x:0,y:0},{id:"a",x:0,y:1},{id:"b",x:0,y:2},{id:"c",x:0,y:3},{id:"p",x:0,y:4},{id:"e1",x:1,y:0},{id:"e2",x:1,y:1},{id:"e3",x:1,y:2}]}},values:{t:"'12'",a:"12",b:"12",c:"12",p:"12000"},check:{question:{en:"The text is `60`. Which steps run?",es:"El texto es `60`. ¿Qué pasos se ejecutan?"},options:[{text:{en:"`parseYears`",es:"`parseYears`"},correct:!1,feedback:{en:"`60` has only digits, so the first step gives a value.",es:"`60` tiene solo dígitos, así que el primer paso da un valor."}},{text:{en:"`parseYears` and `inRange`",es:"`parseYears` e `inRange`"},correct:!0,feedback:{en:"60 is more than 50, so `inRange` gives `out-of-range` and the other steps do not run.",es:"60 es más que 50, así que `inRange` da `out-of-range` y los otros pasos no se ejecutan."}},{text:{en:"All of them",es:"Todos"},correct:!1,feedback:{en:"After an error, `flatMap` does not call the next step.",es:"Después de un error, `flatMap` no llama al paso siguiente."}}]},unit:{en:"The last step gives cents.",es:"El último paso da céntimos."}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that each step receives the type that the step before gives, and that the user of the result treats the error. It does not check the order of the checks: `inRange` and `enoughYears` have types that fit in both orders.",es:"El compilador comprueba que cada paso reciba el tipo que da el paso anterior y que quien usa el resultado trate el error. No comprueba el orden de las comprobaciones: `inRange` y `enoughYears` tienen tipos que encajan en los dos órdenes."},{en:"The tests sample one text for each reason, the limits of the range and the limit of 5 years. They compare the new function with the simple one for 60 texts, and they sample the three laws.",es:"Las pruebas muestrean un texto para cada motivo, los límites del rango y el límite de 5 años. Comparan la función nueva con la simple con 60 textos y muestrean las tres leyes."},{en:"The proof of each law uses the two cases of `Result`. For associativity, if `r` is an error, both sides are that error. If `r` is `ok(x)`, both sides are `flatMap(f(x), g)`. The other two laws follow from the definition in one step.",es:"La demostración de cada ley usa los dos casos de `Result`. En la asociatividad, si `r` es un error, los dos lados son ese error. Si `r` es `ok(x)`, los dos lados son `flatMap(f(x), g)`. Las otras dos leyes se siguen de la definición en un paso."}],evidence:["compiler","tests","proof"]}],u={intro:{en:"Continue in pension-lab. Replace result.ts from lesson 23.2 with this version. It keeps all the functions of that lesson and adds three.",es:"Continúa en pension-lab. Sustituye result.ts de la lección 23.2 por esta versión. Conserva todas las funciones de esa lección y añade tres."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/pension-simple.ts
export function pensionText(text: string): number | string {
  if (!/^[0-9]+$/.test(text)) return 'not-a-number';
  const years = Number(text);
  if (years > 50) return 'out-of-range';
  if (years < 5) return 'too-few-years';
  return years * 1000;
}
`,language:"typescript",kind:"code",comment:{en:"It is a good solution for one rule.",es:"Es una buena solución para una regla."}},{text:`// src/result.ts
export type Result<E, A> =
  | { readonly tag: 'error'; readonly error: E }
  | { readonly tag: 'ok'; readonly value: A };

export function ok<A>(value: A): Result<never, A> {
  return { tag: 'ok', value };
}

export function error<E>(reason: E): Result<E, never> {
  return { tag: 'error', error: reason };
}

export function flatMap<E, A, B>(
  result: Result<E, A>,
  f: (value: A) => Result<E, B>,
): Result<E, B> {
  return result.tag === 'error' ? result : f(result.value);
}

export function bimap<E, F, A, B>(
  f: (error: E) => F,
  g: (value: A) => B,
  result: Result<E, A>,
): Result<F, B> {
  return result.tag === 'error'
    ? { tag: 'error', error: f(result.error) }
    : { tag: 'ok', value: g(result.value) };
}

export type Predicate<A> = (a: A) => boolean;

export function contramap<A, B>(f: (a: A) => B, predicate: Predicate<B>): Predicate<A> {
  return (a) => predicate(f(a));
}
`,language:"typescript",kind:"code",comment:{en:"The new functions are ok, error and flatMap.",es:"Las funciones nuevas son ok, error y flatMap."}},{text:`// src/pension.ts
import { error, flatMap, ok, type Result } from './result.js';

export type Stop = 'not-a-number' | 'out-of-range' | 'too-few-years';

export function parseYears(text: string): Result<Stop, number> {
  return /^[0-9]+$/.test(text) ? ok(Number(text)) : error('not-a-number');
}

export function inRange(years: number): Result<Stop, number> {
  return years >= 0 && years <= 50 ? ok(years) : error('out-of-range');
}

export function enoughYears(years: number): Result<Stop, number> {
  return years >= 5 ? ok(years) : error('too-few-years');
}

export function readYears(text: string): Result<Stop, number> {
  return flatMap(parseYears(text), inRange);
}

export function pension(text: string): Result<Stop, number> {
  return flatMap(flatMap(readYears(text), enoughYears), (years) => ok(years * 1000));
}
`,language:"typescript",kind:"code",comment:{en:"Each check is a function that you can test and use again.",es:"Cada comprobación es una función que puedes probar y usar otra vez."}},{text:`// src/pension-checks.ts
import { flatMap } from './result.js';
import { inRange, parseYears, pension } from './pension.js';

// @ts-expect-error the error is not treated.
export const tooSoon: number = pension('10').value;
// @ts-expect-error inRange needs a number, not the text.
export const skipsAStep = inRange('10');
export const joined = flatMap(parseYears('10'), inRange);
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors.",es:"Las dos líneas marcadas son errores esperados."}},{text:`// test/pension.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { pensionText } from '../dist/pension-simple.js';
import { error, flatMap, ok } from '../dist/result.js';
import { enoughYears, inRange, parseYears, pension, readYears } from '../dist/pension.js';

test('each reason stops the calculation', () => {
  assert.deepEqual(pension('ten'), error('not-a-number'));
  assert.deepEqual(pension('51'), error('out-of-range'));
  assert.deepEqual(pension('4'), error('too-few-years'));
});

test('the limits of the rule are accepted', () => {
  assert.deepEqual(pension('5'), ok(5000));
  assert.deepEqual(pension('50'), ok(50000));
});

test('it agrees with the simple solution', () => {
  for (let years = 0; years < 60; years += 1) {
    const result = pension(String(years));
    const value = result.tag === 'ok' ? result.value : result.error;
    assert.equal(value, pensionText(String(years)));
  }
});

test('a second rule uses the first two checks', () => {
  assert.deepEqual(readYears('4'), ok(4));
});

test('the three laws hold for the samples', () => {
  for (const years of [0, 4, 5, 50, 51]) {
    assert.deepEqual(flatMap(ok(years), inRange), inRange(years));
  }
  for (const text of ['ten', '4', '5', '51']) {
    const r = parseYears(text);
    assert.deepEqual(flatMap(r, ok), r);
    assert.deepEqual(
      flatMap(flatMap(r, inRange), enoughYears),
      flatMap(r, (years) => flatMap(inRange(years), enoughYears)),
    );
  }
});
`,language:"javascript",kind:"code",comment:{en:"The third test compares 60 texts with the simple solution.",es:"La tercera prueba compara 60 textos con la solución simple."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/pension.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 5 tests pass.",es:"Ejecuta las pruebas. Pasan 5 pruebas."}}],notes:[]},c=[{id:"M26.L1.P1",question:{en:"Give the results of `pension('')`, `pension('-3')` and `pension('07')`.",es:"Da los resultados de `pension('')`, `pension('-3')` y `pension('07')`."},answer:{en:"`error('not-a-number')` for the first two, because the text must have one or more digits and nothing else. The third gives `ok(7000)`. If the plan does not want a zero at the start, the rule must say so.",es:"`error('not-a-number')` para los dos primeros, porque el texto debe tener uno o más dígitos y nada más. El tercero da `ok(7000)`. Si el plan no quiere un cero al principio, la regla debe decirlo."}},{id:"M26.L1.P2",question:{en:"Exchange `inRange` and `enoughYears`. Does the code compile? Is there a text with a different result?",es:"Intercambia `inRange` y `enoughYears`. ¿Compila el código? ¿Hay un texto con un resultado distinto?"},answer:{en:"It compiles. No text has a different result, because a number cannot be both below 5 and above 50. With a rule that has two checks for the same number, the order decides the reason. The compiler does not see the difference.",es:"Compila. Ningún texto tiene un resultado distinto, porque un número no puede ser a la vez menor que 5 y mayor que 50. Con una regla en la que dos comprobaciones fallan con el mismo número, el orden decide el motivo. El compilador no ve la diferencia."}},{id:"M26.L1.P3",question:{en:'New fictional rule: "The report lists all the reasons for a record, not only the first." Is `flatMap` the correct tool? Give a reason.',es:"Regla ficticia nueva: «El informe lista todos los motivos de un registro, no solo el primero». ¿Es `flatMap` la herramienta correcta? Da una razón."},answer:{en:"No. `flatMap` does not call the next step after an error, because the next step needs the value. Checks that do not depend on each other can run separately. Then you collect their reasons in a list, and joining lists is a monoid as in lesson 22.2. Choose the structure from the rule.",es:"No. `flatMap` no llama al paso siguiente después de un error, porque el paso siguiente necesita el valor. Las comprobaciones que no dependen unas de otras se pueden ejecutar por separado. Después reúnes sus motivos en una lista, y unir listas es un monoide como en la lección 22.2. Elige la estructura a partir de la regla."}}],m={schemaVersion:5,id:e,moduleId:"M26",title:t,concepts:s,instructionalContract:a,prerequisites:n,version:o,provenance:r,objectives:i,sections:l,example:u,practice:c};export{s as concepts,m as default,u as example,e as id,a as instructionalContract,d as moduleId,i as objectives,c as practice,n as prerequisites,r as provenance,p as schemaVersion,l as sections,t as title,o as version};
//# sourceMappingURL=m26.l1-Ug2SmRHH.js.map
