const u=5,e="M33.L2",p="M33",t={en:"Connect the words of a rule to the code",es:"Conecta las palabras de una regla con el código"},a=["C-SEMANTIC-ANNOTATION"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},o={modules:["M32"],lessons:["M33.L1"]},s={minimum:"7.0.2",features:["interfaces","keyof","satisfies"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},i={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-ANNOTATION",locator:"Annotation",supportedClaim:"An annotation is extra information at a point of a document."},{sourceId:"SRC-WIKI-MARKUP-ANNOTATION",locator:"Text documents",supportedClaim:"A markup language annotates a text so that you can tell the annotation from the text."}],adaptationDescription:"The definition of an annotation comes from the encyclopedia article on annotation. The check of a quote is an exercise of this course. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Write an annotation as data beside the text.",es:"Escribir una anotación como datos junto al texto."},{en:"Find an annotation that is no longer correct.",es:"Encontrar una anotación que ya no es correcta."},{en:"Find a word of the rule that has no definition.",es:"Encontrar una palabra de la regla que no tiene definición."}],c=[{heading:{en:"Which code belongs to this word?",es:"¿Qué código corresponde a esta palabra?"},paragraphs:[{en:"Next year the office changes one word of a rule. You will want to know which lines of code to open.",es:"El año próximo la oficina cambia una palabra de una regla. Querrás saber qué líneas de código debes abrir."},{en:'The rule (fictional): "A member with 5 years of service can receive a pension." The office wants to know which code belongs to each important word. When the office changes the sentence, it wants to know which connections are no longer correct.',es:"La regla (ficticia): «Un miembro con 5 años de servicio puede recibir una pensión». La oficina quiere saber qué código pertenece a cada palabra importante. Cuando la oficina cambia la frase, quiere saber qué conexiones ya no son correctas."},{en:"The text of the rule itself must not change.",es:"El propio texto de la regla no debe cambiar."}]},{heading:{en:"A table of words",es:"Una tabla de palabras"},paragraphs:[{en:"The simple solution is a table: the word on the left, and the type or the function on the right. `simpleTable` does this. For one short rule it is good.",es:"La solución simple es una tabla: la palabra a la izquierda, y el tipo o la función a la derecha. `simpleTable` hace esto. Con una regla corta es buena."},{en:'The table does not say where the word is. If the office changes "5 years" to "10 years", the table stays the same and nobody sees the problem.',es:"La tabla no dice dónde está la palabra. Si la oficina cambia «5 years» por «10 years», la tabla queda igual y nadie ve el problema."}],predict:{question:{en:"The office replaces the word `pension` with `payment` in the rule. What occurs with the row `pension` of the table?",es:"La oficina cambia la palabra `pension` por `payment` en la regla. ¿Qué ocurre con la fila `pension` de la tabla?"},options:[{text:{en:"It stays, and nothing shows a problem.",es:"Se queda, y nada muestra un problema."},correct:!0,feedback:{en:"The key of the row is a text that somebody typed. It has no connection to the sentence.",es:"La clave de la fila es un texto que alguien escribió. No tiene ninguna conexión con la frase."}},{text:{en:"The compiler shows an error.",es:"El compilador muestra un error."},correct:!1,feedback:{en:"The compiler checks types, and each text is a correct key of this table.",es:"El compilador comprueba tipos, y cualquier texto es una clave correcta de esta tabla."}}]}},{heading:{en:"Annotations as data",es:"Anotaciones como datos"},paragraphs:[{en:"An annotation has a start position, a quote and a role. It is outside the text, so the text stays clean. The first character has the position 0.",es:"Una anotación tiene una posición de inicio, una cita y un papel. Está fuera del texto, así que el texto queda limpio. El primer carácter tiene la posición 0."},{en:"The quote seems unnecessary, because the text already has the words. But it is the check. If the text at the start position is different from the quote, the annotation is stale. A person must read it again.",es:"La cita parece innecesaria, porque el texto ya tiene las palabras. Pero es la comprobación. Si el texto en la posición de inicio es distinto de la cita, la anotación está caducada. Una persona debe leerla otra vez."},{en:"The roles come from a glossary: `meanings`. Each role has a definition and the name of the code. `unused(notes)` gives the roles that no annotation uses. They can be a forgotten part of the rule.",es:"Los papeles vienen de un glosario: `meanings`. Cada papel tiene una definición y el nombre del código. `unused(notes)` da los papeles que ninguna anotación usa. Pueden ser una parte olvidada de la regla."}],figure:{caption:{en:"Below each word is its start position, and below each role is the name of the code. Each arrow is one annotation. One word has no arrow yet.",es:"Debajo de cada palabra está su posición de inicio, y debajo de cada papel, el nombre del código. Cada flecha es una anotación. Una palabra no tiene flecha todavía."},diagram:{schemaVersion:1,kind:"directed-graph",id:"annotations",title:"Words, roles and code",objects:[{id:"m",label:"member"},{id:"p",label:"person"},{id:"y",label:"5 years of service"},{id:"c",label:"condition"},{id:"n",label:"pension"},{id:"r",label:"result"}],arrows:[{id:"f",label:"role",from:"m",to:"p"},{id:"g",label:"role",from:"y",to:"c"}],equations:[],layout:{nodes:[{id:"m",x:0,y:0},{id:"p",x:1,y:0},{id:"y",x:0,y:1},{id:"c",x:1,y:1},{id:"n",x:0,y:2},{id:"r",x:1,y:2}]}},values:{m:"2",p:"Member",y:"14",c:"hasVested",n:"47",r:"pensionOf"},check:{question:{en:"Which function shows that `result` has no annotation?",es:"¿Qué función muestra que `result` no tiene anotación?"},options:[{text:{en:"`unused(notes)`",es:"`unused(notes)`"},correct:!0,feedback:{en:"It gives the roles that no annotation uses. Here it gives `result`.",es:"Da los papeles que ninguna anotación usa. Aquí da `result`."}},{text:{en:"`stale(ruleText, notes)`",es:"`stale(ruleText, notes)`"},correct:!1,feedback:{en:"It compares the quotes of the annotations that exist. It cannot see an annotation that is not there.",es:"Compara las citas de las anotaciones que existen. No puede ver una anotación que falta."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that each annotation uses a role of the glossary. It does not check the positions.",es:"El compilador comprueba que cada anotación use un papel del glosario. No comprueba las posiciones."},{en:"The tests sample correct annotations, a changed text and a forgotten role.",es:"Las pruebas muestrean anotaciones correctas, un texto cambiado y un papel olvidado."},{en:"If `stale` gives an empty list, each quote is at its position in the text. This follows directly from the code, because `stale` compares each annotation. It does not follow that the role is correct for the word. That is a decision of a person.",es:"Si `stale` da una lista vacía, cada cita está en su posición del texto. Esto se deduce directamente del código, porque `stale` compara cada anotación. No se deduce que el papel sea correcto para la palabra. Esa es una decisión de una persona."}],evidence:["compiler","tests","proof"]}],l={intro:{en:"Continue in pension-lab. Compare a table of words with annotations that you can check.",es:"Continúa en pension-lab. Compara una tabla de palabras con anotaciones que puedes comprobar."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/annotate-simple.ts
export const ruleText = 'A member with 5 years of service can receive a pension.';

export const simpleTable: Readonly<Record<string, string>> = {
  'member': 'Member',
  '5 years of service': 'hasVested',
  'pension': 'pensionOf',
};
`,language:"typescript",kind:"code",comment:{en:"The table has no positions.",es:"La tabla no tiene posiciones."}},{text:`// src/annotate.ts
import { ruleText } from './annotate-simple.js';

export interface Meaning {
  readonly definition: string;
  readonly code: string;
}
export const meanings = {
  person: { definition: 'a person in the pension plan', code: 'Member' },
  condition: { definition: 'a fact that must be true', code: 'hasVested' },
  result: { definition: 'the payment that the rule permits', code: 'pensionOf' },
} satisfies Record<string, Meaning>;
export type Role = keyof typeof meanings;

export interface Note {
  readonly start: number;
  readonly quote: string;
  readonly role: Role;
}

export function note(text: string, quote: string, role: Role): Note | undefined {
  const start = text.indexOf(quote);
  return start === -1 ? undefined : { start, quote, role };
}

export const stale = (text: string, notes: readonly Note[]): readonly Note[] =>
  notes.filter(({ start, quote }) => text.slice(start, start + quote.length) !== quote);

export const unused = (notes: readonly Note[]): readonly string[] =>
  Object.keys(meanings).filter((role) => !notes.some((item) => item.role === role));

export const notes: readonly Note[] = [
  { start: 2, quote: 'member', role: 'person' },
  { start: 14, quote: '5 years of service', role: 'condition' },
];

export const ready = stale(ruleText, notes).length === 0 && unused(notes).length === 0;
`,language:"typescript",kind:"code",comment:{en:"`indexOf` gives the position of a text, or -1. `slice(a, b)` gives the characters from `a` to before `b`.",es:"`indexOf` da la posición de un texto, o -1. `slice(a, b)` da los caracteres desde `a` hasta antes de `b`."}},{text:`// src/annotate-checks.ts
import type { Note } from './annotate.js';

// @ts-expect-error the role money is not in the glossary.
export const unknownRole: Note = { start: 47, quote: 'pension', role: 'money' };

// @ts-expect-error an annotation needs its quote.
export const noQuote: Note = { start: 47, role: 'result' };

// The compiler accepts this wrong position.
export const wrongPlace: Note = { start: 0, quote: 'pension', role: 'result' };
`,language:"typescript",kind:"code",comment:{en:"Two lines are expected errors. The compiler does not find the last mistake.",es:"Dos líneas son errores esperados. El compilador no encuentra el último error."}},{text:`// test/annotate.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { ruleText } from '../dist/annotate-simple.js';
import { note, notes, ready, stale, unused } from '../dist/annotate.js';
import { wrongPlace } from '../dist/annotate-checks.js';

test('the quotes are at their positions', () => {
  assert.deepEqual(stale(ruleText, notes), []);
  assert.deepEqual(stale(ruleText, [wrongPlace]), [wrongPlace]);
});

test('a changed text gives a stale annotation', () => {
  const next = ruleText.replace('5 years', '10 years');
  assert.deepEqual(stale(next, notes), [notes[1]]);
});

test('a role is not used yet', () => {
  assert.deepEqual(unused(notes), ['result']);
  assert.equal(ready, false);
});

test('note finds the position', () => {
  const pension = note(ruleText, 'pension', 'result');
  assert.deepEqual(pension, { start: 47, quote: 'pension', role: 'result' });
  assert.deepEqual(unused([...notes, pension]), []);
  assert.equal(note(ruleText, 'salary', 'person'), undefined);
});
`,language:"javascript",kind:"code",comment:{en:"The second test changes the rule and finds the old annotation.",es:"La segunda prueba cambia la regla y encuentra la anotación antigua."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/annotate.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},d=[{id:"M33.L2.P1",question:{en:'The office changes the rule to "Each member with 5 years of service can receive a pension." Which annotations are stale? Is the meaning of these words different?',es:"La oficina cambia la regla a «Each member with 5 years of service can receive a pension.» ¿Qué anotaciones están caducadas? ¿Es distinto el significado de esas palabras?"},answer:{en:'Both annotations are stale, because `Each` is three characters longer than `A` and all the positions move. The meaning of the words is the same. So "stale" means "look again", and not "wrong". You can make the notes again with `note(text, quote, role)`.',es:"Las dos anotaciones están caducadas, porque `Each` tiene tres caracteres más que `A` y todas las posiciones se mueven. El significado de las palabras es el mismo. Por eso «caducada» significa «mira otra vez», y no «incorrecta». Puedes crear otra vez las notas con `note(text, quote, role)`."}},{id:"M33.L2.P2",question:{en:"The word `pension` is two times in a rule. Which position does `note` give? What is the risk?",es:"La palabra `pension` está dos veces en una regla. ¿Qué posición da `note`? ¿Cuál es el riesgo?"},answer:{en:"`indexOf` gives the first position. If you want the second word, the annotation is at the wrong place, and `stale` does not find this mistake because the quote is correct. Use a longer quote that is only one time in the text.",es:"`indexOf` da la primera posición. Si quieres la segunda palabra, la anotación está en el lugar incorrecto, y `stale` no encuentra este error porque la cita es correcta. Usa una cita más larga que esté una sola vez en el texto."}},{id:"M33.L2.P3",question:{en:'New fictional rule: "The office also wants to mark each number of the rule, such as 5." What do you add? Which test changes?',es:"Regla ficticia nueva: «La oficina quiere marcar también cada número de la regla, como 5». ¿Qué añades? ¿Qué prueba cambia?"},answer:{en:"Add the role `limit: { definition: 'a number that the office can change', code: 'minimumYears' }` to `meanings`, and add the note `{ start: 14, quote: '5', role: 'limit' }`. This note is inside another note, and this is permitted. The tests of `unused` stay the same, because the new note uses the new role. The test of the changed text must change: the note `5` is now stale too, so the expected list is `[notes[1], notes[2]]`.",es:"Añade el papel `limit: { definition: 'a number that the office can change', code: 'minimumYears' }` a `meanings` y añade la nota `{ start: 14, quote: '5', role: 'limit' }`. Esta nota está dentro de otra nota, y está permitido. Las pruebas de `unused` quedan igual, porque la nota nueva usa el papel nuevo. Debe cambiar la prueba del texto cambiado: ahora la nota `5` también está caducada, así que la lista esperada es `[notes[1], notes[2]]`."}}],h={schemaVersion:5,id:e,moduleId:"M33",title:t,concepts:a,instructionalContract:n,prerequisites:o,version:s,provenance:i,objectives:r,sections:c,example:l,practice:d};export{a as concepts,h as default,l as example,e as id,n as instructionalContract,p as moduleId,r as objectives,d as practice,o as prerequisites,i as provenance,u as schemaVersion,c as sections,t as title,s as version};
//# sourceMappingURL=m33.l2-CQUNFN8Y.js.map
