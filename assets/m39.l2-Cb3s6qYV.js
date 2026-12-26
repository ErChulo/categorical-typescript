const d=5,e="M39.L2",m="M39",s={en:"Ask a few at the same time",es:"Pregunta a unos pocos al mismo tiempo"},a=["C-BOUNDED-CONCURRENCY"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},t={modules:["M38"],lessons:["M39.L1"]},o={minimum:"7.0.2",features:["generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-MDN-PROMISE-CONCURRENCY",locator:"Promise concurrency",supportedClaim:"Promise.all fulfills when all the promises fulfill, and rejects when one rejects."},{sourceId:"SRC-NODE-EVENT-LOOP-PHASES",locator:"Phases Overview",supportedClaim:"The event loop has phases, and each phase runs its waiting callbacks."}],adaptationDescription:"The behavior of Promise.all comes from MDN. The phases of the event loop come from the Node.js guide. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Keep only a few questions open at the same time.",es:"Tener abiertas a la vez solo unas pocas preguntas."},{en:"Put each answer in its place, whenever it comes.",es:"Poner cada respuesta en su sitio, llegue cuando llegue."},{en:"Prove the limit, and count to check it.",es:"Demostrar el límite y contar para comprobarlo."}],l=[{heading:{en:"Not more than two at a time",es:"No más de dos a la vez"},paragraphs:[{en:"Two tills are open at the supermarket. Nobody opens a till of their own for each customer. But nobody makes everyone queue at a single one either, while the second cashier reads the paper.",es:"En el supermercado hay dos cajas abiertas. Nadie abre una caja para cada cliente. Pero tampoco pone nadie a todo el mundo en una sola cola mientras en la otra caja se lee el periódico."},{en:'The rule (fictional): "Ask another office for the data of 5 members. The office permits not more than 2 questions at the same time. Show the answers in the order of the list, also if a later answer comes first."',es:"La regla (ficticia): «Pide a otra oficina los datos de 5 miembros. La oficina permite no más de 2 preguntas a la vez. Muestra las respuestas en el orden de la lista, aunque una respuesta posterior llegue primero»."}]},{heading:{en:"One till, or five",es:"Una caja o cinco"},paragraphs:[{en:"You already know both extremes. A `for` loop with `await` asks one after the other. `Promise.all(ids.map(ask))` sends all of them off at once. Each is a line or two, and very often one of them is just what you need. Always ask first whether it isn't enough.",es:"Los dos extremos ya los conoces. Un bucle `for` con `await` pregunta uno detrás de otro. `Promise.all(ids.map(ask))` los manda todos de golpe. Cada uno es una línea o dos, y muy a menudo uno de ellos es justo lo que necesitas. Pregúntate siempre primero si no basta con eso."},{en:"Here it isn't. The first is slow without need. The second has 5 questions open, and the office allows 2. If you're unlucky, it'll stop answering you altogether.",es:"Aquí no basta. El primero es lento sin necesidad. El segundo tiene 5 preguntas abiertas, y la oficina permite 2. Con mala suerte, dejará de responderte del todo."}],predict:{question:{en:"The 5 questions take 3, 1, 1, 2 and 1 seconds. How long does it take if you send them all off at once with `Promise.all`?",es:"Las 5 preguntas tardan 3, 1, 1, 2 y 1 segundos. ¿Cuánto se tarda si las mandas todas de golpe con `Promise.all`?"},options:[{text:{en:"3 seconds",es:"3 segundos"},correct:!0,feedback:{en:"Right. They all run at once, so you only wait for the longest. It's fast, but it breaks the office's rule.",es:"Eso es. Corren todas a la vez, así que solo esperas a la más larga. Es rápido, pero rompe la regla de la oficina."}},{text:{en:"8 seconds",es:"8 segundos"},correct:!1,feedback:{en:"That's all of them added up. You'd get that with the loop, one after the other.",es:"Eso es la suma de todas. Saldría con el bucle, una detrás de otra."}}]}},{heading:{en:"Two workers and a pile",es:"Dos ayudantes y un montón"},paragraphs:[{en:"Imagine a pile of tasks and two workers. Each takes the top one, does it, and takes the next. Nobody plans who does what. Whoever's free goes on. And how many tasks are being worked on at the same time? Never more than there are workers. So the number of workers is the limit.",es:"Imagina un montón de tareas y dos ayudantes. Cada uno toma la de arriba, la hace y toma la siguiente. Nadie planea quién hace qué. Quien queda libre sigue. ¿Y en cuántas tareas se trabaja a la vez? Nunca en más que ayudantes hay. Así que el número de ayudantes es el límite."},{en:"Can't two workers grab the same task? They take it with `const index = next++`: read the number, and add 1. In JavaScript, nobody can get in between. Your code runs on a single thread, and another worker only gets a turn when this one says `await`. So each number is handed out once.",es:"¿No pueden dos ayudantes agarrar la misma tarea? La toman con `const index = next++`: leer el número y sumar 1. En JavaScript nadie puede meterse en medio. Tu código corre en un solo hilo, y a otro ayudante solo le toca cuando este dice `await`. Así que cada número se reparte una vez."},{en:"And the order? The worker has remembered the number, and puts the answer in that place. So it doesn't matter who's finished first. If a question goes wrong, `failed` is set, and the others take nothing more from the pile. What's already under way still runs to the end.",es:"¿Y el orden? El ayudante se ha quedado con el número y pone la respuesta en ese sitio. Así que da igual quién acabe primero. Si una pregunta sale mal, se activa `failed`, y los demás ya no toman nada más del montón. Lo que ya está en marcha sigue hasta el final."}],chart:{kind:"schedule",caption:{en:"Five questions for one office. Change the number of workers and watch: whoever's free takes the next question from the list.",es:"Cinco preguntas para una oficina. Cambia el número de ayudantes y observa: quien queda libre toma la siguiente pregunta de la lista."},input:{en:"Workers",es:"Trabajadores"},start:2,permitted:2,unit:{en:"Time in seconds.",es:"Tiempo en segundos."},tasks:[{name:{en:"1",es:"1"},seconds:3},{name:{en:"2",es:"2"},seconds:1},{name:{en:"3",es:"3"},seconds:1},{name:{en:"4",es:"4"},seconds:2},{name:{en:"5",es:"5"},seconds:1}],check:{question:{en:"With 2 workers, the answer to question 2 arrives before the answer to question 1. Where does it go?",es:"Con 2 ayudantes, la respuesta a la pregunta 2 llega antes que la de la pregunta 1. ¿Dónde se pone?"},options:[{text:{en:"In the first place, because it came first",es:"En el primer sitio, porque ha llegado primero"},correct:!1,feedback:{en:"Then the list would show who was quickest. But the office wants the order of the members.",es:"Entonces la lista mostraría quién ha sido más rápido. Pero la oficina quiere el orden de los miembros."}},{text:{en:"In the second place",es:"En el segundo sitio"},correct:!0,feedback:{en:"Right. The worker took its number before asking, so it knows where the answer belongs.",es:"Eso es. El ayudante tomó su número antes de preguntar, así que sabe dónde va la respuesta."}}]}}},{heading:{en:"Count, and then think",es:"Contar y después pensar"},paragraphs:[{en:"The compiler makes sure that a list of answers comes out. It's never heard of a limit or of an order.",es:"El compilador se asegura de que salga una lista de respuestas. De un límite o de un orden no ha oído hablar nunca."},{en:"The tests hold the answers in their own hands: the test itself decides when a question is answered. So it can let the second one come first, whenever it likes, without any clock. And a counter remembers how many questions were open at most.",es:"Las pruebas tienen las respuestas en su mano: la propia prueba decide cuándo se responde una pregunta. Así puede hacer que la segunda llegue primero, cuando quiera, sin ningún reloj. Y un contador recuerda cuántas preguntas hubo abiertas como mucho."},{en:"That was a sample. Now for all lists: a worker takes nothing new until it has its answer. So each has at most one question open. There are at most `limit` workers. So there are at most `limit` questions open, however long the list is and however slow the office.",es:"Eso era una muestra. Ahora, para todas las listas: un ayudante no toma nada nuevo hasta que tiene su respuesta. Así que cada uno tiene abierta como mucho una pregunta. Hay como mucho `limit` ayudantes. Así que hay como mucho `limit` preguntas abiertas, por larga que sea la lista y por lenta que sea la oficina."}],evidence:["compiler","tests","proof"]}],u={intro:{en:"In `pension-lab`, open two tills.",es:"En `pension-lab`, abre dos cajas."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/limit-simple.ts
export async function oneByOne<A, B>(items: readonly A[], ask: (item: A) => Promise<B>) {
  const answers: B[] = [];
  for (const item of items) answers.push(await ask(item));
  return answers;
}

export const allTogether = <A, B>(items: readonly A[], ask: (item: A) => Promise<B>) =>
  Promise.all(items.map((item) => ask(item)));
`,language:"typescript",kind:"code",comment:{en:"The two extremes: one question open, or all of them.",es:"Los dos extremos: una pregunta abierta o todas."}},{text:`// src/limit.ts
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
`,language:"typescript",kind:"code",comment:{en:"`next` is the pile. `new Array<B>(n)` makes a list with `n` empty places, and each worker fills in its own. A `RangeError` is an exception for a number that's out of bounds.",es:"`next` es el montón. `new Array<B>(n)` hace una lista con `n` sitios vacíos, y cada ayudante rellena los suyos. Un `RangeError` es una excepción para un número fuera de los límites."}},{text:`// src/limit-checks.ts
import { mapLimit } from './limit.js';

// @ts-expect-error the question must give a promise.
export const noPromise = () => mapLimit([1, 2], 2, (n: number) => n * 2);

// @ts-expect-error the answers come later.
export const now = (): readonly number[] => mapLimit([1, 2], 2, async (n: number) => n * 2);
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose: a question that isn't a promise, and answers that somebody wants right now.",es:"Dos errores a propósito: una pregunta que no es una promesa y respuestas que alguien quiere ya mismo."}},{text:`// test/limit.test.js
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
`,language:"javascript",kind:"code",comment:{en:"In the third test, `new Promise((answer) => …)` hands the test the key: only when it calls `answer` is there an answer. First b, then a.",es:"En la tercera prueba, `new Promise((answer) => …)` entrega la llave a la prueba: solo hay respuesta cuando llama a `answer`. Primero b, después a."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/limit.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},c=[{id:"M39.L2.P1",question:{en:"Each of 5 questions takes a second. How long does it take with a limit of 1, of 2, of 5? And of 10?",es:"Cada una de 5 preguntas tarda un segundo. ¿Cuánto se tarda con un límite de 1, de 2, de 5? ¿Y de 10?"},answer:{en:"5 seconds, 3 seconds, 1 second. With 10, it's 1 second too: there are only 5 tasks, so nobody needs more than 5 workers. In general it's `Math.ceil(5 / limit)`. (`Math.ceil` rounds up.)",es:"5 segundos, 3 segundos, 1 segundo. Con 10 también es 1 segundo: solo hay 5 tareas, así que nadie necesita más de 5 ayudantes. En general es `Math.ceil(5 / limit)`. (`Math.ceil` redondea hacia arriba)."}},{id:"M39.L2.P2",question:{en:"Somebody begins with an empty list, and in the worker writes `answers.push(await ask(items[index]!))` instead of `answers[index] = …`. Which test notices? And why does the first one stay green?",es:"Alguien empieza con una lista vacía y en el ayudante escribe `answers.push(await ask(items[index]!))` en vez de `answers[index] = …`. ¿Qué prueba lo nota? ¿Y por qué la primera sigue en verde?"},answer:{en:"The third: it gets `['second', 'first']`. In the first test, each answer takes equally long, so they happen to arrive in the right order. That's how such mistakes live on for years, until one day an office is slow.",es:"La tercera: recibe `['second', 'first']`. En la primera prueba, todas las respuestas tardan lo mismo, así que llegan por casualidad en el orden correcto. Así sobreviven años estos fallos, hasta que un día una oficina va lenta."}},{id:"M39.L2.P3",question:{en:'A new fictional rule: "If one question fails, continue with the others, and show which ones failed." Can you do that without touching `mapLimit`?',es:"Una nueva regla ficticia: «Si una pregunta falla, continúa con las demás y muestra cuáles han fallado». ¿Puedes hacerlo sin tocar `mapLimit`?"},answer:{en:"Yes. Give it a question that never fails, because it turns the exception into a value, as in lesson 38.1: `async (id) => { try { return { tag: 'ok' as const, value: await ask(id) }; } catch (cause) { return { tag: 'failed' as const, id, cause }; } }`. As far as `mapLimit` can see, all is well, and it asks all 5. In the list, you can read off what became of each. All the old tests stay as they are.",es:"Sí. Dale una pregunta que no falle nunca, porque convierte la excepción en un valor, como en la lección 38.1: `async (id) => { try { return { tag: 'ok' as const, value: await ask(id) }; } catch (cause) { return { tag: 'failed' as const, id, cause }; } }`. Por lo que ve `mapLimit`, todo va bien, y hace las 5. En la lista puedes leer qué ha sido de cada una. Todas las pruebas antiguas se quedan como están."}}],h={schemaVersion:5,id:e,moduleId:"M39",title:s,concepts:a,instructionalContract:n,prerequisites:t,version:o,provenance:r,objectives:i,sections:l,example:u,practice:c};export{a as concepts,h as default,u as example,e as id,n as instructionalContract,m as moduleId,i as objectives,c as practice,t as prerequisites,r as provenance,d as schemaVersion,l as sections,s as title,o as version};
//# sourceMappingURL=m39.l2-Cb3s6qYV.js.map
