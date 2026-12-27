const c=6,e="M40.L2",u="M40",a={en:"Check the data at the door",es:"Comprueba los datos en la puerta"},t=["C-BOUNDARY-VALIDATION"],o={modules:["M39"],lessons:["M40.L1"]},n={minimum:"7.0.2",features:["conditional-types","generics","infer","mapped-types","unknown"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},s={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-JSON-SCHEMA",locator:"Metadata and schema",supportedClaim:"A schema describes the structure of JSON data for its validation."},{sourceId:"SRC-MDN-STRUCTURED-CLONE",locator:"Description",supportedClaim:"structuredClone makes a deep copy of a value."}],adaptationDescription:"The role of a schema comes from the encyclopedia article on JSON. The description of structuredClone comes from MDN. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Check data from outside once, right at the door.",es:"Comprobar los datos de fuera una sola vez, justo en la puerta."},{en:"Write down once what's expected, and get both the check and the type from it.",es:"Escribir una vez lo que se espera y sacar de ahí la comprobación y el tipo."},{en:"Tell the sender exactly where something is wrong.",es:"Decirle a quien envía los datos dónde está exactamente el fallo."}],i=[{heading:{en:"A file from another office",es:"Un archivo de otra oficina"},paragraphs:[{en:"At a concert, somebody looks at your ticket at the entrance. Once. After that you can go to the bar, to the cloakroom, to your seat, and nobody asks you again. It works because there's no other way in.",es:"En un concierto, alguien mira tu entrada en la puerta. Una vez. Después puedes ir al bar, al guardarropa, a tu asiento, y nadie te vuelve a preguntar. Funciona porque no hay otra manera de entrar."},{en:'The rule (fictional): "Another office sends a file with the name of a member and a list of payments in cents. If something is wrong, tell the office the exact place, for example `payments.2`. After the check, the rest of the program must not check the data again."',es:"La regla (ficticia): «Otra oficina envía un archivo con el nombre de un miembro y una lista de pagos en céntimos. Si algo está mal, dile a la oficina el sitio exacto, por ejemplo `payments.2`. Después de la comprobación, el resto del programa no debe volver a comprobar los datos»."}]},{heading:{en:"One `if` per field",es:"Un `if` por campo"},paragraphs:[{en:"You've already done this in lesson 38.1: a function with an `if` for each field. For two fields that's fine, so leave it at that.",es:"Esto ya lo has hecho en la lección 38.1: una función con un `if` para cada campo. Con dos campos está bien, así que déjalo así."},{en:"But notice that you write down each field twice, once in the interface and once in the check. With two fields, you've got both in view. With 30, you haven't. One day somebody adds a field to the interface and forgets the check. Now, at the end of such a function there's usually an `as`, \"trust me, it's right\". So the compiler trusts you, and says nothing.",es:"Pero fíjate en que escribes cada campo dos veces, una en la interfaz y otra en la comprobación. Con dos campos tienes las dos a la vista. Con 30, no. Un día alguien añade un campo a la interfaz y olvida la comprobación. Y al final de una función así suele haber un `as`, «fíate, es correcto». Así que el compilador se fía y no dice nada."}],predict:{question:{en:"A file comes with the payments `[100, 1.5]`. What does the other office learn from `simpleRead`?",es:"Llega un archivo con los pagos `[100, 1.5]`. ¿De qué se entera la otra oficina con `simpleRead`?"},options:[{text:{en:"`payments.1`",es:"`payments.1`"},correct:!1,feedback:{en:"That's just what the rule asks for. But the simple solution has forgotten the place by the time it's finished.",es:"Es justo lo que pide la regla. Pero la solución sencilla ya ha olvidado el sitio cuando termina."}},{text:{en:"`undefined`",es:"`undefined`"},correct:!0,feedback:{en:`Right. "Something's wrong." And now they can look for it themselves.`,es:"Eso es. «Hay algo mal». Y ahora que lo busquen ellos."}},{text:{en:"Both payments",es:"Los dos pagos"},correct:!1,feedback:{en:"There's no such thing as one and a half cents, so the file isn't let in.",es:"Un céntimo y medio no existe, así que el archivo no pasa."}}]}},{heading:{en:"Small doorkeepers, put together",es:"Porteros pequeños, puestos juntos"},paragraphs:[{en:"Let's build a doorkeeper out of small ones. A `Reader<A>` gets some data that nobody knows anything about, and also the place where it was found. It gives you either a value of type `A` or a list of errors. `text` knows about texts, `cents` about whole numbers. That's all they can do. But `list(reader)` makes a reader for whole lists out of a reader for one element, and `record({ … })` does the same for records. So you can put together a reader for a file as large as you like.",es:"Construyamos un portero con porteros pequeños. Un `Reader<A>` recibe unos datos de los que nadie sabe nada, y además el sitio donde estaban. Te da un valor de tipo `A` o una lista de errores. `text` sabe de textos, `cents` de números enteros. No saben hacer nada más. Pero `list(reader)` hace un lector de listas enteras a partir de un lector de un elemento, y `record({ … })` hace lo mismo con registros. Así puedes montar un lector para un archivo tan grande como quieras."},{en:"And the type? You don't write it down, you ask for it: `type Delivery = Read<typeof delivery>`. `Read` looks inside with `infer`, which names a part of a type so that you can use it. If you add a field to the reader, it's in the type at once. You can't forget it any more, because it's only written in one place.",es:"¿Y el tipo? No lo escribes, lo pides: `type Delivery = Read<typeof delivery>`. `Read` mira dentro con `infer`, que da nombre a una parte de un tipo para que puedas usarla. Si añades un campo al lector, está enseguida en el tipo. Ya no se te puede olvidar, porque solo está escrito en un sitio."},{en:"One more thing, and people often overlook it. The reader doesn't hand on the original, it builds a new value with just the fields that it knows. So if the sender changes something in the file afterwards, we don't notice, and unknown fields stay outside. (There's also `structuredClone(value)` for copying things thoroughly. But that copies nonsense just as thoroughly. It isn't a check.)",es:"Y una cosa más, que se pasa por alto a menudo. El lector no entrega el original, sino que construye un valor nuevo solo con los campos que conoce. Así, si quien lo envió cambia después algo en el archivo, no lo notamos, y los campos desconocidos se quedan fuera. (También está `structuredClone(value)` para copiar a fondo. Pero copia los disparates igual de a fondo. No es una comprobación)."}],figure:{caption:{en:"Each box is a reader, and below it is the place that it's told. `record` adds the name of the field, `list` the number in the list. So whoever finds a mistake also knows where they are.",es:"Cada caja es un lector, y debajo está el sitio que se le dice. `record` añade el nombre del campo, y `list`, el número en la lista. Así, quien encuentra un fallo sabe también dónde está."},diagram:{schemaVersion:1,kind:"directed-graph",id:"reader-tree",title:"A large reader from small readers",objects:[{id:"r",label:"record"},{id:"t",label:"text"},{id:"l",label:"list"},{id:"c",label:"cents"}],arrows:[{id:"f",label:"name",from:"r",to:"t"},{id:"g",label:"payments",from:"r",to:"l"},{id:"h",label:"1",from:"l",to:"c"}],equations:[],layout:{nodes:[{id:"r",x:0,y:0},{id:"t",x:1,y:0},{id:"l",x:0,y:1},{id:"c",x:1,y:1}]}},values:{r:"''",t:"name",l:"payments",c:"payments.1"},check:{question:{en:"The file says `payments: '100'`, so there's a text where a list should be. What does `delivery` report?",es:"El archivo dice `payments: '100'`, así que hay un texto donde debería haber una lista. ¿Qué comunica `delivery`?"},options:[{text:{en:"`payments: not a list`",es:"`payments: not a list`"},correct:!0,feedback:{en:"Right. `list` first looks at whether it's got a list at all. It hasn't, so `cents` isn't even asked.",es:"Eso es. `list` mira primero si tiene siquiera una lista. No la tiene, así que a `cents` ni se le pregunta."}},{text:{en:"`payments.0: not cents`",es:"`payments.0: not cents`"},correct:!1,feedback:{en:"Nobody has got as far as an element 0. `list` gave up before that.",es:"Nadie ha llegado hasta un elemento 0. `list` se ha rendido antes."}},{text:{en:"`payments: not a text`",es:"`payments: not a text`"},correct:!1,feedback:{en:"But it is a text! At this place, somebody wanted a list.",es:"¡Pero si es un texto! En este sitio alguien quería una lista."}}]}}},{heading:{en:"Good parts make a good whole",es:"Buenas piezas hacen un buen conjunto"},paragraphs:[{en:"The compiler makes sure that the rest of the program only uses the fields in `Delivery`. But it can't judge the doorkeepers. If `cents` were to let 1.5 in, the type would still say `number`, and nobody would be any the wiser. And there's an `as` in `record` that it simply has to believe.",es:"El compilador se asegura de que el resto del programa use solo los campos de `Delivery`. Pero no puede juzgar a los porteros. Si `cents` dejara pasar 1.5, el tipo seguiría diciendo `number`, y nadie se enteraría. Y en `record` hay un `as` que sencillamente se tiene que creer."},{en:"The tests have a good file, one with several mistakes, and one that's changed after the check.",es:"Las pruebas tienen un archivo bueno, otro con varios fallos y otro que cambia después de la comprobación."},{en:"And larger readers, which nobody has tested? Here the way they're built helps us. Say the small ones are right. A list is right if each element is, and `list` asks about each one. A record is right if each field is, and `record` asks about each one. So whatever you build out of right parts with these two is right as well, layer by layer, however deep it goes.",es:"¿Y los lectores más grandes, que nadie ha probado? Aquí nos ayuda la forma en que están hechos. Supón que los pequeños son correctos. Una lista es correcta si lo es cada elemento, y `list` pregunta por cada uno. Un registro es correcto si lo es cada campo, y `record` pregunta por cada uno. Así que todo lo que construyas con estas dos y con piezas correctas también es correcto, capa a capa, por muy profundo que sea."}],evidence:["compiler","tests","proof"]}],d={intro:{en:"In `pension-lab`, put a doorkeeper together from small parts.",es:"En `pension-lab`, monta un portero con piezas pequeñas."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/boundary-simple.ts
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
`,language:"typescript",kind:"code",comment:{en:"`Array.isArray` asks whether something is a list. And at the end there's the `as`, because the compiler can't put the single checks together by itself.",es:"`Array.isArray` pregunta si algo es una lista. Y al final está el `as`, porque el compilador no sabe juntar por sí solo las comprobaciones sueltas."}},{text:`// src/boundary.ts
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
`,language:"typescript",kind:"code",comment:{en:"It's long, but look at the last two lines first: that's all you write for a new file. `Object.entries` takes a record apart into pairs, `Object.fromEntries` puts it together again, and `[, result]` skips the first half of a pair.",es:"Es largo, pero mira primero las dos últimas líneas: eso es todo lo que escribes para un archivo nuevo. `Object.entries` desmonta un registro en pares, `Object.fromEntries` lo vuelve a montar, y `[, result]` se salta la primera mitad de un par."}},{text:`// src/boundary-checks.ts
import type { Delivery } from './boundary.js';

export const total = (delivery: Delivery): number =>
  delivery.payments.reduce((sum, payment) => sum + payment, 0);

// @ts-expect-error the reader has no field age.
export const age = (delivery: Delivery): number => delivery.age;

// @ts-expect-error the type of the payments comes from the reader.
export const wrong: Delivery = { name: 'Ana', payments: ['100'] };
`,language:"typescript",kind:"code",comment:{en:"`total` doesn't check anything any more. It can rely on the door. Below it, two errors on purpose.",es:"`total` ya no comprueba nada. Puede confiar en la puerta. Debajo, dos errores a propósito."}},{text:`// test/boundary.test.js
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
`,language:"javascript",kind:"code",comment:{en:"In the last test, somebody changes the file afterwards. The simple solution has handed on the same list, and now it has a -1 in it.",es:"En la última prueba, alguien cambia el archivo después. La solución sencilla ha entregado la misma lista, y ahora tiene un -1 dentro."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/boundary.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 3 tests pass.",es:"Ejecuta las pruebas. Pasan 3 pruebas."}}],notes:[]},l=[{id:"M40.L2.P1",question:{en:"Which errors does `delivery({ payments: 5 }, '')` give?",es:"¿Qué errores da `delivery({ payments: 5 }, '')`?"},answer:{en:"`['name: not a text', 'payments: not a list']`. Nobody has given a name at all, so it's `undefined`, and that's no text either.",es:"`['name: not a text', 'payments: not a list']`. Nadie ha dado ningún nombre, así que es `undefined`, y eso tampoco es un texto."}},{id:"M40.L2.P2",question:{en:"Where else does a program have doors like that? Think of three. And where do you not need a doorkeeper?",es:"¿Dónde más tiene un programa puertas así? Piensa en tres. ¿Y dónde no necesitas portero?"},answer:{en:"Files, answers from the network, the storage of the browser, and forms that people fill in. You don't need one between two functions of your own program. The compiler has already looked there. If you check again there, you only show that you don't trust your own door.",es:"Archivos, respuestas de la red, el almacenamiento del navegador y formularios que rellena la gente. No lo necesitas entre dos funciones de tu propio programa. Ahí ya ha mirado el compilador. Si ahí vuelves a comprobar, solo demuestras que no te fías de tu propia puerta."}},{id:"M40.L2.P3",question:{en:'A new fictional rule: "The file can also have a note. The note can be absent." Write a reader `optional(reader)`. Which tests change?',es:"Una nueva regla ficticia: «El archivo también puede tener una nota. La nota puede faltar». Escribe un lector `optional(reader)`. ¿Qué pruebas cambian?"},answer:{en:"`const optional = <A>(reader: Reader<A>): Reader<A | undefined> => (data, place) => (data === undefined ? good(undefined) : reader(data, place))`, and then `record({ name: text, payments: list(cents), note: optional(text) })`. The first test changes, because the value now has a field `note: undefined`, and the strict `assert.deepEqual` is particular about that. `boundary-checks.ts` still compiles. But add `note: undefined` to the marked record all the same. Otherwise the mark hides two errors, and you'd no longer know which one you meant.",es:"`const optional = <A>(reader: Reader<A>): Reader<A | undefined> => (data, place) => (data === undefined ? good(undefined) : reader(data, place))`, y después `record({ name: text, payments: list(cents), note: optional(text) })`. Cambia la primera prueba, porque el valor tiene ahora un campo `note: undefined`, y el `assert.deepEqual` estricto se fija en eso. `boundary-checks.ts` sigue compilando. Pero añade igualmente `note: undefined` al registro marcado. Si no, la marca tapa dos errores, y ya no sabrías a cuál te referías."}}],p={schemaVersion:6,id:e,moduleId:"M40",title:a,concepts:t,prerequisites:o,version:n,provenance:s,objectives:r,sections:i,example:d,practice:l};export{t as concepts,p as default,d as example,e as id,u as moduleId,r as objectives,l as practice,o as prerequisites,s as provenance,c as schemaVersion,i as sections,a as title,n as version};
//# sourceMappingURL=m40.l2-jRXCHs2L.js.map
