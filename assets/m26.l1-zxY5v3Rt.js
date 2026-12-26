const d=5,e="M26.L1",p="M26",a={en:"Steps that can fail, one after another",es:"Pasos que pueden fallar, uno tras otro"},t=["C-MONADS"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"present",evidence:"sections.2.figure early-exit"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M25"],lessons:[]},o={minimum:"7.0.2",features:["discriminated-unions","generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-CTFP-MONAD",locator:"20.1 The Kleisli Category",supportedClaim:"If Kleisli composition is associative and has an identity arrow for each object, the functor is a monad."},{sourceId:"SRC-CTFP-KLEISLI",locator:"4.3 Kleisli Categories",supportedClaim:"A Kleisli arrow from A to B is a function from A to an embellished type derived from B."}],adaptationDescription:"The relation between monads and Kleisli composition comes from chapters 4 and 20 of Category Theory for Programmers. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Explain why `map` leaves you with a box inside a box when a step can fail.",es:"Explicar por qué `map` te deja con una caja dentro de otra cuando un paso puede fallar."},{en:"Join such steps with `flatMap`, so that the first error stops everything.",es:"Unir esos pasos con `flatMap`, de modo que el primer error lo detenga todo."},{en:"Say the three monad laws in your own words and try them out.",es:"Decir con tus palabras las tres leyes de la mónada y probarlas."}],l=JSON.parse('[{"heading":{"en":"From a text to a pension","es":"De un texto a una pensión"},"paragraphs":[{"en":"On the form it says \\"12\\", and you want an amount of money. But what if it says \\"twelve\\"? Or 120? Or 3, and that\'s not long enough? There are several ways for this to go wrong, and at every step you\'d like to stop as soon as it does.","es":"En el formulario pone «12», y tú quieres una cantidad de dinero. Pero ¿y si pone «doce»? ¿O 120? ¿O 3, que no son años suficientes? Esto puede salir mal de varias maneras, y en cada paso te gustaría parar en cuanto ocurra."},{"en":"The rule (fictional): \\"The office receives the years of service as text. The text must be a whole number of digits. The number must be from 0 to 50. A member needs 5 years or more for a pension. The pension is 1000 cents for each year. Give the first reason that stops the calculation.\\"","es":"La regla (ficticia): «La oficina recibe los años de servicio como texto. El texto debe ser un número entero escrito con cifras. El número debe ir de 0 a 50. Un miembro necesita 5 años o más para tener pensión. La pensión es de 1000 céntimos por cada año. Da la primera razón que detenga el cálculo»."},{"en":"Three checks, one behind the other, and then a little calculation. The second check can\'t even begin before the first one has turned the text into a number. That\'s what we called a chain in the last module.","es":"Tres comprobaciones, una detrás de otra, y después un pequeño cálculo. La segunda ni siquiera puede empezar antes de que la primera haya convertido el texto en un número. Es lo que en el módulo anterior llamamos una cadena."}]},{"heading":{"en":"Out at the first problem","es":"Fuera al primer problema"},"paragraphs":[{"en":"One function, and for each check an early `return`. With three checks that\'s short, clear and good. Please don\'t replace it just because you\'ve learned something cleverer.","es":"Una función y, para cada comprobación, un `return` temprano. Con tres comprobaciones es corto, claro y bueno. Por favor, no lo cambies solo porque hayas aprendido algo más ingenioso."},{"en":"The trouble begins when another rule needs only the first two checks. You can\'t borrow half a function. So you make a small function out of each check, and each returns a `Result`: a value or an error. Then you want to put them together with the `map` from lesson 23.1, and something odd happens. `map` takes the value out, applies the step, and puts what it gets back into a `Result`. But the step has already given you a `Result`. Now you\'ve got a box in a box, and with every step there\'s one box more.","es":"El problema empieza cuando otra regla necesita solo las dos primeras comprobaciones. No puedes tomar prestada media función. Así que haces una función pequeña con cada comprobación, y cada una devuelve un `Result`: un valor o un error. Entonces quieres unirlas con el `map` de la lección 23.1, y pasa algo raro. `map` saca el valor, aplica el paso y mete lo que obtiene en un `Result`. Pero el paso ya te había dado un `Result`. Ahora tienes una caja dentro de otra caja, y con cada paso hay una caja más."}],"predict":{"question":{"en":"Somewhere else in the program it says `if (pensionText(text)) pay(member)`. The text is `4`. What happens?","es":"En otro sitio del programa pone `if (pensionText(text)) pay(member)`. El texto es `4`. ¿Qué pasa?"},"options":[{"text":{"en":"The member isn\'t paid.","es":"El miembro no cobra."},"correct":false,"feedback":{"en":"You\'d hope so. But the refusal comes as a text, and for `if`, any text that isn\'t empty means yes.","es":"Eso esperarías. Pero la negativa llega como un texto, y para `if` cualquier texto que no esté vacío significa que sí."}},{"text":{"en":"The program pays.","es":"El programa paga."},"correct":true,"feedback":{"en":"Right, I\'m afraid. It gets `\'too-few-years\'`, and `if` takes that for a yes. The reason for saying no has turned into permission to pay.","es":"Eso es, me temo. Recibe `\'too-few-years\'`, y `if` lo toma por un sí. La razón para decir que no se ha convertido en permiso para pagar."}},{"text":{"en":"The compiler finds an error.","es":"El compilador encuentra un error."},"correct":false,"feedback":{"en":"`if` takes anything you give it, so `number | string` is fine with the compiler.","es":"`if` acepta cualquier cosa que le des, así que a `number | string` el compilador no le pone pegas."}}]}},{"heading":{"en":"One box, however many steps","es":"Una sola caja, por muchos pasos que haya"},"paragraphs":[{"en":"What we need is a `map` that doesn\'t wrap things up twice. That\'s `flatMap(result, f)`. If `result` is an error, it hands the error on and doesn\'t even call `f`. If it\'s a value, it calls `f(value)` and gives you what comes back, just as it is. There\'s always one box, never two. And to get an ordinary value into a box in the first place, there\'s `ok`.","es":"Lo que necesitamos es un `map` que no envuelva las cosas dos veces. Eso es `flatMap(result, f)`. Si `result` es un error, lo pasa adelante y ni siquiera llama a `f`. Si es un valor, llama a `f(value)` y te da lo que vuelve, tal cual. Siempre hay una sola caja, nunca dos. Y para meter en una caja un valor corriente está `ok`."},{"en":"A type constructor with these two operations is called a **monad**, if it obeys the three laws below. You\'ve probably heard the word, and perhaps that it\'s terribly hard. It isn\'t. You\'ve just understood it: steps in a row, where each one may need the result of the one before, and each one may change the course of things.","es":"Un constructor de tipos con estas dos operaciones se llama **mónada**, si cumple las tres leyes de abajo. Seguramente has oído la palabra, y quizá que es dificilísima. No lo es. Acabas de entenderla: pasos en fila, donde cada uno puede necesitar el resultado del anterior y cada uno puede cambiar el rumbo."},{"en":"What are the laws good for? They let you tidy up without fear. `readYears` puts the first two checks together under one name, and the second rule can use it. Would you like to give the last two a name? Go ahead. By the third law, it doesn\'t matter which steps you bundle.","es":"¿Para qué sirven las leyes? Te dejan ordenar el código sin miedo. `readYears` reúne las dos primeras comprobaciones bajo un nombre, y la segunda regla puede usarla. ¿Te gustaría ponerles nombre a las dos últimas? Adelante. Por la tercera ley, da igual qué pasos juntes."}],"statements":[{"kind":"law","name":{"en":"Left identity","es":"Identidad izquierda"},"formula":"flatMap(ok(x), f) = f(x)","meaning":{"en":"Wrap up `x` and start with `f` straight away: you might as well have called `f` yourself.","es":"Envuelve `x` y sigue enseguida con `f`: lo mismo daba llamar tú a `f`."}},{"kind":"law","name":{"en":"Right identity","es":"Identidad derecha"},"formula":"flatMap(r, ok) = r","meaning":{"en":"A last step that only wraps the value up again changes nothing.","es":"Un último paso que solo vuelve a envolver el valor no cambia nada."}},{"kind":"law","name":{"en":"Associativity","es":"Asociatividad"},"formula":"flatMap(flatMap(r, f), g) = flatMap(r, (x) => flatMap(f(x), g))","meaning":{"en":"Bundle the first two steps, or bundle the last two. The result is the same.","es":"Junta los dos primeros pasos o junta los dos últimos. El resultado es el mismo."}}],"figure":{"caption":{"en":"As long as all goes well, you walk straight down. At each step you may have to leave to the right, and then `flatMap` skips everything that would have come after.","es":"Mientras todo va bien, bajas en línea recta. En cada paso puede que tengas que salir por la derecha, y entonces `flatMap` se salta todo lo que vendría después."},"diagram":{"schemaVersion":1,"kind":"directed-graph","id":"early-exit","title":"Three steps, each with an exit","objects":[{"id":"t","label":"string"},{"id":"a","label":"number"},{"id":"b","label":"number"},{"id":"c","label":"number"},{"id":"p","label":"number"},{"id":"e1","label":"not-a-number"},{"id":"e2","label":"out-of-range"},{"id":"e3","label":"too-few-years"}],"arrows":[{"id":"s1","label":"parseYears","from":"t","to":"a"},{"id":"s2","label":"inRange","from":"a","to":"b"},{"id":"s3","label":"enoughYears","from":"b","to":"c"},{"id":"s4","label":"× 1000","from":"c","to":"p"},{"id":"x1","label":"error","from":"t","to":"e1"},{"id":"x2","label":"error","from":"a","to":"e2"},{"id":"x3","label":"error","from":"b","to":"e3"}],"equations":[],"layout":{"nodes":[{"id":"t","x":0,"y":0},{"id":"a","x":0,"y":1},{"id":"b","x":0,"y":2},{"id":"c","x":0,"y":3},{"id":"p","x":0,"y":4},{"id":"e1","x":1,"y":0},{"id":"e2","x":1,"y":1},{"id":"e3","x":1,"y":2}]}},"values":{"t":"\'12\'","a":"12","b":"12","c":"12","p":"12000"},"check":{"question":{"en":"Now the text is `60`. Which of the steps are actually run?","es":"Ahora el texto es `60`. ¿Qué pasos llegan a ejecutarse?"},"options":[{"text":{"en":"`parseYears`","es":"`parseYears`"},"correct":false,"feedback":{"en":"`60` is made of digits, so the first step is content and hands on a number.","es":"`60` está hecho de cifras, así que el primer paso se queda conforme y pasa un número."}},{"text":{"en":"`parseYears` and `inRange`","es":"`parseYears` e `inRange`"},"correct":true,"feedback":{"en":"Right. 60 is more than 50, so `inRange` says `out-of-range`, and nobody asks the other steps.","es":"Eso es. 60 es más que 50, así que `inRange` dice `out-of-range`, y a los demás pasos no les pregunta nadie."}},{"text":{"en":"All of them","es":"Todos"},"correct":false,"feedback":{"en":"After an error there\'s no value to go on with, so `flatMap` doesn\'t call anybody.","es":"Después de un error no hay valor con el que seguir, así que `flatMap` no llama a nadie."}}]},"unit":{"en":"The last step gives cents.","es":"El último paso da céntimos."}}},{"heading":{"en":"What if the checks change places?","es":"¿Y si las comprobaciones cambian de sitio?"},"paragraphs":[{"en":"The compiler makes sure that each step gets what it needs, and that nobody uses the result without asking about the error. So the mistake with `if` and `pay` can\'t slip through unseen. But it doesn\'t watch the order. `inRange` and `enoughYears` both go from a number to a number, so they\'d fit the other way round as well.","es":"El compilador se asegura de que cada paso reciba lo que necesita y de que nadie use el resultado sin preguntar por el error. Así que el fallo del `if` y el `pay` no puede colarse sin que se vea. Pero no vigila el orden. `inRange` y `enoughYears` van las dos de un número a un número, así que también encajarían al revés."},{"en":"The tests try one text for each reason, and they walk along the limits: 0, 50 and 5 years. Then they compare the chain with the simple function for 60 texts, and they try the three laws.","es":"Las pruebas usan un texto para cada razón y recorren los límites: 0, 50 y 5 años. Después comparan la cadena con la función sencilla en 60 textos y prueban las tres leyes."},{"en":"And the proofs? Again there are only two cases. Take the third law. If `r` is an error, `flatMap` hands it on, on both sides, whatever `f` and `g` are. If `r` is `ok(x)`, both sides turn into `flatMap(f(x), g)`. For the other two laws, you just put in the definition and you\'re finished.","es":"¿Y las demostraciones? Otra vez hay solo dos casos. Toma la tercera ley. Si `r` es un error, `flatMap` lo pasa adelante en los dos lados, sean lo que sean `f` y `g`. Si `r` es `ok(x)`, los dos lados se convierten en `flatMap(f(x), g)`. Para las otras dos leyes, sustituyes la definición y has terminado."}],"evidence":["compiler","tests","proof"]}]'),u={intro:{en:"In `pension-lab`, replace the file `result.ts` from lesson 23.2 with this version. Everything from that lesson is still in it, and there are three new functions.",es:"En `pension-lab`, cambia el archivo `result.ts` de la lección 23.2 por esta versión. Conserva todo lo de aquella lección y tiene tres funciones nuevas."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/pension-simple.ts
export function pensionText(text: string): number | string {
  if (!/^[0-9]+$/.test(text)) return 'not-a-number';
  const years = Number(text);
  if (years > 50) return 'out-of-range';
  if (years < 5) return 'too-few-years';
  return years * 1000;
}
`,language:"typescript",kind:"code",comment:{en:"For a single rule, this is a good solution.",es:"Para una sola regla, esta es una buena solución."}},{text:`// src/result.ts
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
`,language:"typescript",kind:"code",comment:{en:"New are `ok`, `error` and `flatMap`. Look how short `flatMap` is: one question, two answers.",es:"Las nuevas son `ok`, `error` y `flatMap`. Mira qué corta es `flatMap`: una pregunta, dos respuestas."}},{text:`// src/pension.ts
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
`,language:"typescript",kind:"code",comment:{en:"Every check is now a function of its own, which you can test and use elsewhere. Read `pension` from the inside out.",es:"Cada comprobación es ahora una función propia, que puedes probar y usar en otro sitio. Lee `pension` de dentro hacia fuera."}},{text:`// src/pension-checks.ts
import { flatMap } from './result.js';
import { inRange, parseYears, pension } from './pension.js';

// @ts-expect-error the error is not treated.
export const tooSoon: number = pension('10').value;
// @ts-expect-error inRange needs a number, not the text.
export const skipsAStep = inRange('10');
export const joined = flatMap(parseYears('10'), inRange);
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose: somebody forgets the error, and somebody forgets a step.",es:"Dos errores a propósito: alguien olvida el error y alguien olvida un paso."}},{text:`// test/pension.test.js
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
`,language:"javascript",kind:"code",comment:{en:"The third test compares the chain with the simple solution, for all the years from 0 to 59.",es:"La tercera prueba compara la cadena con la solución sencilla, para todos los años de 0 a 59."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/pension.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 5 tests pass.",es:"Ejecuta las pruebas. Pasan 5 pruebas."}}],notes:[]},c=[{id:"M26.L1.P1",question:{en:"What do you get from `pension('')`, from `pension('-3')` and from `pension('07')`?",es:"¿Qué obtienes de `pension('')`, de `pension('-3')` y de `pension('07')`?"},answer:{en:"The first two give `error('not-a-number')`, because the rule wants digits, at least one, and nothing else. A minus sign isn't a digit. The third gives `ok(7000)`. If the office doesn't want a 0 in front, it has to say so in the rule.",es:"Las dos primeras dan `error('not-a-number')`, porque la regla quiere cifras, al menos una, y nada más. Un signo menos no es una cifra. La tercera da `ok(7000)`. Si la oficina no quiere un 0 delante, tiene que decirlo en la regla."}},{id:"M26.L1.P2",question:{en:"Let `inRange` and `enoughYears` change places. Does it still compile? Can you find a text for which something else comes out?",es:"Haz que `inRange` y `enoughYears` cambien de sitio. ¿Sigue compilando? ¿Encuentras un texto con el que salga otra cosa?"},answer:{en:"It compiles, and no, you can't. A number can't be below 5 and above 50 at the same time, so at most one of the two ever complains. That's luck. With two checks that can both fail for the same number, the order decides which reason people get to read, and the compiler won't mention it.",es:"Compila, y no, no lo encontrarás. Un número no puede ser menor que 5 y mayor que 50 a la vez, así que protesta como mucho una de las dos. Es suerte. Con dos comprobaciones que puedan fallar con el mismo número, el orden decide qué razón lee la gente, y el compilador no dirá nada."}},{id:"M26.L1.P3",question:{en:'A new fictional rule: "The report lists all the reasons for a record, not only the first." Would you use `flatMap` for that?',es:"Una nueva regla ficticia: «El informe enumera todas las razones de un registro, no solo la primera». ¿Usarías `flatMap` para eso?"},answer:{en:"No. It stops at the first error, and it has to, because the next step is waiting for a value that isn't there. For all the reasons you need checks that don't wait for each other, as with `both` in lesson 25.2, and you collect their errors in a list. Which tool is right depends on the rule, not on which one is more elegant.",es:"No. Se detiene en el primer error, y no le queda otra, porque el paso siguiente espera un valor que no está. Para todas las razones necesitas comprobaciones que no se esperen unas a otras, como con `both` en la lección 25.2, y reúnes sus errores en una lista. Qué herramienta es la correcta depende de la regla, no de cuál sea más elegante."}}],h={schemaVersion:5,id:e,moduleId:"M26",title:a,concepts:t,instructionalContract:n,prerequisites:s,version:o,provenance:r,objectives:i,sections:l,example:u,practice:c};export{t as concepts,h as default,u as example,e as id,n as instructionalContract,p as moduleId,i as objectives,c as practice,s as prerequisites,r as provenance,d as schemaVersion,l as sections,a as title,o as version};
//# sourceMappingURL=m26.l1-zxY5v3Rt.js.map
