const m=5,e="M29.L1",p="M29",a={en:"Give one formula many meanings",es:"Da muchos significados a una fórmula"},n=["C-F-ALGEBRAS"],t={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"present",evidence:"sections.2.figure cata-square"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M28"],lessons:[]},r={minimum:"7.0.2",features:["generics","union-types"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},l={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-CTFP-F-ALGEBRAS",locator:"24 F-Algebras",supportedClaim:"An F-algebra has an endofunctor, an object and a morphism."},{sourceId:"SRC-CTFP-CATAMORPHISMS",locator:"24.4 Catamorphisms",supportedClaim:"The catamorphism changes an algebra into a function on the fixed point of the functor."}],adaptationDescription:"F-algebras and catamorphisms come from chapter 24 of Category Theory for Programmers. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},o=[{en:"Describe one level of a formula with a type variable in the place of the parts.",es:"Describir un nivel de una fórmula con una variable de tipo en el lugar de las partes."},{en:"Write a calculation as an algebra for one level.",es:"Escribir un cálculo como un álgebra de un nivel."},{en:"Say when normal recursion is better.",es:"Decir cuándo es mejor la recursión normal."}],i=[{heading:{en:"One formula, two readers",es:"Una fórmula, dos lectores"},paragraphs:[{en:"The member wants a number. The auditor wants to read how you got it. The two of them ask about the same formula.",es:"El miembro quiere un número. La persona que audita quiere leer cómo lo obtuviste. Los dos preguntan por la misma fórmula."},{en:'The rule (fictional): "The office writes the pension of each plan as a formula. A formula is an amount in cents, the salary, the sum of two formulas, or a percentage of a formula. Calculate the pension of a member. Also show the formula as a text for the auditor."',es:"La regla (ficticia): «La oficina escribe la pensión de cada plan como una fórmula. Una fórmula es un importe en céntimos, el salario, la suma de dos fórmulas, o un porcentaje de una fórmula. Calcula la pensión de un miembro. Muestra también la fórmula como texto para el auditor»."},{en:"A part of a cent is removed at each percentage.",es:"En cada porcentaje se elimina la parte de un céntimo."}]},{heading:{en:"One recursive function",es:"Una función recursiva"},paragraphs:[{en:"The simple solution is one recursive function with a `switch`: `simplePay(formula, salary)`. For one calculation it is the best solution. Everybody can read it.",es:"La solución simple es una función recursiva con un `switch`: `simplePay(formula, salary)`. Con un solo cálculo es la mejor solución. Todas las personas pueden leerla."},{en:"The text for the auditor needs a second recursive function, and a third report needs a third one. Each function calls itself in the same places. If one forgets a part, the auditor sees a formula that is different from the payment.",es:"El texto del auditor necesita una segunda función recursiva, y un tercer informe necesita una tercera. Cada función se llama a sí misma en los mismos lugares. Si una olvida una parte, el auditor ve una fórmula distinta del pago."}],predict:{question:{en:"The function for the auditor forgets the parentheses. It writes `50% of 50000 + 20% of salary`, but the formula is 50% of the sum. The auditor calculates from the text. What does the auditor get?",es:"La función para el auditor olvida los paréntesis. Escribe `50% of 50000 + 20% of salary`, pero la fórmula es el 50% de la suma. El auditor calcula a partir del texto. ¿Qué obtiene?"},options:[{text:{en:"The same pension",es:"La misma pensión"},correct:!1,feedback:{en:"In the formula, the 50% applies to the two parts. In the text, it applies only to 50000.",es:"En la fórmula, el 50% se aplica a las dos partes. En el texto, se aplica solo a 50000."}},{text:{en:"A larger pension",es:"Una pensión mayor"},correct:!0,feedback:{en:"The second part is not divided by 2 any more. The payment is correct, but the text describes a different formula.",es:"La segunda parte ya no se divide por 2. El pago es correcto, pero el texto describe una fórmula distinta."}},{text:{en:"A smaller pension",es:"Una pensión menor"},correct:!1,feedback:{en:"One part stays the same, and the other part is two times as large.",es:"Una parte queda igual, y la otra parte es el doble de grande."}}]}},{heading:{en:"Algebra and catamorphism",es:"Álgebra y catamorfismo"},paragraphs:[{en:"Take the type of a formula, and put a type variable `R` in the place of each inner formula. The result is `Level<R>`: one level only. `mapLevel` changes the parts and keeps the level. So `Level` is a functor (module 23).",es:"Toma el tipo de una fórmula y pon una variable de tipo `R` en el lugar de cada fórmula interior. El resultado es `Level<R>`: un solo nivel. `mapLevel` cambia las partes y conserva el nivel. Por eso `Level` es un funtor (módulo 23)."},{en:"An algebra receives one level whose parts are already results, and gives the result of this level. It has no recursion.",es:"Un álgebra recibe un nivel cuyas partes son ya resultados, y da el resultado de ese nivel. No tiene recursión."},{en:"A formula contains levels in levels: `interface Formula { level: Level<Formula> }`. This is the fixed point of `Level`. The function `cata` contains the only recursion: first the results of the parts, and then the algebra. The payment and the text are two algebras for the same `cata`.",es:"Una fórmula contiene niveles dentro de niveles: `interface Formula { level: Level<Formula> }`. Es el punto fijo de `Level`. La función `cata` contiene la única recursión: primero los resultados de las partes, y después el álgebra. El pago y el texto son dos álgebras del mismo `cata`."}],statements:[{kind:"definition",name:{en:"Algebra",es:"Álgebra"},formula:"algebra : Level<R> → R",meaning:{en:"The result of one level, when the results of its parts are known.",es:"El resultado de un nivel, cuando se conocen los resultados de sus partes."}},{kind:"definition",name:{en:"Catamorphism",es:"Catamorfismo"},formula:"cata(algebra)(formula) = algebra(mapLevel(formula.level, cata(algebra)))",meaning:{en:"First the results of the parts, and then the algebra.",es:"Primero los resultados de las partes, y después el álgebra."}}],figure:{caption:{en:"A salary of 3000000 cents. Path 1 opens one level, gets the results of the parts, and then the algebra `pay` calculates this level.",es:"Un salario de 3000000 céntimos. El camino 1 abre un nivel, obtiene los resultados de las partes, y después el álgebra `pay` calcula este nivel."},diagram:{schemaVersion:1,kind:"commutative-diagram",id:"cata-square",title:"One level at a time",objects:[{id:"f",label:"Formula"},{id:"l",label:"Level<Formula>"},{id:"r",label:"number"},{id:"lr",label:"Level<number>"}],arrows:[{id:"o",label:"level",from:"f",to:"l"},{id:"m",label:"mapLevel(cata)",from:"l",to:"lr"},{id:"a",label:"pay",from:"lr",to:"r"},{id:"c",label:"cata",from:"f",to:"r"}],equations:[{id:"e1",statement:"cata = pay ∘ mapLevel(cata) ∘ level",left:["o","m","a"],right:["c"]}],layout:{nodes:[{id:"f",x:0,y:0},{id:"l",x:1,y:0},{id:"r",x:0,y:1},{id:"lr",x:1,y:1}]}},values:{f:"20% of salary",l:"20% of [salary]",lr:"20% of [3000000]",r:"600000"},check:{question:{en:"You want text in the place of a payment. What do you change?",es:"Quieres un texto en lugar de un pago. ¿Qué cambias?"},options:[{text:{en:"The recursion in `cata`.",es:"La recursión de `cata`."},correct:!1,feedback:{en:"`cata` works for each algebra. It stays the same.",es:"`cata` funciona con cada álgebra. Sigue igual."}},{text:{en:"The algebra: `show` in the place of `pay`.",es:"El álgebra: `show` en lugar de `pay`."},correct:!0,feedback:{en:"The algebra says what one level means. The recursion does not change.",es:"El álgebra dice qué significa un nivel. La recursión no cambia."}}]},after:{values:{lr:"20% of [salary]",r:"20% of salary"},labels:{a:"show",r:"string",lr:"Level<string>"},statement:"cata = show ∘ mapLevel(cata) ∘ level"}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that each algebra handles the four kinds of level. In an algebra, the parts have the type `number` or `string`, so you cannot forget to calculate them.",es:"El compilador comprueba que cada álgebra trate las cuatro clases de nivel. En un álgebra, las partes tienen el tipo `number` o `string`, así que no puedes olvidar calcularlas."},{en:"The tests sample each kind of level and one formula with three levels. They compare the payment with the simple solution.",es:"Las pruebas muestrean cada clase de nivel y una fórmula con tres niveles. Comparan el pago con la solución simple."},{en:"The proof that `cata(pay)` is equal to `simplePay` is an induction on the formula. For an amount or the salary, the two functions read the same value. For a sum or a percentage, assume that the two agree on the parts. Then they do the same operation on equal numbers.",es:"La demostración de que `cata(pay)` es igual a `simplePay` es una inducción sobre la fórmula. En un importe o en el salario, las dos funciones leen el mismo valor. En una suma o un porcentaje, supón que las dos coinciden en las partes. Entonces hacen la misma operación con números iguales."}],evidence:["compiler","tests","proof"]}],u={intro:{en:"Continue in pension-lab. Compare a recursive function with an algebra.",es:"Continúa en pension-lab. Compara una función recursiva con un álgebra."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/formula-simple.ts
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
`,language:"typescript",kind:"code",comment:{en:"The function calls itself for each inner formula.",es:"La función se llama a sí misma en cada fórmula interior."}},{text:`// src/formula.ts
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
`,language:"typescript",kind:"code",comment:{en:"Only `cata` is recursive. The last lines make formulas.",es:"Solo `cata` es recursiva. Las últimas líneas crean fórmulas."}},{text:`// src/formula-checks.ts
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
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors.",es:"Las dos líneas marcadas son errores esperados."}},{text:`// test/formula.test.js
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
`,language:"javascript",kind:"code",comment:{en:"The same formula gives a number and a text.",es:"La misma fórmula da un número y un texto."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/formula.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 3 tests pass.",es:"Ejecuta las pruebas. Pasan 3 pruebas."}}],notes:[]},c=[{id:"M29.L1.P1",question:{en:"In an algebra for the text, what is the type of `level.left` when the level is a sum? What is it in `simplePay`?",es:"En el álgebra del texto, ¿cuál es el tipo de `level.left` cuando el nivel es una suma? ¿Cuál es en `simplePay`?"},answer:{en:"In the algebra it is `string`: the part is already a result. In `simplePay` it is `Formula`, so the function must call itself.",es:"En el álgebra es `string`: la parte es ya un resultado. En `simplePay` es `Formula`, así que la función debe llamarse a sí misma."}},{id:"M29.L1.P2",question:{en:"Write an algebra that counts the places where the salary is used. What is the result for `sum(salary, percent(20, salary))`?",es:"Escribe un álgebra que cuente los lugares donde se usa el salario. ¿Cuál es el resultado de `sum(salary, percent(20, salary))`?"},answer:{en:"An amount gives 0, the salary gives 1, a sum gives `left + right`, and a percentage gives `of`. The result is 2.",es:"Un importe da 0, el salario da 1, una suma da `left + right`, y un porcentaje da `of`. El resultado es 2."}},{id:"M29.L1.P3",question:{en:'New fictional rule: "A formula can also be the smaller of two formulas." Which places does the compiler show you? Which function has recursion that you must change?',es:"Regla ficticia nueva: «Una fórmula puede ser también la menor de dos fórmulas». ¿Qué lugares te muestra el compilador? ¿Qué función con recursión debes cambiar?"},answer:{en:"Add `{ kind: 'min', left: R, right: R }` to `Level`. The compiler reports TS2366 in `simplePay`, `mapLevel`, `pay` and `show`. In `pay` the new case is `Math.min(level.left, level.right)`. `cata` does not change. Of the functions with recursion, only `simplePay` changes.",es:"Añade `{ kind: 'min', left: R, right: R }` a `Level`. El compilador informa de TS2366 en `simplePay`, `mapLevel`, `pay` y `show`. En `pay` el caso nuevo es `Math.min(level.left, level.right)`. `cata` no cambia. De las funciones con recursión, solo cambia `simplePay`."}}],d={schemaVersion:5,id:e,moduleId:"M29",title:a,concepts:n,instructionalContract:t,prerequisites:s,version:r,provenance:l,objectives:o,sections:i,example:u,practice:c};export{n as concepts,d as default,u as example,e as id,t as instructionalContract,p as moduleId,o as objectives,c as practice,s as prerequisites,l as provenance,m as schemaVersion,i as sections,a as title,r as version};
//# sourceMappingURL=m29.l1-0AHaqfWo.js.map
