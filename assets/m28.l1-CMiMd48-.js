const m=5,e="M28.L1",u="M28",a={en:"Separate the walk from the calculation",es:"Separa el recorrido del cálculo"},o=["C-FOLDABLE"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M27"],lessons:[]},t={minimum:"7.0.2",features:["generics","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-FOLD-OVERVIEW",locator:"Fold (higher-order function)",supportedClaim:"A fold analyzes a recursive data structure and combines its parts with a given operation."},{sourceId:"SRC-WIKI-FOLD-ORDER",locator:"On lists",supportedClaim:"A fold on a list can combine from the first element or from the last element."}],adaptationDescription:"The definition of a fold and its two directions on a list come from the article on folds. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Write one walk for a structure and use it with many monoids.",es:"Escribir un recorrido de una estructura y usarlo con muchos monoides."},{en:"Compose the walks of two structures.",es:"Componer los recorridos de dos estructuras."},{en:"Say when the order of the elements changes the result.",es:"Decir cuándo el orden de los elementos cambia el resultado."}],l=[{heading:{en:"Three questions for one archive",es:"Tres preguntas para un archivo"},paragraphs:[{en:"You go through a full archive to find a sum. Then somebody asks for the number of payments. Must you go again?",es:"Recorres un archivo completo para hallar una suma. Después alguien pide el número de pagos. ¿Debes recorrerlo otra vez?"},{en:'The rule (fictional): "The archive has a list of years. Each year has a list of payments in cents. Show the sum of all the payments, the number of payments and the largest payment. If there are no payments, the largest is 0."',es:"La regla (ficticia): «El archivo tiene una lista de años. Cada año tiene una lista de pagos en céntimos. Muestra la suma de todos los pagos, el número de pagos y el pago más grande. Si no hay pagos, el más grande es 0»."},{en:"There are three calculations, and the walk over the archive is the same for all three.",es:"Hay tres cálculos, y el recorrido del archivo es el mismo en los tres."}]},{heading:{en:"Two loops, three variables",es:"Dos bucles, tres variables"},paragraphs:[{en:"The simple solution writes two nested loops and keeps three variables. For one report it is fast and clear.",es:"La solución simple escribe dos bucles, uno dentro del otro, y guarda tres variables. Con un solo informe es rápida y clara."},{en:"If the archive later also has months, each report needs a third loop. If a new calculation comes, you write the two loops again.",es:"Si más tarde el archivo tiene también meses, cada informe necesita un tercer bucle. Si llega un cálculo nuevo, escribes otra vez los dos bucles."}],predict:{question:{en:"The archive has three years with the payments `[500, 700]`, `[]` and `[900]`. Which number of payments does the report show?",es:"El archivo tiene tres años con los pagos `[500, 700]`, `[]` y `[900]`. ¿Qué número de pagos muestra el informe?"},options:[{text:{en:"3",es:"3"},correct:!0,feedback:{en:"The inner loop does not run for the empty year, so that year adds nothing.",es:"El bucle interior no se ejecuta en el año vacío, así que ese año no añade nada."}},{text:{en:"4",es:"4"},correct:!1,feedback:{en:"An empty year is a year, but it has no payment to count.",es:"Un año vacío es un año, pero no tiene ningún pago que contar."}}]}},{heading:{en:"Foldable",es:"Foldable"},paragraphs:[{en:"A `Fold<S, A>` is a walk: it visits each `A` in a structure `S`. It receives a monoid (an empty value and an associative operation, module 22) and a function from `A` to the monoid. It gives one combined value.",es:"Un `Fold<S, A>` es un recorrido: visita cada `A` en una estructura `S`. Recibe un monoide (un valor vacío y una operación asociativa, módulo 22) y una función de `A` al monoide. Da un valor combinado."},{en:"Two walks compose. `inside(years, payments)` first visits each year and then each payment in the year. You write one small walk for each level.",es:"Dos recorridos se componen. `inside(years, payments)` visita primero cada año y después cada pago del año. Escribes un recorrido pequeño para cada nivel."},{en:"Now a report is only a monoid. The sum uses `+` and 0. The number of payments uses the same monoid with the function `() => 1`. The largest uses `Math.max` and 0, because no payment is negative.",es:"Ahora un informe es solo un monoide. La suma usa `+` y 0. El número de pagos usa el mismo monoide con la función `() => 1`. El más grande usa `Math.max` y 0, porque ningún pago es negativo."}],figure:{caption:{en:"Path 1 puts all the payments in one list and adds them. Path 2 adds each year, and then adds the years. The empty year gives 0, the empty value of the monoid.",es:"El camino 1 pone todos los pagos en una lista y los suma. El camino 2 suma cada año y después suma los años. El año vacío da 0, el valor vacío del monoide."},diagram:{schemaVersion:1,kind:"commutative-diagram",id:"two-level-fold",title:"Two levels and one flat list",objects:[{id:"a",label:"Year[]"},{id:"l",label:"number[]"},{id:"y",label:"number[]"},{id:"n",label:"number"}],arrows:[{id:"f",label:"flat",from:"a",to:"l"},{id:"g",label:"sum",from:"l",to:"n"},{id:"h",label:"map(sum)",from:"a",to:"y"},{id:"k",label:"sum",from:"y",to:"n"}],equations:[{id:"e1",statement:"sum ∘ flat = sum ∘ map(sum)",left:["f","g"],right:["h","k"]}],layout:{nodes:[{id:"a",x:0,y:0},{id:"l",x:1,y:0},{id:"y",x:0,y:1},{id:"n",x:1,y:1}]}},values:{a:"[500, 700], [], [900]",l:"500, 700, 900",y:"1200, 0, 900",n:"2100"},unit:{en:"Payments in cents.",es:"Pagos en céntimos."},money:["a","l","y","n"],check:{question:{en:"You use the monoid `largest` in place of `sum` at the two levels. What does path 2 give?",es:"Usas el monoide `largest` en lugar de `sum` en los dos niveles. ¿Qué da el camino 2?"},options:[{text:{en:"900",es:"900"},correct:!0,feedback:{en:"The years give 700, 0 and 900, and the largest of these is 900. Path 1 gives the same.",es:"Los años dan 700, 0 y 900, y el más grande es 900. El camino 1 da lo mismo."}},{text:{en:"1200",es:"1200"},correct:!1,feedback:{en:"This is the largest sum of a year. It uses `sum` in the years and `largest` after it, so these are two different monoids.",es:"Esta es la suma anual más grande. Usa `sum` en los años y `largest` después, así que son dos monoides distintos."}}]},after:{values:{y:"700, 0, 900",n:"900"},labels:{g:"largest",h:"map(largest)",k:"largest"},statement:"largest ∘ flat = largest ∘ map(largest)"}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that the function gives a value of the monoid. It does not check that the operation is associative. Subtraction compiles, and its result depends on the groups.",es:"El compilador comprueba que la función dé un valor del monoide. No comprueba que la operación sea asociativa. La resta compila, y su resultado depende de los grupos."},{en:"The tests sample three years, one of them with no payments. A test with texts shows the order of the visits.",es:"Las pruebas muestrean tres años, uno de ellos sin pagos. Una prueba con textos muestra el orden de las visitas."},{en:"A proof about the composed walk: the inner walk gives the combination of one year. The outer walk combines these values in the order of the years. The empty value of each year changes nothing (identity law). By this law and by associativity, this is equal to one combination of all the payments in order. So the two levels give the same result as one flat list.",es:"Una demostración sobre el recorrido compuesto: el recorrido interior da la combinación de un año. El recorrido exterior combina estos valores en el orden de los años. El valor vacío de cada año no cambia nada (ley de identidad). Por esta ley y por asociatividad, esto es igual a una combinación de todos los pagos en orden. Por eso los dos niveles dan el mismo resultado que una lista plana."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"Continue in pension-lab. Compare nested loops with a composed walk.",es:"Continúa en pension-lab. Compara bucles anidados con un recorrido compuesto."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/archive-simple.ts
export interface Year {
  readonly year: number;
  readonly payments: readonly number[];
}

export function simpleReport(archive: readonly Year[]) {
  let sum = 0;
  let count = 0;
  let largest = 0;
  for (const year of archive) {
    for (const payment of year.payments) {
      sum += payment;
      count += 1;
      largest = Math.max(largest, payment);
    }
  }
  return { sum, count, largest };
}
`,language:"typescript",kind:"code",comment:{en:"The walk and the three calculations are together.",es:"El recorrido y los tres cálculos están juntos."}},{text:`// src/archive.ts
import type { Year } from './archive-simple.js';

export interface Monoid<M> {
  readonly empty: M;
  readonly combine: (a: M, b: M) => M;
}
export type Fold<S, A> = <M>(monoid: Monoid<M>, f: (a: A) => M) => (structure: S) => M;

export const list =
  <A>(): Fold<readonly A[], A> =>
  (monoid, f) =>
  (items) =>
    items.reduce((result, item) => monoid.combine(result, f(item)), monoid.empty);

export const inside =
  <S, B, A>(outer: Fold<S, B>, inner: Fold<B, A>): Fold<S, A> =>
  (monoid, f) =>
    outer(monoid, inner(monoid, f));

const paymentsOf: Fold<Year, number> = (monoid, f) => (year) =>
  list<number>()(monoid, f)(year.payments);
export const allPayments = inside(list<Year>(), paymentsOf);

export const sum: Monoid<number> = { empty: 0, combine: (a, b) => a + b };
export const largest: Monoid<number> = { empty: 0, combine: (a, b) => Math.max(a, b) };
export const text: Monoid<string> = { empty: '', combine: (a, b) => a + b };

export const report = (archive: readonly Year[]) => ({
  sum: allPayments(sum, (payment) => payment)(archive),
  count: allPayments(sum, () => 1)(archive),
  largest: allPayments(largest, (payment) => payment)(archive),
});
`,language:"typescript",kind:"code",comment:{en:"There is one walk, and each result has its own monoid.",es:"Hay un recorrido, y cada resultado tiene su propio monoide."}},{text:`// src/archive-checks.ts
import { allPayments, sum, type Monoid } from './archive.js';

// @ts-expect-error the function gives a text, and the monoid has numbers.
export const wrongType = () => allPayments(sum, (payment) => \`\${payment}\`);

// This value compiles, but subtraction is not associative.
export const notMonoid: Monoid<number> = { empty: 0, combine: (a, b) => a - b };
`,language:"typescript",kind:"code",comment:{en:"One line is an expected error. `notMonoid` compiles.",es:"Una línea es un error esperado. `notMonoid` compila."}},{text:`// test/archive.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleReport } from '../dist/archive-simple.js';
import { allPayments, report, text } from '../dist/archive.js';
import { notMonoid } from '../dist/archive-checks.js';

const archive = [
  { year: 2024, payments: [500, 700] },
  { year: 2025, payments: [] },
  { year: 2026, payments: [900] },
];

test('the report agrees with the simple solution', () => {
  assert.deepEqual(report(archive), { sum: 2100, count: 3, largest: 900 });
  for (const value of [archive, []]) assert.deepEqual(report(value), simpleReport(value));
});

test('the walk visits the payments in order', () => {
  assert.equal(allPayments(text, (payment) => \`\${payment};\`)(archive), '500;700;900;');
});

test('subtraction depends on the groups', () => {
  const { combine } = notMonoid;
  assert.equal(combine(combine(9, 5), 2), 2);
  assert.equal(combine(9, combine(5, 2)), 6);
});
`,language:"javascript",kind:"code",comment:{en:"The last test is a counterexample.",es:"La última prueba es un contraejemplo."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/archive.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 3 tests pass.",es:"Ejecuta las pruebas. Pasan 3 pruebas."}}],notes:[]},d=[{id:"M28.L1.P1",question:{en:'Which monoid and which function give the answer to: "Is there a payment of more than 800 cents?"',es:"¿Qué monoide y qué función responden a: «¿Hay un pago de más de 800 céntimos?»?"},answer:{en:"The monoid `{ empty: false, combine: (a, b) => a || b }` and the function `(payment) => payment > 800`. For the archive in the test, the result is `true`.",es:"El monoide `{ empty: false, combine: (a, b) => a || b }` y la función `(payment) => payment > 800`. Con el archivo de la prueba, el resultado es `true`."}},{id:"M28.L1.P2",question:{en:"Two servers each walk one half of the archive. Which property of the monoid lets you join the two results? Which property do you need if the halves can arrive in the wrong order?",es:"Dos servidores recorren cada uno una mitad del archivo. ¿Qué propiedad del monoide te permite unir los dos resultados? ¿Qué propiedad necesitas si las mitades pueden llegar en el orden incorrecto?"},answer:{en:"Associativity lets you join halves in the correct order. For a wrong order you also need commutativity: `a · b = b · a`. The sum has it, and the join of texts does not.",es:"La asociatividad te permite unir las mitades en el orden correcto. Con un orden incorrecto necesitas también la conmutatividad: `a · b = b · a`. La suma la tiene, y la unión de textos no."}},{id:"M28.L1.P3",question:{en:'New fictional rule: "The archive now has countries, and each country has a list of years." Write the new walk. What occurs to `report`?',es:"Regla ficticia nueva: «El archivo tiene ahora países, y cada país tiene una lista de años». Escribe el recorrido nuevo. ¿Qué ocurre con `report`?"},answer:{en:"Write a walk `yearsOf: Fold<Country, Year>` with `list<Year>()` on `country.years`. The new walk is `inside(list<Country>(), inside(yearsOf, paymentsOf))`. In `report` only the walk and the type of the input change. The three monoids do not change.",es:"Escribe un recorrido `yearsOf: Fold<Country, Year>` con `list<Year>()` sobre `country.years`. El recorrido nuevo es `inside(list<Country>(), inside(yearsOf, paymentsOf))`. En `report` cambian solo el recorrido y el tipo de la entrada. Los tres monoides no cambian."}}],p={schemaVersion:5,id:e,moduleId:"M28",title:a,concepts:o,instructionalContract:n,prerequisites:s,version:t,provenance:r,objectives:i,sections:l,example:c,practice:d};export{o as concepts,p as default,c as example,e as id,n as instructionalContract,u as moduleId,i as objectives,d as practice,s as prerequisites,r as provenance,m as schemaVersion,l as sections,a as title,t as version};
//# sourceMappingURL=m28.l1-CMiMd48-.js.map
