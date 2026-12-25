const u=5,e="M32.L1",p="M32",a={en:"Search and keep a record",es:"Busca y guarda un registro"},n=["C-MONAD-TRANSFORMERS"],t={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M31"],lessons:[]},o={minimum:"7.0.2",features:["generics","indexed-access","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-MONAD-TRANSFORMER",locator:"Monad transformer",supportedClaim:"A monad transformer takes a monad and gives a monad."},{sourceId:"SRC-WIKI-MONAD-OPTION",locator:"The option monad transformer",supportedClaim:"The option monad transformer puts an optional value in another monad."},{sourceId:"SRC-CTFP-MONAD-COMPOSE",locator:"21.3 Conclusion",supportedClaim:"Monads do not compose easily with each other."}],adaptationDescription:"The option transformer comes from the article on monad transformers, and the limit of composition comes from chapter 21 of Category Theory for Programmers. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Explain why two monads need new code to work together.",es:"Explicar por qué dos mónadas necesitan código nuevo para trabajar juntas."},{en:"Write the option transformer for another monad.",es:"Escribir el transformador de opción para otra mónada."},{en:"Use `lift` for a step that cannot fail.",es:"Usar `lift` en un paso que no puede fallar."}],l=[{heading:{en:"A search that leaves a trail",es:"Una búsqueda que deja rastro"},paragraphs:[{en:"The search found nothing, and that is acceptable. But the auditor still wants to know where you looked.",es:"La búsqueda no encontró nada, y eso es aceptable. Pero la persona que audita quiere saber dónde buscaste."},{en:'The rule (fictional): "Find the employer of a member, and then the rate of this employer. Each search can fail. Write each search in the audit record, also when the search fails. After a failure, do not search more."',es:"La regla (ficticia): «Encuentra el empleador de un miembro y después la tasa de ese empleador. Cada búsqueda puede fallar. Escribe cada búsqueda en el registro de auditoría, también cuando falla. Después de un fallo, no busques más»."},{en:"There are two effects: a value can be absent, and each step adds a line to a record.",es:"Hay dos efectos: un valor puede faltar, y cada paso añade una línea a un registro."}]},{heading:{en:"A log and two `if` statements",es:"Un registro y dos sentencias `if`"},paragraphs:[{en:"The simple solution has a variable `log`, two searches and one `if` after each search. With two steps it is clear and correct.",es:"La solución simple tiene una variable `log`, dos búsquedas y un `if` después de cada búsqueda. Con dos pasos es clara y correcta."},{en:"With five steps there are five `if` statements and five joins of the record. If one join is missing, the audit record is not complete, and nobody sees it.",es:"Con cinco pasos hay cinco `if` y cinco uniones del registro. Si falta una unión, el registro de auditoría no está completo, y nadie lo ve."}],predict:{question:{en:"The table has no member `P-7`. How many lines does the record of this search have?",es:"La tabla no tiene al miembro `P-7`. ¿Cuántas líneas tiene el registro de esta búsqueda?"},options:[{text:{en:"0",es:"0"},correct:!1,feedback:{en:"The rule asks for a line also when the search fails.",es:"La regla pide una línea también cuando la búsqueda falla."}},{text:{en:"1",es:"1"},correct:!0,feedback:{en:"The line for the employer is there. The search for the rate does not start.",es:"La línea del empleador está ahí. La búsqueda de la tasa no empieza."}},{text:{en:"2",es:"2"},correct:!1,feedback:{en:"There is no employer, so there is no second search.",es:"No hay empleador, así que no hay una segunda búsqueda."}}]}},{heading:{en:"The transformer",es:"El transformador"},paragraphs:[{en:"Module 26 shows `chain` for one effect. Here one step gives `Logged<Option<A>>`. The `chain` of `Logged` gives an `Option<A>` to the next step, but the next step wants an `A`. So the two `chain` functions are not sufficient.",es:"El módulo 26 muestra `chain` para un efecto. Aquí un paso da `Logged<Option<A>>`. El `chain` de `Logged` da un `Option<A>` al paso siguiente, pero el paso siguiente quiere un `A`. Por eso las dos funciones `chain` no son suficientes."},{en:"`optionT(monad)` takes the monad on the outside and gives a new `chain`. It uses the outer `chain`. If the inner value is present, it calls the next step. If it is absent, it stops with `none`. It asks nothing about the record, so it works for each outer monad.",es:"`optionT(monad)` toma la mónada exterior y da un nuevo `chain`. Usa el `chain` exterior. Si el valor interior está presente, llama al paso siguiente. Si falta, para con `none`. No pregunta nada sobre el registro, así que trabaja con cualquier mónada exterior."},{en:"`lift` takes a step with only the outer effect and puts its value in `some`. Use it for a step that writes a line and cannot fail.",es:"`lift` toma un paso con solo el efecto exterior y pone su valor en `some`. Úsalo en un paso que escribe una línea y no puede fallar."}],figure:{caption:{en:"Two calls of `memberRate`. Each arrow is one search, and it writes one line in the record. A call that comes to `none` has no value, but its lines stay.",es:"Dos llamadas a `memberRate`. Cada flecha es una búsqueda, y escribe una línea en el registro. Una llamada que llega a `none` no tiene valor, pero sus líneas se quedan."},diagram:{schemaVersion:1,kind:"directed-graph",id:"searches",title:"Each arrow writes one line",objects:[{id:"a",label:"P-1"},{id:"b",label:"E-1"},{id:"c",label:"5"},{id:"d",label:"P-2"},{id:"e",label:"E-9"},{id:"f",label:"none"}],arrows:[{id:"i",label:"employer",from:"a",to:"b"},{id:"j",label:"rate",from:"b",to:"c"},{id:"k",label:"employer",from:"d",to:"e"},{id:"l",label:"rate",from:"e",to:"f"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"b",x:1,y:0},{id:"c",x:2,y:0},{id:"d",x:0,y:1},{id:"e",x:1,y:1},{id:"f",x:2,y:1}]}},check:{question:{en:"The office adds a rate for `E-9`. What changes in the result for `P-2`?",es:"La oficina añade una tasa para `E-9`. ¿Qué cambia en el resultado de `P-2`?"},options:[{text:{en:"Only the value",es:"Solo el valor"},correct:!0,feedback:{en:"The two searches occurred before also. Now the second one finds a rate.",es:"Las dos búsquedas ocurrían también antes. Ahora la segunda encuentra una tasa."}},{text:{en:"Only the record",es:"Solo el registro"},correct:!1,feedback:{en:"The record had the two lines already.",es:"El registro ya tenía las dos líneas."}},{text:{en:"The value and the record",es:"El valor y el registro"},correct:!1,feedback:{en:"A search writes its line before anybody knows if it finds a value.",es:"Una búsqueda escribe su línea antes de que alguien sepa si encuentra un valor."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that the steps fit, and that you do not use an optional value as a normal value. It does not check that each search writes a line.",es:"El compilador comprueba que los pasos encajen y que no uses un valor opcional como un valor normal. No comprueba que cada búsqueda escriba una línea."},{en:"The tests sample a complete search and a failure at each step. They compare the value and the record.",es:"Las pruebas muestrean una búsqueda completa y un fallo en cada paso. Comparan el valor y el registro."},{en:"A proof about a failure: if the first step gives `none` with the record `l`, the new `chain` calls `monad.of(none)`. For `Logged`, `of` has an empty record. The outer `chain` joins `l` and the empty record, and this is `l`. So the line of the failed search stays, and no line comes after it.",es:"Una demostración sobre un fallo: si el primer paso da `none` con el registro `l`, el nuevo `chain` llama a `monad.of(none)`. En `Logged`, `of` tiene un registro vacío. El `chain` exterior une `l` y el registro vacío, y esto es `l`. Por eso la línea de la búsqueda fallida se queda, y ninguna línea llega después."}],evidence:["compiler","tests","proof"]}],d={intro:{en:"Continue in pension-lab. Compare checks by hand with an option transformer.",es:"Continúa en pension-lab. Compara las comprobaciones a mano con un transformador de opción."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/search-simple.ts
export const employers: ReadonlyMap<string, string> = new Map([
  ['P-1', 'E-1'],
  ['P-2', 'E-9'],
]);
export const rates: ReadonlyMap<string, number> = new Map([['E-1', 5]]);

export function simpleRate(memberId: string) {
  const log: string[] = [];
  log.push(\`employer of \${memberId}\`);
  const employer = employers.get(memberId);
  if (employer === undefined) return { value: undefined, log };
  log.push(\`rate of \${employer}\`);
  return { value: rates.get(employer), log };
}
`,language:"typescript",kind:"code",comment:{en:"A `Map` gives the value for a key, or `undefined`. The data is synthetic.",es:"Un `Map` da el valor de una clave, o `undefined`. Los datos son sintéticos."}},{text:`// src/search.ts
import { employers, rates } from './search-simple.js';

export type Option<A> = { readonly tag: 'none' } | { readonly tag: 'some'; readonly value: A };
export interface Logged<A> {
  readonly value: A;
  readonly log: readonly string[];
}
export interface Kinds<A> {
  readonly logged: Logged<A>;
  readonly list: readonly A[];
}
export interface Monad<F extends keyof Kinds<unknown>> {
  readonly of: <A>(value: A) => Kinds<A>[F];
  readonly chain: <A, B>(x: Kinds<A>[F], next: (value: A) => Kinds<B>[F]) => Kinds<B>[F];
}

export const logged: Monad<'logged'> = {
  of: (value) => ({ value, log: [] }),
  chain: (x, next) => {
    const y = next(x.value);
    return { value: y.value, log: [...x.log, ...y.log] };
  },
};

export const optionT = <F extends keyof Kinds<unknown>>(monad: Monad<F>) => ({
  of: <A>(value: A): Kinds<Option<A>>[F] => monad.of<Option<A>>({ tag: 'some', value }),
  chain: <A, B>(
    x: Kinds<Option<A>>[F],
    next: (value: A) => Kinds<Option<B>>[F],
  ): Kinds<Option<B>>[F] =>
    monad.chain<Option<A>, Option<B>>(x, (option) =>
      option.tag === 'some' ? next(option.value) : monad.of<Option<B>>({ tag: 'none' }),
    ),
  lift: <A>(x: Kinds<A>[F]): Kinds<Option<A>>[F] =>
    monad.chain<A, Option<A>>(x, (value) => monad.of<Option<A>>({ tag: 'some', value })),
});

export const search = optionT(logged);

const find = <A>(table: ReadonlyMap<string, A>, name: string) => (key: string) => {
  const value = table.get(key);
  const option: Option<A> = value === undefined ? { tag: 'none' } : { tag: 'some', value };
  return { value: option, log: [\`\${name} of \${key}\`] };
};
export const employerOf = find(employers, 'employer');
export const rateOf = find(rates, 'rate');

export const memberRate = (memberId: string): Logged<Option<number>> =>
  search.chain<string, number>(employerOf(memberId), rateOf);
`,language:"typescript",kind:"code",comment:{en:"`Kinds` is the table of containers from lesson 21.2. `memberRate` has no `if`.",es:"`Kinds` es la tabla de contenedores de la lección 21.2. `memberRate` no tiene ningún `if`."}},{text:`// src/search-checks.ts
import { employerOf, logged, memberRate, rateOf } from './search.js';

// @ts-expect-error the chain of Logged gives an option, and rateOf needs a text.
export const plainChain = () => logged.chain(employerOf('P-1'), rateOf);

// @ts-expect-error the rate can be absent.
export const direct = (): number => memberRate('P-1').value.value;
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors.",es:"Las dos líneas marcadas son errores esperados."}},{text:`// test/search.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleRate } from '../dist/search-simple.js';
import { memberRate, search } from '../dist/search.js';

const some = (value) => ({ tag: 'some', value });
const none = { tag: 'none' };

test('a complete search writes two lines', () => {
  assert.deepEqual(memberRate('P-1'), {
    value: some(5),
    log: ['employer of P-1', 'rate of E-1'],
  });
});

test('a failure stops the search and keeps the record', () => {
  assert.deepEqual(memberRate('P-7'), { value: none, log: ['employer of P-7'] });
  assert.deepEqual(memberRate('P-2'), { value: none, log: ['employer of P-2', 'rate of E-9'] });
});

test('the record agrees with the simple solution', () => {
  for (const id of ['P-1', 'P-2', 'P-7']) {
    assert.deepEqual(memberRate(id).log, simpleRate(id).log);
  }
});

test('lift adds a step that cannot fail', () => {
  const note = (rate) => search.lift({ value: rate * 2, log: ['double'] });
  assert.deepEqual(search.chain(memberRate('P-1'), note), {
    value: some(10),
    log: ['employer of P-1', 'rate of E-1', 'double'],
  });
});
`,language:"javascript",kind:"code",comment:{en:"The second test looks at the record after a failure.",es:"La segunda prueba mira el registro después de un fallo."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/search.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},c=[{id:"M32.L1.P1",question:{en:"Give the value and the record of `search.chain(search.of('P-1'), employerOf)`. Which law of module 26 is this?",es:"Da el valor y el registro de `search.chain(search.of('P-1'), employerOf)`. ¿Qué ley del módulo 26 es esta?"},answer:{en:"The value is `some('E-1')`, and the record is `['employer of P-1']`. It is equal to `employerOf('P-1')`. This is the left identity law.",es:"El valor es `some('E-1')`, y el registro es `['employer of P-1']`. Es igual a `employerOf('P-1')`. Es la ley de identidad por la izquierda."}},{id:"M32.L1.P2",question:{en:"Write the outer monad `list` for the table. What does `optionT(list)` mean for a search with many answers?",es:"Escribe la mónada exterior `list` de la tabla. ¿Qué significa `optionT(list)` en una búsqueda con muchas respuestas?"},answer:{en:"`of: (value) => [value]` and `chain: (x, next) => x.flatMap((value) => next(value))`. The result is a list of options: each answer can be present or absent. An absent answer stays in the list as `none`, and the other answers continue.",es:"`of: (value) => [value]` y `chain: (x, next) => x.flatMap((value) => next(value))`. El resultado es una lista de opciones: cada respuesta puede estar o faltar. Una respuesta que falta se queda en la lista como `none`, y las demás continúan."}},{id:"M32.L1.P3",question:{en:'New fictional rule: "After the rate, find the limit of the rate in a third table. A rate can have no limit there." The third table has rates as text keys. Write the new last step.',es:"Regla ficticia nueva: «Después de la tasa, encuentra el límite de la tasa en una tercera tabla. Una tasa puede no tener límite ahí». La tercera tabla tiene las tasas como claves de texto. Escribe el último paso nuevo."},answer:{en:"Add a table `limits: ReadonlyMap<string, number>` and `const limitOf = find(limits, 'limit')`. Then write `search.chain<number, number>(memberRate(id), (rate) => limitOf(String(rate)))`. The record gets the line `limit of 5` for the member P-1. No earlier step changes.",es:"Añade una tabla `limits: ReadonlyMap<string, number>` y `const limitOf = find(limits, 'limit')`. Después escribe `search.chain<number, number>(memberRate(id), (rate) => limitOf(String(rate)))`. El registro recibe la línea `limit of 5` con el miembro P-1. Ningún paso anterior cambia."}}],m={schemaVersion:5,id:e,moduleId:"M32",title:a,concepts:n,instructionalContract:t,prerequisites:s,version:o,provenance:r,objectives:i,sections:l,example:d,practice:c};export{n as concepts,m as default,d as example,e as id,t as instructionalContract,p as moduleId,i as objectives,c as practice,s as prerequisites,r as provenance,u as schemaVersion,l as sections,a as title,o as version};
//# sourceMappingURL=m32.l1-CJUUklNZ.js.map
