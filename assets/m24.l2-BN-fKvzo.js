const p=5,e="M24.L2",m="M24",a={en:"Naturality squares: when two orders agree",es:"Cuadrados de naturalidad: cuándo coinciden dos órdenes"},t=["C-NATURALITY-SQUARES"],s={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition; sections.3 gives a square that fails"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"present",evidence:"sections.2.figure naturality-square; sections.4.figure greatest-counterexample"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.4 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.4 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},n={modules:["M23"],lessons:["M24.L1"]},o={minimum:"7.0.2",features:["discriminated-unions","generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-CTFP-NATURAL",locator:"10 Natural Transformations",supportedClaim:"A natural transformation gives an arrow for each object, and the naturality condition makes the two paths of a square equal."},{sourceId:"SRC-CTFP-POLYMORPHIC",locator:"10.1 Polymorphic Functions",supportedClaim:"A function between functors that works for any type, with no limitations, is a natural transformation in the pure setting of the book."}],adaptationDescription:"The naturality condition comes from chapter 10 of Category Theory for Programmers. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Write a naturality square for two functors and one function.",es:"Escribir un cuadrado de naturalidad para dos funtores y una función."},{en:"Use the square to replace a slow path by a short one.",es:"Usar el cuadrado para sustituir un camino largo por uno corto."},{en:"Find a function that breaks the square.",es:"Encontrar una función que rompe el cuadrado."}],c=JSON.parse('[{"heading":{"en":"Raise first, or select first?","es":"¿Primero subir o primero elegir?"},"paragraphs":[{"en":"You need only one payment from a list of 400. Must you really calculate all of them?","es":"Necesitas un solo pago de una lista de 400. ¿De verdad debes calcularlos todos?"},{"en":"The rule (fictional): \\"Each payment goes up by 2 percent, rounded down to a whole cent. The letter shows the newest payment after the raise.\\"","es":"La regla (ficticia): «Cada pago sube un 2 por ciento, redondeado hacia abajo a un céntimo entero. La carta muestra el pago más reciente después de la subida»."},{"en":"There are two ways to calculate the line of the letter. Raise all payments and take the first. Or take the first and raise only that one. The rule needs one answer, so the two ways must agree.","es":"Hay dos formas de calcular la línea de la carta. Sube todos los pagos y toma el primero. O toma el primero y sube solo ese. La regla necesita una respuesta, así que las dos formas deben coincidir."}]},{"heading":{"en":"Follow the sentence","es":"Sigue la frase"},"paragraphs":[{"en":"The simple solution follows the sentence: `first(mapArray(raise, payments))`. It is correct. For a member with 400 payments it makes 400 calculations and uses one of them.","es":"La solución simple sigue la frase: `first(mapArray(raise, payments))`. Es correcta. Para un miembro con 400 pagos hace 400 cálculos y usa uno."},{"en":"The short way is `mapOption(raise, first(payments))`. It makes one calculation. A developer changes the order and says \\"it is the same\\". For the newest payment that is true. For other functions it is false, so you need a reason.","es":"El camino corto es `mapOption(raise, first(payments))`. Hace un cálculo. Una persona cambia el orden y dice «es lo mismo». Con el pago más reciente es verdad. Con otras funciones es falso, así que necesitas una razón."}],"predict":{"question":{"en":"A stricter `raise` throws an error for a negative payment. One old payment in the list is negative, and the newest is correct. What do the two ways do?","es":"Un `raise` más estricto lanza un error con un pago negativo. Un pago antiguo de la lista es negativo, y el más nuevo es correcto. ¿Qué hacen las dos formas?"},"options":[{"text":{"en":"The two give the same line.","es":"Las dos dan la misma línea."},"correct":false,"feedback":{"en":"The long way calculates each payment, so it finds the negative one and stops.","es":"La forma larga calcula cada pago, así que encuentra el negativo y para."}},{"text":{"en":"The two stop with an error.","es":"Las dos paran con un error."},"correct":false,"feedback":{"en":"The short way never reads the old payment.","es":"La forma corta no lee nunca el pago antiguo."}},{"text":{"en":"Only the short way gives a line.","es":"Solo la forma corta da una línea."},"correct":true,"feedback":{"en":"The two ways are equal only if `raise` always gives a value. An error is an effect, and the order of the steps can hide it.","es":"Las dos formas son iguales solo si `raise` da siempre un valor. Un error es un efecto, y el orden de los pasos puede ocultarlo."}}]}},{"heading":{"en":"The square","es":"El cuadrado"},"paragraphs":[{"en":"Both ways start at the list of old payments and end at the new option. Put them in one figure and they make a square. The square commutes when both paths give the same result.","es":"Las dos maneras empiezan en la lista de pagos antiguos y terminan en la opción nueva. Ponlas en una figura y forman un cuadrado. El cuadrado conmuta cuando los dos caminos dan el mismo resultado."},{"en":"The law below says this for each function `f`. A family of functions that obeys it is a natural transformation.","es":"La ley de abajo lo dice para cada función `f`. Una familia de funciones que la cumple es una transformación natural."}],"statements":[{"kind":"law","name":{"en":"Naturality","es":"Naturalidad"},"formula":"mapOption(f) ∘ first = first ∘ mapArray(f)","meaning":{"en":"Select and then change, or change and then select: the result is the same.","es":"Elige y después cambia, o cambia y después elige: el resultado es el mismo."}}],"figure":{"caption":{"en":"Path 1 raises all the payments and then selects. Path 2 selects and then raises one payment. Both end at `some(10200)`.","es":"El camino 1 sube todos los pagos y después elige. El camino 2 elige y después sube un pago. Los dos terminan en `some(10200)`."},"diagram":{"schemaVersion":1,"kind":"commutative-diagram","id":"naturality-square","title":"The naturality square of first","objects":[{"id":"a","label":"number[]"},{"id":"b","label":"number[]"},{"id":"oa","label":"Option<number>"},{"id":"ob","label":"Option<number>"}],"arrows":[{"id":"t","label":"mapArray(raise)","from":"a","to":"b"},{"id":"r","label":"first","from":"b","to":"ob"},{"id":"l","label":"first","from":"a","to":"oa"},{"id":"u","label":"mapOption(raise)","from":"oa","to":"ob"}],"equations":[{"id":"e1","statement":"first ∘ mapArray(raise) = mapOption(raise) ∘ first","left":["t","r"],"right":["l","u"]}],"layout":{"nodes":[{"id":"a","x":0,"y":0},{"id":"b","x":1,"y":0},{"id":"oa","x":0,"y":1},{"id":"ob","x":1,"y":1}]}},"values":{"a":"[10000, 9800]","b":"[10200, 9996]","oa":"some(10000)","ob":"some(10200)"},"check":{"question":{"en":"Why do the two paths agree for every list?","es":"¿Por qué coinciden los dos caminos con cualquier lista?"},"options":[{"text":{"en":"`first` uses the position and not the value.","es":"`first` usa la posición y no el valor."},"correct":true,"feedback":{"en":"`mapArray` changes values and keeps positions, so the first payment stays first.","es":"`mapArray` cambia los valores y conserva las posiciones, así que el primer pago sigue siendo el primero."}},{"text":{"en":"`raise` makes each payment larger.","es":"`raise` aumenta cada pago."},"correct":false,"feedback":{"en":"The paths also agree for `remaining`, which can make a payment smaller.","es":"Los caminos también coinciden con `remaining`, que puede reducir un pago."}}]},"unit":{"en":"Amounts in cents.","es":"Importes en céntimos."}}},{"heading":{"en":"When the square fails","es":"Cuándo falla el cuadrado"},"paragraphs":[{"en":"Now take the greatest payment, `greatest : number[] → Option<number>`. With `raise` the two paths agree, because `raise` keeps the order of the amounts. With `remaining(paid) = 1000 - paid` they do not. For the list `[200, 900]`, map first and the result is 800. Take the greatest first and the result is 100. The function looks at the values, so the square is not certain.","es":"Toma ahora el pago mayor, `greatest : number[] → Option<number>`. Con `raise` los dos caminos coinciden, porque `raise` conserva el orden de los importes. Con `remaining(paid) = 1000 - paid` no coinciden. Con la lista `[200, 900]`, si aplicas primero el map, el resultado es 800. Si tomas primero el mayor, el resultado es 100. La función mira los valores, así que el cuadrado no es seguro."}],"figure":{"caption":{"en":"This is the counterexample: `greatest` with `remaining`. Path 1 ends at 800 and path 2 ends at 100, so the square does not commute.","es":"Este es el contraejemplo: `greatest` con `remaining`. El camino 1 termina en 800 y el camino 2 termina en 100, así que el cuadrado no conmuta."},"diagram":{"schemaVersion":1,"kind":"directed-graph","id":"greatest-counterexample","title":"The square of greatest with remaining","objects":[{"id":"a","label":"number[]"},{"id":"b","label":"number[]"},{"id":"oa","label":"Option<number>"},{"id":"ob","label":"Option<number>"}],"arrows":[{"id":"t","label":"mapArray(remaining)","from":"a","to":"b"},{"id":"r","label":"greatest","from":"b","to":"ob"},{"id":"l","label":"greatest","from":"a","to":"oa"},{"id":"u","label":"mapOption(remaining)","from":"oa","to":"ob"}],"equations":[],"layout":{"nodes":[{"id":"a","x":0,"y":0},{"id":"b","x":1,"y":0},{"id":"oa","x":0,"y":1},{"id":"ob","x":1,"y":1}]}},"values":{"a":"[200, 900]","b":"[800, 100]","oa":"some(900)","ob":"?"},"check":{"question":{"en":"What does `remaining` do that breaks the square?","es":"¿Qué hace `remaining` que rompe el cuadrado?"},"options":[{"text":{"en":"It turns the order of the amounts around.","es":"Invierte el orden de los importes."},"correct":true,"feedback":{"en":"The greatest paid amount becomes the smallest remaining amount.","es":"El mayor importe pagado pasa a ser el menor importe restante."}},{"text":{"en":"It removes a payment.","es":"Elimina un pago."},"correct":false,"feedback":{"en":"The two lists have the same length. Compare which element is the greatest in each.","es":"Las dos listas tienen la misma longitud. Compara qué elemento es el mayor en cada una."}}]},"unit":{"en":"Amounts in cents.","es":"Importes en céntimos."},"differs":{"left":["t","r"],"right":["l","u"],"leftValue":"some(800)","rightValue":"some(100)"}}},{"heading":{"en":"What each check shows","es":"Qué muestra cada comprobación"},"paragraphs":[{"en":"The compiler checks that the four sides fit. It rejects `first(raise(payments))`. It accepts both squares, the one that commutes and the one that does not.","es":"El compilador comprueba que los cuatro lados encajen. Rechaza `first(raise(payments))`. Acepta los dos cuadrados, el que conmuta y el que no."},{"en":"The tests sample four lists and two functions. The square of `greatest` passes with `raise` and fails with `remaining`. So one passing function is not enough evidence for a law about each function.","es":"Las pruebas muestrean cuatro listas y dos funciones. El cuadrado de `greatest` pasa con `raise` y falla con `remaining`. Por tanto, una función que pasa no es evidencia suficiente para una ley sobre cada función."},{"en":"The proof for `first` has two cases. For an empty list both paths give `none`. For a list that starts with `x`, both paths give `some(f(x))`. This covers each list and each pure `f`.","es":"La demostración para `first` tiene dos casos. Con una lista vacía los dos caminos dan `none`. Con una lista que empieza por `x`, los dos caminos dan `some(f(x))`. Esto cubre cada lista y cada función pura `f`."},{"en":"In a pure language, a function that works in the same way for each type obeys this condition without a separate proof. TypeScript does not give that guarantee. A generic function can use `typeof` or compare a value with 0. `firstNotZero` in the example has the type of `first`, and it breaks the square.","es":"En un lenguaje puro, una función que trabaja igual para cada tipo cumple esta condición sin una demostración separada. TypeScript no da esa garantía. Una función genérica puede usar `typeof` o comparar un valor con 0. `firstNotZero` en el ejemplo tiene el tipo de `first` y rompe el cuadrado."}],"evidence":["compiler","tests","proof","limits"]}]'),l={intro:{en:"Continue in pension-lab. The file option.ts is the same as in lesson 23.1. The function square compares the two paths.",es:"Continúa en pension-lab. El archivo option.ts es el mismo de la lección 23.1. La función square compara los dos caminos."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/option.ts
export type Option<T> = { readonly tag: 'none' } | { readonly tag: 'some'; readonly value: T };

export const none: Option<never> = { tag: 'none' };
export function some<T>(value: T): Option<T> {
  return { tag: 'some', value };
}

export function mapOption<A, B>(f: (a: A) => B, option: Option<A>): Option<B> {
  return option.tag === 'none' ? none : some(f(option.value));
}

export function mapArray<A, B>(f: (a: A) => B, items: readonly A[]): B[] {
  return items.map((item) => f(item));
}
`,language:"typescript",kind:"code",comment:{en:"It has the two functors and their maps.",es:"Tiene los dos funtores y sus map."}},{text:`// src/letter-simple.ts
import { mapArray, none, some, type Option } from './option.js';

export function raise(cents: number): number {
  return Math.floor((cents * 102) / 100);
}

export function first<A>(items: readonly A[]): Option<A> {
  return items.length === 0 ? none : some(items[0]);
}

export function newestAfterRaise(payments: readonly number[]): Option<number> {
  return first(mapArray(raise, payments));
}
`,language:"typescript",kind:"code",comment:{en:"It raises each payment and uses one.",es:"Sube cada pago y usa uno."}},{text:`// src/letter.ts
import { mapArray, mapOption, none, some, type Option } from './option.js';
import { first, raise } from './letter-simple.js';

export function newestAfterRaise(payments: readonly number[]): Option<number> {
  return mapOption(raise, first(payments));
}

export interface Paths<B> {
  readonly mapThenPick: Option<B>;
  readonly pickThenMap: Option<B>;
}

export function square<A, B>(
  pickA: (items: readonly A[]) => Option<A>,
  pickB: (items: readonly B[]) => Option<B>,
  f: (a: A) => B,
  items: readonly A[],
): Paths<B> {
  return { mapThenPick: pickB(mapArray(f, items)), pickThenMap: mapOption(f, pickA(items)) };
}

export function greatest(items: readonly number[]): Option<number> {
  return items.length === 0 ? none : some(Math.max(...items));
}

export function firstNotZero<A>(items: readonly A[]): Option<A> {
  return first(items.filter((item) => item !== 0));
}

export const remaining = (paid: number): number => 1000 - paid;
`,language:"typescript",kind:"code",comment:{en:"square gives the results of both paths, so a test can compare them.",es:"square da los resultados de los dos caminos, para que una prueba pueda compararlos."}},{text:`// src/letter-checks.ts
import { first, raise } from './letter-simple.js';

const payments: readonly number[] = [10000, 9800];
// @ts-expect-error raise takes one payment, not a list.
export const wrongSide = first(raise(payments));
`,language:"typescript",kind:"code",comment:{en:"The last line is an expected error.",es:"La última línea es un error esperado."}},{text:`// test/letter.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { some } from '../dist/option.js';
import * as simple from '../dist/letter-simple.js';
import { firstNotZero, greatest, newestAfterRaise, remaining, square } from '../dist/letter.js';

const lists = [[], [10000], [10000, 9800], [200, 900]];

test('the short path gives the same letter', () => {
  assert.deepEqual(newestAfterRaise([10000, 9800]), some(10200));
  for (const list of lists) {
    assert.deepEqual(newestAfterRaise(list), simple.newestAfterRaise(list));
  }
});

test('the square of first commutes for two functions', () => {
  for (const f of [simple.raise, remaining]) {
    for (const list of lists) {
      const paths = square(simple.first, simple.first, f, list);
      assert.deepEqual(paths.mapThenPick, paths.pickThenMap);
    }
  }
});

test('the square of greatest passes with raise', () => {
  for (const list of lists) {
    const paths = square(greatest, greatest, simple.raise, list);
    assert.deepEqual(paths.mapThenPick, paths.pickThenMap);
  }
});

test('the square of greatest fails with remaining', () => {
  const paths = square(greatest, greatest, remaining, [200, 900]);
  assert.deepEqual(paths, { mapThenPick: some(800), pickThenMap: some(100) });
});

test('a generic function can break the square', () => {
  const paths = square(firstNotZero, firstNotZero, (n) => n + 1, [0, 5]);
  assert.deepEqual(paths, { mapThenPick: some(1), pickThenMap: some(6) });
});
`,language:"javascript",kind:"code",comment:{en:"The last two tests are counterexamples.",es:"Las dos últimas pruebas son contraejemplos."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/letter.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 5 tests pass.",es:"Ejecuta las pruebas. Pasan 5 pruebas."}}],notes:[]},u=[{id:"M24.L2.P1",question:{en:"For `f(x) = 2x` and the list `[3, 7]`, give both paths of the square of `first`.",es:"Para `f(x) = 2x` y la lista `[3, 7]`, da los dos caminos del cuadrado de `first`."},answer:{en:"Map first: the list is `[6, 14]`, and the first element is `some(6)`. Pick first: `some(3)`, and the map gives `some(6)`.",es:"Primero el map: la lista es `[6, 14]`, y el primer elemento es `some(6)`. Primero la elección: `some(3)`, y el map da `some(6)`."}},{id:"M24.L2.P2",question:{en:"Your test of a square passes for one function and 100 lists. Is the naturality condition proved? Which test of this lesson supports your answer?",es:"Tu prueba de un cuadrado pasa con una función y 100 listas. ¿Está demostrada la condición de naturalidad? ¿Qué prueba de esta lección apoya tu respuesta?"},answer:{en:"No. The condition speaks about each function and each list. The square of `greatest` passes with `raise` for all samples and fails with `remaining`.",es:"No. La condición habla de cada función y cada lista. El cuadrado de `greatest` pasa con `raise` en todas las muestras y falla con `remaining`."}},{id:"M24.L2.P3",question:{en:'New fictional rule: "The letter shows the lowest payment after a new fee of 100 cents." Can you subtract the fee after you pick the lowest payment? Say why, and say if this makes `lowest` a natural transformation.',es:"Regla ficticia nueva: «La carta muestra el pago más bajo después de una comisión nueva de 100 céntimos». ¿Puedes restar la comisión después de elegir el pago más bajo? Di por qué y di si eso hace de `lowest` una transformación natural."},answer:{en:"Yes. Subtracting 100 keeps the order: if `x ≤ y`, then `x - 100 ≤ y - 100`. So the lowest payment stays the lowest. `lowest` is not a natural transformation, because the square fails with `remaining`, which inverts the order. The short path is safe for this rule and not for each rule.",es:"Sí. Restar 100 conserva el orden: si `x ≤ y`, entonces `x - 100 ≤ y - 100`. Por tanto, el pago más bajo sigue siendo el más bajo. `lowest` no es una transformación natural, porque el cuadrado falla con `remaining`, que invierte el orden. El camino corto es seguro para esta regla y no para cada regla."}}],d={schemaVersion:5,id:e,moduleId:"M24",title:a,concepts:t,instructionalContract:s,prerequisites:n,version:o,provenance:r,objectives:i,sections:c,example:l,practice:u};export{t as concepts,d as default,l as example,e as id,s as instructionalContract,m as moduleId,i as objectives,u as practice,n as prerequisites,r as provenance,p as schemaVersion,c as sections,a as title,o as version};
//# sourceMappingURL=m24.l2-BN-fKvzo.js.map
