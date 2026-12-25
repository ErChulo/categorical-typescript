const u=5,e="M42.L2",m="M42",t={en:"Put the calculation in the center",es:"Pon el cálculo en el centro"},n=["C-FUNCTIONAL-ARCHITECTURE"],a={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"present",evidence:"sections.2.figure read-decide-do"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M41"],lessons:["M42.L1"]},o={minimum:"7.0.2",features:["discriminated-unions","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-HEXAGONAL",locator:"Principle",supportedClaim:"The hexagonal architecture divides a system into components that you can exchange, such as the core, the database and the interface."},{sourceId:"SRC-WIKI-DEPENDENCY-INVERSION",locator:"Dependency inversion pattern",supportedClaim:"With an abstract layer, the high level depends less on the low level."},{sourceId:"SRC-WIKI-PURE-FUNCTIONS",locator:"Pure functions",supportedClaim:"A pure function has no side effects."}],adaptationDescription:"The hexagonal architecture, dependency inversion and pure functions come from three encyclopedia articles. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Divide a program into a decision and its effects.",es:"Dividir un programa en una decisión y sus efectos."},{en:"Write the effects as data.",es:"Escribir los efectos como datos."},{en:"Test the full decision without a database.",es:"Probar la decisión completa sin una base de datos."}],c=[{heading:{en:"The last day of the month",es:"El último día del mes"},paragraphs:[{en:"This program pays accounts and sends letters. You want to test its decisions without doing either.",es:"Este programa paga a cuentas y envía cartas. Quieres probar sus decisiones sin hacer ninguna de las dos cosas."},{en:'The rule (fictional): "At the end of the month, read the members. Pay each member who has an account. Send a letter to each member who has no account. If the sum of the payments is more than the budget, pay nobody and tell the head of the office."',es:"La regla (ficticia): «Al final del mes, lee los miembros. Paga a cada miembro que tiene una cuenta. Envía una carta a cada miembro que no tiene cuenta. Si la suma de los pagos es mayor que el presupuesto, no pagues a nadie y avisa a la dirección de la oficina»."}]},{heading:{en:"One long function",es:"Una función larga"},paragraphs:[{en:"The simple solution is one `async` function that reads, decides, pays and sends in one loop. A person can read it from the top to the bottom. For a small program that runs one time, this is good.",es:"La solución simple es una función `async` que lee, decide, paga y envía en un solo bucle. Una persona puede leerla de arriba abajo. En un programa pequeño que se ejecuta una vez, está bien."},{en:"But the loop pays the first members before it knows the full sum. When it finds that the budget is too small, some payments can already be made. To test this, you need a bank.",es:"Pero el bucle paga a los primeros miembros antes de conocer la suma completa. Cuando encuentra que el presupuesto es demasiado pequeño, es posible que algunos pagos ya estén hechos. Para probarlo, necesitas un banco."}],predict:{question:{en:"The loop pays member A and then stops, because the budget is too small. The office makes the budget larger and runs the program again. What occurs to member A?",es:"El bucle paga al miembro A y después para, porque el presupuesto es demasiado pequeño. La oficina aumenta el presupuesto y ejecuta el programa otra vez. ¿Qué le ocurre al miembro A?"},options:[{text:{en:"Member A gets the pension two times.",es:"El miembro A recibe la pensión dos veces."},correct:!0,feedback:{en:"The loop starts from the first member and does not know about the first run. A decision before the payments prevents this case.",es:"El bucle empieza por el primer miembro y no sabe nada de la primera ejecución. Una decisión antes de los pagos evita este caso."}},{text:{en:"The program sees the payment and continues with the next member.",es:"El programa ve el pago y continúa con el miembro siguiente."},correct:!1,feedback:{en:"Nothing in the loop reads the old payments.",es:"Nada en el bucle lee los pagos antiguos."}},{text:{en:"The bank refuses the second payment.",es:"El banco rechaza el segundo pago."},correct:!1,feedback:{en:"For the bank, these are two correct orders. The program does not say that they are the same one.",es:"Para el banco, son dos órdenes correctas. El programa no dice que sean la misma."}}]}},{heading:{en:"A pure core and thin edges",es:"Un centro puro y bordes finos"},paragraphs:[{en:"Divide the program into three steps: read, decide, do. Only the middle step has rules. `decide(members, budget)` is a pure function. It gives a list of actions: `pay`, `letter` or `warn`. An action is data and does nothing.",es:"Divide el programa en tres pasos: leer, decidir, hacer. Solo el paso del medio tiene reglas. `decide(members, budget)` es una función pura. Da una lista de acciones: `pay`, `letter` o `warn`. Una acción es un dato y no hace nada."},{en:"`Ports` is an interface with the four functions that the program needs from the outside. `runMonth(ports, budget)` reads the members, calls `decide` and sends each action to its port. It contains no pension rule.",es:"`Ports` es una interfaz con las cuatro funciones que el programa necesita del exterior. `runMonth(ports, budget)` lee los miembros, llama a `decide` y envía cada acción a su puerto. No contiene ninguna regla de pensiones."},{en:"The core does not import the database. The database code is written for the interface of the core. So the arrow of the dependency has the opposite direction, and you can exchange the database without a change of the rule.",es:"El centro no importa la base de datos. El código de la base de datos se escribe para la interfaz del centro. Así la flecha de la dependencia tiene la dirección contraria, y puedes cambiar la base de datos sin cambiar la regla."}],figure:{caption:{en:"Read, decide, do. The first and the last arrow touch the outside. Only `decide` has rules, and it changes nothing outside.",es:"Leer, decidir, hacer. La primera y la última flecha tocan el exterior. Solo `decide` tiene reglas, y no cambia nada fuera."},diagram:{schemaVersion:1,kind:"directed-graph",id:"read-decide-do",title:"Read, decide, do",objects:[{id:"i",label:"Ports"},{id:"m",label:"Pensioner[]"},{id:"a",label:"Action[]"},{id:"o",label:"Ports"}],arrows:[{id:"r",label:"readMembers",from:"i",to:"m"},{id:"d",label:"decide",from:"m",to:"a"},{id:"p",label:"perform",from:"a",to:"o"}],equations:[],layout:{nodes:[{id:"i",x:0,y:0},{id:"m",x:1,y:0},{id:"a",x:2,y:0},{id:"o",x:3,y:0}]}},check:{question:{en:"Which arrow can you test without a bank and without a database?",es:"¿Qué flecha puedes probar sin un banco y sin una base de datos?"},options:[{text:{en:"`readMembers`",es:"`readMembers`"},correct:!1,feedback:{en:"It reads the database.",es:"Lee la base de datos."}},{text:{en:"`decide`",es:"`decide`"},correct:!0,feedback:{en:"It receives a list and a budget, and gives data. The test compares two values.",es:"Recibe una lista y un presupuesto, y da datos. La prueba compara dos valores."}},{text:{en:"`perform`",es:"`perform`"},correct:!1,feedback:{en:"It sends money or letters through a port.",es:"Envía dinero o cartas a través de un puerto."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that `runMonth` handles each action and that each port exists. It does not know if `decide` has a hidden effect.",es:"El compilador comprueba que `runMonth` trate cada acción y que exista cada puerto. No sabe si `decide` tiene un efecto oculto."},{en:"The tests of the rule need no `async`: they call `decide` and compare lists. One test of `runMonth` with false ports is sufficient to show the connection.",es:"Las pruebas de la regla no necesitan `async`: llaman a `decide` y comparan listas. Una prueba de `runMonth` con puertos falsos es suficiente para mostrar la conexión."},{en:'A proof of "pay nobody": `decide` calculates the sum before it gives an action. If the sum is more than the budget, it returns a list with only `warn`. `runMonth` pays only for an action `pay`. So in this case there is no payment. A bank that fails in the middle of the list is a different problem, and this proof does not cover it.',es:"Una demostración de «no pagues a nadie»: `decide` calcula la suma antes de dar una acción. Si la suma es mayor que el presupuesto, devuelve una lista con solo `warn`. `runMonth` paga solo con una acción `pay`. Por eso en este caso no hay ningún pago. Un banco que falla en medio de la lista es otro problema, y esta demostración no lo trata."}],evidence:["compiler","tests","proof"]}],d={intro:{en:"Continue in pension-lab. Compare one loop with a decision that is only data.",es:"Continúa en pension-lab. Compara un solo bucle con una decisión que es solo datos."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/month-simple.ts
export interface Pensioner {
  readonly memberId: string;
  readonly cents: number;
  readonly account: string | undefined;
}
export interface Ports {
  readonly readMembers: () => Promise<readonly Pensioner[]>;
  readonly pay: (account: string, cents: number) => Promise<void>;
  readonly letter: (memberId: string) => Promise<void>;
  readonly warn: (text: string) => Promise<void>;
}

export async function simpleMonth(ports: Ports, budget: number): Promise<void> {
  let rest = budget;
  for (const member of await ports.readMembers()) {
    if (member.account === undefined) await ports.letter(member.memberId);
    else if (member.cents > rest) return ports.warn('budget too small');
    else {
      await ports.pay(member.account, member.cents);
      rest -= member.cents;
    }
  }
}
`,language:"typescript",kind:"code",comment:{en:"`Promise<void>` is a promise with no value. This loop pays before it knows the full sum.",es:"`Promise<void>` es una promesa sin valor. Este bucle paga antes de conocer la suma completa."}},{text:`// src/month.ts
import type { Pensioner, Ports } from './month-simple.js';

export type Action =
  | { readonly kind: 'pay'; readonly account: string; readonly cents: number }
  | { readonly kind: 'letter'; readonly memberId: string }
  | { readonly kind: 'warn'; readonly text: string };

// The core: pure, with all the rules.
export function decide(members: readonly Pensioner[], budget: number): readonly Action[] {
  const actions = members.map(
    ({ memberId, cents, account }): Action =>
      account === undefined ? { kind: 'letter', memberId } : { kind: 'pay', account, cents },
  );
  const sum = actions.reduce((total, a) => (a.kind === 'pay' ? total + a.cents : total), 0);
  return sum > budget ? [{ kind: 'warn', text: 'budget too small' }] : actions;
}

// The edge: effects, with no rule.
export function perform(ports: Ports, action: Action): Promise<void> {
  switch (action.kind) {
    case 'pay':
      return ports.pay(action.account, action.cents);
    case 'letter':
      return ports.letter(action.memberId);
    case 'warn':
      return ports.warn(action.text);
  }
}

export async function runMonth(ports: Ports, budget: number): Promise<void> {
  const members = await ports.readMembers();
  for (const action of decide(members, budget)) await perform(ports, action);
}
`,language:"typescript",kind:"code",comment:{en:"`decide` has no `await`. `perform` connects one action to one port.",es:"`decide` no tiene ningún `await`. `perform` conecta una acción con un puerto."}},{text:`// src/month-checks.ts
import type { Ports } from './month-simple.js';
import { runMonth, type Action } from './month.js';

const quiet = async (): Promise<void> => {};

// @ts-expect-error the port warn is missing.
export const noWarn: Ports = { readMembers: async () => [], pay: quiet, letter: quiet };

// @ts-expect-error a payment needs an account.
export const noAccount: Action = { kind: 'pay', cents: 100 };

export const emptyMonth = () =>
  runMonth({ readMembers: async () => [], pay: quiet, letter: quiet, warn: quiet }, 0);
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors.",es:"Las dos líneas marcadas son errores esperados."}},{text:`// test/month.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleMonth } from '../dist/month-simple.js';
import { decide, runMonth } from '../dist/month.js';

const members = [
  { memberId: 'P-1', cents: 600, account: 'A-1' },
  { memberId: 'P-2', cents: 500, account: undefined },
  { memberId: 'P-3', cents: 700, account: 'A-3' },
];

function office() {
  const events = [];
  const write = (name) => async (...values) => {
    events.push([name, ...values].join(' '));
  };
  const ports = {
    readMembers: async () => members, pay: write('pay'), letter: write('letter'), warn: write('warn'),
  };
  return { events, ports };
}

test('the decision is data', () => {
  assert.deepEqual(decide(members, 1300), [
    { kind: 'pay', account: 'A-1', cents: 600 },
    { kind: 'letter', memberId: 'P-2' },
    { kind: 'pay', account: 'A-3', cents: 700 },
  ]);
  assert.deepEqual(decide([], 0), []);
});

test('a small budget pays nobody', () => {
  assert.deepEqual(decide(members, 1299), [{ kind: 'warn', text: 'budget too small' }]);
});

test('the edge does each action in order', async () => {
  const { events, ports } = office();
  await runMonth(ports, 1300);
  assert.deepEqual(events, ['pay A-1 600', 'letter P-2', 'pay A-3 700']);
});

test('the simple loop pays before it knows the sum', async () => {
  const { events, ports } = office();
  await simpleMonth(ports, 1299);
  assert.deepEqual(events, ['pay A-1 600', 'letter P-2', 'warn budget too small']);
});
`,language:"javascript",kind:"code",comment:{en:"The last test shows a payment that the rule does not permit.",es:"La última prueba muestra un pago que la regla no permite."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/month.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},l=[{id:"M42.L2.P1",question:{en:"Is it the core or an edge? (a) Read a file. (b) Calculate a fee from a day and a table. (c) Read the clock. (d) Decide which letter to send.",es:"¿Es el centro o un borde? (a) Leer un archivo. (b) Calcular una comisión a partir de un día y una tabla. (c) Leer el reloj. (d) Decidir qué carta enviar."},answer:{en:"(a) and (c) are edges: they ask the outside. (b) and (d) are the core: they need only their inputs. To send the letter is an edge again.",es:"(a) y (c) son bordes: preguntan al exterior. (b) y (d) son el centro: necesitan solo sus entradas. Enviar la carta es otra vez un borde."}},{id:"M42.L2.P2",question:{en:"The bank fails at the second payment. What did the program do before this? What can you add?",es:"El banco falla en el segundo pago. ¿Qué hizo el programa antes? ¿Qué puedes añadir?"},answer:{en:"The first payment and the letter are done, and `runMonth` stops with an exception. The list of actions does not make the work one transaction. Because the actions are data, you can store the list first and mark each finished action. After a failure, you continue with the actions that have no mark. Each payment needs an id, as in lesson 38.2.",es:"El primer pago y la carta están hechos, y `runMonth` para con una excepción. La lista de acciones no convierte el trabajo en una transacción. Como las acciones son datos, puedes guardar primero la lista y marcar cada acción terminada. Después de un fallo, continúas con las acciones sin marca. Cada pago necesita un identificador, como en la lección 38.2."}},{id:"M42.L2.P3",question:{en:'New fictional rule: "Also send a letter with the amount to each member who gets a payment." Which files change? Does an edge change?',es:"Regla ficticia nueva: «Envía también una carta con el importe a cada miembro que recibe un pago». ¿Qué archivos cambian? ¿Cambia un borde?"},answer:{en:"In `decide`, use `flatMap`, so that a member with an account gives two actions: `pay` and `letter`. The letter needs the amount, so `letter` gets the optional field `cents`, and the port `letter` receives it as a second value. So `month.ts` and the interface in `month-simple.ts` change, and also the real code that writes the letters. The first and the third test need new expected lists.",es:"En `decide`, usa `flatMap`, para que un miembro con una cuenta dé dos acciones: `pay` y `letter`. La carta necesita el importe, así que `letter` recibe el campo opcional `cents`, y el puerto `letter` lo recibe como segundo valor. Por eso cambian `month.ts` y la interfaz de `month-simple.ts`, y también el código real que escribe las cartas. La primera y la tercera prueba necesitan listas esperadas nuevas."}}],p={schemaVersion:5,id:e,moduleId:"M42",title:t,concepts:n,instructionalContract:a,prerequisites:s,version:o,provenance:r,objectives:i,sections:c,example:d,practice:l};export{n as concepts,p as default,d as example,e as id,a as instructionalContract,m as moduleId,i as objectives,l as practice,s as prerequisites,r as provenance,u as schemaVersion,c as sections,t as title,o as version};
//# sourceMappingURL=m42.l2-Dzkh6buY.js.map
