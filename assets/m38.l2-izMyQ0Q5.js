const d=5,e="M38.L2",p="M38",a={en:"Decide who must act after a failure",es:"Decide quién debe actuar después de un fallo"},t=["C-ERROR-TAXONOMY"],s={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},n={modules:["M37"],lessons:["M38.L1"]},o={minimum:"7.0.2",features:["discriminated-unions","literal-types"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-TAGGED-UNION",locator:"Description",supportedClaim:"Only one type of a tagged union is in use, and the tag says which one."},{sourceId:"SRC-MDN-ERROR",locator:"Description",supportedClaim:"An Error object is thrown when a runtime error occurs."}],adaptationDescription:"The description of a tagged union comes from the encyclopedia article. The three groups of failures are an exercise of this course. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Sort failures by who has to do something about them.",es:"Ordenar los fallos según quién tiene que hacer algo."},{en:"Try again only where that can help.",es:"Reintentar solo donde eso puede ayudar."},{en:"Make sure that a surprise doesn't get swept under the carpet.",es:"Evitar que una sorpresa se esconda debajo de la alfombra."}],l=[{heading:{en:"Who must do something now?",es:"¿Quién debe hacer algo ahora?"},paragraphs:[{en:'You ring somebody up, and nobody answers. So you try again later. You ring up, and a voice says "this number does not exist". Do you try again later? No, you look at the number once more. And if smoke comes out of the telephone, you do neither.',es:"Llamas a alguien y no contesta nadie. Así que lo intentas más tarde. Llamas, y una voz dice «ese número no existe». ¿Lo intentas más tarde? No, vuelves a mirar el número. Y si sale humo del teléfono, no haces ni una cosa ni la otra."},{en:'The rule (fictional): "The program asks another office for the rate of a plan. If the plan is wrong, tell the member. If the other office does not answer, ask again, but not more than 3 times in total. If something else occurs, stop and call a programmer."',es:"La regla (ficticia): «El programa pregunta a otra oficina la tasa de un plan. Si el plan está mal, díselo al miembro. Si la otra oficina no responde, vuelve a preguntar, pero no más de 3 veces en total. Si ocurre otra cosa, para y llama a un programador»."},{en:"Three kinds of failure. And what makes them different isn't what happened. It's what happens next.",es:"Tres clases de fallo. Y lo que las distingue no es lo que ha pasado. Es lo que pasa después."}]},{heading:{en:"If in doubt, once more",es:"En caso de duda, otra vez"},paragraphs:[{en:"A loop that tries everything up to 3 times, and shows the last message if it still didn't work. Quickly written, and against a shaky connection it really does help.",es:"Un bucle que lo intenta todo hasta 3 veces y, si aun así no ha funcionado, muestra el último mensaje. Se escribe enseguida, y contra una conexión inestable ayuda de verdad."},{en:`But it also asks 3 times about a plan that doesn't exist, as if the answer might get better. And if there's a mistake in the program itself, the member gets to read "x is not a function". What are they supposed to do with that? Rewrite the function?`,es:"Pero también pregunta 3 veces por un plan que no existe, como si la respuesta pudiera mejorar. Y si el fallo está en el propio programa, al miembro le toca leer «x is not a function». ¿Qué se supone que haga con eso? ¿Reescribir la función?"}],predict:{question:{en:"The other office doesn't answer the first call. At the second, it gives the rate. How many calls does the simple solution make?",es:"La otra oficina no responde a la primera llamada. A la segunda da la tasa. ¿Cuántas llamadas hace la solución sencilla?"},options:[{text:{en:"1",es:"1"},correct:!1,feedback:{en:"The first one throws, and the loop goes round again.",es:"La primera lanza una excepción, y el bucle da otra vuelta."}},{text:{en:"2",es:"2"},correct:!0,feedback:{en:"Right. At the first good answer, `return` leaves the loop. For this kind of failure, the simple solution is just right.",es:"Eso es. A la primera buena respuesta, `return` sale del bucle. Para esta clase de fallo, la solución sencilla es justo lo que hace falta."}},{text:{en:"3",es:"3"},correct:!1,feedback:{en:"3 is the most it will do, not what it always does.",es:"3 es lo máximo que hace, no lo que hace siempre."}}]}},{heading:{en:"Who's next?",es:"¿A quién le toca?"},paragraphs:[{en:"We could sort failures by their cause: network, disk, typing error. It would be a long list, and it wouldn't help. Ask instead: who can do something about it now? If it's the person at the screen, we call it `input`. If it's enough to wait a little, it's `temporary`. And if only a programmer can help, it's a `defect`. Those are three groups, and there's exactly one thing to do for each.",es:"Podríamos ordenar los fallos por su causa: red, disco, error al teclear. Sería una lista larga, y no ayudaría. Pregunta mejor: ¿quién puede hacer algo ahora? Si es la persona que está ante la pantalla, lo llamamos `input`. Si basta con esperar un poco, es `temporary`. Y si solo puede ayudar un programador, es un `defect`. Son tres grupos, y para cada uno hay exactamente una cosa que hacer."},{en:"As always, each group is a case of a union, with the data that it needs. For `input` that's the field, so that we can say what to correct. The `switch` over the groups is in one place, and the compiler watches over it.",es:"Como siempre, cada grupo es un caso de una unión, con los datos que necesita. En `input` es el campo, para poder decir qué hay que corregir. El `switch` sobre los grupos está en un solo sitio, y el compilador lo vigila."},{en:"`retry` doesn't need to know anything about offices or plans. It only looks at the group. `temporary`, and still some tries left? Once more. Everything else goes back at once. And what about the things that nobody expected? `guarded` catches them and puts them in `defect`, together with the original exception, in `cause`. So the member reads a friendly sentence, and the programmer still gets to see what really happened.",es:"`retry` no necesita saber nada de oficinas ni de planes. Solo mira el grupo. ¿`temporary`, y todavía quedan intentos? Otra vez. Todo lo demás vuelve enseguida. ¿Y las cosas que nadie esperaba? `guarded` las atrapa y las mete en `defect`, junto con la excepción original, en `cause`. Así el miembro lee una frase amable, y el programador ve de todos modos qué ha pasado de verdad."}],figure:{caption:{en:"Only `temporary` leads down to the next call. Any other answer leaves at once, to the side. From the last call there's no way down any more, so whatever comes, it's the result.",es:"Solo `temporary` lleva abajo, a la siguiente llamada. Cualquier otra respuesta sale enseguida, por el lado. Desde la última llamada ya no se puede bajar más, así que, venga lo que venga, es el resultado."},diagram:{schemaVersion:1,kind:"directed-graph",id:"retry-ladder",title:"Only one group goes down",objects:[{id:"a",label:"retry(ask, 3)"},{id:"b",label:"retry(ask, 2)"},{id:"c",label:"retry(ask, 1)"},{id:"x",label:"Answer"},{id:"y",label:"Answer"},{id:"z",label:"Answer"}],arrows:[{id:"f",label:"temporary",from:"a",to:"b"},{id:"g",label:"temporary",from:"b",to:"c"},{id:"h",label:"return",from:"a",to:"x"},{id:"i",label:"return",from:"b",to:"y"},{id:"j",label:"return",from:"c",to:"z"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"b",x:0,y:1},{id:"c",x:0,y:2},{id:"x",x:1,y:0},{id:"y",x:1,y:1},{id:"z",x:1,y:2}]}},values:{x:"≠ temporary",y:"≠ temporary",z:"any"},check:{question:{en:"The first answer is `temporary`, and the second is `input`. How many calls does `retry(ask, 3)` make?",es:"La primera respuesta es `temporary`, y la segunda, `input`. ¿Cuántas llamadas hace `retry(ask, 3)`?"},options:[{text:{en:"1",es:"1"},correct:!1,feedback:{en:"After a `temporary` it's worth trying again, so there's at least a second one.",es:"Después de un `temporary` merece la pena volver a intentarlo, así que hay al menos una segunda."}},{text:{en:"2",es:"2"},correct:!0,feedback:{en:"Right. Once down, and then out to the side. Now it's the member's turn.",es:"Eso es. Una vez hacia abajo y luego fuera por el lado. Ahora le toca al miembro."}},{text:{en:"3",es:"3"},correct:!1,feedback:{en:"A third call would need a second `temporary`. But the second answer was something else.",es:"Para una tercera llamada haría falta un segundo `temporary`. Pero la segunda respuesta fue otra cosa."}}]}}},{heading:{en:"Will it ever stop?",es:"¿Se parará alguna vez?"},paragraphs:[{en:"The compiler makes sure that `messageFor` has a sentence for all three groups. Whether you've put a failure into the right group, it can't judge.",es:"El compilador se asegura de que `messageFor` tenga una frase para los tres grupos. Si has puesto un fallo en el grupo correcto no lo puede juzgar."},{en:"The tests count the calls: 1 for a wrong plan, 3 for an office that never answers, 2 if the second answer is good.",es:"Las pruebas cuentan las llamadas: 1 con un plan equivocado, 3 con una oficina que no responde nunca, 2 si la segunda respuesta es buena."},{en:"Whenever something calls itself, you should ask whether it ever stops. Here, `tries` is a whole number. With every repeated call it gets smaller by 1, and at 1 there's no more repeating. So you can count it on your fingers: at most `tries` calls. (As long as each single call comes to an end, and you've begun with a whole number from 1 on.)",es:"Siempre que algo se llama a sí mismo, conviene preguntarse si se para alguna vez. Aquí `tries` es un número entero. Con cada llamada repetida baja en 1, y con 1 ya no se repite más. Así que se puede contar con los dedos: como mucho `tries` llamadas. (Siempre que cada llamada termine y que hayas empezado con un número entero a partir de 1)."}],evidence:["compiler","tests","proof"]}],u={intro:{en:"In `pension-lab`, find out for each failure whose turn it is.",es:"En `pension-lab`, averigua en cada fallo a quién le toca."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/failure-simple.ts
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
`,language:"typescript",kind:"code",comment:{en:"To this loop, all exceptions are the same. `String(cause)` turns them into a text.",es:"Para este bucle, todas las excepciones son iguales. `String(cause)` las convierte en un texto."}},{text:`// src/failure.ts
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
`,language:"typescript",kind:"code",comment:{en:"`guarded` turns whatever nobody expected into a `defect`. `retry` asks a single question about the group.",es:"`guarded` convierte en `defect` lo que nadie esperaba. `retry` hace una sola pregunta sobre el grupo."}},{text:`// src/failure-checks.ts
import type { Failure } from './failure.js';

// @ts-expect-error an input failure needs the field.
export const noField: Failure = { group: 'input' };

// @ts-expect-error two groups have no message.
export function incomplete(failure: Failure): string {
  if (failure.group === 'input') return failure.field;
}
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose: an `input` that doesn't say which field, and groups without a sentence.",es:"Dos errores a propósito: un `input` que no dice qué campo es y grupos sin frase."}},{text:`// test/failure.test.js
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
`,language:"javascript",kind:"code",comment:{en:"`office` plays the other office and gives prepared answers, one after the other. `calls.count++` hands out the count and then adds 1.",es:"`office` hace de la otra oficina y da respuestas preparadas, una detrás de otra. `calls.count++` entrega la cuenta y después suma 1."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/failure.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},c=[{id:"M38.L2.P1",question:{en:"Which group? (a) Somebody has typed `12a` as an amount. (b) The disk is full, but will be cleared in a minute. (c) A `switch` gets to a case that shouldn't exist.",es:"¿Qué grupo? (a) Alguien ha escrito `12a` como importe. (b) El disco está lleno, pero dentro de un minuto se vaciará. (c) Un `switch` llega a un caso que no debería existir."},answer:{en:"(a) `input`: the person can put it right. (b) `temporary`: later it may well work. (c) `defect`: only somebody who can change the program is any help there.",es:"(a) `input`: lo puede corregir la propia persona. (b) `temporary`: más tarde puede que funcione. (c) `defect`: ahí solo ayuda alguien que pueda cambiar el programa."}},{id:"M38.L2.P2",question:{en:"The program sends a payment to the bank, and no answer comes back. That's `temporary`, isn't it? May you use `retry`?",es:"El programa envía un pago al banco, y no vuelve ninguna respuesta. Eso es `temporary`, ¿no? ¿Puedes usar `retry`?"},answer:{en:`Careful! "No answer" doesn't mean "nothing has happened". Perhaps the bank has paid, and only the answer got lost. Then you pay twice. Only repeat something that does no harm the second time. Or give each payment an id, so that the bank can say: I've had that one already.`,es:"¡Cuidado! «Sin respuesta» no significa «no ha pasado nada». Quizá el banco ha pagado y solo se perdió la respuesta. Entonces pagas dos veces. Repite solo lo que no haga daño la segunda vez. O da a cada pago un id, para que el banco pueda decir: ese ya lo tengo."}},{id:"M38.L2.P3",question:{en:'A new fictional rule: "If the member has no permission, tell the member to speak with the office." Does that fit into one of our groups? What does the compiler say?',es:"Una nueva regla ficticia: «Si el miembro no tiene permiso, dile que hable con la oficina». ¿Encaja en uno de nuestros grupos? ¿Qué dice el compilador?"},answer:{en:"No, because now somebody else has to act: the office. So it's a fourth group, `{ group: 'permission'; office: string }`. The compiler reports `messageFor`, where one case has no sentence yet. `retry` stays as it is, since it only ever repeats `temporary`.",es:"No, porque ahora tiene que actuar otra persona: la oficina. Así que es un cuarto grupo, `{ group: 'permission'; office: string }`. El compilador señala `messageFor`, donde a un caso le falta todavía su frase. `retry` se queda como está, porque solo repite `temporary`."}}],h={schemaVersion:5,id:e,moduleId:"M38",title:a,concepts:t,instructionalContract:s,prerequisites:n,version:o,provenance:r,objectives:i,sections:l,example:u,practice:c};export{t as concepts,h as default,u as example,e as id,s as instructionalContract,p as moduleId,i as objectives,c as practice,n as prerequisites,r as provenance,d as schemaVersion,l as sections,a as title,o as version};
//# sourceMappingURL=m38.l2-izMyQ0Q5.js.map
