const p=5,e="M36.L2",u="M36",t={en:"Permit only the correct next step",es:"Permite solo el siguiente paso correcto"},a=["C-STATE-MACHINES"],n={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"present",evidence:"sections.2.figure application-states"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M35"],lessons:["M36.L1"]},o={minimum:"7.0.2",features:["discriminated-unions","literal-types","mapped-types"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},i={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-FSM-CONCEPTS",locator:"Concepts and terminology",supportedClaim:"A state describes a system that waits for a transition; a transition occurs when an event arrives."},{sourceId:"SRC-WIKI-ADT-PATTERN",locator:"Pattern matching",supportedClaim:"Each case of an algebraic data type has a constructor, which works as a tag."}],adaptationDescription:"The words state, event and transition come from the encyclopedia article on finite-state machines. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Write each state as one case of a union.",es:"Escribir cada estado como un caso de una unión."},{en:"Write the permitted steps as one function.",es:"Escribir los pasos permitidos como una función."},{en:"Look at all the pairs of a state and an event.",es:"Mirar todos los pares de un estado y un evento."}],c=[{heading:{en:"What can occur next?",es:"¿Qué puede ocurrir después?"},paragraphs:[{en:"You cannot accept an application that nobody sent. You know this, and now you will teach it to the compiler.",es:"No puedes aceptar una solicitud que nadie envió. Tú lo sabes, y ahora se lo enseñarás al compilador."},{en:'The rule (fictional): "An application starts as a draft. The member sends it on a day. The office then accepts it with an amount, or refuses it with a reason. The member can send a refused application again. An accepted application does not change."',es:"La regla (ficticia): «Una solicitud empieza como borrador. El miembro la envía un día. Después la oficina la acepta con un importe, o la rechaza con un motivo. El miembro puede enviar otra vez una solicitud rechazada. Una solicitud aceptada no cambia»."}]},{heading:{en:"One record with a status text",es:"Un registro con un texto de estado"},paragraphs:[{en:"The simple solution is one record with `status: string` and optional fields for the day, the amount and the reason. Each function writes the fields that it needs.",es:"La solución simple es un registro con `status: string` y campos opcionales para el día, el importe y el motivo. Cada función escribe los campos que necesita."},{en:'This record can say "accepted" with no amount, or "draft" with a reason. It can also go from draft to accepted in one step. No type prevents this.',es:"Este registro puede decir «aceptada» sin importe, o «borrador» con un motivo. También puede ir de borrador a aceptada en un paso. Ningún tipo lo impide."}],predict:{question:{en:"An application is refused with the reason `'no signature'`. Later, the simple function writes the status `'accepted'` and an amount, and copies the other fields. What does the record contain?",es:"Una solicitud está rechazada con el motivo `'no signature'`. Más tarde, la función simple escribe el estado `'accepted'` y un importe, y copia los otros campos. ¿Qué contiene el registro?"},options:[{text:{en:"The new status and the amount only",es:"Solo el estado nuevo y el importe"},correct:!1,feedback:{en:"The function copies the old fields, and nobody removes the reason.",es:"La función copia los campos antiguos, y nadie elimina el motivo."}},{text:{en:"The new status, the amount and the old reason",es:"El estado nuevo, el importe y el motivo antiguo"},correct:!0,feedback:{en:'The record says "accepted" and "no signature" at the same time. The letter to the member can show the two.',es:"El registro dice «aceptada» y «sin firma» al mismo tiempo. La carta al miembro puede mostrar los dos."}},{text:{en:"Nothing: the compiler stops it.",es:"Nada: el compilador lo impide."},correct:!1,feedback:{en:"All the fields are optional, so each combination has the correct type.",es:"Todos los campos son opcionales, así que cada combinación tiene el tipo correcto."}}]}},{heading:{en:"A state machine",es:"Una máquina de estados"},paragraphs:[{en:"A state says where the application is now. An event says what occurs. A transition goes from one state to the next when an event arrives. There are 4 states and 3 events here.",es:"Un estado dice dónde está ahora la solicitud. Un evento dice qué ocurre. Una transición va de un estado al siguiente cuando llega un evento. Aquí hay 4 estados y 3 eventos."},{en:"Each state is one case of a union and has only its own data: only `accepted` has an amount. So a wrong combination has no value.",es:"Cada estado es un caso de una unión y tiene solo sus datos: solo `accepted` tiene un importe. Por eso una combinación incorrecta no tiene ningún valor."},{en:"`next(state, event)` contains the full rule. It gives the new state, or `undefined` when the rule does not permit the event. Nothing else in the program changes a state.",es:"`next(state, event)` contiene la regla completa. Da el estado nuevo, o `undefined` cuando la regla no permite el evento. Nada más en el programa cambia un estado."}],figure:{caption:{en:"An application starts at `draft`. The figure has 4 arrows, and there are 4 × 3 = 12 pairs of a state and an event. The other 8 pairs give `undefined`.",es:"Una solicitud empieza en `draft`. La figura tiene 4 flechas, y hay 4 × 3 = 12 pares de un estado y un evento. Los otros 8 pares dan `undefined`."},diagram:{schemaVersion:1,kind:"state-machine",id:"application-states",title:"The states of an application",initial:"draft",states:[{id:"draft",label:"draft"},{id:"sent",label:"sent"},{id:"accepted",label:"accepted"},{id:"refused",label:"refused"}],events:[{id:"send",label:"send"},{id:"accept",label:"accept"},{id:"refuse",label:"refuse"}],transitions:[{id:"t1",from:"draft",event:"send",to:"sent"},{id:"t2",from:"sent",event:"accept",to:"accepted"},{id:"t3",from:"sent",event:"refuse",to:"refused"},{id:"t4",from:"refused",event:"send",to:"sent"}],layout:{nodes:[{id:"draft",x:0,y:0},{id:"sent",x:1,y:0},{id:"accepted",x:2,y:0},{id:"refused",x:1,y:1}]}},check:{question:{en:"The event `accept` arrives when the state is `refused`. What is the result?",es:"El evento `accept` llega cuando el estado es `refused`. ¿Cuál es el resultado?"},options:[{text:{en:"`accepted`",es:"`accepted`"},correct:!1,feedback:{en:"No arrow `accept` starts at `refused`. The person must send the application again.",es:"Ninguna flecha `accept` empieza en `refused`. La persona debe enviar otra vez la solicitud."}},{text:{en:"`undefined`",es:"`undefined`"},correct:!0,feedback:{en:"The figure has no such arrow, so the rule does not permit it.",es:"La figura no tiene esa flecha, así que la regla no lo permite."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that each state has its own data, and that you look at the state before you read the amount. It does not know which transitions the office permits.",es:"El compilador comprueba que cada estado tenga sus datos, y que mires el estado antes de leer el importe. No sabe qué transiciones permite la oficina."},{en:"The tests look at all the 4 × 3 = 12 pairs of a state and an event. So for the names of the states the test is complete. For the amounts and the reasons it is a sample.",es:"Las pruebas miran los 4 × 3 = 12 pares de un estado y un evento. Por eso la prueba es completa para los nombres de los estados. Para los importes y los motivos es una muestra."},{en:"A proof about many steps: `accepted` is only possible after `sent`, because the event `accept` gives a new state only from `sent`. And `sent` is only possible after an event `send`. So each accepted application was sent.",es:"Una demostración sobre muchos pasos: `accepted` solo es posible después de `sent`, porque el evento `accept` da un estado nuevo solo desde `sent`. Y `sent` solo es posible después de un evento `send`. Por eso cada solicitud aceptada fue enviada."}],evidence:["compiler","tests","proof"]}],d={intro:{en:"Continue in pension-lab. Compare a status text with a type for each state.",es:"Continúa en pension-lab. Compara un texto de estado con un tipo para cada estado."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/application-simple.ts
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
`,language:"typescript",kind:"code",comment:{en:"This function accepts an application from each status.",es:"Esta función acepta una solicitud desde cualquier estado."}},{text:`// src/application.ts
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
`,language:"typescript",kind:"code",comment:{en:"`next` is the rule. `allowed` is a table for a screen or a document. Two `case` lines together use the same code.",es:"`next` es la regla. `allowed` es una tabla para una pantalla o un documento. Dos líneas `case` seguidas usan el mismo código."}},{text:`// src/application-checks.ts
import type { State } from './application.js';

// @ts-expect-error an accepted application needs its amount.
export const noAmount: State = { tag: 'accepted' };

// @ts-expect-error a state can have no amount.
export const direct = (state: State): number => state.cents;

export const amountOf = (state: State): number | undefined =>
  state.tag === 'accepted' ? state.cents : undefined;
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors.",es:"Las dos líneas marcadas son errores esperados."}},{text:`// test/application.test.js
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
`,language:"javascript",kind:"code",comment:{en:"The first test uses the table to check the function for all the pairs.",es:"La primera prueba usa la tabla para comprobar la función con todos los pares."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/application.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},l=[{id:"M36.L2.P1",question:{en:"How many of the 12 pairs give a new state? Which state is an end state?",es:"¿Cuántos de los 12 pares dan un estado nuevo? ¿Qué estado es un estado final?"},answer:{en:"Four pairs: draft and send, sent and accept, sent and refuse, refused and send. `accepted` is an end state, because no event gives a new state.",es:"Cuatro pares: borrador y enviar, enviada y aceptar, enviada y rechazar, rechazada y enviar. `accepted` es un estado final, porque ningún evento da un estado nuevo."}},{id:"M36.L2.P2",question:{en:"The first test compares `next` with `allowed`. A person makes the same mistake in the two places. Does the test find it?",es:"La primera prueba compara `next` con `allowed`. Una persona comete el mismo error en los dos lugares. ¿Lo encuentra la prueba?"},answer:{en:"No. The test shows only that the two agree. Someone must also compare the table with the sentence of the office. The table is short, so a person of the office can read it.",es:"No. La prueba muestra solo que los dos coinciden. Alguien debe comparar también la tabla con la frase de la oficina. La tabla es corta, así que una persona de la oficina puede leerla."}},{id:"M36.L2.P3",question:{en:'New fictional rule: "A member can cancel a sent application. A cancelled application does not change." What do you change? How many pairs are there then?',es:"Regla ficticia nueva: «Un miembro puede cancelar una solicitud enviada. Una solicitud cancelada no cambia». ¿Qué cambias? ¿Cuántos pares hay entonces?"},answer:{en:"Add the state `{ tag: 'cancelled' }` and the event `{ type: 'cancel' }`. In `next`, `sent` gives `cancelled` for the event `cancel`, and `cancelled` gives `undefined`. The compiler reports only the missing key in `allowed`. It does not report the missing case in `next`, because the result type contains `undefined`. So you must add the cases in `next` yourself. Write `cancelled: []` there, and add `'cancel'` to the list of `sent`. Add the state and the event to the lists in the test. There are then 5 × 4 = 20 pairs.",es:"Añade el estado `{ tag: 'cancelled' }` y el evento `{ type: 'cancel' }`. En `next`, `sent` da `cancelled` con el evento `cancel`, y `cancelled` da `undefined`. El compilador informa solo de la clave que falta en `allowed`. No informa del caso que falta en `next`, porque el tipo del resultado contiene `undefined`. Por eso debes añadir tú los casos en `next`. Escribe ahí `cancelled: []` y añade `'cancel'` a la lista de `sent`. Añade el estado y el evento a las listas de la prueba. Entonces hay 5 × 4 = 20 pares."}}],m={schemaVersion:5,id:e,moduleId:"M36",title:t,concepts:a,instructionalContract:n,prerequisites:s,version:o,provenance:i,objectives:r,sections:c,example:d,practice:l};export{a as concepts,m as default,d as example,e as id,n as instructionalContract,u as moduleId,r as objectives,l as practice,s as prerequisites,i as provenance,p as schemaVersion,c as sections,t as title,o as version};
//# sourceMappingURL=m36.l2-DYPUqFk1.js.map
