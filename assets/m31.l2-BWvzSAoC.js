const h=5,e="M31.L2",p="M31",a={en:"Change only the payments that match",es:"Cambia solo los pagos que coinciden"},n=["C-OPTIC-LAWS"],s={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},t={modules:["M30"],lessons:["M31.L1"]},o={minimum:"7.0.2",features:["discriminated-unions","generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-BIDIRECTIONAL-OPTICS",locator:"Definition",supportedClaim:"A lens focuses on a part of a product type, and a prism focuses on a part of a sum type."},{sourceId:"SRC-CTFP-LENSES",locator:"25.4 Lenses",supportedClaim:"A lens law says that a field set to its previous value changes nothing."}],adaptationDescription:"The comparison of lenses and prisms comes from the article on bidirectional transformations. The traversal as a function on changes is an exercise of this course. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Write a prism for one of the cases of a union.",es:"Escribir un prisma para uno de los casos de una unión."},{en:"Lead a path through a list, into a case and on to a field.",es:"Llevar un camino por una lista, dentro de un caso y hasta un campo."},{en:"Recognize a path that isn't reliable.",es:"Reconocer un camino que no es de fiar."}],c=[{heading:{en:"A fee for transfers only",es:"Una comisión solo para transferencias"},paragraphs:[{en:"You have a stamp in your hand and a stack of papers in front of you. The transfers get a stamp. The cash receipts don't. You take one sheet after the other, look at it, stamp it or not, and put it down, and in the end the stack is in the same order as before.",es:"Tienes un sello en la mano y un montón de papeles delante. Las transferencias llevan sello. Los recibos en efectivo no. Tomas una hoja tras otra, la miras, la sellas o no y la dejas, y al final el montón está en el mismo orden que antes."},{en:'The rule (fictional): "A list has transfers and cash payments. Add a fee of 100 cents to the amount of each transfer. Do not change the cash payments, and keep the order of the list."',es:"La regla (ficticia): «Una lista tiene transferencias y pagos en efectivo. Añade una comisión de 100 céntimos al importe de cada transferencia. No cambies los pagos en efectivo y conserva el orden de la lista»."},{en:"With the lens we always knew that the field was there. Here we go through a list, and then into a case that may be a different one, and only then to a field.",es:"Con la lente siempre sabíamos que el campo estaba ahí. Aquí vamos por una lista, después entramos en un caso que puede ser otro, y solo entonces llegamos a un campo."}]},{heading:{en:"A `map` with a question in it",es:"Un `map` con una pregunta dentro"},paragraphs:[{en:"`p.kind === 'transfer' ? { ...p, cents: p.cents + 100 } : p`, and that in a `map`. It's short, it's correct, and if it's the only change you'll ever make, you're done.",es:"`p.kind === 'transfer' ? { ...p, cents: p.cents + 100 } : p`, y todo dentro de un `map`. Es corto, es correcto y, si es el único cambio que harás nunca, has terminado."},{en:'Then the transfers get a second change, and a third. Each time you write the `map` and the question again. You keep talking about "each transfer", but nowhere in the code can you find those words.',es:"Luego las transferencias reciben un segundo cambio, y un tercero. Cada vez vuelves a escribir el `map` y la pregunta. Hablas todo el rato de «cada transferencia», pero en el código esas palabras no están en ninguna parte."}],predict:{question:{en:"The office adds a third kind of payment to the type, `'card'`. Nobody touches the `map`. What happens to a card payment?",es:"La oficina añade al tipo una tercera clase de pago, `'card'`. Nadie toca el `map`. ¿Qué pasa con un pago con tarjeta?"},options:[{text:{en:"The compiler complains.",es:"El compilador protesta."},correct:!1,feedback:{en:'The question only knows two answers: a transfer, or everything else. A card is part of "everything else", so the types are fine.',es:"La pregunta solo conoce dos respuestas: una transferencia o todo lo demás. Una tarjeta forma parte de «todo lo demás», así que los tipos están bien."}},{text:{en:"It gets the fee too.",es:"También se lleva la comisión."},correct:!1,feedback:{en:"Only transfers get the fee.",es:"Solo las transferencias llevan comisión."}},{text:{en:"It slips through without a fee, and nobody is told.",es:"Pasa sin comisión, y nadie se entera."},correct:!0,feedback:{en:"Right. Perhaps that's what the office wants. But nobody has decided it. A `switch` over all the cases would have asked.",es:"Eso es. Quizá sea lo que quiere la oficina. Pero nadie lo ha decidido. Un `switch` con todos los casos habría preguntado."}}]}},{heading:{en:"Only if it's there",es:"Solo si está ahí"},paragraphs:[{en:"A lens is for something that's always there. For something that may be missing, there's the **prism**. A `Prism<S, A>` belongs to one case of a union. `match` gives you the case, or `undefined` if it's another one. `build` goes the other way and makes a whole value out of the case.",es:"Una lente es para algo que siempre está ahí. Para algo que puede faltar existe el **prisma**. Un `Prism<S, A>` pertenece a uno de los casos de una unión. `match` te da el caso, o `undefined` si es otro. `build` va al revés y hace un valor entero a partir del caso."},{en:"How can we lead a path through a list, a prism and a field, when they're so different? We give them the same shape. `Over<S, A>` says: \"give me something that changes the part, and I'll give you something that changes the whole.\" A list can do that: it changes each item. A prism can do it: it changes the case if it's there, and otherwise lets the value pass. A field can do it too. And since all of these are functions, you join them simply by putting one inside another: `list(inTransfer(inCents(change)))`.",es:"¿Cómo llevamos un camino por una lista, un prisma y un campo, si son tan distintos? Les damos la misma forma. `Over<S, A>` dice: «dame algo que cambie la parte y te daré algo que cambie el todo». Una lista sabe hacerlo: cambia cada elemento. Un prisma sabe hacerlo: cambia el caso si está y, si no, deja pasar el valor. Un campo también sabe. Y como todo eso son funciones, las unes simplemente metiendo una dentro de otra: `list(inTransfer(inCents(change)))`."},{en:"What do we expect of such a path? You've known the two laws since lesson 23.1, where they were the laws of a functor. If the change does nothing, nothing happens. And two changes in a row are the same as both in one go.",es:"¿Qué esperamos de un camino así? Conoces las dos leyes desde la lección 23.1, donde eran las leyes de un funtor. Si el cambio no hace nada, no pasa nada. Y dos cambios seguidos son lo mismo que los dos de una vez."}],statements:[{kind:"law",name:{en:"Identity",es:"Identidad"},formula:"over(id) = id",meaning:{en:"If the change does nothing, everything stays as it is.",es:"Si el cambio no hace nada, todo se queda como está."}},{kind:"law",name:{en:"Composition",es:"Composición"},formula:"over(g ∘ f) = over(g) ∘ over(f)",meaning:{en:"Two changes one after the other, or both in one go: you get the same.",es:"Dos cambios uno detrás de otro o los dos de una vez: sale lo mismo."}}],figure:{caption:{en:"The path leads through the list, into the transfer and to its amount. A cash payment turns off at the prism, because `match` says `undefined`, and goes back into the list untouched.",es:"El camino va por la lista, entra en la transferencia y llega a su importe. Un pago en efectivo se desvía en el prisma, porque `match` dice `undefined`, y vuelve a la lista sin que nadie lo toque."},diagram:{schemaVersion:1,kind:"directed-graph",id:"path-with-an-exit",title:"A path with an exit",objects:[{id:"a",label:"Pay[]"},{id:"b",label:"Pay"},{id:"c",label:"BankTransfer"},{id:"d",label:"number"},{id:"e",label:"Cash"}],arrows:[{id:"f",label:"each",from:"a",to:"b"},{id:"g",label:"match",from:"b",to:"c"},{id:"h",label:"cents",from:"c",to:"d"},{id:"i",label:"undefined",from:"b",to:"e"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"b",x:0,y:1},{id:"c",x:0,y:2},{id:"d",x:0,y:3},{id:"e",x:1,y:1}]}},check:{question:{en:"There are only cash payments in the list. What does `addFee` give?",es:"En la lista solo hay pagos en efectivo. ¿Qué da `addFee`?"},options:[{text:{en:"A list with the same payments",es:"Una lista con los mismos pagos"},correct:!0,feedback:{en:"Right. Every one of them turns off at the prism, and `overPrism` gives each of them back whole.",es:"Eso es. Todos se desvían en el prisma, y `overPrism` devuelve cada uno entero."}},{text:{en:"An empty list",es:"Una lista vacía"},correct:!1,feedback:{en:"The path changes things. It never throws any away.",es:"El camino cambia cosas. No tira nunca ninguna."}},{text:{en:"`undefined`",es:"`undefined`"},correct:!1,feedback:{en:"`undefined` is only what `match` says to `overPrism`. It doesn't get any further.",es:"`undefined` es solo lo que `match` le dice a `overPrism`. No llega más lejos."}}]}}},{heading:{en:"A path that loses its way",es:"Un camino que se pierde"},paragraphs:[{en:"The compiler checks that the pieces of the path fit together. It doesn't notice a bad path. `overSmall` only changes amounts under 1000. That seems harmless, and its type is perfect.",es:"El compilador comprueba que las piezas del camino encajen. No se da cuenta de un mal camino. `overSmall` solo cambia importes menores que 1000. Parece inofensivo, y su tipo es perfecto."},{en:"But the tests show what's wrong with it. 950 is small, so the first change makes 1050 of it. Now it isn't small any more, and the second change walks past. If you do both changes in one go, both arrive. So the second law is broken.",es:"Pero las pruebas muestran qué le pasa. 950 es pequeño, así que el primer cambio lo convierte en 1050. Ahora ya no es pequeño, y el segundo cambio pasa de largo. Si haces los dos cambios de una vez, llegan los dos. Así que la segunda ley está rota."},{en:"Why can't that happen to our prism? There are two cases. If it isn't a transfer, both sides of the law give the value back. If it's a transfer `t`, then after the first change it's still a transfer, so the second change finds it again. Both sides give `build(g(f(t)))`. That's the whole difference: a prism asks about something that the change can't touch.",es:"¿Por qué no puede pasarle eso a nuestro prisma? Hay dos casos. Si no es una transferencia, los dos lados de la ley devuelven el valor. Si es una transferencia `t`, después del primer cambio sigue siendo una transferencia, así que el segundo cambio la vuelve a encontrar. Los dos lados dan `build(g(f(t)))`. Ahí está toda la diferencia: un prisma pregunta por algo que el cambio no puede tocar."}],evidence:["compiler","tests","proof"]}],l={intro:{en:'In `pension-lab`, give the words "each transfer" a place in the code.',es:"En `pension-lab`, dale un sitio en el código a las palabras «cada transferencia»."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/prism-simple.ts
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
`,language:"typescript",kind:"code",comment:{en:"The list, the question and the change in one line.",es:"La lista, la pregunta y el cambio en una sola línea."}},{text:`// src/prism.ts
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
`,language:"typescript",kind:"code",comment:{en:"Three small functions, one for the list, one for the prism and one for the field. `transferCents` puts them together, and after that a new change takes a single line.",es:"Tres funciones pequeñas, una para la lista, otra para el prisma y otra para el campo. `transferCents` las junta, y a partir de ahí un cambio nuevo ocupa una sola línea."}},{text:`// src/prism-checks.ts
import type { Pay } from './prism-simple.js';
import { overCents, overList, transferCents, type Over } from './prism.js';

// @ts-expect-error the amount is a number.
export const textFee = () => transferCents((cents) => \`\${cents}\`);

// @ts-expect-error overCents needs a transfer, and a payment can be cash.
export const noPrism: Over<readonly Pay[], number> = (change) => overList<Pay>()(overCents(change));

// This path compiles, but it does not obey the second law.
export const overSmall: Over<number, number> = (change) => (cents) =>
  cents < 1000 ? change(cents) : cents;
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose. In the second, somebody has forgotten the prism.",es:"Dos errores a propósito. En el segundo, alguien ha olvidado el prisma."}},{text:`// test/prism.test.js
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
`,language:"javascript",kind:"code",comment:{en:"In the last test, watch the 950. One way gives 1050, the other 2100.",es:"En la última prueba, no pierdas de vista el 950. De una manera da 1050, y de la otra, 2100."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/prism.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},d=[{id:"M31.L2.P1",question:{en:"Lens or prism? (a) The city in an address. (b) The account in a payment that may also be cash. (c) The value in an `Option`.",es:"¿Lente o prisma? (a) La ciudad de una dirección. (b) La cuenta de un pago que también puede ser en efectivo. (c) El valor de un `Option`."},answer:{en:"(a) A lens: an address always has a city. (b) First a prism, to get to the transfer, and from there a lens to the account. (c) A prism, because there may be nothing inside. The question to ask is always: could it be missing?",es:"(a) Una lente: una dirección siempre tiene ciudad. (b) Primero un prisma, para llegar a la transferencia, y desde ahí una lente hasta la cuenta. (c) Un prisma, porque dentro puede no haber nada. La pregunta es siempre: ¿podría faltar?"}},{id:"M31.L2.P2",question:{en:"Both the prism for transfers and `overSmall` ask a question before they change anything. Why does the prism keep the second law, and `overSmall` doesn't?",es:"Tanto el prisma de las transferencias como `overSmall` hacen una pregunta antes de cambiar nada. ¿Por qué el prisma cumple la segunda ley y `overSmall` no?"},answer:{en:"The prism asks about the `kind`, and no change to a transfer makes anything else out of it. `overSmall` asks about the amount, and that's the very thing that's being changed. So the first change can knock the value off the path, and the second doesn't find it any more.",es:"El prisma pregunta por el `kind`, y ningún cambio en una transferencia la convierte en otra cosa. `overSmall` pregunta por el importe, y es precisamente lo que se está cambiando. Así que el primer cambio puede echar el valor del camino, y el segundo ya no lo encuentra."}},{id:"M31.L2.P3",question:{en:`A new fictional rule: "Round the amount of each transfer down to whole euros before you add the fee." Do you walk the path twice, or once? And which law says that it doesn't matter?`,es:"Una nueva regla ficticia: «Redondea el importe de cada transferencia hacia abajo, a euros enteros, antes de añadir la comisión». ¿Recorres el camino dos veces o una? ¿Y qué ley dice que da igual?"},answer:{en:"Twice: `addFee(transferCents(toEuros)(list))`, with `toEuros = (cents) => Math.floor(cents / 100) * 100`. Once: `transferCents((cents) => toEuros(cents) + 100)(list)`. By the second law, the one about composition, both give the same. The 950 cents turn into 900, and with the fee that's 1000.",es:"Dos veces: `addFee(transferCents(toEuros)(list))`, con `toEuros = (cents) => Math.floor(cents / 100) * 100`. Una vez: `transferCents((cents) => toEuros(cents) + 100)(list)`. Por la segunda ley, la de la composición, las dos dan lo mismo. Los 950 céntimos se convierten en 900, y con la comisión son 1000."}}],m={schemaVersion:5,id:e,moduleId:"M31",title:a,concepts:n,instructionalContract:s,prerequisites:t,version:o,provenance:r,objectives:i,sections:c,example:l,practice:d};export{n as concepts,m as default,l as example,e as id,s as instructionalContract,p as moduleId,i as objectives,d as practice,t as prerequisites,r as provenance,h as schemaVersion,c as sections,a as title,o as version};
//# sourceMappingURL=m31.l2-BWvzSAoC.js.map
