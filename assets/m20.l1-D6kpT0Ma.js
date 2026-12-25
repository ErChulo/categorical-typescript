const u=5,e="M20.L1",p="M20",t={en:"Give each event to its own function",es:"Da cada evento a su propia función"},n=["C-CONDITIONAL-TYPES"],a={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},s={modules:["M19"],lessons:[]},o={minimum:"7.0.2",features:["conditional-types","generics","infer","mapped-types","union-types"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},i={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-TS-CONDITIONAL-TYPES",locator:"Conditional Types",supportedClaim:"A conditional type gives the first branch when the type on the left of extends is assignable to the type on the right."},{sourceId:"SRC-TS-DISTRIBUTIVE",locator:"Distributive Conditional Types",supportedClaim:"A conditional type on a generic type becomes distributive when it receives a union type."}],adaptationDescription:"Conditional types and distribution come from the TypeScript handbook. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},r=[{en:"Read `S extends T ? X : Y` as a question about two types.",es:"Leer `S extends T ? X : Y` como una pregunta sobre dos tipos."},{en:"Select one member of a union with a distributive conditional type.",es:"Elegir un miembro de una unión con un tipo condicional distributivo."},{en:"Take a part of a type with `infer`.",es:"Tomar una parte de un tipo con `infer`."}],l=[{heading:{en:"Join, raise, leave",es:"Alta, aumento, baja"},paragraphs:[{en:"Think of the working life of a person as a line of events. Each event changes the numbers of the office in its own way.",es:"Piensa en la vida laboral de una persona como una línea de eventos. Cada evento cambia los números de la oficina a su manera."},{en:'The rule (fictional): "The office receives events. A join event has the salary. A raise event has the amount of the raise. A leave event has the day. Calculate the number of active members and the sum of their salaries. Each raise adds its amount to the sum. Each leave event also has the last salary, and it leaves the sum."',es:"La regla (ficticia): «La oficina recibe eventos. Un evento join tiene el salario. Un evento raise tiene el importe del aumento. Un evento leave tiene el día. Calcula el número de miembros activos y la suma de sus salarios. Cada aumento suma su importe a la suma. Cada evento leave tiene además el último salario, y este sale de la suma»."},{en:"There are three kinds of event, and each kind has its own calculation.",es:"Hay tres clases de evento, y cada clase tiene su propio cálculo."}]},{heading:{en:"Start with a `switch`",es:"Empieza con un `switch`"},paragraphs:[{en:"The simple solution is a `switch` on the tag, as in module 11. The compiler narrows the event in each case. For three short cases this is the best solution.",es:"La solución simple es un `switch` sobre la etiqueta, como en el módulo 11. El compilador estrecha el evento en cada caso. Con tres casos cortos es la mejor solución."},{en:"Later each calculation is long, and you want a separate function with a test of its own. Each function then needs the type of one event. You can write a name for each type by hand, or you can ask the union for it.",es:"Más tarde cada cálculo es largo, y quieres una función separada con su propia prueba. Entonces cada función necesita el tipo de un evento. Puedes escribir a mano un nombre para cada tipo, o puedes pedirlo a la unión."}],predict:{question:{en:"The state has 1 active member and salaries of 300000. A raise event of 10000 arrives. What is the new state?",es:"El estado tiene 1 miembro activo y salarios de 300000. Llega un evento de aumento de 10000. ¿Cuál es el estado nuevo?"},options:[{text:{en:"1 active member and 310000",es:"1 miembro activo y 310000"},correct:!0,feedback:{en:"A raise changes the sum. The number of members stays the same.",es:"Un aumento cambia la suma. El número de miembros queda igual."}},{text:{en:"2 active members and 310000",es:"2 miembros activos y 310000"},correct:!1,feedback:{en:"Only a join event adds a member. A raise is for a member who is already active.",es:"Solo un evento de alta añade un miembro. Un aumento es para un miembro que ya está activo."}}]}},{heading:{en:"Conditional types",es:"Tipos condicionales"},paragraphs:[{en:"`S extends T ? X : Y` asks: is `S` assignable to `T`? If yes, the result is `X`. If no, it is `Y`. It is the `? :` of values, but in a type.",es:"`S extends T ? X : Y` pregunta: ¿es `S` asignable a `T`? Si la respuesta es sí, el resultado es `X`. Si es no, es `Y`. Es el `? :` de los valores, pero en un tipo."},{en:"`EventOf<E, K>` is `E extends { readonly kind: K } ? E : never`. When `E` is a union, the compiler asks the question for each member and joins the answers. This is distribution. The members that do not agree give `never`, the empty set, so they go out of the union. One event is left.",es:"`EventOf<E, K>` es `E extends { readonly kind: K } ? E : never`. Cuando `E` es una unión, el compilador hace la pregunta para cada miembro y une las respuestas. Esto es la distribución. Los miembros que no concuerdan dan `never`, el conjunto vacío, así que salen de la unión. Queda un evento."},{en:"Distribution occurs only when the question starts with a type variable alone. `[E] extends [T]` asks one question about the full union.",es:"La distribución ocurre solo cuando la pregunta empieza con una variable de tipo sola. `[E] extends [T]` hace una sola pregunta sobre la unión completa."},{en:"`infer` gives a name to a part of the type. `H extends (state: State, event: infer E) => State ? E : never` gives the type of the event that a function receives.",es:"`infer` da un nombre a una parte del tipo. `H extends (state: State, event: infer E) => State ? E : never` da el tipo del evento que recibe una función."}],figure:{caption:{en:"`EventOf<OfficeEvent, 'raise'>` asks each event the same question: is your `kind` `'raise'`? Each answer is a type, and the compiler joins the three answers.",es:"`EventOf<OfficeEvent, 'raise'>` hace a cada evento la misma pregunta: ¿es tu `kind` `'raise'`? Cada respuesta es un tipo, y el compilador une las tres respuestas."},diagram:{schemaVersion:1,kind:"directed-graph",id:"distribution",title:"One question for each member of the union",objects:[{id:"a",label:"kind: 'join'"},{id:"x",label:"never"},{id:"b",label:"kind: 'raise'"},{id:"y",label:"kind: 'raise'"},{id:"c",label:"kind: 'leave'"},{id:"z",label:"never"}],arrows:[{id:"f",label:"false",from:"a",to:"x"},{id:"g",label:"true",from:"b",to:"y"},{id:"h",label:"false",from:"c",to:"z"}],equations:[],layout:{nodes:[{id:"a",x:0,y:0},{id:"x",x:1,y:0},{id:"b",x:0,y:1},{id:"y",x:1,y:1},{id:"c",x:0,y:2},{id:"z",x:1,y:2}]}},check:{question:{en:"Which type is the union of the three answers?",es:"¿Qué tipo es la unión de las tres respuestas?"},options:[{text:{en:"The raise event",es:"El evento de aumento"},correct:!0,feedback:{en:"`never` is the empty set, so it adds nothing to a union.",es:"`never` es el conjunto vacío, así que no añade nada a una unión."}},{text:{en:"`never`",es:"`never`"},correct:!1,feedback:{en:"Two answers are `never`, but a union keeps each member of its parts. The raise event is left.",es:"Dos respuestas son `never`, pero una unión conserva cada miembro de sus partes. Queda el evento de aumento."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that the table has one function for each kind and that each function reads only the fields of its event. In `step`, the compiler does not see that the function and the event have the same kind. So `step` has one assertion.",es:"El compilador comprueba que la tabla tenga una función para cada clase y que cada función lea solo los campos de su evento. En `step`, el compilador no ve que la función y el evento son de la misma clase. Por eso `step` tiene una aserción."},{en:"The tests sample each kind and a list with the three kinds. They compare the table with the `switch`.",es:"Las pruebas muestrean cada clase y una lista con las tres clases. Comparan la tabla con el `switch`."},{en:"The proof of the assertion has one step. The type `Handlers` puts at key `K` a function for the events of kind `K`. The code reads the table at `event.kind`. So the function receives an event of its own kind, for each event.",es:"La demostración de la aserción tiene un paso. El tipo `Handlers` pone en la clave `K` una función para los eventos de la clase `K`. El código lee la tabla en `event.kind`. Por eso la función recibe un evento de su propia clase, con cualquier evento."}],evidence:["compiler","tests","proof"]}],c={intro:{en:"Continue in pension-lab. Compare a switch with a table of functions.",es:"Continúa en pension-lab. Compara un switch con una tabla de funciones."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/event-simple.ts
export type OfficeEvent =
  | { readonly kind: 'join'; readonly salary: number }
  | { readonly kind: 'raise'; readonly amount: number }
  | { readonly kind: 'leave'; readonly day: number; readonly salary: number };

export interface State {
  readonly active: number;
  readonly salaries: number;
}

export function simpleStep(state: State, event: OfficeEvent): State {
  switch (event.kind) {
    case 'join':
      return { active: state.active + 1, salaries: state.salaries + event.salary };
    case 'raise':
      return { ...state, salaries: state.salaries + event.amount };
    case 'leave':
      return { active: state.active - 1, salaries: state.salaries - event.salary };
  }
}
`,language:"typescript",kind:"code",comment:{en:"The three calculations are in one function.",es:"Los tres cálculos están en una función."}},{text:`// src/event.ts
import type { OfficeEvent, State } from './event-simple.js';

export type EventOf<E, K> = E extends { readonly kind: K } ? E : never;

export type Handlers = {
  readonly [K in OfficeEvent['kind']]: (state: State, event: EventOf<OfficeEvent, K>) => State;
};

export const handlers: Handlers = {
  join: (state, event) => ({
    active: state.active + 1,
    salaries: state.salaries + event.salary,
  }),
  raise: (state, event) => ({ ...state, salaries: state.salaries + event.amount }),
  leave: (state, event) => ({
    active: state.active - 1,
    salaries: state.salaries - event.salary,
  }),
};

export function step(state: State, event: OfficeEvent): State {
  const handler = handlers[event.kind] as (state: State, event: OfficeEvent) => State;
  return handler(state, event);
}
`,language:"typescript",kind:"code",comment:{en:"Each function knows the fields of its own event.",es:"Cada función conoce los campos de su propio evento."}},{text:`// src/event-checks.ts
import type { OfficeEvent, State } from './event-simple.js';
import type { EventOf, Handlers } from './event.js';

export const raise: EventOf<OfficeEvent, 'raise'> = { kind: 'raise', amount: 10000 };
// @ts-expect-error a raise event has no day.
export const wrongRaise: EventOf<OfficeEvent, 'raise'> = { kind: 'raise', day: 3 };

// @ts-expect-error the table needs a function for leave.
export const twoHandlers: Handlers = { join: (state) => state, raise: (state) => state };

type EventIn<H> = H extends (state: State, event: infer E) => State ? E : never;
export const joinEvent: EventIn<Handlers['join']> = { kind: 'join', salary: 300000 };

// One question for each member, and one question for the full union.
type Each<E> = E extends { readonly salary: number } ? 'yes' : 'no';
type Whole<E> = [E] extends [{ readonly salary: number }] ? 'yes' : 'no';
export const each: readonly Each<OfficeEvent>[] = ['yes', 'no'];
// @ts-expect-error not all the events have a salary, so the only answer is no.
export const whole: Whole<OfficeEvent> = 'yes';
`,language:"typescript",kind:"code",comment:{en:"The three marked lines are expected errors.",es:"Las tres líneas marcadas son errores esperados."}},{text:`// test/event.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleStep } from '../dist/event-simple.js';
import { handlers, step } from '../dist/event.js';

const start = { active: 1, salaries: 300000 };
const events = [
  { kind: 'join', salary: 250000 },
  { kind: 'raise', amount: 10000 },
  { kind: 'leave', day: 40, salary: 250000 },
];

test('each function has its own test', () => {
  assert.deepEqual(handlers.join(start, events[0]), { active: 2, salaries: 550000 });
  assert.deepEqual(handlers.raise(start, events[1]), { active: 1, salaries: 310000 });
  assert.deepEqual(handlers.leave(start, events[2]), { active: 0, salaries: 50000 });
});

test('the table agrees with the switch', () => {
  for (const event of events) assert.deepEqual(step(start, event), simpleStep(start, event));
});

test('a list of events is a fold', () => {
  const empty = { active: 0, salaries: 0 };
  assert.deepEqual(events.reduce(step, empty), { active: 0, salaries: 10000 });
  assert.deepEqual([].reduce(step, empty), empty);
});
`,language:"javascript",kind:"code",comment:{en:"The last test starts with no members.",es:"La última prueba empieza sin miembros."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/event.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 3 tests pass.",es:"Ejecuta las pruebas. Pasan 3 pruebas."}}],notes:[]},d=[{id:"M20.L1.P1",question:{en:"Calculate `EventOf<OfficeEvent, 'join' | 'leave'>`. Do one question for each member of the union.",es:"Calcula `EventOf<OfficeEvent, 'join' | 'leave'>`. Haz una pregunta para cada miembro de la unión."},answer:{en:"The join event is assignable to `{ kind: 'join' | 'leave' }`, so it stays. The raise event gives `never`. The leave event stays. The result is the union of the join event and the leave event.",es:"El evento join es asignable a `{ kind: 'join' | 'leave' }`, así que se queda. El evento raise da `never`. El evento leave se queda. El resultado es la unión del evento join y el evento leave."}},{id:"M20.L1.P2",question:{en:"In the last test, the sum of the salaries is 10000 and there are 0 active members. Is this an error of the code, of the data or of the rule?",es:"En la última prueba, la suma de los salarios es 10000 y hay 0 miembros activos. ¿Es un error del código, de los datos o de la regla?"},answer:{en:"It is an error of the data. The leave event must have the last salary, and this is 260000 after the raise. The code follows the rule for each event. The types cannot find this error, because it is about two events together.",es:"Es un error de los datos. El evento leave debe tener el último salario, y este es 260000 después del aumento. El código cumple la regla en cada evento. Los tipos no pueden encontrar este error, porque trata de dos eventos juntos."}},{id:"M20.L1.P3",question:{en:'New fictional rule: "A return event has a day and a salary, and the member is active again." Which errors does the compiler report after you add the event to the union only?',es:"Regla ficticia nueva: «Un evento return tiene un día y un salario, y el miembro está activo otra vez». ¿De qué errores informa el compilador después de añadir el evento solo a la unión?"},answer:{en:"The table `handlers` reports TS2741, because the function for `return` is missing. `simpleStep` reports TS2366, because one case has no return value. Add the function `(state, event) => ({ active: state.active + 1, salaries: state.salaries + event.salary })` and one test of its own.",es:"La tabla `handlers` informa de TS2741, porque falta la función de `return`. `simpleStep` informa de TS2366, porque un caso no tiene valor de retorno. Añade la función `(state, event) => ({ active: state.active + 1, salaries: state.salaries + event.salary })` y su propia prueba."}}],h={schemaVersion:5,id:e,moduleId:"M20",title:t,concepts:n,instructionalContract:a,prerequisites:s,version:o,provenance:i,objectives:r,sections:l,example:c,practice:d};export{n as concepts,h as default,c as example,e as id,a as instructionalContract,p as moduleId,r as objectives,d as practice,s as prerequisites,i as provenance,u as schemaVersion,l as sections,t as title,o as version};
//# sourceMappingURL=m20.l1-D6kpT0Ma.js.map
