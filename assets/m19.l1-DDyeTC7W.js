const m=5,e="M19.L1",u="M19",t={en:"Correct one field with the correct type",es:"Corrige un campo con el tipo correcto"},a=["C-KEYS-INDEXED"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},o={modules:["M18"],lessons:[]},r={minimum:"7.0.2",features:["annotations","const-assertions","generics","keyof"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},s={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-TS-KEYOF",locator:"The keyof type operator",supportedClaim:"The keyof operator gives the union of the keys of an object type."},{sourceId:"SRC-TS-TYPEOF",locator:"The typeof type operator",supportedClaim:"In a type position, typeof refers to the type of a variable or a property."},{sourceId:"SRC-TS-INDEXED-ACCESS",locator:"Indexed Access Types",supportedClaim:"An indexed access type looks up the type of one property of another type."}],adaptationDescription:"The operators keyof and typeof and the indexed access come from the TypeScript handbook. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Read `keyof T`, `typeof value` and `T[K]`.",es:"Leer `keyof T`, `typeof valor` y `T[K]`."},{en:"Join a field name with the type of its value in one function.",es:"Unir un nombre de campo con el tipo de su valor en una función."},{en:"Say when this connection is lost.",es:"Decir cuándo se pierde esta conexión."}],c=[{heading:{en:"Correct the record, keep the history",es:"Corrige el registro, conserva la historia"},paragraphs:[{en:"A member moves to another city, and the office corrects one field. Next year, somebody will ask what the old value was.",es:"Un miembro se muda a otra ciudad y la oficina corrige un campo. El año próximo alguien preguntará cuál era el valor anterior."},{en:'The rule (fictional): "The office can correct the city and the salary of a member. It must not change the member number. Each correction gives the corrected record and a line for the archive with the old value and the new value."',es:"La regla (ficticia): «La oficina puede corregir la ciudad y el salario de un miembro. No debe cambiar el número de miembro. Cada corrección da el registro corregido y una línea para el archivo con el valor antiguo y el valor nuevo»."},{en:"The city is a text and the salary is a whole number of cents. So the correct type of the value depends on the field.",es:"La ciudad es un texto y el salario es un número entero de céntimos. Por eso el tipo correcto del valor depende del campo."}]},{heading:{en:"One function for each field",es:"Una función para cada campo"},paragraphs:[{en:"The simple solution has one function for each field: `correctCity` and `correctSalary`. Each function is clear, and its type is exact. For two fields this is a good solution.",es:"La solución simple tiene una función para cada campo: `correctCity` y `correctSalary`. Cada función es clara, y su tipo es exacto. Con dos campos es una buena solución."},{en:"With ten fields you write the archive line ten times. One function with `field: string` and `value: unknown` is short, but it accepts a text as a salary.",es:"Con diez campos escribes la línea del archivo diez veces. Una función con `field: string` y `value: unknown` es corta, pero acepta un texto como salario."}],predict:{question:{en:"The salary of `member` is 300000. You run `correctSalary(member, 320000)`. What is the salary of `member` after this call?",es:"El salario de `member` es 300000. Ejecutas `correctSalary(member, 320000)`. ¿Cuál es el salario de `member` después de esta llamada?"},options:[{text:{en:"300000",es:"300000"},correct:!0,feedback:{en:"The function makes a new record with the new salary. The original record keeps the old value.",es:"La función crea un registro nuevo con el salario nuevo. El registro original conserva el valor antiguo."}},{text:{en:"320000",es:"320000"},correct:!1,feedback:{en:"Only the new record has this salary. The spread copies the fields and does not write to `member`.",es:"Solo el registro nuevo tiene este salario. La copia con `...` no escribe en `member`."}}]}},{heading:{en:"Keys and indexed access",es:"Claves y acceso indexado"},paragraphs:[{en:"`keyof Member` is the union of the field names. `Member['salary']` is the type of the field `salary`, here `number`. These two operators work on types. The program has no trace of them at run time.",es:"`keyof Member` es la unión de los nombres de los campos. `Member['salary']` es el tipo del campo `salary`, aquí `number`. Estos dos operadores trabajan con tipos. En ejecución no queda nada de ellos en el programa."},{en:"The list of correctable fields is a value: `const editable = ['city', 'salary'] as const`. In a type position, `typeof editable` is the type of this value. `(typeof editable)[number]` is the type of its elements: `'city' | 'salary'`. You write the names one time, and you get a value and a type.",es:"La lista de campos corregibles es un valor: `const editable = ['city', 'salary'] as const`. En una posición de tipo, `typeof editable` es el tipo de este valor. `(typeof editable)[number]` es el tipo de sus elementos: `'city' | 'salary'`. Escribes los nombres una vez, y obtienes un valor y un tipo."},{en:"Now join them with a type variable: `field: K` and `value: Member[K]`. If `K` is `'salary'`, the value must be a number. The type of the second argument depends on the first.",es:"Ahora únelos con una variable de tipo: `field: K` y `value: Member[K]`. Si `K` es `'salary'`, el valor debe ser un número. El tipo del segundo argumento depende del primero."}],figure:{caption:{en:"The type `Member[K]` is an arrow from a key to a type. Choose the key first. Then the type of the value has only one possible answer.",es:"El tipo `Member[K]` es una flecha de una clave a un tipo. Elige primero la clave. Entonces el tipo del valor tiene una sola respuesta posible."},diagram:{schemaVersion:1,kind:"directed-graph",id:"indexed-access",title:"From a key to the type of its field",objects:[{id:"c",label:"'city'"},{id:"s",label:"string"},{id:"w",label:"'salary'"},{id:"n",label:"number"}],arrows:[{id:"f",label:"Member[K]",from:"c",to:"s"},{id:"g",label:"Member[K]",from:"w",to:"n"}],equations:[],layout:{nodes:[{id:"c",x:0,y:0},{id:"s",x:1,y:0},{id:"w",x:0,y:1},{id:"n",x:1,y:1}]}},check:{question:{en:"`K` is the full union `'city' | 'salary'`. Which type does `Member[K]` have?",es:"`K` es la unión completa `'city' | 'salary'`. ¿Qué tipo tiene `Member[K]`?"},options:[{text:{en:"`string | number`",es:"`string | number`"},correct:!0,feedback:{en:"Both arrows start now, so the value can come from either end. A number as a city compiles.",es:"Ahora salen las dos flechas, así que el valor puede venir de cualquiera de los dos finales. Un número como ciudad compila."}},{text:{en:"`string` for the city and `number` for the salary",es:"`string` para la ciudad y `number` para el salario"},correct:!1,feedback:{en:"That is true when `K` is one key. The union does not say which key you have.",es:"Eso es verdad cuando `K` es una sola clave. La unión no dice qué clave tienes."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler rejects a text as a salary and a change of the member number. It has one limit: if the type of the field is the full union `Editable`, then `Member[K]` is `string | number`. The connection is lost, and a number as a city compiles.",es:"El compilador rechaza un texto como salario y un cambio del número de miembro. Tiene un límite: si el tipo del campo es la unión completa `Editable`, entonces `Member[K]` es `string | number`. La conexión se pierde, y un número como ciudad compila."},{en:"The tests sample one correction of each field, the original record and names that come from outside. `isEditable` makes this last check at run time.",es:"Las pruebas muestrean una corrección de cada campo, el registro original y nombres que vienen de fuera. `isEditable` hace esta última comprobación en ejecución."},{en:"A proof reads `{ ...member, [field]: value }`. The spread copies each field, and then one field gets the new value. So each other field is equal to the original field, for each member and each value.",es:"Una demostración lee `{ ...member, [field]: value }`. Los tres puntos copian cada campo, y después un campo recibe el valor nuevo. Por eso cada campo restante es igual al original, para cada miembro y cada valor."}],evidence:["compiler","tests","proof"]}],l={intro:{en:"Continue in pension-lab. Compare one function for each field with one function for all the fields.",es:"Continúa en pension-lab. Compara una función para cada campo con una función para todos los campos."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/correction-simple.ts
export interface Member {
  readonly memberId: string;
  readonly city: string;
  readonly salary: number;
}

export function correctCity(member: Member, city: string) {
  return { member: { ...member, city }, line: \`city: \${member.city} -> \${city}\` };
}

export function correctSalary(member: Member, salary: number) {
  return { member: { ...member, salary }, line: \`salary: \${member.salary} -> \${salary}\` };
}
`,language:"typescript",kind:"code",comment:{en:"There is one function for each field.",es:"Hay una función para cada campo."}},{text:`// src/correction.ts
import type { Member } from './correction-simple.js';

export const editable = ['city', 'salary'] as const;
export type Editable = (typeof editable)[number];

export interface Correction {
  readonly member: Member;
  readonly line: string;
}

export function correct<K extends Editable>(
  member: Member,
  field: K,
  value: Member[K],
): Correction {
  return {
    member: { ...member, [field]: value },
    line: \`\${field}: \${member[field]} -> \${value}\`,
  };
}

export function isEditable(text: string): text is Editable {
  return editable.some((field) => field === text);
}
`,language:"typescript",kind:"code",comment:{en:"The type of value depends on the field. In `[field]: value`, the square brackets use the value of `field` as the key.",es:"El tipo del valor depende del campo. En `[field]: value`, los corchetes usan el valor de `field` como clave."}},{text:`// src/correction-checks.ts
import type { Member } from './correction-simple.js';
import { correct, type Correction, type Editable } from './correction.js';

// @ts-expect-error the salary is a number.
export const textSalary = (member: Member) => correct(member, 'salary', '3200');

// @ts-expect-error the office must not change the member number.
export const newNumber = (member: Member) => correct(member, 'memberId', 'P-9');

// This function compiles. The type of the field is the full union.
export function looseCorrect(member: Member, field: Editable, value: string | number): Correction {
  return correct(member, field, value);
}
`,language:"typescript",kind:"code",comment:{en:"Two lines are expected errors. looseCorrect shows the limit.",es:"Dos líneas son errores esperados. looseCorrect muestra el límite."}},{text:`// test/correction.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { correctCity, correctSalary } from '../dist/correction-simple.js';
import { correct, isEditable } from '../dist/correction.js';
import { looseCorrect } from '../dist/correction-checks.js';

const member = { memberId: 'P-1', city: 'Leon', salary: 300000 };

test('one function agrees with the two simple functions', () => {
  assert.deepEqual(correct(member, 'city', 'Vigo'), correctCity(member, 'Vigo'));
  assert.deepEqual(correct(member, 'salary', 320000), correctSalary(member, 320000));
});

test('the archive line has the old and the new value', () => {
  assert.equal(correct(member, 'salary', 320000).line, 'salary: 300000 -> 320000');
});

test('the original record does not change', () => {
  correct(member, 'city', 'Vigo');
  assert.equal(member.city, 'Leon');
});

test('a name from outside needs a check', () => {
  assert.equal(isEditable('city'), true);
  assert.equal(isEditable('memberId'), false);
  assert.equal(isEditable('toString'), false);
});

test('the full union accepts a wrong value', () => {
  assert.equal(looseCorrect(member, 'city', 5).member.city, 5);
});
`,language:"javascript",kind:"code",comment:{en:"The last test puts a number in the city.",es:"La última prueba pone un número en la ciudad."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/correction.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 5 tests pass.",es:"Ejecuta las pruebas. Pasan 5 pruebas."}}],notes:[]},d=[{id:"M19.L1.P1",question:{en:"What are `keyof Member`, `Member['city']` and `Member['city' | 'salary']`?",es:"¿Qué son `keyof Member`, `Member['city']` y `Member['city' | 'salary']`?"},answer:{en:"`'memberId' | 'city' | 'salary'`, `string` and `string | number`. An indexed access with a union of keys gives the union of the types.",es:"`'memberId' | 'city' | 'salary'`, `string` y `string | number`. Un acceso indexado con una unión de claves da la unión de los tipos."}},{id:"M19.L1.P2",question:{en:"Remove `as const` from `editable`. What is the type `Editable` then? What does the predicate in `isEditable` protect now?",es:"Quita `as const` de `editable`. ¿Cuál es entonces el tipo `Editable`? ¿Qué protege ahora el predicado de `isEditable`?"},answer:{en:"The list has the type `string[]`, so `Editable` is `string`. The compiler reports errors in `correct`, because a `string` is not a key of `Member`. In `isEditable`, the predicate `text is Editable` is now true for each text by its type, so the name `Editable` protects nothing.",es:"La lista tiene el tipo `string[]`, así que `Editable` es `string`. El compilador informa de errores en `correct`, porque un `string` no es una clave de `Member`. En `isEditable`, el predicado `text is Editable` ahora es verdad para cada texto según su tipo, así que el nombre `Editable` no protege nada."}},{id:"M19.L1.P3",question:{en:'New fictional rule: "The office can also correct the start year." Which lines change in the two source files? Which archive line do you test?',es:"Regla ficticia nueva: «La oficina puede corregir también el año de inicio». ¿Qué líneas cambian en los dos archivos de código? ¿Qué línea del archivo pruebas?"},answer:{en:"Add `readonly startYear: number` to `Member` in `correction-simple.ts`, and add `'startYear'` to the list `editable` in `correction.ts`. Nothing changes in `correct` or in `isEditable`. Test for example `correct(member, 'startYear', 2011).line`, which is `startYear: 2010 -> 2011` for a member who started in 2010.",es:"Añade `readonly startYear: number` a `Member` en `correction-simple.ts` y añade `'startYear'` a la lista `editable` en `correction.ts`. Nada cambia en `correct` ni en `isEditable`. Prueba por ejemplo `correct(member, 'startYear', 2011).line`, que es `startYear: 2010 -> 2011` con un miembro que empezó en 2010."}}],p={schemaVersion:5,id:e,moduleId:"M19",title:t,concepts:a,instructionalContract:n,prerequisites:o,version:r,provenance:s,objectives:i,sections:c,example:l,practice:d};export{a as concepts,p as default,l as example,e as id,n as instructionalContract,u as moduleId,i as objectives,d as practice,o as prerequisites,s as provenance,m as schemaVersion,c as sections,t as title,r as version};
//# sourceMappingURL=m19.l1-DDyeTC7W.js.map
