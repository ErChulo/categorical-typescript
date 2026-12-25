const u=5,e="M28.L2",p="M28",t={en:"Turn a list of results into one result",es:"Convierte una lista de resultados en un resultado"},a=["C-TRAVERSABLE"],s={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},n={modules:["M27"],lessons:["M28.L1"]},o={minimum:"7.0.2",features:["generics","indexed-access","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-APPLICATIVE-DEFINITION",locator:"Definition",supportedClaim:"Applicatives must satisfy four laws."},{sourceId:"SRC-WIKI-APPLICATIVE-EXAMPLES",locator:"Examples",supportedClaim:"If one of two optional values is missing, the result of the applicative is also missing."}],adaptationDescription:"The laws and the example with a missing value come from the article on applicative functors. The function traverse is an exercise of this course. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Change a list of optional values into an optional list.",es:"Convertir una lista de valores opcionales en una lista opcional."},{en:"Write one `traverse` for two applicatives.",es:"Escribir un `traverse` para dos aplicativos."},{en:"Compare `map` and `traverse`.",es:"Comparar `map` y `traverse`."}],l=[{heading:{en:"Pay all of them, or none",es:"Paga todos o ninguno"},paragraphs:[{en:"One amount in a list of 200 is not a number. Must the other 199 people get their money today? This rule gives a clear answer.",es:"Un importe de una lista de 200 no es un número. ¿Deben cobrar hoy las otras 199 personas? Esta regla da una respuesta clara."},{en:'The rule (fictional): "The office sends a list of amounts as texts. An amount is from 1 to 12 digits. If all are correct, pay the list. If one is wrong, pay nothing. The payment program needs only the list or nothing. The office also needs all the wrong texts."',es:"La regla (ficticia): «La oficina envía una lista de importes como textos. Un importe tiene de 1 a 12 cifras. Si todos son correctos, paga la lista. Si uno es incorrecto, no pagues nada. El programa de pagos necesita solo la lista o nada. La oficina necesita también todos los textos incorrectos»."},{en:"The walk over the list is the same for the two readers. The result for a wrong text is different.",es:"El recorrido de la lista es el mismo para los dos lectores. El resultado de un texto incorrecto es distinto."}]},{heading:{en:"Stop at the first wrong text",es:"Para en el primer texto incorrecto"},paragraphs:[{en:"The simple solution is a loop that returns `undefined` at the first wrong text. A second loop collects the wrong texts. The two are short and correct.",es:"La solución simple es un bucle que devuelve `undefined` en el primer texto incorrecto. Un segundo bucle reúne los textos incorrectos. Los dos son cortos y correctos."},{en:"The two loops must agree about what is wrong and about the order. If you use `map` in place of a loop, you get a list with holes, `(number | undefined)[]`, and not one answer.",es:"Los dos bucles deben concordar sobre qué es incorrecto y sobre el orden. Si usas `map` en lugar de un bucle, recibes una lista con huecos, `(number | undefined)[]`, y no una sola respuesta."}],predict:{question:{en:"The office sends `['x', '700', '-1']`. What does the first loop, `simpleBatch`, give?",es:"La oficina envía `['x', '700', '-1']`. ¿Qué da el primer bucle, `simpleBatch`?"},options:[{text:{en:"`undefined`",es:"`undefined`"},correct:!0,feedback:{en:"The text `x` is wrong, so the loop stops there. It does not look at the other texts.",es:"El texto `x` es incorrecto, así que el bucle se detiene ahí. No mira los otros textos."}},{text:{en:"`[700]`",es:"`[700]`"},correct:!1,feedback:{en:"The rule says: if one is wrong, pay nothing. A list with only the correct amounts breaks the rule.",es:"La regla dice: si uno es incorrecto, no pagues nada. Una lista con solo los importes correctos rompe la regla."}}]}},{heading:{en:"Traverse",es:"Traverse"},paragraphs:[{en:"`map` with a function `A → F<B>` gives a list of `F<B>`. `traverse` gives one `F` with the full list in it: `F<readonly B[]>`. The two layers change places.",es:"`map` con una función `A → F<B>` da una lista de `F<B>`. `traverse` da un solo `F` con la lista completa dentro: `F<readonly B[]>`. Las dos capas cambian de lugar."},{en:"To do this, `traverse` needs two operations of `F`: `of([])` for the empty list, and `map2` to add one element. This is an applicative (lesson 25.1). The loop starts with `of([])` and adds each result in order.",es:"Para hacerlo, `traverse` necesita dos operaciones de `F`: `of([])` para la lista vacía, y `map2` para añadir un elemento. Es un aplicativo (lección 25.1). El bucle empieza con `of([])` y añade cada resultado en orden."},{en:'The table `Kinds<A>` is the technique of lesson 21.2. It has one row for "a value or nothing" and one row for "a value or a list of errors". So one `traverse` serves the payment program and the office.',es:"La tabla `Kinds<A>` es la técnica de la lección 21.2. Tiene una fila para «un valor o nada» y una fila para «un valor o una lista de errores». Por eso un solo `traverse` sirve al programa de pagos y a la oficina."}],figure:{caption:{en:"The same function `f` checks each text. `map` leaves one answer for each text. `traverse` puts the list inside, so there is one answer for the full list.",es:"La misma función `f` comprueba cada texto. `map` deja una respuesta para cada texto. `traverse` pone la lista dentro, así que hay una sola respuesta para la lista completa."},diagram:{schemaVersion:1,kind:"directed-graph",id:"layers",title:"Two ways to use the same function",objects:[{id:"a",label:"string[]"},{id:"b",label:"F<number>[]"},{id:"c",label:"F<number[]>"}],arrows:[{id:"g",label:"map(f)",from:"a",to:"b"},{id:"h",label:"traverse(f)",from:"a",to:"c"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"b",x:1,y:0},{id:"c",x:1,y:1}]}},values:{a:"'x', '700'",b:"undefined, 700",c:"undefined"},check:{question:{en:"The list has 200 texts. How many answers does the payment program receive from `traverse`?",es:"La lista tiene 200 textos. ¿Cuántas respuestas recibe de `traverse` el programa de pagos?"},options:[{text:{en:"1",es:"1"},correct:!0,feedback:{en:"It is the full list or nothing, and this is what the rule asks for.",es:"Es la lista completa o nada, y eso es lo que pide la regla."}},{text:{en:"200",es:"200"},correct:!1,feedback:{en:"This is the result of `map`. Then the program must look at each answer before it can pay.",es:"Este es el resultado de `map`. Entonces el programa debe mirar cada respuesta antes de poder pagar."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that the function and the applicative use the same row of the table. It does not check the order or the length of the list.",es:"El compilador comprueba que la función y el aplicativo usen la misma fila de la tabla. No comprueba el orden ni la longitud de la lista."},{en:"The tests sample a correct list, an empty list and a list with two wrong texts, with the two applicatives.",es:"Las pruebas muestrean una lista correcta, una lista vacía y una lista con dos textos incorrectos, con los dos aplicativos."},{en:"A proof by induction on the list: for the empty list, the result is `of([])`. Assume that after `n` elements the result holds the first `n` values in order. `map2` adds the next value at the end when both are present. So a present result always has all the values, in order and with the same length.",es:"Una demostración por inducción sobre la lista: con la lista vacía, el resultado es `of([])`. Supón que después de `n` elementos el resultado tiene los primeros `n` valores en orden. `map2` añade el valor siguiente al final cuando los dos están presentes. Por eso un resultado presente tiene siempre todos los valores, en orden y con la misma longitud."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"Continue in pension-lab. Compare two loops with one traverse.",es:"Continúa en pension-lab. Compara dos bucles con un traverse."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/batch-simple.ts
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
`,language:"typescript",kind:"code",comment:{en:"Two loops use the same check.",es:"Dos bucles usan la misma comprobación."}},{text:`// src/batch.ts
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
`,language:"typescript",kind:"code",comment:{en:"One traverse serves the two readers.",es:"Un traverse sirve a los dos lectores."}},{text:`// src/batch-checks.ts
import { maybe, payable, traverse } from './batch.js';

// @ts-expect-error the result can be undefined.
export const direct = (texts: readonly string[]): readonly number[] => payable(texts).value;

// @ts-expect-error the function must use the row of the applicative.
export const mixed = () => traverse<'maybe', string, number>(maybe, [], () => ({ ok: true, value: 1 }).ok);
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors.",es:"Las dos líneas marcadas son errores esperados."}},{text:`// test/batch.test.js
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
`,language:"javascript",kind:"code",comment:{en:"The last test is a law of traverse.",es:"La última prueba es una ley de traverse."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/batch.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},d=[{id:"M28.L2.P1",question:{en:"What are the types of `['5', 'x'].map(f)` and `traverse<'maybe', string, number>(maybe, ['5', 'x'], f)`, if `f` gives a `{ value: number } | undefined`? What are the values?",es:"¿Cuáles son los tipos de `['5', 'x'].map(f)` y `traverse<'maybe', string, number>(maybe, ['5', 'x'], f)`, si `f` da un `{ value: number } | undefined`? ¿Cuáles son los valores?"},answer:{en:"`map` has the type `({ value: number } | undefined)[]` and gives `[{ value: 5 }, undefined]`. `traverse` has the type `{ value: readonly number[] } | undefined` and gives `undefined`.",es:"`map` tiene el tipo `({ value: number } | undefined)[]` y da `[{ value: 5 }, undefined]`. `traverse` tiene el tipo `{ value: readonly number[] } | undefined` y da `undefined`."}},{id:"M28.L2.P2",question:{en:"A colleague changes `[...done, next]` to `[next, ...done]`. Does the code compile? Which test fails?",es:"Una persona del equipo cambia `[...done, next]` por `[next, ...done]`. ¿Compila el código? ¿Qué prueba falla?"},answer:{en:"It compiles, because the two lists have the same type. The amounts come in the opposite order. The first test and the last test fail.",es:"Compila, porque las dos listas tienen el mismo tipo. Los importes salen en el orden contrario. Fallan la primera prueba y la última."}},{id:"M28.L2.P3",question:{en:'New fictional rule: "The office also wants the position of each wrong text, from 1." What do you change? Does `traverse` change?',es:"Regla ficticia nueva: «La oficina quiere también la posición de cada texto incorrecto, desde 1». ¿Qué cambias? ¿Cambia `traverse`?"},answer:{en:"Give `traverse` a list of pairs: `texts.map((text, i) => ({ text, position: i + 1 }))`. The function for one item then makes the error `${position}: ${text}`. For `['x', '700', '-1']` the errors are `1: x` and `3: -1`. `traverse` and the applicatives do not change. The third test must change: the expected errors are now `['1: x', '3: -1']` and not `wrongTexts(texts)`.",es:"Da a `traverse` una lista de pares: `texts.map((text, i) => ({ text, position: i + 1 }))`. Entonces la función de un elemento crea el error `${position}: ${text}`. Con `['x', '700', '-1']` los errores son `1: x` y `3: -1`. `traverse` y los aplicativos no cambian. La tercera prueba debe cambiar: los errores esperados son ahora `['1: x', '3: -1']` y no `wrongTexts(texts)`."}}],m={schemaVersion:5,id:e,moduleId:"M28",title:t,concepts:a,instructionalContract:s,prerequisites:n,version:o,provenance:r,objectives:i,sections:l,example:c,practice:d};export{a as concepts,m as default,c as example,e as id,s as instructionalContract,p as moduleId,i as objectives,d as practice,n as prerequisites,r as provenance,u as schemaVersion,l as sections,t as title,o as version};
//# sourceMappingURL=m28.l2-DlTzLbZY.js.map
