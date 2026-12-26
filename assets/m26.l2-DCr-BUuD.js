const d=5,e="M26.L2",p="M26",a={en:"Compose rules that can fail",es:"Componer reglas que pueden fallar"},n=["C-KLEISLI"],t={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M25"],lessons:["M26.L1"]},o={minimum:"7.0.2",features:["discriminated-unions","generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-CTFP-KLEISLI",locator:"4.3 Kleisli Categories",supportedClaim:"A Kleisli arrow from A to B is a function from A to an embellished type derived from B."},{sourceId:"SRC-CTFP-MONAD",locator:"20.1 The Kleisli Category",supportedClaim:"If Kleisli composition is associative and has an identity arrow for each object, the functor is a monad."}],adaptationDescription:"Kleisli arrows and their category come from chapters 4 and 20 of Category Theory for Programmers. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"See a rule that can fail as an arrow from `A` to `B`.",es:"Ver una regla que puede fallar como una flecha de `A` a `B`."},{en:"Connect such arrows without giving a name to every result in between.",es:"Conectar esas flechas sin ponerle nombre a cada resultado intermedio."},{en:"Build a second plan out of the first one and one more check.",es:"Construir un segundo plan con el primero y una comprobación más."}],l=JSON.parse('[{"heading":{"en":"Two plans, almost the same","es":"Dos planes casi iguales"},"paragraphs":[{"en":"\\"It\'s just like the old plan, only with one more check.\\" That\'s how the office describes the new plan. Now look at the code for it, and you\'ll find a second function of thirty lines. Wouldn\'t it be nice if the code could say it as briefly as the office does?","es":"«Es igual que el plan antiguo, solo que con una comprobación más». Así describe la oficina el plan nuevo. Mira ahora el código, y encontrarás otra función de treinta líneas. ¿No sería bonito que el código pudiera decirlo con la misma brevedad?"},{"en":"The rule (fictional): \\"A member asks for a transfer with a text in cents. The text must be a whole number. The amount must be at least 1000 and at most 500000. Plan B also asks for a multiple of 100. Give the first reason that stops the request.\\"","es":"La regla (ficticia): «Un miembro pide una transferencia con un texto en céntimos. El texto debe ser un número entero. El importe debe ser como mínimo 1000 y como máximo 500000. El plan B exige además un múltiplo de 100. Da la primera razón que detenga la petición»."},{"en":"Plan A has three checks. Plan B has the same three, and then one more. So what is a plan, really? A few checks in a certain order.","es":"El plan A tiene tres comprobaciones. El plan B tiene las mismas tres y luego una más. Entonces, ¿qué es en realidad un plan? Unas cuantas comprobaciones en cierto orden."}]},{"heading":{"en":"Copy, paste, add a line","es":"Copiar, pegar y añadir una línea"},"paragraphs":[{"en":"You copy the function for plan A, change the name, and add a line before the last one. It takes a minute. A year later the minimum changes from 1000 to 1500, somebody corrects plan A, and you know the rest of the story.","es":"Copias la función del plan A, cambias el nombre y añades una línea antes de la última. Tardas un minuto. Un año después el mínimo pasa de 1000 a 1500, alguien corrige el plan A, y ya conoces el resto de la historia."},{"en":"With `flatMap` you can already take the checks apart. But when you put them together again, you write `flatMap(flatMap(flatMap(…` and read it from the inside outwards, and you keep inventing names for results that nobody is interested in.","es":"Con `flatMap` ya puedes separar las comprobaciones. Pero cuando las vuelves a juntar, escribes `flatMap(flatMap(flatMap(…` y lo lees de dentro hacia fuera, y no paras de inventar nombres para resultados que no le interesan a nadie."}],"predict":{"question":{"en":"Somebody in plan B asks for 950 cents and is told `too-low`. All right, they say, then 1050. What do they hear now?","es":"Alguien del plan B pide 950 céntimos y le contestan `too-low`. Muy bien, dice, pues 1050. ¿Qué le contestan ahora?"},"options":[{"text":{"en":"That it\'s accepted.","es":"Que se acepta."},"correct":false,"feedback":{"en":"There\'s still the last check of plan B: 1050 isn\'t a multiple of 100.","es":"Todavía falta la última comprobación del plan B: 1050 no es múltiplo de 100."}},{"text":{"en":"`too-low` once more.","es":"`too-low` otra vez."},"correct":false,"feedback":{"en":"1050 is more than 1000, so this check is satisfied now.","es":"1050 es más que 1000, así que esta comprobación ya se da por satisfecha."}},{"text":{"en":"A new reason, `wrong-step`.","es":"Una razón nueva, `wrong-step`."},"correct":true,"feedback":{"en":"Right. 950 already had this problem, but the first answer hid it. A rule that only gives the first reason can send the same person away again and again.","es":"Eso es. 950 ya tenía ese problema, pero la primera respuesta lo ocultó. Una regla que solo da la primera razón puede despedir a la misma persona una y otra vez."}}]}},{"heading":{"en":"Arrows that may not arrive","es":"Flechas que quizá no lleguen"},"paragraphs":[{"en":"Give all the checks the same shape: `A → Result<E, B>`. To TypeScript, that\'s just a function. But squint a little, and it looks like an arrow from `A` to `B` that may break off on the way. If you look at it like that, and leave the `Result` out when you say where an arrow ends, you\'re in a category with a name of its own: the **Kleisli category** of `Result`.","es":"Da a todas las comprobaciones la misma forma: `A → Result<E, B>`. Para TypeScript, eso es simplemente una función. Pero entorna un poco los ojos y parece una flecha de `A` a `B` que puede romperse por el camino. Si la miras así, y dejas fuera el `Result` al decir dónde acaba una flecha, estás en una categoría con nombre propio: la **categoría de Kleisli** de `Result`."},{"en":"How do two such arrows connect? With `andThen(f, g)`: walk along `f`, and if you\'ve arrived, go on with `g`. And which arrow does nothing? That\'s `ok`, the rule without any conditions. It accepts everything and changes nothing.","es":"¿Cómo se conectan dos flechas así? Con `andThen(f, g)`: recorre `f` y, si has llegado, sigue por `g`. ¿Y qué flecha no hace nada? Es `ok`, la regla sin condiciones. Lo acepta todo y no cambia nada."},{"en":"The laws below say that all of this is a real category, so you may bundle the checks as you please. And now look at what plan A has become: `andThen(andThen(parseCents, atLeast(1000)), atMost(500000))`. And plan B: `andThen(planA, multipleOf(100))`. In words: \\"just like plan A, only with one more check\\".","es":"Las leyes de abajo dicen que todo esto es una categoría de verdad, así que puedes juntar las comprobaciones como te guste. Y mira ahora en qué se ha convertido el plan A: `andThen(andThen(parseCents, atLeast(1000)), atMost(500000))`. Y el plan B: `andThen(planA, multipleOf(100))`. Con palabras: «igual que el plan A, solo que con una comprobación más»."}],"statements":[{"kind":"definition","name":{"en":"Kleisli composition","es":"Composición de Kleisli"},"formula":"andThen(f, g) = (a) => flatMap(f(a), g)","meaning":{"en":"Do `f` first. If something comes out of it, carry on with `g`.","es":"Haz primero `f`. Si sale algo, sigue con `g`."}},{"kind":"law","name":{"en":"Identity","es":"Identidad"},"formula":"andThen(ok, f) = f = andThen(f, ok)","meaning":{"en":"Before or after a rule, a rule without conditions makes no difference.","es":"Antes o después de una regla, una regla sin condiciones no cambia nada."}},{"kind":"law","name":{"en":"Associativity","es":"Asociatividad"},"formula":"andThen(andThen(f, g), h) = andThen(f, andThen(g, h))","meaning":{"en":"Bundle the checks as you like. Just don\'t change their order.","es":"Junta las comprobaciones como quieras. Pero no cambies su orden."}}],"figure":{"caption":{"en":"Each of the arrows may break off with an error. The dashed one is a single rule made out of the other two: it reads the text and checks the minimum.","es":"Cada una de las flechas puede romperse con un error. La discontinua es una sola regla hecha con las otras dos: lee el texto y comprueba el mínimo."},"diagram":{"schemaVersion":1,"kind":"commutative-diagram","id":"kleisli-triangle","title":"Two checks as one arrow","objects":[{"id":"s","label":"string"},{"id":"n","label":"number"},{"id":"m","label":"number"}],"arrows":[{"id":"p","label":"parseCents","from":"s","to":"n"},{"id":"l","label":"atLeast(1000)","from":"n","to":"m"},{"id":"c","label":"andThen(parseCents, atLeast(1000))","from":"s","to":"m"}],"equations":[{"id":"e1","statement":"(a) => flatMap(parseCents(a), atLeast(1000)) = andThen(parseCents, atLeast(1000))","left":["p","l"],"right":["c"]}],"layout":{"nodes":[{"id":"s","x":0,"y":0},{"id":"n","x":1,"y":0},{"id":"m","x":2,"y":0}]}},"values":{"s":"\\"2500\\"","n":"2500","m":"2500"},"unit":{"en":"Amounts in cents.","es":"Importes en céntimos."},"check":{"question":{"en":"Now the text is \\"abc\\". Who reports the error?","es":"Ahora el texto es \\"abc\\". ¿Quién informa del error?"},"options":[{"text":{"en":"`parseCents`","es":"`parseCents`"},"correct":true,"feedback":{"en":"Right. \\"abc\\" isn\'t a number, and without a number `atLeast(1000)` never gets its turn.","es":"Eso es. \\"abc\\" no es un número, y sin número a `atLeast(1000)` no le llega el turno."}},{"text":{"en":"`atLeast(1000)`","es":"`atLeast(1000)`"},"correct":false,"feedback":{"en":"It would need a number for that, and there isn\'t one.","es":"Para eso necesitaría un número, y no lo hay."}}]},"after":{"values":{"s":"\\"abc\\"","n":"error","m":"error"}}}},{"heading":{"en":"The end of one, the start of the next","es":"El final de una, el principio de la siguiente"},"paragraphs":[{"en":"The compiler makes sure that each arrow begins where the one before it ends. If you put `atLeast(1000)` first and `parseCents` after it, you get an error, because a number isn\'t a text. But it doesn\'t know whether the minimum should be 1000, and it doesn\'t mind if two checks on numbers change places.","es":"El compilador se asegura de que cada flecha empiece donde acaba la anterior. Si pones primero `atLeast(1000)` y detrás `parseCents`, obtienes un error, porque un número no es un texto. Pero no sabe si el mínimo debe ser 1000, y no le importa que dos comprobaciones sobre números cambien de sitio."},{"en":"The tests stand right at each limit and one step beside it, they try one text for each reason, and they check the laws on 6 texts.","es":"Las pruebas se colocan justo en cada límite y un paso al lado, usan un texto para cada razón y comprueban las leyes con 6 textos."},{"en":"The proofs are already done, more or less. They follow from the monad laws. `andThen(ok, f)` takes `a` to `flatMap(ok(a), f)`, and by left identity that\'s `f(a)`. `andThen(f, ok)` takes `a` to `flatMap(f(a), ok)`, and by right identity that\'s `f(a)` too. Associativity goes the same way. The nice part is what this saves you. When you invent a new plan, you test its checks and their order. `andThen` itself never needs testing again.","es":"Las demostraciones ya están hechas, más o menos. Se siguen de las leyes de la mónada. `andThen(ok, f)` lleva `a` a `flatMap(ok(a), f)`, y por la identidad izquierda eso es `f(a)`. `andThen(f, ok)` lleva `a` a `flatMap(f(a), ok)`, y por la identidad derecha eso también es `f(a)`. La asociatividad va igual. Lo bonito es lo que te ahorras. Cuando inventas un plan nuevo, pruebas sus comprobaciones y su orden. `andThen` no hay que volver a probarla nunca."}],"evidence":["compiler","tests","proof"]}]'),c={intro:{en:'In `pension-lab`, say "like plan A, with one more check" in a single line. The file `result.ts` is the one from lesson 26.1.',es:"En `pension-lab`, di en una sola línea «como el plan A, con una comprobación más». El archivo `result.ts` es el de la lección 26.1."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/result.ts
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
`,language:"typescript",kind:"code",comment:{en:"The same file as in the last lesson, with `ok`, `error` and `flatMap`.",es:"El mismo archivo que en la lección anterior, con `ok`, `error` y `flatMap`."}},{text:`// src/transfer-simple.ts
export function transferForPlanB(text: string): number | string {
  if (!/^[0-9]+$/.test(text)) return 'not-a-number';
  const cents = Number(text);
  if (cents < 1000) return 'too-low';
  if (cents > 500000) return 'too-high';
  if (cents % 100 !== 0) return 'wrong-step';
  return cents;
}
`,language:"typescript",kind:"code",comment:{en:"This is plan B. For plan A you'd need a copy without the last check.",es:"Este es el plan B. Para el plan A necesitarías una copia sin la última comprobación."}},{text:`// src/transfer.ts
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
`,language:"typescript",kind:"code",comment:{en:"`atLeast(1000)` gives you a rule back, so you can make a check for any limit. And at the bottom there are the two plans, one line each.",es:"`atLeast(1000)` te devuelve una regla, así que puedes hacer una comprobación para cualquier límite. Y abajo están los dos planes, uno por línea."}},{text:`// src/transfer-checks.ts
import { andThen, atLeast, parseCents, type Rule } from './transfer.js';

const fits: Rule<string, number> = andThen(parseCents, atLeast(1000));
export const result = fits('2500');

// @ts-expect-error atLeast gives a number, and parseCents needs a text.
export const wrongOrder = andThen(atLeast(1000), parseCents);
`,language:"typescript",kind:"code",comment:{en:"An error on purpose: the arrows are in the wrong order and don't meet.",es:"Un error a propósito: las flechas están en el orden equivocado y no se encuentran."}},{text:`// test/transfer.test.js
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
`,language:"javascript",kind:"code",comment:{en:"Compare the last two tests: you may move the brackets, but not the checks.",es:"Compara las dos últimas pruebas: puedes mover los paréntesis, pero no las comprobaciones."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/transfer.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 5 tests pass.",es:"Ejecuta las pruebas. Pasan 5 pruebas."}}],notes:[]},u=[{id:"M26.L2.P1",question:{en:"Look at `parseCents`, `atLeast(1000)` and `planB` as arrows of the Kleisli category. Where does each of them begin, and where does it end?",es:"Mira `parseCents`, `atLeast(1000)` y `planB` como flechas de la categoría de Kleisli. ¿Dónde empieza cada una y dónde acaba?"},answer:{en:"`parseCents : string → number`, `atLeast(1000) : number → number` and `planB : string → number`. As functions in TypeScript, all three of them return `Result<Reason, number>`. As arrows, we leave out the `Result`, because in this category it goes without saying.",es:"`parseCents : string → number`, `atLeast(1000) : number → number` y `planB : string → number`. Como funciones de TypeScript, las tres devuelven `Result<Reason, number>`. Como flechas, dejamos fuera el `Result`, porque en esta categoría se da por supuesto."}},{id:"M26.L2.P2",question:{en:"Associativity lets you move the brackets. Does it also let `atLeast(1000)` and `multipleOf(100)` change places? Try 950 cents.",es:"La asociatividad te deja mover los paréntesis. ¿Deja también que `atLeast(1000)` y `multipleOf(100)` cambien de sitio? Prueba con 950 céntimos."},answer:{en:"No. 950 is too low, and it isn't a multiple of 100 either, so whichever check comes first gives the reason: `too-low` or `wrong-step`. Moving brackets and changing the order are two different things, and it's easy to mix them up.",es:"No. 950 es demasiado bajo, y tampoco es múltiplo de 100, así que la razón la da la comprobación que vaya primero: `too-low` o `wrong-step`. Mover paréntesis y cambiar el orden son dos cosas distintas, y es fácil confundirlas."}},{id:"M26.L2.P3",question:{en:`A new fictional rule: "Plan C has the checks of plan A, but its maximum is 200000 cents, and the member gets the amount minus a fee of 500 cents." Write plan C. One of its steps can't fail. Which one, and how do you fit it in?`,es:"Una nueva regla ficticia: «El plan C tiene las comprobaciones del plan A, pero su máximo es de 200000 céntimos, y el miembro recibe el importe menos una comisión de 500 céntimos». Escribe el plan C. Uno de sus pasos no puede fallar. ¿Cuál, y cómo lo encajas?"},answer:{en:"`andThen(andThen(andThen(parseCents, atLeast(1000)), atMost(200000)), (cents) => ok(cents - 500))`. The fee can't fail: it's an ordinary calculation. With `ok` around it, it becomes an arrow like the others. The member gets something from 500 to 199500 cents, because the checks come first and the fee afterwards.",es:"`andThen(andThen(andThen(parseCents, atLeast(1000)), atMost(200000)), (cents) => ok(cents - 500))`. La comisión no puede fallar: es un cálculo corriente. Con un `ok` alrededor se convierte en una flecha como las demás. El miembro recibe entre 500 y 199500 céntimos, porque primero van las comprobaciones y después la comisión."}}],m={schemaVersion:5,id:e,moduleId:"M26",title:a,concepts:n,instructionalContract:t,prerequisites:s,version:o,provenance:r,objectives:i,sections:l,example:c,practice:u};export{n as concepts,m as default,c as example,e as id,t as instructionalContract,p as moduleId,i as objectives,u as practice,s as prerequisites,r as provenance,d as schemaVersion,l as sections,a as title,o as version};
//# sourceMappingURL=m26.l2-DCr-BUuD.js.map
