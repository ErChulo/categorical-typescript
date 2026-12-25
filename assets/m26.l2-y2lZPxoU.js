const d=5,e="M26.L2",u="M26",a={en:"Compose rules that can fail",es:"Componer reglas que pueden fallar"},n=["C-KLEISLI"],t={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M25"],lessons:["M26.L1"]},o={minimum:"7.0.2",features:["discriminated-unions","generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-CTFP-KLEISLI",locator:"4.3 Kleisli Categories",supportedClaim:"A Kleisli arrow from A to B is a function from A to an embellished type derived from B."},{sourceId:"SRC-CTFP-MONAD",locator:"20.1 The Kleisli Category",supportedClaim:"If Kleisli composition is associative and has an identity arrow for each object, the functor is a monad."}],adaptationDescription:"Kleisli arrows and their category come from chapters 4 and 20 of Category Theory for Programmers. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Write a rule as an arrow from A to `Result<E, B>`.",es:"Escribir una regla como una flecha de A a `Result<E, B>`."},{en:"Compose such arrows without a variable for the intermediate result.",es:"Componer esas flechas sin una variable para el resultado intermedio."},{en:"Build a rule for each plan from the same tested parts.",es:"Construir una regla para cada plan con las mismas partes probadas."}],l=[{heading:{en:"Two plans, almost the same",es:"Dos planes casi iguales"},paragraphs:[{en:'The new plan is "the old plan, and one more check". It would be good if the code said exactly that.',es:"El plan nuevo es «el plan viejo y una comprobación más». Sería bueno que el código dijera exactamente eso."},{en:'The rule (fictional): "A member asks for a transfer with a text in cents. The text must be a whole number. The amount must be at least 1000 and at most 500000. Plan B also asks for a multiple of 100. Give the first reason that stops the request."',es:"La regla (ficticia): «Un miembro pide una transferencia con un texto en céntimos. El texto debe ser un número entero. El importe debe ser como mínimo 1000 y como máximo 500000. El plan B también pide un múltiplo de 100. Da el primer motivo que detiene la solicitud»."},{en:"The two plans share three checks. Plan B has one more. The rule for a plan is a list of checks in order.",es:"Los dos planes comparten tres comprobaciones. El plan B tiene una más. La regla de un plan es una serie de comprobaciones en orden."}]},{heading:{en:"Copy the function and add a line",es:"Copia la función y añade una línea"},paragraphs:[{en:"The simple solution has one function for each plan, with one `return` for each check. The function for plan B copies the function for plan A and adds a line.",es:"La solución simple tiene una función para cada plan, con un `return` para cada comprobación. La función del plan B copia la función del plan A y añade una línea."},{en:"With `flatMap` from lesson 26.1 the checks are separate functions, but you must still name the first result and nest the calls. With four checks, the reader sees the calls from the inside to the outside.",es:"Con el `flatMap` de la lección 26.1 las comprobaciones son funciones separadas, pero todavía debes nombrar el primer resultado y anidar las llamadas. Con cuatro comprobaciones, quien lee ve las llamadas de dentro hacia fuera."}],predict:{question:{en:"A member of plan B asks for 950 cents and gets the reason `too-low`. The member asks again, now for 1050 cents. What is the answer?",es:"Un miembro del plan B pide 950 céntimos y recibe el motivo `too-low`. El miembro lo pide otra vez, ahora con 1050 céntimos. ¿Cuál es la respuesta?"},options:[{text:{en:"The request is accepted.",es:"La solicitud se acepta."},correct:!1,feedback:{en:"1050 is not a multiple of 100, so the last check of plan B stops it.",es:"1050 no es múltiplo de 100, así que la última comprobación del plan B la para."}},{text:{en:"The reason `too-low` again",es:"Otra vez el motivo `too-low`"},correct:!1,feedback:{en:"1050 is more than 1000, so this check permits it.",es:"1050 es mayor que 1000, así que esta comprobación lo permite."}},{text:{en:"A new reason, `wrong-step`",es:"Un motivo nuevo, `wrong-step`"},correct:!0,feedback:{en:"950 also had this problem, but the first answer hid it. A rule that gives only the first reason can refuse the same person many times.",es:"950 tenía también este problema, pero la primera respuesta lo ocultó. Una regla que da solo el primer motivo puede rechazar muchas veces a la misma persona."}}]}},{heading:{en:"The Kleisli category",es:"La categoría de Kleisli"},paragraphs:[{en:"Give each check the shape `A → Result<E, B>`. This is an ordinary function in TypeScript. In the Kleisli category of `Result`, it is an arrow from `A` to `B`. The possible error is part of the arrow.",es:"Da a cada comprobación la forma `A → Result<E, B>`. Es una función normal en TypeScript. En la categoría de Kleisli de `Result`, es una flecha de `A` a `B`. El posible error forma parte de la flecha."},{en:"`andThen(f, g)` composes two such arrows: it runs `f`, and it gives the value to `g` if there is one. The identity arrow is `ok`: it accepts each value and changes nothing.",es:"`andThen(f, g)` compone dos flechas de este tipo: ejecuta `f` y da el valor a `g` si existe. La flecha identidad es `ok`: acepta cada valor y no cambia nada."},{en:"The laws below make this a category. So the grouping of the checks is free, and `ok` is the rule without a condition. Now plan A is `andThen(andThen(parseCents, atLeast(1000)), atMost(500000))`, and plan B is `andThen(planA, multipleOf(100))`. The code of plan B says what the rule says: plan A and one more check.",es:"Las leyes de abajo hacen de esto una categoría. Por eso la agrupación de las comprobaciones es libre, y `ok` es la regla sin condición. Ahora el plan A es `andThen(andThen(parseCents, atLeast(1000)), atMost(500000))`, y el plan B es `andThen(planA, multipleOf(100))`. El código del plan B dice lo mismo que la regla: el plan A y una comprobación más."}],statements:[{kind:"definition",name:{en:"Kleisli composition",es:"Composición de Kleisli"},formula:"andThen(f, g) = (a) => flatMap(f(a), g)",meaning:{en:"Run `f`. If it gives a value, give this value to `g`.",es:"Ejecuta `f`. Si da un valor, da ese valor a `g`."}},{kind:"law",name:{en:"Identity",es:"Identidad"},formula:"andThen(ok, f) = f = andThen(f, ok)",meaning:{en:"The rule without a condition changes nothing.",es:"La regla sin condición no cambia nada."}},{kind:"law",name:{en:"Associativity",es:"Asociatividad"},formula:"andThen(andThen(f, g), h) = andThen(f, andThen(g, h))",meaning:{en:"The grouping of the checks is free. Their order is not.",es:"La agrupación de las comprobaciones es libre. Su orden no lo es."}}],figure:{caption:{en:"Each arrow can also stop with an error. The dashed arrow is one rule made from two: it reads the text and tests the limit.",es:"Cada flecha puede además parar con un error. La flecha discontinua es una regla hecha con dos: lee el texto y comprueba el límite."},diagram:{schemaVersion:1,kind:"commutative-diagram",id:"kleisli-triangle",title:"Two checks as one arrow",objects:[{id:"s",label:"string"},{id:"n",label:"number"},{id:"m",label:"number"}],arrows:[{id:"p",label:"parseCents",from:"s",to:"n"},{id:"l",label:"atLeast(1000)",from:"n",to:"m"},{id:"c",label:"andThen(parseCents, atLeast(1000))",from:"s",to:"m"}],equations:[{id:"e1",statement:"(a) => flatMap(parseCents(a), atLeast(1000)) = andThen(parseCents, atLeast(1000))",left:["p","l"],right:["c"]}],layout:{nodes:[{id:"s",x:0,y:0},{id:"n",x:1,y:0},{id:"m",x:2,y:0}]}},values:{s:'"2500"',n:"2500",m:"2500"},unit:{en:"Amounts in cents.",es:"Importes en céntimos."},check:{question:{en:'The text is "abc". Which check gives the error?',es:'El texto es "abc". ¿Qué comprobación da el error?'},options:[{text:{en:"`parseCents`",es:"`parseCents`"},correct:!0,feedback:{en:"After an error there is no number, so `atLeast(1000)` does not run.",es:"Después de un error no hay número, así que `atLeast(1000)` no se ejecuta."}},{text:{en:"`atLeast(1000)`",es:"`atLeast(1000)`"},correct:!1,feedback:{en:"This check needs a number. The text gives none.",es:"Esta comprobación necesita un número. El texto no da ninguno."}}]},after:{values:{s:'"abc"',n:"error",m:"error"}}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that the end of one arrow is the start of the next. It rejects a pipeline that starts with `atLeast(1000)` and continues with `parseCents`. It does not check the limits or the order of two checks on numbers.",es:"El compilador comprueba que el final de una flecha sea el inicio de la siguiente. Rechaza una secuencia que empieza con `atLeast(1000)` y continúa con `parseCents`. No comprueba los límites ni el orden de dos comprobaciones sobre números."},{en:"The tests sample the values around each limit, one text for each reason, and the identity and associativity laws for 6 texts.",es:"Las pruebas muestrean los valores alrededor de cada límite, un texto para cada motivo y las leyes de identidad y asociatividad con 6 textos."},{en:"The proof uses the monad laws of lesson 26.1. `andThen(ok, f)` takes `a` to `flatMap(ok(a), f)`, and this is `f(a)` by left identity. `andThen(f, ok)` takes `a` to `flatMap(f(a), ok)`, and this is `f(a)` by right identity. Associativity follows in the same way. The laws hold for each rule of this shape, so a new plan needs tests for its checks and its order, and not for `andThen`.",es:"La demostración usa las leyes de la mónada de la lección 26.1. `andThen(ok, f)` lleva `a` a `flatMap(ok(a), f)`, que es `f(a)` por la identidad izquierda. `andThen(f, ok)` lleva `a` a `flatMap(f(a), ok)`, que es `f(a)` por la identidad derecha. La asociatividad se sigue de la misma forma. Las leyes valen para cada regla de esta forma, así que un plan nuevo necesita pruebas para sus comprobaciones y su orden, y no para `andThen`."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"Continue in pension-lab. The file result.ts is the same as in lesson 26.1.",es:"Continúa en pension-lab. El archivo result.ts es el mismo de la lección 26.1."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/result.ts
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
`,language:"typescript",kind:"code",comment:{en:"The new functions are ok, error and flatMap.",es:"Las funciones nuevas son ok, error y flatMap."}},{text:`// src/transfer-simple.ts
export function transferForPlanB(text: string): number | string {
  if (!/^[0-9]+$/.test(text)) return 'not-a-number';
  const cents = Number(text);
  if (cents < 1000) return 'too-low';
  if (cents > 500000) return 'too-high';
  if (cents % 100 !== 0) return 'wrong-step';
  return cents;
}
`,language:"typescript",kind:"code",comment:{en:"Plan A needs a copy without the last check.",es:"El plan A necesita una copia sin la última comprobación."}},{text:`// src/transfer.ts
import { error, flatMap, ok, type Result } from './result.js';

export type Reason = 'not-a-number' | 'too-low' | 'too-high' | 'wrong-step';
export type Rule<A, B> = (value: A) => Result<Reason, B>;

export function andThen<A, B, C>(f: Rule<A, B>, g: Rule<B, C>): Rule<A, C> {
  return (value) => flatMap(f(value), g);
}

export const parseCents: Rule<string, number> = (text) =>
  /^[0-9]+$/.test(text) ? ok(Number(text)) : error('not-a-number');

export const atLeast =
  (limit: number): Rule<number, number> =>
  (cents) =>
    cents >= limit ? ok(cents) : error('too-low');

export const atMost =
  (limit: number): Rule<number, number> =>
  (cents) =>
    cents <= limit ? ok(cents) : error('too-high');

export const multipleOf =
  (step: number): Rule<number, number> =>
  (cents) =>
    cents % step === 0 ? ok(cents) : error('wrong-step');

export const planA = andThen(andThen(parseCents, atLeast(1000)), atMost(500000));
export const planB = andThen(planA, multipleOf(100));
`,language:"typescript",kind:"code",comment:{en:"planA and planB are rules made from the same parts.",es:"planA y planB son reglas hechas con las mismas partes."}},{text:`// src/transfer-checks.ts
import { andThen, atLeast, parseCents, type Rule } from './transfer.js';

const fits: Rule<string, number> = andThen(parseCents, atLeast(1000));
export const result = fits('2500');

// @ts-expect-error atLeast gives a number, and parseCents needs a text.
export const wrongOrder = andThen(atLeast(1000), parseCents);
`,language:"typescript",kind:"code",comment:{en:"The last line is an expected error.",es:"La última línea es un error esperado."}},{text:`// test/transfer.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { error, ok } from '../dist/result.js';
import { transferForPlanB } from '../dist/transfer-simple.js';
import { andThen, atLeast, atMost, multipleOf, parseCents, planA, planB } from '../dist/transfer.js';

const texts = ['ten', '999', '1000', '2550', '500000', '500001'];

test('plan A accepts its limits and gives a reason outside them', () => {
  assert.deepEqual(planA('999'), error('too-low'));
  assert.deepEqual(planA('1000'), ok(1000));
  assert.deepEqual(planA('500000'), ok(500000));
  assert.deepEqual(planA('500001'), error('too-high'));
  assert.deepEqual(planA('ten'), error('not-a-number'));
});

test('plan B adds one check', () => {
  assert.deepEqual(planA('2550'), ok(2550));
  assert.deepEqual(planB('2550'), error('wrong-step'));
  for (const text of texts) {
    const result = planB(text);
    const value = result.tag === 'ok' ? result.value : result.error;
    assert.equal(value, transferForPlanB(text));
  }
});

test('ok is the identity for the samples', () => {
  for (const text of texts) {
    assert.deepEqual(andThen(ok, planA)(text), planA(text));
    assert.deepEqual(andThen(planA, ok)(text), planA(text));
  }
});

test('the grouping does not change the result for the samples', () => {
  const low = atLeast(1000);
  const high = atMost(500000);
  const step = multipleOf(100);
  const other = andThen(parseCents, andThen(low, andThen(high, step)));
  for (const text of texts) assert.deepEqual(other(text), planB(text));
});

test('the order decides the reason', () => {
  const stepFirst = andThen(multipleOf(100), atLeast(1000));
  const lowFirst = andThen(atLeast(1000), multipleOf(100));
  assert.deepEqual(stepFirst(950), error('wrong-step'));
  assert.deepEqual(lowFirst(950), error('too-low'));
});
`,language:"javascript",kind:"code",comment:{en:"The last test shows that the grouping is free and the order is not.",es:"La última prueba muestra que la agrupación es libre y el orden no."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/transfer.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 5 tests pass.",es:"Ejecuta las pruebas. Pasan 5 pruebas."}}],notes:[]},p=[{id:"M26.L2.P1",question:{en:"Give the start and the end of each arrow in the Kleisli category: `parseCents`, `atLeast(1000)` and `planB`.",es:"Da el inicio y el final de cada flecha en la categoría de Kleisli: `parseCents`, `atLeast(1000)` y `planB`."},answer:{en:"`parseCents : string → number`, `atLeast(1000) : number → number` and `planB : string → number`. As functions of TypeScript, each one returns `Result<Reason, number>`.",es:"`parseCents : string → number`, `atLeast(1000) : number → number` y `planB : string → number`. Como funciones de TypeScript, cada una devuelve `Result<Reason, number>`."}},{id:"M26.L2.P2",question:{en:"Associativity says that the grouping is free. Can you also change the order of `atLeast(1000)` and `multipleOf(100)`? Use 950 cents.",es:"La asociatividad dice que la agrupación es libre. ¿Puedes cambiar también el orden de `atLeast(1000)` y `multipleOf(100)`? Usa 950 céntimos."},answer:{en:"No. 950 fails both checks, so the first check in the order gives the reason: `too-low` or `wrong-step`. Associativity changes the grouping of the steps and keeps their order.",es:"No. 950 no cumple ninguna de las dos comprobaciones, así que la primera en el orden da el motivo: `too-low` o `wrong-step`. La asociatividad cambia la agrupación de los pasos y conserva su orden."}},{id:"M26.L2.P3",question:{en:'New fictional rule: "Plan C has the checks of plan A, but its maximum is 200000 cents, and the member gets the amount minus a fee of 500 cents." Write plan C. Which part cannot fail?',es:"Regla ficticia nueva: «El plan C tiene las comprobaciones del plan A, pero su máximo es 200000 céntimos, y el miembro recibe el importe menos una comisión de 500 céntimos». Escribe el plan C. ¿Qué parte no puede fallar?"},answer:{en:"`andThen(andThen(andThen(parseCents, atLeast(1000)), atMost(200000)), (cents) => ok(cents - 500))`. The fee cannot fail, so `ok` lifts an ordinary function into an arrow of this category. The result is from 500 to 199500 cents, because the checks come before the fee.",es:"`andThen(andThen(andThen(parseCents, atLeast(1000)), atMost(200000)), (cents) => ok(cents - 500))`. La comisión no puede fallar, así que `ok` convierte una función normal en una flecha de esta categoría. El resultado está entre 500 y 199500 céntimos, porque las comprobaciones vienen antes de la comisión."}}],m={schemaVersion:5,id:e,moduleId:"M26",title:a,concepts:n,instructionalContract:t,prerequisites:s,version:o,provenance:r,objectives:i,sections:l,example:c,practice:p};export{n as concepts,m as default,c as example,e as id,t as instructionalContract,u as moduleId,i as objectives,p as practice,s as prerequisites,r as provenance,d as schemaVersion,l as sections,a as title,o as version};
//# sourceMappingURL=m26.l2-y2lZPxoU.js.map
