const c=5,e="M32.L1",h="M32",a={en:"Search and keep a record",es:"Busca y guarda un registro"},n=["C-MONAD-TRANSFORMERS"],t={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},o={modules:["M31"],lessons:[]},s={minimum:"7.0.2",features:["generics","indexed-access","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-MONAD-TRANSFORMER",locator:"Monad transformer",supportedClaim:"A monad transformer takes a monad and gives a monad."},{sourceId:"SRC-WIKI-MONAD-OPTION",locator:"The option monad transformer",supportedClaim:"The option monad transformer puts an optional value in another monad."},{sourceId:"SRC-CTFP-MONAD-COMPOSE",locator:"21.3 Conclusion",supportedClaim:"Monads do not compose easily with each other."}],adaptationDescription:"The option transformer comes from the article on monad transformers, and the limit of composition comes from chapter 21 of Category Theory for Programmers. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Explain why two monads don't simply work together.",es:"Explicar por qué dos mónadas no trabajan juntas sin más."},{en:'Write a helper that adds "perhaps nothing" to any other monad.',es:"Escribir una función que añada «quizá nada» a cualquier otra mónada."},{en:"Fit in a step that can't fail, with `lift`.",es:"Encajar un paso que no puede fallar, con `lift`."}],l=[{heading:{en:"A search that leaves a trail",es:"Una búsqueda que deja rastro"},paragraphs:[{en:`You've lost your keys. You've looked in your coat, in the kitchen and under the sofa. "Where have you looked?" asks somebody who'd like to help. It's a good question, and it's still a good question if you haven't found anything.`,es:"Has perdido las llaves. Has mirado en el abrigo, en la cocina y debajo del sofá. «¿Dónde has mirado?», pregunta alguien que quiere ayudarte. Es una buena pregunta, y lo sigue siendo aunque no hayas encontrado nada."},{en:'The rule (fictional): "Find the employer of a member, and then the rate of this employer. Each search can fail. Write each search in the audit record, also when the search fails. After a failure, do not search more."',es:"La regla (ficticia): «Busca la empresa de un miembro y después la tasa de esa empresa. Cada búsqueda puede fallar. Escribe cada búsqueda en el registro de auditoría, también cuando falle. Después de un fallo, no busques más»."},{en:"So two things happen at once here. You may come back with nothing, and in any case you leave a trail. Each of the two you know already. But how do they go together?",es:"Así que aquí pasan dos cosas a la vez. Puede que vuelvas sin nada y, en cualquier caso, dejas un rastro. Cada una ya la conoces. Pero ¿cómo van juntas?"}]},{heading:{en:"Write it down, look, ask, and again",es:"Apunta, mira, pregunta, y otra vez"},paragraphs:[{en:"A list called `log`, two searches, and after each one an `if`. With two steps that's clear, and you wouldn't want it any other way.",es:"Una lista llamada `log`, dos búsquedas y, después de cada una, un `if`. Con dos pasos es claro, y no lo querrías de otra manera."},{en:"With five steps there are five `if`s and five lines that write in the log. All of them look alike, so your eye slides over them. One day somebody puts in a sixth step and forgets its line in the log. The program goes on finding the right rates, and that the trail has a gap comes out at the audit.",es:"Con cinco pasos hay cinco `if` y cinco líneas que apuntan en el registro. Todas se parecen, así que la vista resbala por encima. Un día alguien añade un sexto paso y olvida su línea del registro. El programa sigue encontrando las tasas correctas, y que el rastro tiene un hueco se descubre en la auditoría."}],predict:{question:{en:"There's no member `P-7` in the table. How many lines are there in the record of this search?",es:"En la tabla no hay ningún miembro `P-7`. ¿Cuántas líneas hay en el registro de esta búsqueda?"},options:[{text:{en:"0",es:"0"},correct:!1,feedback:{en:"We did look, and the rule wants a line for each search, whether we find something or not.",es:"Hemos buscado, y la regla quiere una línea por cada búsqueda, encontremos algo o no."}},{text:{en:"1",es:"1"},correct:!0,feedback:{en:"Right. We looked for the employer, and that's in the record. There was nothing to look for after that.",es:"Eso es. Buscamos la empresa, y eso está en el registro. Después ya no había nada que buscar."}},{text:{en:"2",es:"2"},correct:!1,feedback:{en:"Without an employer, whose rate would you look for? The second search never happens.",es:"Sin empresa, ¿la tasa de quién buscarías? La segunda búsqueda no llega a hacerse."}}]}},{heading:{en:"Look into both boxes",es:"Mira en las dos cajas"},paragraphs:[{en:"Each step gives a `Logged<Option<A>>`: outside a box with a trail, inside a box that may be empty. In module 26 you learned `chain` for one box. If you use the `chain` of `Logged` here, it opens the outer box, looks after the trail and hands the next step what's inside. But that's an `Option<A>`, still packed, and the next step wants an `A`. It doesn't fit, and there's no general way to make one `chain` out of any two.",es:"Cada paso da un `Logged<Option<A>>`: por fuera, una caja con un rastro; por dentro, una caja que puede estar vacía. En el módulo 26 aprendiste `chain` para una caja. Si usas aquí el `chain` de `Logged`, abre la caja de fuera, se ocupa del rastro y le pasa al siguiente paso lo que hay dentro. Pero eso es un `Option<A>`, todavía empaquetado, y el siguiente paso quiere un `A`. No encaja, y no hay una manera general de hacer un solo `chain` a partir de dos cualesquiera."},{en:"But with \"perhaps nothing\" on the inside, there is a way. Let the outer `chain` open its box. Then look into the inner one. If there's a value, go on with the next step. If there isn't, stop, and say `none`. That's all there is to `optionT(monad)`. Notice what isn't in it: not a word about trails. It works with whatever is outside. Something that takes a monad and gives you a monad with one more ability is called a **monad transformer**.",es:"Pero con «quizá nada» por dentro, sí la hay. Deja que el `chain` de fuera abra su caja. Mira después en la de dentro. Si hay un valor, sigue con el siguiente paso. Si no, para y di `none`. Eso es todo lo que hace `optionT(monad)`. Fíjate en lo que no aparece: ni una palabra sobre rastros. Funciona con lo que haya fuera, sea lo que sea. Algo que toma una mónada y te da una mónada con una habilidad más se llama **transformador de mónadas**."},{en:"And if a step only leaves a trail and can't fail? Then it gives you a `Logged<A>`, and the inner box is missing. `lift` puts it around.",es:"¿Y si un paso solo deja rastro y no puede fallar? Entonces te da un `Logged<A>`, y falta la caja de dentro. `lift` se la pone."}],figure:{caption:{en:"Two calls of `memberRate`. Each arrow is a search, and leaves a line behind. If you end up at `none`, you have no value, but the lines are still there.",es:"Dos llamadas a `memberRate`. Cada flecha es una búsqueda y deja una línea. Si acabas en `none`, no tienes ningún valor, pero las líneas siguen ahí."},diagram:{schemaVersion:1,kind:"directed-graph",id:"searches",title:"Each arrow writes one line",objects:[{id:"a",label:"P-1"},{id:"b",label:"E-1"},{id:"c",label:"5"},{id:"d",label:"P-2"},{id:"e",label:"E-9"},{id:"f",label:"none"}],arrows:[{id:"i",label:"employer",from:"a",to:"b"},{id:"j",label:"rate",from:"b",to:"c"},{id:"k",label:"employer",from:"d",to:"e"},{id:"l",label:"rate",from:"e",to:"f"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"b",x:1,y:0},{id:"c",x:2,y:0},{id:"d",x:0,y:1},{id:"e",x:1,y:1},{id:"f",x:2,y:1}]}},check:{question:{en:"The office puts a rate for `E-9` into the table. What's different now in the result for `P-2`?",es:"La oficina pone en la tabla una tasa para `E-9`. ¿Qué cambia ahora en el resultado de `P-2`?"},options:[{text:{en:"Only the value",es:"Solo el valor"},correct:!0,feedback:{en:"Right. We made both searches before too. Now the second one finds something.",es:"Eso es. Antes también hacíamos las dos búsquedas. Ahora la segunda encuentra algo."}},{text:{en:"Only the record",es:"Solo el registro"},correct:!1,feedback:{en:"Both lines were there already.",es:"Las dos líneas ya estaban ahí."}},{text:{en:"The value and the record",es:"El valor y el registro"},correct:!1,feedback:{en:"A search writes its line before anybody knows how it'll turn out.",es:"Una búsqueda escribe su línea antes de que nadie sepa cómo va a acabar."}}]}}},{heading:{en:"Does the trail survive?",es:"¿Sobrevive el rastro?"},paragraphs:[{en:"The compiler checks that the steps fit together, and that nobody uses a value that may be missing. If a search forgets to write its line, it won't notice. But now there's only one place where that could happen, in `find`.",es:"El compilador comprueba que los pasos encajen y que nadie use un valor que puede faltar. Si una búsqueda olvida escribir su línea, no se da cuenta. Pero ahora solo hay un sitio donde eso podría pasar, en `find`."},{en:"The tests let the search succeed, and fail at each of the two steps, and they always compare the trail as well.",es:"Las pruebas hacen que la búsqueda salga bien y que falle en cada uno de los dos pasos, y siempre comparan también el rastro."},{en:"What if the first step fails, with the trail `l`? Then `optionT` calls `monad.of(none)`, and for `Logged`, `of` has an empty trail. The outer `chain` joins the two trails: `l` and nothing. That's `l`. So the line of the search that failed is kept, and none comes after it. That's just what the rule wanted.",es:"¿Y si falla el primer paso, con el rastro `l`? Entonces `optionT` llama a `monad.of(none)`, y con `Logged`, `of` lleva un rastro vacío. El `chain` de fuera une los dos rastros: `l` y nada. Eso es `l`. Así que la línea de la búsqueda fallida se conserva, y no viene ninguna detrás. Es justo lo que quería la regla."}],evidence:["compiler","tests","proof"]}],d={intro:{en:"In `pension-lab`, teach a search to leave a trail and to come back with nothing.",es:"En `pension-lab`, enseña a una búsqueda a dejar rastro y a volver sin nada."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/search-simple.ts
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
`,language:"typescript",kind:"code",comment:{en:"A `Map` is a table: you give it a key, and get the value or `undefined`. All the data is made up.",es:"Un `Map` es una tabla: le das una clave y obtienes el valor o `undefined`. Todos los datos son inventados."}},{text:`// src/search.ts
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
`,language:"typescript",kind:"code",comment:{en:"Take your time with `optionT`. Everything outside comes from `monad`, and the only question it asks is `option.tag === 'some'`. In `memberRate`, there isn't a single `if` left. (`Kinds` is the table from lesson 21.2.)",es:"Tómate tu tiempo con `optionT`. Todo lo de fuera viene de `monad`, y la única pregunta que hace es `option.tag === 'some'`. En `memberRate` no queda ni un `if`. (`Kinds` es la tabla de la lección 21.2)."}},{text:`// src/search-checks.ts
import { employerOf, logged, memberRate, rateOf } from './search.js';

// @ts-expect-error the chain of Logged gives an option, and rateOf needs a text.
export const plainChain = () => logged.chain(employerOf('P-1'), rateOf);

// @ts-expect-error the rate can be absent.
export const direct = (): number => memberRate('P-1').value.value;
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose. The first is the one we've been talking about: a single `chain` isn't enough.",es:"Dos errores a propósito. El primero es del que hemos hablado: con un solo `chain` no basta."}},{text:`// test/search.test.js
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
`,language:"javascript",kind:"code",comment:{en:"The second test looks at the trail after a failure. The last one fits in a step that can't fail.",es:"La segunda prueba mira el rastro después de un fallo. La última encaja un paso que no puede fallar."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/search.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},u=[{id:"M32.L1.P1",question:{en:"What are the value and the record of `search.chain(search.of('P-1'), employerOf)`? You've seen this in module 26. Which law is it?",es:"¿Cuáles son el valor y el registro de `search.chain(search.of('P-1'), employerOf)`? Esto lo viste en el módulo 26. ¿Qué ley es?"},answer:{en:"The value is `some('E-1')`, and the record is `['employer of P-1']`, just as if you'd called `employerOf('P-1')`. It's left identity: wrap something up and go straight on, and you might as well not have wrapped it.",es:"El valor es `some('E-1')`, y el registro es `['employer of P-1']`, igual que si hubieras llamado a `employerOf('P-1')`. Es la identidad izquierda: si envuelves algo y sigues enseguida, lo mismo daba no envolverlo."}},{id:"M32.L1.P2",question:{en:"The table `Kinds` also has a row for lists. Write the monad `list` for it. What could `optionT(list)` be good for?",es:"La tabla `Kinds` tiene también una fila para las listas. Escribe la mónada `list`. ¿Para qué podría servir `optionT(list)`?"},answer:{en:"`of: (value) => [value]` and `chain: (x, next) => x.flatMap((value) => next(value))`. Then you have a search that can have several answers, and some of them may be empty. An empty one stays in the list as `none`, and the others go on. You didn't have to touch `optionT` for that.",es:"`of: (value) => [value]` y `chain: (x, next) => x.flatMap((value) => next(value))`. Entonces tienes una búsqueda que puede dar varias respuestas, y algunas pueden estar vacías. Una vacía se queda en la lista como `none`, y las demás siguen. Para eso no has tenido que tocar `optionT`."}},{id:"M32.L1.P3",question:{en:'A new fictional rule: "After the rate, find the limit of the rate in a third table. A rate can have no limit there." In the third table, the keys are rates as texts. Write the new last step.',es:"Una nueva regla ficticia: «Después de la tasa, busca el límite de la tasa en una tercera tabla. Ahí una tasa puede no tener límite». En la tercera tabla, las claves son tasas escritas como texto. Escribe el nuevo último paso."},answer:{en:"You need a table `limits: ReadonlyMap<string, number>` and `const limitOf = find(limits, 'limit')`. And then: `search.chain<number, number>(memberRate(id), (rate) => limitOf(String(rate)))`. For P-1, the line `limit of 5` joins the trail. You didn't write an `if`, and nobody had to think of the log.",es:"Necesitas una tabla `limits: ReadonlyMap<string, number>` y `const limitOf = find(limits, 'limit')`. Y después: `search.chain<number, number>(memberRate(id), (rate) => limitOf(String(rate)))`. Con P-1, la línea `limit of 5` se suma al rastro. No has escrito ningún `if`, y nadie ha tenido que acordarse del registro."}}],p={schemaVersion:5,id:e,moduleId:"M32",title:a,concepts:n,instructionalContract:t,prerequisites:o,version:s,provenance:r,objectives:i,sections:l,example:d,practice:u};export{n as concepts,p as default,d as example,e as id,t as instructionalContract,h as moduleId,i as objectives,u as practice,o as prerequisites,r as provenance,c as schemaVersion,l as sections,a as title,s as version};
//# sourceMappingURL=m32.l1-DlGxpnUN.js.map
