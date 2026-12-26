const c=5,e="M43.L2",p="M43",s={en:"Give your code to other people",es:"Da tu código a otras personas"},t=["C-PACKAGING-PERFORMANCE"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},o={modules:["M42"],lessons:["M43.L1"]},a={minimum:"7.0.2",features:["generics","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-NPM-PACKAGE-JSON-EXPORTS",locator:"exports",supportedClaim:"The exports field defines the entry points of a package and prevents the others."},{sourceId:"SRC-NPM-PACKAGE-JSON-FILES",locator:"files",supportedClaim:"The files field lists what a package contains when a person installs it."},{sourceId:"SRC-TS-DECLARATION-PUBLISHING",locator:"Including declarations in your npm package",supportedClaim:"The types field points to the declaration file of the package."},{sourceId:"SRC-NODE-PERF-HOOKS",locator:"Performance measurement APIs",supportedClaim:"Node.js has a module to measure performance."}],adaptationDescription:"The fields of package.json come from the npm documentation. The field types comes from the TypeScript documentation. The measurement module comes from the Node.js documentation. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Count how much work a function does.",es:"Contar cuánto trabajo hace una función."},{en:"Measure first, and only then make it faster.",es:"Medir primero y solo después hacerla más rápida."},{en:"Show others one door, and keep the rest to yourself.",es:"Enseñar una puerta a los demás y guardarte el resto."}],d=[{heading:{en:"Numbers that occur two times",es:"Números que aparecen dos veces"},paragraphs:[{en:"At a party with ten guests, everybody shakes hands with everybody. No problem. With a thousand guests, you'd still be shaking hands the next morning. Nothing has changed about the way it's done. There are just more people.",es:"En una fiesta con diez invitados, todo el mundo se da la mano con todo el mundo. Sin problema. Con mil invitados seguiríais dándoos la mano a la mañana siguiente. La manera de hacerlo no ha cambiado. Solo hay más gente."},{en:'The rule (fictional): "An office gets a list of member numbers. Find the numbers that are two or more times in the list. Show each one a single time, in the order of its second place in the list. Other offices want to use the same function in their programs."',es:"La regla (ficticia): «Una oficina recibe una lista de números de miembro. Encuentra los números que están dos o más veces en la lista. Muestra cada uno una sola vez, en el orden de su segundo lugar en la lista. Otras oficinas quieren usar la misma función en sus programas»."},{en:"So this time we have two questions. Is it quick enough? And what do we show the others?",es:"Así que esta vez tenemos dos preguntas. ¿Es bastante rápida? ¿Y qué enseñamos a los demás?"}]},{heading:{en:"Look back at everybody",es:"Mirar atrás a todo el mundo"},paragraphs:[{en:"For each number, look at all those that came before it. Is it among them? It's short, and it's right. With 100 numbers, that's at most 4950 looks, and you won't notice them.",es:"Para cada número, mira todos los que han venido antes. ¿Está entre ellos? Es corto y es correcto. Con 100 números son como mucho 4950 miradas, y no las notarás."},{en:"With 100000 different numbers, it's 4 999 950 000. The list is 1000 times as long, and the work isn't 1000 times as much but about a million times. That's the party: with 10 times as many guests, there are about 100 times as many handshakes.",es:"Con 100000 números distintos son 4 999 950 000. La lista es 1000 veces más larga, y el trabajo no es 1000 veces mayor, sino alrededor de un millón de veces. Es la fiesta: con 10 veces más invitados hay unas 100 veces más apretones de manos."}],predict:{question:{en:"A list with 10 different numbers. How many comparisons does the simple solution make?",es:"Una lista con 10 números distintos. ¿Cuántas comparaciones hace la solución sencilla?"},options:[{text:{en:"10",es:"10"},correct:!1,feedback:{en:"Each is compared with all those before it, and not just with one.",es:"Cada uno se compara con todos los anteriores, y no solo con uno."}},{text:{en:"45",es:"45"},correct:!0,feedback:{en:"Right. The first has nobody before it, the last has 9: 0 + 1 + 2 + … + 9 = 45.",es:"Eso es. El primero no tiene a nadie delante, el último tiene 9: 0 + 1 + 2 + … + 9 = 45."}},{text:{en:"100",es:"100"},correct:!1,feedback:{en:"Nobody shakes hands with themselves, or with those who come later.",es:"Nadie se da la mano a sí mismo ni a quienes llegan después."}}]}},{heading:{en:"Count, measure, and only then change",es:"Contar, medir y solo entonces cambiar"},paragraphs:[{en:"A `Set` is like the guest list at the door: a glance, and you know whether somebody's already there. You don't have to go through the whole room. So the new version asks one question for each number, or two if it's a double. If the list gets 10 times as long, that's about 10 times as many questions.",es:"Un `Set` es como la lista de invitados en la puerta: un vistazo, y sabes si alguien ya está. No tienes que recorrer toda la sala. Así que la versión nueva hace una pregunta por número, o dos si está repetido. Si la lista se hace 10 veces más larga, son unas 10 veces más preguntas."},{en:"But don't rush off and rebuild everything! First count. Then measure: read `performance.now()` before and after, and the difference is in milliseconds. And only if it really matters, change it. Don't put a time in a test, though. It depends on the computer and on the weather. A number of steps, on the other hand, is always the same.",es:"¡Pero no corras a reconstruirlo todo! Primero cuenta. Después mide: lee `performance.now()` antes y después, y la diferencia está en milisegundos. Y solo si de verdad importa, cámbialo. Eso sí, no pongas un tiempo en una prueba. Depende del ordenador y de cómo tenga el día. Un número de pasos, en cambio, es siempre el mismo."},{en:"And now for the others. A **package** is a folder with a `package.json` in it, and the most important thing in there is `exports`: these are the doors that everybody may use. `types` says where the types are, and `files` says what gets packed at all. Everything else is nobody's business but yours, and that's why you can go on changing it. The version has three numbers. The last goes up for a repair, the middle one for something new, and the first if somebody's program may break. We write all this as a TypeScript value here, so that the compiler and a test can look at it.",es:"Y ahora, los demás. Un **paquete** es una carpeta con un `package.json` dentro, y lo más importante ahí es `exports`: son las puertas que puede usar todo el mundo. `types` dice dónde están los tipos, y `files`, qué se empaqueta. Todo lo demás es asunto tuyo, y por eso puedes seguir cambiándolo. La versión tiene tres números. El último sube con un arreglo, el del medio con algo nuevo, y el primero si puede romperse el programa de alguien. Aquí escribimos todo esto como un valor de TypeScript, para que lo puedan mirar el compilador y una prueba."}],chart:{kind:"growth",caption:{en:"Along the bottom is `n`, how many different numbers there are in the list, and upwards the number of steps. Both programs are drawn to the same scale. Can you find the line of `doubles`? It's hardly off the ground.",es:"Abajo está `n`, cuántos números distintos hay en la lista, y hacia arriba, el número de pasos. Los dos programas están dibujados a la misma escala. ¿Encuentras la línea de `doubles`? Casi no se levanta del suelo."},input:{en:"n",es:"n"},start:1e3,choices:[1e3,2e3,5e3,1e4],curves:[{label:"simpleDoubles",steps:"pairs"},{label:"doubles",steps:"each"}],check:{question:{en:"The list becomes twice as long. How much more work does `simpleDoubles` have?",es:"La lista se hace el doble de larga. ¿Cuánto más trabajo tiene `simpleDoubles`?"},options:[{text:{en:"About 2 times as much",es:"Unas 2 veces más"},correct:!1,feedback:{en:"That's how it is with `doubles`. Its work grows along with the list.",es:"Así es con `doubles`. Su trabajo crece al ritmo de la lista."}},{text:{en:"About 4 times as much",es:"Unas 4 veces más"},correct:!0,feedback:{en:"Right. Twice as many guests, each with about twice as many hands to shake: 2 × 2 = 4.",es:"Eso es. El doble de invitados, y cada uno con el doble de manos que dar, más o menos: 2 × 2 = 4."}},{text:{en:"About 100 times as much",es:"Unas 100 veces más"},correct:!1,feedback:{en:"It would be, for a list 10 times as long.",es:"Sería así con una lista 10 veces más larga."}}]}}},{heading:{en:"Handshakes on paper",es:"Apretones de manos sobre el papel"},paragraphs:[{en:"The compiler checks the types of the function and of the plan for the package. Whether there's really a file behind each door, it doesn't check.",es:"El compilador comprueba los tipos de la función y del plan del paquete. Si detrás de cada puerta hay de verdad un archivo no lo comprueba."},{en:"The tests compare the two solutions, count the steps, and look at whether each door leads into a folder that's also packed.",es:"Las pruebas comparan las dos soluciones, cuentan los pasos y miran si cada puerta lleva a una carpeta que también se empaqueta."},{en:"How many steps are there for `n` different numbers? Number `i` is compared with the `i` before it. So that's 0 + 1 + … + (`n − 1`), and together it's `n × (n − 1) / 2`. The new version asks the first `Set` once for each number, and the second at most once. So it's at most `2 × n`. For that, you don't need a computer or a stopwatch.",es:"¿Cuántos pasos son con `n` números distintos? El número `i` se compara con los `i` anteriores. Así que son 0 + 1 + … + (`n − 1`), y juntos son `n × (n − 1) / 2`. La versión nueva pregunta al primer `Set` una vez por número, y al segundo, como mucho una. Así que son como mucho `2 × n`. Para eso no necesitas ni ordenador ni cronómetro."}],evidence:["compiler","tests","proof"]}],l={intro:{en:"In `pension-lab`, save a few hundred thousand handshakes, and then pack the parcel.",es:"En `pension-lab`, ahórrate unos cientos de miles de apretones de manos y después prepara el paquete."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/doubles-simple.ts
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
`,language:"typescript",kind:"code",comment:{en:"`steps` counts along, so that we don't have to guess. `ids.entries()` gives each number together with its place.",es:"`steps` va contando, para que no tengamos que adivinar. `ids.entries()` da cada número junto con su sitio."}},{text:`// src/doubles.ts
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
`,language:"typescript",kind:"code",comment:{en:"`seen` is the guest list, and `found` are the doubles. A `Set` keeps the order in which things came in. Below that is the plan for the package. `outside` looks for doors that lead nowhere. (`default: code` takes the field `default` and calls it `code`.)",es:"`seen` es la lista de invitados, y `found`, los repetidos. Un `Set` conserva el orden de llegada. Debajo está el plan del paquete. `outside` busca puertas que no llevan a ninguna parte. (`default: code` toma el campo `default` y lo llama `code`)."}},{text:`// src/doubles-checks.ts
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
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose. And `measure`, for you to use by hand, and not in a test.",es:"Dos errores a propósito. Y `measure`, para que la uses a mano, y no en una prueba."}},{text:`// test/doubles.test.js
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
`,language:"javascript",kind:"code",comment:{en:"The second test counts: 499500 steps against 1000.",es:"La segunda prueba cuenta: 499500 pasos frente a 1000."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/doubles.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 3 tests pass.",es:"Ejecuta las pruebas. Pasan 3 pruebas."}}],notes:[]},u=[{id:"M43.L2.P1",question:{en:"How many comparisons does the simple solution make for 10 different numbers, and for 100? And how many questions does the new one ask?",es:"¿Cuántas comparaciones hace la solución sencilla con 10 números distintos, y con 100? ¿Y cuántas preguntas hace la nueva?"},answer:{en:"10 × 9 / 2 = 45, and 100 × 99 / 2 = 4950. The new one asks 10 and 100 questions. Nothing is a double here, so it never has to ask a second time.",es:"10 × 9 / 2 = 45, y 100 × 99 / 2 = 4950. La nueva hace 10 y 100 preguntas. Aquí no hay repetidos, así que nunca tiene que preguntar por segunda vez."}},{id:"M43.L2.P2",question:{en:"A program takes 2 seconds: 1.9 for the network and 0.1 for the calculation. With a lot of effort, you make the calculation 10 times faster. What have you gained? What would have been better?",es:"Un programa tarda 2 segundos: 1.9 para la red y 0.1 para el cálculo. Con mucho esfuerzo, haces el cálculo 10 veces más rápido. ¿Qué has ganado? ¿Qué habría sido mejor?"},answer:{en:"0.09 seconds. Nobody will ever notice. The time goes into the network, so look there, for example at whether two questions could run at once, as in lesson 39.1. That's what measuring is for: it tells you where it isn't worth it.",es:"0.09 segundos. No lo notará nadie. El tiempo se va en la red, así que mira ahí, por ejemplo si dos preguntas podrían correr a la vez, como en la lección 39.1. Para eso se mide: te dice dónde no merece la pena."}},{id:"M43.L2.P3",question:{en:'A new fictional rule: "The function gives also how many times each double is in the list." Other offices already use version 1.0.0. What do you do?',es:"Una nueva regla ficticia: «La función da también cuántas veces está cada repetido en la lista». Otras oficinas ya usan la versión 1.0.0. ¿Qué haces?"},answer:{en:"Leave `doubles` alone! If it gives something else tomorrow, the programs of the others will break. Put a new function next to it, `countDoubles(ids)`, which counts with a `Map` and gives pairs. That's something new and breaks nothing, so it's 1.1.0. If you change `doubles` itself, it has to be 2.0.0, so that everybody is warned. The old tests stay as they are. As long as they're green, you've kept your word.",es:"¡Deja en paz `doubles`! Si mañana da otra cosa, se romperán los programas de los demás. Pon al lado una función nueva, `countDoubles(ids)`, que cuente con un `Map` y dé pares. Es algo nuevo y no rompe nada, así que es la 1.1.0. Si cambias la propia `doubles`, tiene que ser la 2.0.0, para que todo el mundo quede avisado. Las pruebas antiguas se quedan como están. Mientras salgan en verde, has cumplido tu palabra."}}],m={schemaVersion:5,id:e,moduleId:"M43",title:s,concepts:t,instructionalContract:n,prerequisites:o,version:a,provenance:r,objectives:i,sections:d,example:l,practice:u};export{t as concepts,m as default,l as example,e as id,n as instructionalContract,p as moduleId,i as objectives,u as practice,o as prerequisites,r as provenance,c as schemaVersion,d as sections,s as title,a as version};
//# sourceMappingURL=m43.l2-DBRJZ6cg.js.map
