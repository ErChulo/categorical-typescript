const p=5,e="M40.L2",u="M40",a={en:"Check the data at the door",es:"Comprueba los datos en la puerta"},t=["C-BOUNDARY-VALIDATION"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M39"],lessons:["M40.L1"]},o={minimum:"7.0.2",features:["conditional-types","generics","infer","mapped-types","unknown"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-JSON-SCHEMA",locator:"Metadata and schema",supportedClaim:"A schema describes the structure of JSON data for its validation."},{sourceId:"SRC-MDN-STRUCTURED-CLONE",locator:"Description",supportedClaim:"structuredClone makes a deep copy of a value."}],adaptationDescription:"The role of a schema comes from the encyclopedia article on JSON. The description of structuredClone comes from MDN. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Check unknown data at one place.",es:"Comprobar datos desconocidos en un solo lugar."},{en:"Get the type and the check from one description.",es:"Obtener el tipo y la comprobación de una sola descripción."},{en:"Say where the error is.",es:"Decir dónde está el error."}],c=[{heading:{en:"A file from another office",es:"Un archivo de otra oficina"},paragraphs:[{en:"You check a visitor one time, at the door. After that, the visitor does not show the same card in each room.",es:"Compruebas a una visita una vez, en la puerta. Después, la visita no enseña la misma tarjeta en cada sala."},{en:'The rule (fictional): "Another office sends a file with the name of a member and a list of payments in cents. If something is wrong, tell the office the exact place, for example `payments.2`. After the check, the rest of the program must not check the data again."',es:"La regla (ficticia): «Otra oficina envía un archivo con el nombre de un miembro y una lista de pagos en céntimos. Si algo es incorrecto, di a la oficina el lugar exacto, por ejemplo `payments.2`. Después de la comprobación, el resto del programa no debe comprobar otra vez los datos»."}]},{heading:{en:"An `if` for each field",es:"Un `if` para cada campo"},paragraphs:[{en:"The simple solution is one function with an `if` for each field, as in lesson 38.1. For two fields it is good, and you need no more.",es:"La solución simple es una función con un `if` para cada campo, como en la lección 38.1. Con dos campos está bien, y no necesitas más."},{en:"You write each field two times: one time in the interface and one time in the check. For 30 fields the two lists can become different. A new field in the interface with no check compiles, if the function uses an assertion.",es:"Escribes cada campo dos veces: una vez en la interfaz y otra en la comprobación. Con 30 campos las dos listas pueden llegar a ser distintas. Un campo nuevo en la interfaz sin comprobación compila, si la función usa una aserción."}],predict:{question:{en:"The payments of a file are `[100, 1.5]`. What does `simpleRead` tell the other office?",es:"Los pagos de un archivo son `[100, 1.5]`. ¿Qué dice `simpleRead` a la otra oficina?"},options:[{text:{en:"`payments.1`",es:"`payments.1`"},correct:!1,feedback:{en:"The rule asks for this place, but the simple solution does not keep it.",es:"La regla pide este lugar, pero la solución simple no lo conserva."}},{text:{en:"`undefined`",es:"`undefined`"},correct:!0,feedback:{en:"The office knows that something is wrong, and not where.",es:"La oficina sabe que algo está mal, pero no dónde."}},{text:{en:"The two payments",es:"Los dos pagos"},correct:!1,feedback:{en:"1.5 is not a whole number of cents, so the check fails.",es:"1.5 no es un número entero de céntimos, así que la comprobación falla."}}]}},{heading:{en:"One description, two uses",es:"Una descripción, dos usos"},paragraphs:[{en:"A `Reader<A>` is a function: it receives unknown data and its place, and gives a value `A` or a list of errors. `text` and `cents` are small readers. `list(reader)` and `record({ … })` make larger readers from smaller ones.",es:"Un `Reader<A>` es una función: recibe datos desconocidos y su lugar, y da un valor `A` o una lista de errores. `text` y `cents` son lectores pequeños. `list(reader)` y `record({ … })` crean lectores más grandes a partir de otros más pequeños."},{en:"The type comes from the reader: `type Delivery = Read<typeof delivery>`. `Read` uses `infer`, as in lesson 20.1. So a new field in the reader is immediately in the type.",es:"El tipo viene del lector: `type Delivery = Read<typeof delivery>`. `Read` usa `infer`, como en la lección 20.1. Por eso un campo nuevo en el lector está inmediatamente en el tipo."},{en:"The reader builds a new value with only the known fields. So the sender cannot change it later, and unknown fields do not enter. For a deep copy with no check you can use `structuredClone(value)`, but a copy is not a check.",es:"El lector crea un valor nuevo con solo los campos conocidos. Por eso quien lo envía no puede cambiarlo más tarde, y los campos desconocidos no entran. Para una copia profunda sin comprobación puedes usar `structuredClone(value)`, pero una copia no es una comprobación."}],figure:{caption:{en:"Each box is a reader, and below it is the place that it receives. `record` adds the name of a field, and `list` adds an index. So an error always knows its place.",es:"Cada caja es un lector, y debajo está el lugar que recibe. `record` añade el nombre de un campo, y `list` añade un índice. Por eso un error conoce siempre su lugar."},diagram:{schemaVersion:1,kind:"directed-graph",id:"reader-tree",title:"A large reader from small readers",objects:[{id:"r",label:"record"},{id:"t",label:"text"},{id:"l",label:"list"},{id:"c",label:"cents"}],arrows:[{id:"f",label:"name",from:"r",to:"t"},{id:"g",label:"payments",from:"r",to:"l"},{id:"h",label:"1",from:"l",to:"c"}],equations:[],layout:{nodes:[{id:"r",x:0,y:0},{id:"t",x:1,y:0},{id:"l",x:0,y:1},{id:"c",x:1,y:1}]}},values:{r:"''",t:"name",l:"payments",c:"payments.1"},check:{question:{en:"The file has `payments: '100'`, a text and not a list. Which error does `delivery` give?",es:"El archivo tiene `payments: '100'`, un texto y no una lista. ¿Qué error da `delivery`?"},options:[{text:{en:"`payments: not a list`",es:"`payments: not a list`"},correct:!0,feedback:{en:"`list` checks its own part first, and it does not call `cents`.",es:"`list` comprueba primero su propia parte, y no llama a `cents`."}},{text:{en:"`payments.0: not cents`",es:"`payments.0: not cents`"},correct:!1,feedback:{en:"There is no element 0, because `list` stops before it reads the elements.",es:"No hay elemento 0, porque `list` para antes de leer los elementos."}},{text:{en:"`payments: not a text`",es:"`payments: not a text`"},correct:!1,feedback:{en:"The value is a text. The reader at this place wants a list.",es:"El valor es un texto. El lector de este lugar quiere una lista."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that the rest of the program uses only fields of `Delivery`. It does not check each condition: if `cents` accepted 1.5, the type would still be `number`. It also trusts the assertion in `record`.",es:"El compilador comprueba que el resto del programa use solo campos de `Delivery`. No comprueba cada condición: si `cents` aceptara 1.5, el tipo seguiría siendo `number`. También confía en la aserción de `record`."},{en:"The tests sample one correct file, a file with two errors, and a file that changes after the check.",es:"Las pruebas muestrean un archivo correcto, un archivo con dos errores, y un archivo que cambia después de la comprobación."},{en:"A proof by structure: let the small readers be correct. A list is correct when each element is correct, and `list` checks each element. A record is correct when each field is correct, and `record` checks each field. So each reader that you build from these parts is correct.",es:"Una demostración por estructura: supón que los lectores pequeños son correctos. Una lista es correcta cuando cada elemento es correcto, y `list` comprueba cada elemento. Un registro es correcto cuando cada campo es correcto, y `record` comprueba cada campo. Por eso cada lector que construyes con estas partes es correcto."}],evidence:["compiler","tests","proof"]}],d={intro:{en:"Continue in pension-lab. Compare one check for each field with small readers.",es:"Continúa en pension-lab. Compara una comprobación para cada campo con lectores pequeños."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/boundary-simple.ts
export interface SimpleDelivery {
  readonly name: string;
  readonly payments: readonly number[];
}

export function simpleRead(data: unknown): SimpleDelivery | undefined {
  if (typeof data !== 'object' || data === null) return undefined;
  if (!('name' in data) || typeof data.name !== 'string') return undefined;
  if (!('payments' in data) || !Array.isArray(data.payments)) return undefined;
  return data.payments.every((cents) => Number.isSafeInteger(cents))
    ? (data as SimpleDelivery)
    : undefined;
}
`,language:"typescript",kind:"code",comment:{en:"`Array.isArray` asks if a value is a list. The assertion at the end is necessary, because the compiler cannot join the checks.",es:"`Array.isArray` pregunta si un valor es una lista. La aserción del final es necesaria, porque el compilador no puede unir las comprobaciones."}},{text:`// src/boundary.ts
export type Checked<A> =
  | { readonly ok: true; readonly value: A }
  | { readonly ok: false; readonly errors: readonly string[] };
export type Reader<A> = (data: unknown, place: string) => Checked<A>;
export type Read<R> = R extends Reader<infer A> ? A : never;

const good = <A>(value: A): Checked<A> => ({ ok: true, value });
const bad = (error: string): Checked<never> => ({ ok: false, errors: [error] });
const inside = (place: string, key: string | number) => (place === '' ? \`\${key}\` : \`\${place}.\${key}\`);

export const text: Reader<string> = (data, place) =>
  typeof data === 'string' ? good(data) : bad(\`\${place}: not a text\`);
export const cents: Reader<number> = (data, place) =>
  typeof data === 'number' && Number.isSafeInteger(data) ? good(data) : bad(\`\${place}: not cents\`);

export const list =
  <A>(reader: Reader<A>): Reader<readonly A[]> =>
  (data, place) => {
    if (!Array.isArray(data)) return bad(\`\${place}: not a list\`);
    const results = data.map((item: unknown, i) => reader(item, inside(place, i)));
    const errors = results.flatMap((result) => (result.ok ? [] : result.errors));
    if (errors.length > 0) return { ok: false, errors };
    return good(results.flatMap((result) => (result.ok ? [result.value] : [])));
  };

export const record =
  <R extends Readonly<Record<string, Reader<unknown>>>>(
    readers: R,
  ): Reader<{ readonly [K in keyof R]: Read<R[K]> }> =>
  (data, place) => {
    if (typeof data !== 'object' || data === null) return bad(\`\${place}: not a record\`);
    const source = data as Readonly<Record<string, unknown>>;
    const results = Object.entries(readers).map(
      ([key, reader]) => [key, reader(source[key], inside(place, key))] as const,
    );
    const errors = results.flatMap(([, result]) => (result.ok ? [] : result.errors));
    if (errors.length > 0) return { ok: false, errors };
    const pairs = results.map(([key, result]) => [key, result.ok ? result.value : undefined]);
    return good(Object.fromEntries(pairs) as { readonly [K in keyof R]: Read<R[K]> });
  };

export const delivery = record({ name: text, payments: list(cents) });
export type Delivery = Read<typeof delivery>;
`,language:"typescript",kind:"code",comment:{en:"`Object.entries` gives the pairs of a key and a value, and `Object.fromEntries` makes a record from pairs. `[, result]` skips the first element of the pair.",es:"`Object.entries` da los pares de una clave y un valor, y `Object.fromEntries` crea un registro a partir de pares. `[, result]` omite el primer elemento del par."}},{text:`// src/boundary-checks.ts
import type { Delivery } from './boundary.js';

export const total = (delivery: Delivery): number =>
  delivery.payments.reduce((sum, payment) => sum + payment, 0);

// @ts-expect-error the reader has no field age.
export const age = (delivery: Delivery): number => delivery.age;

// @ts-expect-error the type of the payments comes from the reader.
export const wrong: Delivery = { name: 'Ana', payments: ['100'] };
`,language:"typescript",kind:"code",comment:{en:"`total` has no check: the data comes from the reader. The marked lines are expected errors.",es:"`total` no tiene ninguna comprobación: los datos vienen del lector. Las líneas marcadas son errores esperados."}},{text:`// test/boundary.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleRead } from '../dist/boundary-simple.js';
import { delivery } from '../dist/boundary.js';
import { total } from '../dist/boundary-checks.js';

test('a correct file gives a value', () => {
  const data = JSON.parse('{"name":"Ana","payments":[100,250],"extra":1}');
  const result = delivery(data, '');
  assert.deepEqual(result, { ok: true, value: { name: 'Ana', payments: [100, 250] } });
  assert.equal(total(result.value), 350);
});

test('each error has its place', () => {
  assert.deepEqual(delivery({ name: 7, payments: [100, 1.5, '3'] }, '').errors, [
    'name: not a text',
    'payments.1: not cents',
    'payments.2: not cents',
  ]);
  assert.deepEqual(delivery(null, 'file').errors, ['file: not a record']);
});

test('a later change of the file does not enter', () => {
  const data = { name: 'Ana', payments: [100] };
  const checked = delivery(data, '').value;
  const simple = simpleRead(data);
  data.payments.push(-1);
  assert.deepEqual(checked.payments, [100]);
  assert.deepEqual(simple.payments, [100, -1]);
});
`,language:"javascript",kind:"code",comment:{en:"The last test shows that the simple solution gives back the same list, not a copy.",es:"La última prueba muestra que la solución simple devuelve la misma lista, no una copia."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/boundary.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 3 tests pass.",es:"Ejecuta las pruebas. Pasan 3 pruebas."}}],notes:[]},l=[{id:"M40.L2.P1",question:{en:"Give the errors of `delivery({ payments: 5 }, '')`.",es:"Da los errores de `delivery({ payments: 5 }, '')`."},answer:{en:"`['name: not a text', 'payments: not a list']`. The missing name is `undefined`, and this is not a text.",es:"`['name: not a text', 'payments: not a list']`. El nombre que falta es `undefined`, y esto no es un texto."}},{id:"M40.L2.P2",question:{en:"Which other places in a program are a door for unknown data? Name three. Which place is not a door?",es:"¿Qué otros lugares de un programa son una puerta para datos desconocidos? Nombra tres. ¿Qué lugar no es una puerta?"},answer:{en:"A file, an answer from the network, the storage of the browser and a form are doors. A call from one function of your program to another is not a door: the compiler already checked its type.",es:"Un archivo, una respuesta de la red, el almacenamiento del navegador y un formulario son puertas. Una llamada de una función de tu programa a otra no es una puerta: el compilador ya comprobó su tipo."}},{id:"M40.L2.P3",question:{en:'New fictional rule: "The file can also have a note. The note can be absent." Write a reader `optional(reader)`. Which tests change?',es:"Regla ficticia nueva: «El archivo puede tener también una nota. La nota puede faltar». Escribe un lector `optional(reader)`. ¿Qué pruebas cambian?"},answer:{en:"`const optional = <A>(reader: Reader<A>): Reader<A | undefined> => (data, place) => (data === undefined ? good(undefined) : reader(data, place))`. Then write `record({ name: text, payments: list(cents), note: optional(text) })`. The first test changes: the value now has the field `note: undefined`, and `assert.deepEqual` in strict mode sees this field. `boundary-checks.ts` still compiles, but add `note: undefined` to the marked record, so that the mark hides only the error of the payments.",es:"`const optional = <A>(reader: Reader<A>): Reader<A | undefined> => (data, place) => (data === undefined ? good(undefined) : reader(data, place))`. Después escribe `record({ name: text, payments: list(cents), note: optional(text) })`. La primera prueba cambia: el valor tiene ahora el campo `note: undefined`, y `assert.deepEqual` en modo estricto ve este campo. `boundary-checks.ts` todavía compila, pero añade `note: undefined` al registro marcado, para que la marca oculte solo el error de los pagos."}}],m={schemaVersion:5,id:e,moduleId:"M40",title:a,concepts:t,instructionalContract:n,prerequisites:s,version:o,provenance:r,objectives:i,sections:c,example:d,practice:l};export{t as concepts,m as default,d as example,e as id,n as instructionalContract,u as moduleId,i as objectives,l as practice,s as prerequisites,r as provenance,p as schemaVersion,c as sections,a as title,o as version};
//# sourceMappingURL=m40.l2-O3qW9kID.js.map
