const u=5,e="M28.L2",p="M28",a={en:"Turn a list of results into one result",es:"Convierte una lista de resultados en un resultado"},t=["C-TRAVERSABLE"],s={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},n={modules:["M27"],lessons:["M28.L1"]},o={minimum:"7.0.2",features:["generics","indexed-access","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-APPLICATIVE-DEFINITION",locator:"Definition",supportedClaim:"Applicatives must satisfy four laws."},{sourceId:"SRC-WIKI-APPLICATIVE-EXAMPLES",locator:"Examples",supportedClaim:"If one of two optional values is missing, the result of the applicative is also missing."}],adaptationDescription:"The laws and the example with a missing value come from the article on applicative functors. The function traverse is an exercise of this course. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:'Turn a list of "perhaps" into one "perhaps" with a list inside.',es:"Convertir una lista de «quizás» en un solo «quizá» con una lista dentro."},{en:"Write a single `traverse` that serves two different readers.",es:"Escribir un solo `traverse` que sirva a dos lectores distintos."},{en:"Tell when you want `map` and when you want `traverse`.",es:"Distinguir cuándo quieres `map` y cuándo quieres `traverse`."}],l=[{heading:{en:"Pay all of them, or none",es:"Paga todos o ninguno"},paragraphs:[{en:'There are 200 amounts to be paid today, and one of them reads "12o" with a letter at the end. Do the other 199 people get their money? You could argue either way. This office has made up its mind.',es:"Hoy hay que pagar 200 importes, y en uno de ellos pone «12o», con una letra al final. ¿Cobran las otras 199 personas? Se podría defender lo uno y lo otro. Esta oficina lo tiene decidido."},{en:'The rule (fictional): "The office sends a list of amounts as texts. An amount is from 1 to 12 digits. If all are correct, pay the list. If one is wrong, pay nothing. The payment program needs only the list or nothing. The office also needs all the wrong texts."',es:"La regla (ficticia): «La oficina envía una lista de importes como textos. Un importe tiene de 1 a 12 cifras. Si todos son correctos, paga la lista. Si uno está mal, no pagues nada. El programa de pagos solo necesita la lista o nada. La oficina necesita además todos los textos equivocados»."},{en:"So there are two readers. Both want one answer for the whole list, and not 200 little ones. They only differ in what they want to hear when something is wrong.",es:"Así que hay dos lectores. Los dos quieren una sola respuesta para la lista entera, y no 200 pequeñas. Solo se diferencian en lo que quieren oír cuando algo está mal."}]},{heading:{en:"A loop for each reader",es:"Un bucle para cada lector"},paragraphs:[{en:"For the payment program, a loop goes through the texts and gives up with `undefined` at the first bad one. For the office, a second loop collects the bad ones. Both are short, and both are correct.",es:"Para el programa de pagos, un bucle recorre los textos y se rinde con `undefined` en el primero que está mal. Para la oficina, un segundo bucle reúne los que están mal. Los dos son cortos, y los dos son correctos."},{en:"They'd better stay in agreement, though, about what counts as bad. And what if you just use `map`? Then you get `(number | undefined)[]`, a list with holes in it. That's 200 answers, and somebody still has to look through them all before a single cent goes out.",es:"Eso sí, más vale que sigan de acuerdo sobre lo que cuenta como malo. ¿Y si usas simplemente `map`? Entonces obtienes `(number | undefined)[]`, una lista con agujeros. Son 200 respuestas, y alguien tiene que mirarlas todas antes de que salga un solo céntimo."}],predict:{question:{en:"The office sends `['x', '700', '-1']`. What does the first loop, `simpleBatch`, give?",es:"La oficina envía `['x', '700', '-1']`. ¿Qué da el primer bucle, `simpleBatch`?"},options:[{text:{en:"`undefined`",es:"`undefined`"},correct:!0,feedback:{en:"Right. The very first text is bad, and with that the matter is settled. It never sees the others.",es:"Eso es. Ya el primer texto está mal, y con eso el asunto queda resuelto. A los demás no llega a verlos."}},{text:{en:"`[700]`",es:"`[700]`"},correct:!1,feedback:{en:"That would mean paying the good ones and quietly leaving out the rest. The rule doesn't want that: if one is wrong, nobody is paid.",es:"Eso sería pagar los buenos y dejar fuera a los demás sin decir nada. La regla no quiere eso: si uno está mal, no cobra nadie."}}]}},{heading:{en:"Turn the layers inside out",es:"Da la vuelta a las capas"},paragraphs:[{en:"With `map`, you have a list, and in it, for each text, a box that may be empty. What you want is one box, and in it the list. The layers have to change places: `F<readonly B[]>` in place of a list of `F<B>`. That's what **traverse** does.",es:"Con `map` tienes una lista y, dentro, para cada texto, una caja que puede estar vacía. Lo que quieres es una sola caja y, dentro, la lista. Las capas tienen que intercambiarse: `F<readonly B[]>` en lugar de una lista de `F<B>`. Eso es lo que hace **traverse** («recorrer»)."},{en:"How does it manage? Begin with an empty list in a good box: `of([])`. Then go through the texts, and each time put the box with the list so far and the box with the new value together, with `map2`. If one of the two is empty, the result is empty, and it stays like that to the end. So all we need is `of` and `map2`. That's an applicative, from lesson 25.1.",es:"¿Cómo lo consigue? Empieza con una lista vacía en una caja buena: `of([])`. Después recorre los textos, y cada vez junta, con `map2`, la caja que lleva la lista hecha hasta ahora y la caja con el valor nuevo. Si una de las dos está vacía, el resultado está vacío, y así se queda hasta el final. Así que solo hacen falta `of` y `map2`. Es un aplicativo, de la lección 25.1."},{en:"And here comes the best part. `traverse` doesn't know what a \"box\" is. It asks the applicative. Give it `maybe`, and you have the answer for the payment program. Give it `checked`, which collects errors, and you have the one for the office. It's one walk with two readers. (The table `Kinds<A>` is the trick from lesson 21.2, with a row for each kind of box.)",es:"Y ahora viene lo mejor. `traverse` no sabe qué es una «caja». Se lo pregunta al aplicativo. Dale `maybe`, y tienes la respuesta para el programa de pagos. Dale `checked`, que reúne errores, y tienes la de la oficina. Es un solo recorrido con dos lectores. (La tabla `Kinds<A>` es el truco de la lección 21.2, con una fila para cada clase de caja)."}],figure:{caption:{en:"The same `f` checks each text. With `map` you're left with one answer for each. With `traverse` the list goes into the box, and there's one answer for all.",es:"La misma `f` comprueba cada texto. Con `map` te queda una respuesta para cada uno. Con `traverse` la lista entra en la caja, y hay una respuesta para todos."},diagram:{schemaVersion:1,kind:"directed-graph",id:"layers",title:"Two ways to use the same function",objects:[{id:"a",label:"string[]"},{id:"b",label:"F<number>[]"},{id:"c",label:"F<number[]>"}],arrows:[{id:"g",label:"map(f)",from:"a",to:"b"},{id:"h",label:"traverse(f)",from:"a",to:"c"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"b",x:1,y:0},{id:"c",x:1,y:1}]}},values:{a:"'x', '700'",b:"undefined, 700",c:"undefined"},check:{question:{en:"There are 200 texts in the list. How many answers does the payment program get from `traverse`?",es:"En la lista hay 200 textos. ¿Cuántas respuestas recibe de `traverse` el programa de pagos?"},options:[{text:{en:"1",es:"1"},correct:!0,feedback:{en:"Right. Either here's your list, or there's nothing. That's just what the rule wants.",es:"Eso es. O aquí tienes tu lista, o no hay nada. Es justo lo que quiere la regla."}},{text:{en:"200",es:"200"},correct:!1,feedback:{en:"That's `map`. Then the program would have to look at each of them before it could pay.",es:"Eso es `map`. Entonces el programa tendría que mirar cada una antes de poder pagar."}}]}}},{heading:{en:"Nothing lost, nothing swapped",es:"Nada perdido, nada cambiado de sitio"},paragraphs:[{en:"The compiler checks that your function and the applicative talk about the same kind of box. It doesn't notice if a value goes missing on the way, or if the list comes out back to front.",es:"El compilador comprueba que tu función y el aplicativo hablen de la misma clase de caja. No se da cuenta si por el camino se pierde un valor o si la lista sale al revés."},{en:"So the tests try a good list, an empty one, and one with two bad texts, each with both applicatives. The last one says: if nothing can fail, then nothing may change.",es:"Así que las pruebas usan una lista buena, una vacía y una con dos textos malos, cada una con los dos aplicativos. La última dice: si nada puede fallar, nada puede cambiar."},{en:"The proof goes along the list, one step at a time. At the start, the box holds the empty list, which is right. Suppose that after some steps it holds all the values so far, in order. Then `map2` puts the next one at the end, if both boxes are full. So that's right too, and so on to the last text. If there's a list in the box at the end, it's complete, and it's in order.",es:"La demostración va por la lista, paso a paso. Al principio, la caja contiene la lista vacía, y es correcto. Supón que después de unos pasos contiene todos los valores vistos hasta ahora, en orden. Entonces `map2` pone el siguiente al final, si las dos cajas están llenas. Así que también es correcto, y así hasta el último texto. Si al final hay una lista en la caja, está completa y en orden."}],evidence:["compiler","tests","proof"]}],d={intro:{en:"In `pension-lab`, let one walk answer both the payment program and the office.",es:"En `pension-lab`, haz que un solo recorrido responda al programa de pagos y a la oficina."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/batch-simple.ts
const isAmount = (text: string): boolean => /^[0-9]{1,12}$/.test(text);

export function simpleBatch(texts: readonly string[]): readonly number[] | undefined {
  const amounts: number[] = [];
  for (const text of texts) {
    if (!isAmount(text)) return undefined;
    amounts.push(Number(text));
  }
  return amounts;
}

export function wrongTexts(texts: readonly string[]): readonly string[] {
  return texts.filter((text) => !isAmount(text));
}
`,language:"typescript",kind:"code",comment:{en:"Two loops, two readers, and the check that both have to share.",es:"Dos bucles, dos lectores, y la comprobación que tienen que compartir."}},{text:`// src/batch.ts
export type Checked<A> =
  | { readonly ok: true; readonly value: A }
  | { readonly ok: false; readonly errors: readonly string[] };

export interface Kinds<A> {
  readonly maybe: { readonly value: A } | undefined;
  readonly checked: Checked<A>;
}
type Kind = keyof Kinds<unknown>;

export interface Applicative<F extends Kind> {
  readonly of: <A>(value: A) => Kinds<A>[F];
  readonly map2: <A, B, C>(f: (a: A, b: B) => C, x: Kinds<A>[F], y: Kinds<B>[F]) => Kinds<C>[F];
}

export const maybe: Applicative<'maybe'> = {
  of: (value) => ({ value }),
  map2: (f, x, y) => (x && y ? { value: f(x.value, y.value) } : undefined),
};
export const checked: Applicative<'checked'> = {
  of: (value) => ({ ok: true, value }),
  map2: (f, x, y) => {
    if (x.ok && y.ok) return { ok: true, value: f(x.value, y.value) };
    return { ok: false, errors: [...(x.ok ? [] : x.errors), ...(y.ok ? [] : y.errors)] };
  },
};

export function traverse<F extends Kind, A, B>(
  app: Applicative<F>,
  items: readonly A[],
  f: (item: A) => Kinds<B>[F],
): Kinds<readonly B[]>[F] {
  let result = app.of<readonly B[]>([]);
  for (const item of items) {
    result = app.map2((done: readonly B[], next: B) => [...done, next], result, f(item));
  }
  return result;
}

const amountOf = (text: string): number | undefined =>
  /^[0-9]{1,12}$/.test(text) ? Number(text) : undefined;

export const payable = (texts: readonly string[]) =>
  traverse<'maybe', string, number>(maybe, texts, (text) => {
    const value = amountOf(text);
    return value === undefined ? undefined : { value };
  });
export const reviewed = (texts: readonly string[]) =>
  traverse<'checked', string, number>(checked, texts, (text) => {
    const value = amountOf(text);
    return value === undefined ? { ok: false, errors: [text] } : { ok: true, value };
  });
`,language:"typescript",kind:"code",comment:{en:"Find the loop: there's a single one, in `traverse`. Above it are the two kinds of box, and below it the two readers, `payable` and `reviewed`.",es:"Busca el bucle: hay uno solo, en `traverse`. Encima están las dos clases de caja y, debajo, los dos lectores, `payable` y `reviewed`."}},{text:`// src/batch-checks.ts
import { maybe, payable, traverse } from './batch.js';

// @ts-expect-error the result can be undefined.
export const direct = (texts: readonly string[]): readonly number[] => payable(texts).value;

// @ts-expect-error the function must use the row of the applicative.
export const mixed = () => traverse<'maybe', string, number>(maybe, [], () => ({ ok: true, value: 1 }).ok);
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose. In the second, somebody mixes up the boxes.",es:"Dos errores a propósito. En el segundo, alguien confunde las cajas."}},{text:`// test/batch.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleBatch, wrongTexts } from '../dist/batch-simple.js';
import { maybe, payable, reviewed, traverse } from '../dist/batch.js';

test('a correct list gives all the amounts in order', () => {
  assert.deepEqual(payable(['500', '700']), { value: [500, 700] });
  assert.deepEqual(reviewed(['500', '700']), { ok: true, value: [500, 700] });
});

test('an empty list is correct', () => {
  assert.deepEqual(payable([]), { value: [] });
  assert.deepEqual(reviewed([]), { ok: true, value: [] });
});

test('one wrong text stops the payment', () => {
  const texts = ['x', '700', '-1'];
  assert.equal(payable(texts), simpleBatch(texts));
  assert.deepEqual(reviewed(texts), { ok: false, errors: wrongTexts(texts) });
});

test('traverse with of changes nothing', () => {
  assert.deepEqual(traverse(maybe, [1, 2, 3], maybe.of), maybe.of([1, 2, 3]));
});
`,language:"javascript",kind:"code",comment:{en:"The last test is a law of `traverse`: if nothing can fail, nothing changes.",es:"La última prueba es una ley de `traverse`: si nada puede fallar, no cambia nada."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/batch.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},c=[{id:"M28.L2.P1",question:{en:"Say `f` gives `{ value: number } | undefined`. Compare `['5', 'x'].map(f)` with `traverse<'maybe', string, number>(maybe, ['5', 'x'], f)`. What are the types, and what are the values?",es:"Digamos que `f` da `{ value: number } | undefined`. Compara `['5', 'x'].map(f)` con `traverse<'maybe', string, number>(maybe, ['5', 'x'], f)`. ¿Cuáles son los tipos y cuáles los valores?"},answer:{en:"`map` gives a list of boxes, `({ value: number } | undefined)[]`, and here that's `[{ value: 5 }, undefined]`. `traverse` gives one box with a list, `{ value: readonly number[] } | undefined`, and here it's `undefined`, because of the `x`.",es:"`map` da una lista de cajas, `({ value: number } | undefined)[]`, y aquí es `[{ value: 5 }, undefined]`. `traverse` da una sola caja con una lista, `{ value: readonly number[] } | undefined`, y aquí es `undefined`, por culpa de la `x`."}},{id:"M28.L2.P2",question:{en:'Somebody on your team turns `[...done, next]` into `[next, ...done]`. "Same type," they say. Does it compile, and which tests don\'t agree?',es:"Alguien de tu equipo cambia `[...done, next]` por `[next, ...done]`. «El mismo tipo», dice. ¿Compila, y qué pruebas no están de acuerdo?"},answer:{en:"It compiles, and it is the same type. But all the amounts now come out back to front. The first test and the last one fail. If the payments went out in that order, everybody would get somebody else's money.",es:"Compila, y es el mismo tipo. Pero ahora todos los importes salen al revés. Fallan la primera prueba y la última. Si los pagos se hicieran en ese orden, cada cual cobraría el dinero de otra persona."}},{id:"M28.L2.P3",question:{en:'A new fictional rule: "The office also wants the position of each wrong text, from 1." What do you change? Do you have to touch `traverse`?',es:"Una nueva regla ficticia: «La oficina quiere también la posición de cada texto equivocado, desde 1». ¿Qué cambias? ¿Tienes que tocar `traverse`?"},answer:{en:"No. Give it richer things to walk through: `texts.map((text, i) => ({ text, position: i + 1 }))`. The function for a single item can then say `${position}: ${text}`. For `['x', '700', '-1']` you get `1: x` and `3: -1`. In the third test, the expected errors are now `['1: x', '3: -1']`, where it used to say `wrongTexts(texts)`.",es:"No. Dale cosas más ricas que recorrer: `texts.map((text, i) => ({ text, position: i + 1 }))`. La función para un solo elemento puede decir entonces `${position}: ${text}`. Con `['x', '700', '-1']` obtienes `1: x` y `3: -1`. En la tercera prueba, los errores esperados son ahora `['1: x', '3: -1']`, donde antes ponía `wrongTexts(texts)`."}}],h={schemaVersion:5,id:e,moduleId:"M28",title:a,concepts:t,instructionalContract:s,prerequisites:n,version:o,provenance:r,objectives:i,sections:l,example:d,practice:c};export{t as concepts,h as default,d as example,e as id,s as instructionalContract,p as moduleId,i as objectives,c as practice,n as prerequisites,r as provenance,u as schemaVersion,l as sections,a as title,o as version};
//# sourceMappingURL=m28.l2-3nZBDymg.js.map
