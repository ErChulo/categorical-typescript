const u=5,e="M42.L2",h="M42",a={en:"Put the calculation in the center",es:"Pon el cálculo en el centro"},t=["C-FUNCTIONAL-ARCHITECTURE"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"present",evidence:"sections.2.figure read-decide-do"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},o={modules:["M41"],lessons:["M42.L1"]},s={minimum:"7.0.2",features:["discriminated-unions","interfaces"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-HEXAGONAL",locator:"Principle",supportedClaim:"The hexagonal architecture divides a system into components that you can exchange, such as the core, the database and the interface."},{sourceId:"SRC-WIKI-DEPENDENCY-INVERSION",locator:"Dependency inversion pattern",supportedClaim:"With an abstract layer, the high level depends less on the low level."},{sourceId:"SRC-WIKI-PURE-FUNCTIONS",locator:"Pure functions",supportedClaim:"A pure function has no side effects."}],adaptationDescription:"The hexagonal architecture, dependency inversion and pure functions come from three encyclopedia articles. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Separate deciding from doing.",es:"Separar el decidir del hacer."},{en:"Write down what's to be done as data, before anybody does it.",es:"Escribir como datos lo que hay que hacer, antes de que nadie lo haga."},{en:"Test all the rules without a bank and without a database.",es:"Probar todas las reglas sin banco y sin base de datos."}],d=[{heading:{en:"The last day of the month",es:"El último día del mes"},paragraphs:[{en:"A good carpenter measures twice and saws once. Once you've sawn, there's no going back. Money is like that as well. When it's been paid out, it's gone.",es:"Un buen carpintero mide dos veces y corta una. Una vez cortado, no hay vuelta atrás. Con el dinero pasa igual. Cuando se ha pagado, ya no está."},{en:'The rule (fictional): "At the end of the month, read the members. Pay each member who has an account. Send a letter to each member who has no account. If the sum of the payments is more than the budget, pay nobody and tell the head of the office."',es:"La regla (ficticia): «A fin de mes, lee los miembros. Paga a cada miembro que tiene cuenta. Envía una carta a cada miembro que no tiene cuenta. Si la suma de los pagos es mayor que el presupuesto, no pagues a nadie y avisa a la dirección de la oficina»."},{en:"How do you test a program like that? Every time you try it, somebody would get their pension.",es:"¿Cómo se prueba un programa así? Cada vez que lo pruebes, alguien cobraría su pensión."}]},{heading:{en:"Everything in one go",es:"Todo de una vez"},paragraphs:[{en:"One `async` function that reads, looks at each member, pays, writes letters. You can read it from top to bottom like a story. For something small that runs once, I wouldn't do it any other way.",es:"Una función `async` que lee, mira a cada miembro, paga, escribe cartas. Se lee de arriba abajo como un cuento. Para algo pequeño que se ejecuta una vez, yo tampoco lo haría de otra manera."},{en:`But read the story once more, slowly. It pays the first member. It pays the second. And at the third, it notices that the budget isn't enough. "Pay nobody", said the rule. Too late! The saw has already gone through the wood. And if you wanted to test that, you'd need a bank.`,es:"Pero lee el cuento otra vez, despacio. Paga al primer miembro. Paga al segundo. Y en el tercero nota que el presupuesto no llega. «No pagues a nadie», decía la regla. ¡Demasiado tarde! La sierra ya ha cortado la madera. Y si quisieras probarlo, necesitarías un banco."}],predict:{question:{en:"The loop has paid member A, and then it stops, because there isn't enough money. The office raises the budget and starts the program again. What about member A?",es:"El bucle ha pagado al miembro A, y después se para porque no hay bastante dinero. La oficina sube el presupuesto y vuelve a ejecutar el programa. ¿Qué pasa con el miembro A?"},options:[{text:{en:"A gets the pension twice.",es:"A cobra la pensión dos veces."},correct:!0,feedback:{en:"Right. It begins at the front again and knows nothing about the first time. If we decide before we pay, this can't happen.",es:"Eso es. Empieza otra vez por el principio y no sabe nada de la primera vez. Si decidimos antes de pagar, esto no puede pasar."}},{text:{en:"The program notices that A has been paid, and goes on.",es:"El programa nota que A ya ha cobrado y sigue."},correct:!1,feedback:{en:"How would it? Nobody in that loop looks at what's been paid before.",es:"¿Cómo iba a notarlo? En ese bucle nadie mira lo que se ha pagado antes."}},{text:{en:"The bank turns the second payment down.",es:"El banco rechaza el segundo pago."},correct:!1,feedback:{en:"To the bank, they're two perfectly good orders. Nobody has told it that they mean the same thing.",es:"Para el banco son dos órdenes perfectamente correctas. Nadie le ha dicho que se refieren a lo mismo."}}]}},{heading:{en:"First the list, then the saw",es:"Primero la lista, después la sierra"},paragraphs:[{en:"Three steps: read, decide, do. All the rules are in the middle one. `decide(members, budget)` is a pure function, and what does it give? A list of what's to be done: `pay` this, `letter` to her, or just `warn`. An action like that does nothing. It's a slip of paper with an order on it. You can read it, compare it, throw it away. No money has moved yet.",es:"Tres pasos: leer, decidir, hacer. Todas las reglas están en el del medio. `decide(members, budget)` es una función pura, ¿y qué da? Una lista de lo que hay que hacer: `pay` esto, `letter` a esta persona o simplemente `warn`. Una acción así no hace nada. Es un papelito con una orden. Lo puedes leer, comparar, tirar. Todavía no se ha movido ni un céntimo."},{en:"This shape is called a **pure core with thin edges**. The edges talk to the world, and they need four things for that: read the members, pay, send a letter, warn. We write them down in an interface, `Ports`. `runMonth` reads, lets `decide` do its work, and takes each slip to the right counter. It doesn't know a single rule about pensions.",es:"A esta forma se la llama **núcleo puro con bordes finos**. Los bordes hablan con el mundo, y para eso necesitan cuatro cosas: leer los miembros, pagar, enviar una carta, avisar. Las escribimos en una interfaz, `Ports`. `runMonth` lee, deja trabajar a `decide` y lleva cada papelito a su ventanilla. No conoce ni una sola regla de pensiones."},{en:"And notice who depends on whom. You might think that the rules need the database. No: the rules say what they'd like to have, and the database has to adapt. So you can swap it for another one, and not a word changes in the rules.",es:"Y fíjate en quién depende de quién. Podrías pensar que las reglas necesitan la base de datos. No: las reglas dicen qué les gustaría tener, y la base de datos se tiene que adaptar. Así puedes cambiarla por otra, y en las reglas no cambia ni una palabra."}],figure:{caption:{en:"Read, decide, do. The outer arrows touch the world. Only `decide` in the middle knows the rules, and it touches nothing.",es:"Leer, decidir, hacer. Las flechas de fuera tocan el mundo. Solo `decide`, en el medio, conoce las reglas, y no toca nada."},diagram:{schemaVersion:1,kind:"directed-graph",id:"read-decide-do",title:"Read, decide, do",objects:[{id:"i",label:"Ports"},{id:"m",label:"Pensioner[]"},{id:"a",label:"Action[]"},{id:"o",label:"Ports"}],arrows:[{id:"r",label:"readMembers",from:"i",to:"m"},{id:"d",label:"decide",from:"m",to:"a"},{id:"p",label:"perform",from:"a",to:"o"}],equations:[],layout:{nodes:[{id:"i",x:0,y:0},{id:"m",x:1,y:0},{id:"a",x:2,y:0},{id:"o",x:3,y:0}]}},check:{question:{en:"Which of the arrows can you test without a bank and without a database?",es:"¿Cuál de las flechas puedes probar sin banco y sin base de datos?"},options:[{text:{en:"`readMembers`",es:"`readMembers`"},correct:!1,feedback:{en:"Its whole job is to talk to the database.",es:"Todo su trabajo es hablar con la base de datos."}},{text:{en:"`decide`",es:"`decide`"},correct:!0,feedback:{en:"Right. A list goes in, a list comes out, and you compare them. And that's just where all the rules are.",es:"Eso es. Entra una lista, sale una lista, y las comparas. Y es justo ahí donde están todas las reglas."}},{text:{en:"`perform`",es:"`perform`"},correct:!1,feedback:{en:"That's the one that sends the money. You'd be better off with a false counter there.",es:"Esa es la que envía el dinero. Ahí te irá mejor una ventanilla falsa."}}]}}},{heading:{en:"Pay nobody. Really nobody?",es:"No pagar a nadie. ¿De verdad a nadie?"},paragraphs:[{en:"The compiler makes sure that there's a counter for every kind of action, and that none of the four ports is missing. If `decide` secretly did something on the side, it wouldn't notice.",es:"El compilador se asegura de que haya una ventanilla para cada clase de acción y de que no falte ninguno de los cuatro puertos. Si `decide` hiciera algo por su cuenta a escondidas, no lo notaría."},{en:"The tests for the rules don't even have an `await`. They call `decide` and compare two lists. For `runMonth`, a single test with false counters is enough, since it hardly knows anything.",es:"Las pruebas de las reglas ni siquiera llevan `await`. Llaman a `decide` y comparan dos listas. Para `runMonth` basta una sola prueba con ventanillas falsas, porque apenas sabe nada."},{en:"So is it really true that nobody gets paid if the budget is too small? `decide` adds up everything before it gives anything out. If it's too much, there's a single slip in the list, `warn`. And `runMonth` only pays if a slip says `pay`. So there's no payment. But what if the bank breaks down in the middle of the list? That's another matter, and we haven't said anything about it here.",es:"Entonces, ¿es verdad que no cobra nadie si el presupuesto es demasiado pequeño? `decide` lo suma todo antes de entregar nada. Si es demasiado, en la lista hay un solo papelito, `warn`. Y `runMonth` solo paga si un papelito dice `pay`. Así que no hay ningún pago. Pero ¿y si el banco se cae en mitad de la lista? Eso es otra cuestión, y aquí no hemos dicho nada de ella."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"In `pension-lab`, write down what's to be done before you do it.",es:"En `pension-lab`, escribe lo que hay que hacer antes de hacerlo."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/month-simple.ts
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
`,language:"typescript",kind:"code",comment:{en:'`Promise<void>` is a promise that only says "done". Look at where the `await ports.pay` is: before anybody knows the whole sum.',es:"`Promise<void>` es una promesa que solo dice «hecho». Mira dónde está el `await ports.pay`: antes de que nadie sepa la suma entera."}},{text:`// src/month.ts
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
`,language:"typescript",kind:"code",comment:{en:"There's no `await` in `decide`, so you can tell at once that it doesn't talk to anybody. `perform` takes one slip to one counter.",es:"En `decide` no hay ningún `await`, así que se ve enseguida que no habla con nadie. `perform` lleva un papelito a una ventanilla."}},{text:`// src/month-checks.ts
import type { Ports } from './month-simple.js';
import { runMonth, type Action } from './month.js';

const quiet = async (): Promise<void> => {};

// @ts-expect-error the port warn is missing.
export const noWarn: Ports = { readMembers: async () => [], pay: quiet, letter: quiet };

// @ts-expect-error a payment needs an account.
export const noAccount: Action = { kind: 'pay', cents: 100 };

export const emptyMonth = () =>
  runMonth({ readMembers: async () => [], pay: quiet, letter: quiet, warn: quiet }, 0);
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose: a counter that's missing, and a payment to nowhere.",es:"Dos errores a propósito: una ventanilla que falta y un pago a ninguna parte."}},{text:`// test/month.test.js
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
`,language:"javascript",kind:"code",comment:{en:"The false counters only write down what they've been asked to do. In the last test, you can see how the simple loop pays although it mustn't.",es:"Las ventanillas falsas solo apuntan lo que se les ha pedido. En la última prueba se ve cómo paga el bucle sencillo aunque no debe."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/month.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},l=[{id:"M42.L2.P1",question:{en:"Core or edge? (a) Reading a file. (b) Working out a fee from a day and a table. (c) Looking at the clock. (d) Deciding which letter to send.",es:"¿Núcleo o borde? (a) Leer un archivo. (b) Calcular una tarifa a partir de un día y una tabla. (c) Mirar el reloj. (d) Decidir qué carta se envía."},answer:{en:"(a) and (c) ask the world, so they're edges. (b) and (d) only need what you give them, so they belong in the core. And actually sending the letter? That's an edge again. Deciding and doing are two different things, even if it's the same letter.",es:"(a) y (c) preguntan al mundo, así que son bordes. (b) y (d) solo necesitan lo que les das, así que van en el núcleo. ¿Y enviar de verdad la carta? Eso vuelve a ser un borde. Decidir y hacer son dos cosas distintas, aunque se trate de la misma carta."}},{id:"M42.L2.P2",question:{en:"The bank breaks down at the second payment. What has already happened by then? What could you do about it?",es:"El banco se cae en el segundo pago. ¿Qué ha pasado ya para entonces? ¿Qué podrías hacer?"},answer:{en:"The first payment and the letter have gone out, and `runMonth` stops with an exception. The list doesn't turn it into \"all or nothing\". But it does help you: you can save the slips first, and tick off each one that's done. After the breakdown, you go on with those that have no tick. And give each payment an id, as in lesson 38.2, for the one where you don't know whether it went through.",es:"El primer pago y la carta ya han salido, y `runMonth` se para con una excepción. La lista no lo convierte en «todo o nada». Pero sí te ayuda: puedes guardar antes los papelitos y marcar cada uno que esté hecho. Después de la caída, sigues con los que no tienen marca. Y da a cada pago un id, como en la lección 38.2, por el que no sabes si llegó a hacerse."}},{id:"M42.L2.P3",question:{en:'A new fictional rule: "Also send a letter with the amount to each member who gets a payment." What changes in the core? Does anything change at the edge?',es:"Una nueva regla ficticia: «Envía también una carta con el importe a cada miembro que recibe un pago». ¿Qué cambia en el núcleo? ¿Cambia algo en el borde?"},answer:{en:"In `decide`, `map` becomes `flatMap`, because now a member with an account gets two slips, `pay` and `letter`. The letter has to know the amount, so `letter` gets an optional field `cents`. And then the edge has to join in: the port `letter` needs a second value. So `month.ts` changes, the interface in `month-simple.ts`, and also whatever really writes the letters. The first and the third test expect longer lists.",es:"En `decide`, `map` se convierte en `flatMap`, porque ahora un miembro con cuenta recibe dos papelitos, `pay` y `letter`. La carta tiene que saber el importe, así que `letter` recibe un campo opcional `cents`. Y entonces el borde tiene que seguirle: el puerto `letter` necesita un segundo valor. Así que cambia `month.ts`, la interfaz de `month-simple.ts` y también lo que escribe de verdad las cartas. La primera y la tercera prueba esperan listas más largas."}}],p={schemaVersion:5,id:e,moduleId:"M42",title:a,concepts:t,instructionalContract:n,prerequisites:o,version:s,provenance:r,objectives:i,sections:d,example:c,practice:l};export{t as concepts,p as default,c as example,e as id,n as instructionalContract,h as moduleId,i as objectives,l as practice,o as prerequisites,r as provenance,u as schemaVersion,d as sections,a as title,s as version};
//# sourceMappingURL=m42.l2-DvI5aBGi.js.map
