const m=6,e="M41.L1",u="M41",a={en:"Let the computer look for the mistake",es:"Deja que el ordenador busque el error"},n=["C-PROPERTY-TESTS"],s={modules:["M40"],lessons:[]},t={minimum:"7.0.2",features:["generics"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},o={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-QUICKCHECK-INTRO",locator:"QuickCheck",supportedClaim:"QuickCheck helps with tests: it makes test cases."},{sourceId:"SRC-WIKI-QUICKCHECK-SOFTWARE",locator:"Software",supportedClaim:"You write a logical property, and the tool looks for a case that makes it false, and then for a smaller case."}],adaptationDescription:"The idea of a property test with a smaller counterexample comes from the encyclopedia article on QuickCheck. The code is an exercise of this course. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Say something that should be true for every input.",es:"Decir algo que debería ser verdad para toda entrada."},{en:"Let the computer try hundreds of inputs, and be able to repeat them.",es:"Hacer que el ordenador pruebe cientos de entradas y poder repetirlas."},{en:"Boil a counterexample down until it's easy to read.",es:"Reducir un contraejemplo hasta que se lea bien."}],i=[{heading:{en:"Write it, then read it again",es:"Escríbelo y después léelo"},paragraphs:[{en:`Write the shopping on a slip of paper, and read it again in the shop. The same things as before, naturally. Unless you've written "salt and vinegar crisps", of course. Is that one thing, or two?`,es:"Apunta la compra en un papel y léelo otra vez en la tienda. Las mismas cosas que antes, claro. Salvo que hayas escrito «patatas con sal y vinagre». ¿Eso es una cosa o son dos?"},{en:'The rule (fictional): "The office writes the names of a family in one line of text, with a semicolon between two names. When the office reads the line again, it must get the same names."',es:"La regla (ficticia): «La oficina escribe los nombres de una familia en una línea de texto, con un punto y coma entre dos nombres. Cuando la oficina vuelve a leer la línea, debe obtener los mismos nombres»."},{en:"A name may be made of any characters that Unicode has to offer. And a family may have no names at all, for whatever reason.",es:"Un nombre puede estar hecho de cualquier carácter que ofrezca Unicode. Y una familia puede no tener ningún nombre, por la razón que sea."}]},{heading:{en:"It works for Ana and Luis",es:"Con Ana y Luis funciona"},paragraphs:[{en:"`names.join(';')` to write, `line.split(';')` to read, and `['Ana', 'Luis']` to try it out. Green. Well then.",es:"`names.join(';')` para escribir, `line.split(';')` para leer y `['Ana', 'Luis']` para probarlo. En verde. Pues ya está."},{en:"But who chose the example? You did. And who wrote the code? You did. If you haven't thought of something in one place, you haven't thought of it in the other either. An example only ever tests what you've already had in mind. Here, two things have been overlooked. Can you see them?",es:"Pero ¿quién ha elegido el ejemplo? Tú. ¿Y quién ha escrito el código? Tú. Si no has pensado en algo en un sitio, tampoco lo has pensado en el otro. Un ejemplo solo prueba lo que ya tenías en la cabeza. Aquí se han pasado por alto dos cosas. ¿Las ves?"}],predict:{question:{en:"A family with no names: `[]`. You write it with `simpleWrite` and read it with `simpleRead`. What comes back?",es:"Una familia sin nombres: `[]`. La escribes con `simpleWrite` y la lees con `simpleRead`. ¿Qué vuelve?"},options:[{text:{en:"`[]`",es:"`[]`"},correct:!1,feedback:{en:"It should. But `''.split(';')` isn't empty, however odd that may seem.",es:"Debería. Pero `''.split(';')` no está vacío, por raro que parezca."}},{text:{en:"`['']`",es:"`['']`"},correct:!0,feedback:{en:"Right. One name comes back, and it's empty. There wasn't anybody before, and now there's somebody without a name.",es:"Eso es. Vuelve un nombre, y está vacío. Antes no había nadie, y ahora hay alguien sin nombre."}},{text:{en:"An error",es:"Un error"},correct:!1,feedback:{en:"`join` and `split` don't mind at all. That's just what makes it so nasty: nobody tells you.",es:"A `join` y `split` les da igual. Eso es justo lo malo: nadie te avisa."}}]}},{heading:{en:"Don't say what comes out. Say what must be true.",es:"No digas qué sale. Di qué tiene que ser verdad."},paragraphs:[{en:"Do you need to know what the line looks like? Not at all. You only want this: if you write and then read, you have what you had before. That's a **property**, a sentence about every input. This kind is called a round trip, there and back, and you've met it in module 13.",es:"¿Necesitas saber qué aspecto tiene la línea? En absoluto. Solo quieres esto: si escribes y después lees, tienes lo que tenías antes. Eso es una **propiedad**, una frase sobre toda entrada. Esta clase se llama ida y vuelta, y la conoces del módulo 13."},{en:'And now the computer looks for a case in which the sentence is false. `forAll` makes up 500 lists and tries each one. It looks as if they were thrown with dice, but there\'s a trick: they all come from a starting number, the **seed**. The same seed gives the same lists. So if somebody writes to you "it fails with seed 1", you can see just what they saw.',es:"Y ahora el ordenador busca un caso en el que la frase sea falsa. `forAll` se inventa 500 listas y prueba cada una. Parece que las haya sacado con dados, pero tiene truco: todas salen de un número inicial, la **semilla**. La misma semilla da las mismas listas. Así que, si alguien te escribe «falla con la semilla 1», puedes ver exactamente lo que vio."},{en:"What it finds is often ugly: three names full of semicolons and percent signs. What's to blame? To find out, we take something away and see whether it still fails. One name less? One character less? As long as it goes on failing, we go on taking away. That's what `shrink` is for. What's left in the end is so small that you can usually see the mistake at a glance.",es:"Lo que encuentra suele ser feo: tres nombres llenos de puntos y coma y signos de porcentaje. ¿Qué tiene la culpa? Para saberlo, quitamos algo y miramos si sigue fallando. ¿Un nombre menos? ¿Un carácter menos? Mientras siga fallando, seguimos quitando. Para eso está `shrink`. Lo que queda al final es tan pequeño que casi siempre se ve el fallo a simple vista."}],figure:{caption:{en:"On path 1, the empty list is written and read again, with the simple solution. On path 2, nothing happens to it. Both should arrive at the same place. Here they don't.",es:"En el camino 1, la lista vacía se escribe y se vuelve a leer, con la solución sencilla. En el camino 2 no le pasa nada. Los dos deberían llegar al mismo sitio. Aquí no."},diagram:{schemaVersion:1,kind:"directed-graph",id:"broken-round-trip",title:"A round trip that does not come back",objects:[{id:"a",label:"Names"},{id:"b",label:"string"},{id:"c",label:"Names"}],arrows:[{id:"f",label:"write",from:"a",to:"b"},{id:"g",label:"read",from:"b",to:"c"},{id:"h",label:"id",from:"a",to:"c"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"b",x:1,y:0},{id:"c",x:1,y:1}]}},values:{a:"[]",b:"''",c:"?"},differs:{left:["f","g"],right:["h"],leftValue:"['']",rightValue:"[]"},check:{question:{en:"Which of these lists also shows up the simple solution?",es:"¿Cuál de estas listas también pone en evidencia a la solución sencilla?"},options:[{text:{en:"`['Ana', '']`",es:"`['Ana', '']`"},correct:!1,feedback:{en:"The line is `Ana;`, and `split` makes the same two names of it. Nothing to be seen.",es:"La línea es `Ana;`, y `split` saca de ella los mismos dos nombres. No se nota nada."}},{text:{en:"`['Ana;Luis']`",es:"`['Ana;Luis']`"},correct:!0,feedback:{en:"Right. One person goes in, and two come out. The semicolon in the name looks just like the one between the names.",es:"Eso es. Entra una persona y salen dos. El punto y coma del nombre es igual que el que va entre los nombres."}},{text:{en:"`['Ana', 'Ana']`",es:"`['Ana', 'Ana']`"},correct:!1,feedback:{en:"Two people may well have the same name. Both come back.",es:"Dos personas pueden llamarse igual. Vuelven las dos."}}]},after:{values:{a:"['Ana;Luis']",b:"'Ana;Luis'"},results:{left:["f","g"],right:["h"],leftValue:"['Ana', 'Luis']",rightValue:"['Ana;Luis']"}}}},{heading:{en:"Nothing found isn't the same as nothing there",es:"No encontrar nada no es lo mismo que no haber nada"},paragraphs:[{en:"The compiler makes sure that what's made up and what's asked fit together. Whether the property is true is none of its business.",es:"El compilador se asegura de que lo inventado y lo preguntado encajen. Si la propiedad es verdad no es asunto suyo."},{en:`500 lists are a lot more than one. But it's still a sample, and "nothing found" isn't a proof. Everything also depends on who makes up the lists. If there were never a semicolon in them, nobody would find that mistake in a hundred years. And you only ever get one counterexample. Here, everything shrinks down to the empty list. So repair that first and then look again. Only then does the semicolon turn up.`,es:"500 listas son muchas más que una. Pero sigue siendo una muestra, y «no se ha encontrado nada» no es una demostración. Además, todo depende de quién inventa las listas. Si nunca llevaran un punto y coma, nadie encontraría ese fallo ni en cien años. Y solo obtienes un contraejemplo cada vez. Aquí todo se reduce a la lista vacía. Así que arregla primero eso y vuelve a buscar. Solo entonces aparece el punto y coma."},{en:"Does the shrinking ever come to an end? Each step takes away a name or a character. Count the names and the characters together: that's a whole number, it gets smaller by at least 1 each time, and it can't go below 0. So yes.",es:"¿Se acaba alguna vez de reducir? Cada paso quita un nombre o un carácter. Cuenta juntos los nombres y los caracteres: es un número entero, baja al menos 1 cada vez y no puede pasar por debajo de 0. Así que sí."}],evidence:["compiler","tests","proof"]}],l={intro:{en:"In `pension-lab`, let the computer look for the case that you haven't thought of.",es:"En `pension-lab`, haz que el ordenador busque el caso en el que no has pensado."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/round-trip-simple.ts
export type Names = readonly string[];

export const simpleWrite = (names: Names): string => names.join(';');
export const simpleRead = (line: string): Names => line.split(';');
`,language:"typescript",kind:"code",comment:{en:"`join` makes one text of a list, and `split` cuts it up again at each semicolon.",es:"`join` hace un texto con una lista, y `split` lo vuelve a cortar en cada punto y coma."}},{text:`// src/round-trip.ts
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
`,language:"typescript",kind:"code",comment:{en:"Look at the letters in `someNames`: there's a semicolon among them, on purpose. At the bottom is the repair: `encodeURIComponent` writes a `;` as `%3B`, so it can't be mistaken for the end of a name. `slice(0, -1)` leaves out the last element.",es:"Mira las letras de `someNames`: hay un punto y coma entre ellas, a propósito. Abajo está el arreglo: `encodeURIComponent` escribe `;` como `%3B`, así que no se puede confundir con el final de un nombre. `slice(0, -1)` deja fuera el último elemento."}},{text:`// src/round-trip-checks.ts
import type { Names } from './round-trip-simple.js';
import { forAll, read, shrinkNames, someNames, write } from './round-trip.js';

export const same = (a: Names, b: Names): boolean =>
  a.length === b.length && a.every((name, i) => name === b[i]);

export const goodResult = forAll(someNames, shrinkNames, (n) => same(read(write(n)), n), 1);

// @ts-expect-error the generator makes a list, and the property needs one text.
export const otherType = () => forAll(someNames, shrinkNames, (n: string) => n !== '', 1);
`,language:"typescript",kind:"code",comment:{en:"An error on purpose: lists are made up, but somebody asks about a single text.",es:"Un error a propósito: se inventan listas, pero alguien pregunta por un solo texto."}},{text:`// test/round-trip.test.js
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
`,language:"javascript",kind:"code",comment:{en:"The first test is green, although the solution is wrong. The second one finds out why.",es:"La primera prueba sale en verde, aunque la solución está mal. La segunda descubre por qué."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/round-trip.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},d=[{id:"M41.L1.P1",question:{en:"What does `simpleRead(simpleWrite([]))` give? Could a cleverer `simpleRead` put that right?",es:"¿Qué da `simpleRead(simpleWrite([]))`? ¿Podría arreglarlo un `simpleRead` más listo?"},answer:{en:"`['']`. And no, it couldn't. `[]` and `['']` are both written as the empty text. By then it's already lost which one it was, and nobody who reads can know. The mistake is in the writing.",es:"`['']`. Y no, no podría. `[]` y `['']` se escriben los dos como el texto vacío. En ese momento ya se ha perdido cuál de los dos era, y nadie que lea puede saberlo. El fallo está en la escritura."}},{id:"M41.L1.P2",question:{en:"How would you test a function that sorts numbers, without writing a second one that sorts numbers?",es:"¿Cómo probarías una función que ordena números, sin escribir otra que ordene números?"},answer:{en:"With two properties. (1) No number is larger than the next one. (2) The same numbers come out as went in, each as often as before. Does that seem familiar? It's the specification from lesson 34.1. A property is a specification that the computer tries out for you.",es:"Con dos propiedades. (1) Ningún número es mayor que el siguiente. (2) Salen los mismos números que entraron, cada uno tantas veces como antes. ¿Te suena? Es la especificación de la lección 34.1. Una propiedad es una especificación que el ordenador va probando por ti."}},{id:"M41.L1.P3",question:{en:'A new fictional rule: "Two offices write the names in capitals, and the line must be the same for `Ana` and `ANA`." Is the round trip still true? What would you test now?',es:"Una nueva regla ficticia: «Dos oficinas escriben los nombres en mayúsculas, y la línea debe ser la misma para `Ana` y `ANA`». ¿Sigue siendo verdad la ida y vuelta? ¿Qué probarías ahora?"},answer:{en:"No: `Ana` goes out and `ANA` comes back. The search finds that quickly, since there are a small a and a small b among the letters. What should hold now is this: if you do it twice, nothing more changes the second time. And what comes back is the names in capitals. In `write`, it's `name.toUpperCase()`. In `round-trip-checks.ts`, the property of `goodResult` becomes the new one. And in the third test, the expected names are now in capitals.",es:"No: sale `Ana` y vuelve `ANA`. La búsqueda lo encuentra enseguida, porque entre las letras hay una a y una b minúsculas. Lo que debería cumplirse ahora es esto: si lo haces dos veces, la segunda vez ya no cambia nada. Y lo que vuelve son los nombres en mayúsculas. En `write` es `name.toUpperCase()`. En `round-trip-checks.ts`, la propiedad de `goodResult` pasa a ser la nueva. Y en la tercera prueba, los nombres esperados están ahora en mayúsculas."}}],c={schemaVersion:6,id:e,moduleId:"M41",title:a,concepts:n,prerequisites:s,version:t,provenance:o,objectives:r,sections:i,example:l,practice:d};export{n as concepts,c as default,l as example,e as id,u as moduleId,r as objectives,d as practice,s as prerequisites,o as provenance,m as schemaVersion,i as sections,a as title,t as version};
//# sourceMappingURL=m41.l1-DlImbPYE.js.map
