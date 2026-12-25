const d=5,e="M41.L1",p="M41",a={en:"Let the computer look for the mistake",es:"Deja que el ordenador busque el error"},n=["C-PROPERTY-TESTS"],s={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},t={modules:["M40"],lessons:[]},o={minimum:"7.0.2",features:["generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-QUICKCHECK-INTRO",locator:"QuickCheck",supportedClaim:"QuickCheck helps with tests: it makes test cases."},{sourceId:"SRC-WIKI-QUICKCHECK-SOFTWARE",locator:"Software",supportedClaim:"You write a logical property, and the tool looks for a case that makes it false, and then for a smaller case."}],adaptationDescription:"The idea of a property test with a smaller counterexample comes from the encyclopedia article on QuickCheck. The code is an exercise of this course. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Write a property that is true for each input.",es:"Escribir una propiedad que es verdad con cada entrada."},{en:"Make many inputs that you can make again.",es:"Crear muchas entradas que puedes crear otra vez."},{en:"Make a counterexample smaller.",es:"Hacer más pequeño un contraejemplo."}],l=[{heading:{en:"Write it, then read it again",es:"Escríbelo y después léelo"},paragraphs:[{en:"You write some names in one line and read them again. You get the same names, of course. Are you sure?",es:"Escribes unos nombres en una línea y los lees otra vez. Obtienes los mismos nombres, claro. ¿Seguro?"},{en:'The rule (fictional): "The office writes the names of a family in one line of text, with a semicolon between two names. When the office reads the line again, it must get the same names."',es:"La regla (ficticia): «La oficina escribe los nombres de una familia en una línea de texto, con un punto y coma entre dos nombres. Cuando la oficina lee otra vez la línea, debe recibir los mismos nombres»."},{en:"A name is a text of any complete Unicode characters. The list can be empty.",es:"Un nombre es un texto con cualquier carácter Unicode completo. La lista puede estar vacía."}]},{heading:{en:"Join, split, and one example",es:"Une, separa y prueba un ejemplo"},paragraphs:[{en:"The simple solution is `names.join(';')` to write and `line.split(';')` to read, with an example: `['Ana', 'Luis']`. The test passes.",es:"La solución simple es `names.join(';')` para escribir y `line.split(';')` para leer, con un ejemplo: `['Ana', 'Luis']`. La prueba pasa."},{en:"A person selects the examples, and a person who forgets a case in the code also forgets it in the test. Here two cases are forgotten.",es:"Una persona elige los ejemplos, y una persona que olvida un caso en el código lo olvida también en la prueba. Aquí hay dos casos olvidados."}],predict:{question:{en:"A family has no names in the list: `[]`. What do you get after `simpleWrite` and `simpleRead`?",es:"Una familia no tiene nombres en la lista: `[]`. ¿Qué recibes después de `simpleWrite` y `simpleRead`?"},options:[{text:{en:"`[]`",es:"`[]`"},correct:!1,feedback:{en:"This is correct, but `''.split(';')` does not give an empty list.",es:"Esto sería lo correcto, pero `''.split(';')` no da una lista vacía."}},{text:{en:"`['']`",es:"`['']`"},correct:!0,feedback:{en:"You get one name that is empty. The list has one element more than before.",es:"Recibes un nombre vacío. La lista tiene un elemento más que antes."}},{text:{en:"An error",es:"Un error"},correct:!1,feedback:{en:"`join` and `split` accept these values. Nothing tells you about the mistake.",es:"`join` y `split` aceptan estos valores. Nada te avisa del error."}}]}},{heading:{en:"A property and a search",es:"Una propiedad y una búsqueda"},paragraphs:[{en:'A property is a sentence for each input: "read after write gives the same list". You do not need to know the line of text. This form is a round trip, as in module 13.',es:"Una propiedad es una frase sobre cada entrada: «leer después de escribir da la misma lista». No necesitas conocer la línea de texto. Esta forma es una ida y vuelta, como en el módulo 13."},{en:"`forAll` makes many inputs and looks for one that makes the property false. The numbers look random, but they come from a start number, the seed. The same seed gives the same inputs, so another person sees the same failure.",es:"`forAll` crea muchas entradas y busca una que haga falsa la propiedad. Los números parecen aleatorios, pero vienen de un número de inicio, la semilla. La misma semilla da las mismas entradas, así que otra persona ve el mismo fallo."},{en:"A found input is often long. `shrink` gives smaller versions of it: a list with one name less, or a name with one character less. While one smaller version also fails, continue with it. The end is a small counterexample that is easy to read.",es:"Una entrada encontrada es a menudo larga. `shrink` da versiones más pequeñas: una lista con un nombre menos, o un nombre con un carácter menos. Mientras una versión más pequeña falle también, continúa con ella. El final es un contraejemplo pequeño que es fácil de leer."}],figure:{caption:{en:"Path 1 writes the empty list and reads it again with the simple solution. Path 2 does nothing. The property says that the two paths agree, and here they do not.",es:"El camino 1 escribe la lista vacía y la lee otra vez con la solución simple. El camino 2 no hace nada. La propiedad dice que los dos caminos coinciden, y aquí no coinciden."},diagram:{schemaVersion:1,kind:"directed-graph",id:"broken-round-trip",title:"A round trip that does not come back",objects:[{id:"a",label:"Names"},{id:"b",label:"string"},{id:"c",label:"Names"}],arrows:[{id:"f",label:"write",from:"a",to:"b"},{id:"g",label:"read",from:"b",to:"c"},{id:"h",label:"id",from:"a",to:"c"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"b",x:1,y:0},{id:"c",x:1,y:1}]}},values:{a:"[]",b:"''",c:"?"},differs:{left:["f","g"],right:["h"],leftValue:"['']",rightValue:"[]"},check:{question:{en:"Which other list is a counterexample for the simple solution?",es:"¿Qué otra lista es un contraejemplo para la solución simple?"},options:[{text:{en:"`['Ana', '']`",es:"`['Ana', '']`"},correct:!1,feedback:{en:"The line is `Ana;`, and `split` gives the same two names.",es:"La línea es `Ana;`, y `split` da los mismos dos nombres."}},{text:{en:"`['Ana;Luis']`",es:"`['Ana;Luis']`"},correct:!0,feedback:{en:"One name comes back as two, because the semicolon in the name looks like the mark between names.",es:"Un nombre vuelve como dos, porque el punto y coma del nombre parece la marca entre nombres."}},{text:{en:"`['Ana', 'Ana']`",es:"`['Ana', 'Ana']`"},correct:!1,feedback:{en:"Two equal names are two elements, and they come back.",es:"Dos nombres iguales son dos elementos, y vuelven."}}]},after:{values:{a:"['Ana;Luis']",b:"'Ana;Luis'"},results:{left:["f","g"],right:["h"],leftValue:"['Ana', 'Luis']",rightValue:"['Ana;Luis']"}}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that the generator and the property use the same type. It does not check the property.",es:"El compilador comprueba que el generador y la propiedad usen el mismo tipo. No comprueba la propiedad."},{en:"A property test is still a sample: 500 inputs of many more. It can find a counterexample, but no failure is not a proof. The generator also selects: if it never makes a semicolon, the test never finds the mistake with the semicolon. The search also gives only one counterexample. Here it always ends at the empty list, so correct this mistake and search again to find the semicolon.",es:"Una prueba de propiedades sigue siendo una muestra: 500 entradas de muchas más. Puede encontrar un contraejemplo, pero la ausencia de fallos no es una demostración. El generador también elige: si nunca crea un punto y coma, la prueba no encuentra nunca el error del punto y coma. Además, la búsqueda da un solo contraejemplo. Aquí termina siempre en la lista vacía, así que corrige este error y busca otra vez para encontrar el punto y coma."},{en:"A proof that the search for a smaller case ends: each step removes one name or one character. So the number of names plus the number of characters becomes smaller, and it is a whole number from 0.",es:"Una demostración de que termina la búsqueda de un caso más pequeño: cada paso quita un nombre o un carácter. Por eso el número de nombres más el número de caracteres disminuye, y es un número entero desde 0."}],evidence:["compiler","tests","proof"]}],m={intro:{en:"Continue in pension-lab. Compare one example with a search for a counterexample.",es:"Continúa en pension-lab. Compara un ejemplo con una búsqueda de un contraejemplo."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/round-trip-simple.ts
export type Names = readonly string[];

export const simpleWrite = (names: Names): string => names.join(';');
export const simpleRead = (line: string): Names => line.split(';');
`,language:"typescript",kind:"code",comment:{en:"`join` makes one text from a list, and `split` divides a text at each semicolon.",es:"`join` crea un texto a partir de una lista, y `split` divide un texto en cada punto y coma."}},{text:`// src/round-trip.ts
import type { Names } from './round-trip-simple.js';

export type Random = (below: number) => number;

export function randomFrom(seed: number): Random {
  let state = seed;
  return (below) => {
    state = (state * 48271) % 2147483647;
    return state % below;
  };
}

export function someNames(random: Random): Names {
  const letters = 'ab; %';
  const name = () =>
    Array.from({ length: random(4) }, () => letters.charAt(random(letters.length))).join('');
  return Array.from({ length: random(4) }, name);
}

export const shrinkNames = (names: Names): readonly Names[] => [
  ...names.map((_, i) => names.filter((_name, k) => k !== i)),
  ...names.flatMap((name, i) => (name === '' ? [] : [names.map((n, k) => (k === i ? n.slice(1) : n))])),
];

export function forAll<A>(
  make: (random: Random) => A,
  shrink: (value: A) => readonly A[],
  property: (value: A) => boolean,
  seed: number,
): A | undefined {
  const random = randomFrom(seed);
  for (let i = 0; i < 500; i += 1) {
    let failed: A | undefined = make(random);
    if (property(failed)) continue;
    let smallest = failed;
    while (failed !== undefined) {
      smallest = failed;
      failed = shrink(smallest).find((value) => !property(value));
    }
    return smallest;
  }
  return undefined;
}

// Each name is written with a mark for the special characters, and an end after each name.
export const write = (names: Names): string =>
  names.map((name) => \`\${encodeURIComponent(name)};\`).join('');
export const read = (line: string): Names => line.split(';').slice(0, -1).map(decodeURIComponent);
`,language:"typescript",kind:"code",comment:{en:"`encodeURIComponent` writes `;` as `%3B`, and `decodeURIComponent` reads it back. `slice(0, -1)` removes the last element.",es:"`encodeURIComponent` escribe `;` como `%3B`, y `decodeURIComponent` lo lee otra vez. `slice(0, -1)` quita el último elemento."}},{text:`// src/round-trip-checks.ts
import type { Names } from './round-trip-simple.js';
import { forAll, read, shrinkNames, someNames, write } from './round-trip.js';

export const same = (a: Names, b: Names): boolean =>
  a.length === b.length && a.every((name, i) => name === b[i]);

export const goodResult = forAll(someNames, shrinkNames, (n) => same(read(write(n)), n), 1);

// @ts-expect-error the generator makes a list, and the property needs one text.
export const otherType = () => forAll(someNames, shrinkNames, (n: string) => n !== '', 1);
`,language:"typescript",kind:"code",comment:{en:"The marked line is an expected error.",es:"La línea marcada es un error esperado."}},{text:`// test/round-trip.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleRead, simpleWrite } from '../dist/round-trip-simple.js';
import { forAll, randomFrom, read, shrinkNames, someNames, write } from '../dist/round-trip.js';
import { goodResult, same } from '../dist/round-trip-checks.js';

const simpleProperty = (names) => same(simpleRead(simpleWrite(names)), names);

test('the example passes for the simple solution', () => {
  assert.equal(simpleProperty(['Ana', 'Luis']), true);
});

test('the search finds a small counterexample', () => {
  const found = forAll(someNames, shrinkNames, simpleProperty, 1);
  assert.deepEqual(found, []);
  assert.equal(simpleProperty([';']), false);
});

test('the new solution has no counterexample in 500 inputs', () => {
  assert.equal(goodResult, undefined);
  for (const names of [[], [''], [';'], ['Ana', '', '%3B']]) {
    assert.deepEqual(read(write(names)), names);
  }
});

test('the same seed gives the same inputs', () => {
  const first = (seed) => [someNames(randomFrom(seed)), someNames(randomFrom(seed))];
  for (const seed of [1, 2, 3]) assert.deepEqual(...first(seed));
});
`,language:"javascript",kind:"code",comment:{en:"The simple solution fails for the empty list and for a name with a semicolon.",es:"La solución simple falla con la lista vacía y con un nombre con punto y coma."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/round-trip.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},c=[{id:"M41.L1.P1",question:{en:"What does `simpleRead(simpleWrite([]))` give? Why is this not equal to the input?",es:"¿Qué da `simpleRead(simpleWrite([]))`? ¿Por qué no es igual a la entrada?"},answer:{en:"It gives `['']`: the line is the empty text, and `split` gives one empty element. So the simple solution writes the same line for `[]` and for `['']`. No reader can know which one it was.",es:"Da `['']`: la línea es el texto vacío, y `split` da un elemento vacío. Por eso la solución simple escribe la misma línea para `[]` y para `['']`. Ningún lector puede saber cuál de las dos era."}},{id:"M41.L1.P2",question:{en:"Write a property for a function that sorts numbers, without a second sort function.",es:"Escribe una propiedad para una función que ordena números, sin una segunda función de ordenación."},answer:{en:"Two properties: (1) each number is not larger than the next one; (2) the result has the same numbers, each the same number of times. These are the conditions of the specification in lesson 34.1.",es:"Dos propiedades: (1) cada número no es mayor que el siguiente; (2) el resultado tiene los mismos números, cada uno el mismo número de veces. Son las condiciones de la especificación de la lección 34.1."}},{id:"M41.L1.P3",question:{en:'New fictional rule: "Two offices write the names in capitals, and the line must be the same for `Ana` and `ANA`." Is the round-trip property still true? Which property do you test now?',es:"Regla ficticia nueva: «Dos oficinas escriben los nombres en mayúsculas, y la línea debe ser igual para `Ana` y `ANA`». ¿Es todavía verdad la propiedad de ida y vuelta? ¿Qué propiedad pruebas ahora?"},answer:{en:"No: reading gives `ANA` for `Ana`. The generator already makes the lower-case letters a and b, so the search finds this. Test this property: after one write and read, a second write and read changes nothing. Also test that the names after reading are the names in capitals. In the code, use `name.toUpperCase()` in `write`. In `round-trip-checks.ts`, change the property of `goodResult` to the new one. In the third test, also change the expected names to capitals.",es:"No: la lectura da `ANA` para `Ana`. El generador ya crea las letras minúsculas a y b, así que la búsqueda lo encuentra. Prueba esta propiedad: después de escribir y leer una vez, escribir y leer otra vez no cambia nada. Prueba también que los nombres después de la lectura son los nombres en mayúsculas. En el código, usa `name.toUpperCase()` en `write`. En `round-trip-checks.ts`, cambia la propiedad de `goodResult` por la nueva. En la tercera prueba, cambia también los nombres esperados a mayúsculas."}}],u={schemaVersion:5,id:e,moduleId:"M41",title:a,concepts:n,instructionalContract:s,prerequisites:t,version:o,provenance:r,objectives:i,sections:l,example:m,practice:c};export{n as concepts,u as default,m as example,e as id,s as instructionalContract,p as moduleId,i as objectives,c as practice,t as prerequisites,r as provenance,d as schemaVersion,l as sections,a as title,o as version};
//# sourceMappingURL=m41.l1-BUgQlgNk.js.map
