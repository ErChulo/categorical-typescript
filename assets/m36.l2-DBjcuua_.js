const u=5,e="M36.L2",p="M36",a={en:"Permit only the correct next step",es:"Permite solo el siguiente paso correcto"},t=["C-STATE-MACHINES"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"present",evidence:"sections.2.figure application-states"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M35"],lessons:["M36.L1"]},o={minimum:"7.0.2",features:["discriminated-unions","literal-types","mapped-types"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},i={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-FSM-CONCEPTS",locator:"Concepts and terminology",supportedClaim:"A state describes a system that waits for a transition; a transition occurs when an event arrives."},{sourceId:"SRC-WIKI-ADT-PATTERN",locator:"Pattern matching",supportedClaim:"Each case of an algebraic data type has a constructor, which works as a tag."}],adaptationDescription:"The words state, event and transition come from the encyclopedia article on finite-state machines. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Give each state its own type, with just the data that belongs to it.",es:"Dar a cada estado su propio tipo, solo con los datos que le corresponden."},{en:"Write down in a single function what may come next.",es:"Escribir en una sola función qué puede venir después."},{en:"Test every combination of a state and an event.",es:"Probar todas las combinaciones de un estado y un suceso."}],c=[{heading:{en:"What can occur next?",es:"¿Qué puede ocurrir después?"},paragraphs:[{en:`You can't open a letter that nobody has written. You can't get off a train that you never got on. We know that without thinking about it. A program doesn't. If you tell it to accept an application that was never sent, it'll say "of course".`,es:"No puedes abrir una carta que nadie ha escrito. No puedes bajarte de un tren al que no has subido. Eso lo sabemos sin pensar. Un programa no. Si le dices que acepte una solicitud que nunca se envió, dirá «por supuesto»."},{en:'The rule (fictional): "An application starts as a draft. The member sends it on a day. The office then accepts it with an amount, or refuses it with a reason. The member can send a refused application again. An accepted application does not change."',es:"La regla (ficticia): «Una solicitud empieza como borrador. El miembro la envía un día. Después la oficina la acepta con un importe o la rechaza con una razón. El miembro puede volver a enviar una solicitud rechazada. Una solicitud aceptada no cambia»."}]},{heading:{en:"One form for everything",es:"Un formulario para todo"},paragraphs:[{en:"A record with `status: string`, and next to it, all optional, the day, the amount and the reason. Each function fills in what it needs. You'll find this in a great many programs.",es:"Un registro con `status: string` y, al lado, todo opcional, el día, el importe y la razón. Cada función rellena lo que necesita. Lo encontrarás en muchísimos programas."},{en:'And what can you write in it? "Accepted", without an amount. "Draft", with a reason for refusing it. And nothing stops you from going straight from the draft to "accepted". The type nods at everything. So everybody who reads such a record has to be prepared for everything.',es:"¿Y qué se puede escribir ahí? «Aceptada», sin importe. «Borrador», con una razón para rechazarla. Y nada te impide pasar directamente del borrador a «aceptada». El tipo dice que sí a todo. Así que quien lea un registro así tiene que estar preparado para todo."}],predict:{question:{en:"An application was refused, with the reason `'no signature'`. Later on the simple function sets the status to `'accepted'`, puts in an amount, and copies all the other fields. What's in the record now?",es:"Se rechazó una solicitud con la razón `'no signature'`. Más tarde, la función sencilla pone el estado `'accepted'`, mete un importe y copia todos los demás campos. ¿Qué hay ahora en el registro?"},options:[{text:{en:"Only the new status and the amount",es:"Solo el estado nuevo y el importe"},correct:!1,feedback:{en:"All the other fields come along, and nobody has crossed out the reason.",es:"Los demás campos vienen todos, y nadie ha tachado la razón."}},{text:{en:"The new status, the amount, and still the old reason",es:"El estado nuevo, el importe y todavía la razón antigua"},correct:!0,feedback:{en:`Right. "Accepted. No signature." With a bit of bad luck, that's just what the letter to the member will say.`,es:"Eso es. «Aceptada. Sin firma». Con un poco de mala suerte, es justo lo que dirá la carta al miembro."}},{text:{en:"Nothing, the compiler steps in.",es:"Nada, el compilador interviene."},correct:!1,feedback:{en:"All of those fields are optional, so any mixture has the right type.",es:"Todos esos campos son opcionales, así que cualquier mezcla tiene el tipo correcto."}}]}},{heading:{en:"Where am I, and what's just happened?",es:"¿Dónde estoy y qué acaba de pasar?"},paragraphs:[{en:"Two questions are enough. Where is the application now? That's its **state**. What has just happened? That's an event. And if this event arrives in this state, where do we go from there? That's called a transition. All of it together is a **state machine**. Ours has 4 states and 3 events.",es:"Bastan dos preguntas. ¿Dónde está ahora la solicitud? Eso es su **estado**. ¿Qué acaba de pasar? Eso es un suceso. Y si llega este suceso en este estado, ¿adónde vamos? Eso se llama transición. Todo junto es una **máquina de estados**. La nuestra tiene 4 estados y 3 sucesos."},{en:'Each state is a case of a union, and carries only what belongs to it. `accepted` has an amount. `refused` has a reason. "Accepted, no signature" can\'t be written down any more, not even by accident.',es:"Cada estado es un caso de una unión y lleva solo lo que le corresponde. `accepted` tiene un importe. `refused` tiene una razón. «Aceptada, sin firma» ya no se puede escribir, ni por descuido."},{en:"And the whole rule is in one function: `next(state, event)`. It gives you the new state, or `undefined` if that's not how things work. Nothing else in the program changes a state. So if you want to know what the office allows, there's one page to read.",es:"Y la regla entera está en una función: `next(state, event)`. Te da el estado nuevo, o `undefined` si las cosas no funcionan así. Nada más en el programa cambia un estado. Así que, si quieres saber qué permite la oficina, hay una sola página que leer."}],figure:{caption:{en:"An application begins at `draft`. You see 4 arrows. But a state and an event can be combined in 4 × 3 = 12 ways, and for the other 8 there's no arrow, so the answer is `undefined`.",es:"Una solicitud empieza en `draft`. Ves 4 flechas. Pero un estado y un suceso se pueden combinar de 4 × 3 = 12 maneras, y para las otras 8 no hay flecha, así que la respuesta es `undefined`."},diagram:{schemaVersion:1,kind:"state-machine",id:"application-states",title:"The states of an application",initial:"draft",states:[{id:"draft",label:"draft"},{id:"sent",label:"sent"},{id:"accepted",label:"accepted"},{id:"refused",label:"refused"}],events:[{id:"send",label:"send"},{id:"accept",label:"accept"},{id:"refuse",label:"refuse"}],transitions:[{id:"t1",from:"draft",event:"send",to:"sent"},{id:"t2",from:"sent",event:"accept",to:"accepted"},{id:"t3",from:"sent",event:"refuse",to:"refused"},{id:"t4",from:"refused",event:"send",to:"sent"}],layout:{nodes:[{id:"draft",x:0,y:0},{id:"sent",x:1,y:0},{id:"accepted",x:2,y:0},{id:"refused",x:1,y:1}]}},check:{question:{en:"The application is `refused`, and the event `accept` arrives. What comes out?",es:"La solicitud está en `refused`, y llega el suceso `accept`. ¿Qué sale?"},options:[{text:{en:"`accepted`",es:"`accepted`"},correct:!1,feedback:{en:"Look for an arrow `accept` that begins at `refused`. There isn't one. The application has to be sent again first.",es:"Busca una flecha `accept` que empiece en `refused`. No la hay. Primero hay que volver a enviar la solicitud."}},{text:{en:"`undefined`",es:"`undefined`"},correct:!0,feedback:{en:"Right. No arrow, no way. The rule doesn't allow it.",es:"Eso es. Si no hay flecha, no hay camino. La regla no lo permite."}}]}}},{heading:{en:"Twelve combinations, and that's all of them",es:"Doce combinaciones, y no hay más"},paragraphs:[{en:"The compiler makes sure that each state has its data, and that nobody reads an amount without asking first which state it is. Which arrows the office wants, it doesn't know.",es:"El compilador se asegura de que cada estado tenga sus datos y de que nadie lea un importe sin preguntar antes qué estado es. Qué flechas quiere la oficina no lo sabe."},{en:"The tests go through all 4 × 3 = 12 combinations of a state and an event. As far as the names of the states go, nothing is left out. For the amounts and the reasons, though, it's still a sample.",es:"Las pruebas recorren las 4 × 3 = 12 combinaciones de un estado y un suceso. En cuanto a los nombres de los estados, no falta nada. Con los importes y las razones, en cambio, sigue siendo una muestra."},{en:"You can also find out things about the whole journey, just by reading. Has each accepted application been sent? How does one get to `accepted`? Only from `sent`, there's no other arrow. And how does one get to `sent`? Only by the event `send`. So yes, always, however long the way was.",es:"También puedes averiguar cosas sobre el viaje entero, solo leyendo. ¿Se ha enviado toda solicitud aceptada? ¿Cómo se llega a `accepted`? Solo desde `sent`, no hay otra flecha. ¿Y cómo se llega a `sent`? Solo con el suceso `send`. Así que sí, siempre, por largo que haya sido el camino."}],evidence:["compiler","tests","proof"]}],d={intro:{en:"In `pension-lab`, make it impossible to accept a draft.",es:"En `pension-lab`, haz que sea imposible aceptar un borrador."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/application-simple.ts
export interface SimpleApplication {
  readonly status: string;
  readonly day?: number;
  readonly cents?: number;
  readonly reason?: string;
}

export const simpleAccept = (application: SimpleApplication, cents: number): SimpleApplication => ({
  ...application,
  status: 'accepted',
  cents,
});
`,language:"typescript",kind:"code",comment:{en:"`simpleAccept` never asks what the status was before.",es:"`simpleAccept` no pregunta nunca cuál era el estado anterior."}},{text:`// src/application.ts
export type State =
  | { readonly tag: 'draft' }
  | { readonly tag: 'sent'; readonly day: number }
  | { readonly tag: 'accepted'; readonly cents: number }
  | { readonly tag: 'refused'; readonly reason: string };

export type Event =
  | { readonly type: 'send'; readonly day: number }
  | { readonly type: 'accept'; readonly cents: number }
  | { readonly type: 'refuse'; readonly reason: string };

export function next(state: State, event: Event): State | undefined {
  switch (state.tag) {
    case 'draft':
    case 'refused':
      return event.type === 'send' ? { tag: 'sent', day: event.day } : undefined;
    case 'sent':
      if (event.type === 'accept') return { tag: 'accepted', cents: event.cents };
      if (event.type === 'refuse') return { tag: 'refused', reason: event.reason };
      return undefined;
    case 'accepted':
      return undefined;
  }
}

export const run = (events: readonly Event[]): State | undefined =>
  events.reduce<State | undefined>(
    (state, event) => (state === undefined ? undefined : next(state, event)),
    { tag: 'draft' },
  );

export const allowed: { readonly [T in State['tag']]: readonly Event['type'][] } = {
  draft: ['send'],
  sent: ['accept', 'refuse'],
  accepted: [],
  refused: ['send'],
};
`,language:"typescript",kind:"code",comment:{en:"`next` is the rule. When there are two `case` lines on top of each other, both use the same code. `allowed` says the same as a table, for people or for a screen.",es:"`next` es la regla. Cuando hay dos líneas `case` una encima de otra, las dos usan el mismo código. `allowed` dice lo mismo en forma de tabla, para personas o para una pantalla."}},{text:`// src/application-checks.ts
import type { State } from './application.js';

// @ts-expect-error an accepted application needs its amount.
export const noAmount: State = { tag: 'accepted' };

// @ts-expect-error a state can have no amount.
export const direct = (state: State): number => state.cents;

export const amountOf = (state: State): number | undefined =>
  state.tag === 'accepted' ? state.cents : undefined;
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose: accepted without an amount, and reading an amount without asking.",es:"Dos errores a propósito: aceptada sin importe y leer un importe sin preguntar."}},{text:`// test/application.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleAccept } from '../dist/application-simple.js';
import { allowed, next, run } from '../dist/application.js';

const states = [
  { tag: 'draft' },
  { tag: 'sent', day: 3 },
  { tag: 'accepted', cents: 900 },
  { tag: 'refused', reason: 'no signature' },
];
const events = [
  { type: 'send', day: 5 },
  { type: 'accept', cents: 700 },
  { type: 'refuse', reason: 'no date' },
];

test('all the 12 pairs agree with the table', () => {
  for (const state of states) {
    for (const event of events) {
      const permitted = allowed[state.tag].includes(event.type);
      assert.equal(next(state, event) !== undefined, permitted);
    }
  }
});

test('a complete application', () => {
  assert.deepEqual(run([events[0], events[2], events[0], events[1]]), {
    tag: 'accepted', cents: 700,
  });
});

test('a step that the rule does not permit', () => {
  assert.equal(run([events[1]]), undefined);
  assert.equal(run([events[0], events[1], events[0]]), undefined);
});

test('the simple solution accepts a draft', () => {
  assert.deepEqual(simpleAccept({ status: 'draft' }, 700), { status: 'accepted', cents: 700 });
});
`,language:"javascript",kind:"code",comment:{en:"The first test goes through all the combinations and compares the function with the table.",es:"La primera prueba recorre todas las combinaciones y compara la función con la tabla."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/application.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},l=[{id:"M36.L2.P1",question:{en:"For how many of the 12 combinations is there a new state? And from which state does no arrow lead away?",es:"¿En cuántas de las 12 combinaciones hay un estado nuevo? ¿Y de qué estado no sale ninguna flecha?"},answer:{en:"For four: draft and send, sent and accept, sent and refuse, refused and send. No arrow leads away from `accepted`. We call that an end state: whoever is there stays there.",es:"En cuatro: borrador y enviar, enviada y aceptar, enviada y rechazar, rechazada y enviar. De `accepted` no sale ninguna flecha. A eso lo llamamos estado final: quien llega ahí, ahí se queda."}},{id:"M36.L2.P2",question:{en:"The first test compares `next` with `allowed`. What if somebody has misunderstood the rule and made the same mistake in both?",es:"La primera prueba compara `next` con `allowed`. ¿Y si alguien ha entendido mal la regla y ha cometido el mismo error en las dos?"},answer:{en:"Then the test is green. It only shows that the two agree with each other, not that they're right. Somebody has to hold the table next to the office's sentence. That's why it's so useful that it's short, and that you can read it without knowing how to program.",es:"Entonces la prueba sale en verde. Solo muestra que las dos coinciden entre sí, no que sean correctas. Alguien tiene que poner la tabla al lado de la frase de la oficina. Por eso es tan útil que sea corta y que se pueda leer sin saber programar."}},{id:"M36.L2.P3",question:{en:'A new fictional rule: "A member can cancel a sent application. A cancelled application does not change." What do you change? And how many combinations are there then?',es:"Una nueva regla ficticia: «Un miembro puede cancelar una solicitud enviada. Una solicitud cancelada no cambia». ¿Qué cambias? ¿Y cuántas combinaciones hay entonces?"},answer:{en:"A new state `{ tag: 'cancelled' }` and a new event `{ type: 'cancel' }`. In `next`, `sent` goes to `cancelled` on `cancel`, and `cancelled` always gives `undefined`. Now be careful: the compiler only reminds you of `allowed`, where a key is missing. About `next` it says nothing, because \"no answer\" is `undefined`, and that's allowed there. So you have to remember that one yourself. In `allowed`, write `cancelled: []`, and add `'cancel'` to the list of `sent`. In the test, both lists get longer, and there are 5 × 4 = 20 combinations.",es:"Un estado nuevo `{ tag: 'cancelled' }` y un suceso nuevo `{ type: 'cancel' }`. En `next`, `sent` pasa a `cancelled` con `cancel`, y `cancelled` da siempre `undefined`. Y ahora cuidado: el compilador solo te recuerda `allowed`, donde falta una clave. De `next` no dice nada, porque «sin respuesta» es `undefined`, y ahí eso se permite. Así que de esa tienes que acordarte tú. En `allowed`, escribe `cancelled: []` y añade `'cancel'` a la lista de `sent`. En la prueba, las dos listas se alargan, y hay 5 × 4 = 20 combinaciones."}}],h={schemaVersion:5,id:e,moduleId:"M36",title:a,concepts:t,instructionalContract:n,prerequisites:s,version:o,provenance:i,objectives:r,sections:c,example:d,practice:l};export{t as concepts,h as default,d as example,e as id,n as instructionalContract,p as moduleId,r as objectives,l as practice,s as prerequisites,i as provenance,u as schemaVersion,c as sections,a as title,o as version};
//# sourceMappingURL=m36.l2-DBjcuua_.js.map
