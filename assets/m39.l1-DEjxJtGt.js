const u=5,e="M39.L1",h="M39",a={en:"Wait for an answer, and stop waiting",es:"Espera una respuesta y deja de esperar"},s=["C-PROMISES-CANCELLATION"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},t={modules:["M38"],lessons:[]},o={minimum:"7.0.2",features:["generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-MDN-PROMISE-DESCRIPTION",locator:"Description",supportedClaim:"A promise is a proxy for a value that is not necessarily known when the promise is created."},{sourceId:"SRC-MDN-ASYNC-FUNCTION",locator:"Description",supportedClaim:"An async function returns a new promise at each call."},{sourceId:"SRC-MDN-ABORT-CONTROLLER",locator:"AbortController",supportedClaim:"A controller object can abort one or more operations through its signal."},{sourceId:"SRC-NODE-EVENT-LOOP",locator:"What is the Event Loop?",supportedClaim:"The event loop lets Node.js wait for operations and not block, although it uses one JavaScript thread by default."}],adaptationDescription:"The descriptions of promises, async functions and AbortController come from MDN. The description of the event loop comes from the Node.js guide. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Wait for an answer with `await`.",es:"Esperar una respuesta con `await`."},{en:"Ask two questions at once if neither needs the other.",es:"Hacer dos preguntas a la vez si ninguna necesita a la otra."},{en:"Tell work that's under way that nobody needs it any more.",es:"Decirle a un trabajo en marcha que ya no hace falta."}],l=[{heading:{en:"Two questions and a wait",es:"Dos preguntas y una espera"},paragraphs:[{en:"You put water on for the pasta. And then? Do you stand next to the pot until it boils, and only then begin with the sauce? Of course not. The water boils without you.",es:"Pones agua a hervir para la pasta. ¿Y después? ¿Te quedas al lado de la olla hasta que hierva y solo entonces empiezas con la salsa? Claro que no. El agua hierve sin ti."},{en:'The rule (fictional): "One office knows the salary of a member, and another office knows the years of service. Ask the two offices and calculate the pension: 2 percent of the salary for each year. The member can cancel. After that, do not ask another office."',es:"La regla (ficticia): «Una oficina conoce el salario de un miembro, y otra oficina conoce los años de servicio. Pregunta a las dos oficinas y calcula la pensión: el 2 por ciento del salario por cada año. El miembro puede cancelar. Después de eso, no preguntes a ninguna otra oficina»."},{en:"An office takes its time. A second or two, and for a computer that's half an eternity. What does our program do in the meantime?",es:"Una oficina se toma su tiempo. Un segundo o dos, y para un ordenador eso es media eternidad. ¿Qué hace mientras tanto nuestro programa?"}]},{heading:{en:"A ticket for an answer",es:"Un resguardo para una respuesta"},paragraphs:[{en:"At the dry cleaner's you don't get your coat at once, you get a ticket. That's a **promise**: a value that stands for something that comes later. An `async` function always gives you such a ticket. And `await p` means: here I wait until the answer to `p` is there. The program doesn't freeze while it waits. Node.js can do something else in the meantime.",es:"En la tintorería no te dan el abrigo en el momento: te dan un resguardo. Eso es una **promesa**: un valor que está en lugar de algo que llega más tarde. Una función `async` siempre te da un resguardo así. Y `await p` significa: aquí espero hasta que esté la respuesta de `p`. El programa no se congela mientras espera. Node.js puede hacer otra cosa entretanto."},{en:"The direct way: ask for the salary, wait, ask for the years, wait, work it out. It reads like a recipe, and that's its great strength. But did you notice? The second question doesn't need the salary at all, and still it has to wait until the salary is there. If each office takes a second, it's two altogether.",es:"El camino directo: pregunta el salario, espera, pregunta los años, espera, calcula. Se lee como una receta, y esa es su gran ventaja. Pero ¿te has fijado? La segunda pregunta no necesita para nada el salario y, aun así, tiene que esperar a que esté. Si cada oficina tarda un segundo, son dos en total."}],predict:{question:{en:"The office for the salary takes 1 second, and the one for the years takes 3. How long does the simple solution wait?",es:"La oficina del salario tarda 1 segundo, y la de los años, 3. ¿Cuánto espera la solución sencilla?"},options:[{text:{en:"3 seconds",es:"3 segundos"},correct:!1,feedback:{en:"It would if both had started together. But here the second has to wait for the first.",es:"Sería así si las dos hubieran empezado a la vez. Pero aquí la segunda tiene que esperar a la primera."}},{text:{en:"4 seconds",es:"4 segundos"},correct:!0,feedback:{en:"Right, 1 + 3 = 4. One of those seconds we'll save now.",es:"Eso es, 1 + 3 = 4. Uno de esos segundos nos lo ahorramos ahora."}}]}},{heading:{en:"Both pots on the stove",es:"Las dos ollas al fuego"},paragraphs:[{en:"`Promise.all([p, q])` takes two tickets and gives you one for both. By the time you hand it the two, both questions are already on their way. You've met this idea in module 25: two parts that know nothing of each other, that's the applicative. If the second question needs the first answer, it can't be done, and you take two `await` in order.",es:"`Promise.all([p, q])` toma dos resguardos y te da uno para los dos. Cuando se los entregas, las dos preguntas ya están en camino. Esta idea la conoces del módulo 25: dos partes que no saben nada la una de la otra, eso es el aplicativo. Si la segunda pregunta necesita la primera respuesta, no se puede, y usas dos `await` en orden."},{en:"And if one of them goes wrong? Then `Promise.all` fails at once, with the reason. The other question goes on running, even though nobody is waiting for it any more. You can't take back a ticket.",es:"¿Y si una sale mal? Entonces `Promise.all` falla enseguida, con el motivo. La otra pregunta sigue corriendo, aunque ya no la espera nadie. Un resguardo no se puede devolver."},{en:"So how can the member cancel? With a tap on the shoulder. `new AbortController()` gives you two things that belong together: `controller.signal`, which you hand to everybody who works for you, and `controller.abort()`, for the member. Whoever begins something new asks first: `signal.throwIfAborted()`. But don't forget that this is only an agreement. Nobody gets stopped by force. If you don't look, you simply go on.",es:"Entonces, ¿cómo puede cancelar el miembro? Con un toque en el hombro. `new AbortController()` te da dos cosas que van juntas: `controller.signal`, que entregas a todos los que trabajan para ti, y `controller.abort()`, para el miembro. Quien empieza algo nuevo pregunta antes: `signal.throwIfAborted()`. Pero no olvides que esto es solo un acuerdo. No se detiene a nadie a la fuerza. Quien no mira sencillamente sigue."}],chart:{kind:"schedule",caption:{en:"Each bar is a question, from asking to answering. With 1, you wait for each before you ask the next, as with `await` in order. With 2, both run at once, as with `Promise.all`, and then only the longest bar counts.",es:"Cada barra es una pregunta, desde que se hace hasta que se responde. Con 1, esperas cada una antes de hacer la siguiente, como con `await` en orden. Con 2, corren las dos a la vez, como con `Promise.all`, y entonces solo cuenta la barra más larga."},input:{en:"Open questions",es:"Preguntas abiertas"},start:1,unit:{en:"Time in seconds.",es:"Tiempo en segundos."},tasks:[{name:{en:"salary",es:"salario"},seconds:1},{name:{en:"years",es:"años"},seconds:3}],check:{question:{en:"Imagine that the office for the years wants to know the salary first. How many questions can be open at the same time then?",es:"Imagina que la oficina de los años quiere saber antes el salario. ¿Cuántas preguntas pueden estar abiertas entonces a la vez?"},options:[{text:{en:"1",es:"1"},correct:!0,feedback:{en:"Right. You can't ask something that you don't know yet. So `await`, and then `await` again.",es:"Eso es. No puedes preguntar algo con un dato que todavía no tienes. Así que `await`, y después otro `await`."}},{text:{en:"2",es:"2"},correct:!1,feedback:{en:"Then you'd have to hand over the salary before anybody has told it to you.",es:"Entonces tendrías que entregar el salario antes de que nadie te lo haya dicho."}}]}}},{heading:{en:"Testing without a clock",es:"Probar sin reloj"},paragraphs:[{en:"The compiler makes sure that you don't do sums with a ticket. If you forget an `await`, you usually hear about it at once. Whether everybody looks at the signal, it doesn't check.",es:"El compilador se asegura de que no hagas cuentas con un resguardo. Si olvidas un `await`, casi siempre te enteras enseguida. Si todos miran la señal no lo comprueba."},{en:`The tests don't measure any time. A test that says "done in less than 2 seconds" goes red whenever the computer is busy with something else, and then nobody believes it any more. So our offices keep a diary: asked, answered, asked, answered. The order of the entries shows whether both were on their way at once.`,es:"Las pruebas no miden ningún tiempo. Una prueba que dice «listo en menos de 2 segundos» se pone en rojo cada vez que el ordenador está ocupado con otra cosa, y entonces ya nadie la cree. Así que nuestras oficinas llevan un diario: preguntada, respondida, preguntada, respondida. El orden de los apuntes muestra si las dos estaban en camino a la vez."},{en:"You can also see that in the code. In `pensionTogether`, both calls are inside the square brackets, before the `await`. JavaScript first works out the whole list, and only then begins to wait. So by that time both questions have been asked.",es:"También se ve en el código. En `pensionTogether`, las dos llamadas están dentro de los corchetes, antes del `await`. JavaScript calcula primero la lista entera y solo después empieza a esperar. Así que para entonces ya se han hecho las dos preguntas."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"In `pension-lab`, ask two offices at once, and let the member change their mind.",es:"En `pension-lab`, pregunta a dos oficinas a la vez y deja que el miembro cambie de idea."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/reads-simple.ts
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
`,language:"typescript",kind:"code",comment:{en:"Two `await`, one below the other. The second question has to wait for no good reason.",es:"Dos `await`, uno debajo de otro. La segunda pregunta tiene que esperar sin ningún motivo."}},{text:`// src/reads.ts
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
`,language:"typescript",kind:"code",comment:{en:"`pensionTogether` throws if somebody has cancelled. `pensionsOf` looks at `signal.aborted` instead, a simple yes or no, and so it can hand over what's already done.",es:"`pensionTogether` lanza una excepción si alguien ha cancelado. `pensionsOf`, en cambio, mira `signal.aborted`, un simple sí o no, y así puede entregar lo que ya está hecho."}},{text:`// src/reads-checks.ts
import type { Ask } from './reads-simple.js';

// @ts-expect-error a promise is not a number.
export const noAwait = (ask: Ask, s: AbortSignal): number => ask('P-1', s) * 2;

// @ts-expect-error an async function gives a promise.
export const asyncNumber = async (ask: Ask, s: AbortSignal): number => (await ask('P-1', s)) * 2;

// This step has the correct type, but it ignores the signal.
export const deaf: Ask = async () => 5;
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose. And `deaf`, which has a perfectly good type and never listens.",es:"Dos errores a propósito. Y `deaf`, que tiene un tipo impecable y no escucha nunca."}},{text:`// test/reads.test.js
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
`,language:"javascript",kind:"code",comment:{en:"The diary is in `events`. `Promise.resolve()` is a ticket whose coat is already waiting. `assert.rejects` wants the promise to fail.",es:"El diario está en `events`. `Promise.resolve()` es un resguardo cuyo abrigo ya está listo. `assert.rejects` quiere que la promesa falle."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/reads.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},d=[{id:"M39.L1.P1",question:{en:"At once, or one after the other? (a) The salary and the address of a member. (b) The id of the employer, and then this employer's rate.",es:"¿A la vez o una detrás de otra? (a) El salario y la dirección de un miembro. (b) El id de la empresa y después la tasa de esa empresa."},answer:{en:"(a) At once, with `Promise.all`, because neither needs the other. (b) One after the other, with two `await`, because without the id you can't even ask the second question. That's just the difference between an applicative and a monad, from modules 25 and 26. Here you can feel it in seconds.",es:"(a) A la vez, con `Promise.all`, porque ninguna necesita a la otra. (b) Una detrás de otra, con dos `await`, porque sin el id ni siquiera puedes hacer la segunda pregunta. Es justo la diferencia entre un aplicativo y una mónada, de los módulos 25 y 26. Aquí se nota en segundos."}},{id:"M39.L1.P2",question:{en:"In the last test, the member cancels while the question about P-2 is under way. And still the answer for P-2 is in the result. Why?",es:"En la última prueba, el miembro cancela mientras la pregunta sobre P-2 está en marcha. Y, sin embargo, la respuesta de P-2 está en el resultado. ¿Por qué?"},answer:{en:"`pensionsOf` only looks at the signal between two questions. The one about P-2 had already left, and this `pensionOf` doesn't listen to any signal, so it finishes its work. Then the loop looks up, sees that it's been cancelled, and doesn't begin with P-3.",es:"`pensionsOf` solo mira la señal entre dos preguntas. La de P-2 ya había salido, y esta `pensionOf` no hace caso de ninguna señal, así que termina su trabajo. Entonces el bucle levanta la vista, ve que se ha cancelado y no empieza con P-3."}},{id:"M39.L1.P3",question:{en:'A new fictional rule: "A third office knows a bonus in cents. Add it to the pension." How does `pensionTogether` change? And the tests?',es:"Una nueva regla ficticia: «Una tercera oficina conoce una bonificación en céntimos. Súmala a la pensión». ¿Cómo cambia `pensionTogether`? ¿Y las pruebas?"},answer:{en:"It gets another parameter, `bonusOf: Ask`, after `yearsOf`. Then `const [salary, years, bonus] = await Promise.all([salaryOf(id, signal), yearsOf(id, signal), bonusOf(id, signal)])` and `return Math.floor((salary * 2 * years) / 100) + bonus`. The first three tests need the third office, and expect another pension and a longer diary. Be careful with the third one: it stays green even if you forget it, because it only wants something to fail, and a missing office fails too. And unless you change the simple solution as well, the two no longer agree.",es:"Recibe otro parámetro, `bonusOf: Ask`, después de `yearsOf`. Después `const [salary, years, bonus] = await Promise.all([salaryOf(id, signal), yearsOf(id, signal), bonusOf(id, signal)])` y `return Math.floor((salary * 2 * years) / 100) + bonus`. Las tres primeras pruebas necesitan la tercera oficina y esperan otra pensión y un diario más largo. Cuidado con la tercera: sigue en verde aunque la olvides, porque solo quiere que algo falle, y una oficina que falta también falla. Y si no cambias también la solución sencilla, las dos dejan de coincidir."}}],p={schemaVersion:5,id:e,moduleId:"M39",title:a,concepts:s,instructionalContract:n,prerequisites:t,version:o,provenance:r,objectives:i,sections:l,example:c,practice:d};export{s as concepts,p as default,c as example,e as id,n as instructionalContract,h as moduleId,i as objectives,d as practice,t as prerequisites,r as provenance,u as schemaVersion,l as sections,a as title,o as version};
//# sourceMappingURL=m39.l1-DEjxJtGt.js.map
