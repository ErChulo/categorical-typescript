const m=5,e="M17.L2",d="M17",t={en:"Constraints, keys and default types",es:"Restricciones, claves y tipos por defecto"},n=["C-GENERIC-CONSTRAINTS"],s={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},a={modules:["M16"],lessons:["M17.L1"]},o={minimum:"7.0.2",features:["generics","interfaces","literal-types"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-TS-GENERIC-CONSTRAINTS",locator:"Generic Constraints",supportedClaim:"A constraint lists what a type argument must have, and keyof limits a key to the fields of a type."},{sourceId:"SRC-TS-GENERIC-DEFAULTS",locator:"Generic Parameter Defaults",supportedClaim:"A default makes a type argument optional."}],adaptationDescription:"Constraints, keyof and default type arguments come from the TypeScript handbook page on generics. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},c=[{en:"Give a type variable only the fields that the rule needs.",es:"Dar a una variable de tipo solo los campos que la regla necesita."},{en:"Use `keyof` so that a field name is checked.",es:"Usar `keyof` para que se compruebe el nombre de un campo."},{en:"Read a default for a type variable.",es:"Leer un tipo por defecto para una variable de tipo."}],i=[{heading:{en:"Count by plan, then by office",es:"Cuenta por plan y después por oficina"},paragraphs:[{en:"It is the last day of the month, and each team wants its records counted. Nobody wants to write the same count three times.",es:"Es el último día del mes y cada equipo quiere contar sus registros. Nadie quiere escribir el mismo recuento tres veces."},{en:'The rule (fictional): "At the end of the month, the office counts the records of each plan. The same count is necessary for members, for claims and for payments. A later report counts the same records by office."',es:"La regla (ficticia): «Al final del mes, la oficina cuenta los registros de cada plan. Se necesita el mismo recuento para miembros, reclamaciones y pagos. Un informe posterior cuenta los mismos registros por oficina»."},{en:"The three kinds of record are different. The rule uses only one common part: each record has a plan.",es:"Los tres tipos de registro son distintos. La regla usa solo una parte común: cada registro tiene un plan."}]},{heading:{en:"Copy the count",es:"Copia el recuento"},paragraphs:[{en:"The simple solution is one function for members: it reads `member.plan` and adds 1. For claims you copy it. Each copy differs only in the type of the list.",es:"La solución simple es una función para miembros: lee `member.plan` y suma 1. Para reclamaciones la copias. Cada copia se diferencia solo en el tipo de la lista."},{en:"Lesson 17.1 suggests a type variable. But `item.plan` does not compile for a free `T`, because `T` can be a type without a plan. The compiler gives TS2339. The rule needs something between one fixed type and every type.",es:"La lección 17.1 sugiere una variable de tipo. Pero `item.plan` no compila con un `T` libre, porque `T` puede ser un tipo sin plan. El compilador da TS2339. La regla necesita algo entre un tipo fijo y todos los tipos."}],predict:{question:{en:"There are 3 kinds of record: members, claims and payments. The office wants a count by plan and a count by office for each. How many copies do you write?",es:"Hay 3 tipos de registro: miembros, reclamaciones y pagos. La oficina quiere un recuento por plan y otro por oficina para cada uno. ¿Cuántas copias escribes?"},options:[{text:{en:"5",es:"5"},correct:!1,feedback:{en:"The kinds and the fields multiply: each kind needs its two counts.",es:"Los tipos y los campos se multiplican: cada tipo necesita sus dos recuentos."}},{text:{en:"6",es:"6"},correct:!0,feedback:{en:"3 × 2 = 6. The next section writes one function with the two parts as parameters.",es:"3 × 2 = 6. La sección siguiente escribe una sola función con las dos partes como parámetros."}}]}},{heading:{en:"Constraint, key and default",es:"Restricción, clave y tipo por defecto"},paragraphs:[{en:'A constraint gives the minimum. `<T extends { readonly plan: string }>` accepts each type that has at least a text field `plan`. In the model of module 06, the word `extends` reads as "is a subset of". The function can use `plan` and nothing more.',es:"Una restricción da el mínimo. `<T extends { readonly plan: string }>` acepta cada tipo que tiene al menos un campo de texto `plan`. En el modelo del módulo 06, la palabra `extends` se lee «es un subconjunto de». La función puede usar `plan` y nada más."},{en:"The last sentence of the rule changes the field. `keyof T` is the union of the field names of `T`. The type `Row<K>` is a record that has a text in the field `K`. With `countBy(records, 'office')` the compiler checks that the field exists and that it is a text.",es:"La última frase de la regla cambia el campo. `keyof T` es la unión de los nombres de campo de `T`. El tipo `Row<K>` es un registro que tiene un texto en el campo `K`. Con `countBy(records, 'office')` el compilador comprueba que el campo exista y que sea un texto."},{en:"A default gives a type when nobody writes one. `Row<K extends string = 'plan'>` means that `Row` alone is `Row<'plan'>`. The common case is short, and the general case stays possible.",es:"Un tipo por defecto da un tipo cuando nadie escribe uno. `Row<K extends string = 'plan'>` significa que `Row` solo es `Row<'plan'>`. El caso común queda corto, y el caso general sigue siendo posible."}]},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that each record has the field and that the field is a text. It rejects a list of numbers and it rejects the field `age`. It does not check the count: a function that adds 2 has the same type.",es:"El compilador comprueba que cada registro tenga el campo y que el campo sea un texto. Rechaza una lista de números y rechaza el campo `age`. No comprueba el recuento: una función que suma 2 tiene el mismo tipo."},{en:"The tests sample members and claims, two fields and an empty list. They also check that the counts add up to the number of records.",es:"Las pruebas muestrean miembros y reclamaciones, dos campos y una lista vacía. También comprueban que los recuentos sumen el número de registros."},{en:"Induction shows that this sum is always correct. An empty list has the sum 0 and 0 records. Each new record adds 1 to exactly one count, so the sum and the number of records grow together.",es:"La inducción muestra que esa suma siempre es correcta. Una lista vacía tiene la suma 0 y 0 registros. Cada registro nuevo suma 1 a un solo recuento, así que la suma y el número de registros crecen juntos."}],evidence:["compiler","tests","proof"],figure:{caption:{en:"Path 1 counts each plan and adds the counts. Path 2 counts the records directly. The two paths give the same number for each list.",es:"El camino 1 cuenta cada plan y suma los recuentos. El camino 2 cuenta los registros directamente. Los dos caminos dan el mismo número con cada lista."},diagram:{schemaVersion:1,kind:"commutative-diagram",id:"no-record-lost",title:"The counts lose no record",objects:[{id:"t",label:"T[]"},{id:"m",label:"Map"},{id:"n",label:"number"}],arrows:[{id:"f",label:"countBy",from:"t",to:"m"},{id:"g",label:"sum",from:"m",to:"n"},{id:"h",label:"length",from:"t",to:"n"}],equations:[{id:"e1",statement:"sum ∘ countBy = length",left:["f","g"],right:["h"]}],layout:{nodes:[{id:"t",x:0,y:0},{id:"m",x:1,y:0},{id:"n",x:1,y:1}]}},values:{t:"A, B, A",m:"A 2, B 1",n:"3"},check:{question:{en:"A wrong `countBy` adds 2 for each record. How do you find the mistake?",es:"Un `countBy` incorrecto suma 2 por cada registro. ¿Cómo encuentras el error?"},options:[{text:{en:"The two paths give 6 and 3.",es:"Los dos caminos dan 6 y 3."},correct:!0,feedback:{en:"A test that compares the two paths fails for each list that is not empty.",es:"Una prueba que compara los dos caminos falla con cada lista que no está vacía."}},{text:{en:"The compiler shows an error.",es:"El compilador muestra un error."},correct:!1,feedback:{en:"The wrong function has the same type, so it compiles.",es:"La función incorrecta tiene el mismo tipo, así que compila."}}]},after:{values:{m:"A 4, B 2",n:"?"},results:{left:["f","g"],right:["h"],leftValue:"6",rightValue:"3"}}}}],l={intro:{en:"Continue in pension-lab. The first file counts members only. The second file counts each record that has the field.",es:"Continúa en pension-lab. El primer archivo cuenta solo miembros. El segundo cuenta cualquier registro que tenga el campo."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/count-simple.ts
export interface PlanMember {
  readonly plan: string;
  readonly office: string;
  readonly age: number;
}

export function countMembers(members: readonly PlanMember[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const member of members) {
    counts.set(member.plan, (counts.get(member.plan) ?? 0) + 1);
  }
  return counts;
}
`,language:"typescript",kind:"code",comment:{en:"It works for members only.",es:"Funciona solo para miembros."}},{text:`// src/count.ts
export type Row<K extends string = 'plan'> = Readonly<Record<K, string>>;

export function countBy<K extends string, T extends Row<K>>(
  records: readonly T[],
  field: K,
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const record of records) {
    const group: string = record[field];
    counts.set(group, (counts.get(group) ?? 0) + 1);
  }
  return counts;
}

export function countByPlan<T extends Row>(records: readonly T[]): Map<string, number> {
  return countBy(records, 'plan');
}

export function valuesOf<T, K extends keyof T>(records: readonly T[], field: K): T[K][] {
  return records.map((record) => record[field]);
}
`,language:"typescript",kind:"code",comment:{en:"Row without an argument is Row<'plan'>. valuesOf uses keyof and accepts each field.",es:"Row sin argumento es Row<'plan'>. valuesOf usa keyof y acepta cualquier campo."}},{text:`// src/count-checks.ts
import { countBy, countByPlan, valuesOf } from './count.js';
import type { PlanMember } from './count-simple.js';

const members: readonly PlanMember[] = [{ plan: 'A', office: 'North', age: 40 }];
export const ages: number[] = valuesOf(members, 'age');

// @ts-expect-error a number has no plan.
export const noPlan = countByPlan([1, 2]);
// @ts-expect-error the field age is a number, not a text.
export const byAge = countBy(members, 'age');
// @ts-expect-error a member has no field ofice.
export const typo = valuesOf(members, 'ofice');
`,language:"typescript",kind:"code",comment:{en:"The three marked lines are expected errors.",es:"Las tres líneas marcadas son errores esperados."}},{text:`// test/count.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { countMembers } from '../dist/count-simple.js';
import { countBy, countByPlan, valuesOf } from '../dist/count.js';

const members = [
  { plan: 'A', office: 'North', age: 40 },
  { plan: 'B', office: 'North', age: 50 },
  { plan: 'A', office: 'South', age: 60 },
];
const claims = [
  { plan: 'B', amount: 100 },
  { plan: 'B', amount: 250 },
];

test('it agrees with the function for members', () => {
  assert.deepEqual(countByPlan(members), countMembers(members));
  assert.deepEqual([...countByPlan(members)], [['A', 2], ['B', 1]]);
});

test('the same function counts claims', () => {
  assert.deepEqual([...countByPlan(claims)], [['B', 2]]);
});

test('the field can change', () => {
  assert.deepEqual([...countBy(members, 'office')], [['North', 2], ['South', 1]]);
  assert.deepEqual(valuesOf(members, 'age'), [40, 50, 60]);
});

test('the counts add up to the number of records', () => {
  for (const records of [[], claims, members]) {
    const total = [...countByPlan(records).values()].reduce((sum, count) => sum + count, 0);
    assert.equal(total, records.length);
  }
});
`,language:"javascript",kind:"code",comment:{en:"The last test checks a property of the result, not one value.",es:"La última prueba comprueba una propiedad del resultado, no un valor."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/count.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},u=[{id:"M17.L2.P1",question:{en:"Give the type `keyof PlanMember`. Which of its values does `countBy` accept, and why?",es:"Da el tipo `keyof PlanMember`. ¿Cuáles de sus valores acepta `countBy` y por qué?"},answer:{en:"`'plan' | 'office' | 'age'`. `countBy` accepts `'plan'` and `'office'`, because those fields are texts. The field `age` is a number, so `PlanMember` is not a `Row<'age'>`.",es:"`'plan' | 'office' | 'age'`. `countBy` acepta `'plan'` y `'office'`, porque esos campos son textos. El campo `age` es un número, así que `PlanMember` no es un `Row<'age'>`."}},{id:"M17.L2.P2",question:{en:"A colleague writes `<T extends PlanMember>` for `countByPlan`. It compiles. What is lost?",es:"Una persona del equipo escribe `<T extends PlanMember>` en `countByPlan`. Compila. ¿Qué se pierde?"},answer:{en:"The function no longer accepts claims, because a claim has no office and no age. The constraint asks for more than the rule uses. Write the smallest constraint that the body needs.",es:"La función ya no acepta reclamaciones, porque una reclamación no tiene oficina ni edad. La restricción pide más de lo que usa la regla. Escribe la restricción más pequeña que necesita el cuerpo."}},{id:"M17.L2.P3",question:{en:'New fictional rule: "For each list of records with an amount in cents, the office adds the amounts." Write the signature with a constraint. Say what the compiler checks and which fact it cannot check.',es:"Regla ficticia nueva: «Para cada lista de registros con un importe en céntimos, la oficina suma los importes». Escribe la firma con una restricción. Di qué comprueba el compilador y qué hecho no puede comprobar."},answer:{en:"`totalAmount<T extends { readonly amount: number }>(records: readonly T[]): number`. The compiler checks that each record has a numeric field `amount`. It cannot check that the number is in cents, and it cannot check that the function adds. A test and the predicate from lesson 5.1 cover these points for the inputs that you try.",es:"`totalAmount<T extends { readonly amount: number }>(records: readonly T[]): number`. El compilador comprueba que cada registro tenga un campo numérico `amount`. No puede comprobar que el número esté en céntimos ni que la función sume. Una prueba y el predicado de la lección 5.1 cubren esos puntos para las entradas que pruebas."}}],p={schemaVersion:5,id:e,moduleId:"M17",title:t,concepts:n,instructionalContract:s,prerequisites:a,version:o,provenance:r,objectives:c,sections:i,example:l,practice:u};export{n as concepts,p as default,l as example,e as id,s as instructionalContract,d as moduleId,c as objectives,u as practice,a as prerequisites,r as provenance,m as schemaVersion,i as sections,t as title,o as version};
//# sourceMappingURL=m17.l2-4YJF8QsX.js.map
