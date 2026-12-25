const l=5,e="M43.L2",p="M43",s={en:"Give your code to other people",es:"Da tu código a otras personas"},n=["C-PACKAGING-PERFORMANCE"],t={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},o={modules:["M42"],lessons:["M43.L1"]},a={minimum:"7.0.2",features:["generics","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-NPM-PACKAGE-JSON-EXPORTS",locator:"exports",supportedClaim:"The exports field defines the entry points of a package and prevents the others."},{sourceId:"SRC-NPM-PACKAGE-JSON-FILES",locator:"files",supportedClaim:"The files field lists what a package contains when a person installs it."},{sourceId:"SRC-TS-DECLARATION-PUBLISHING",locator:"Including declarations in your npm package",supportedClaim:"The types field points to the declaration file of the package."},{sourceId:"SRC-NODE-PERF-HOOKS",locator:"Performance measurement APIs",supportedClaim:"Node.js has a module to measure performance."}],adaptationDescription:"The fields of package.json come from the npm documentation. The field types comes from the TypeScript documentation. The measurement module comes from the Node.js documentation. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Count the work of an algorithm.",es:"Contar el trabajo de un algoritmo."},{en:"Measure before you change the code.",es:"Medir antes de cambiar el código."},{en:"Give a package one public door.",es:"Dar a un paquete una puerta pública."}],c=[{heading:{en:"Numbers that occur two times",es:"Números que aparecen dos veces"},paragraphs:[{en:"Your function works, and now other offices want it. This is a good moment to ask if it is fast, and if it is easy to use.",es:"Tu función trabaja bien y ahora otras oficinas la quieren. Es un buen momento para preguntar si es rápida y fácil de usar."},{en:'The rule (fictional): "An office gets a list of member numbers. Find the numbers that are two or more times in the list. Show each one a single time, in the order of its second place in the list. Other offices want to use the same function in their programs."',es:"La regla (ficticia): «Una oficina recibe una lista de números de miembro. Encuentra los números que están dos o más veces en la lista. Muestra cada uno una sola vez, en el orden de su segundo lugar en la lista. Otras oficinas quieren usar la misma función en sus programas»."}]},{heading:{en:"Look back each time",es:"Mira atrás cada vez"},paragraphs:[{en:"The simple solution looks for each number in the part of the list before it. It is short and correct. For 100 numbers it makes at most 4950 comparisons, and nobody sees the time.",es:"La solución simple busca cada número en la parte de la lista anterior a él. Es corta y correcta. Con 100 números hace como máximo 4950 comparaciones, y nadie ve el tiempo."},{en:"For 100000 different numbers there are 4 999 950 000 comparisons. When the list is 10 times longer, the work is about 100 times more.",es:"Con 100000 números distintos hay 4 999 950 000 comparaciones. Cuando la lista es 10 veces más larga, el trabajo es unas 100 veces mayor."}],predict:{question:{en:"A list has 10 different numbers. How many comparisons does the simple solution make?",es:"Una lista tiene 10 números distintos. ¿Cuántas comparaciones hace la solución simple?"},options:[{text:{en:"10",es:"10"},correct:!1,feedback:{en:"Each number is compared with all the numbers before it, not with one.",es:"Cada número se compara con todos los anteriores, no con uno."}},{text:{en:"45",es:"45"},correct:!0,feedback:{en:"0 + 1 + 2 + … + 9 = 45. For a short list this is nothing.",es:"0 + 1 + 2 + … + 9 = 45. Con una lista corta no es nada."}},{text:{en:"100",es:"100"},correct:!1,feedback:{en:"A number is not compared with itself or with the numbers after it.",es:"Un número no se compara consigo mismo ni con los siguientes."}}]}},{heading:{en:"Count, measure, publish",es:"Contar, medir, publicar"},paragraphs:[{en:'A `Set` is a group of values with no doubles. It answers "Did I see this number?" without a walk over the list. So the new version asks one or two questions for each number: for a list that is 10 times longer, the number of questions is about 10 times larger.',es:"Un `Set` es un grupo de valores sin repetidos. Responde a «¿He visto este número?» sin recorrer la lista. Por eso la versión nueva hace una o dos preguntas por cada número: con una lista 10 veces más larga, el número de preguntas es unas 10 veces mayor."},{en:"First count, then measure, and only then change. To measure, read `performance.now()` before and after the call; it gives milliseconds. The time depends on the computer and changes from run to run. So a test must not demand a time. It can demand a number of steps.",es:"Primero cuenta, después mide, y solo entonces cambia. Para medir, lee `performance.now()` antes y después de la llamada; da milisegundos. El tiempo depende del ordenador y cambia de una ejecución a otra. Por eso una prueba no debe exigir un tiempo. Puede exigir un número de pasos."},{en:"A package is a folder with a `package.json`. `exports` names the public doors. `types` names the file with the types, and `files` names what goes in the package. All other files stay private, so you can change them later. A version has three numbers. Increase the first when a change can break other programs, the second for a new function, and the third for a correction. Here we write these fields as a TypeScript value, so that the compiler and a test can check them.",es:"Un paquete es una carpeta con un `package.json`. `exports` nombra las puertas públicas. `types` nombra el archivo con los tipos, y `files` nombra lo que entra en el paquete. Los demás archivos quedan privados, así que puedes cambiarlos más tarde. Una versión tiene tres números. Aumenta el primero cuando un cambio puede romper otros programas, el segundo con una función nueva y el tercero con una corrección. Aquí escribimos estos campos como un valor de TypeScript, para que el compilador y una prueba puedan comprobarlos."}],chart:{kind:"growth",caption:{en:"The line at the bottom is the length `n` of a list of different numbers, and the height is the number of steps. The two programs have the same scale. The line of `doubles` is almost on the ground.",es:"La línea de abajo es la longitud `n` de una lista de números distintos, y la altura es el número de pasos. Los dos programas tienen la misma escala. La línea de `doubles` está casi en el suelo."},input:{en:"n",es:"n"},start:1e3,choices:[1e3,2e3,5e3,1e4],curves:[{label:"simpleDoubles",steps:"pairs"},{label:"doubles",steps:"each"}],check:{question:{en:"The list becomes 2 times longer. How much larger is the work of `simpleDoubles`?",es:"La lista pasa a ser 2 veces más larga. ¿Cuánto mayor es el trabajo de `simpleDoubles`?"},options:[{text:{en:"About 2 times",es:"Unas 2 veces"},correct:!1,feedback:{en:"This is the growth of `doubles`. Its work follows the length.",es:"Este es el crecimiento de `doubles`. Su trabajo sigue a la longitud."}},{text:{en:"About 4 times",es:"Unas 4 veces"},correct:!0,feedback:{en:"The work follows the square of the length, and 2 × 2 = 4.",es:"El trabajo sigue al cuadrado de la longitud, y 2 × 2 = 4."}},{text:{en:"About 100 times",es:"Unas 100 veces"},correct:!1,feedback:{en:"This is for a list that is 10 times longer.",es:"Esto es con una lista 10 veces más larga."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks the types of the function and of the fields. It does not check that a path in `exports` exists.",es:"El compilador comprueba los tipos de la función y de los campos. No comprueba que una ruta de `exports` exista."},{en:"The tests compare the two solutions, count the steps and check that each public path is inside a published folder.",es:"Las pruebas comparan las dos soluciones, cuentan los pasos y comprueban que cada ruta pública esté dentro de una carpeta publicada."},{en:"A proof about the work: for `n` different numbers, the simple solution compares number `i` with the `i` numbers before it, from 0 to `n − 1`. The sum is `n × (n − 1) / 2`. The new solution asks the first `Set` one time for each number, and the second `Set` at most one time. So it asks at most `2 × n` questions.",es:"Una demostración sobre el trabajo: con `n` números distintos, la solución simple compara el número `i` con los `i` números anteriores, desde 0 hasta `n − 1`. La suma es `n × (n − 1) / 2`. La solución nueva pregunta al primer `Set` una vez por cada número, y al segundo `Set` como máximo una vez. Por eso hace como máximo `2 × n` preguntas."}],evidence:["compiler","tests","proof"]}],u={intro:{en:"Continue in pension-lab. Compare two algorithms, and prepare a package.",es:"Continúa en pension-lab. Compara dos algoritmos y prepara un paquete."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/doubles-simple.ts
export interface Steps {
  count: number;
}

export function simpleDoubles(ids: readonly string[], steps: Steps): readonly string[] {
  const doubles: string[] = [];
  for (const [i, id] of ids.entries()) {
    let earlier = 0;
    for (let k = 0; k < i; k += 1) {
      steps.count += 1;
      if (ids[k] === id) earlier += 1;
    }
    if (earlier === 1) doubles.push(id);
  }
  return doubles;
}
`,language:"typescript",kind:"code",comment:{en:"`ids.entries()` gives each index with its element. `steps` counts the comparisons.",es:"`ids.entries()` da cada índice con su elemento. `steps` cuenta las comparaciones."}},{text:`// src/doubles.ts
import type { Steps } from './doubles-simple.js';

export function doubles(ids: readonly string[], steps: Steps = { count: 0 }): readonly string[] {
  const seen = new Set<string>();
  const found = new Set<string>();
  for (const id of ids) {
    steps.count += 1;
    if (seen.has(id)) {
      steps.count += 1;
      if (!found.has(id)) found.add(id);
    }
    seen.add(id);
  }
  return [...found];
}

export interface PackagePlan {
  readonly name: string;
  readonly version: string;
  readonly type: 'module';
  readonly files: readonly string[];
  readonly exports: Readonly<Record<string, { readonly types: string; readonly default: string }>>;
}

export const plan: PackagePlan = {
  name: 'pension-lab',
  version: '1.0.0',
  type: 'module',
  files: ['dist'],
  exports: { '.': { types: './dist/doubles.d.ts', default: './dist/doubles.js' } },
};

export const outside = ({ files, exports }: PackagePlan): readonly string[] =>
  Object.values(exports)
    .flatMap(({ types, default: code }) => [types, code])
    .filter((path) => !files.some((folder) => path.startsWith(\`./\${folder}/\`)));
`,language:"typescript",kind:"code",comment:{en:"A `Set` keeps the order of the first `add`. `default: code` gives the field `default` the new name `code`. `Object.values` gives the values of a record.",es:"Un `Set` conserva el orden del primer `add`. `default: code` da al campo `default` el nombre nuevo `code`. `Object.values` da los valores de un registro."}},{text:`// src/doubles-checks.ts
import { doubles, type PackagePlan } from './doubles.js';

// @ts-expect-error a public door needs its types.
export const noTypes: PackagePlan['exports'] = { '.': { default: './dist/doubles.js' } };

// @ts-expect-error the ids are texts.
export const numbers = () => doubles([1, 1]);

// Measure by hand. Do not put a limit of time in a test.
export function measure(run: () => void): number {
  const start = performance.now();
  run();
  return performance.now() - start;
}
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors.",es:"Las dos líneas marcadas son errores esperados."}},{text:`// test/doubles.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleDoubles } from '../dist/doubles-simple.js';
import { doubles, outside, plan } from '../dist/doubles.js';

test('each double is there one time, in the correct order', () => {
  const ids = ['A', 'B', 'B', 'A', 'B', 'C'];
  assert.deepEqual(doubles(ids), ['B', 'A']);
  assert.deepEqual(simpleDoubles(ids, { count: 0 }), ['B', 'A']);
  assert.deepEqual(doubles([]), []);
});

test('the number of steps', () => {
  const ids = Array.from({ length: 1000 }, (_, i) => \`P-\${i}\`);
  const [slow, fast] = [{ count: 0 }, { count: 0 }];
  simpleDoubles(ids, slow);
  doubles(ids, fast);
  assert.equal(slow.count, 499500);
  assert.equal(fast.count, 1000);
});

test('the public paths are in a published folder', () => {
  assert.deepEqual(outside(plan), []);
  assert.deepEqual(outside({ ...plan, files: ['src'] }), [
    './dist/doubles.d.ts',
    './dist/doubles.js',
  ]);
});
`,language:"javascript",kind:"code",comment:{en:"The second test demands a number of steps and not a time.",es:"La segunda prueba exige un número de pasos y no un tiempo."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/doubles.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 3 tests pass.",es:"Ejecuta las pruebas. Pasan 3 pruebas."}}],notes:[]},d=[{id:"M43.L2.P1",question:{en:"How many comparisons does the simple solution make for 10 different numbers? And for 100? How many questions does the new solution ask?",es:"¿Cuántas comparaciones hace la solución simple con 10 números distintos? ¿Y con 100? ¿Cuántas preguntas hace la solución nueva?"},answer:{en:"10 × 9 / 2 = 45, and 100 × 99 / 2 = 4950. The new solution asks 10 and 100 questions, because all the numbers are different.",es:"10 × 9 / 2 = 45, y 100 × 99 / 2 = 4950. La solución nueva hace 10 y 100 preguntas, porque todos los números son distintos."}},{id:"M43.L2.P2",question:{en:"A program needs 2 seconds: 1.9 seconds for the network and 0.1 seconds for the calculation. You make the calculation 10 times faster. How much time do you save? What do you do first?",es:"Un programa necesita 2 segundos: 1.9 segundos para la red y 0.1 segundos para el cálculo. Haces el cálculo 10 veces más rápido. ¿Cuánto tiempo ahorras? ¿Qué haces primero?"},answer:{en:"You save 0.09 seconds of 2, and a person does not see it. Look at the network first, for example with questions that start together (lesson 39.1). Measure before you select the part.",es:"Ahorras 0.09 segundos de 2, y una persona no lo ve. Mira primero la red, por ejemplo con preguntas que empiezan juntas (lección 39.1). Mide antes de elegir la parte."}},{id:"M43.L2.P3",question:{en:'New fictional rule: "The function gives also how many times each double is in the list." Other offices already use version 1.0.0. What do you do with the function and with the version?',es:"Regla ficticia nueva: «La función da también cuántas veces está cada repetido en la lista». Otras oficinas usan ya la versión 1.0.0. ¿Qué haces con la función y con la versión?"},answer:{en:"Do not change the result of `doubles`, because this breaks the programs of the other offices. Add a new function `countDoubles(ids)`, which counts with a `Map` and gives pairs of a number and a count. A new function that breaks nothing is version 1.1.0. If you change the result of `doubles`, the version must be 2.0.0. The old tests do not change, and they show that nothing broke.",es:"No cambies el resultado de `doubles`, porque esto rompe los programas de las otras oficinas. Añade una función nueva `countDoubles(ids)`, que cuenta con un `Map` y da pares de un número y una cuenta. Una función nueva que no rompe nada es la versión 1.1.0. Si cambias el resultado de `doubles`, la versión debe ser 2.0.0. Las pruebas antiguas no cambian, y muestran que nada se rompió."}}],m={schemaVersion:5,id:e,moduleId:"M43",title:s,concepts:n,instructionalContract:t,prerequisites:o,version:a,provenance:r,objectives:i,sections:c,example:u,practice:d};export{n as concepts,m as default,u as example,e as id,t as instructionalContract,p as moduleId,i as objectives,d as practice,o as prerequisites,r as provenance,l as schemaVersion,c as sections,s as title,a as version};
//# sourceMappingURL=m43.l2-CvKN8mTP.js.map
