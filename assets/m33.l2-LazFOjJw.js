const d=6,e="M33.L2",u="M33",t={en:"Connect the words of a rule to the code",es:"Conecta las palabras de una regla con el código"},a=["C-SEMANTIC-ANNOTATION"],n={modules:["M32"],lessons:["M33.L1"]},o={minimum:"7.0.2",features:["interfaces","keyof","satisfies"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},s={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-ANNOTATION",locator:"Annotation",supportedClaim:"An annotation is extra information at a point of a document."},{sourceId:"SRC-WIKI-MARKUP-ANNOTATION",locator:"Text documents",supportedClaim:"A markup language annotates a text so that you can tell the annotation from the text."}],adaptationDescription:"The definition of an annotation comes from the encyclopedia article on annotation. The check of a quote is an exercise of this course. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Write notes on a text without writing in the text.",es:"Poner notas a un texto sin escribir en el texto."},{en:"Notice when a note no longer fits, because the text has changed.",es:"Darte cuenta de cuándo una nota ya no encaja porque el texto ha cambiado."},{en:"Find out what you haven't explained yet.",es:"Descubrir qué te falta por explicar."}],i=[{heading:{en:"Which code belongs to this word?",es:"¿Qué código corresponde a esta palabra?"},paragraphs:[{en:'In a library book somebody has written in the margin: "Here is where the money comes in!" Very helpful. Then a new edition comes out, everything has moved by half a page, and the note now stands next to a recipe for soup.',es:"En un libro de la biblioteca alguien ha escrito al margen: «¡Aquí es donde entra el dinero!». Muy útil. Luego sale una edición nueva, todo se ha movido media página, y la nota está ahora al lado de una receta de sopa."},{en:'The rule (fictional): "A member with 5 years of service can receive a pension." The office wants to know which code belongs to each important word. When the office changes the sentence, it wants to know which connections are no longer correct.',es:"La regla (ficticia): «Un miembro con 5 años de servicio puede recibir una pensión». La oficina quiere saber qué código corresponde a cada palabra importante. Cuando la oficina cambia la frase, quiere saber qué conexiones ya no son correctas."},{en:"The sentence itself belongs to the office. We mustn't scribble in it.",es:"La frase es de la oficina. No podemos hacer garabatos en ella."}]},{heading:{en:"A list of words",es:"Una lista de palabras"},paragraphs:[{en:"On the left the word, on the right the type or the function. That's `simpleTable`, and for one short rule you don't need more. You'll be glad to have it.",es:"A la izquierda la palabra, a la derecha el tipo o la función. Eso es `simpleTable`, y para una regla corta no necesitas más. Te alegrarás de tenerla."},{en:`But the list doesn't say where in the sentence the word is. In fact it doesn't look at the sentence at all. The office can make "10 years" out of "5 years", and the list goes on telling you, without batting an eyelid, what "5 years of service" means.`,es:"Pero la lista no dice en qué lugar de la frase está la palabra. En realidad, ni siquiera mira la frase. La oficina puede convertir «5 años» en «10 años», y la lista seguirá contándote, sin inmutarse, qué significa «5 años de servicio»."}],predict:{question:{en:"The office now writes `payment` where it used to say `pension`. What happens to the row `pension` in the list?",es:"La oficina escribe ahora `payment` donde antes ponía `pension`. ¿Qué pasa con la fila `pension` de la lista?"},options:[{text:{en:"It stays, and nobody is warned.",es:"Se queda, y nadie recibe un aviso."},correct:!0,feedback:{en:"Right. That's just a text which somebody once typed in. Nothing connects it to the sentence.",es:"Eso es. No es más que un texto que alguien escribió un día. Nada lo une con la frase."}},{text:{en:"The compiler complains.",es:"El compilador protesta."},correct:!1,feedback:{en:"In this list, any text is a permitted key. The compiler sees nothing wrong.",es:"En esta lista, cualquier texto es una clave permitida. El compilador no ve nada malo."}}]}},{heading:{en:"A note that knows what it's about",es:"Una nota que sabe de qué habla"},paragraphs:[{en:"Let's write our notes on a separate sheet. Each **annotation** says three things: where in the text it begins, what's written there, and what role it plays. (We count the characters from 0.) So the text stays clean, and still each note knows its place.",es:"Escribamos nuestras notas en una hoja aparte. Cada **anotación** dice tres cosas: dónde empieza en el texto, qué pone ahí y qué papel desempeña. (Contamos los caracteres desde 0). Así el texto queda limpio y, aun así, cada nota sabe cuál es su sitio."},{en:"Why write down what's there? You can look it up in the text! Yes, but that's just the trick. The quote is what you expect to find. If something else is there, then the text has changed since the note was made. We call such a note stale. It isn't necessarily wrong. It only says: somebody should look at me again.",es:"¿Para qué apuntar lo que pone? ¡Si se puede mirar en el texto! Sí, pero ese es justo el truco. La cita es lo que esperas encontrar. Si ahí hay otra cosa, es que el texto ha cambiado desde que se hizo la nota. A una nota así la llamamos caducada. No está necesariamente mal. Solo dice: alguien debería volver a mirarme."},{en:"And the roles? They come from a glossary, `meanings`, with a definition for each and the name of the code. So you can also ask the other way round. `unused(notes)` gives you the roles that no note uses. Perhaps the rule doesn't talk about them. Or perhaps you've forgotten something.",es:"¿Y los papeles? Vienen de un glosario, `meanings`, con una definición para cada uno y el nombre del código. Así que también puedes preguntar al revés. `unused(notes)` te da los papeles que no usa ninguna nota. Quizá la regla no habla de ellos. O quizá has olvidado algo."}],figure:{caption:{en:"Under each word is the place where it begins, and under each role the name of the code. Every arrow is a note. One word hasn't got its arrow yet.",es:"Debajo de cada palabra está el sitio donde empieza, y debajo de cada papel, el nombre del código. Cada flecha es una nota. A una palabra le falta todavía su flecha."},diagram:{schemaVersion:1,kind:"directed-graph",id:"annotations",title:"Words, roles and code",objects:[{id:"m",label:"member"},{id:"p",label:"person"},{id:"y",label:"5 years of service"},{id:"c",label:"condition"},{id:"n",label:"pension"},{id:"r",label:"result"}],arrows:[{id:"f",label:"role",from:"m",to:"p"},{id:"g",label:"role",from:"y",to:"c"}],equations:[],layout:{nodes:[{id:"m",x:0,y:0},{id:"p",x:1,y:0},{id:"y",x:0,y:1},{id:"c",x:1,y:1},{id:"n",x:0,y:2},{id:"r",x:1,y:2}]}},values:{m:"2",p:"Member",y:"14",c:"hasVested",n:"47",r:"pensionOf"},check:{question:{en:"Nobody has written a note for `result` yet. Which function tells you?",es:"Nadie ha escrito todavía una nota para `result`. ¿Qué función te lo dice?"},options:[{text:{en:"`unused(notes)`",es:"`unused(notes)`"},correct:!0,feedback:{en:"Right. It looks for roles without a note, and here it finds `result`.",es:"Eso es. Busca papeles sin nota, y aquí encuentra `result`."}},{text:{en:"`stale(ruleText, notes)`",es:"`stale(ruleText, notes)`"},correct:!1,feedback:{en:"That one checks the notes that you have. It can't miss a note that was never written.",es:"Esa revisa las notas que tienes. No puede echar de menos una nota que nunca se escribió."}}]}}},{heading:{en:"In the right place, with the right meaning?",es:"¿En su sitio y con el significado correcto?"},paragraphs:[{en:"The compiler checks that each note uses a role from the glossary. Whether the place is right, it can't tell.",es:"El compilador comprueba que cada nota use un papel del glosario. Si el sitio es correcto, no puede saberlo."},{en:"The tests try notes that fit, a sentence that has been changed, and a role that nobody has used.",es:"Las pruebas usan notas que encajan, una frase que ha cambiado y un papel que nadie ha usado."},{en:"If `stale` finds nothing, then every quote really is where the note says. You can read that straight off the code, because `stale` compares each one. But don't expect more than that from it. Whether `person` is the right role for \"member\" isn't something that you can compute. Somebody has to know it.",es:"Si `stale` no encuentra nada, cada cita está de verdad donde dice la nota. Se lee directamente en el código, porque `stale` las compara todas. Pero no esperes más de ella. Si `person` es el papel correcto para «member» no es algo que se pueda calcular. Alguien tiene que saberlo."}],evidence:["compiler","tests","proof"]}],l={intro:{en:"In `pension-lab`, make notes that can tell when the text has changed under them.",es:"En `pension-lab`, haz notas que noten cuándo el texto ha cambiado por debajo."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/annotate-simple.ts
export const ruleText = 'A member with 5 years of service can receive a pension.';

export const simpleTable: Readonly<Record<string, string>> = {
  'member': 'Member',
  '5 years of service': 'hasVested',
  'pension': 'pensionOf',
};
`,language:"typescript",kind:"code",comment:{en:"The list of words. It never looks at `ruleText`.",es:"La lista de palabras. No mira nunca `ruleText`."}},{text:`// src/annotate.ts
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
`,language:"typescript",kind:"code",comment:{en:"`indexOf` tells you where a text begins, or -1 if it isn't there. `slice(a, b)` cuts out the characters from `a` up to just before `b`. That's all that `stale` needs.",es:"`indexOf` te dice dónde empieza un texto, o -1 si no está. `slice(a, b)` recorta los caracteres desde `a` hasta justo antes de `b`. Eso es todo lo que necesita `stale`."}},{text:`// src/annotate-checks.ts
import type { Note } from './annotate.js';

// @ts-expect-error the role money is not in the glossary.
export const unknownRole: Note = { start: 47, quote: 'pension', role: 'money' };

// @ts-expect-error an annotation needs its quote.
export const noQuote: Note = { start: 47, role: 'result' };

// The compiler accepts this wrong position.
export const wrongPlace: Note = { start: 0, quote: 'pension', role: 'result' };
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose. The last note is wrong too, but only the tests find out.",es:"Dos errores a propósito. La última nota también está mal, pero eso solo lo descubren las pruebas."}},{text:`// test/annotate.test.js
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
`,language:"javascript",kind:"code",comment:{en:"In the second test, the office changes its sentence, and one note puts up its hand.",es:"En la segunda prueba, la oficina cambia su frase, y una nota levanta la mano."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/annotate.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},c=[{id:"M33.L2.P1",question:{en:'Now the rule says "Each member with 5 years of service can receive a pension." Which notes are stale? Do the words mean anything else than before?',es:"Ahora la regla dice «Each member with 5 years of service can receive a pension.» ¿Qué notas están caducadas? ¿Significan las palabras otra cosa que antes?"},answer:{en:'Both of them. `Each` is three letters longer than `A`, so everything after it has moved. The words still mean the same. That\'s what "stale" is: a request to look again, and not a verdict. With `note(text, quote, role)` you can quickly make them anew.',es:"Las dos. `Each` tiene tres letras más que `A`, así que todo lo que va detrás se ha movido. Las palabras siguen significando lo mismo. Eso es «caducada»: una petición de volver a mirar, y no una sentencia. Con `note(text, quote, role)` las rehaces enseguida."}},{id:"M33.L2.P2",question:{en:"In some rule, the word `pension` appears twice. Which one does `note` find? What could go wrong?",es:"En cierta regla, la palabra `pension` aparece dos veces. ¿Cuál encuentra `note`? ¿Qué podría salir mal?"},answer:{en:"`indexOf` always finds the first. If you meant the second, your note is in the wrong place, and `stale` is happy all the same, because the word is there. Quote a few words more, so that they appear only once in the text.",es:"`indexOf` encuentra siempre la primera. Si te referías a la segunda, tu nota está en el sitio equivocado, y `stale` se queda tan contenta, porque la palabra está ahí. Cita unas palabras más, para que aparezcan una sola vez en el texto."}},{id:"M33.L2.P3",question:{en:'A new fictional rule: "The office also wants to mark each number of the rule, such as 5." What do you add? Which test has to change?',es:"Una nueva regla ficticia: «La oficina quiere marcar también cada número de la regla, como el 5». ¿Qué añades? ¿Qué prueba tiene que cambiar?"},answer:{en:"`meanings` gets the role `limit: { definition: 'a number that the office can change', code: 'minimumYears' }`, and the notes get `{ start: 14, quote: '5', role: 'limit' }`. It lies inside another note, and that's fine. The tests of `unused` don't change, because the new note uses the new role. But when \"5 years\" becomes \"10 years\", the note on the `5` is stale too, so that test now expects `[notes[1], notes[2]]`.",es:"`meanings` recibe el papel `limit: { definition: 'a number that the office can change', code: 'minimumYears' }`, y las notas reciben `{ start: 14, quote: '5', role: 'limit' }`. Queda dentro de otra nota, y no pasa nada. Las pruebas de `unused` no cambian, porque la nota nueva usa el papel nuevo. Pero cuando «5 years» se convierte en «10 years», la nota del `5` también caduca, así que esa prueba espera ahora `[notes[1], notes[2]]`."}}],h={schemaVersion:6,id:e,moduleId:"M33",title:t,concepts:a,prerequisites:n,version:o,provenance:s,objectives:r,sections:i,example:l,practice:c};export{a as concepts,h as default,l as example,e as id,u as moduleId,r as objectives,c as practice,n as prerequisites,s as provenance,d as schemaVersion,i as sections,t as title,o as version};
//# sourceMappingURL=m33.l2-LazFOjJw.js.map
