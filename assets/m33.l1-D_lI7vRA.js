const l=6,e="M33.L1",u="M33",a={en:"Write a rule with one meaning",es:"Escribe una regla con un solo significado"},s=["C-CONTROLLED-LANGUAGE"],n={modules:["M32"],lessons:[]},o={minimum:"7.0.2",features:["discriminated-unions","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},t={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-CNL",locator:"Controlled natural language",supportedClaim:"A controlled natural language restricts grammar and vocabulary to reduce ambiguity."},{sourceId:"SRC-WIKI-SRS-QUALITY",locator:"Requirement quality",supportedClaim:"A requirement must be necessary, appropriate and unambiguous."}],adaptationDescription:"The definition of a controlled language and the quality of a requirement come from two encyclopedia articles. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Hear two meanings in a single sentence.",es:"Oír dos significados en una sola frase."},{en:"Write a rule with a few fixed sentence forms, so that only one meaning is left.",es:"Escribir una regla con unas pocas formas de frase fijas, para que quede un solo significado."},{en:"Let the computer find the cases that you have to ask about.",es:"Hacer que el ordenador encuentre los casos por los que tienes que preguntar."}],i=[{heading:{en:"One sentence, two answers",es:"Una frase, dos respuestas"},paragraphs:[{en:`"Bring some cake or some fruit and a bottle of juice." You turn up with a cake. Were you supposed to bring juice too? Among friends, that's a laugh. In a pension office, it's somebody's retirement.`,es:"«Trae una tarta o fruta y una botella de zumo». Te presentas con una tarta. ¿Tenías que traer también zumo? Entre amigos, es para reírse. En una oficina de pensiones, es la jubilación de alguien."},{en:'The rule (fictional): "A member can retire if the member is 60 or has 30 years of service and has no debt."',es:"La regla (ficticia): «Un miembro puede jubilarse si tiene 60 años o tiene 30 años de servicio y no tiene deudas»."},{en:"Somebody is 60 and has a debt. May they retire? Read the sentence again, and then read it to somebody else. You'll get a yes and a no, and both have read correctly. So don't start programming yet. Until the office has chosen, there's no right program.",es:"Alguien tiene 60 años y una deuda. ¿Puede jubilarse? Vuelve a leer la frase y después léesela a otra persona. Obtendrás un sí y un no, y las dos habréis leído bien. Así que no empieces todavía a programar. Mientras la oficina no haya elegido, no hay ningún programa correcto."}]},{heading:{en:"Put in the brackets, and ask",es:"Pon los paréntesis y pregunta"},paragraphs:[{en:"The direct way: write both meanings down as functions, show them to the office, and ask which one is meant. And please don't leave the brackets out. TypeScript reads `a || b && c` as `a || (b && c)`, always. But the person who wrote the sentence has never heard of that rule.",es:"El camino directo: escribe los dos significados como funciones, enséñaselos a la oficina y pregunta cuál quiere decir. Y, por favor, no omitas los paréntesis. TypeScript lee `a || b && c` como `a || (b && c)`, siempre. Pero la persona que escribió la frase no ha oído hablar nunca de esa norma."},{en:"For a sentence like this one, that's all you need. The table shows where the two meanings part. But imagine a rule with six conditions. Who can see by just looking which cases are the doubtful ones?",es:"Para una frase como esta no necesitas más. La tabla muestra dónde se separan los dos significados. Pero imagina una regla con seis condiciones. ¿Quién ve a simple vista cuáles son los casos dudosos?"}],table:{caption:{en:"In 2 of the 8 possible cases, the two meanings disagree.",es:"En 2 de los 8 casos posibles, los dos significados no coinciden."},columns:[{en:"60 years",es:"60 años"},{en:"30 of service",es:"30 de servicio"},{en:"No debt",es:"Sin deudas"},{en:"`a || (b && c)`",es:"`a || (b && c)`"},{en:"`(a || b) && c`",es:"`(a || b) && c`"}],rows:[[{en:"yes",es:"sí"},{en:"yes",es:"sí"},{en:"no",es:"no"},{en:"can retire",es:"puede jubilarse"},{en:"cannot",es:"no puede"}],[{en:"yes",es:"sí"},{en:"no",es:"no"},{en:"no",es:"no"},{en:"can retire",es:"puede jubilarse"},{en:"cannot",es:"no puede"}]]},predict:{question:{en:"Somebody isn't 60 yet, has 30 years of service, and has a debt. Do the two meanings agree about this person?",es:"Alguien no tiene todavía 60 años, lleva 30 de servicio y tiene una deuda. ¿Coinciden los dos significados sobre esta persona?"},options:[{text:{en:"Yes, both say no.",es:"Sí, los dos dicen que no."},correct:!0,feedback:{en:"Right. This person needs the 30 years, and in both meanings those only count without a debt. The table shows the only two cases that are in doubt.",es:"Eso es. Esta persona necesita los 30 años, y en los dos significados solo cuentan si no hay deudas. La tabla muestra los dos únicos casos dudosos."}},{text:{en:"No, one says yes and the other no.",es:"No, uno dice que sí y el otro que no."},correct:!1,feedback:{en:"Look at the table once more: in both rows the member is 60. Here they aren't.",es:"Mira otra vez la tabla: en las dos filas el miembro tiene 60 años. Aquí no."}}]}},{heading:{en:"Few forms, one meaning",es:"Pocas formas, un solo significado"},paragraphs:[{en:`What if the office could only write sentences that can't be misunderstood? That's called a **controlled language**: only certain words and certain sentence forms are allowed. We need just three forms: a fact, "all of these are true: …" and "one or more of these are true: …". Brackets show where a group begins and ends. It isn't poetry, but nobody needs to guess.`,es:"¿Y si la oficina solo pudiera escribir frases que no se pueden malinterpretar? A eso se le llama **lenguaje controlado**: solo se permiten ciertas palabras y ciertas formas de frase. Nos bastan tres formas: un hecho, «todo esto es verdad: …» y «una o más de estas cosas son verdad: …». Unos corchetes muestran dónde empieza y dónde acaba un grupo. No es poesía, pero nadie tiene que adivinar."},{en:"We don't store the sentence, though, but the rule as data: a `Condition`. From it, `toText` writes the sentence for people, and `holds` works out the answer for the program. Both read the same value. So what's in the letter and what's in the code can't drift apart.",es:"Ahora bien, no guardamos la frase, sino la regla como datos: una `Condition`. A partir de ella, `toText` escribe la frase para las personas, y `holds` calcula la respuesta para el programa. Las dos leen el mismo valor. Así que lo que dice la carta y lo que dice el código no pueden separarse."},{en:"And now the computer can do the tedious part. `differences(a, b)` goes through all the combinations of facts and gives you those where two meanings disagree. That's no longer just a test. It's the list of questions that you take to the office.",es:"Y ahora el ordenador puede encargarse de lo pesado. `differences(a, b)` recorre todas las combinaciones de hechos y te da aquellas en las que dos significados no coinciden. Eso ya no es solo una prueba. Es la lista de preguntas que te llevas a la oficina."}],chart:{kind:"truth-grid",caption:{en:'`a` is "60 years", `b` is "30 years of service" and `c` is "no debt". Each cell is one of the 8 cases. The marked member is 60, hasn\'t got the 30 years, and has a debt.',es:"`a` es «60 años», `b` es «30 años de servicio» y `c` es «sin deudas». Cada celda es uno de los 8 casos. El miembro marcado tiene 60 años, no llega a los 30 de servicio y tiene una deuda."},input:{en:"Rule",es:"Regla"},start:1,facts:[{id:"a",label:{en:"a",es:"a"}},{id:"b",label:{en:"b",es:"b"}},{id:"c",label:{en:"c",es:"c"}}],rules:[{label:"a || (b && c)",rule:{any:["a",{all:["b","c"]}]}},{label:"(a || b) && c",rule:{all:[{any:["a","b"]},"c"]}}],member:["a"],check:{question:{en:"Something changes for this member. After which change do the two rules agree?",es:"Algo cambia para este miembro. ¿Después de qué cambio coinciden las dos reglas?"},options:[{text:{en:"`c`: the debt is paid.",es:"`c`: la deuda queda pagada."},correct:!0,feedback:{en:"Right. Now `c` is `true`, and both rules say yes.",es:"Eso es. Ahora `c` es `true`, y las dos reglas dicen que sí."}},{text:{en:"`b`: the 30 years of service are reached.",es:"`b`: se llega a los 30 años de servicio."},correct:!1,feedback:{en:"The debt is still there. So `(a || b) && c` goes on saying no, while the other rule says yes.",es:"La deuda sigue ahí. Así que `(a || b) && c` sigue diciendo que no, mientras la otra regla dice que sí."}}]}}},{heading:{en:"Tested completely, and still not finished",es:"Probado del todo y, aun así, sin terminar"},paragraphs:[{en:"The compiler checks that a condition uses only words and forms that exist. Which meaning the office had in mind, it can't know.",es:"El compilador comprueba que una condición use solo palabras y formas que existen. Qué significado tenía en mente la oficina no puede saberlo."},{en:"The tests go through all 8 cases. There are no others. So for once, a test isn't just a sample but a proof, by cases.",es:"Las pruebas recorren los 8 casos. No hay otros. Así que, por una vez, una prueba no es solo una muestra, sino una demostración por casos."},{en:"But be careful about what has been proved. It's that the data and the functions agree. How you got from the sentence to the condition is something no test looks at. For that step there's only one witness: the person who wrote the sentence.",es:"Pero ojo con lo que se ha demostrado. Es que los datos y las funciones coinciden. Cómo has llegado de la frase a la condición no lo mira ninguna prueba. De ese paso solo hay un testigo: la persona que escribió la frase."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"In `pension-lab`, turn a sentence with two meanings into two conditions with one meaning each.",es:"En `pension-lab`, convierte una frase con dos significados en dos condiciones con uno cada una."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/reading-simple.ts
export interface Facts {
  readonly is60: boolean;
  readonly has30Years: boolean;
  readonly noDebt: boolean;
}

export const firstReading = (f: Facts): boolean => f.is60 || (f.has30Years && f.noDebt);
export const secondReading = (f: Facts): boolean => (f.is60 || f.has30Years) && f.noDebt;
`,language:"typescript",kind:"code",comment:{en:"One sentence, two functions.",es:"Una frase, dos funciones."}},{text:`// src/reading.ts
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
`,language:"typescript",kind:"code",comment:{en:"`first` and `second` at the bottom are the two meanings, now as data. `(...parts)` collects all the arguments in a list, and `some` asks whether at least one element fits.",es:"Abajo, `first` y `second` son los dos significados, ahora como datos. `(...parts)` reúne todos los argumentos en una lista, y `some` pregunta si encaja al menos un elemento."}},{text:`// src/reading-checks.ts
import { all, any, fact, type Condition } from './reading.js';

// @ts-expect-error the word isRich is not in the vocabulary.
export const unknownWord = () => fact('isRich');

// @ts-expect-error a group must say all or any.
export const noForm: Condition = { parts: [fact('is60'), fact('noDebt')] };

export const strict = all(fact('is60'), any(fact('has30Years'), fact('noDebt')));
`,language:"typescript",kind:"code",comment:{en:`Two errors on purpose: a word that nobody has defined, and a group that doesn't say whether it means "all" or "one".`,es:"Dos errores a propósito: una palabra que nadie ha definido y un grupo que no dice si quiere decir «todas» o «una»."}},{text:`// test/reading.test.js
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
`,language:"javascript",kind:"code",comment:{en:"The second test is your list of questions for the office.",es:"La segunda prueba es tu lista de preguntas para la oficina."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/reading.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 3 tests pass.",es:"Ejecuta las pruebas. Pasan 3 pruebas."}}],notes:[]},d=[{id:"M33.L1.P1",question:{en:"`differences(first, second)` gives you two cases. Make one question out of them that you could ask on the phone, without any code.",es:"`differences(first, second)` te da dos casos. Haz con ellos una sola pregunta que puedas hacer por teléfono, sin nada de código."},answer:{en:`"Somebody is 60 and has a debt. May they retire?" The two cases differ only in the years of service, and those don't matter here, so there's no need to mention them. A good question is short.`,es:"«Alguien tiene 60 años y una deuda. ¿Puede jubilarse?». Los dos casos solo se diferencian en los años de servicio, y aquí no importan, así que no hace falta mencionarlos. Una buena pregunta es corta."}},{id:"M33.L1.P2",question:{en:"What does `holds(all(), facts)` say, with an empty group? And `holds(any(), facts)`? Would you want such a rule?",es:"¿Qué dice `holds(all(), facts)`, con un grupo vacío? ¿Y `holds(any(), facts)`? ¿Querrías una regla así?"},answer:{en:"`all()` says `true`, and `any()` says `false`, because that's how `every` and `some` answer for an empty list. You've met this before: they're the empty values of \"and\" and \"or\". But as a rule it's nearly always an accident. Somebody forgot to fill in the group, and now everybody may retire. A good tool would refuse it.",es:"`all()` dice `true`, y `any()` dice `false`, porque así responden `every` y `some` con una lista vacía. Ya los conoces: son los valores vacíos de la «y» y de la «o». Pero como regla es casi siempre un descuido. Alguien olvidó rellenar el grupo, y ahora se puede jubilar todo el mundo. Una buena herramienta la rechazaría."}},{id:"M33.L1.P3",question:{en:`A new fictional rule: "A member cannot retire during the first year of a contract." Our language can't say "not". Add the form "it is not true that …". What do you have to touch?`,es:"Una nueva regla ficticia: «Un miembro no puede jubilarse durante el primer año de contrato». Nuestro lenguaje no sabe decir «no». Añade la forma «no es verdad que …». ¿Qué tienes que tocar?"},answer:{en:"`Condition` gets `{ kind: 'not', part: Condition }`. `holds` answers it with `!holds(condition.part, facts)`, and `toText` needs a sentence for it. The new fact `firstYear` goes into `Facts`, `words` and `allFacts`. That makes 16 combinations, so the test that expects 8 has to change. So does the test of `differences`, because now every case has one more fact in it.",es:"`Condition` recibe `{ kind: 'not', part: Condition }`. `holds` lo responde con `!holds(condition.part, facts)`, y `toText` necesita una frase para él. El hecho nuevo `firstYear` va en `Facts`, en `words` y en `allFacts`. Son ya 16 combinaciones, así que tiene que cambiar la prueba que espera 8. También la de `differences`, porque ahora cada caso lleva un hecho más."}}],h={schemaVersion:6,id:e,moduleId:"M33",title:a,concepts:s,prerequisites:n,version:o,provenance:t,objectives:r,sections:i,example:c,practice:d};export{s as concepts,h as default,c as example,e as id,u as moduleId,r as objectives,d as practice,n as prerequisites,t as provenance,l as schemaVersion,i as sections,a as title,o as version};
//# sourceMappingURL=m33.l1-D_lI7vRA.js.map
