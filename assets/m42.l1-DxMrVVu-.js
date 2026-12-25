const d=5,e="M42.L1",h="M42",t={en:"Work with a class",es:"Trabaja con una clase"},a=["C-CLASSES-DECORATORS"],s={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},n={modules:["M41"],lessons:[]},o={minimum:"7.0.2",features:["generics","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},i={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-TS-CLASSES",locator:"Classes",supportedClaim:"TypeScript supports the class keyword of ES2015."},{sourceId:"SRC-TS-CLASS-IMPLEMENTS",locator:"implements Clauses",supportedClaim:"An implements clause checks that a class satisfies an interface."},{sourceId:"SRC-TS-CLASS-PRIVATE",locator:"private",supportedClaim:"A private member is not visible, also from a subclass."},{sourceId:"SRC-TS-DECORATORS",locator:"Decorators",supportedClaim:"A decorator changes classes and their members in a way that you can use again."}],adaptationDescription:"The description of classes, implements, private and decorators comes from the TypeScript documentation. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Read a class as a state with functions.",es:"Leer una clase como un estado con funciones."},{en:"Say what `implements`, `private` and `#` check.",es:"Decir qué comprueban `implements`, `private` y `#`."},{en:"Use a class from functional code.",es:"Usar una clase desde código funcional."}],c=[{heading:{en:"A cash box that is not yours",es:"Una caja que no es tuya"},paragraphs:[{en:"Sometimes you do not select the style of the code. Another team did, and your work must fit with it.",es:"A veces no eliges el estilo del código. Lo eligió otro equipo, y tu trabajo debe encajar con él."},{en:'The rule (fictional): "A cash box has an amount in cents. A person can add money, and can take money if the box has sufficient money. The program must write each operation in a list for the audit."',es:"La regla (ficticia): «Una caja tiene un importe en céntimos. Una persona puede añadir dinero, y puede sacar dinero si la caja tiene dinero suficiente. El programa debe escribir cada operación en una lista para la auditoría»."},{en:"A library of another team gives the cash box as a class. You must use it, and not write it again.",es:"Una biblioteca de otro equipo da la caja como una clase. Debes usarla, y no escribirla otra vez."}]},{heading:{en:"A number and two functions",es:"Un número y dos funciones"},paragraphs:[{en:"Without a class, the box is a number, and two functions give a new number: `add(box, cents)` and `take(box, cents)`. For one value this is the simplest solution, and the old value stays.",es:"Sin una clase, la caja es un número, y dos funciones dan un número nuevo: `add(box, cents)` y `take(box, cents)`. Con un solo valor es la solución más simple, y el valor antiguo se conserva."},{en:"But much code in JavaScript uses classes. You must be able to read a class and to connect it to your functions.",es:"Pero mucho código en JavaScript usa clases. Debes poder leer una clase y conectarla con tus funciones."}],predict:{question:{en:"The simple box is a number: `const box = 500`. The program calls `take(box, 100)` two times and does not use the results. What is `box` now?",es:"La caja simple es un número: `const box = 500`. El programa llama dos veces a `take(box, 100)` y no usa los resultados. ¿Cuánto vale ahora `box`?"},options:[{text:{en:"300",es:"300"},correct:!1,feedback:{en:"`take` does not change the number. It gives a new one.",es:"`take` no cambia el número. Da uno nuevo."}},{text:{en:"400",es:"400"},correct:!1,feedback:{en:"Each call starts with 500 and gives 400, but nobody keeps that 400.",es:"Cada llamada empieza con 500 y da 400, pero nadie guarda ese 400."}},{text:{en:"500",es:"500"},correct:!0,feedback:{en:"The two results are lost. With functions, you must keep the new value. An object keeps it for you, and that is its advantage and its risk.",es:"Los dos resultados se pierden. Con funciones, debes guardar el valor nuevo. Un objeto lo guarda por ti, y esa es su ventaja y su riesgo."}}]}},{heading:{en:"A class",es:"Una clase"},paragraphs:[{en:"A class is a plan for objects. `new CashBox(500)` makes an object and calls the `constructor`. A method is a function that belongs to the object. In a method, `this` is the object before the dot of the call. The object changes: two calls of `box.total()` can give two results.",es:"Una clase es un plan para objetos. `new CashBox(500)` crea un objeto y llama al `constructor`. Un método es una función que pertenece al objeto. En un método, `this` es el objeto que está antes del punto de la llamada. El objeto cambia: dos llamadas a `box.total()` pueden dar dos resultados."},{en:"`implements Box` asks the compiler to check the class against an interface. `#cents` is a private field of JavaScript: code outside the class cannot read it, also at run time. The word `private` of TypeScript is only a check of the compiler.",es:"`implements Box` pide al compilador que compruebe la clase con una interfaz. `#cents` es un campo privado de JavaScript: el código de fuera de la clase no puede leerlo, tampoco durante la ejecución. La palabra `private` de TypeScript es solo una comprobación del compilador."},{en:"If you take a method out of the object, `const take = box.take`, the call `take(100)` has no `this` and fails. Write `(cents) => box.take(cents)`. To write each operation in a list, use a function that receives a function: `audited(name, run, log)`. A decorator is a special syntax for the same idea on classes. This course does not need it.",es:"Si sacas un método del objeto, `const take = box.take`, la llamada `take(100)` no tiene `this` y falla. Escribe `(cents) => box.take(cents)`. Para escribir cada operación en una lista, usa una función que recibe una función: `audited(name, run, log)`. Un decorador es una sintaxis especial para la misma idea en las clases. Este curso no la necesita."}],figure:{caption:{en:"In a method, `this` is the object before the dot of the call. The function `kept` is `(c) => box.take(c)`, so it still has the dot. The function `lost` is `box.take` alone, so `this` is `undefined`.",es:"En un método, `this` es el objeto que está antes del punto de la llamada. La función `kept` es `(c) => box.take(c)`, así que tiene todavía el punto. La función `lost` es solo `box.take`, así que `this` es `undefined`."},diagram:{schemaVersion:1,kind:"directed-graph",id:"where-this-goes",title:"Where does this go?",objects:[{id:"a",label:"box.take(100)"},{id:"b",label:"kept(100)"},{id:"c",label:"lost(100)"},{id:"d",label:"CashBox"},{id:"e",label:"undefined"}],arrows:[{id:"f",label:"this",from:"a",to:"d"},{id:"g",label:"this",from:"b",to:"d"},{id:"h",label:"this",from:"c",to:"e"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"b",x:0,y:1},{id:"c",x:0,y:2},{id:"d",x:1,y:0},{id:"e",x:1,y:2}]}},values:{d:"true",e:"TypeError"},check:{question:{en:"A new box starts with 500. The program writes `const other = box` and then calls `other.take(100)`. What does `box.total()` give?",es:"Una caja nueva empieza con 500. El programa escribe `const other = box` y después llama a `other.take(100)`. ¿Qué da `box.total()`?"},options:[{text:{en:"500",es:"500"},correct:!1,feedback:{en:"`const other = box` does not copy the object. It gives a second name to it.",es:"`const other = box` no copia el objeto. Le da un segundo nombre."}},{text:{en:"400",es:"400"},correct:!0,feedback:{en:"The two names are one object, so `this` is the same box. A change through one name is visible through the other.",es:"Los dos nombres son un solo objeto, así que `this` es la misma caja. Un cambio con un nombre se ve con el otro."}},{text:{en:"An error",es:"Un error"},correct:!1,feedback:{en:"The call has a dot, `other.take`, so `this` is an object.",es:"La llamada tiene un punto, `other.take`, así que `this` es un objeto."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks the interface and the private field. It does not find the lost `this` in `const take = box.take`.",es:"El compilador comprueba la interfaz y el campo privado. No encuentra el `this` perdido en `const take = box.take`."},{en:"The tests sample the class, the lost `this` and the list of the audit. They compare the class with the two functions.",es:"Las pruebas muestrean la clase, el `this` perdido y la lista de la auditoría. Comparan la clase con las dos funciones."},{en:"A proof that the amount never goes under 0, if the start is a whole number from 0: only the methods of the class can write `#cents`. `add` accepts only a positive number. `take` subtracts only when the amount is sufficient. So the argument of lesson 36.1 is correct for this class, and here the private field closes the doors.",es:"Una demostración de que el importe nunca baja de 0, si el inicio es un número entero desde 0: solo los métodos de la clase pueden escribir `#cents`. `add` acepta solo un número positivo. `take` resta solo cuando el importe es suficiente. Por eso el argumento de la lección 36.1 es correcto para esta clase, y aquí el campo privado cierra las puertas."}],evidence:["compiler","tests","proof"]}],l={intro:{en:"Continue in pension-lab. Compare two functions with a class, and connect the class to functions.",es:"Continúa en pension-lab. Compara dos funciones con una clase y conecta la clase con funciones."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/cash-box-simple.ts
export const add = (box: number, cents: number): number => (cents > 0 ? box + cents : box);

export const take = (box: number, cents: number): number =>
  cents > 0 && cents <= box ? box - cents : box;
`,language:"typescript",kind:"code",comment:{en:"Each function gives the new amount. A wrong operation changes nothing.",es:"Cada función da el importe nuevo. Una operación incorrecta no cambia nada."}},{text:`// src/cash-box.ts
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
`,language:"typescript",kind:"code",comment:{en:"`total(): number` in an interface is a method. `!(cents > 0)` also refuses `NaN`, the value of a wrong calculation with numbers. `audited` adds the line of the audit to any function of one value.",es:"`total(): number` en una interfaz es un método. `!(cents > 0)` también rechaza `NaN`, el valor de un cálculo incorrecto con números. `audited` añade la línea de la auditoría a cualquier función de un valor."}},{text:`// src/cash-box-checks.ts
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
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors. `fixed` shows that an interface asks only for the form.",es:"Las dos líneas marcadas son errores esperados. `fixed` muestra que una interfaz pide solo la forma."}},{text:`// test/cash-box.test.js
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
`,language:"javascript",kind:"code",comment:{en:"The third test shows the lost `this`.",es:"La tercera prueba muestra el `this` perdido."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/cash-box.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},u=[{id:"M42.L1.P1",question:{en:"Two parts of a program have the same `CashBox` object. Part 1 reads `total()`, part 2 calls `take(300)`, and then part 1 uses its number. What is the problem? Does it occur with the two functions?",es:"Dos partes de un programa tienen el mismo objeto `CashBox`. La parte 1 lee `total()`, la parte 2 llama a `take(300)`, y después la parte 1 usa su número. ¿Cuál es el problema? ¿Ocurre con las dos funciones?"},answer:{en:"The number of part 1 is old, because the object changed. With the functions each part has its own number, and `take` gives a new one. The old number does not change, but then the parts must tell each other which number is the current one.",es:"El número de la parte 1 es antiguo, porque el objeto cambió. Con las funciones cada parte tiene su propio número, y `take` da uno nuevo. El número antiguo no cambia, pero entonces las partes deben decirse cuál es el número actual."}},{id:"M42.L1.P2",question:{en:"Change `#cents` to `private cents`. Which checks stay, and which one do you lose?",es:"Cambia `#cents` por `private cents`. ¿Qué comprobaciones quedan y cuál pierdes?"},answer:{en:"The compiler still reports `box.cents` outside the class. But at run time the field is a normal field: a JavaScript file, or TypeScript code with `(box as any).cents = -5`, can change it. So the proof of the amount from 0 no longer holds for the full program.",es:"El compilador todavía informa de `box.cents` fuera de la clase. Pero durante la ejecución el campo es un campo normal: un archivo JavaScript, o código TypeScript con `(box as any).cents = -5`, puede cambiarlo. Por eso la demostración del importe desde 0 ya no es válida para el programa completo."}},{id:"M42.L1.P3",question:{en:'New fictional rule: "A special box also has a limit: it refuses money above the limit." Write it as a new class that uses a `Box`, and not as a change of `CashBox`.',es:"Regla ficticia nueva: «Una caja especial tiene también un límite: rechaza el dinero por encima del límite». Escríbela como una clase nueva que usa una `Box`, y no como un cambio de `CashBox`."},answer:{en:"`class LimitedBox implements Box { #box: Box; #limit: number; constructor(box: Box, limit: number) { this.#box = box; this.#limit = limit; } total(): number { return this.#box.total(); } add(cents: number): boolean { return this.total() + cents <= this.#limit && this.#box.add(cents); } take(cents: number): boolean { return this.#box.take(cents); } }`. No old file and no old test changes. Add tests at the limit and 1 cent above it. This is composition: one object contains another.",es:"`class LimitedBox implements Box { #box: Box; #limit: number; constructor(box: Box, limit: number) { this.#box = box; this.#limit = limit; } total(): number { return this.#box.total(); } add(cents: number): boolean { return this.total() + cents <= this.#limit && this.#box.add(cents); } take(cents: number): boolean { return this.#box.take(cents); } }`. Ningún archivo antiguo y ninguna prueba antigua cambian. Añade pruebas en el límite y 1 céntimo por encima. Esto es composición: un objeto contiene otro."}}],m={schemaVersion:5,id:e,moduleId:"M42",title:t,concepts:a,instructionalContract:s,prerequisites:n,version:o,provenance:i,objectives:r,sections:c,example:l,practice:u};export{a as concepts,m as default,l as example,e as id,s as instructionalContract,h as moduleId,r as objectives,u as practice,n as prerequisites,i as provenance,d as schemaVersion,c as sections,t as title,o as version};
//# sourceMappingURL=m42.l1-DxMrVVu-.js.map
