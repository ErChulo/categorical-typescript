const u=6,e="M42.L1",d="M42",a={en:"Work with a class",es:"Trabaja con una clase"},t=["C-CLASSES-DECORATORS"],o={modules:["M41"],lessons:[]},n={minimum:"7.0.2",features:["generics","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},s={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-TS-CLASSES",locator:"Classes",supportedClaim:"TypeScript supports the class keyword of ES2015."},{sourceId:"SRC-TS-CLASS-IMPLEMENTS",locator:"implements Clauses",supportedClaim:"An implements clause checks that a class satisfies an interface."},{sourceId:"SRC-TS-CLASS-PRIVATE",locator:"private",supportedClaim:"A private member is not visible, also from a subclass."},{sourceId:"SRC-TS-DECORATORS",locator:"Decorators",supportedClaim:"A decorator changes classes and their members in a way that you can use again."}],adaptationDescription:"The description of classes, implements, private and decorators comes from the TypeScript documentation. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Read a class as something that remembers, with functions attached.",es:"Leer una clase como algo que recuerda, con funciones incorporadas."},{en:"Know what `implements`, `private` and `#` do for you.",es:"Saber qué hacen por ti `implements`, `private` y `#`."},{en:"Use somebody else's class without giving up your own functions.",es:"Usar la clase de otra persona sin renunciar a tus funciones."}],i=[{heading:{en:"A cash box that is not yours",es:"Una caja que no es tuya"},paragraphs:[{en:"You're a guest in somebody's kitchen. You'd have put the knives somewhere else. But it isn't your kitchen, and there's supper to be made.",es:"Estás de invitado en la cocina de otra persona. Tú habrías puesto los cuchillos en otro sitio. Pero no es tu cocina, y hay que hacer la cena."},{en:'The rule (fictional): "A cash box has an amount in cents. A person can add money, and can take money if the box has sufficient money. The program must write each operation in a list for the audit."',es:"La regla (ficticia): «Una caja tiene un importe en céntimos. Una persona puede añadir dinero, y puede sacar dinero si la caja tiene suficiente. El programa debe escribir cada operación en una lista para la auditoría»."},{en:"The cash box is already there. Another team has written it, as a class. You're supposed to use it, and not to write it again just because you like functions better.",es:"La caja ya existe. La ha escrito otro equipo, como una clase. Tienes que usarla, y no volver a escribirla solo porque te gusten más las funciones."}]},{heading:{en:"A number is enough",es:"Basta con un número"},paragraphs:[{en:"On our own, we'd do it like this: the box is a number. `add(box, cents)` gives a new number, and so does `take(box, cents)`. The old one stays as it was. For a single value, it really can't get any simpler.",es:"Por nuestra cuenta lo haríamos así: la caja es un número. `add(box, cents)` da un número nuevo, y `take(box, cents)`, también. El antiguo se queda como estaba. Para un solo valor, de verdad que no puede ser más sencillo."},{en:"But open any larger JavaScript project, and you'll meet classes everywhere. So you should be able to read one, and know how to connect it to what you've written.",es:"Pero abre cualquier proyecto grande de JavaScript, y encontrarás clases por todas partes. Así que deberías saber leer una y conectarla con lo que has escrito tú."}],predict:{question:{en:"We're still with the simple box: `const box = 500`. Somebody calls `take(box, 100)` twice and doesn't do anything with the results. What's `box` now?",es:"Seguimos con la caja sencilla: `const box = 500`. Alguien llama dos veces a `take(box, 100)` y no hace nada con los resultados. ¿Cuánto vale ahora `box`?"},options:[{text:{en:"300",es:"300"},correct:!1,feedback:{en:"That's how it would be with a real cash box. But here `take` doesn't change anything. It only tells you what would be left.",es:"Así sería con una caja de verdad. Pero aquí `take` no cambia nada. Solo te dice cuánto quedaría."}},{text:{en:"400",es:"400"},correct:!1,feedback:{en:"Both calls begin with 500 and say 400. But nobody has written that 400 down.",es:"Las dos llamadas empiezan con 500 y dicen 400. Pero nadie ha apuntado ese 400."}},{text:{en:"500",es:"500"},correct:!0,feedback:{en:"Right. Both results are lost. With functions, it's you who has to remember. An object remembers for you. That's what's good about it, and also what's dangerous.",es:"Eso es. Los dos resultados se han perdido. Con funciones, quien tiene que acordarse eres tú. Un objeto se acuerda por ti. Eso es lo bueno, y también lo peligroso."}}]}},{heading:{en:"A thing that remembers",es:"Una cosa que recuerda"},paragraphs:[{en:"A **class** is a plan for building things. `new CashBox(500)` builds one, and the `constructor` sets it up. The functions that belong to it are called methods. How does a method know which box it's about? Through `this`, and that's whatever stands before the dot: with `box.take(100)`, `this` is `box`. And the box changes. Ask `box.total()` twice, and you may well get two different answers.",es:"Una **clase** es un plano para construir cosas. `new CashBox(500)` construye una, y el `constructor` la prepara. Las funciones que le pertenecen se llaman métodos. ¿Cómo sabe un método de qué caja se trata? Por `this`, que es lo que está delante del punto: con `box.take(100)`, `this` es `box`. Y la caja cambia. Pregunta dos veces `box.total()`, y bien puedes obtener dos respuestas distintas."},{en:"What do the special words do? `implements Box` says to the compiler: please check that I've got everything that the interface asks for. `#cents` is a really private field. Nobody outside gets at it, not even when the program is running. TypeScript also has the word `private`, but that's only a sign on the door. The compiler respects it, and once the program is running, nobody else does.",es:"¿Qué hacen las palabras especiales? `implements Box` le dice al compilador: comprueba, por favor, que tengo todo lo que pide la interfaz. `#cents` es un campo privado de verdad. Nadie de fuera llega a él, ni siquiera con el programa en marcha. TypeScript también tiene la palabra `private`, pero eso es solo un cartel en la puerta. El compilador lo respeta y, cuando el programa ya está en marcha, nadie más lo hace."},{en:"Now for something that catches everybody once. `const take = box.take` looks harmless. But then you call `take(100)`, with no dot in front, so there's no `this`, and it goes wrong. Write `(cents) => box.take(cents)` instead, and the dot is still there. And the list for the audit? For that we need nothing from the class at all. `audited(name, run, log)` takes any function and gives you one that also writes a line. (There's a special syntax for this in classes, decorators. We can do without it.)",es:"Y ahora algo en lo que todo el mundo cae una vez. `const take = box.take` parece inofensivo. Pero después llamas a `take(100)`, sin punto delante, así que no hay `this`, y falla. Escribe mejor `(cents) => box.take(cents)`, y el punto sigue ahí. ¿Y la lista para la auditoría? Para eso no necesitamos nada de la clase. `audited(name, run, log)` toma cualquier función y te da otra que además escribe una línea. (Para esto hay una sintaxis especial en las clases, los decoradores. Podemos pasar sin ella)."}],figure:{caption:{en:"`this` is what stands before the dot. `kept` is `(c) => box.take(c)`, and there you can see the dot. `lost` is just `box.take`, taken out of its box. When it's called, nothing stands before it, so `this` is `undefined`.",es:"`this` es lo que está delante del punto. `kept` es `(c) => box.take(c)`, y ahí se ve el punto. `lost` es solo `box.take`, sacado de su caja. Cuando se llama, no tiene nada delante, así que `this` es `undefined`."},diagram:{schemaVersion:1,kind:"directed-graph",id:"where-this-goes",title:"Where does this go?",objects:[{id:"a",label:"box.take(100)"},{id:"b",label:"kept(100)"},{id:"c",label:"lost(100)"},{id:"d",label:"CashBox"},{id:"e",label:"undefined"}],arrows:[{id:"f",label:"this",from:"a",to:"d"},{id:"g",label:"this",from:"b",to:"d"},{id:"h",label:"this",from:"c",to:"e"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"b",x:0,y:1},{id:"c",x:0,y:2},{id:"d",x:1,y:0},{id:"e",x:1,y:2}]}},values:{d:"true",e:"TypeError"},check:{question:{en:"A new box with 500. Somebody writes `const other = box`, and then `other.take(100)`. What does `box.total()` say?",es:"Una caja nueva con 500. Alguien escribe `const other = box` y después `other.take(100)`. ¿Qué dice `box.total()`?"},options:[{text:{en:"500",es:"500"},correct:!1,feedback:{en:"Nothing has been copied here. There's still only one box, and now it has two names.",es:"Aquí no se ha copiado nada. Sigue habiendo una sola caja, y ahora tiene dos nombres."}},{text:{en:"400",es:"400"},correct:!0,feedback:{en:"Right. One box, two names. Whatever you do under one name, you see under the other.",es:"Eso es. Una caja, dos nombres. Lo que haces con un nombre se ve con el otro."}},{text:{en:"An error",es:"Un error"},correct:!1,feedback:{en:"There's a dot, `other.take`, so `this` is fine.",es:"Hay un punto, `other.take`, así que `this` está bien."}}]}}},{heading:{en:"Never below zero, and why",es:"Nunca por debajo de cero, y por qué"},paragraphs:[{en:"The compiler checks the class against the interface, and it keeps outsiders away from `#cents`. But it doesn't notice the lost `this` in `const take = box.take`.",es:"El compilador compara la clase con la interfaz y mantiene a los de fuera lejos de `#cents`. Pero no nota el `this` perdido en `const take = box.take`."},{en:"The tests compare the class with our two little functions, lose the `this` on purpose, and read the list for the audit.",es:"Las pruebas comparan la clase con nuestras dos pequeñas funciones, pierden el `this` a propósito y leen la lista de la auditoría."},{en:"Can the amount ever go below 0? You know how that goes from lesson 36.1: a start, a step, and doors. Suppose the box begins with a whole number, 0 or more. `add` only takes something positive. `take` only takes away what's there. And are there any other doors? With a private field, there aren't. Here it's the language itself that builds the walls, and we don't need an agreement.",es:"¿Puede bajar el importe de 0 alguna vez? Ya sabes cómo va por la lección 36.1: un comienzo, un paso y puertas. Supón que la caja empieza con un número entero, 0 o más. `add` solo acepta algo positivo. `take` solo quita lo que hay. ¿Y hay más puertas? Con un campo privado, no. Aquí las paredes las levanta el propio lenguaje, y no necesitamos ningún acuerdo."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"In `pension-lab`, be a good guest in somebody else's class.",es:"En `pension-lab`, pórtate bien como invitado en la clase de otra persona."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/cash-box-simple.ts
export const add = (box: number, cents: number): number => (cents > 0 ? box + cents : box);

export const take = (box: number, cents: number): number =>
  cents > 0 && cents <= box ? box - cents : box;
`,language:"typescript",kind:"code",comment:{en:"The box as a number. If something isn't allowed, the same number comes back.",es:"La caja como número. Si algo no está permitido, vuelve el mismo número."}},{text:`// src/cash-box.ts
export interface Box {
  total(): number;
  add(cents: number): boolean;
  take(cents: number): boolean;
}

export class CashBox implements Box {
  #cents: number;

  constructor(start: number) {
    this.#cents = start;
  }

  total(): number {
    return this.#cents;
  }

  add(cents: number): boolean {
    if (!(cents > 0)) return false;
    this.#cents += cents;
    return true;
  }

  take(cents: number): boolean {
    if (!(cents > 0) || cents > this.#cents) return false;
    this.#cents -= cents;
    return true;
  }
}

export const audited =
  <A, B>(name: string, run: (value: A) => B, log: string[]) =>
  (value: A): B => {
    const result = run(value);
    log.push(\`\${name} \${value}: \${result}\`);
    return result;
  };
`,language:"typescript",kind:"code",comment:{en:"`total(): number` in the interface is a method. `!(cents > 0)` looks a bit roundabout, but it also turns away `NaN`, which is what you get when a calculation has gone wrong. And `audited` works for any function of one value.",es:"`total(): number` en la interfaz es un método. `!(cents > 0)` parece un rodeo, pero también rechaza `NaN`, que es lo que sale cuando un cálculo ha ido mal. Y `audited` sirve para cualquier función de un valor."}},{text:`// src/cash-box-checks.ts
import { CashBox, type Box } from './cash-box.js';

// @ts-expect-error the field is private.
export const read = (box: CashBox): number => box.#cents;

// @ts-expect-error the class has no method take.
export class Broken implements Box {
  total(): number {
    return 0;
  }
  add(): boolean {
    return true;
  }
}

// An object with the same methods is also a Box. It needs no class.
export const fixed: Box = { total: () => 7, add: () => false, take: () => false };
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose. `fixed` isn't made by any class, and it's a `Box` all the same: it has the right form, and that's all that TypeScript asks for.",es:"Dos errores a propósito. `fixed` no sale de ninguna clase y, aun así, es una `Box`: tiene la forma correcta, y eso es todo lo que pide TypeScript."}},{text:`// test/cash-box.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { add, take } from '../dist/cash-box-simple.js';
import { CashBox, audited } from '../dist/cash-box.js';

test('the class agrees with the two functions', () => {
  const box = new CashBox(500);
  assert.equal(box.add(200), true);
  assert.equal(box.take(600), true);
  assert.equal(box.total(), take(add(500, 200), 600));
  assert.equal(box.take(101), false);
  assert.equal(box.total(), 100);
});

test('two names can be one object', () => {
  const box = new CashBox(500);
  const other = box;
  other.take(100);
  assert.equal(box.total(), 400);
});

test('a method without its object fails', () => {
  const box = new CashBox(500);
  const lost = box.take;
  assert.throws(() => lost(100), TypeError);
  const kept = (cents) => box.take(cents);
  assert.equal(kept(100), true);
});

test('the audit has one line for each operation', () => {
  const box = new CashBox(500);
  const log = [];
  const takeWithLog = audited('take', (cents) => box.take(cents), log);
  takeWithLog(100);
  takeWithLog(900);
  assert.deepEqual(log, ['take 100: true', 'take 900: false']);
});
`,language:"javascript",kind:"code",comment:{en:"In the third test, `this` gets lost and is found again.",es:"En la tercera prueba, `this` se pierde y se vuelve a encontrar."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/cash-box.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},l=[{id:"M42.L1.P1",question:{en:"Two parts of a program share one `CashBox`. The first asks for `total()`. Then the second calls `take(300)`. Then the first goes on working with its number. What's wrong here? Could it happen with the two functions?",es:"Dos partes de un programa comparten una `CashBox`. La primera pregunta `total()`. Después la segunda llama a `take(300)`. Después la primera sigue trabajando con su número. ¿Qué falla aquí? ¿Podría pasar con las dos funciones?"},answer:{en:"The number is out of date, and the first part doesn't suspect a thing. With the functions, nobody can change anything behind your back: your number stays your number. But that has its price. Now the parts have to tell each other which number is the current one.",es:"El número está anticuado, y la primera parte no sospecha nada. Con las funciones, nadie puede cambiar nada a tus espaldas: tu número sigue siendo tu número. Pero tiene su precio. Ahora las partes tienen que decirse unas a otras cuál es el número actual."}},{id:"M42.L1.P2",question:{en:"Somebody replaces `#cents` with `private cents`. What's still guarded, and what isn't any more?",es:"Alguien cambia `#cents` por `private cents`. ¿Qué sigue vigilado y qué ya no?"},answer:{en:"The compiler still complains about `box.cents` outside the class. But when the program runs, it's a field like any other. Any JavaScript file can write to it, and so can TypeScript with `(box as any).cents = -5`. So our proof that it never goes below 0 no longer holds, because there's a new door.",es:"El compilador sigue protestando por `box.cents` fuera de la clase. Pero con el programa en marcha es un campo como cualquier otro. Cualquier archivo de JavaScript puede escribir en él, y también TypeScript con `(box as any).cents = -5`. Así que nuestra demostración de que nunca baja de 0 ya no vale, porque hay una puerta nueva."}},{id:"M42.L1.P3",question:{en:'A new fictional rule: "A special box also has a limit: it refuses money above the limit." Don\'t touch `CashBox`. Write a new class that has a `Box` inside.',es:"Una nueva regla ficticia: «Una caja especial tiene además un límite: rechaza el dinero por encima del límite». No toques `CashBox`. Escribe una clase nueva que tenga dentro una `Box`."},answer:{en:"`class LimitedBox implements Box { #box: Box; #limit: number; constructor(box: Box, limit: number) { this.#box = box; this.#limit = limit; } total(): number { return this.#box.total(); } add(cents: number): boolean { return this.total() + cents <= this.#limit && this.#box.add(cents); } take(cents: number): boolean { return this.#box.take(cents); } }`. A box in a box. It hands nearly everything on, and only asks one more question in `add`. No old file changes, and no old test. New ones are needed right at the limit, and one cent above it.",es:"`class LimitedBox implements Box { #box: Box; #limit: number; constructor(box: Box, limit: number) { this.#box = box; this.#limit = limit; } total(): number { return this.#box.total(); } add(cents: number): boolean { return this.total() + cents <= this.#limit && this.#box.add(cents); } take(cents: number): boolean { return this.#box.take(cents); } }`. Una caja dentro de otra. Lo pasa casi todo adelante y solo hace una pregunta más en `add`. No cambia ningún archivo antiguo ni ninguna prueba antigua. Hacen falta nuevas justo en el límite y un céntimo por encima."}}],h={schemaVersion:6,id:e,moduleId:"M42",title:a,concepts:t,prerequisites:o,version:n,provenance:s,objectives:r,sections:i,example:c,practice:l};export{t as concepts,h as default,c as example,e as id,d as moduleId,r as objectives,l as practice,o as prerequisites,s as provenance,u as schemaVersion,i as sections,a as title,n as version};
//# sourceMappingURL=m42.l1-BXwAAMSa.js.map
