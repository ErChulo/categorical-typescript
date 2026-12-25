const u=5,e="M16.L2",p="M16",n={en:"Extend a record without a silent conflict",es:"Extiende un registro sin un conflicto silencioso"},a=["C-INTERFACES-ALIASES"],s={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},t={modules:["M15"],lessons:["M16.L1"]},o={minimum:"7.0.2",features:["interfaces","intersection-types","literal-types","union-types"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},i={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-TS-ALIASES-INTERFACES",locator:"Differences Between Type Aliases and Interfaces",supportedClaim:"A type alias cannot be opened again to add properties, and an interface can."},{sourceId:"SRC-TS-EXTENSION-INTERSECTION",locator:"Interface Extension vs. Intersection",supportedClaim:"The main difference between interface extension and intersection is how they handle conflicts."},{sourceId:"SRC-TS-DECLARATION-MERGING",locator:"Merging Interfaces",supportedClaim:"Two interfaces with the same name in the same scope join their members in one interface."}],adaptationDescription:"The comparison of interfaces and aliases and the merge of declarations come from the TypeScript handbook. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Extend a base record and make one field more exact.",es:"Extender un registro base y hacer más exacto un campo."},{en:"Compare a conflict in `extends` with a conflict in `&`.",es:"Comparar un conflicto en `extends` con un conflicto en `&`."},{en:"Choose an interface or an alias, and give a reason.",es:"Elegir una interfaz o un alias y dar una razón."}],d=[{heading:{en:"How long is a case open?",es:"¿Cuánto tiempo está abierto un caso?"},paragraphs:[{en:"A closed case with no end day makes no sense to you. But will your program refuse it?",es:"Un caso cerrado sin día final no tiene sentido para ti. Pero ¿lo rechazará tu programa?"},{en:'The rule (fictional): "Each case has a number, a start day and a status: open, suspended or closed. A closed case also has an end day. The duration goes from the start day to the end day. For a case that is not closed, it goes to today."',es:"La regla (ficticia): «Cada expediente tiene un número, un día de inicio y un estado: open, suspended o closed. Un expediente cerrado tiene además un día final. La duración va del día de inicio al día final. En un expediente que no está cerrado, va hasta hoy»."},{en:"Days are whole numbers. The end day belongs only to a closed case.",es:"Los días son números enteros. El día final pertenece solo a un expediente cerrado."}]},{heading:{en:"One optional end day",es:"Un día final opcional"},paragraphs:[{en:"The simple solution has one interface with `closedOn?: number`. The duration is `(closedOn ?? today) - openedOn`. It is one line, and it is correct for correct records.",es:"La solución simple tiene una interfaz con `closedOn?: number`. La duración es `(closedOn ?? today) - openedOn`. Es una línea, y es correcta con registros correctos."},{en:"A closed case with no end day also compiles. Its duration then increases each day, and nobody sees an error.",es:"Un expediente cerrado sin día final también compila. Entonces su duración aumenta cada día, y nadie ve un error."}],predict:{question:{en:"A case opened on day 10 and closed on day 25, but its record has no `closedOn`. Today is day 31. What does the simple solution give?",es:"Un expediente se abrió el día 10 y se cerró el día 25, pero su registro no tiene `closedOn`. Hoy es el día 31. ¿Qué da la solución simple?"},options:[{text:{en:"15",es:"15"},correct:!1,feedback:{en:"This is the correct duration, but the program does not have the day 25.",es:"Esta es la duración correcta, pero el programa no tiene el día 25."}},{text:{en:"21",es:"21"},correct:!0,feedback:{en:"31 − 10 = 21. Tomorrow it gives 22, and no error appears.",es:"31 − 10 = 21. Mañana da 22, y no aparece ningún error."}}]}},{heading:{en:"Extension and conflict",es:"Extensión y conflicto"},paragraphs:[{en:"`interface ClosedCase extends CaseBase` starts with the fields of the base and adds fields. It can also make a field more exact: `status: 'closed'` is one of the three statuses. Each `ClosedCase` is then assignable to `CaseBase`.",es:"`interface ClosedCase extends CaseBase` empieza con los campos de la base y añade campos. También puede hacer más exacto un campo: `status: 'closed'` es uno de los tres estados. Entonces cada `ClosedCase` es asignable a `CaseBase`."},{en:"A wrong extension, such as `status: number`, breaks this relation. With `extends`, the compiler reports TS2430 at the declaration. With `CaseBase & { status: number }` the declaration compiles. The field has the type `CaseStatus & number`, which is `never`, so you see the error only when you make a value.",es:"Una extensión incorrecta, como `status: number`, rompe esta relación. Con `extends`, el compilador informa de TS2430 en la declaración. Con `CaseBase & { status: number }` la declaración compila. El campo tiene el tipo `CaseStatus & number`, que es `never`, así que ves el error solo cuando creas un valor."},{en:"An alias can name each type, also a union: `type PensionCase = ActiveCase | ClosedCase`. An interface cannot name a union. In the other direction, two interfaces with the same name in one file join their fields. Two aliases with the same name are an error.",es:"Un alias puede nombrar cualquier tipo, también una unión: `type PensionCase = ActiveCase | ClosedCase`. Una interfaz no puede nombrar una unión. En la otra dirección, dos interfaces con el mismo nombre en un archivo juntan sus campos. Dos alias con el mismo nombre son un error."},{en:"A good choice: use an interface for a record that others extend, and an alias for a union, a function type or a literal type.",es:"Una buena elección: usa una interfaz para un registro que otros extienden, y un alias para una unión, un tipo de función o un tipo literal."}],figure:{caption:{en:"The two declarations give `status` the type `number`. `extends` compares with the base and shows the error immediately. `&` makes the type `never`, and the error waits until you make a value.",es:"Las dos declaraciones dan a `status` el tipo `number`. `extends` compara con la base y muestra el error inmediatamente. `&` hace el tipo `never`, y el error espera hasta que creas un valor."},diagram:{schemaVersion:1,kind:"directed-graph",id:"early-late-error",title:"The same mistake, two moments",objects:[{id:"b",label:"CaseBase"},{id:"w",label:"WrongCase"},{id:"s",label:"SilentCase"},{id:"v",label:"silent"}],arrows:[{id:"f",label:"extends",from:"b",to:"w"},{id:"g",label:"&",from:"b",to:"s"},{id:"h",label:"{ … }",from:"s",to:"v"}],equations:[],layout:{nodes:[{id:"b",x:0,y:0},{id:"w",x:1,y:0},{id:"s",x:0,y:1},{id:"v",x:1,y:1}]}},values:{b:"CaseStatus",w:"TS2430",s:"never",v:"TS2322"},check:{question:{en:"You write the declaration of `SilentCase`, and no code makes a value of it. What does the compiler show?",es:"Escribes la declaración de `SilentCase`, y ningún código crea un valor de este tipo. ¿Qué muestra el compilador?"},options:[{text:{en:"Nothing",es:"Nada"},correct:!0,feedback:{en:"A type with no values is correct. The mistake stays hidden in the declaration.",es:"Un tipo sin valores es correcto. El error queda oculto en la declaración."}},{text:{en:"TS2322",es:"TS2322"},correct:!1,feedback:{en:"This error needs a value. It comes only at the last arrow.",es:"Este error necesita un valor. Llega solo en la última flecha."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that a closed case has an end day, and that the extension agrees with the base. It does not check that the end day is after the start day.",es:"El compilador comprueba que un expediente cerrado tenga un día final y que la extensión concuerde con la base. No comprueba que el día final sea posterior al día de inicio."},{en:"The tests sample the three statuses, and one closed case on two different days.",es:"Las pruebas muestrean los tres estados, y un expediente cerrado en dos días distintos."},{en:"A proof reads `daysOpen`. In the branch `closed`, the expression is `closedOn - openedOn`, and `today` is not in it. So the duration of a closed case does not depend on today, for each day.",es:"Una demostración lee `daysOpen`. En la rama `closed`, la expresión es `closedOn - openedOn`, y `today` no está en ella. Por eso la duración de un expediente cerrado no depende de hoy, para cada día."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"Continue in pension-lab. Compare an optional field with an extended interface.",es:"Continúa en pension-lab. Compara un campo opcional con una interfaz extendida."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/case-simple.ts
export interface LooseCase {
  readonly caseId: string;
  readonly openedOn: number;
  readonly status: 'open' | 'suspended' | 'closed';
  readonly closedOn?: number;
}

export function looseDays(item: LooseCase, today: number): number {
  return (item.closedOn ?? today) - item.openedOn;
}
`,language:"typescript",kind:"code",comment:{en:"The end day is optional for each status.",es:"El día final es opcional en cada estado."}},{text:`// src/case.ts
export type CaseStatus = 'open' | 'suspended' | 'closed';

export interface CaseBase {
  readonly caseId: string;
  readonly openedOn: number;
  readonly status: CaseStatus;
}

export interface ActiveCase extends CaseBase {
  readonly status: 'open' | 'suspended';
}

export interface ClosedCase extends CaseBase {
  readonly status: 'closed';
  readonly closedOn: number;
}

export type PensionCase = ActiveCase | ClosedCase;

export function daysOpen(item: PensionCase, today: number): number {
  const end = item.status === 'closed' ? item.closedOn : today;
  return end - item.openedOn;
}
`,language:"typescript",kind:"code",comment:{en:"Two interfaces extend the base. The alias names their union.",es:"Dos interfaces extienden la base. El alias nombra su unión."}},{text:`// src/case-checks.ts
import type { CaseBase, PensionCase } from './case.js';

// @ts-expect-error a closed case needs an end day.
export const noEnd: PensionCase = { caseId: 'C-1', openedOn: 10, status: 'closed' };

// @ts-expect-error a number is not one of the statuses.
export interface WrongCase extends CaseBase {
  readonly status: number;
}

// This declaration has the same mistake, and it compiles.
export type SilentCase = CaseBase & { readonly status: number };
// @ts-expect-error no value can have the type never.
export const silent: SilentCase = { caseId: 'C-2', openedOn: 10, status: 1 };

interface Note {
  readonly text: string;
}
interface Note {
  readonly author: string;
}
// @ts-expect-error the two declarations are one interface, so author is necessary.
export const note: Note = { text: 'call the member' };
`,language:"typescript",kind:"code",comment:{en:"The four marked lines are expected errors. SilentCase shows a conflict that you see late.",es:"Las cuatro líneas marcadas son errores esperados. SilentCase muestra un conflicto que ves tarde."}},{text:`// test/case.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { looseDays } from '../dist/case-simple.js';
import { daysOpen } from '../dist/case.js';

test('a loose closed case can continue to count', () => {
  const item = { caseId: 'C-1', openedOn: 10, status: 'closed' };
  assert.equal(looseDays(item, 30), 20);
  assert.equal(looseDays(item, 31), 21);
});

test('a case that is not closed counts to today', () => {
  for (const status of ['open', 'suspended']) {
    assert.equal(daysOpen({ caseId: 'C-1', openedOn: 10, status }, 30), 20);
  }
});

test('a closed case does not depend on today', () => {
  const item = { caseId: 'C-1', openedOn: 10, status: 'closed', closedOn: 25 };
  assert.equal(daysOpen(item, 30), 15);
  assert.equal(daysOpen(item, 300), 15);
});
`,language:"javascript",kind:"code",comment:{en:"The first test shows the mistake of the simple solution.",es:"La primera prueba muestra el error de la solución simple."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/case.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 3 tests pass.",es:"Ejecuta las pruebas. Pasan 3 pruebas."}}],notes:[]},l=[{id:"M16.L2.P1",question:{en:"You need a name for `PensionCase | undefined`. Do you use an interface or an alias?",es:"Necesitas un nombre para `PensionCase | undefined`. ¿Usas una interfaz o un alias?"},answer:{en:"An alias, for example `type FoundCase = PensionCase | undefined`. An interface cannot name a union.",es:"Un alias, por ejemplo `type FoundCase = PensionCase | undefined`. Una interfaz no puede nombrar una unión."}},{id:"M16.L2.P2",question:{en:"Write `type A = CaseBase & { readonly status: 'open' }`. Is there a conflict? What is the type of `status`?",es:"Escribe `type A = CaseBase & { readonly status: 'open' }`. ¿Hay un conflicto? ¿Cuál es el tipo de `status`?"},answer:{en:"There is no conflict. The type of `status` is `CaseStatus & 'open'`, which is `'open'`. The intersection of a set with a part of it is this part. A conflict occurs only when the intersection is empty.",es:"No hay conflicto. El tipo de `status` es `CaseStatus & 'open'`, que es `'open'`. La intersección de un conjunto con una parte de él es esa parte. Hay un conflicto solo cuando la intersección está vacía."}},{id:"M16.L2.P3",question:{en:'New fictional rule: "A suspended case also has the day of the suspension. Its duration goes to that day." Which declarations change? Write the new `daysOpen`.',es:"Regla ficticia nueva: «Un expediente suspendido tiene además el día de la suspensión. Su duración va hasta ese día». ¿Qué declaraciones cambian? Escribe la función `daysOpen` nueva."},answer:{en:"Let `ActiveCase` have only `status: 'open'`. Add `interface SuspendedCase extends CaseBase { readonly status: 'suspended'; readonly suspendedOn: number }`, and add it to the union. In `daysOpen`, use a `switch` on `item.status` with one end day for each case: `today`, `item.suspendedOn` and `item.closedOn`. The base and `ClosedCase` do not change. The data in the old tests must also change.",es:"Deja en `ActiveCase` solo `status: 'open'`. Añade `interface SuspendedCase extends CaseBase { readonly status: 'suspended'; readonly suspendedOn: number }` y añádela a la unión. En `daysOpen`, usa un `switch` sobre `item.status` con un día final en cada caso: `today`, `item.suspendedOn` e `item.closedOn`. La base y `ClosedCase` no cambian. Los datos de las pruebas antiguas también deben cambiar."}}],m={schemaVersion:5,id:e,moduleId:"M16",title:n,concepts:a,instructionalContract:s,prerequisites:t,version:o,provenance:i,objectives:r,sections:d,example:c,practice:l};export{a as concepts,m as default,c as example,e as id,s as instructionalContract,p as moduleId,r as objectives,l as practice,t as prerequisites,i as provenance,u as schemaVersion,d as sections,n as title,o as version};
//# sourceMappingURL=m16.l2-CKo1IY8O.js.map
