const u=5,e="M18.L1",l="M18",r={en:"Reuse a check for a smaller group",es:"Reutiliza una comprobación en un grupo más pequeño"},n=["C-VARIANCE"],o={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"present",evidence:"sections.2.figure variance-arrows"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},t={modules:["M17"],lessons:[]},s={minimum:"7.0.2",features:["annotations","generics","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},a={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-TS-FUNCTION-COMPATIBILITY",locator:"Comparing two functions",supportedClaim:"The type system enforces that the return type of the source function is a subtype of the return type of the target type."},{sourceId:"SRC-TS-STRICT-FUNCTION-TYPES",locator:"Strict function types",supportedClaim:"With strictFunctionTypes, the compiler checks the parameters of function types contravariantly."},{sourceId:"SRC-CTFP-CONTRAVARIANT",locator:"8.6 Covariant and Contravariant Functors",supportedClaim:"A mapping that inverts the direction of morphisms is a contravariant functor."}],adaptationDescription:"The checks on function types come from the TypeScript documentation, and the word contravariant comes from the category theory book. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Say if a type variable is an output, an input or both.",es:"Decir si una variable de tipo es una salida, una entrada o las dos cosas."},{en:"Predict the direction of an assignment between generic types.",es:"Predecir la dirección de una asignación entre tipos genéricos."},{en:"Reuse a check for all members on a list of retired members.",es:"Reutilizar una comprobación de todos los miembros en una lista de jubilados."}],c=[{heading:{en:"One check, two groups",es:"Una comprobación, dos grupos"},paragraphs:[{en:"You already have a check that works for all members. Can you use it for retired members without a copy?",es:"Ya tienes una comprobación que sirve para todos los miembros. ¿Puedes usarla para los jubilados sin copiarla?"},{en:'The rule (fictional): "Each member number starts with P-. Each retired member also has a pension of more than 0 cents. Give the office a list of all problems of the retired members."',es:"La regla (ficticia): «Cada número de miembro empieza con P-. Cada jubilado tiene además una pensión de más de 0 céntimos. Da a la oficina una lista de todos los problemas de los jubilados»."},{en:"The first sentence is about all members. The second is about retired members only.",es:"La primera frase habla de todos los miembros. La segunda habla solo de los jubilados."}]},{heading:{en:"Put the two checks together",es:"Junta las dos comprobaciones"},paragraphs:[{en:"The simple solution is one function for retired members with the two checks in it. It is correct. The office also has a list of active members, and that list needs the first check again. So you copy it.",es:"La solución simple es una función para jubilados con las dos comprobaciones dentro. Es correcta. La oficina tiene también una lista de miembros activos, y esa lista necesita otra vez la primera comprobación. Entonces la copias."}],predict:{question:{en:"The check of the number is now in two functions. The numbers change from `P-` to `Q-`, and somebody corrects only one function. What does the compiler show?",es:"La comprobación del número está ahora en dos funciones. Los números cambian de `P-` a `Q-`, y alguien corrige solo una función. ¿Qué muestra el compilador?"},options:[{text:{en:"An error in the old copy",es:"Un error en la copia antigua"},correct:!1,feedback:{en:"The old copy is a correct program. It only has an old rule.",es:"La copia antigua es un programa correcto. Solo tiene una regla antigua."}},{text:{en:"Nothing",es:"Nada"},correct:!0,feedback:{en:"The two functions have correct types. Now one list accepts a number that the other list rejects.",es:"Las dos funciones tienen tipos correctos. Ahora una lista acepta un número que la otra lista rechaza."}},{text:{en:"A warning about two equal functions",es:"Un aviso sobre dos funciones iguales"},correct:!1,feedback:{en:"The compiler does not look for copies.",es:"El compilador no busca copias."}}]}},{heading:{en:"Variance",es:"Varianza"},paragraphs:[{en:"`Retired` has all the fields of `Member`, so each `Retired` is a `Member`. Write this as `Retired ≤ Member`. Variance tells you what occurs to the arrow `≤` when you put the types in a generic type.",es:"`Retired` tiene todos los campos de `Member`, así que cada `Retired` es un `Member`. Escríbelo como `Retired ≤ Member`. La varianza te dice qué le ocurre a la flecha `≤` cuando pones los tipos en un tipo genérico."},{en:"`Source<A> = () => readonly A[]` gives values of `A`. The arrow keeps its direction: `Source<Retired> ≤ Source<Member>`. This is covariance. A source of retired members is a source of members.",es:"`Source<A> = () => readonly A[]` da valores de `A`. La flecha conserva su dirección: `Source<Retired> ≤ Source<Member>`. Esto es covarianza. Una fuente de jubilados es una fuente de miembros."},{en:"`Check<A> = (value: A) => readonly string[]` receives values of `A`. The arrow turns: `Check<Member> ≤ Check<Retired>`. This is contravariance. A check for each member can check a retired member. The opposite is false, because an active member has no pension to read.",es:"`Check<A> = (value: A) => readonly string[]` recibe valores de `A`. La flecha se invierte: `Check<Member> ≤ Check<Retired>`. Esto es contravarianza. Una comprobación de cualquier miembro puede comprobar un jubilado. Lo contrario es falso, porque un miembro activo no tiene una pensión que leer."},{en:"`Store<A>` gives and receives values of `A`. It needs the two directions, so no arrow is left. This is invariance.",es:"`Store<A>` da y recibe valores de `A`. Necesita las dos direcciones, así que no queda ninguna flecha. Esto es invarianza."}],table:{caption:{en:"`Retired ≤ Member`: what occurs to the arrow",es:"`Retired ≤ Member`: qué le ocurre a la flecha"},columns:[{en:"Type",es:"Tipo"},{en:"Values of `A`",es:"Valores de `A`"},{en:"Arrow",es:"Flecha"},{en:"Name",es:"Nombre"}],rows:[[{en:"`Source<A>`",es:"`Source<A>`"},{en:"go out",es:"salen"},{en:"`Source<Retired> ≤ Source<Member>`",es:"`Source<Retired> ≤ Source<Member>`"},{en:"covariant",es:"covariante"}],[{en:"`Check<A>`",es:"`Check<A>`"},{en:"go in",es:"entran"},{en:"`Check<Member> ≤ Check<Retired>`",es:"`Check<Member> ≤ Check<Retired>`"},{en:"contravariant",es:"contravariante"}],[{en:"`Store<A>`",es:"`Store<A>`"},{en:"go in and out",es:"entran y salen"},{en:"no arrow",es:"ninguna flecha"},{en:"invariant",es:"invariante"}]]},figure:{caption:{en:"An arrow `≤` says: you can use the first type in the place of the second. `Source` keeps the direction of the top arrow, and `Check` turns it.",es:"Una flecha `≤` dice: puedes usar el primer tipo en el lugar del segundo. `Source` conserva la dirección de la flecha de arriba, y `Check` la invierte."},diagram:{schemaVersion:1,kind:"directed-graph",id:"variance-arrows",title:"The direction of three arrows",objects:[{id:"r",label:"Retired"},{id:"m",label:"Member"},{id:"sr",label:"Source<Retired>"},{id:"sm",label:"Source<Member>"},{id:"cr",label:"Check<Retired>"},{id:"cm",label:"Check<Member>"}],arrows:[{id:"b",label:"≤",from:"r",to:"m"},{id:"s",label:"≤",from:"sr",to:"sm"},{id:"c",label:"≤",from:"cm",to:"cr"}],equations:[],layout:{nodes:[{id:"r",x:0,y:0},{id:"m",x:1,y:0},{id:"sr",x:0,y:1},{id:"sm",x:1,y:1},{id:"cr",x:0,y:2},{id:"cm",x:1,y:2}]}},check:{question:{en:"A function needs a `Check<Retired>`. Which check can you give it?",es:"Una función necesita un `Check<Retired>`. ¿Qué comprobación puedes darle?"},options:[{text:{en:"A `Check<Member>`, such as `numberCheck`.",es:"Un `Check<Member>`, como `numberCheck`."},correct:!0,feedback:{en:"It reads only fields that each member has, and a retired member has them.",es:"Lee solo campos que tiene cada miembro, y un jubilado los tiene."}},{text:{en:"Only a `Check<Retired>`.",es:"Solo un `Check<Retired>`."},correct:!1,feedback:{en:"Follow the lowest arrow: `Check<Member>` also fits.",es:"Sigue la flecha de abajo: `Check<Member>` también sirve."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler accepts `numberCheck` in a list of checks for retired members. It rejects `pensionCheck` in a list of checks for members. You do not write a conversion.",es:"El compilador acepta `numberCheck` en una lista de comprobaciones de jubilados. Rechaza `pensionCheck` en una lista de comprobaciones de miembros. No escribes ninguna conversión."},{en:"The tests sample a correct member, one problem, two problems and an empty list.",es:"Las pruebas muestrean un miembro correcto, un problema, dos problemas y una lista vacía."},{en:"The proof is short. Let `check` accept each `Member`, and let `r` be a `Retired`. Each `Retired` is a `Member`, so `check` accepts `r`. This is true for each `r`, so `check` is a `Check<Retired>`. The proof uses only `Retired ≤ Member`, so it is correct for each pair of types with this relation.",es:"La demostración es corta. Sea `check` una comprobación que acepta cada `Member`, y sea `r` un `Retired`. Cada `Retired` es un `Member`, así que `check` acepta `r`. Es verdad para cada `r`, así que `check` es un `Check<Retired>`. La demostración usa solo `Retired ≤ Member`, así que es correcta con cada par de tipos que tenga esta relación."}],evidence:["compiler","tests","proof"]}],d={intro:{en:"Continue in pension-lab. Compare a copied check with a check that you use again.",es:"Continúa en pension-lab. Compara una comprobación copiada con una comprobación que usas otra vez."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/check-simple.ts
interface RetiredMember {
  readonly memberId: string;
  readonly pension: number;
}

export function retiredProblems(member: RetiredMember): readonly string[] {
  const problems: string[] = [];
  if (!member.memberId.startsWith('P-')) problems.push('wrong number');
  if (member.pension <= 0) problems.push('no pension');
  return problems;
}
`,language:"typescript",kind:"code",comment:{en:"The two checks are in one function for retired members.",es:"Las dos comprobaciones están en una función para jubilados."}},{text:`// src/check.ts
export interface Member {
  readonly memberId: string;
}
export interface Retired extends Member {
  readonly pension: number;
}

export type Check<A> = (value: A) => readonly string[];
export type Source<A> = () => readonly A[];

export const numberCheck: Check<Member> = (member) =>
  member.memberId.startsWith('P-') ? [] : ['wrong number'];
export const pensionCheck: Check<Retired> = (member) =>
  member.pension > 0 ? [] : ['no pension'];

export function problems<A>(source: Source<A>, checks: readonly Check<A>[]): readonly string[] {
  return source().flatMap((value) => checks.flatMap((check) => check(value)));
}

export function retiredReport(source: Source<Retired>): readonly string[] {
  return problems<Retired>(source, [numberCheck, pensionCheck]);
}
`,language:"typescript",kind:"code",comment:{en:"`flatMap` calls a function for each element and joins the lists that it returns in one list. retiredReport uses the check for all members with no conversion.",es:"`flatMap` llama a una función con cada elemento y une en una sola lista las listas que devuelve. retiredReport usa la comprobación de todos los miembros sin conversión."}},{text:`// src/check-checks.ts
import { numberCheck, pensionCheck } from './check.js';
import type { Check, Member, Retired, Source } from './check.js';

const retiredSource: Source<Retired> = () => [{ memberId: 'P-1', pension: 90000 }];
const memberSource: Source<Member> = () => [{ memberId: 'P-2' }];

// An output keeps the direction.
export const wideSource: Source<Member> = retiredSource;
// @ts-expect-error a member can have no pension.
export const wrongSource: Source<Retired> = memberSource;

// An input turns the direction.
export const smallCheck: Check<Retired> = numberCheck;
// @ts-expect-error the check reads a field that a member does not have.
export const wrongCheck: Check<Member> = pensionCheck;

// A type that gives and receives has no direction.
export interface Store<A> {
  readonly read: () => A;
  readonly write: (value: A) => void;
}
// @ts-expect-error write could receive a member with no pension.
export const wideStore = (store: Store<Retired>): Store<Member> => store;
// @ts-expect-error read could give a member with no pension.
export const smallStore = (store: Store<Member>): Store<Retired> => store;
`,language:"typescript",kind:"code",comment:{en:"The four marked lines are expected errors.",es:"Las cuatro líneas marcadas son errores esperados."}},{text:`// test/check.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { retiredProblems } from '../dist/check-simple.js';
import { numberCheck, problems, retiredReport } from '../dist/check.js';

const good = { memberId: 'P-1', pension: 90000 };
const noPension = { memberId: 'P-2', pension: 0 };
const twoProblems = { memberId: 'X-3', pension: 0 };

test('the report agrees with the simple solution', () => {
  for (const member of [good, noPension, twoProblems]) {
    assert.deepEqual(retiredReport(() => [member]), retiredProblems(member));
  }
});

test('the report joins the problems of all the members', () => {
  assert.deepEqual(retiredReport(() => [good, noPension, twoProblems]), [
    'no pension',
    'wrong number',
    'no pension',
  ]);
});

test('an empty list has no problems', () => {
  assert.deepEqual(retiredReport(() => []), []);
});

test('active members use the first check only', () => {
  assert.deepEqual(problems(() => [{ memberId: 'X-9' }], [numberCheck]), ['wrong number']);
});
`,language:"javascript",kind:"code",comment:{en:"The last test uses the first check with other members.",es:"La última prueba usa la primera comprobación con otros miembros."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/check.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},m=[{id:"M18.L1.P1",question:{en:"`Sort<A> = (first: A, second: A) => number` compares two values. Is it covariant or contravariant? Which assignment is correct: `Sort<Member>` to `Sort<Retired>`, or the opposite?",es:"`Sort<A> = (first: A, second: A) => number` compara dos valores. ¿Es covariante o contravariante? ¿Qué asignación es correcta: `Sort<Member>` a `Sort<Retired>`, o la contraria?"},answer:{en:"It is contravariant, because `A` is only an input. `Sort<Member>` is assignable to `Sort<Retired>`. A comparison of member numbers can also sort retired members.",es:"Es contravariante, porque `A` es solo una entrada. `Sort<Member>` es asignable a `Sort<Retired>`. Una comparación de números de miembro puede ordenar también jubilados."}},{id:"M18.L1.P2",question:{en:"Let `Runner<A> = (check: Check<A>) => void`. The type `A` is the input of an input. Which direction does `Runner` have? Use signs: + for an output and − for an input.",es:"Sea `Runner<A> = (check: Check<A>) => void`. El tipo `A` es la entrada de una entrada. ¿Qué dirección tiene `Runner`? Usa signos: + para una salida y − para una entrada."},answer:{en:"It is covariant, because (−)(−) = +. A runner for `Retired` gives a retired member to the check. A check for members accepts it. So `Runner<Retired>` is assignable to `Runner<Member>`.",es:"Es covariante, porque (−)(−) = +. Un `Runner` de `Retired` da un jubilado a la comprobación. Una comprobación de miembros lo acepta. Así, `Runner<Retired>` es asignable a `Runner<Member>`."}},{id:"M18.L1.P3",question:{en:'New fictional rule: "A disabled retired member also has a review day of more than 0." Add the type and the check. Which of the three checks can you use for a list of these members, and why?',es:"Regla ficticia nueva: «Un jubilado por incapacidad tiene además un día de revisión mayor que 0». Añade el tipo y la comprobación. ¿Cuáles de las tres comprobaciones puedes usar en una lista de estos miembros, y por qué?"},answer:{en:"Write `interface DisabledRetired extends Retired { readonly reviewDay: number }` and a `Check<DisabledRetired>`. You can use all three. `DisabledRetired ≤ Retired ≤ Member`, and `Check` turns each arrow, so `numberCheck` and `pensionCheck` are also checks for the new type.",es:"Escribe `interface DisabledRetired extends Retired { readonly reviewDay: number }` y un `Check<DisabledRetired>`. Puedes usar las tres. `DisabledRetired ≤ Retired ≤ Member`, y `Check` invierte cada flecha, así que `numberCheck` y `pensionCheck` son también comprobaciones del tipo nuevo."}}],p={schemaVersion:5,id:e,moduleId:"M18",title:r,concepts:n,instructionalContract:o,prerequisites:t,version:s,provenance:a,objectives:i,sections:c,example:d,practice:m};export{n as concepts,p as default,d as example,e as id,o as instructionalContract,l as moduleId,i as objectives,m as practice,t as prerequisites,a as provenance,u as schemaVersion,c as sections,r as title,s as version};
//# sourceMappingURL=m18.l1-DnvmyLQm.js.map
