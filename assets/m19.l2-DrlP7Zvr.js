const p=5,e="M19.L2",m="M19",a={en:"Make one table from each record type",es:"Crea una tabla a partir de cada tipo de registro"},t=["C-MAPPED-TYPES"],r={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M18"],lessons:["M19.L1"]},n={minimum:"7.0.2",features:["generics","key-remapping","keyof","mapped-types"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},o={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-TS-MAPPED-TYPES",locator:"Mapped Types",supportedClaim:"A mapped type is a generic type that uses a union of property keys to make a type."},{sourceId:"SRC-TS-KEY-REMAPPING",locator:"Key Remapping via as",supportedClaim:"A clause with as gives new keys, and a key that becomes never is removed."}],adaptationDescription:"Mapped types and the change of keys come from the TypeScript handbook. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Read `{ [K in keyof T]: … }` as one row for each field.",es:"Leer `{ [K in keyof T]: … }` como una fila para cada campo."},{en:"Give each field of a form its own parse function.",es:"Dar a cada campo de un formulario su propia función de lectura."},{en:"Say what an assertion inside a generic function leaves to the tests.",es:"Decir qué deja a las pruebas una aserción dentro de una función genérica."}],l=[{heading:{en:"Check a form with three fields",es:"Comprueba un formulario con tres campos"},paragraphs:[{en:"You know this form: you correct one error, send it again, and find the next error. Here you will make a better one.",es:"Conoces este formulario: corriges un error, lo envías otra vez y encuentras el siguiente. Aquí harás uno mejor."},{en:'The rule (fictional): "The form of a new member sends each field as a text. The name must not be empty. The salary is a whole number of cents from 0. The birth year is a whole number from 1900 to 2010. If a text is wrong, show an error at that field. Show all the errors together."',es:"La regla (ficticia): «El formulario de un miembro nuevo envía cada campo como texto. El nombre no debe estar vacío. El salario es un número entero de céntimos desde 0. El año de nacimiento es un número entero de 1900 a 2010. Si un texto es incorrecto, muestra un error en ese campo. Muestra todos los errores juntos»."},{en:"The rule repeats one structure: for each field there is a text, a check and perhaps an error.",es:"La regla repite una estructura: para cada campo hay un texto, una comprobación y quizás un error."}]},{heading:{en:"Check the fields one by one",es:"Comprueba los campos uno por uno"},paragraphs:[{en:"The simple solution checks the three fields one after the other and puts each error in a record. It is easy to read and correct.",es:"La solución simple comprueba los tres campos uno después de otro y pone cada error en un registro. Es fácil de leer y correcta."},{en:"You write the names of the fields in the type of the member, the type of the texts, the type of the errors and the code. If you add a field and forget its check, the compiler can help only in some of these places.",es:"Escribes los nombres de los campos en el tipo del miembro, el tipo de los textos, el tipo de los errores y el código. Si añades un campo y olvidas su comprobación, el compilador puede ayudar solo en algunos de estos lugares."}],predict:{question:{en:"A form has an empty name, the salary `12.5` and the birth year `2010`. Which fields have an error?",es:"Un formulario tiene el nombre vacío, el salario `12.5` y el año de nacimiento `2010`. ¿Qué campos tienen un error?"},options:[{text:{en:"Only the name",es:"Solo el nombre"},correct:!1,feedback:{en:"The function does not stop at the first error. It also checks the salary, and `12.5` is not a whole number.",es:"La función no se detiene en el primer error. También comprueba el salario, y `12.5` no es un número entero."}},{text:{en:"The name and the salary",es:"El nombre y el salario"},correct:!0,feedback:{en:"The year 2010 is correct, because the rule includes the limit.",es:"El año 2010 es correcto, porque la regla incluye el límite."}},{text:{en:"All three",es:"Los tres"},correct:!1,feedback:{en:'The rule says "from 1900 to 2010", so 2010 is permitted.',es:"La regla dice «de 1900 a 2010», así que 2010 está permitido."}}]}},{heading:{en:"Mapped types",es:"Tipos mapeados"},paragraphs:[{en:"`{ [K in keyof T]: string }` has one field for each key of `T`, and each field is a text. Read it as a loop over the keys, in a type. `?` makes each field optional, and `readonly` makes it read-only.",es:"`{ [K in keyof T]: string }` tiene un campo para cada clave de `T`, y cada campo es un texto. Léelo como un bucle sobre las claves, en un tipo. `?` hace opcional cada campo, y `readonly` lo hace de solo lectura."},{en:"`Parsers<T>` uses the key and also the type of the field: `(text: string) => T[K] | undefined`. So the parser of `salary` must give a number, and the parser of `name` must give a text. If you forget one parser, the table does not compile.",es:"`Parsers<T>` usa la clave y también el tipo del campo: `(text: string) => T[K] | undefined`. Por eso la función de `salary` debe dar un número, y la de `name` debe dar un texto. Si olvidas una función, la tabla no compila."},{en:"With `as` you can change or remove keys. `[K in keyof T as Exclude<K, 'salary'>]` makes a type with no salary, because `Exclude` gives `never` for this key. This is useful for a list that must not show the salary.",es:"Con `as` puedes cambiar o quitar claves. `[K in keyof T as Exclude<K, 'salary'>]` crea un tipo sin salario, porque `Exclude` da `never` en esta clave. Es útil en una lista que no debe mostrar el salario."}],figure:{caption:{en:"Each key has one parser. After its step, the key is in `value` or in `errors`. Here the year 2011 is after the limit, so the form gives errors and no member.",es:"Cada clave tiene una función. Después de su paso, la clave está en `value` o en `errors`. Aquí el año 2011 pasa el límite, así que el formulario da errores y ningún miembro."},diagram:{schemaVersion:1,kind:"directed-graph",id:"parser-table",title:"One parser for each key",objects:[{id:"a",label:"text"},{id:"x",label:"value"},{id:"b",label:"text"},{id:"y",label:"value"},{id:"c",label:"text"},{id:"z",label:"errors"}],arrows:[{id:"f",label:"name",from:"a",to:"x"},{id:"g",label:"salary",from:"b",to:"y"},{id:"h",label:"birthYear",from:"c",to:"z"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"x",x:1,y:0},{id:"b",x:0,y:1},{id:"y",x:1,y:1},{id:"c",x:0,y:2},{id:"z",x:1,y:2}]}},values:{a:"'Ana'",x:"'Ana'",b:"'300000'",y:"300000",c:"'2011'",z:"'wrong text'"},check:{question:{en:"You add the field `city` to `NewMember` and forget its parser. What occurs?",es:"Añades el campo `city` a `NewMember` y olvidas su función. ¿Qué ocurre?"},options:[{text:{en:"The table does not compile.",es:"La tabla no compila."},correct:!0,feedback:{en:"`Parsers<T>` has one field for each key of `T`, and the field `city` is missing.",es:"`Parsers<T>` tiene un campo para cada clave de `T`, y falta el campo `city`."}},{text:{en:"The form accepts each text as a city.",es:"El formulario acepta cualquier texto como ciudad."},correct:!1,feedback:{en:"The program does not get that far. The type of the table needs a parser for each key.",es:"El programa no llega hasta ahí. El tipo de la tabla necesita una función para cada clave."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks the table: one parser for each field, with the correct type. Inside `parseForm`, the compiler cannot see that all the fields have a value at the end. The line `value as T` is an assertion, so this part needs tests and a proof.",es:"El compilador comprueba la tabla: una función para cada campo, con el tipo correcto. Dentro de `parseForm`, el compilador no puede ver que al final todos los campos tienen un valor. La línea `value as T` es una aserción, así que esta parte necesita pruebas y una demostración."},{en:"The tests sample a correct form, one error, all the errors and the limits of the year.",es:"Las pruebas muestrean un formulario correcto, un error, todos los errores y los límites del año."},{en:"The proof is about the loop. After each step, each visited key is in `value` or in `errors`. At the end the loop has visited each key of the table. If `errors` is empty, each key is in `value`, with the type that its parser gives. So the assertion is correct when the table has no extra keys and no parser gives `undefined` as a value.",es:"La demostración trata del bucle. Después de cada paso, cada clave visitada está en `value` o en `errors`. Al final, el bucle ha visitado cada clave de la tabla. Si `errors` está vacío, cada clave está en `value`, con el tipo que da su función. Por eso la aserción es correcta cuando la tabla no tiene claves extra y ninguna función da `undefined` como valor."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"Continue in pension-lab. Compare three checks by hand with one table of parse functions.",es:"Continúa en pension-lab. Compara tres comprobaciones a mano con una tabla de funciones de lectura."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/form-simple.ts
export interface NewMember {
  readonly name: string;
  readonly salary: number;
  readonly birthYear: number;
}

export function whole(text: string): number | undefined {
  return /^[0-9]{1,12}$/.test(text) ? Number(text) : undefined;
}

export function readMember(texts: { name: string; salary: string; birthYear: string }) {
  const errors: { name?: string; salary?: string; birthYear?: string } = {};
  const salary = whole(texts.salary);
  const birthYear = whole(texts.birthYear);
  if (texts.name === '') errors.name = 'wrong text';
  if (salary === undefined) errors.salary = 'wrong text';
  if (birthYear === undefined || birthYear < 1900 || birthYear > 2010) {
    errors.birthYear = 'wrong text';
  }
  return errors;
}
`,language:"typescript",kind:"code",comment:{en:"It writes each field name many times. It gives only the errors. The pattern `/^[0-9]{1,12}$/` accepts a text of 1 to 12 digits and nothing more.",es:"Escribe cada nombre de campo muchas veces. Da solo los errores. El patrón `/^[0-9]{1,12}$/` acepta un texto de 1 a 12 cifras y nada más."}},{text:`// src/form.ts
import { whole, type NewMember } from './form-simple.js';

export type Texts<T> = { readonly [K in keyof T]: string };
export type Errors<T> = { [K in keyof T]?: string };
export type Parsers<T> = { readonly [K in keyof T]: (text: string) => T[K] | undefined };
export type Parsed<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly errors: Errors<T> };

export function parseForm<T>(parsers: Parsers<T>, texts: Texts<T>): Parsed<T> {
  const value: Partial<T> = {};
  const errors: Errors<T> = {};
  for (const key in parsers) {
    const parsed = parsers[key](texts[key]);
    if (parsed === undefined) errors[key] = 'wrong text';
    else value[key] = parsed;
  }
  return Object.keys(errors).length === 0 ? { ok: true, value: value as T } : { ok: false, errors };
}

export const memberParsers: Parsers<NewMember> = {
  name: (text) => (text === '' ? undefined : text),
  salary: whole,
  birthYear: (text) => {
    const year = whole(text);
    return year !== undefined && year >= 1900 && year <= 2010 ? year : undefined;
  },
};
`,language:"typescript",kind:"code",comment:{en:"`Partial<T>` is a type of the language that makes each field optional. `for (const key in parsers)` visits each key of the table, so the loop is the same for each record type.",es:"`Partial<T>` es un tipo del lenguaje que hace opcional cada campo. `for (const key in parsers)` visita cada clave de la tabla, así que el bucle es el mismo para cada tipo de registro."}},{text:`// src/form-checks.ts
import { whole, type NewMember } from './form-simple.js';
import type { Parsers } from './form.js';

const name = (text: string): string | undefined => (text === '' ? undefined : text);

// @ts-expect-error the parser of birthYear is missing.
export const noYear: Parsers<NewMember> = { name, salary: whole };

// @ts-expect-error the parser of salary must give a number.
export const textSalary: Parsers<NewMember> = { name, salary: name, birthYear: whole };

type PublicMember = { [K in keyof NewMember as Exclude<K, 'salary'>]: NewMember[K] };
export const shown: PublicMember = { name: 'Ana', birthYear: 1980 };
// @ts-expect-error the public type has no salary.
export const leak: PublicMember = { name: 'Ana', birthYear: 1980, salary: 300000 };
`,language:"typescript",kind:"code",comment:{en:"The three marked lines are expected errors.",es:"Las tres líneas marcadas son errores esperados."}},{text:`// test/form.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readMember } from '../dist/form-simple.js';
import { memberParsers, parseForm } from '../dist/form.js';

const texts = { name: 'Ana', salary: '300000', birthYear: '1980' };

test('a correct form gives a member', () => {
  assert.deepEqual(parseForm(memberParsers, texts), {
    ok: true,
    value: { name: 'Ana', salary: 300000, birthYear: 1980 },
  });
});

test('all the errors come together', () => {
  assert.deepEqual(parseForm(memberParsers, { name: '', salary: '12.5', birthYear: 'x' }), {
    ok: false,
    errors: { name: 'wrong text', salary: 'wrong text', birthYear: 'wrong text' },
  });
});

test('the limits of the year are 1900 and 2010', () => {
  const ok = (birthYear) => parseForm(memberParsers, { ...texts, birthYear }).ok;
  assert.deepEqual(['1899', '1900', '2010', '2011'].map(ok), [false, true, true, false]);
});

test('the errors agree with the simple solution', () => {
  const wrong = { ...texts, salary: '-1' };
  assert.deepEqual(parseForm(memberParsers, wrong).errors, readMember(wrong));
});
`,language:"javascript",kind:"code",comment:{en:"The tests cover the part that the assertion hides.",es:"Las pruebas cubren la parte que oculta la aserción."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/form.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},d=[{id:"M19.L2.P1",question:{en:"Write the fields of `Texts<{ city: string; year: number }>` and of `Errors<{ city: string; year: number }>`.",es:"Escribe los campos de `Texts<{ city: string; year: number }>` y de `Errors<{ city: string; year: number }>`."},answer:{en:"The first is `{ readonly city: string; readonly year: string }`. The second is `{ city?: string; year?: string }`. The keys are the same, and the types of the values change.",es:"El primero es `{ readonly city: string; readonly year: string }`. El segundo es `{ city?: string; year?: string }`. Las claves son las mismas, y cambian los tipos de los valores."}},{id:"M19.L2.P2",question:{en:"What does `type Same<T> = { [K in keyof T]: T[K] }` do to a record type? With which function on values can you compare it?",es:"¿Qué hace `type Same<T> = { [K in keyof T]: T[K] }` con un tipo de registro? ¿Con qué función sobre valores puedes compararlo?"},answer:{en:"It gives a type with the same keys and the same types, so nothing changes. It is the identity of module 8, one level higher: `identity` works on values, and `Same` works on types.",es:"Da un tipo con las mismas claves y los mismos tipos, así que nada cambia. Es la identidad del módulo 8, un nivel más arriba: `identity` trabaja con valores, y `Same` trabaja con tipos."}},{id:"M19.L2.P3",question:{en:'New fictional rule: "The form also has a plan, basic or plus." Write the change in the type and in the table. What does the compiler report if you change only the type?',es:"Regla ficticia nueva: «El formulario tiene además un plan, basic o plus». Escribe el cambio en el tipo y en la tabla. ¿De qué informa el compilador si cambias solo el tipo?"},answer:{en:"Add `readonly plan: 'basic' | 'plus'` to `NewMember`, and add `plan: (text) => (text === 'basic' || text === 'plus' ? text : undefined)` to `memberParsers`. If you change only the type, the compiler reports TS2741 at the table: the property `plan` is missing. The compiler also reports TS2741 at `shown` in `form-checks.ts`, so add `plan: 'basic'` there. Add a plan to the texts and to the expected results in the tests. Nothing changes in `parseForm`.",es:"Añade `readonly plan: 'basic' | 'plus'` a `NewMember` y añade `plan: (text) => (text === 'basic' || text === 'plus' ? text : undefined)` a `memberParsers`. Si cambias solo el tipo, el compilador informa de TS2741 en la tabla: falta la propiedad `plan`. El compilador informa también de TS2741 en `shown` de `form-checks.ts`, así que añade ahí `plan: 'basic'`. Añade un plan a los textos y a los resultados esperados de las pruebas. Nada cambia en `parseForm`."}}],u={schemaVersion:5,id:e,moduleId:"M19",title:a,concepts:t,instructionalContract:r,prerequisites:s,version:n,provenance:o,objectives:i,sections:l,example:c,practice:d};export{t as concepts,u as default,c as example,e as id,r as instructionalContract,m as moduleId,i as objectives,d as practice,s as prerequisites,o as provenance,p as schemaVersion,l as sections,a as title,n as version};
//# sourceMappingURL=m19.l2-DrlP7Zvr.js.map
