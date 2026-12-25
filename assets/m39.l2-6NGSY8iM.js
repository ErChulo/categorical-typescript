const d=5,e="M39.L2",u="M39",s={en:"Ask a few at the same time",es:"Pregunta a unos pocos al mismo tiempo"},a=["C-BOUNDED-CONCURRENCY"],t={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},n={modules:["M38"],lessons:["M39.L1"]},o={minimum:"7.0.2",features:["generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-MDN-PROMISE-CONCURRENCY",locator:"Promise concurrency",supportedClaim:"Promise.all fulfills when all the promises fulfill, and rejects when one rejects."},{sourceId:"SRC-NODE-EVENT-LOOP-PHASES",locator:"Phases Overview",supportedClaim:"The event loop has phases, and each phase runs its waiting callbacks."}],adaptationDescription:"The behavior of Promise.all comes from MDN. The phases of the event loop come from the Node.js guide. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Start a limited number of questions.",es:"Empezar un número limitado de preguntas."},{en:"Keep the answers in the order of the input.",es:"Conservar las respuestas en el orden de la entrada."},{en:"Test the limit with a counter.",es:"Probar el límite con un contador."}],l=[{heading:{en:"Not more than two at a time",es:"No más de dos a la vez"},paragraphs:[{en:"Ask five questions together, and the other office is angry. Ask them one by one, and you wait too long.",es:"Haz cinco preguntas juntas y la otra oficina se enfada. Hazlas una por una y esperas demasiado."},{en:'The rule (fictional): "Ask another office for the data of 5 members. The office permits not more than 2 questions at the same time. Show the answers in the order of the list, also if a later answer comes first."',es:"La regla (ficticia): «Pide a otra oficina los datos de 5 miembros. La oficina no permite más de 2 preguntas al mismo tiempo. Muestra las respuestas en el orden de la lista, también si una respuesta posterior llega primero»."}]},{heading:{en:"One by one, or all together",es:"Una por una, o todas juntas"},paragraphs:[{en:"There are two simple solutions. A `for` loop with `await` asks one question after the other. `Promise.all(ids.map(ask))` starts all the questions together. Each one is short and is often the best solution.",es:"Hay dos soluciones simples. Un bucle `for` con `await` hace una pregunta después de otra. `Promise.all(ids.map(ask))` empieza todas las preguntas juntas. Cada una es corta y es a menudo la mejor solución."},{en:"Here the first is slow, and the second breaks the limit: 5 questions start at the same time.",es:"Aquí la primera es lenta, y la segunda rompe el límite: 5 preguntas empiezan al mismo tiempo."}],predict:{question:{en:"The 5 questions need 3, 1, 1, 2 and 1 seconds. How long does `Promise.all` with all of them wait?",es:"Las 5 preguntas necesitan 3, 1, 1, 2 y 1 segundos. ¿Cuánto espera `Promise.all` con todas?"},options:[{text:{en:"3 seconds",es:"3 segundos"},correct:!0,feedback:{en:"All start together, so the longest question gives the time. But 5 open questions break the rule.",es:"Todas empiezan juntas, así que la pregunta más larga da el tiempo. Pero 5 preguntas abiertas rompen la regla."}},{text:{en:"8 seconds",es:"8 segundos"},correct:!1,feedback:{en:"This is the sum: the time of the loop that asks one by one.",es:"Esta es la suma: el tiempo del bucle que pregunta una por una."}}]}},{heading:{en:"Workers and one list",es:"Trabajadores y una lista"},paragraphs:[{en:"Think of 2 workers and one list of tasks. Each worker takes the next index, asks, writes the answer at this index, and takes the next one. The number of workers is the limit.",es:"Piensa en 2 trabajadores y una lista de tareas. Cada trabajador toma el índice siguiente, pregunta, escribe la respuesta en este índice y toma el siguiente. El número de trabajadores es el límite."},{en:"The line `const index = next++` gives the index and adds 1. No other code runs in the middle of it, because the JavaScript code of the program runs on one thread, and another worker can run only at an `await`. So two workers never take the same task.",es:"La línea `const index = next++` da el índice y suma 1. Ningún otro código se ejecuta en medio, porque el código JavaScript del programa se ejecuta en un solo hilo, y otro trabajador puede ejecutarse solo en un `await`. Por eso dos trabajadores nunca toman la misma tarea."},{en:"If one question fails, the promise of its worker fails, and `Promise.all` gives this failure. The variable `failed` tells the other workers to take no new task.",es:"Si una pregunta falla, falla la promesa de su trabajador, y `Promise.all` da este fallo. La variable `failed` dice a los otros trabajadores que no tomen una tarea nueva."}],chart:{kind:"schedule",caption:{en:"Five questions for one office. Change the number of workers. A worker that becomes free takes the next question of the list.",es:"Cinco preguntas para una oficina. Cambia el número de trabajadores. Un trabajador que queda libre toma la pregunta siguiente de la lista."},input:{en:"Workers",es:"Trabajadores"},start:2,permitted:2,unit:{en:"Time in seconds.",es:"Tiempo en segundos."},tasks:[{name:{en:"1",es:"1"},seconds:3},{name:{en:"2",es:"2"},seconds:1},{name:{en:"3",es:"3"},seconds:1},{name:{en:"4",es:"4"},seconds:2},{name:{en:"5",es:"5"},seconds:1}],check:{question:{en:"With 2 workers, the answer to question 2 comes before the answer to question 1. Where does the program write it?",es:"Con 2 trabajadores, la respuesta a la pregunta 2 llega antes que la respuesta a la pregunta 1. ¿Dónde la escribe el programa?"},options:[{text:{en:"In the first position",es:"En la primera posición"},correct:!1,feedback:{en:"Then the list has the order of arrival, and the rule asks for the order of the list.",es:"Entonces la lista tiene el orden de llegada, y la regla pide el orden de la lista."}},{text:{en:"In the second position",es:"En la segunda posición"},correct:!0,feedback:{en:"The worker took the index before it asked, and it writes the answer at this index.",es:"El trabajador tomó el índice antes de preguntar, y escribe la respuesta en este índice."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that the function gives a list of answers. It does not know the limit and the order.",es:"El compilador comprueba que la función dé una lista de respuestas. No conoce el límite ni el orden."},{en:"The tests control the answers by hand: the test answers each question when it wants. So the test can make the second answer come first, with no clock. A counter stores the largest number of open questions.",es:"Las pruebas controlan las respuestas a mano: la prueba responde a cada pregunta cuando quiere. Así la prueba puede hacer que la segunda respuesta llegue primero, sin reloj. Un contador guarda el mayor número de preguntas abiertas."},{en:"A proof of the limit: each worker has at most one open question, because it waits for the answer before it takes the next task. There are at most `limit` workers. So there are at most `limit` open questions.",es:"Una demostración del límite: cada trabajador tiene como máximo una pregunta abierta, porque espera la respuesta antes de tomar la tarea siguiente. Hay como máximo `limit` trabajadores. Por eso hay como máximo `limit` preguntas abiertas."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"Continue in pension-lab. Compare one question, all the questions, and a limited number.",es:"Continúa en pension-lab. Compara una pregunta, todas las preguntas y un número limitado."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/limit-simple.ts
export async function oneByOne<A, B>(items: readonly A[], ask: (item: A) => Promise<B>) {
  const answers: B[] = [];
  for (const item of items) answers.push(await ask(item));
  return answers;
}

export const allTogether = <A, B>(items: readonly A[], ask: (item: A) => Promise<B>) =>
  Promise.all(items.map((item) => ask(item)));
`,language:"typescript",kind:"code",comment:{en:"The first has 1 open question, and the second has all of them.",es:"La primera tiene 1 pregunta abierta, y la segunda las tiene todas."}},{text:`// src/limit.ts
export async function mapLimit<A, B>(
  items: readonly A[],
  limit: number,
  ask: (item: A) => Promise<B>,
): Promise<readonly B[]> {
  if (!Number.isSafeInteger(limit) || limit < 1) throw new RangeError('limit must be 1 or more');
  const answers = new Array<B>(items.length);
  let next = 0;
  let failed = false;

  async function worker(): Promise<void> {
    while (!failed && next < items.length) {
      const index = next++;
      try {
        answers[index] = await ask(items[index]!);
      } catch (cause) {
        failed = true;
        throw cause;
      }
    }
  }

  const count = Math.min(limit, items.length);
  await Promise.all(Array.from({ length: count }, () => worker()));
  return answers;
}
`,language:"typescript",kind:"code",comment:{en:"`new Array<B>(n)` makes a list with `n` empty places. Each worker fills its places. `RangeError` is an exception for a number outside its limits.",es:"`new Array<B>(n)` crea una lista con `n` lugares vacíos. Cada trabajador llena sus lugares. `RangeError` es una excepción para un número fuera de sus límites."}},{text:`// src/limit-checks.ts
import { mapLimit } from './limit.js';

// @ts-expect-error the question must give a promise.
export const noPromise = () => mapLimit([1, 2], 2, (n: number) => n * 2);

// @ts-expect-error the answers come later.
export const now = (): readonly number[] => mapLimit([1, 2], 2, async (n: number) => n * 2);
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors.",es:"Las dos líneas marcadas son errores esperados."}},{text:`// test/limit.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { allTogether, oneByOne } from '../dist/limit-simple.js';
import { mapLimit } from '../dist/limit.js';

function counted() {
  const seen = { open: 0, largest: 0 };
  const ask = async (item) => {
    seen.open += 1;
    seen.largest = Math.max(seen.largest, seen.open);
    await Promise.resolve();
    seen.open -= 1;
    return item * 10;
  };
  return { seen, ask };
}
const items = [1, 2, 3, 4, 5];

test('the three solutions give the same answers', async () => {
  for (const run of [oneByOne, allTogether, (list, ask) => mapLimit(list, 2, ask)]) {
    assert.deepEqual(await run(items, counted().ask), [10, 20, 30, 40, 50]);
  }
});

test('not more than the limit is open', async () => {
  const largest = async (run) => {
    const { seen, ask } = counted();
    await run(ask);
    return seen.largest;
  };
  assert.equal(await largest((ask) => oneByOne(items, ask)), 1);
  assert.equal(await largest((ask) => allTogether(items, ask)), 5);
  assert.equal(await largest((ask) => mapLimit(items, 2, ask)), 2);
});

test('the answers keep the order of the input', async () => {
  const open = new Map();
  const ask = (item) => new Promise((answer) => open.set(item, answer));
  const result = mapLimit(['a', 'b'], 2, ask);
  open.get('b')('second');
  open.get('a')('first');
  assert.deepEqual(await result, ['first', 'second']);
});

test('a failure stops new questions', async () => {
  const asked = [];
  const ask = async (item) => {
    asked.push(item);
    if (item === 2) throw new Error('no answer');
    return item;
  };
  await assert.rejects(mapLimit(items, 1, ask), /no answer/);
  assert.deepEqual(asked, [1, 2]);
  await assert.rejects(mapLimit(items, 0, ask), RangeError);
});
`,language:"javascript",kind:"code",comment:{en:"`new Promise((answer) => …)` makes a promise, and the test calls `answer` later. This is how the test controls the order.",es:"`new Promise((answer) => …)` crea una promesa, y la prueba llama a `answer` más tarde. Así la prueba controla el orden."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/limit.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},m=[{id:"M39.L2.P1",question:{en:"Each question needs 1 second. How many seconds do 5 questions need with a limit of 1, of 2 and of 5? How many with a limit of 10?",es:"Cada pregunta necesita 1 segundo. ¿Cuántos segundos necesitan 5 preguntas con un límite de 1, de 2 y de 5? ¿Cuántos con un límite de 10?"},answer:{en:"5 seconds, 3 seconds and 1 second. With 10 it is also 1 second: there are only 5 tasks, so only 5 workers start. The number is `Math.ceil(5 / limit)`, where `Math.ceil` rounds up.",es:"5 segundos, 3 segundos y 1 segundo. Con 10 también es 1 segundo: hay solo 5 tareas, así que empiezan solo 5 trabajadores. El número es `Math.ceil(5 / limit)`, donde `Math.ceil` redondea hacia arriba."}},{id:"M39.L2.P2",question:{en:"A person starts with an empty list and writes `answers.push(await ask(items[index]!))` in the worker in place of `answers[index] = …`. Which test fails? Why does the first test pass?",es:"Una persona empieza con una lista vacía y escribe `answers.push(await ask(items[index]!))` en el trabajador en lugar de `answers[index] = …`. ¿Qué prueba falla? ¿Por qué pasa la primera prueba?"},answer:{en:"The third test fails: it gets `['second', 'first']`. In the first test the answers come in the order of the questions, so the mistake is hidden.",es:"La tercera prueba falla: recibe `['second', 'first']`. En la primera prueba las respuestas llegan en el orden de las preguntas, así que el error queda oculto."}},{id:"M39.L2.P3",question:{en:'New fictional rule: "If one question fails, continue with the others, and show which ones failed." How do you do this with `mapLimit` and no change in it?',es:"Regla ficticia nueva: «Si una pregunta falla, continúa con las demás y muestra cuáles fallaron». ¿Cómo lo haces con `mapLimit` y sin cambiarla?"},answer:{en:"Give `mapLimit` a question that never fails. It changes the exception into a value, as in lesson 38.1: `async (id) => { try { return { tag: 'ok' as const, value: await ask(id) }; } catch (cause) { return { tag: 'failed' as const, id, cause }; } }`. All the 5 questions run, and the list of answers says which ones failed. No existing test changes.",es:"Da a `mapLimit` una pregunta que nunca falla. Convierte la excepción en un valor, como en la lección 38.1: `async (id) => { try { return { tag: 'ok' as const, value: await ask(id) }; } catch (cause) { return { tag: 'failed' as const, id, cause }; } }`. Las 5 preguntas se ejecutan, y la lista de respuestas dice cuáles fallaron. Ninguna prueba existente cambia."}}],p={schemaVersion:5,id:e,moduleId:"M39",title:s,concepts:a,instructionalContract:t,prerequisites:n,version:o,provenance:r,objectives:i,sections:l,example:c,practice:m};export{a as concepts,p as default,c as example,e as id,t as instructionalContract,u as moduleId,i as objectives,m as practice,n as prerequisites,r as provenance,d as schemaVersion,l as sections,s as title,o as version};
//# sourceMappingURL=m39.l2-6NGSY8iM.js.map
