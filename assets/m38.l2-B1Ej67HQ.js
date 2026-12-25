const p=5,e="M38.L2",d="M38",a={en:"Decide who must act after a failure",es:"Decide quién debe actuar después de un fallo"},n=["C-ERROR-TAXONOMY"],t={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M37"],lessons:["M38.L1"]},r={minimum:"7.0.2",features:["discriminated-unions","literal-types"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},o={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-TAGGED-UNION",locator:"Description",supportedClaim:"Only one type of a tagged union is in use, and the tag says which one."},{sourceId:"SRC-MDN-ERROR",locator:"Description",supportedClaim:"An Error object is thrown when a runtime error occurs."}],adaptationDescription:"The description of a tagged union comes from the encyclopedia article. The three groups of failures are an exercise of this course. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Divide failures into groups by the next action.",es:"Dividir los fallos en grupos por la acción siguiente."},{en:"Try a step again only when this can help.",es:"Repetir un paso solo cuando esto puede ayudar."},{en:"Keep an unknown failure visible.",es:"Mantener visible un fallo desconocido."}],c=[{heading:{en:"Who must do something now?",es:"¿Quién debe hacer algo ahora?"},paragraphs:[{en:"The program stopped. Sometimes you wait and try again, sometimes the member corrects a word, and sometimes you call a programmer.",es:"El programa se detuvo. Unas veces esperas y lo intentas de nuevo, otras el miembro corrige una palabra y otras llamas a quien programa."},{en:'The rule (fictional): "The program asks another office for the rate of a plan. If the plan is wrong, tell the member. If the other office does not answer, ask again, but not more than 3 times in total. If something else occurs, stop and call a programmer."',es:"La regla (ficticia): «El programa pide a otra oficina la tasa de un plan. Si el plan es incorrecto, dilo al miembro. Si la otra oficina no responde, pregunta otra vez, pero no más de 3 veces en total. Si ocurre otra cosa, para y llama a un programador»."},{en:"The rule has three groups of failures, and each group has a different next action.",es:"La regla tiene tres grupos de fallos, y cada grupo tiene una acción siguiente distinta."}]},{heading:{en:"Try three times, always",es:"Inténtalo tres veces, siempre"},paragraphs:[{en:"The simple solution tries each step 3 times and then gives the message of the last exception. The code is one loop.",es:"La solución simple prueba cada paso 3 veces y después da el mensaje de la última excepción. El código es un solo bucle."},{en:'It asks 3 times about a wrong plan, although the answer cannot change. It also shows a message such as "x is not a function" to the member. The member can do nothing with it.',es:"Pregunta 3 veces por un plan incorrecto, aunque la respuesta no puede cambiar. También muestra al miembro un mensaje como «x is not a function». El miembro no puede hacer nada con él."}],predict:{question:{en:"The other office does not answer the first call, and gives the rate at the second. How many calls does the simple solution make?",es:"La otra oficina no responde a la primera llamada, y da la tasa en la segunda. ¿Cuántas llamadas hace la solución simple?"},options:[{text:{en:"1",es:"1"},correct:!1,feedback:{en:"The first call throws, so the loop continues.",es:"La primera llamada lanza una excepción, así que el bucle continúa."}},{text:{en:"2",es:"2"},correct:!0,feedback:{en:"`return` ends the loop at the first answer. For this group of failures, the simple solution is good.",es:"`return` termina el bucle en la primera respuesta. Con este grupo de fallos, la solución simple es buena."}},{text:{en:"3",es:"3"},correct:!1,feedback:{en:"3 is the largest number of calls, not the fixed number.",es:"3 es el número máximo de llamadas, no el número fijo."}}]}},{heading:{en:"Groups by action",es:"Grupos por acción"},paragraphs:[{en:'Do not begin with the technical cause. Begin with the question "Who can act now?". `input`: the person corrects the input. `temporary`: the program tries again. `defect`: a programmer corrects the program.',es:"No empieces con la causa técnica. Empieza con la pregunta «¿Quién puede actuar ahora?». `input`: la persona corrige la entrada. `temporary`: el programa prueba otra vez. `defect`: un programador corrige el programa."},{en:"Each group is one case of a union with only its own data. The `switch` over the group is at one place, and the compiler checks that it is complete.",es:"Cada grupo es un caso de una unión con solo sus datos. El `switch` sobre el grupo está en un lugar, y el compilador comprueba que esté completo."},{en:"`retry` looks only at the group. It repeats a `temporary` failure while it can, and gives each other failure back immediately. A `defect` keeps the original exception in the field `cause`, so nothing is hidden.",es:"`retry` mira solo el grupo. Repite un fallo `temporary` mientras puede, y devuelve inmediatamente cualquier otro fallo. Un `defect` conserva la excepción original en el campo `cause`, así que nada queda oculto."}],figure:{caption:{en:"Only a `temporary` failure goes down to the next call. Each other answer leaves immediately. At the last call there is no way down, so each answer leaves.",es:"Solo un fallo `temporary` baja a la llamada siguiente. Cualquier otra respuesta sale inmediatamente. En la última llamada no se puede bajar, así que sale cualquier respuesta."},diagram:{schemaVersion:1,kind:"directed-graph",id:"retry-ladder",title:"Only one group goes down",objects:[{id:"a",label:"retry(ask, 3)"},{id:"b",label:"retry(ask, 2)"},{id:"c",label:"retry(ask, 1)"},{id:"x",label:"Answer"},{id:"y",label:"Answer"},{id:"z",label:"Answer"}],arrows:[{id:"f",label:"temporary",from:"a",to:"b"},{id:"g",label:"temporary",from:"b",to:"c"},{id:"h",label:"return",from:"a",to:"x"},{id:"i",label:"return",from:"b",to:"y"},{id:"j",label:"return",from:"c",to:"z"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"b",x:0,y:1},{id:"c",x:0,y:2},{id:"x",x:1,y:0},{id:"y",x:1,y:1},{id:"z",x:1,y:2}]}},values:{x:"≠ temporary",y:"≠ temporary",z:"any"},check:{question:{en:"The first answer is a `temporary` failure, and the second is an `input` failure. How many calls does `retry(ask, 3)` make?",es:"La primera respuesta es un fallo `temporary`, y la segunda es un fallo `input`. ¿Cuántas llamadas hace `retry(ask, 3)`?"},options:[{text:{en:"1",es:"1"},correct:!1,feedback:{en:"The first failure is `temporary`, so there is a second call.",es:"El primer fallo es `temporary`, así que hay una segunda llamada."}},{text:{en:"2",es:"2"},correct:!0,feedback:{en:"One step down, and then the `input` failure leaves. The member must act now.",es:"Un paso hacia abajo, y después sale el fallo `input`. Ahora debe actuar el miembro."}},{text:{en:"3",es:"3"},correct:!1,feedback:{en:"The third call comes only after a second `temporary` failure.",es:"La tercera llamada llega solo después de un segundo fallo `temporary`."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that `messageFor` handles the three groups. It cannot check that a failure is in the correct group.",es:"El compilador comprueba que `messageFor` trate los tres grupos. No puede comprobar que un fallo esté en el grupo correcto."},{en:"The tests count the calls: 1 for a wrong plan, 3 for an office that never answers, and 2 when the second answer is good.",es:"Las pruebas cuentan las llamadas: 1 con un plan incorrecto, 3 con una oficina que nunca responde, y 2 cuando la segunda respuesta es buena."},{en:"A proof that `retry` ends, if each call of `ask` ends: the number of tries that remain is a whole number. Each repeated call makes it 1 smaller, and `retry` does not repeat a call when the number is 1. So there are at most `tries` calls, if `tries` is a whole number from 1.",es:"Una demostración de que `retry` termina, si cada llamada a `ask` termina: el número de intentos que quedan es un número entero. Cada llamada repetida lo hace 1 menor, y `retry` no repite una llamada cuando el número es 1. Por eso hay como máximo `tries` llamadas, si `tries` es un número entero desde 1."}],evidence:["compiler","tests","proof"]}],l={intro:{en:"Continue in pension-lab. Compare a loop that always tries again with groups of failures.",es:"Continúa en pension-lab. Compara un bucle que siempre prueba otra vez con grupos de fallos."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/failure-simple.ts
export function simpleRetry(ask: () => number): number | string {
  let message = '';
  for (let i = 0; i < 3; i += 1) {
    try {
      return ask();
    } catch (cause) {
      message = String(cause);
    }
  }
  return message;
}
`,language:"typescript",kind:"code",comment:{en:"Each exception gives the same action. `String(cause)` changes the exception into a text.",es:"Cada excepción da la misma acción. `String(cause)` convierte la excepción en un texto."}},{text:`// src/failure.ts
export type Failure =
  | { readonly group: 'input'; readonly field: string }
  | { readonly group: 'temporary'; readonly office: string }
  | { readonly group: 'defect'; readonly cause: unknown };

export type Answer<A> =
  | { readonly tag: 'ok'; readonly value: A }
  | { readonly tag: 'failed'; readonly failure: Failure };

export function guarded<A>(ask: () => Answer<A>): Answer<A> {
  try {
    return ask();
  } catch (cause) {
    return { tag: 'failed', failure: { group: 'defect', cause } };
  }
}

export function retry<A>(ask: () => Answer<A>, tries: number): Answer<A> {
  const answer = guarded(ask);
  const again = answer.tag === 'failed' && answer.failure.group === 'temporary' && tries > 1;
  return again ? retry(ask, tries - 1) : answer;
}

export function messageFor(failure: Failure): string {
  switch (failure.group) {
    case 'input':
      return \`Correct the field \${failure.field}.\`;
    case 'temporary':
      return \`The office \${failure.office} does not answer. Come back later.\`;
    case 'defect':
      return 'The program has a problem. We told a programmer.';
  }
}
`,language:"typescript",kind:"code",comment:{en:"`guarded` puts each unexpected exception in the group `defect`.",es:"`guarded` pone cada excepción inesperada en el grupo `defect`."}},{text:`// src/failure-checks.ts
import type { Failure } from './failure.js';

// @ts-expect-error an input failure needs the field.
export const noField: Failure = { group: 'input' };

// @ts-expect-error two groups have no message.
export function incomplete(failure: Failure): string {
  if (failure.group === 'input') return failure.field;
}
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors.",es:"Las dos líneas marcadas son errores esperados."}},{text:`// test/failure.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleRetry } from '../dist/failure-simple.js';
import { messageFor, retry } from '../dist/failure.js';

const failed = (failure) => ({ tag: 'failed', failure });
const wrongPlan = failed({ group: 'input', field: 'plan' });
const noAnswer = failed({ group: 'temporary', office: 'north' });

function office(...answers) {
  const calls = { count: 0 };
  const ask = () => answers[Math.min(calls.count++, answers.length - 1)];
  return { calls, ask };
}

test('a wrong input is not repeated', () => {
  const { ask, calls } = office(wrongPlan);
  assert.deepEqual(retry(ask, 3), wrongPlan);
  assert.equal(calls.count, 1);
});

test('a temporary failure is repeated', () => {
  const never = office(noAnswer);
  assert.deepEqual(retry(never.ask, 3), noAnswer);
  assert.equal(never.calls.count, 3);
  const later = office(noAnswer, { tag: 'ok', value: 5 });
  assert.deepEqual(retry(later.ask, 3), { tag: 'ok', value: 5 });
  assert.equal(later.calls.count, 2);
});

test('an exception is a defect and keeps its cause', () => {
  const cause = new TypeError('x is not a function');
  const answer = retry(() => { throw cause; }, 3);
  assert.equal(answer.failure.group, 'defect');
  assert.equal(answer.failure.cause, cause);
  assert.ok(!messageFor(answer.failure).includes('function'));
});

test('the simple solution shows the technical message', () => {
  const text = simpleRetry(() => { throw new TypeError('x is not a function'); });
  assert.equal(text, 'TypeError: x is not a function');
});
`,language:"javascript",kind:"code",comment:{en:"`calls.count++` gives the count and then adds 1. The function `office` gives the prepared answers in order.",es:"`calls.count++` da la cuenta y después suma 1. La función `office` da en orden las respuestas preparadas."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/failure.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},u=[{id:"M38.L2.P1",question:{en:"Select the group. (a) The text of an amount is `12a`. (b) The disk is full for a short time. (c) A `switch` reaches a case that must not exist.",es:"Elige el grupo. (a) El texto de un importe es `12a`. (b) El disco está lleno durante un tiempo corto. (c) Un `switch` llega a un caso que no debe existir."},answer:{en:"(a) `input`: the person can correct the text. (b) `temporary`: a later try can work. (c) `defect`: only a programmer can correct it.",es:"(a) `input`: la persona puede corregir el texto. (b) `temporary`: un intento posterior puede funcionar. (c) `defect`: solo un programador puede corregirlo."}},{id:"M38.L2.P2",question:{en:"The program sends a payment to the bank. The bank does not answer. Can you use `retry` here? What can occur?",es:"El programa envía un pago al banco. El banco no responde. ¿Puedes usar `retry` aquí? ¿Qué puede ocurrir?"},answer:{en:"Not safely. The bank could make the payment, and only the answer was lost. A second call can pay two times. Use `retry` only for a step that you can repeat with no new effect, or give each payment an id, so that the bank can refuse a second one.",es:"No de forma segura. Es posible que el banco haya hecho el pago y que solo se haya perdido la respuesta. Una segunda llamada puede pagar dos veces. Usa `retry` solo en un paso que puedes repetir sin un efecto nuevo, o da a cada pago un identificador, para que el banco pueda rechazar un segundo pago."}},{id:"M38.L2.P3",question:{en:'New fictional rule: "If the member has no permission, tell the member to speak with the office." Is this one of the three groups? What does the compiler report?',es:"Regla ficticia nueva: «Si el miembro no tiene permiso, dile que hable con la oficina». ¿Es uno de los tres grupos? ¿De qué informa el compilador?"},answer:{en:"It is a new group, because a different person must act: the office. Add `{ group: 'permission'; office: string }`. The compiler reports in `messageFor` that the function has no return for one case. `retry` does not change, because it repeats only `temporary`.",es:"Es un grupo nuevo, porque debe actuar una persona distinta: la oficina. Añade `{ group: 'permission'; office: string }`. El compilador informa en `messageFor` de que la función no tiene un retorno en un caso. `retry` no cambia, porque repite solo `temporary`."}}],m={schemaVersion:5,id:e,moduleId:"M38",title:a,concepts:n,instructionalContract:t,prerequisites:s,version:r,provenance:o,objectives:i,sections:c,example:l,practice:u};export{n as concepts,m as default,l as example,e as id,t as instructionalContract,d as moduleId,i as objectives,u as practice,s as prerequisites,o as provenance,p as schemaVersion,c as sections,a as title,r as version};
//# sourceMappingURL=m38.l2-B1Ej67HQ.js.map
