const p=5,e="M31.L2",m="M31",n={en:"Change only the payments that match",es:"Cambia solo los pagos que coinciden"},a=["C-OPTIC-LAWS"],s={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},t={modules:["M30"],lessons:["M31.L1"]},o={minimum:"7.0.2",features:["discriminated-unions","generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-BIDIRECTIONAL-OPTICS",locator:"Definition",supportedClaim:"A lens focuses on a part of a product type, and a prism focuses on a part of a sum type."},{sourceId:"SRC-CTFP-LENSES",locator:"25.4 Lenses",supportedClaim:"A lens law says that a field set to its previous value changes nothing."}],adaptationDescription:"The comparison of lenses and prisms comes from the article on bidirectional transformations. The traversal as a function on changes is an exercise of this course. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Write a prism for one case of a union.",es:"Escribir un prisma de un caso de una unión."},{en:"Compose a list, a case and a field in one path.",es:"Componer una lista, un caso y un campo en una sola ruta."},{en:"Find a path that does not obey the composition law.",es:"Encontrar una ruta que no cumple la ley de composición."}],c=[{heading:{en:"A fee for transfers only",es:"Una comisión solo para transferencias"},paragraphs:[{en:"You go through a mixed list with a stamp in your hand. Some payments get the stamp, and the others must stay as they are.",es:"Recorres una lista mezclada con un sello en la mano. Unos pagos reciben el sello y los demás deben quedar como están."},{en:'The rule (fictional): "A list has transfers and cash payments. Add a fee of 100 cents to the amount of each transfer. Do not change the cash payments, and keep the order of the list."',es:"La regla (ficticia): «Una lista tiene transferencias y pagos en efectivo. Suma una comisión de 100 céntimos al importe de cada transferencia. No cambies los pagos en efectivo, y conserva el orden de la lista»."},{en:"The change goes through a list, then into one case, and then to one field.",es:"El cambio pasa por una lista, después entra en un caso, y después va a un campo."}]},{heading:{en:"A `map` with a condition",es:"Un `map` con una condición"},paragraphs:[{en:"The simple solution is one `map` with a condition: `p.kind === 'transfer' ? { ...p, cents: p.cents + 100 } : p`. It is short and correct. For one change, use it.",es:"La solución simple es un `map` con una condición: `p.kind === 'transfer' ? { ...p, cents: p.cents + 100 } : p`. Es corta y correcta. Con un solo cambio, úsala."},{en:'A second change of the transfers repeats the list and the condition. The path "each transfer" has no name.',es:"Un segundo cambio de las transferencias repite la lista y la condición. La ruta «cada transferencia» no tiene nombre."}],predict:{question:{en:"The office adds a third kind of payment, `'card'`, to the type. The code of the `map` does not change. What occurs with a card payment?",es:"La oficina añade al tipo una tercera clase de pago, `'card'`. El código del `map` no cambia. ¿Qué ocurre con un pago con tarjeta?"},options:[{text:{en:"The compiler shows an error.",es:"El compilador muestra un error."},correct:!1,feedback:{en:"The condition has only two results: a transfer, and all the rest. A card is in the rest, so the types are correct.",es:"La condición tiene solo dos resultados: una transferencia, y todo lo demás. Una tarjeta está en lo demás, así que los tipos son correctos."}},{text:{en:"It gets the fee.",es:"Recibe la comisión."},correct:!1,feedback:{en:"The condition gives the fee only to transfers.",es:"La condición da la comisión solo a las transferencias."}},{text:{en:"It passes with no fee and no message.",es:"Pasa sin comisión y sin mensaje."},correct:!0,feedback:{en:"Perhaps this is correct, but nobody decided it. A `switch` on each case would ask the question.",es:"Quizá es correcto, pero nadie lo ha decidido. Un `switch` con cada caso haría la pregunta."}}]}},{heading:{en:"Prisms and traversals",es:"Prismas y recorridos"},paragraphs:[{en:"A lens is for a field that is always present. A `Prism<S, A>` is for a case that can be absent. `match` gives the case or `undefined`, and `build` makes a full value from the case.",es:"Una lente es para un campo que está siempre. Un `Prism<S, A>` es para un caso que puede faltar. `match` da el caso o `undefined`, y `build` crea un valor completo a partir del caso."},{en:"To compose different paths, give them one form: `Over<S, A>` changes a function on the part into a function on the whole. A list, a prism and a field each give an `Over`. Then a path is normal function composition: `list(inTransfer(inCents(change)))`.",es:"Para componer rutas distintas, dales una sola forma: `Over<S, A>` convierte una función sobre la parte en una función sobre el todo. Una lista, un prisma y un campo dan cada uno un `Over`. Entonces una ruta es composición normal de funciones: `list(inTransfer(inCents(change)))`."},{en:"An `Over` has the two laws of a functor, from lesson 23.1.",es:"Un `Over` tiene las dos leyes de un funtor, de la lección 23.1."}],statements:[{kind:"law",name:{en:"Identity",es:"Identidad"},formula:"over(id) = id",meaning:{en:"The change that does nothing changes nothing.",es:"El cambio que no hace nada no cambia nada."}},{kind:"law",name:{en:"Composition",es:"Composición"},formula:"over(g ∘ f) = over(g) ∘ over(f)",meaning:{en:"One composed change is equal to two changes, one after the other.",es:"Un cambio compuesto es igual a dos cambios, uno después de otro."}}],figure:{caption:{en:"The path goes through the list, into the transfer, and to its amount. A cash payment leaves the path at the prism, because `match` gives `undefined`. It goes back into the list with no change.",es:"La ruta pasa por la lista, entra en la transferencia y llega a su importe. Un pago en efectivo sale de la ruta en el prisma, porque `match` da `undefined`. Vuelve a la lista sin ningún cambio."},diagram:{schemaVersion:1,kind:"directed-graph",id:"path-with-an-exit",title:"A path with an exit",objects:[{id:"a",label:"Pay[]"},{id:"b",label:"Pay"},{id:"c",label:"BankTransfer"},{id:"d",label:"number"},{id:"e",label:"Cash"}],arrows:[{id:"f",label:"each",from:"a",to:"b"},{id:"g",label:"match",from:"b",to:"c"},{id:"h",label:"cents",from:"c",to:"d"},{id:"i",label:"undefined",from:"b",to:"e"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"b",x:0,y:1},{id:"c",x:0,y:2},{id:"d",x:0,y:3},{id:"e",x:1,y:1}]}},check:{question:{en:"The list has only cash payments. What does `addFee` give?",es:"La lista tiene solo pagos en efectivo. ¿Qué da `addFee`?"},options:[{text:{en:"A list with the same payments",es:"Una lista con los mismos pagos"},correct:!0,feedback:{en:"Each payment takes the exit, and `overPrism` gives the full value back.",es:"Cada pago toma la salida, y `overPrism` devuelve el valor completo."}},{text:{en:"An empty list",es:"Una lista vacía"},correct:!1,feedback:{en:"The path changes values. It does not remove them.",es:"La ruta cambia valores. No los elimina."}},{text:{en:"`undefined`",es:"`undefined`"},correct:!1,feedback:{en:"`undefined` is only the answer of `match`. `overPrism` uses it and does not pass it on.",es:"`undefined` es solo la respuesta de `match`. `overPrism` la usa y no la transmite."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks each step of the path. It does not find a bad path. `overSmall` changes only amounts under 1000, and its type is correct.",es:"El compilador comprueba cada paso de la ruta. No encuentra una ruta mala. `overSmall` cambia solo importes menores que 1000, y su tipo es correcto."},{en:"The tests sample a mixed list and the two laws. For `overSmall` the second law fails: the first change moves the amount over the limit, so the second change does not see it.",es:"Las pruebas muestrean una lista mixta y las dos leyes. En `overSmall` falla la segunda ley: el primer cambio lleva el importe por encima del límite, así que el segundo cambio no lo ve."},{en:"The proof of the second law for the prism has two cases. If the value is not a transfer, both sides give the value back. If it is a transfer `t`, the first change builds a transfer again, so the second change also finds it. The two sides are `build(g(f(t)))`.",es:"La demostración de la segunda ley en el prisma tiene dos casos. Si el valor no es una transferencia, los dos lados devuelven el valor. Si es una transferencia `t`, el primer cambio construye otra vez una transferencia, así que el segundo cambio también la encuentra. Los dos lados son `build(g(f(t)))`."}],evidence:["compiler","tests","proof"]}],l={intro:{en:"Continue in pension-lab. Compare a condition in a map with a path that has a name.",es:"Continúa en pension-lab. Compara una condición en un map con una ruta que tiene nombre."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/prism-simple.ts
export interface BankTransfer {
  readonly kind: 'transfer';
  readonly cents: number;
  readonly account: string;
}
export interface Cash {
  readonly kind: 'cash';
  readonly cents: number;
}
export type Pay = BankTransfer | Cash;

export function simpleFee(list: readonly Pay[]): readonly Pay[] {
  return list.map((p) => (p.kind === 'transfer' ? { ...p, cents: p.cents + 100 } : p));
}
`,language:"typescript",kind:"code",comment:{en:"The list, the condition and the change are together.",es:"La lista, la condición y el cambio están juntos."}},{text:`// src/prism.ts
import type { BankTransfer, Pay } from './prism-simple.js';

export interface Prism<S, A> {
  readonly match: (whole: S) => A | undefined;
  readonly build: (part: A) => S;
}
export type Over<S, A> = (change: (part: A) => A) => (whole: S) => S;

export const transfer: Prism<Pay, BankTransfer> = {
  match: (p) => (p.kind === 'transfer' ? p : undefined),
  build: (p) => p,
};

export const overPrism =
  <S, A>(prism: Prism<S, A>): Over<S, A> =>
  (change) =>
  (whole) => {
    const part = prism.match(whole);
    return part === undefined ? whole : prism.build(change(part));
  };
export const overList =
  <A>(): Over<readonly A[], A> =>
  (change) =>
  (list) =>
    list.map((item) => change(item));
export const overCents: Over<BankTransfer, number> = (change) => (p) => ({
  ...p,
  cents: change(p.cents),
});

// The path: each payment, then a transfer, then its amount.
export const transferCents: Over<readonly Pay[], number> = (change) =>
  overList<Pay>()(overPrism(transfer)(overCents(change)));

export const addFee = transferCents((cents) => cents + 100);
`,language:"typescript",kind:"code",comment:{en:"`transferCents` is a path with a name. A new change needs one line.",es:"`transferCents` es una ruta con nombre. Un cambio nuevo necesita una línea."}},{text:`// src/prism-checks.ts
import type { Pay } from './prism-simple.js';
import { overCents, overList, transferCents, type Over } from './prism.js';

// @ts-expect-error the amount is a number.
export const textFee = () => transferCents((cents) => \`\${cents}\`);

// @ts-expect-error overCents needs a transfer, and a payment can be cash.
export const noPrism: Over<readonly Pay[], number> = (change) => overList<Pay>()(overCents(change));

// This path compiles, but it does not obey the second law.
export const overSmall: Over<number, number> = (change) => (cents) =>
  cents < 1000 ? change(cents) : cents;
`,language:"typescript",kind:"code",comment:{en:"Two lines are expected errors. `overSmall` is a bad path.",es:"Dos líneas son errores esperados. `overSmall` es una ruta mala."}},{text:`// test/prism.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleFee } from '../dist/prism-simple.js';
import { addFee, transfer, transferCents } from '../dist/prism.js';
import { overSmall } from '../dist/prism-checks.js';

const list = [
  { kind: 'transfer', cents: 950, account: 'A-1' },
  { kind: 'cash', cents: 700 },
];
const f = (cents) => cents + 100;
const g = (cents) => cents * 2;

test('only the transfers change', () => {
  assert.deepEqual(addFee(list), [{ ...list[0], cents: 1050 }, list[1]]);
  assert.deepEqual(addFee(list), simpleFee(list));
});

test('build and then match gives the case', () => {
  assert.deepEqual(transfer.match(transfer.build(list[0])), list[0]);
  assert.equal(transfer.match(list[1]), undefined);
});

test('the two laws of a path', () => {
  assert.deepEqual(transferCents((cents) => cents)(list), list);
  assert.deepEqual(
    transferCents(g)(transferCents(f)(list)),
    transferCents((cents) => g(f(cents)))(list),
  );
});

test('a condition on the changed value breaks the second law', () => {
  assert.equal(overSmall(g)(overSmall(f)(950)), 1050);
  assert.equal(overSmall((cents) => g(f(cents)))(950), 2100);
});
`,language:"javascript",kind:"code",comment:{en:"The last test shows two different results.",es:"La última prueba muestra dos resultados distintos."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/prism.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},d=[{id:"M31.L2.P1",question:{en:"Do you use a lens or a prism? (a) The city in an address. (b) The account in a payment that can be cash. (c) The value in an `Option`.",es:"¿Usas una lente o un prisma? (a) La ciudad de una dirección. (b) La cuenta de un pago que puede ser en efectivo. (c) El valor de un `Option`."},answer:{en:"(a) A lens, because the city is always present. (b) A prism to the transfer and then a lens to the account. (c) A prism, because the value can be absent.",es:"(a) Una lente, porque la ciudad está siempre. (b) Un prisma a la transferencia y después una lente a la cuenta. (c) Un prisma, porque el valor puede faltar."}},{id:"M31.L2.P2",question:{en:"Why does the prism for transfers obey the second law, but `overSmall` does not? Look at the condition.",es:"¿Por qué el prisma de transferencias cumple la segunda ley, pero `overSmall` no? Mira la condición."},answer:{en:"The prism looks at `kind`, and a change of the transfer cannot change `kind`. `overSmall` looks at the amount, and this is the value that changes. So the first change can move the value out of the path.",es:"El prisma mira `kind`, y un cambio de la transferencia no puede cambiar `kind`. `overSmall` mira el importe, y ese es el valor que cambia. Por eso el primer cambio puede sacar el valor de la ruta."}},{id:"M31.L2.P3",question:{en:'New fictional rule: "Round the amount of each transfer down to whole euros before you add the fee." Use the path two times or one time. Which law says that the results are equal?',es:"Regla ficticia nueva: «Redondea hacia abajo a euros enteros el importe de cada transferencia antes de sumar la comisión». Usa la ruta dos veces o una vez. ¿Qué ley dice que los resultados son iguales?"},answer:{en:"Two times: `addFee(transferCents(toEuros)(list))`, with `toEuros = (cents) => Math.floor(cents / 100) * 100`. One time: `transferCents((cents) => toEuros(cents) + 100)(list)`. The second law, for composition, says that they are equal. For 950 cents the result is 1000.",es:"Dos veces: `addFee(transferCents(toEuros)(list))`, con `toEuros = (cents) => Math.floor(cents / 100) * 100`. Una vez: `transferCents((cents) => toEuros(cents) + 100)(list)`. La segunda ley, la de composición, dice que son iguales. Con 950 céntimos el resultado es 1000."}}],u={schemaVersion:5,id:e,moduleId:"M31",title:n,concepts:a,instructionalContract:s,prerequisites:t,version:o,provenance:r,objectives:i,sections:c,example:l,practice:d};export{a as concepts,u as default,l as example,e as id,s as instructionalContract,m as moduleId,i as objectives,d as practice,t as prerequisites,r as provenance,p as schemaVersion,c as sections,n as title,o as version};
//# sourceMappingURL=m31.l2-B86s__BB.js.map
