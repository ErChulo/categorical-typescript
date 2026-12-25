const d=5,e="M23.L2",p="M23",n={en:"Two directions: bimap and contramap",es:"Dos direcciones: bimap y contramap"},a=["C-BIFUNCTORS"],t={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},o={modules:["M22"],lessons:["M23.L1"]},r={minimum:"7.0.2",features:["discriminated-unions","generics","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},s={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-CTFP-BIFUNCTORS",locator:"8.1 Bifunctors",supportedClaim:"A bifunctor is a type constructor with two type arguments that maps a pair of functions."},{sourceId:"SRC-CTFP-CONTRAVARIANT",locator:"8.6 Covariant and Contravariant Functors",supportedClaim:"A contravariant functor inverts the direction of the arrows."}],adaptationDescription:"The definitions of bifunctor and contravariant functor come from chapter 8 of Category Theory for Programmers. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Change the error side and the value side of a result independently.",es:"Cambiar de forma independiente el lado del error y el lado del valor de un resultado."},{en:"Use a predicate for one type on another type.",es:"Usar un predicado de un tipo con otro tipo."},{en:"Explain why a predicate maps in the opposite direction.",es:"Explicar por qué un predicado se transforma en la dirección contraria."}],c=[{heading:{en:"Change the output, or change the input",es:"Cambia la salida o cambia la entrada"},paragraphs:[{en:"A function that you like gives cents, and you need euros. Another one takes cents, and you have a member. You can keep them both.",es:"Una función que te gusta da céntimos y necesitas euros. Otra recibe céntimos y tienes un miembro. Puedes conservar las dos."},{en:'The rule (fictional): "The import gives an amount in cents or an error code for each record. The report shows amounts in euros and errors as sentences. A payment of more than 50000 cents needs a second check. The office makes that check on the member record."',es:"La regla (ficticia): «La importación da un importe en céntimos o un código de error para cada registro. El informe muestra los importes en euros y los errores como frases. Un pago de más de 50000 céntimos necesita una segunda comprobación. La oficina hace esa comprobación sobre el registro del miembro»."},{en:"The first part changes the output of a calculation. The second part has a predicate on cents, but the input is a member.",es:"La primera parte cambia la salida de un cálculo. La segunda parte tiene un predicado sobre céntimos, pero la entrada es un miembro."}]},{heading:{en:"Do it all in one function",es:"Hazlo todo en una función"},paragraphs:[{en:"The simple solution is one function `reportText` with an `if`: for an error it writes the sentence, and for an amount it writes euros. The second check repeats the limit: `member.payment > 50000`.",es:"La solución simple es una función `reportText` con un `if`: para un error escribe la frase, y para un importe escribe euros. La segunda comprobación repite el límite: `member.payment > 50000`."},{en:"For one report this is good. A second report in Spanish needs other sentences and the same amounts, so you copy the function. The limit of 50000 is also in more than one place.",es:"Para un informe es una buena solución. Un segundo informe en español necesita otras frases y los mismos importes, así que copias la función. El límite de 50000 también está en más de un lugar."}],predict:{question:{en:'The rule changes to "50000 cents or more". Somebody corrects the limit in one place and leaves `> 50000` in the other. For which payment do the two places disagree?',es:"La regla cambia a «50000 céntimos o más». Alguien corrige el límite en un lugar y deja `> 50000` en el otro. ¿Para qué pago no coinciden los dos lugares?"},options:[{text:{en:"49999",es:"49999"},correct:!1,feedback:{en:"The two places say no: this payment is below the limit.",es:"Los dos lugares dicen que no: este pago está por debajo del límite."}},{text:{en:"50000",es:"50000"},correct:!0,feedback:{en:"One place asks for the second check, and the other does not. Only this one amount shows the mistake.",es:"Un lugar pide la segunda comprobación, y el otro no. Solo este importe muestra el error."}},{text:{en:"50001",es:"50001"},correct:!1,feedback:{en:"The two places say yes: this payment is above the limit.",es:"Los dos lugares dicen que sí: este pago está por encima del límite."}}]}},{heading:{en:"Bifunctor and contravariant functor",es:"Bifuntor y funtor contravariante"},paragraphs:[{en:"`Result<E, A>` is an error of type `E` or a value of type `A`. It has two type arguments, so its map takes two functions. `bimap(f, g, result)` applies `f` to an error and `g` to a value. A type constructor with such a map and the two functor laws on each side is a bifunctor. The text of an error and the format of an amount are now two small functions.",es:"`Result<E, A>` es un error de tipo `E` o un valor de tipo `A`. Tiene dos argumentos de tipo, así que su map recibe dos funciones. `bimap(f, g, result)` aplica `f` a un error y `g` a un valor. Un constructor de tipos con un map así y las leyes de funtor en cada lado es un bifuntor. El texto de un error y el formato de un importe son ahora dos funciones pequeñas."},{en:"A predicate has the type `Predicate<A> = (a: A) => boolean`. Here `A` is an input. You have a predicate on cents and a function `paymentOf : Member → number`. First take the payment, then test it. The result is a predicate on members: `contramap(paymentOf, isLarge)`.",es:"Un predicado tiene el tipo `Predicate<A> = (a: A) => boolean`. Aquí `A` es una entrada. Tienes un predicado sobre céntimos y una función `paymentOf : Member → number`. Primero toma el pago, después compruébalo. El resultado es un predicado sobre miembros: `contramap(paymentOf, isLarge)`."},{en:"Look at the direction. The function goes from `Member` to `number`. The predicates go from `Predicate<number>` to `Predicate<Member>`. The direction is inverted, so `Predicate` is a contravariant functor.",es:"Mira la dirección. La función va de `Member` a `number`. Los predicados van de `Predicate<number>` a `Predicate<Member>`. La dirección se invierte, así que `Predicate` es un funtor contravariante."}],statements:[{kind:"law",name:{en:"Identity",es:"Identidad"},formula:"contramap(id) = id",meaning:{en:"To do nothing to the input is to do nothing to the predicate.",es:"No hacer nada a la entrada es no hacer nada al predicado."}},{kind:"law",name:{en:"Composition, inverted",es:"Composición, invertida"},formula:"contramap(g ∘ f) = contramap(f) ∘ contramap(g)",meaning:{en:"The order changes, because the function acts on the input.",es:"El orden cambia, porque la función actúa sobre la entrada."}}],figure:{caption:{en:"A member with a payment of 60000 cents. `isLarge` needs a number, so `paymentOf` goes first. The dashed arrow is the new predicate.",es:"Un miembro con un pago de 60000 céntimos. `isLarge` necesita un número, así que `paymentOf` va primero. La flecha discontinua es el predicado nuevo."},diagram:{schemaVersion:1,kind:"commutative-diagram",id:"contramap-triangle",title:"A predicate moved to another input",objects:[{id:"m",label:"Member"},{id:"n",label:"number"},{id:"b",label:"boolean"}],arrows:[{id:"p",label:"paymentOf",from:"m",to:"n"},{id:"i",label:"isLarge",from:"n",to:"b"},{id:"c",label:"contramap(paymentOf, isLarge)",from:"m",to:"b"}],equations:[{id:"e1",statement:"isLarge ∘ paymentOf = contramap(paymentOf, isLarge)",left:["p","i"],right:["c"]}],layout:{nodes:[{id:"m",x:0,y:0},{id:"n",x:1,y:0},{id:"b",x:2,y:0}]}},values:{m:"Member A, 60000",n:"60000",b:"true"},unit:{en:"Payment in cents.",es:"Pago en céntimos."},check:{question:{en:"You have a predicate on `Member`. Can `paymentOf` turn it into a predicate on numbers?",es:"Tienes un predicado sobre `Member`. ¿Puede `paymentOf` convertirlo en un predicado sobre números?"},options:[{text:{en:"Yes, with `contramap`.",es:"Sí, con `contramap`."},correct:!1,feedback:{en:"`contramap` needs a function that starts at the new input. This one starts at `Member`.",es:"`contramap` necesita una función que empiece en la entrada nueva. Esta empieza en `Member`."}},{text:{en:"No, the arrow has the wrong direction.",es:"No, la flecha tiene la dirección equivocada."},correct:!0,feedback:{en:"You need a function from `number` to `Member`, and one number does not give a member.",es:"Necesitas una función de `number` a `Member`, y un número no da un miembro."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks the direction. If you give `contramap` a function from `number` to `Member`, it reports an error. It does not check the limit 50000 and it does not check the laws.",es:"El compilador comprueba la dirección. Si das a `contramap` una función de `number` a `Member`, informa de un error. No comprueba el límite de 50000 y no comprueba las leyes."},{en:"The tests sample one error, one amount and the two values around the limit. They also sample the laws.",es:"Las pruebas muestrean un error, un importe y los dos valores alrededor del límite. También muestrean las leyes."},{en:"The proof for `bimap` has two cases, error and value, as for `Option` in lesson 23.1. The proof for `contramap` is one line. Both sides of the second law take `x` and give `p(g(f(x)))`. The first step of each side is `f`, which is why the order changes.",es:"La demostración para `bimap` tiene dos casos, error y valor, como para `Option` en la lección 23.1. La demostración para `contramap` es una línea. Los dos lados de la segunda ley reciben `x` y dan `p(g(f(x)))`. El primer paso de cada lado es `f`, y por eso cambia el orden."}],evidence:["compiler","tests","proof"]}],m={intro:{en:"Continue in pension-lab. Save the simple report, then the two maps and the functions of the rule.",es:"Continúa en pension-lab. Guarda el informe simple, luego los dos map y las funciones de la regla."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/result.ts
export type Result<E, A> =
  | { readonly tag: 'error'; readonly error: E }
  | { readonly tag: 'ok'; readonly value: A };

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
`,language:"typescript",kind:"code",comment:{en:"It has the structures and no pension rule.",es:"Tiene las estructuras y ninguna regla de pensiones."}},{text:`// src/report-simple.ts
import type { Result } from './result.js';

export function reportText(result: Result<'no-amount' | 'negative', number>): string {
  if (result.tag === 'error') {
    return result.error === 'no-amount' ? 'The amount is missing.' : 'The amount is negative.';
  }
  return \`\${(result.value / 100).toFixed(2)} euros\`;
}
`,language:"typescript",kind:"code",comment:{en:"It mixes the sentences and the format of the amount.",es:"Mezcla las frases y el formato del importe."}},{text:`// src/report.ts
import { contramap, type Predicate } from './result.js';

export type Code = 'no-amount' | 'negative';
export interface Member {
  readonly name: string;
  readonly payment: number;
}

const english: Readonly<Record<Code, string>> = {
  'no-amount': 'The amount is missing.',
  negative: 'The amount is negative.',
};
const spanish: Readonly<Record<Code, string>> = {
  'no-amount': 'Falta el importe.',
  negative: 'El importe es negativo.',
};

export const inEnglish = (code: Code): string => english[code];
export const inSpanish = (code: Code): string => spanish[code];
export const euros = (cents: number): string => \`\${(cents / 100).toFixed(2)} euros\`;

export const isLarge: Predicate<number> = (cents) => cents > 50000;
export const paymentOf = (member: Member): number => member.payment;
export const needsSecondCheck: Predicate<Member> = contramap(paymentOf, isLarge);
`,language:"typescript",kind:"code",comment:{en:"Each part of the rule is one small function.",es:"Cada parte de la regla es una función pequeña."}},{text:`// src/bifunctor-checks.ts
import { contramap, type Predicate } from './result.js';
import { isLarge, type Member } from './report.js';

const memberOf = (payment: number): Member => ({ name: 'Member A', payment });

// @ts-expect-error the function goes in the wrong direction.
export const wrongWay: Predicate<Member> = contramap(memberOf, isLarge);
`,language:"typescript",kind:"code",comment:{en:"The last line is an expected error.",es:"La última línea es un error esperado."}},{text:`// test/bifunctor.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { reportText } from '../dist/report-simple.js';
import { bimap, contramap } from '../dist/result.js';
import { euros, inEnglish, inSpanish, isLarge, needsSecondCheck, paymentOf } from '../dist/report.js';

const id = (x) => x;
const amount = { tag: 'ok', value: 12345 };
const failure = { tag: 'error', error: 'negative' };

test('bimap gives the texts of the simple report', () => {
  assert.equal(bimap(inEnglish, euros, amount).value, reportText(amount));
  assert.equal(bimap(inEnglish, euros, failure).error, reportText(failure));
});

test('the Spanish report changes only one function', () => {
  assert.equal(bimap(inSpanish, euros, failure).error, 'El importe es negativo.');
  assert.equal(bimap(inSpanish, euros, amount).value, '123.45 euros');
});

test('bimap keeps identity and composition for the samples', () => {
  const upper = (text) => text.toUpperCase();
  for (const result of [amount, failure]) {
    assert.deepEqual(bimap(id, id, result), result);
    assert.deepEqual(
      bimap((code) => upper(inEnglish(code)), (cents) => upper(euros(cents)), result),
      bimap(upper, upper, bimap(inEnglish, euros, result)),
    );
  }
});

test('the second check starts above 50000 cents', () => {
  assert.equal(needsSecondCheck({ name: 'Member A', payment: 50000 }), false);
  assert.equal(needsSecondCheck({ name: 'Member B', payment: 50001 }), true);
});

test('contramap inverts the order of a composite', () => {
  const recordOf = (row) => row.member;
  const row = { member: { name: 'Member B', payment: 50001 } };
  const oneStep = contramap((r) => paymentOf(recordOf(r)), isLarge);
  const twoSteps = contramap(recordOf, contramap(paymentOf, isLarge));
  assert.equal(oneStep(row), twoSteps(row));
  assert.equal(contramap(id, isLarge)(50001), isLarge(50001));
});
`,language:"javascript",kind:"code",comment:{en:"The tests compare the two reports and check the laws for samples.",es:"Las pruebas comparan los dos informes y comprueban las leyes con muestras."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/bifunctor.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 5 tests pass.",es:"Ejecuta las pruebas. Pasan 5 pruebas."}}],notes:[]},u=[{id:"M23.L2.P1",question:{en:"Give `bimap(inSpanish, euros, { tag: 'ok', value: 5 })`. Which of the two functions runs?",es:"Da `bimap(inSpanish, euros, { tag: 'ok', value: 5 })`. ¿Cuál de las dos funciones se ejecuta?"},answer:{en:"The result is `{ tag: 'ok', value: '0.05 euros' }`. Only `euros` runs, because the result has a value.",es:"El resultado es `{ tag: 'ok', value: '0.05 euros' }`. Solo se ejecuta `euros`, porque el resultado tiene un valor."}},{id:"M23.L2.P2",question:{en:"You have `isAdult : Predicate<number>` on an age. You want a `Predicate<Claim>`. Which function do you need, and in which direction does it go?",es:"Tienes `isAdult : Predicate<number>` sobre una edad. Quieres un `Predicate<Claim>`. ¿Qué función necesitas y en qué dirección va?"},answer:{en:"You need `ageOf : Claim → number`. Then `contramap(ageOf, isAdult)` is the predicate on claims. A function from `number` to `Claim` does not help: a claim comes in, and you must get an age from it.",es:"Necesitas `ageOf : Claim → number`. Entonces `contramap(ageOf, isAdult)` es el predicado sobre reclamaciones. Una función de `number` a `Claim` no sirve: entra una reclamación, y debes obtener una edad de ella."}},{id:"M23.L2.P3",question:{en:'New fictional rule: "The office report shows only the number of errors and keeps the amounts in cents." Which function do you give to each side of `bimap`? What does `bimap` not do for this rule?',es:"Regla ficticia nueva: «El informe de la oficina muestra solo el número de errores y conserva los importes en céntimos». ¿Qué función das a cada lado de `bimap`? ¿Qué no hace `bimap` para esta regla?"},answer:{en:"Use the identity on the value side, because the amounts stay. On the error side, use `() => 1`. `bimap` works on one result and does not add. To get the number of errors, fold the list with the `sum` monoid from lesson 22.2: an error gives 1 and a value gives 0.",es:"Usa la identidad en el lado del valor, porque los importes quedan igual. En el lado del error, usa `() => 1`. `bimap` trabaja con un resultado y no suma. Para obtener el número de errores, pliega la lista con el monoide `sum` de la lección 22.2: un error da 1 y un valor da 0."}}],l={schemaVersion:5,id:e,moduleId:"M23",title:n,concepts:a,instructionalContract:t,prerequisites:o,version:r,provenance:s,objectives:i,sections:c,example:m,practice:u};export{a as concepts,l as default,m as example,e as id,t as instructionalContract,p as moduleId,i as objectives,u as practice,o as prerequisites,s as provenance,d as schemaVersion,c as sections,n as title,r as version};
//# sourceMappingURL=m23.l2-jOC4XwI7.js.map
