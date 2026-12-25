const l=5,e="M16.L1",u="M16",n={en:'Say "or" and "and" in a type',es:"Di «o» e «y» en un tipo"},a=["C-UNIONS-INTERSECTIONS"],t={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},o={modules:["M15"],lessons:[]},s={minimum:"7.0.2",features:["annotations","interfaces","intersection-types","union-types"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-TS-UNIONS",locator:"Union Types",supportedClaim:"A union type represents values that can be any one of its member types."},{sourceId:"SRC-TS-TYPES-AS-SETS",locator:"Types as Sets",supportedClaim:"A type can be read as a set of values that share something."},{sourceId:"SRC-TS-EXTENSION-INTERSECTION",locator:"Interface Extension vs. Intersection",supportedClaim:"An intersection requires a property to satisfy the property types of both parts at the same time."}],adaptationDescription:"Union, intersection and the reading of types as sets come from the TypeScript handbook. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:'Write a union for "or" and an intersection for "and".',es:"Escribir una unión para «o» y una intersección para «y»."},{en:"Say which fields you can read before you narrow a union.",es:"Decir qué campos puedes leer antes de estrechar una unión."},{en:"Explain the difference between a union and a sum.",es:"Explicar la diferencia entre una unión y una suma."}],c=[{heading:{en:"Where does this payment come from?",es:"¿De dónde viene este pago?"},paragraphs:[{en:'Read the next rule slowly, and look for two small words: "or" and "also". They decide the shape of the data.',es:"Lee despacio la regla siguiente y busca dos palabras pequeñas: «o» y «también». Ellas deciden la forma de los datos."},{en:'The rule (fictional): "A payment comes from a bank account or from an employer. Each payment has an amount in cents. An approved payment also has the name of the person who approved it. The report shows the total and the origin of each payment."',es:"La regla (ficticia): «Un pago viene de una cuenta bancaria o de un empleador. Cada pago tiene un importe en céntimos. Un pago aprobado tiene además el nombre de la persona que lo aprobó. El informe muestra el total y el origen de cada pago»."},{en:'The rule has one "or" and one "also". The type can say the same two words.',es:"La regla tiene un «o» y un «además». El tipo puede decir las mismas dos palabras."}]},{heading:{en:"Make each field optional",es:"Haz opcional cada campo"},paragraphs:[{en:"The simple solution is one record with optional fields: `account?`, `employer?` and `approvedBy?`. The code is short, and it is correct when each record is correct.",es:"La solución simple es un registro con campos opcionales: `account?`, `employer?` y `approvedBy?`. El código es corto, y es correcto cuando cada registro es correcto."},{en:"Count the cases. An account and an employer can each be present or absent, so there are 2 × 2 = 4 cases. The rule permits two. A payment with no origin compiles, and the report shows `employer undefined`.",es:"Cuenta los casos. La cuenta y el empleador pueden estar o faltar, así que hay 2 × 2 = 4 casos. La regla permite dos. Un pago sin origen compila, y el informe muestra `employer undefined`."}],predict:{question:{en:"A third origin comes: a state fund. You add an optional field `fund?`. How many combinations of the three fields are there?",es:"Llega un tercer origen: un fondo del estado. Añades un campo opcional `fund?`. ¿Cuántas combinaciones de los tres campos hay?"},options:[{text:{en:"8",es:"8"},correct:!0,feedback:{en:"2 × 2 × 2 = 8, and the rule permits only 3. Each new optional field makes the difference larger.",es:"2 × 2 × 2 = 8, y la regla permite solo 3. Cada campo opcional nuevo hace más grande la diferencia."}},{text:{en:"6",es:"6"},correct:!1,feedback:{en:"The cases multiply, they do not add: each field is present or absent for each case of the others.",es:"Los casos se multiplican, no se suman: cada campo está o falta en cada caso de los otros."}}]}},{heading:{en:"Union and intersection",es:"Unión e intersección"},paragraphs:[{en:'Read a type as a set of values. A value of `A | B` is in `A` or in `B`. A value of `A & B` is in `A` and in `B`. So `Entry = Transfer | Deduction` says "or", and `Entry & Approval` says "also". For object types, the intersection has the fields of both parts.',es:"Lee un tipo como un conjunto de valores. Un valor de `A | B` está en `A` o en `B`. Un valor de `A & B` está en `A` y en `B`. Así, `Entry = Transfer | Deduction` dice «o», y `Entry & Approval` dice «además». En los tipos de objeto, la intersección tiene los campos de las dos partes."},{en:"Before you narrow a union, you can read only the fields that all its members have. Here this is `amount`. After the check `'account' in entry`, the compiler knows that the entry is a `Transfer`.",es:"Antes de estrechar una unión, puedes leer solo los campos que tienen todos sus miembros. Aquí es `amount`. Después de la comprobación `'account' in entry`, el compilador sabe que la entrada es un `Transfer`."},{en:"The two operations agree with a law of sets. An approved entry is an approved transfer or an approved deduction. You write the approval one time.",es:"Las dos operaciones cumplen una ley de conjuntos. Una entrada aprobada es una transferencia aprobada o una deducción aprobada. Escribes la aprobación una sola vez."},{en:"A union is not always a sum. A sum, from module 11, keeps the side of each value. `number | number` is only `number`, and the side is lost. An object with an account and an employer is also in `Entry`. If a value must have one side only, add a tag.",es:"Una unión no es siempre una suma. Una suma, del módulo 11, conserva el lado de cada valor. `number | number` es solo `number`, y el lado se pierde. Un objeto con cuenta y empleador también está en `Entry`. Si un valor debe tener un solo lado, añade una etiqueta."}],statements:[{kind:"law",name:{en:"Distribution",es:"Distribución"},formula:"(A ∪ B) ∩ C = (A ∩ C) ∪ (B ∩ C)",meaning:{en:'"A or B, and also C" is the same as "A and C, or B and C".',es:"«A o B, y además C» es lo mismo que «A y C, o B y C»."}}],chart:{kind:"overlap",caption:{en:"Each box is a set of values. A union contains its two parts, and an intersection is inside each of its parts. The two parts can have values in common.",es:"Cada caja es un conjunto de valores. Una unión contiene sus dos partes, y una intersección está dentro de cada una de sus partes. Las dos partes pueden tener valores en común."},input:{en:"Type",es:"Tipo"},start:3,sets:[{label:"Transfer",meaning:{en:"It is a part of `Entry`.",es:"Es una parte de `Entry`."}},{label:"Deduction",meaning:{en:"It is a part of `Entry`.",es:"Es una parte de `Entry`."}},{label:"Entry",meaning:{en:"In `Transfer` or in `Deduction`.",es:"En `Transfer` o en `Deduction`."}},{label:"Approval",meaning:{en:"Some of its values are not in `Entry`.",es:"Algunos de sus valores no están en `Entry`."}},{label:"ApprovedEntry",meaning:{en:"In `Entry` and in `Approval`.",es:"En `Entry` y en `Approval`."}}],check:{question:{en:"`total` accepts a list of `Entry`. Can you give it a list of `Transfer`?",es:"`total` acepta una lista de `Entry`. ¿Puedes darle una lista de `Transfer`?"},options:[{text:{en:"No: it needs the two types in the list.",es:"No: necesita los dos tipos en la lista."},correct:!1,feedback:{en:'"Or" does not ask for the two. Each entry must be in one of the two sets.',es:"«O» no pide los dos. Cada entrada debe estar en uno de los dos conjuntos."}},{text:{en:"Yes: `Transfer` is inside `Entry`.",es:"Sí: `Transfer` está dentro de `Entry`."},correct:!0,feedback:{en:"Each `Transfer` is an `Entry`, so the function can read `amount` from each one.",es:"Cada `Transfer` es un `Entry`, así que la función puede leer `amount` en cada uno."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler rejects an entry with no origin and an approval with no name. It accepts an entry with two origins, because this value is in the two sets.",es:"El compilador rechaza una entrada sin origen y una aprobación sin nombre. Acepta una entrada con dos orígenes, porque este valor está en los dos conjuntos."},{en:"The tests sample an empty list, one payment of each type and one approval. One test shows the result for an entry with two origins.",es:"Las pruebas muestrean una lista vacía, un pago de cada tipo y una aprobación. Una prueba muestra el resultado con una entrada con dos orígenes."},{en:"The proof of the set law has two directions. If `x` is in `(A ∪ B) ∩ C`, then `x` is in `C`, and it is in `A` or in `B`. In the first case it is in `A ∩ C`, and in the second it is in `B ∩ C`. The other direction reads the same steps backward. In the checks file, the compiler accepts the two assignments for our types.",es:"La demostración de la ley de conjuntos tiene dos direcciones. Si `x` está en `(A ∪ B) ∩ C`, entonces `x` está en `C`, y está en `A` o en `B`. En el primer caso está en `A ∩ C`, y en el segundo está en `B ∩ C`. La otra dirección lee los mismos pasos al revés. En el archivo de comprobaciones, el compilador acepta las dos asignaciones con nuestros tipos."}],evidence:["compiler","tests","proof"]}],d={intro:{en:"Continue in pension-lab. Compare optional fields with a union and an intersection.",es:"Continúa en pension-lab. Compara los campos opcionales con una unión y una intersección."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/entry-simple.ts
export interface LooseEntry {
  readonly amount: number;
  readonly account?: string;
  readonly employer?: string;
  readonly approvedBy?: string;
}

export function looseOrigin(entry: LooseEntry): string {
  return entry.account !== undefined ? \`account \${entry.account}\` : \`employer \${entry.employer}\`;
}
`,language:"typescript",kind:"code",comment:{en:"Each origin is optional, so an entry can have no origin.",es:"Cada origen es opcional, así que una entrada puede no tener origen."}},{text:`// src/entry.ts
export interface Transfer {
  readonly amount: number;
  readonly account: string;
}
export interface Deduction {
  readonly amount: number;
  readonly employer: string;
}
export interface Approval {
  readonly approvedBy: string;
}

export type Entry = Transfer | Deduction;
export type ApprovedEntry = Entry & Approval;

export function total(entries: readonly Entry[]): number {
  return entries.reduce((sum, entry) => sum + entry.amount, 0);
}

export function origin(entry: Entry): string {
  return 'account' in entry ? \`account \${entry.account}\` : \`employer \${entry.employer}\`;
}

export function approve(entry: Entry, approvedBy: string): ApprovedEntry {
  return { ...entry, approvedBy };
}
`,language:"typescript",kind:"code",comment:{en:'The types use the words "or" and "also" of the rule.',es:"Los tipos usan las palabras «o» y «además» de la regla."}},{text:`// src/entry-checks.ts
import type { Approval, ApprovedEntry, Deduction, Entry, Transfer } from './entry.js';

// @ts-expect-error an entry needs an origin.
export const noOrigin: Entry = { amount: 5000 };

// @ts-expect-error account is not a field of each entry.
export const readAccount = (entry: Entry): string => entry.account;

// @ts-expect-error an approved entry needs the name.
export const noName: ApprovedEntry = { amount: 5000, account: 'A-1' };

// The compiler accepts two origins.
export const twoOrigins: Entry = { amount: 5000, account: 'A-1', employer: 'E-1' };

// The two sides of the set law are assignable in the two directions.
type Split = (Transfer & Approval) | (Deduction & Approval);
export const toSplit = (entry: ApprovedEntry): Split => entry;
export const fromSplit = (entry: Split): ApprovedEntry => entry;
`,language:"typescript",kind:"code",comment:{en:"The three marked lines are expected errors. The last two functions check the set law.",es:"Las tres líneas marcadas son errores esperados. Las dos últimas funciones comprueban la ley de conjuntos."}},{text:`// test/entry.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { looseOrigin } from '../dist/entry-simple.js';
import { approve, origin, total } from '../dist/entry.js';
import { twoOrigins } from '../dist/entry-checks.js';

const transfer = { amount: 5000, account: 'A-1' };
const deduction = { amount: 7000, employer: 'E-1' };

test('the simple record can lose the origin', () => {
  assert.equal(looseOrigin({ amount: 5000 }), 'employer undefined');
});

test('the total reads the common field', () => {
  assert.equal(total([]), 0);
  assert.equal(total([transfer, deduction]), 12000);
});

test('each entry gives its origin', () => {
  assert.equal(origin(transfer), 'account A-1');
  assert.equal(origin(deduction), 'employer E-1');
});

test('an approval adds one field', () => {
  assert.deepEqual(approve(deduction, 'Ana'), { ...deduction, approvedBy: 'Ana' });
});

test('an entry with two origins shows only the first', () => {
  assert.equal(origin(twoOrigins), 'account A-1');
});
`,language:"javascript",kind:"code",comment:{en:"The last test shows a limit of the union.",es:"La última prueba muestra un límite de la unión."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/entry.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 5 tests pass.",es:"Ejecuta las pruebas. Pasan 5 pruebas."}}],notes:[]},p=[{id:"M16.L1.P1",question:{en:"Which field of an `Entry` can you read before a check? Which fields of an `ApprovedEntry`?",es:"¿Qué campo de un `Entry` puedes leer antes de una comprobación? ¿Qué campos de un `ApprovedEntry`?"},answer:{en:"For an `Entry`, only `amount`. For an `ApprovedEntry`, `amount` and `approvedBy`. The part `Approval` is in each alternative, so its field is always present.",es:"En un `Entry`, solo `amount`. En un `ApprovedEntry`, `amount` y `approvedBy`. La parte `Approval` está en cada alternativa, así que su campo está siempre."}},{id:"M16.L1.P2",question:{en:"What are the values of `{ status: 'open' } & { status: 'closed' }`?",es:"¿Cuáles son los valores de `{ status: 'open' } & { status: 'closed' }`?"},answer:{en:"There are none. A value would need a `status` that is equal to the two texts at the same time. The compiler reduces this type to `never`, the empty set.",es:"No hay ninguno. Un valor necesitaría un `status` igual a los dos textos a la vez. El compilador reduce este tipo a `never`, el conjunto vacío."}},{id:"M16.L1.P3",question:{en:'New fictional rule: "A payment has exactly one origin." Change the types so that an entry with two origins does not compile. What must you change in `origin`?',es:"Regla ficticia nueva: «Un pago tiene exactamente un origen». Cambia los tipos para que una entrada con dos orígenes no compile. ¿Qué debes cambiar en `origin`?"},answer:{en:"Add a tag: `readonly kind: 'transfer'` in `Transfer` and `readonly kind: 'deduction'` in `Deduction`. A literal with the two fields now does not compile, because each tag selects one alternative. In `origin`, compare `entry.kind`. A variable from another place can still have an extra field, as lesson 15.1 shows. The tag then decides which origin is correct. The data in the old tests must also change.",es:"Añade una etiqueta: `readonly kind: 'transfer'` en `Transfer` y `readonly kind: 'deduction'` en `Deduction`. Ahora un literal con los dos campos no compila, porque cada etiqueta elige una alternativa. En `origin`, compara `entry.kind`. Una variable de otro lugar todavía puede tener un campo extra, como muestra la lección 15.1. Entonces la etiqueta decide qué origen es el correcto. Los datos de las pruebas antiguas también deben cambiar."}}],m={schemaVersion:5,id:e,moduleId:"M16",title:n,concepts:a,instructionalContract:t,prerequisites:o,version:s,provenance:r,objectives:i,sections:c,example:d,practice:p};export{a as concepts,m as default,d as example,e as id,t as instructionalContract,u as moduleId,i as objectives,p as practice,o as prerequisites,r as provenance,l as schemaVersion,c as sections,n as title,s as version};
//# sourceMappingURL=m16.l1-dwMn1-id.js.map
