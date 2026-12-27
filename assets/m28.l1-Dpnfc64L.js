const u=6,e="M28.L1",c="M28",a={en:"Separate the walk from the calculation",es:"Separa el recorrido del cálculo"},n=["C-FOLDABLE"],t={modules:["M27"],lessons:[]},o={minimum:"7.0.2",features:["generics","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},s={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-FOLD-OVERVIEW",locator:"Fold (higher-order function)",supportedClaim:"A fold analyzes a recursive data structure and combines its parts with a given operation."},{sourceId:"SRC-WIKI-FOLD-ORDER",locator:"On lists",supportedClaim:"A fold on a list can combine from the first element or from the last element."}],adaptationDescription:"The definition of a fold and its two directions on a list come from the article on folds. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Write the walk through a structure once, and ask it many different questions.",es:"Escribir una sola vez el recorrido de una estructura y hacerle muchas preguntas distintas."},{en:"Build the walk through a nested structure out of two small ones.",es:"Construir el recorrido de una estructura anidada a partir de dos pequeños."},{en:"Say when it matters in which order you visit the elements.",es:"Decir cuándo importa en qué orden visitas los elementos."}],i=[{heading:{en:"Three questions for one archive",es:"Tres preguntas para un archivo"},paragraphs:[{en:`You've gone down to the cellar and through the whole archive, folder by folder, to add up all the payments. Dusty and proud, you come back up. "Great," says somebody, "and how many payments were there?" Down you go again. And after that they'd like to know the largest one.`,es:"Has bajado al sótano y has recorrido el archivo entero, carpeta por carpeta, para sumar todos los pagos. Vuelves a subir con polvo hasta en las cejas y con la cabeza muy alta. «Estupendo», dice alguien, «¿y cuántos pagos había?». Otra vez abajo. Y después querrán saber cuál era el más grande."},{en:'The rule (fictional): "The archive has a list of years. Each year has a list of payments in cents. Show the sum of all the payments, the number of payments and the largest payment. If there are no payments, the largest is 0."',es:"La regla (ficticia): «El archivo tiene una lista de años. Cada año tiene una lista de pagos en céntimos. Muestra la suma de todos los pagos, el número de pagos y el pago más grande. Si no hay pagos, el más grande es 0»."},{en:"There are three questions, but the way through the cellar is the same every time. Couldn't you write down the way once, and take a different question along each time?",es:"Son tres preguntas, pero el camino por el sótano es siempre el mismo. ¿No podrías escribir el camino una vez y llevarte cada vez una pregunta distinta?"}]},{heading:{en:"All three on the same trip",es:"Las tres en el mismo viaje"},paragraphs:[{en:"Two loops, one inside the other, and three variables that you update on the way. It's fast and clear, and you only go down once. For this one report, that's fine.",es:"Dos bucles, uno dentro de otro, y tres variables que vas actualizando por el camino. Es rápido y claro, y solo bajas una vez. Para este informe está bien."},{en:"But the way and the questions are now knotted together. If the archive gets months one day, you have to add a third loop to every report you've ever written. And for each new question, you write the loops all over again.",es:"Pero el camino y las preguntas han quedado hechos un nudo. Si algún día el archivo tiene meses, tendrás que añadir un tercer bucle a todos los informes que hayas escrito. Y para cada pregunta nueva vuelves a escribir los bucles enteros."}],predict:{question:{en:"There are three years in the archive, with the payments `[500, 700]`, `[]` and `[900]`. How many payments does the report count?",es:"En el archivo hay tres años, con los pagos `[500, 700]`, `[]` y `[900]`. ¿Cuántos pagos cuenta el informe?"},options:[{text:{en:"3",es:"3"},correct:!0,feedback:{en:"Right. In the year without payments, the inner loop has nothing to do, so it adds nothing.",es:"Eso es. En el año sin pagos, el bucle de dentro no tiene nada que hacer, así que no añade nada."}},{text:{en:"4",es:"4"},correct:!1,feedback:{en:"You've counted the empty year. It's a year, but there's no payment in it.",es:"Has contado el año vacío. Es un año, pero dentro no hay ningún pago."}}]}},{heading:{en:"The way here, the question there",es:"El camino por un lado, la pregunta por otro"},paragraphs:[{en:"A `Fold<S, A>` is a way through a structure `S` that passes by every `A`. You give it two things to take along: a monoid, which says how to put two results together and what to say when there's nothing, and a function that turns each `A` into a little result. What you get back is one combined result. Something that you can walk through like this is called **foldable**.",es:"Un `Fold<S, A>` es un camino por una estructura `S` que pasa por todas las `A`. Le das dos cosas para el viaje: un monoide, que dice cómo juntar dos resultados y qué decir cuando no hay nada, y una función que convierte cada `A` en un pequeño resultado. Lo que recibes es un solo resultado combinado. A algo que se puede recorrer así se le llama **plegable** (en inglés, «foldable»)."},{en:"And ways can be joined. `inside(years, payments)` walks from year to year, and in each year from payment to payment. So you describe one small way for each level, and the big one builds itself.",es:"Y los caminos se pueden unir. `inside(years, payments)` va de año en año y, dentro de cada año, de pago en pago. Así que describes un camino pequeño para cada nivel, y el grande se construye solo."},{en:"What's left of a report then? Hardly more than a monoid. For the sum, it's `+` with 0. For the number of payments, it's the same monoid, but every payment counts as 1: `() => 1`. For the largest, it's `Math.max` with 0. (Why may we use 0 there? Because no payment is negative. You remember -50 and -20 from lesson 22.2.)",es:"¿Qué queda entonces de un informe? Poco más que un monoide. Para la suma, es `+` con 0. Para el número de pagos, es el mismo monoide, pero cada pago cuenta como 1: `() => 1`. Para el más grande, es `Math.max` con 0. (¿Por qué podemos usar ahí el 0? Porque ningún pago es negativo. Acuérdate de -50 y -20, en la lección 22.2)."}],figure:{caption:{en:"Path 1 throws all the payments on one heap and adds them up. Path 2 adds up each year and then the years. The empty year brings a 0, and that changes nothing.",es:"El camino 1 echa todos los pagos en un solo montón y los suma. El camino 2 suma cada año y después los años. El año vacío trae un 0, y eso no cambia nada."},diagram:{schemaVersion:1,kind:"commutative-diagram",id:"two-level-fold",title:"Two levels and one flat list",objects:[{id:"a",label:"Year[]"},{id:"l",label:"number[]"},{id:"y",label:"number[]"},{id:"n",label:"number"}],arrows:[{id:"f",label:"flat",from:"a",to:"l"},{id:"g",label:"sum",from:"l",to:"n"},{id:"h",label:"map(sum)",from:"a",to:"y"},{id:"k",label:"sum",from:"y",to:"n"}],equations:[{id:"e1",statement:"sum ∘ flat = sum ∘ map(sum)",left:["f","g"],right:["h","k"]}],layout:{nodes:[{id:"a",x:0,y:0},{id:"l",x:1,y:0},{id:"y",x:0,y:1},{id:"n",x:1,y:1}]}},values:{a:"[500, 700], [], [900]",l:"500, 700, 900",y:"1200, 0, 900",n:"2100"},unit:{en:"Payments in cents.",es:"Pagos en céntimos."},money:["a","l","y","n"],check:{question:{en:"Now use `largest` where we had `sum`, on both levels. Where does path 2 end?",es:"Usa ahora `largest` donde teníamos `sum`, en los dos niveles. ¿Dónde acaba el camino 2?"},options:[{text:{en:"900",es:"900"},correct:!0,feedback:{en:"Right. The years say 700, 0 and 900, and the largest of those is 900. Path 1 gets there too.",es:"Eso es. Los años dicen 700, 0 y 900, y el mayor es 900. El camino 1 también llega ahí."}},{text:{en:"1200",es:"1200"},correct:!1,feedback:{en:"That's the best year, not the largest payment. You've added up inside the years and only then looked for the largest. Those are two different monoids.",es:"Ese es el mejor año, no el pago más grande. Has sumado dentro de los años y solo después has buscado el mayor. Son dos monoides distintos."}}]},after:{values:{y:"700, 0, 900",n:"900"},labels:{g:"largest",h:"map(largest)",k:"largest"},statement:"largest ∘ flat = largest ∘ map(largest)"}}},{heading:{en:"One heap or several",es:"Un montón o varios"},paragraphs:[{en:"The compiler checks that the function makes the kind of thing that the monoid works with. It doesn't check that it really is a monoid. Subtraction gets through, and then the result depends on how you bundle.",es:"El compilador comprueba que la función haga la clase de cosa con la que trabaja el monoide. No comprueba que sea un monoide de verdad. La resta pasa, y entonces el resultado depende de cómo agrupes."},{en:"The tests use three years, one of them empty. And there's a neat trick in there: if you let the walk collect texts, you can read off in which order it went by.",es:"Las pruebas usan tres años, uno de ellos vacío. Y hay un truco muy apañado: si haces que el recorrido vaya juntando textos, puedes leer en qué orden ha pasado."},{en:"Why does walking in two levels give the same as one big heap? Each year is combined by itself, and then the years are combined in their order. Associativity says that the bundles don't matter. The identity law says that the `empty` of each year doesn't matter. Take away both, and all that's left is one long row of payments.",es:"¿Por qué recorrer en dos niveles da lo mismo que un solo montón? Cada año se combina por su cuenta, y después se combinan los años en su orden. La asociatividad dice que da igual cómo se agrupe. La ley de la identidad dice que el `empty` de cada año no importa. Quita las dos cosas, y lo que queda es una sola fila larga de pagos."}],evidence:["compiler","tests","proof"]}],l={intro:{en:"In `pension-lab`, untie the knot: one way through the archive, and three questions.",es:"En `pension-lab`, deshaz el nudo: un camino por el archivo y tres preguntas."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/archive-simple.ts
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
`,language:"typescript",kind:"code",comment:{en:"The way and all three questions in one function.",es:"El camino y las tres preguntas en una sola función."}},{text:`// src/archive.ts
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
`,language:"typescript",kind:"code",comment:{en:"`list` is the way through any list. `paymentsOf` goes from a year to its payments, and `inside` joins the two. In `report`, count the monoids.",es:"`list` es el camino por cualquier lista. `paymentsOf` va de un año a sus pagos, e `inside` une los dos. En `report`, cuenta los monoides."}},{text:`// src/archive-checks.ts
import { allPayments, sum, type Monoid } from './archive.js';

// @ts-expect-error the function gives a text, and the monoid has numbers.
export const wrongType = () => allPayments(sum, (payment) => \`\${payment}\`);

// This value compiles, but subtraction is not associative.
export const notMonoid: Monoid<number> = { empty: 0, combine: (a, b) => a - b };
`,language:"typescript",kind:"code",comment:{en:"An error on purpose. And `notMonoid`, which compiles and isn't one.",es:"Un error a propósito. Y `notMonoid`, que compila y no lo es."}},{text:`// test/archive.test.js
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
`,language:"javascript",kind:"code",comment:{en:"The second test lets the walk write down where it has been. The last one shows what's wrong with subtraction.",es:"La segunda prueba hace que el recorrido apunte por dónde ha pasado. La última muestra qué tiene de malo la resta."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/archive.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 3 tests pass.",es:"Ejecuta las pruebas. Pasan 3 pruebas."}}],notes:[]},d=[{id:"M28.L1.P1",question:{en:'"Is there any payment of more than 800 cents?" Which monoid and which function do you take along for this question?',es:"«¿Hay algún pago de más de 800 céntimos?». ¿Qué monoide y qué función te llevas para esta pregunta?"},answer:{en:'The monoid for "or", `{ empty: false, combine: (a, b) => a || b }`, and the function `(payment) => payment > 800`. In the archive of the tests there\'s a payment of 900, so the answer is `true`.',es:"El monoide de la «o», `{ empty: false, combine: (a, b) => a || b }`, y la función `(payment) => payment > 800`. En el archivo de las pruebas hay un pago de 900, así que la respuesta es `true`."}},{id:"M28.L1.P2",question:{en:"Two people walk through half of the archive each, and then you put their results together. What must be true of the monoid? And what if they come back in the wrong order?",es:"Dos personas recorren cada una medio archivo, y después juntas sus resultados. ¿Qué tiene que cumplir el monoide? ¿Y si vuelven en el orden equivocado?"},answer:{en:"As long as you put the halves together in the right order, associativity is enough. If they may come back in any order, you also need `a · b = b · a`, which is called commutativity. A sum has it, so there it doesn't matter who's first. Joining texts doesn't have it.",es:"Mientras juntes las mitades en el orden correcto, basta con la asociatividad. Si pueden volver en cualquier orden, necesitas además `a · b = b · a`, que se llama conmutatividad. La suma la tiene, así que ahí da igual quién llegue antes. Unir textos no la tiene."}},{id:"M28.L1.P3",question:{en:'A new fictional rule: "The archive now has countries, and each country has a list of years." Write the new way. What happens to `report`?',es:"Una nueva regla ficticia: «El archivo tiene ahora países, y cada país tiene una lista de años». Escribe el nuevo camino. ¿Qué pasa con `report`?"},answer:{en:"You need one more small way, `yearsOf: Fold<Country, Year>`, which uses `list<Year>()` on `country.years`. The big way is then `inside(list<Country>(), inside(yearsOf, paymentsOf))`. In `report`, you put in the new way and the new type of the input. The questions, all three of them, stay as they are.",es:"Necesitas un camino pequeño más, `yearsOf: Fold<Country, Year>`, que usa `list<Year>()` sobre `country.years`. El camino grande es entonces `inside(list<Country>(), inside(yearsOf, paymentsOf))`. En `report` pones el camino nuevo y el nuevo tipo de la entrada. Las preguntas, las tres, se quedan como están."}}],h={schemaVersion:6,id:e,moduleId:"M28",title:a,concepts:n,prerequisites:t,version:o,provenance:s,objectives:r,sections:i,example:l,practice:d};export{n as concepts,h as default,l as example,e as id,c as moduleId,r as objectives,d as practice,t as prerequisites,s as provenance,u as schemaVersion,i as sections,a as title,o as version};
//# sourceMappingURL=m28.l1-Dpnfc64L.js.map
