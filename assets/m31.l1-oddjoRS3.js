const p=5,e="M31.L1",m="M31",s={en:"Change one deep field",es:"Cambia un campo profundo"},a=["C-LENSES"],o={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},t={modules:["M30"],lessons:[]},n={minimum:"7.0.2",features:["generics","interfaces","keyof"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-BIDIRECTIONAL-LENS",locator:"Definition",supportedClaim:"A lens is a pair of functions, get and put, between a source and a view."},{sourceId:"SRC-CTFP-LENSES",locator:"25.4 Lenses",supportedClaim:"A lens law says that a field set to its previous value changes nothing."}],adaptationDescription:"The definition of a lens and its laws come from the article on bidirectional transformations and from chapter 25 of Category Theory for Programmers. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Write a lens for one field with `get` and `set`.",es:"Escribir una lente de un campo con `get` y `set`."},{en:"Compose two lenses to reach a deep field.",es:"Componer dos lentes para llegar a un campo profundo."},{en:"Test the three lens laws.",es:"Probar las tres leyes de las lentes."}],l=[{heading:{en:"A salary inside a job",es:"Un salario dentro de un trabajo"},paragraphs:[{en:"The field that you want is two boxes deep. You must open them, change one thing, and close them with nothing lost.",es:"El campo que quieres está dentro de dos cajas. Debes abrirlas, cambiar una cosa y cerrarlas sin perder nada."},{en:'The rule (fictional): "A member has a job, and the job has a salary and a city. The office can raise the salary by a percentage, and it can correct the city. All the other data stays the same, and the old record stays in the archive."',es:"La regla (ficticia): «Un miembro tiene un empleo, y el empleo tiene un salario y una ciudad. La oficina puede subir el salario un porcentaje y puede corregir la ciudad. Todos los demás datos quedan iguales, y el registro antiguo queda en el archivo»."},{en:"The old record must not change. So each change makes a new record.",es:"El registro antiguo no debe cambiar. Por eso cada cambio crea un registro nuevo."}]},{heading:{en:"A spread at each level",es:"Tres puntos en cada nivel"},paragraphs:[{en:"The simple solution writes a spread at each level: `{ ...member, job: { ...member.job, salary } }`. For two levels it is good code.",es:"La solución simple escribe tres puntos en cada nivel: `{ ...member, job: { ...member.job, salary } }`. Con dos niveles es buen código."},{en:"Each change repeats the full path. If you forget `...member.job`, the city is lost. TypeScript finds this mistake when the city is a required field, but not when it is optional.",es:"Cada cambio repite la ruta completa. Si olvidas `...member.job`, la ciudad se pierde. TypeScript encuentra este error cuando la ciudad es un campo requerido, pero no cuando es opcional."}],predict:{question:{en:"Somebody changes the order in the spread and writes `job: { salary, ...member.job }`. All the fields are required. What occurs?",es:"Alguien cambia el orden en la copia y escribe `job: { salary, ...member.job }`. Todos los campos son obligatorios. ¿Qué ocurre?"},options:[{text:{en:"The new salary is in the record.",es:"El salario nuevo está en el registro."},correct:!1,feedback:{en:"The last value wins, and `...member.job` comes last with the old salary.",es:"Gana el último valor, y `...member.job` llega al final con el salario antiguo."}},{text:{en:"The record keeps the old salary, and nobody sees it.",es:"El registro conserva el salario antiguo, y nadie lo ve."},correct:!1,feedback:{en:"The record would keep the old salary, but the compiler sees that `salary` is always overwritten.",es:"El registro conservaría el salario antiguo, pero el compilador ve que `salary` se sobrescribe siempre."}},{text:{en:"The compiler shows an error.",es:"El compilador muestra un error."},correct:!0,feedback:{en:"The error is TS2783: `...member.job` always overwrites `salary`. The order in a spread is part of the meaning.",es:"El error es TS2783: `...member.job` sobrescribe siempre `salary`. El orden en una copia es parte del significado."}}]}},{heading:{en:"Lenses",es:"Lentes"},paragraphs:[{en:"A `Lens<S, A>` is a path as a value. `get` reads the part `A` from the full record `S`. `set` gives a new full record with a new part.",es:"Una `Lens<S, A>` es una ruta como valor. `get` lee la parte `A` del registro completo `S`. `set` da un registro completo nuevo con una parte nueva."},{en:"Two lenses compose: `compose(job, salary)` goes first into the job and then to the salary. For `set`, it reads the job, sets the salary in it, and sets the job in the member. You write each level one time.",es:"Dos lentes se componen: `compose(job, salary)` entra primero en el empleo y después va al salario. En `set`, lee el empleo, pone el salario en él, y pone el empleo en el miembro. Escribes cada nivel una sola vez."},{en:"A good lens obeys the three laws below. `modify` uses the two functions: get, change, set.",es:"Una buena lente cumple las tres leyes de abajo. `modify` usa las dos funciones: obtener, cambiar, poner."}],statements:[{kind:"law",name:{en:"Law 1: set, then get",es:"Ley 1: poner y obtener"},formula:"get(set(s, a)) = a",meaning:{en:"You get what you set.",es:"Obtienes lo que pones."}},{kind:"law",name:{en:"Law 2: get, then set",es:"Ley 2: obtener y poner"},formula:"set(s, get(s)) = s",meaning:{en:"If you set what you get, nothing changes.",es:"Si pones lo que obtienes, nada cambia."}},{kind:"law",name:{en:"Law 3: set two times",es:"Ley 3: poner dos veces"},formula:"set(set(s, a), b) = set(s, b)",meaning:{en:"Only the last of two `set` calls counts.",es:"De dos llamadas a `set`, solo cuenta la última."}}],figure:{caption:{en:"To read the salary, go into the job and then to the salary. The dashed arrow is the composed lens: one path with one name.",es:"Para leer el salario, entra en el empleo y después ve al salario. La flecha discontinua es la lente compuesta: una ruta con un nombre."},diagram:{schemaVersion:1,kind:"commutative-diagram",id:"lens-triangle",title:"Two lenses as one path",objects:[{id:"w",label:"Worker"},{id:"j",label:"Job"},{id:"n",label:"number"}],arrows:[{id:"o",label:"job.get",from:"w",to:"j"},{id:"i",label:"salary.get",from:"j",to:"n"},{id:"c",label:"compose(job, salary).get",from:"w",to:"n"}],equations:[{id:"e1",statement:"salary.get ∘ job.get = compose(job, salary).get",left:["o","i"],right:["c"]}],layout:{nodes:[{id:"w",x:0,y:0},{id:"j",x:1,y:0},{id:"n",x:2,y:0}]}},values:{w:"P-1",j:"200001, Leon",n:"200001"},unit:{en:"Salary in cents.",es:"Salario en céntimos."},check:{question:{en:"You change the salary with `set`. Where must the city come from?",es:"Cambias el salario con `set`. ¿De dónde debe venir la ciudad?"},options:[{text:{en:"From the old job.",es:"Del empleo antiguo."},correct:!0,feedback:{en:"`set` reads the old job, changes one field and keeps the others.",es:"`set` lee el empleo antiguo, cambia un campo y conserva los demás."}},{text:{en:"From the new salary.",es:"Del salario nuevo."},correct:!1,feedback:{en:"The salary is one number. It does not contain the city.",es:"El salario es un número. No contiene la ciudad."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that the end of the first lens is the start of the second. It does not check the laws. `counting` in the checks file has a correct type, but its `set` also changes a counter.",es:"El compilador comprueba que el final de la primera lente sea el inicio de la segunda. No comprueba las leyes. `counting`, en el archivo de comprobaciones, tiene un tipo correcto, pero su `set` cambia también un contador."},{en:"The tests sample the raise, the correction and the three laws for one member.",es:"Las pruebas muestrean la subida, la corrección y las tres leyes con un miembro."},{en:"A proof for `compose` and law (1): `get` after `set` reads the job from a member where the job was just set. By law (1) of `job`, this is the new job. The new job had its salary set, so by law (1) of `salary` we read the new salary. The proof uses only the laws of the two parts, so the composition of two good lenses is good for law (1).",es:"Una demostración para `compose` y la ley (1): `get` después de `set` lee el empleo de un miembro donde se acaba de poner el empleo. Por la ley (1) de `job`, es el empleo nuevo. En el empleo nuevo se puso el salario, así que por la ley (1) de `salary` leemos el salario nuevo. La demostración usa solo las leyes de las dos partes, así que la composición de dos lentes buenas cumple la ley (1)."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"Continue in pension-lab. Compare nested spreads with a composed lens.",es:"Continúa en pension-lab. Compara los tres puntos anidados con una lente compuesta."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/lens-simple.ts
export interface Job {
  readonly salary: number;
  readonly city: string;
}
export interface Worker {
  readonly memberId: string;
  readonly job: Job;
}

export function simpleRaise(worker: Worker, percent: number): Worker {
  const salary = Math.floor((worker.job.salary * (100 + percent)) / 100);
  return { ...worker, job: { ...worker.job, salary } };
}
`,language:"typescript",kind:"code",comment:{en:"The path to the salary is in the function.",es:"La ruta al salario está en la función."}},{text:`// src/lens.ts
import type { Job, Worker } from './lens-simple.js';

export interface Lens<S, A> {
  readonly get: (whole: S) => A;
  readonly set: (whole: S, part: A) => S;
}

export const field =
  <S>() =>
  <K extends keyof S>(key: K): Lens<S, S[K]> => ({
    get: (whole) => whole[key],
    set: (whole, part) => ({ ...whole, [key]: part }),
  });

export const compose = <S, B, A>(outer: Lens<S, B>, inner: Lens<B, A>): Lens<S, A> => ({
  get: (whole) => inner.get(outer.get(whole)),
  set: (whole, part) => outer.set(whole, inner.set(outer.get(whole), part)),
});

export const modify =
  <S, A>(lens: Lens<S, A>, change: (part: A) => A) =>
  (whole: S): S =>
    lens.set(whole, change(lens.get(whole)));

const job = field<Worker>()('job');
export const salary = compose(job, field<Job>()('salary'));
export const city = compose(job, field<Job>()('city'));

export const raise = (percent: number) =>
  modify(salary, (cents) => Math.floor((cents * (100 + percent)) / 100));
`,language:"typescript",kind:"code",comment:{en:"`field` makes a lens for one key. `salary` and `city` are paths.",es:"`field` crea una lente de una clave. `salary` y `city` son rutas."}},{text:`// src/lens-checks.ts
import type { Job, Worker } from './lens-simple.js';
import { compose, field, salary, type Lens } from './lens.js';

// @ts-expect-error a salary has no field city.
export const wrongPath = () => compose(salary, field<Job>()('city'));

// @ts-expect-error the salary is a number.
export const textSalary = (worker: Worker): Worker => salary.set(worker, '3000');

// The type is correct, but each set also changes the counter.
export interface Counted {
  readonly value: number;
  readonly changes: number;
}
export const counting: Lens<Counted, number> = {
  get: (whole) => whole.value,
  set: (whole, value) => ({ value, changes: whole.changes + 1 }),
};
`,language:"typescript",kind:"code",comment:{en:"Two lines are expected errors. `counting` is not a good lens.",es:"Dos líneas son errores esperados. `counting` no es una buena lente."}},{text:`// test/lens.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleRaise } from '../dist/lens-simple.js';
import { city, raise, salary } from '../dist/lens.js';
import { counting } from '../dist/lens-checks.js';

const worker = { memberId: 'P-1', job: { salary: 200001, city: 'Leon' } };

test('the raise agrees with the simple solution', () => {
  assert.deepEqual(raise(10)(worker), simpleRaise(worker, 10));
  assert.equal(raise(10)(worker).job.salary, 220001);
});

test('a correction keeps the other data and the old record', () => {
  const next = city.set(worker, 'Vigo');
  assert.deepEqual(next, { memberId: 'P-1', job: { salary: 200001, city: 'Vigo' } });
  assert.equal(worker.job.city, 'Leon');
});

test('the three laws', () => {
  for (const [lens, a, b] of [[salary, 1, 2], [city, 'x', 'y']]) {
    assert.equal(lens.get(lens.set(worker, a)), a);
    assert.deepEqual(lens.set(worker, lens.get(worker)), worker);
    assert.deepEqual(lens.set(lens.set(worker, a), b), lens.set(worker, b));
  }
});

test('the counting lens breaks the second law', () => {
  const whole = { value: 5, changes: 0 };
  assert.notDeepEqual(counting.set(whole, counting.get(whole)), whole);
});
`,language:"javascript",kind:"code",comment:{en:"The last test is a counterexample.",es:"La última prueba es un contraejemplo."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/lens.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},d=[{id:"M31.L1.P1",question:{en:"Calculate `salary.get(salary.set(worker, 5))` and `salary.set(worker, 5).job.city` for the worker in the test.",es:"Calcula `salary.get(salary.set(worker, 5))` y `salary.set(worker, 5).job.city` con el `worker` de la prueba."},answer:{en:"The first is 5, by law (1). The second is `Leon`, because `set` changes only the salary.",es:"El primero es 5, por la ley (1). El segundo es `Leon`, porque `set` cambia solo el salario."}},{id:"M31.L1.P2",question:{en:"A lens reads an amount in euros from a record in cents: `get` divides by 100, and `set` writes `Math.round(euros * 100)`. The record has 1234 cents. Is law (1) true for `set` with 12.345 euros?",es:"Una lente lee un importe en euros de un registro en céntimos: `get` divide entre 100, y `set` escribe `Math.round(euros * 100)`. El registro tiene 1234 céntimos. ¿Es verdad la ley (1) para `set` con 12.345 euros?"},answer:{en:"No. `set` writes a whole number of cents, so `get` gives 12.35 or 12.34 and not 12.345. The law is true only for amounts with whole cents. So the lens needs a type or a check for such amounts.",es:"No. `set` escribe un número entero de céntimos, así que `get` da 12.35 o 12.34 y no 12.345. La ley es verdad solo con importes de céntimos enteros. Por eso la lente necesita un tipo o una comprobación de esos importes."}},{id:"M31.L1.P3",question:{en:'New fictional rule: "The city is now in an address, and the address is in the job." What do you change? What does not change?',es:"Regla ficticia nueva: «La ciudad está ahora en una dirección, y la dirección está en el empleo». ¿Qué cambias? ¿Qué no cambia?"},answer:{en:"Add `interface Address { readonly city: string }`, and give `Job` the field `address` in place of `city`. The path becomes `compose(job, compose(field<Job>()('address'), field<Address>()('city')))`. The callers of `city.set` and `city.get` do not change. The data in the tests must change, and the test that reads `worker.job.city` must read `worker.job.address.city`.",es:"Añade `interface Address { readonly city: string }` y da a `Job` el campo `address` en lugar de `city`. La ruta pasa a ser `compose(job, compose(field<Job>()('address'), field<Address>()('city')))`. El código que llama a `city.set` y `city.get` no cambia. Los datos de las pruebas deben cambiar, y la prueba que lee `worker.job.city` debe leer `worker.job.address.city`."}}],u={schemaVersion:5,id:e,moduleId:"M31",title:s,concepts:a,instructionalContract:o,prerequisites:t,version:n,provenance:r,objectives:i,sections:l,example:c,practice:d};export{a as concepts,u as default,c as example,e as id,o as instructionalContract,m as moduleId,i as objectives,d as practice,t as prerequisites,r as provenance,p as schemaVersion,l as sections,s as title,n as version};
//# sourceMappingURL=m31.l1-oddjoRS3.js.map
