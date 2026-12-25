const p=5,e="M39.L1",u="M39",a={en:"Wait for an answer, and stop waiting",es:"Espera una respuesta y deja de esperar"},s=["C-PROMISES-CANCELLATION"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},t={modules:["M38"],lessons:[]},o={minimum:"7.0.2",features:["generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-MDN-PROMISE-DESCRIPTION",locator:"Description",supportedClaim:"A promise is a proxy for a value that is not necessarily known when the promise is created."},{sourceId:"SRC-MDN-ASYNC-FUNCTION",locator:"Description",supportedClaim:"An async function returns a new promise at each call."},{sourceId:"SRC-MDN-ABORT-CONTROLLER",locator:"AbortController",supportedClaim:"A controller object can abort one or more operations through its signal."},{sourceId:"SRC-NODE-EVENT-LOOP",locator:"What is the Event Loop?",supportedClaim:"The event loop lets Node.js wait for operations and not block, although it uses one JavaScript thread by default."}],adaptationDescription:"The descriptions of promises, async functions and AbortController come from MDN. The description of the event loop comes from the Node.js guide. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Read a promise with `await`.",es:"Leer una promesa con `await`."},{en:"Start two independent questions together.",es:"Empezar juntas dos preguntas independientes."},{en:"Cancel work with a signal.",es:"Cancelar un trabajo con una señal."}],l=[{heading:{en:"Two questions and a wait",es:"Dos preguntas y una espera"},paragraphs:[{en:"You ask a question by letter, and you do other work until the answer comes. Your program can do the same.",es:"Haces una pregunta por carta y haces otro trabajo hasta que llega la respuesta. Tu programa puede hacer lo mismo."},{en:'The rule (fictional): "One office knows the salary of a member, and another office knows the years of service. Ask the two offices and calculate the pension: 2 percent of the salary for each year. The member can cancel. After that, do not ask another office."',es:"La regla (ficticia): «Una oficina conoce el salario de un miembro, y otra oficina conoce los años de servicio. Pregunta a las dos oficinas y calcula la pensión: el 2 por ciento del salario por cada año. El miembro puede cancelar. Después de eso, no preguntes a otra oficina»."},{en:"An answer comes later, not immediately. The program must not stop while it waits.",es:"Una respuesta llega más tarde, no inmediatamente. El programa no debe parar mientras espera."}]},{heading:{en:"One question, then the next",es:"Una pregunta y luego la siguiente"},paragraphs:[{en:"A promise is a value that stands for an answer that comes later. An `async` function always gives a promise. In it, `await p` waits for the answer of `p` and gives it. During the wait, Node.js can do other work.",es:"Una promesa es un valor que representa una respuesta que llega más tarde. Una función `async` da siempre una promesa. En ella, `await p` espera la respuesta de `p` y la da. Durante la espera, Node.js puede hacer otro trabajo."},{en:"The simple solution waits for the salary, then asks for the years, and then waits again. It is easy to read. But the second question does not need the first answer. If each office needs 1 second, the member waits 2 seconds.",es:"La solución simple espera el salario, después pregunta por los años y después espera otra vez. Es fácil de leer. Pero la segunda pregunta no necesita la primera respuesta. Si cada oficina necesita 1 segundo, el miembro espera 2 segundos."}],predict:{question:{en:"The salary office needs 1 second, and the years office needs 3 seconds. How long does the simple solution wait?",es:"La oficina de salarios necesita 1 segundo, y la oficina de años necesita 3 segundos. ¿Cuánto espera la solución simple?"},options:[{text:{en:"3 seconds",es:"3 segundos"},correct:!1,feedback:{en:"The second question starts only after the first answer. The two times add.",es:"La segunda pregunta empieza solo después de la primera respuesta. Los dos tiempos se suman."}},{text:{en:"4 seconds",es:"4 segundos"},correct:!0,feedback:{en:"1 + 3 = 4. The next section makes this shorter.",es:"1 + 3 = 4. La sección siguiente lo acorta."}}]}},{heading:{en:"Together, and with a signal",es:"Juntas y con una señal"},paragraphs:[{en:"`Promise.all([p, q])` receives promises that already started, and gives one promise for the two answers. This is the applicative form of module 25: the parts are independent. Use `await` in order only when one question needs the answer before it.",es:"`Promise.all([p, q])` recibe promesas que ya han empezado, y da una promesa para las dos respuestas. Es la forma aplicativa del módulo 25: las partes son independientes. Usa `await` en orden solo cuando una pregunta necesita la respuesta anterior."},{en:"If one of the two fails, `Promise.all` fails with this reason. The other question continues, because a promise has no function to stop it.",es:"Si una de las dos falla, `Promise.all` falla con ese motivo. La otra pregunta continúa, porque una promesa no tiene una función para pararla."},{en:"To cancel, give each step a signal. `const controller = new AbortController()` makes a pair: `controller.signal` for the steps, and `controller.abort()` for the member. A step calls `signal.throwIfAborted()` before it starts new work. Cancellation is an agreement: a step that does not look at the signal does not stop.",es:"Para cancelar, da a cada paso una señal. `const controller = new AbortController()` crea un par: `controller.signal` para los pasos, y `controller.abort()` para el miembro. Un paso llama a `signal.throwIfAborted()` antes de empezar un trabajo nuevo. La cancelación es un acuerdo: un paso que no mira la señal no para."}],chart:{kind:"schedule",caption:{en:"Each bar is one question from its start to its answer. Select 1 for `await` in order. Select 2 for `Promise.all`: the time is then the longest bar, and not the sum.",es:"Cada barra es una pregunta, desde su inicio hasta su respuesta. Elige 1 para `await` en orden. Elige 2 para `Promise.all`: el tiempo es entonces la barra más larga, y no la suma."},input:{en:"Open questions",es:"Preguntas abiertas"},start:1,unit:{en:"Time in seconds.",es:"Tiempo en segundos."},tasks:[{name:{en:"salary",es:"salario"},seconds:1},{name:{en:"years",es:"años"},seconds:3}],check:{question:{en:"A new rule: the question about the years needs the salary. How many questions can be open at the same time?",es:"Una regla nueva: la pregunta sobre los años necesita el salario. ¿Cuántas preguntas pueden estar abiertas al mismo tiempo?"},options:[{text:{en:"1",es:"1"},correct:!0,feedback:{en:"The second question needs the first answer, so use `await` in order.",es:"La segunda pregunta necesita la primera respuesta, así que usa `await` en orden."}},{text:{en:"2",es:"2"},correct:!1,feedback:{en:"`Promise.all` starts the two questions before an answer exists.",es:"`Promise.all` empieza las dos preguntas antes de que exista una respuesta."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that you do not use a promise as a number. If you forget `await` in a calculation, you get an error. It does not check that each step looks at the signal.",es:"El compilador comprueba que no uses una promesa como un número. Si olvidas `await` en un cálculo, recibes un error. No comprueba que cada paso mire la señal."},{en:"The tests use offices that answer immediately and write each event in a list. So they test the order of the events, and not the time in milliseconds. A test of time can fail on a slow computer.",es:"Las pruebas usan oficinas que responden inmediatamente y escriben cada evento en una lista. Así prueban el orden de los eventos, y no el tiempo en milisegundos. Una prueba de tiempo puede fallar en un ordenador lento."},{en:"A proof about the start: in `pensionTogether`, the two calls are in the same list, before the `await`. JavaScript calculates the full list first. So the two questions start before the program waits for one of them.",es:"Una demostración sobre el inicio: en `pensionTogether`, las dos llamadas están en la misma lista, antes del `await`. JavaScript calcula primero la lista completa. Por eso las dos preguntas empiezan antes de que el programa espere una de ellas."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"Continue in pension-lab. Compare two waits in order with one wait for two answers.",es:"Continúa en pension-lab. Compara dos esperas en orden con una espera de dos respuestas."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/reads-simple.ts
export type Ask = (memberId: string, signal: AbortSignal) => Promise<number>;

export async function simplePension(
  id: string,
  salaryOf: Ask,
  yearsOf: Ask,
  signal: AbortSignal,
): Promise<number> {
  const salary = await salaryOf(id, signal);
  const years = await yearsOf(id, signal);
  return Math.floor((salary * 2 * years) / 100);
}
`,language:"typescript",kind:"code",comment:{en:"The second question starts after the first answer.",es:"La segunda pregunta empieza después de la primera respuesta."}},{text:`// src/reads.ts
import type { Ask } from './reads-simple.js';

export async function pensionTogether(
  id: string,
  salaryOf: Ask,
  yearsOf: Ask,
  signal: AbortSignal,
): Promise<number> {
  signal.throwIfAborted();
  const [salary, years] = await Promise.all([salaryOf(id, signal), yearsOf(id, signal)]);
  signal.throwIfAborted();
  return Math.floor((salary * 2 * years) / 100);
}

// Ask for the members in order. Stop before the next member after a cancellation.
export async function pensionsOf(
  ids: readonly string[],
  pensionOf: (id: string) => Promise<number>,
  signal: AbortSignal,
): Promise<{ readonly done: readonly number[]; readonly cancelled: boolean }> {
  const done: number[] = [];
  for (const id of ids) {
    if (signal.aborted) return { done, cancelled: true };
    done.push(await pensionOf(id));
  }
  return { done, cancelled: false };
}
`,language:"typescript",kind:"code",comment:{en:"`throwIfAborted` throws after a cancellation. `signal.aborted` is `true` or `false`, so `pensionsOf` can keep the finished answers.",es:"`throwIfAborted` lanza una excepción después de una cancelación. `signal.aborted` es `true` o `false`, así que `pensionsOf` puede conservar las respuestas terminadas."}},{text:`// src/reads-checks.ts
import type { Ask } from './reads-simple.js';

// @ts-expect-error a promise is not a number.
export const noAwait = (ask: Ask, s: AbortSignal): number => ask('P-1', s) * 2;

// @ts-expect-error an async function gives a promise.
export const asyncNumber = async (ask: Ask, s: AbortSignal): number => (await ask('P-1', s)) * 2;

// This step has the correct type, but it ignores the signal.
export const deaf: Ask = async () => 5;
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors. `deaf` ignores a cancellation.",es:"Las dos líneas marcadas son errores esperados. `deaf` ignora una cancelación."}},{text:`// test/reads.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simplePension } from '../dist/reads-simple.js';
import { pensionTogether, pensionsOf } from '../dist/reads.js';

function offices() {
  const events = [];
  const office = (name, value) => async (_id, signal) => {
    signal.throwIfAborted();
    events.push(\`ask \${name}\`);
    await Promise.resolve();
    events.push(\`answer \${name}\`);
    return value;
  };
  return { events, salaryOf: office('salary', 300000), yearsOf: office('years', 10) };
}

test('the two solutions give the same pension', async () => {
  const { salaryOf, yearsOf } = offices();
  const { signal } = new AbortController();
  assert.equal(await simplePension('P-1', salaryOf, yearsOf, signal), 60000);
  assert.equal(await pensionTogether('P-1', salaryOf, yearsOf, signal), 60000);
});

test('the order of the events is different', async () => {
  const { signal } = new AbortController();
  const a = offices();
  await simplePension('P-1', a.salaryOf, a.yearsOf, signal);
  assert.deepEqual(a.events, ['ask salary', 'answer salary', 'ask years', 'answer years']);
  const b = offices();
  await pensionTogether('P-1', b.salaryOf, b.yearsOf, signal);
  assert.deepEqual(b.events, ['ask salary', 'ask years', 'answer salary', 'answer years']);
});

test('after a cancellation, no office gets a question', async () => {
  const controller = new AbortController();
  controller.abort();
  const { events, salaryOf, yearsOf } = offices();
  await assert.rejects(pensionTogether('P-1', salaryOf, yearsOf, controller.signal));
  assert.deepEqual(events, []);
});

test('a cancellation in the middle keeps the finished answers', async () => {
  const controller = new AbortController();
  const pensionOf = async (id) => {
    if (id === 'P-2') controller.abort();
    return id.length;
  };
  const result = await pensionsOf(['P-1', 'P-2', 'P-3'], pensionOf, controller.signal);
  assert.deepEqual(result, { done: [3, 3], cancelled: true });
});
`,language:"javascript",kind:"code",comment:{en:"`Promise.resolve()` is a promise that already has its answer. `assert.rejects` passes when the promise fails.",es:"`Promise.resolve()` es una promesa que ya tiene su respuesta. `assert.rejects` pasa cuando la promesa falla."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/reads.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},d=[{id:"M39.L1.P1",question:{en:"Which questions can start together? (a) The salary and the address of one member. (b) The id of the employer, and then the rate of this employer.",es:"¿Qué preguntas pueden empezar juntas? (a) El salario y la dirección de un miembro. (b) El identificador del empleador, y después la tasa de este empleador."},answer:{en:"(a) Together, with `Promise.all`: the two are independent. (b) In order, with two `await`: the second question needs the first answer. This is the difference between an applicative and a monad (modules 25 and 26).",es:"(a) Juntas, con `Promise.all`: las dos son independientes. (b) En orden, con dos `await`: la segunda pregunta necesita la primera respuesta. Es la diferencia entre un aplicativo y una mónada (módulos 25 y 26)."}},{id:"M39.L1.P2",question:{en:"In the last test, the member cancels during the question for P-2. Why does the result contain the answer for P-2?",es:"En la última prueba, el miembro cancela durante la pregunta de P-2. ¿Por qué contiene el resultado la respuesta de P-2?"},answer:{en:"`pensionsOf` looks at the signal only before each question. The question for P-2 already started, and this `pensionOf` ignores the signal, so it finishes. The program stops before P-3.",es:"`pensionsOf` mira la señal solo antes de cada pregunta. La pregunta de P-2 ya había empezado, y esta función `pensionOf` ignora la señal, así que termina. El programa para antes de P-3."}},{id:"M39.L1.P3",question:{en:'New fictional rule: "A third office knows a bonus in cents. Add it to the pension." Write the new lines of `pensionTogether`. Which tests change?',es:"Regla ficticia nueva: «Una tercera oficina conoce una prima en céntimos. Súmala a la pensión». Escribe las líneas nuevas de `pensionTogether`. ¿Qué pruebas cambian?"},answer:{en:"Add the parameter `bonusOf: Ask` after `yearsOf`. Write `const [salary, years, bonus] = await Promise.all([salaryOf(id, signal), yearsOf(id, signal), bonusOf(id, signal)])` and `return Math.floor((salary * 2 * years) / 100) + bonus`. The first three tests change: `offices` needs a third office, each call of `pensionTogether` needs it, and the pension and the list of events are different. Without this change the third test still passes, but for a wrong reason. The simple solution then gives a different pension, unless you change it also.",es:"Añade el parámetro `bonusOf: Ask` después de `yearsOf`. Escribe `const [salary, years, bonus] = await Promise.all([salaryOf(id, signal), yearsOf(id, signal), bonusOf(id, signal)])` y `return Math.floor((salary * 2 * years) / 100) + bonus`. Las tres primeras pruebas cambian: `offices` necesita una tercera oficina, cada llamada a `pensionTogether` la necesita, y la pensión y la lista de eventos son distintas. Sin este cambio la tercera prueba todavía pasa, pero por una razón incorrecta. La solución simple da entonces una pensión distinta, si no la cambias también."}}],m={schemaVersion:5,id:e,moduleId:"M39",title:a,concepts:s,instructionalContract:n,prerequisites:t,version:o,provenance:r,objectives:i,sections:l,example:c,practice:d};export{s as concepts,m as default,c as example,e as id,n as instructionalContract,u as moduleId,i as objectives,d as practice,t as prerequisites,r as provenance,p as schemaVersion,l as sections,a as title,o as version};
//# sourceMappingURL=m39.l1-D2z4Nhf-.js.map
