const u=5,e="M33.L1",m="M33",s={en:"Write a rule with one meaning",es:"Escribe una regla con un solo significado"},a=["C-CONTROLLED-LANGUAGE"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},t={modules:["M32"],lessons:[]},o={minimum:"7.0.2",features:["discriminated-unions","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},i={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-CNL",locator:"Controlled natural language",supportedClaim:"A controlled natural language restricts grammar and vocabulary to reduce ambiguity."},{sourceId:"SRC-WIKI-SRS-QUALITY",locator:"Requirement quality",supportedClaim:"A requirement must be necessary, appropriate and unambiguous."}],adaptationDescription:"The definition of a controlled language and the quality of a requirement come from two encyclopedia articles. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Find two meanings of one sentence.",es:"Encontrar dos significados de una frase."},{en:"Write a rule with fixed sentence forms.",es:"Escribir una regla con formas fijas de frase."},{en:"Calculate the cases that you must ask about.",es:"Calcular los casos sobre los que debes preguntar."}],c=[{heading:{en:"One sentence, two answers",es:"Una frase, dos respuestas"},paragraphs:[{en:"The next sentence looks clear. Read it, and then ask a friend what it means. You can get a surprise.",es:"La frase siguiente parece clara. Léela y después pregunta a otra persona qué significa. Puedes llevarte una sorpresa."},{en:'The rule (fictional): "A member can retire if the member is 60 or has 30 years of service and has no debt."',es:"La regla (ficticia): «Un miembro puede jubilarse si tiene 60 años o tiene 30 años de servicio y no tiene deudas»."},{en:"A member is 60 and has a debt. Can this member retire? The sentence has two answers. No code can be correct before the office selects one of them.",es:"Un miembro tiene 60 años y tiene una deuda. ¿Puede jubilarse? La frase tiene dos respuestas. Ningún código puede ser correcto antes de que la oficina elija una de ellas."}]},{heading:{en:"Write the two meanings",es:"Escribe los dos significados"},paragraphs:[{en:"The simple solution is to write the two meanings as two functions, and to ask the office. In TypeScript, `a || b && c` means `a || (b && c)`. But a person who reads the sentence does not know this order.",es:"La solución simple es escribir los dos significados como dos funciones y preguntar a la oficina. En TypeScript, `a || b && c` significa `a || (b && c)`. Pero una persona que lee la frase no conoce este orden."},{en:"For two conditions, this is sufficient. For a long rule it is not easy to see which cases you must ask about.",es:"Con dos condiciones, es suficiente. En una regla larga no es fácil ver sobre qué casos debes preguntar."}],table:{caption:{en:"The 2 of the 8 combinations for which the two meanings give different answers",es:"Las 2 de las 8 combinaciones en las que los dos significados dan respuestas distintas"},columns:[{en:"60 years",es:"60 años"},{en:"30 of service",es:"30 de servicio"},{en:"No debt",es:"Sin deudas"},{en:"`a || (b && c)`",es:"`a || (b && c)`"},{en:"`(a || b) && c`",es:"`(a || b) && c`"}],rows:[[{en:"yes",es:"sí"},{en:"yes",es:"sí"},{en:"no",es:"no"},{en:"can retire",es:"puede jubilarse"},{en:"cannot",es:"no puede"}],[{en:"yes",es:"sí"},{en:"no",es:"no"},{en:"no",es:"no"},{en:"can retire",es:"puede jubilarse"},{en:"cannot",es:"no puede"}]]},predict:{question:{en:"A member is not 60, has 30 years of service and has a debt. Do the two meanings give the same answer?",es:"Un miembro no tiene 60 años, tiene 30 años de servicio y tiene una deuda. ¿Dan los dos significados la misma respuesta?"},options:[{text:{en:"Yes: the member cannot retire.",es:"Sí: el miembro no puede jubilarse."},correct:!0,feedback:{en:"In the two meanings, this member needs to have no debt. The table shows the only two cases that are different.",es:"En los dos significados, este miembro necesita no tener deudas. La tabla muestra los dos únicos casos distintos."}},{text:{en:"No: the answers are different.",es:"No: las respuestas son distintas."},correct:!1,feedback:{en:"Look at the table. In the two rows, the member is 60.",es:"Mira la tabla. En las dos filas, el miembro tiene 60 años."}}]}},{heading:{en:"A controlled language",es:"Un lenguaje controlado"},paragraphs:[{en:'A controlled language permits only some words and some sentence forms. Here there are three forms: one fact, "all of these are true: …" and "one or more of these are true: …". Brackets show where a group starts and ends.',es:"Un lenguaje controlado permite solo algunas palabras y algunas formas de frase. Aquí hay tres formas: un hecho, «todos estos son verdad: …» y «uno o más de estos son verdad: …». Los corchetes muestran dónde empieza y dónde termina un grupo."},{en:"A `Condition` is the same rule as data. `toText` writes the sentence, and `holds` calculates the answer. The two read the same value, so the text and the code cannot say different things.",es:"Una `Condition` es la misma regla como datos. `toText` escribe la frase y `holds` calcula la respuesta. Las dos leen el mismo valor, así que el texto y el código no pueden decir cosas distintas."},{en:"`differences(a, b)` looks at each combination of the facts, and gives those for which the two meanings give different answers. This list is your question to the office.",es:"`differences(a, b)` mira cada combinación de los hechos y da aquellas en las que los dos significados dan respuestas distintas. Esta lista es tu pregunta a la oficina."}],chart:{kind:"truth-grid",caption:{en:'`a` is "60 years", `b` is "30 years of service" and `c` is "no debt". Each cell is one of the 8 combinations. The marked member is 60, has less service and has a debt.',es:"`a` es «60 años», `b` es «30 años de servicio» y `c` es «sin deudas». Cada celda es una de las 8 combinaciones. El miembro marcado tiene 60 años, menos servicio y una deuda."},input:{en:"Rule",es:"Regla"},start:1,facts:[{id:"a",label:{en:"a",es:"a"}},{id:"b",label:{en:"b",es:"b"}},{id:"c",label:{en:"c",es:"c"}}],rules:[{label:"a || (b && c)",rule:{any:["a",{all:["b","c"]}]}},{label:"(a || b) && c",rule:{all:[{any:["a","b"]},"c"]}}],member:["a"],check:{question:{en:"One fact of this member changes. Which change makes the two rules agree?",es:"Cambia un hecho de este miembro. ¿Qué cambio hace que las dos reglas coincidan?"},options:[{text:{en:"`c`: the member pays the debt.",es:"`c`: el miembro paga la deuda."},correct:!0,feedback:{en:"Then `c` is `true`, and the two rules say yes.",es:"Entonces `c` es `true`, y las dos reglas dicen que sí."}},{text:{en:"`b`: the member gets 30 years of service.",es:"`b`: el miembro llega a 30 años de servicio."},correct:!1,feedback:{en:"In the rule `(a || b) && c`, `c` is still `false`, so the answer stays no.",es:"En la regla `(a || b) && c`, `c` sigue siendo `false`, así que la respuesta sigue siendo no."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that a condition uses only known facts and known forms. It does not know which meaning the office wants.",es:"El compilador comprueba que una condición use solo hechos y formas conocidos. No sabe qué significado quiere la oficina."},{en:"The tests look at all the 8 combinations of the three facts. So for this rule the test is complete: it is a proof by cases, and not only a sample.",es:"Las pruebas miran las 8 combinaciones de los tres hechos. Por eso en esta regla la prueba es completa: es una demostración por casos, y no solo una muestra."},{en:"The proof covers the two conditions. It does not cover the step from the first sentence to the conditions. Only the office can confirm that step.",es:"La demostración trata las dos condiciones. No trata el paso de la primera frase a las condiciones. Solo la oficina puede confirmar ese paso."}],evidence:["compiler","tests","proof"]}],d={intro:{en:"Continue in pension-lab. Compare two functions with a rule as data.",es:"Continúa en pension-lab. Compara dos funciones con una regla como datos."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/reading-simple.ts
export interface Facts {
  readonly is60: boolean;
  readonly has30Years: boolean;
  readonly noDebt: boolean;
}

export const firstReading = (f: Facts): boolean => f.is60 || (f.has30Years && f.noDebt);
export const secondReading = (f: Facts): boolean => (f.is60 || f.has30Years) && f.noDebt;
`,language:"typescript",kind:"code",comment:{en:"The two functions are two meanings of one sentence.",es:"Las dos funciones son dos significados de una frase."}},{text:`// src/reading.ts
import type { Facts } from './reading-simple.js';

export type Condition =
  | { readonly kind: 'fact'; readonly name: keyof Facts }
  | { readonly kind: 'all'; readonly parts: readonly Condition[] }
  | { readonly kind: 'any'; readonly parts: readonly Condition[] };

export const fact = (name: keyof Facts): Condition => ({ kind: 'fact', name });
export const all = (...parts: readonly Condition[]): Condition => ({ kind: 'all', parts });
export const any = (...parts: readonly Condition[]): Condition => ({ kind: 'any', parts });

export function holds(condition: Condition, facts: Facts): boolean {
  switch (condition.kind) {
    case 'fact':
      return facts[condition.name];
    case 'all':
      return condition.parts.every((part) => holds(part, facts));
    case 'any':
      return condition.parts.some((part) => holds(part, facts));
  }
}

const words: Record<keyof Facts, string> = {
  is60: 'the member is 60',
  has30Years: 'the member has 30 years of service',
  noDebt: 'the member has no debt',
};

export function toText(condition: Condition): string {
  if (condition.kind === 'fact') return words[condition.name];
  const start = condition.kind === 'all' ? 'all of these are true' : 'one or more of these are true';
  return \`\${start}: [\${condition.parts.map(toText).join('; ')}]\`;
}

const both = [false, true];
export const allFacts: readonly Facts[] = both.flatMap((is60) =>
  both.flatMap((has30Years) => both.map((noDebt) => ({ is60, has30Years, noDebt }))),
);

export const differences = (a: Condition, b: Condition): readonly Facts[] =>
  allFacts.filter((facts) => holds(a, facts) !== holds(b, facts));

export const first = any(fact('is60'), all(fact('has30Years'), fact('noDebt')));
export const second = all(any(fact('is60'), fact('has30Years')), fact('noDebt'));
`,language:"typescript",kind:"code",comment:{en:"In `(...parts)`, the three dots collect all the arguments in one list. `some` asks if one or more elements pass.",es:"En `(...parts)`, los tres puntos reúnen todos los argumentos en una lista. `some` pregunta si uno o más elementos cumplen."}},{text:`// src/reading-checks.ts
import { all, any, fact, type Condition } from './reading.js';

// @ts-expect-error the word isRich is not in the vocabulary.
export const unknownWord = () => fact('isRich');

// @ts-expect-error a group must say all or any.
export const noForm: Condition = { parts: [fact('is60'), fact('noDebt')] };

export const strict = all(fact('is60'), any(fact('has30Years'), fact('noDebt')));
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors.",es:"Las dos líneas marcadas son errores esperados."}},{text:`// test/reading.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { firstReading, secondReading } from '../dist/reading-simple.js';
import { allFacts, differences, first, holds, second, toText } from '../dist/reading.js';

test('the data and the functions agree in all the 8 cases', () => {
  assert.equal(allFacts.length, 8);
  for (const facts of allFacts) {
    assert.equal(holds(first, facts), firstReading(facts));
    assert.equal(holds(second, facts), secondReading(facts));
  }
});

test('the question for the office', () => {
  assert.deepEqual(differences(first, second), [
    { is60: true, has30Years: false, noDebt: false },
    { is60: true, has30Years: true, noDebt: false },
  ]);
  assert.deepEqual(differences(first, first), []);
});

test('the text shows the groups', () => {
  assert.equal(
    toText(second),
    'all of these are true: [one or more of these are true: ' +
      '[the member is 60; the member has 30 years of service]; the member has no debt]',
  );
});
`,language:"javascript",kind:"code",comment:{en:"The second test finds the two cases that you must ask about.",es:"La segunda prueba encuentra los dos casos sobre los que debes preguntar."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/reading.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 3 tests pass.",es:"Ejecuta las pruebas. Pasan 3 pruebas."}}],notes:[]},l=[{id:"M33.L1.P1",question:{en:"Write the two cases from `differences(first, second)` as one question for the office, without code.",es:"Escribe los dos casos de `differences(first, second)` como una pregunta para la oficina, sin código."},answer:{en:'"A member is 60 and has a debt. Can this member retire?" The years of service do not matter in this question, because the two cases have different years and the same problem.',es:"«Un miembro tiene 60 años y tiene una deuda. ¿Puede jubilarse?» Los años de servicio no importan en esta pregunta, porque los dos casos tienen años distintos y el mismo problema."}},{id:"M33.L1.P2",question:{en:"What does `holds(all(), facts)` give? What does `holds(any(), facts)` give? Is this useful?",es:"¿Qué da `holds(all(), facts)`? ¿Qué da `holds(any(), facts)`? ¿Es útil?"},answer:{en:"`all()` gives `true`, and `any()` gives `false`: these are the results of `every` and `some` for an empty list. A rule with an empty group is usually a mistake, so a tool can refuse it.",es:"`all()` da `true` y `any()` da `false`: son los resultados de `every` y `some` con una lista vacía. Una regla con un grupo vacío es normalmente un error, así que una herramienta puede rechazarla."}},{id:"M33.L1.P3",question:{en:'New fictional rule: "A member cannot retire during the first year of a contract." Add the form "it is not true that …" to the language. Which functions change?',es:"Regla ficticia nueva: «Un miembro no puede jubilarse durante el primer año de un contrato». Añade la forma «no es verdad que …» al lenguaje. ¿Qué funciones cambian?"},answer:{en:"Add `{ kind: 'not', part: Condition }` to `Condition`, a case in `holds` that gives `!holds(condition.part, facts)`, and a sentence in `toText`. Also add the fact `firstYear` to `Facts`, to `words` and to `allFacts`. There are then 16 combinations, so the test that expects 8 must change. The test of `differences` must also change, because each case now has the new fact.",es:"Añade `{ kind: 'not', part: Condition }` a `Condition`, un caso en `holds` que da `!holds(condition.part, facts)`, y una frase en `toText`. Añade también el hecho `firstYear` a `Facts`, a `words` y a `allFacts`. Entonces hay 16 combinaciones, así que debe cambiar la prueba que espera 8. La prueba de `differences` también debe cambiar, porque cada caso tiene ahora el hecho nuevo."}}],h={schemaVersion:5,id:e,moduleId:"M33",title:s,concepts:a,instructionalContract:n,prerequisites:t,version:o,provenance:i,objectives:r,sections:c,example:d,practice:l};export{a as concepts,h as default,d as example,e as id,n as instructionalContract,m as moduleId,r as objectives,l as practice,t as prerequisites,i as provenance,u as schemaVersion,c as sections,s as title,o as version};
//# sourceMappingURL=m33.l1-Cbw60tmo.js.map
