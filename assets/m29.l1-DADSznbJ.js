const c=5,e="M29.L1",d="M29",a={en:"Give one formula many meanings",es:"Da muchos significados a una fórmula"},s=["C-F-ALGEBRAS"],t={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"present",evidence:"sections.2.figure cata-square"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},n={modules:["M28"],lessons:[]},o={minimum:"7.0.2",features:["generics","union-types"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-CTFP-F-ALGEBRAS",locator:"24 F-Algebras",supportedClaim:"An F-algebra has an endofunctor, an object and a morphism."},{sourceId:"SRC-CTFP-CATAMORPHISMS",locator:"24.4 Catamorphisms",supportedClaim:"The catamorphism changes an algebra into a function on the fixed point of the functor."}],adaptationDescription:"F-algebras and catamorphisms come from chapter 24 of Category Theory for Programmers. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},l=[{en:"Describe a single level of a formula and leave its parts open.",es:"Describir un solo nivel de una fórmula y dejar abiertas sus partes."},{en:"Write a calculation as an algebra, which only looks at one level.",es:"Escribir un cálculo como un álgebra, que solo mira un nivel."},{en:"Say when an ordinary recursive function is the better choice.",es:"Decir cuándo es mejor una función recursiva corriente."}],i=JSON.parse('[{"heading":{"en":"One formula, two readers","es":"Una fórmula, dos lectores"},"paragraphs":[{"en":"\\"How much do I get?\\" asks the member, and wants to hear a number. \\"How did you work that out?\\" asks the auditor, and wants to read something. Both are asking about the same formula. If they get different answers, you\'ve got a problem.","es":"«¿Cuánto cobro?», pregunta el miembro, y quiere oír un número. «¿Cómo han llegado a eso?», pregunta quien hace la auditoría, y quiere leer algo. Los dos preguntan por la misma fórmula. Si reciben respuestas distintas, tienes un problema."},{"en":"The rule (fictional): \\"The office writes the pension of each plan as a formula. A formula is an amount in cents, the salary, the sum of two formulas, or a percentage of a formula. Calculate the pension of a member. Also show the formula as a text for the auditor.\\"","es":"La regla (ficticia): «La oficina escribe la pensión de cada plan como una fórmula. Una fórmula es un importe en céntimos, el salario, la suma de dos fórmulas o un porcentaje de una fórmula. Calcula la pensión de un miembro. Muestra también la fórmula como texto para la auditoría»."},{"en":"Look: \\"the sum of two formulas\\". A formula may have formulas inside, just as a company had companies in lesson 21.1. And whenever we take a percentage, we drop any part of a cent.","es":"Fíjate: «la suma de dos fórmulas». Una fórmula puede llevar fórmulas dentro, igual que una empresa tenía empresas en la lección 21.1. Y siempre que tomamos un porcentaje, quitamos la parte de céntimo que sobre."}]},{"heading":{"en":"A function that calls itself","es":"Una función que se llama a sí misma"},"paragraphs":[{"en":"`simplePay(formula, salary)` has a `switch` with four cases, and for the inner formulas it calls itself. Anybody can read that. If you only need the payment, please write it like this and leave it alone.","es":"`simplePay(formula, salary)` tiene un `switch` con cuatro casos, y para las fórmulas de dentro se llama a sí misma. Eso lo puede leer cualquiera. Si solo necesitas el pago, por favor, escríbelo así y no lo toques."},{"en":"For the auditor\'s text you need a second function, for the next report a third. Each has the same four cases and calls itself in the same places. And if one of them forgets something, a bracket perhaps, the auditor reads a formula that isn\'t the one that was paid.","es":"Para el texto de la auditoría necesitas una segunda función, y para el siguiente informe, una tercera. Cada una tiene los mismos cuatro casos y se llama a sí misma en los mismos sitios. Y si una olvida algo, quizá un paréntesis, en la auditoría leen una fórmula que no es la que se ha pagado."}],"predict":{"question":{"en":"That\'s just what happens: the brackets are missing. The text says `50% of 50000 + 20% of salary`, but the formula meant 50% of the whole sum. The auditor calculates from the text. What do they get?","es":"Es justo lo que pasa: faltan los paréntesis. El texto dice `50% of 50000 + 20% of salary`, pero la fórmula quería decir el 50 % de toda la suma. En la auditoría calculan a partir del texto. ¿Qué les sale?"},"options":[{"text":{"en":"The same pension","es":"La misma pensión"},"correct":false,"feedback":{"en":"In the formula, both parts are halved. In the text, only the 50000 are.","es":"En la fórmula se reducen a la mitad las dos partes. En el texto, solo los 50000."}},{"text":{"en":"A larger one","es":"Una más grande"},"correct":true,"feedback":{"en":"Right. The second part isn\'t halved any more. The payment was correct all along, but the text describes another formula.","es":"Eso es. La segunda parte ya no se divide entre 2. El pago estaba bien desde el principio, pero el texto describe otra fórmula."}},{"text":{"en":"A smaller one","es":"Una más pequeña"},"correct":false,"feedback":{"en":"Look at the parts: one stays the same, and the other is now twice as large.","es":"Mira las partes: una se queda igual, y la otra es ahora el doble de grande."}}]}},{"heading":{"en":"One level, with holes in it","es":"Un nivel con huecos"},"paragraphs":[{"en":"Take a formula and cover up everything that\'s inside another formula. What you see then is a single level: \\"a sum of ▢ and ▢\\", or \\"20% of ▢\\". As a type that\'s `Level<R>`, where `R` stands for whatever is in the holes. You can change what\'s in the holes and leave the level as it is, with `mapLevel`. So `Level` is a functor, and you\'ve known about those since module 23.","es":"Toma una fórmula y tapa todo lo que esté dentro de otra fórmula. Lo que ves entonces es un solo nivel: «una suma de ▢ y ▢», o «el 20 % de ▢». Como tipo es `Level<R>`, donde `R` representa lo que haya en los huecos. Puedes cambiar lo que hay en los huecos y dejar el nivel como está, con `mapLevel`. Así que `Level` es un funtor, y de esos sabes desde el módulo 23."},{"en":"Now suppose that somebody has already worked out what goes in the holes, and it\'s numbers. Then what\'s left for you? Hardly anything: \\"a sum of 300 and 200\\" is 500. A function that does this, from one level with finished results to one result, is called an **algebra**. Look at `pay`: it doesn\'t call itself anywhere.","es":"Supón ahora que alguien ya ha calculado lo que va en los huecos, y que son números. ¿Qué te queda a ti? Casi nada: «una suma de 300 y 200» es 500. Una función que hace esto, de un nivel con resultados ya terminados a un solo resultado, se llama **álgebra**. Mira `pay`: no se llama a sí misma en ningún sitio."},{"en":"But somebody has to do the walking, and that\'s `cata`. It opens the formula, gets the results of the parts by calling itself, puts them into the holes and asks the algebra. It\'s called a **catamorphism**. The word is Greek, and the idea is the fold of module 21. The payment and the text are now two small algebras, and there\'s only one walk. So they can\'t disagree about where the parts are.","es":"Pero alguien tiene que hacer el recorrido, y eso es `cata`. Abre la fórmula, consigue los resultados de las partes llamándose a sí misma, los mete en los huecos y pregunta al álgebra. Se llama **catamorfismo**. La palabra es griega, y la idea es el pliegue del módulo 21. El pago y el texto son ahora dos álgebras pequeñas, y hay un solo recorrido. Así que no pueden discrepar sobre dónde están las partes."}],"statements":[{"kind":"definition","name":{"en":"Algebra","es":"Álgebra"},"formula":"algebra : Level<R> → R","meaning":{"en":"If you know the results of the parts, what\'s the result of this level?","es":"Si conoces los resultados de las partes, ¿cuál es el resultado de este nivel?"}},{"kind":"definition","name":{"en":"Catamorphism","es":"Catamorfismo"},"formula":"cata(algebra)(formula) = algebra(mapLevel(formula.level, cata(algebra)))","meaning":{"en":"First get the results of all the parts, then ask the algebra.","es":"Consigue primero los resultados de todas las partes y pregunta después al álgebra."}}],"figure":{"caption":{"en":"The salary is 3000000 cents. Path 1 opens one level, puts the results into the holes, and lets the algebra `pay` do the rest.","es":"El salario es de 3000000 céntimos. El camino 1 abre un nivel, mete los resultados en los huecos y deja el resto al álgebra `pay`."},"diagram":{"schemaVersion":1,"kind":"commutative-diagram","id":"cata-square","title":"One level at a time","objects":[{"id":"f","label":"Formula"},{"id":"l","label":"Level<Formula>"},{"id":"r","label":"number"},{"id":"lr","label":"Level<number>"}],"arrows":[{"id":"o","label":"level","from":"f","to":"l"},{"id":"m","label":"mapLevel(cata)","from":"l","to":"lr"},{"id":"a","label":"pay","from":"lr","to":"r"},{"id":"c","label":"cata","from":"f","to":"r"}],"equations":[{"id":"e1","statement":"cata = pay ∘ mapLevel(cata) ∘ level","left":["o","m","a"],"right":["c"]}],"layout":{"nodes":[{"id":"f","x":0,"y":0},{"id":"l","x":1,"y":0},{"id":"r","x":0,"y":1},{"id":"lr","x":1,"y":1}]}},"values":{"f":"20% of salary","l":"20% of [salary]","lr":"20% of [3000000]","r":"600000"},"check":{"question":{"en":"Now you want the text for the auditor and not the payment. What do you exchange?","es":"Ahora quieres el texto para la auditoría, y no el pago. ¿Qué cambias?"},"options":[{"text":{"en":"The recursion in `cata`.","es":"La recursión de `cata`."},"correct":false,"feedback":{"en":"`cata` doesn\'t care what the results are. It works for every algebra.","es":"A `cata` le da igual qué sean los resultados. Sirve para cualquier álgebra."}},{"text":{"en":"The algebra: `show` in the place of `pay`.","es":"El álgebra: `show` en lugar de `pay`."},"correct":true,"feedback":{"en":"Right. The algebra says what one level means. How you get to the parts stays the same.","es":"Eso es. El álgebra dice qué significa un nivel. La manera de llegar a las partes no cambia."}}]},"after":{"values":{"lr":"20% of [salary]","r":"20% of salary"},"labels":{"a":"show","r":"string","lr":"Level<string>"},"statement":"cata = show ∘ mapLevel(cata) ∘ level"}}},{"heading":{"en":"You can\'t forget a part","es":"No puedes olvidar una parte"},"paragraphs":[{"en":"The compiler makes sure that each algebra has an answer for all four kinds of level. And here\'s something subtle: in an algebra, the parts already are numbers, or texts. You couldn\'t forget to work them out if you tried.","es":"El compilador se asegura de que cada álgebra tenga respuesta para las cuatro clases de nivel. Y hay un detalle sutil: en un álgebra, las partes ya son números, o textos. No podrías olvidarte de calcularlas ni queriendo."},{"en":"The tests try each kind of level and a formula with three levels, and compare the payment with `simplePay`.","es":"Las pruebas usan cada clase de nivel y una fórmula de tres niveles, y comparan el pago con `simplePay`."},{"en":"Are the two really always the same? Climb up the formula, as we did with the companies. For an amount and for the salary, both simply read the same value. Now take a sum or a percentage, and suppose that both agree about the parts. Then they do the same calculation with the same numbers. So they agree about this level too, and the next, and all the way up.","es":"¿De verdad son siempre iguales? Sube por la fórmula, como hicimos con las empresas. Con un importe y con el salario, las dos leen simplemente el mismo valor. Toma ahora una suma o un porcentaje y supón que las dos coinciden en las partes. Entonces hacen el mismo cálculo con los mismos números. Así que coinciden también en este nivel, y en el siguiente, y así hasta arriba."}],"evidence":["compiler","tests","proof"]}]'),u={intro:{en:"In `pension-lab`, give one formula two meanings.",es:"En `pension-lab`, dale dos significados a una misma fórmula."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/formula-simple.ts
export type Level<R> =
  | { readonly kind: 'amount'; readonly cents: number }
  | { readonly kind: 'salary' }
  | { readonly kind: 'sum'; readonly left: R; readonly right: R }
  | { readonly kind: 'percent'; readonly rate: number; readonly of: R };

export interface Formula {
  readonly level: Level<Formula>;
}

export function simplePay(formula: Formula, salary: number): number {
  const level = formula.level;
  switch (level.kind) {
    case 'amount':
      return level.cents;
    case 'salary':
      return salary;
    case 'sum':
      return simplePay(level.left, salary) + simplePay(level.right, salary);
    case 'percent':
      return Math.floor((simplePay(level.of, salary) * level.rate) / 100);
  }
}
`,language:"typescript",kind:"code",comment:{en:"At the top is `Level<R>`, the level with the holes. In a `Formula`, there are formulas in the holes again.",es:"Arriba está `Level<R>`, el nivel con los huecos. En una `Formula`, en los huecos hay otra vez fórmulas."}},{text:`// src/formula.ts
import type { Formula, Level } from './formula-simple.js';

export function mapLevel<A, B>(level: Level<A>, f: (part: A) => B): Level<B> {
  switch (level.kind) {
    case 'amount':
    case 'salary':
      return level;
    case 'sum':
      return { kind: 'sum', left: f(level.left), right: f(level.right) };
    case 'percent':
      return { kind: 'percent', rate: level.rate, of: f(level.of) };
  }
}

export const cata =
  <R>(algebra: (level: Level<R>) => R) =>
  (formula: Formula): R =>
    algebra(mapLevel(formula.level, cata(algebra)));

export const pay = (salary: number) => (level: Level<number>): number => {
  switch (level.kind) {
    case 'amount':
      return level.cents;
    case 'salary':
      return salary;
    case 'sum':
      return level.left + level.right;
    case 'percent':
      return Math.floor((level.of * level.rate) / 100);
  }
};

export const show = (level: Level<string>): string => {
  switch (level.kind) {
    case 'amount':
      return \`\${level.cents}\`;
    case 'salary':
      return 'salary';
    case 'sum':
      return \`(\${level.left} + \${level.right})\`;
    case 'percent':
      return \`\${level.rate}% of \${level.of}\`;
  }
};

const make = (level: Level<Formula>): Formula => ({ level });
export const amount = (cents: number) => make({ kind: 'amount', cents });
export const salary = make({ kind: 'salary' });
export const sum = (left: Formula, right: Formula) => make({ kind: 'sum', left, right });
export const percent = (rate: number, of: Formula) => make({ kind: 'percent', rate, of });
`,language:"typescript",kind:"code",comment:{en:"Look for the recursion: it's in `cata`, and nowhere else. The last lines are only there so that you can write formulas comfortably.",es:"Busca la recursión: está en `cata`, y en ningún otro sitio. Las últimas líneas solo están para que puedas escribir fórmulas con comodidad."}},{text:`// src/formula-checks.ts
import { cata, pay, show } from './formula.js';
import type { Formula, Level } from './formula-simple.js';

// @ts-expect-error the text algebra gives a text.
export const wrongResult = (formula: Formula): number => cata(show)(formula);

// @ts-expect-error an algebra must handle percent.
export const partial = (level: Level<number>): number => {
  if (level.kind === 'amount') return level.cents;
  if (level.kind === 'salary') return 0;
  if (level.kind === 'sum') return level.left + level.right;
};

export const yearly = (formula: Formula): number => cata(pay(3000000))(formula);
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose: a text where a number should be, and an algebra that has forgotten the percentage.",es:"Dos errores a propósito: un texto donde debería haber un número y un álgebra que ha olvidado el porcentaje."}},{text:`// test/formula.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simplePay } from '../dist/formula-simple.js';
import { amount, cata, pay, percent, salary, show, sum } from '../dist/formula.js';

const plan = sum(amount(50000), percent(20, salary));

test('the payment of each kind of level', () => {
  const run = cata(pay(3000000));
  assert.equal(run(amount(50000)), 50000);
  assert.equal(run(salary), 3000000);
  assert.equal(run(percent(20, salary)), 600000);
  assert.equal(run(plan), 650000);
});

test('the algebra agrees with the recursive function', () => {
  for (const formula of [amount(7), salary, plan, percent(50, plan)]) {
    assert.equal(cata(pay(2000001))(formula), simplePay(formula, 2000001));
  }
});

test('the auditor reads the same formula', () => {
  assert.equal(cata(show)(plan), '(50000 + 20% of salary)');
  assert.equal(cata(show)(percent(50, plan)), '50% of (50000 + 20% of salary)');
});
`,language:"javascript",kind:"code",comment:{en:"The last test reads the formula as the auditor does. The brackets are there.",es:"La última prueba lee la fórmula como lo haría la auditoría. Los paréntesis están."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/formula.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 3 tests pass.",es:"Ejecuta las pruebas. Pasan 3 pruebas."}}],notes:[]},m=[{id:"M29.L1.P1",question:{en:"You're writing the algebra for the text, and the level is a sum. What type does `level.left` have? And in `simplePay`?",es:"Estás escribiendo el álgebra del texto, y el nivel es una suma. ¿Qué tipo tiene `level.left`? ¿Y en `simplePay`?"},answer:{en:"In the algebra it's a `string`, a part that's already finished. In `simplePay` it's a `Formula`, so the function still has work to do and calls itself.",es:"En el álgebra es un `string`, una parte ya terminada. En `simplePay` es una `Formula`, así que a la función le queda trabajo y se llama a sí misma."}},{id:"M29.L1.P2",question:{en:"How many times does a formula use the salary? Write an algebra for this question. What does it say about `sum(salary, percent(20, salary))`?",es:"¿Cuántas veces usa una fórmula el salario? Escribe un álgebra para esta pregunta. ¿Qué dice de `sum(salary, percent(20, salary))`?"},answer:{en:"An amount says 0, and the salary says 1. A sum says `left + right`, and a percentage just passes on `of`. For this formula you get 2. Four short lines, and not a word about how to walk through the formula.",es:"Un importe dice 0, y el salario dice 1. Una suma dice `left + right`, y un porcentaje simplemente pasa `of`. Con esta fórmula obtienes 2. Cuatro líneas cortas, y ni una palabra sobre cómo recorrer la fórmula."}},{id:"M29.L1.P3",question:{en:'A new fictional rule: "A formula can also be the smaller of two formulas." You add this to the type. Where does the compiler send you? And which function with recursion do you have to change?',es:"Una nueva regla ficticia: «Una fórmula también puede ser la menor de dos fórmulas». Lo añades al tipo. ¿Adónde te manda el compilador? ¿Y qué función con recursión tienes que cambiar?"},answer:{en:"Once `Level` has `{ kind: 'min', left: R, right: R }`, you get TS2366 in `simplePay`, `mapLevel`, `pay` and `show`, because each of them has a case without an answer. In `pay`, it's `Math.min(level.left, level.right)`. You don't touch `cata`. The only function with recursion that has to change is the old `simplePay`.",es:"En cuanto `Level` tiene `{ kind: 'min', left: R, right: R }`, aparece TS2366 en `simplePay`, `mapLevel`, `pay` y `show`, porque a cada una le falta la respuesta de un caso. En `pay` es `Math.min(level.left, level.right)`. A `cata` no la tocas. La única función con recursión que tiene que cambiar es la vieja `simplePay`."}}],h={schemaVersion:5,id:e,moduleId:"M29",title:a,concepts:s,instructionalContract:t,prerequisites:n,version:o,provenance:r,objectives:l,sections:i,example:u,practice:m};export{s as concepts,h as default,u as example,e as id,t as instructionalContract,d as moduleId,l as objectives,m as practice,n as prerequisites,r as provenance,c as schemaVersion,i as sections,a as title,o as version};
//# sourceMappingURL=m29.l1-DADSznbJ.js.map
