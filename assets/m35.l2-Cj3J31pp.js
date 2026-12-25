const m=5,e="M35.L2",p="M35",a={en:"Join two lists with a common key",es:"Une dos listas con una clave común"},n=["C-PULLBACKS"],s={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"present",evidence:"sections.2.figure claim-pullback"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},i={modules:["M34"],lessons:["M35.L1"]},t={minimum:"7.0.2",features:["generics","strict-null-checks"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},o={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-CTFP-LIMIT-EXAMPLES",locator:"12.2 Examples of Limits",supportedClaim:"A pullback is a universal cone over two arrows with a common end."},{sourceId:"SRC-WIKI-JOIN",locator:"Inner join",supportedClaim:"A join can be defined as the product of all rows, and then the rows that pass the condition."},{sourceId:"SRC-WIKI-JOIN-NULL",locator:"Inner join and NULL values",supportedClaim:"NULL matches no value, and not even NULL itself."}],adaptationDescription:"The pullback comes from chapter 12 of Category Theory for Programmers. The definition of a join comes from the encyclopedia article on joins in databases. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},l=[{en:"Join two lists by a key.",es:"Unir dos listas por una clave."},{en:"Read a join as a pullback.",es:"Leer una unión como un producto fibrado."},{en:"Handle a missing key correctly.",es:"Tratar bien una clave que falta."}],c=[{heading:{en:"Which policy has this claim?",es:"¿Qué póliza tiene esta reclamación?"},paragraphs:[{en:"You have a pile of claims and a pile of policies. The only thing that connects them is a number, and sometimes it is missing.",es:"Tienes un montón de reclamaciones y un montón de pólizas. Solo las conecta un número, y a veces falta."},{en:'The rule (fictional): "Join each claim with the policy that has the same number. A claim with no policy number must not match a policy with no number. A policy can have many claims."',es:"La regla (ficticia): «Une cada reclamación con la póliza que tiene el mismo número. Una reclamación sin número de póliza no debe coincidir con una póliza sin número. Una póliza puede tener muchas reclamaciones»."},{en:"A policy that is not complete can have no number yet.",es:"Una póliza que no está completa puede no tener número todavía."}]},{heading:{en:"Compare all the pairs",es:"Compara todos los pares"},paragraphs:[{en:"The simple solution makes all the pairs, and keeps those with equal numbers. It is the definition of a join. For 3 claims and 3 policies it looks at 9 pairs.",es:"La solución simple crea todos los pares y conserva los que tienen números iguales. Es la definición de una unión. Con 3 reclamaciones y 3 pólizas mira 9 pares."},{en:"It has two problems. In JavaScript `undefined === undefined` is true, so two records with no number match. In a database, a missing value matches nothing. And for 10000 claims and 10000 policies there are 100 000 000 pairs.",es:"Tiene dos problemas. En JavaScript `undefined === undefined` es verdadero, así que dos registros sin número coinciden. En una base de datos, un valor que falta no coincide con nada. Y con 10000 reclamaciones y 10000 pólizas hay 100 000 000 de pares."}],predict:{question:{en:"You correct the function: it leaves out each record whose number is `undefined`. But one form writes the empty text `''` when the number is missing. Do a claim and a policy from this form match?",es:"Corriges la función: deja fuera cada registro cuyo número es `undefined`. Pero un formulario escribe el texto vacío `''` cuando falta el número. ¿Coinciden una reclamación y una póliza de este formulario?"},options:[{text:{en:"Yes",es:"Sí"},correct:!0,feedback:{en:"`'' === ''` is `true`, and `''` is not `undefined`. Change `''` to `undefined` where the data comes in.",es:"`'' === ''` es `true`, y `''` no es `undefined`. Cambia `''` por `undefined` donde entran los datos."}},{text:{en:"No",es:"No"},correct:!1,feedback:{en:"The correction finds only `undefined`. For the program, the empty text is a normal text.",es:"La corrección encuentra solo `undefined`. Para el programa, el texto vacío es un texto normal."}}]}},{heading:{en:"The pullback",es:"El producto fibrado"},paragraphs:[{en:"Two functions go to the same set of numbers: `f` from claims and `g` from policies. The pullback is a product with one condition, so it is also a limit.",es:"Dos funciones van al mismo conjunto de números: `f` desde las reclamaciones y `g` desde las pólizas. El producto fibrado es un producto con una condición, así que también es un límite."},{en:"`pullback(as, bs, f, g)` receives two key functions that can give `undefined`, and leaves out these records. So a missing number is not a number. First it puts the records of `bs` in a table by key. Then it reads this table one time for each record of `as`.",es:"`pullback(as, bs, f, g)` recibe dos funciones de clave que pueden dar `undefined`, y deja fuera esos registros. Así, un número que falta no es un número. Primero pone los registros de `bs` en una tabla por clave. Después lee esta tabla una vez con cada registro de `as`."},{en:"The table changes the speed and not the meaning. The result is the same as the definition with all the pairs, after you remove the missing keys.",es:"La tabla cambia la velocidad y no el significado. El resultado es el mismo que el de la definición con todos los pares, después de quitar las claves que faltan."}],statements:[{kind:"definition",name:{en:"Pullback",es:"Producto fibrado"},formula:"f(a) = g(b)",meaning:{en:"All the pairs `(a, b)` that have the same key.",es:"Todos los pares `(a, b)` que tienen la misma clave."}}],figure:{caption:{en:"The pair is permitted because claim C-1 and the policy of P-1 have the same number, A.",es:"El par está permitido porque la reclamación C-1 y la póliza de P-1 tienen el mismo número, A."},diagram:{schemaVersion:1,kind:"commutative-diagram",id:"claim-pullback",title:"The pullback of claims and policies",objects:[{id:"p",label:"[Claim, Policy]"},{id:"b",label:"Policy"},{id:"a",label:"Claim"},{id:"k",label:"string"}],arrows:[{id:"p2",label:"π2",from:"p",to:"b"},{id:"g",label:"g",from:"b",to:"k"},{id:"p1",label:"π1",from:"p",to:"a"},{id:"f",label:"f",from:"a",to:"k"}],equations:[{id:"e1",statement:"g ∘ π2 = f ∘ π1",left:["p2","g"],right:["p1","f"]}],layout:{nodes:[{id:"p",x:0,y:0},{id:"b",x:1,y:0},{id:"a",x:0,y:1},{id:"k",x:1,y:1}]}},values:{p:"C-1, P-1",b:"P-1",a:"C-1",k:"A"},check:{question:{en:"Claim C-2 also has the number A. What occurs?",es:"La reclamación C-2 también tiene el número A. ¿Qué ocurre?"},options:[{text:{en:"It replaces C-1.",es:"Reemplaza a C-1."},correct:!1,feedback:{en:"The pullback keeps every pair that agrees.",es:"El pullback conserva cada par que coincide."}},{text:{en:"There is a second pair with the same policy.",es:"Hay un segundo par con la misma póliza."},correct:!0,feedback:{en:"The pullback has all the pairs `(a, b)` with `f(a) = g(b)`.",es:"El pullback tiene todos los pares `(a, b)` con `f(a) = g(b)`."}}]},after:{values:{p:"C-2, P-1",a:"C-2"}}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that the two key functions give the same type. Then you cannot join a policy number (text) with an age (number).",es:"El compilador comprueba que las dos funciones de clave den el mismo tipo. Así no puedes unir un número de póliza (texto) con una edad (número)."},{en:"The tests sample a policy with two claims, a claim with an unknown policy and two missing numbers. They compare the fast join with the definition.",es:"Las pruebas muestrean una póliza con dos reclamaciones, una reclamación con una póliza desconocida y dos números que faltan. Comparan la unión rápida con la definición."},{en:"The proof that a pair in the result has equal keys: the table puts `b` in the list of the key `g(b)`, and the function reads the list of the key `f(a)`. So each pair has `f(a) = g(b)`. In the other direction, each `b` with this key is in this list, so no pair is lost.",es:"La demostración de que un par del resultado tiene claves iguales: la tabla pone `b` en la lista de la clave `g(b)`, y la función lee la lista de la clave `f(a)`. Por eso cada par tiene `f(a) = g(b)`. En la otra dirección, cada `b` con esta clave está en esta lista, así que ningún par se pierde."}],evidence:["compiler","tests","proof"]}],r={intro:{en:"Continue in pension-lab. Compare all the pairs with a table by key.",es:"Continúa en pension-lab. Compara todos los pares con una tabla por clave."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/join-simple.ts
export interface Claim {
  readonly claimId: string;
  readonly policy: string | undefined;
}
export interface Policy {
  readonly number: string | undefined;
  readonly owner: string;
}

export const simpleJoin = (claims: readonly Claim[], policies: readonly Policy[]) =>
  claims.flatMap((claim) =>
    policies
      .filter((policy) => claim.policy === policy.number)
      .map((policy) => [claim, policy] as const),
  );
`,language:"typescript",kind:"code",comment:{en:"This is the definition: all the pairs, and then a condition. It joins two missing numbers.",es:"Esta es la definición: todos los pares, y después una condición. Une dos números que faltan."}},{text:`// src/join.ts
import type { Claim, Policy } from './join-simple.js';

export function pullback<A, B, K extends string | number>(
  as: readonly A[],
  bs: readonly B[],
  f: (a: A) => K | undefined,
  g: (b: B) => K | undefined,
): readonly (readonly [A, B])[] {
  const byKey = new Map<K, B[]>();
  for (const b of bs) {
    const key = g(b);
    if (key === undefined) continue;
    const list = byKey.get(key);
    if (list === undefined) byKey.set(key, [b]);
    else list.push(b);
  }
  return as.flatMap((a) => {
    const key = f(a);
    const list = key === undefined ? [] : (byKey.get(key) ?? []);
    return list.map((b) => [a, b] as const);
  });
}

export const joinClaims = (claims: readonly Claim[], policies: readonly Policy[]) =>
  pullback(claims, policies, (claim) => claim.policy, (policy) => policy.number);
`,language:"typescript",kind:"code",comment:{en:"`continue` goes to the next element of the loop. `x ?? []` gives the empty list when `x` is missing.",es:"`continue` pasa al elemento siguiente del bucle. `x ?? []` da la lista vacía cuando falta `x`."}},{text:`// src/join-checks.ts
import type { Claim } from './join-simple.js';
import { pullback } from './join.js';

const ages: readonly { readonly age: number }[] = [{ age: 60 }];

export const differentKeys = (claims: readonly Claim[]) =>
  // @ts-expect-error a policy number is a text, and an age is a number.
  pullback<Claim, { readonly age: number }, string>(claims, ages, (c) => c.policy, (p) => p.age);
`,language:"typescript",kind:"code",comment:{en:"The marked line is an expected error.",es:"La línea marcada es un error esperado."}},{text:`// test/join.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleJoin } from '../dist/join-simple.js';
import { joinClaims } from '../dist/join.js';

const claims = [
  { claimId: 'C-1', policy: 'A' },
  { claimId: 'C-2', policy: 'A' },
  { claimId: 'C-3', policy: 'Z' },
  { claimId: 'C-4', policy: undefined },
];
const policies = [
  { number: 'A', owner: 'P-1' },
  { number: 'B', owner: 'P-2' },
  { number: undefined, owner: 'P-3' },
];
const names = (pairs) => pairs.map(([claim, policy]) => \`\${claim.claimId}-\${policy.owner}\`);

test('one policy can have two claims', () => {
  assert.deepEqual(names(joinClaims(claims, policies)), ['C-1-P-1', 'C-2-P-1']);
});

test('the simple join connects two missing numbers', () => {
  assert.deepEqual(names(simpleJoin(claims, policies)), ['C-1-P-1', 'C-2-P-1', 'C-4-P-3']);
});

test('the two joins agree when no number is missing', () => {
  const full = claims.slice(0, 3);
  assert.deepEqual(joinClaims(full, policies), simpleJoin(full, policies));
});

test('no policies give no pairs', () => {
  assert.deepEqual(joinClaims(claims, []), []);
});
`,language:"javascript",kind:"code",comment:{en:"The second test shows the mistake of the simple join.",es:"La segunda prueba muestra el error de la unión simple."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/join.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},d=[{id:"M35.L2.P1",question:{en:"Three claims have the number A, and two policies have the number A by mistake. How many pairs does the join give? What does this tell the office?",es:"Tres reclamaciones tienen el número A, y dos pólizas tienen el número A por error. ¿Cuántos pares da la unión? ¿Qué dice esto a la oficina?"},answer:{en:"3 × 2 = 6 pairs. Each claim is there two times, so a sum of the claims would be double. The office must check that a policy number is unique before the join.",es:"3 × 2 = 6 pares. Cada reclamación está dos veces, así que una suma de las reclamaciones sería el doble. La oficina debe comprobar que un número de póliza es único antes de la unión."}},{id:"M35.L2.P2",question:{en:"When is the pullback equal to the full product of the two lists? When is it empty?",es:"¿Cuándo es el producto fibrado igual al producto completo de las dos listas? ¿Cuándo está vacío?"},answer:{en:"It is the full product when all the records of the two lists have the same key and no key is missing. It is empty when there is no common key.",es:"Es el producto completo cuando todos los registros de las dos listas tienen la misma clave y ninguna clave falta. Está vacío cuando no hay ninguna clave común."}},{id:"M35.L2.P3",question:{en:'New fictional rule: "Also show the claims that have no policy, with the text `none`." In a database this is a left join. Write it with `joinClaims`. Which claims get the text for the test data?',es:"Regla ficticia nueva: «Muestra también las reclamaciones que no tienen póliza, con el texto `none`». En una base de datos es una unión por la izquierda. Escríbela con `joinClaims`. ¿Qué reclamaciones reciben el texto con los datos de la prueba?"},answer:{en:"`claims.flatMap((claim): readonly (readonly [Claim, Policy | 'none'])[] => { const pairs = joinClaims([claim], policies); return pairs.length === 0 ? [[claim, 'none']] : pairs; })`. The return type says that the second part is a policy or the text. Without it, the compiler reports an error. The claims C-3 and C-4 get the text. This code makes the table again for each claim, so for long lists use one table for all the claims.",es:"`claims.flatMap((claim): readonly (readonly [Claim, Policy | 'none'])[] => { const pairs = joinClaims([claim], policies); return pairs.length === 0 ? [[claim, 'none']] : pairs; })`. El tipo de retorno dice que la segunda parte es una póliza o el texto. Sin él, el compilador informa de un error. Las reclamaciones C-3 y C-4 reciben el texto. Este código crea otra vez la tabla con cada reclamación, así que con listas largas usa una sola tabla para todas las reclamaciones."}}],u={schemaVersion:5,id:e,moduleId:"M35",title:a,concepts:n,instructionalContract:s,prerequisites:i,version:t,provenance:o,objectives:l,sections:c,example:r,practice:d};export{n as concepts,u as default,r as example,e as id,s as instructionalContract,p as moduleId,l as objectives,d as practice,i as prerequisites,o as provenance,m as schemaVersion,c as sections,a as title,t as version};
//# sourceMappingURL=m35.l2-Cj3J31pp.js.map
