const p=5,e="M38.L1",d="M38",n={en:"Show a failure in the type",es:"Muestra un fallo en el tipo"},t=["C-OPTION-RESULT"],o={IC01:{status:"present",evidence:"sections.0 states a fictional pension rule in prose"},IC02:{status:"present",evidence:"prerequisites"},IC03:{status:"present",evidence:"sections.1 shows the simple solution before the abstraction in sections.2"},IC04:{status:"present",evidence:"sections.2 gives the definition"},IC05:{status:"present",evidence:"sections.2 explains each symbol and new term"},IC06:{status:"planned"},IC07:{status:"present",evidence:"example.steps TypeScript"},IC08:{status:"present",evidence:"sections and example.steps explain the syntax"},IC09:{status:"present",evidence:"example.steps"},IC10:{status:"present",evidence:"the files show an expected compiler error or a failing counterexample"},IC11:{status:"present",evidence:"sections.3 separates what the compiler checks, what tests sample and what a proof shows"},IC12:{status:"present",evidence:"example.steps"},IC13:{status:"present",evidence:"practice"},IC14:{status:"present",evidence:"example.steps gives the compile and test commands and the number of tests"},IC15:{status:"present",evidence:"sections.0 or sections.3 connects the other lessons"},IC16:{status:"present",evidence:"provenance.sourceRefs"}},a={modules:["M37"],lessons:[]},r={minimum:"7.0.2",features:["discriminated-unions","generics","unknown"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},s={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-RESULT-TYPE",locator:"Result type",supportedClaim:"A result type holds a returned value or an error, with no exception."},{sourceId:"SRC-WIKI-OPTION-TYPE",locator:"Option type",supportedClaim:"An option type holds an optional value."},{sourceId:"SRC-MDN-ERROR",locator:"Description",supportedClaim:"An Error object is thrown when a runtime error occurs."}],adaptationDescription:"The definitions of an option type and a result type come from two encyclopedia articles. The description of Error comes from MDN. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},i=[{en:"Select a missing value, a result or an exception.",es:"Elegir un valor que falta, un resultado o una excepción."},{en:"Change an exception into a value at one place.",es:"Convertir una excepción en un valor en un solo lugar."},{en:"Join steps that have different errors.",es:"Unir pasos que tienen errores distintos."}],c=[{heading:{en:"What went wrong, exactly?",es:"¿Qué salió mal exactamente?"},paragraphs:[{en:'"An error occurred" helps nobody. The member needs to know which error, so that they can correct it.',es:"«Ocurrió un error» no ayuda a nadie. El miembro necesita saber qué error ocurrió para poder corregirlo."},{en:'The rule (fictional): "The office receives a text in JSON with a plan and a salary. Find the rate of the plan and calculate the contribution. If the text is not correct JSON, or if a field is wrong, or if the plan is unknown, tell the member which of these three problems occurred."',es:"La regla (ficticia): «La oficina recibe un texto en JSON con un plan y un salario. Encuentra la tasa del plan y calcula la contribución. Si el texto no es JSON correcto, o si un campo es incorrecto, o si el plan es desconocido, di al miembro cuál de estos tres problemas ocurrió»."},{en:"All three problems are normal. A person makes them each day, so the rule says what to do.",es:"Los tres problemas son normales. Una persona los comete cada día, así que la regla dice qué hacer."}]},{heading:{en:"Throw and catch",es:"Lanza y captura"},paragraphs:[{en:"The simple solution throws an `Error` for a text that is not JSON and for an unknown plan, and one `try` around the program catches it. It does not find each wrong field. For a small script that must stop at the first problem, this is good.",es:"La solución simple lanza un `Error` con un texto que no es JSON y con un plan desconocido, y un `try` alrededor del programa lo captura. No encuentra todos los campos incorrectos. En un programa pequeño que debe parar en el primer problema, está bien."},{en:"The type of the function is `(text: string) => number`. It does not say that the function can fail. The caller can forget the `try`, and the compiler says nothing. In the `catch` you have only a message as text.",es:"El tipo de la función es `(text: string) => number`. No dice que la función puede fallar. Quien la llama puede olvidar el `try`, y el compilador no dice nada. En el `catch` tienes solo un mensaje como texto."}],predict:{question:{en:'A member writes the salary in quotation marks: `{"plan":"plus","salary":"200"}`. What does `simpleContribution` do?',es:'Un miembro escribe el salario entre comillas: `{"plan":"plus","salary":"200"}`. ¿Qué hace `simpleContribution`?'},options:[{text:{en:"It throws an exception.",es:"Lanza una excepción."},correct:!1,feedback:{en:"The text is correct JSON and the plan is known, so nothing throws.",es:"El texto es JSON correcto y el plan es conocido, así que nada lanza una excepción."}},{text:{en:"It gives `16`.",es:"Da `16`."},correct:!0,feedback:{en:"JavaScript changes the text to a number in the multiplication. The wrong field passes, and nobody sees it.",es:"JavaScript convierte el texto en un número en la multiplicación. El campo incorrecto pasa, y nadie lo ve."}},{text:{en:"It gives `NaN`.",es:"Da `NaN`."},correct:!1,feedback:{en:'This occurs for a text that is not a number, such as `"two"`.',es:'Esto ocurre con un texto que no es un número, como `"two"`.'}}]}},{heading:{en:"Three ways to say no",es:"Tres formas de decir que no"},paragraphs:[{en:"Use an option when there is only one reason: `rates.get(plan)` gives the rate or `undefined`. Use a result when the caller needs the reason: `Outcome<E, A>` holds an error `E` or a value `A`. Use an exception when the program itself is wrong and cannot continue.",es:"Usa una opción cuando hay solo un motivo: `rates.get(plan)` da la tasa o `undefined`. Usa un resultado cuando quien llama necesita el motivo: `Outcome<E, A>` tiene un error `E` o un valor `A`. Usa una excepción cuando el propio programa es incorrecto y no puede continuar."},{en:"`JSON.parse` throws. `attempt` calls it at one place and changes the exception into a value. After this place, no function throws for a wrong text.",es:"`JSON.parse` lanza una excepción. `attempt` la llama en un solo lugar y convierte la excepción en un valor. Después de este lugar, ninguna función lanza una excepción por un texto incorrecto."},{en:"Each step has its own error type. `then` joins them: the error type of the full calculation is the union `E | F`. You know the operation from module 26. Only the union is new.",es:"Cada paso tiene su propio tipo de error. `then` los une: el tipo de error del cálculo completo es la unión `E | F`. Conoces la operación del módulo 26. Solo la unión es nueva."}],figure:{caption:{en:"A correct text goes down through the three steps. Each step has one exit with its own reason. After an exit, `then` does not call the next step.",es:"Un texto correcto baja por los tres pasos. Cada paso tiene una salida con su propio motivo. Después de una salida, `then` no llama al paso siguiente."},diagram:{schemaVersion:1,kind:"directed-graph",id:"three-exits",title:"One way down, three exits",objects:[{id:"t",label:"string"},{id:"u",label:"unknown"},{id:"i",label:"Input"},{id:"n",label:"number"},{id:"x",label:"'not-json'"},{id:"y",label:"'wrong-field'"},{id:"z",label:"'unknown-plan'"}],arrows:[{id:"f",label:"attempt",from:"t",to:"u"},{id:"g",label:"check",from:"u",to:"i"},{id:"h",label:"contribution",from:"i",to:"n"},{id:"p",label:"error",from:"t",to:"x"},{id:"q",label:"error",from:"u",to:"y"},{id:"r",label:"error",from:"i",to:"z"}],equations:[],layout:{nodes:[{id:"t",x:0,y:0},{id:"u",x:0,y:1},{id:"i",x:0,y:2},{id:"n",x:0,y:3},{id:"x",x:1,y:0},{id:"y",x:1,y:1},{id:"z",x:1,y:2}]}},check:{question:{en:"A text has two mistakes: the plan is `gold`, and the salary is a text. Which reason does the member get?",es:"Un texto tiene dos errores: el plan es `gold`, y el salario es un texto. ¿Qué motivo recibe el miembro?"},options:[{text:{en:"`'wrong-field'`",es:"`'wrong-field'`"},correct:!0,feedback:{en:"`check` comes before `contribution`, and the first exit ends the calculation. To get the two reasons, you need the applicative of module 25.",es:"`check` va antes que `contribution`, y la primera salida termina el cálculo. Para recibir los dos motivos, necesitas el aplicativo del módulo 25."}},{text:{en:"`'unknown-plan'`",es:"`'unknown-plan'`"},correct:!1,feedback:{en:"The program looks at the plan name only in the last step. It does not get there.",es:"El programa mira el nombre del plan solo en el último paso. No llega allí."}},{text:{en:"The two reasons",es:"Los dos motivos"},correct:!1,feedback:{en:"An `Outcome` holds one error. The steps go in order.",es:"Un `Outcome` contiene un solo error. Los pasos van en orden."}}]}}},{heading:{en:"What each check shows",es:"Qué muestra cada comprobación"},paragraphs:[{en:"The compiler checks that the caller looks at the tag before the value, and that `explain` handles each error. It does not know which functions throw. So a call of `JSON.parse` outside `attempt` compiles.",es:"El compilador comprueba que quien llama mire la etiqueta antes del valor, y que `explain` trate cada error. No sabe qué funciones lanzan excepciones. Por eso una llamada a `JSON.parse` fuera de `attempt` compila."},{en:"The tests sample one text for each problem and one correct text, and compare the number with the simple solution.",es:"Las pruebas muestrean un texto para cada problema y un texto correcto, y comparan el número con la solución simple."},{en:"A proof that a wrong text cannot stop the program: only `JSON.parse` can throw here, and it is inside the `try` of `attempt`. The checks after it only read values and compare them. This argument reads the code, and a new call can make it false.",es:"Una demostración de que un texto incorrecto no puede parar el programa: aquí solo `JSON.parse` puede lanzar una excepción, y está dentro del `try` de `attempt`. Las comprobaciones posteriores solo leen valores y los comparan. Este argumento lee el código, y una llamada nueva puede hacerlo falso."}],evidence:["compiler","tests","proof"]}],l={intro:{en:"Continue in pension-lab. Compare exceptions with a result that has the reason.",es:"Continúa en pension-lab. Compara las excepciones con un resultado que tiene el motivo."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Enters the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/outcome-simple.ts
export const rates: ReadonlyMap<string, number> = new Map([
  ['basic', 5],
  ['plus', 8],
]);

export function simpleContribution(text: string): number {
  const data = JSON.parse(text);
  const rate = rates.get(data.plan);
  if (rate === undefined) throw new Error('unknown plan');
  return Math.floor((data.salary * rate) / 100);
}
`,language:"typescript",kind:"code",comment:{en:"`JSON.parse` gives `any`, so the compiler checks nothing about `data`.",es:"`JSON.parse` da `any`, así que el compilador no comprueba nada sobre `data`."}},{text:`// src/outcome.ts
import { rates } from './outcome-simple.js';

export type Outcome<E, A> =
  | { readonly tag: 'error'; readonly error: E }
  | { readonly tag: 'ok'; readonly value: A };
const ok = <A>(value: A): Outcome<never, A> => ({ tag: 'ok', value });
const error = <E>(reason: E): Outcome<E, never> => ({ tag: 'error', error: reason });

export const then = <E, F, A, B>(
  outcome: Outcome<E, A>,
  next: (value: A) => Outcome<F, B>,
): Outcome<E | F, B> => (outcome.tag === 'ok' ? next(outcome.value) : outcome);

export function attempt<A>(run: () => A): Outcome<'not-json', A> {
  try {
    return ok(run());
  } catch {
    return error('not-json');
  }
}

export interface Input {
  readonly plan: string;
  readonly salary: number;
}
export function check(data: unknown): Outcome<'wrong-field', Input> {
  if (typeof data !== 'object' || data === null) return error('wrong-field');
  if (!('plan' in data) || typeof data.plan !== 'string') return error('wrong-field');
  if (!('salary' in data) || typeof data.salary !== 'number') return error('wrong-field');
  if (!Number.isSafeInteger(data.salary) || data.salary < 0) return error('wrong-field');
  return ok({ plan: data.plan, salary: data.salary });
}

export function contribution({ plan, salary }: Input): Outcome<'unknown-plan', number> {
  const rate = rates.get(plan);
  return rate === undefined ? error('unknown-plan') : ok(Math.floor((salary * rate) / 100));
}

export const contributionOf = (text: string) =>
  then(then(attempt((): unknown => JSON.parse(text)), check), contribution);

export function explain(reason: 'not-json' | 'wrong-field' | 'unknown-plan'): string {
  switch (reason) {
    case 'not-json':
      return 'The text is not JSON.';
    case 'wrong-field':
      return 'The plan or the salary is wrong.';
    case 'unknown-plan':
      return 'The plan is unknown.';
  }
}
`,language:"typescript",kind:"code",comment:{en:"`attempt` receives a function, so that the call occurs inside the `try`. `catch` with no name ignores the exception value.",es:"`attempt` recibe una función, para que la llamada ocurra dentro del `try`. `catch` sin nombre ignora el valor de la excepción."}},{text:`// src/outcome-checks.ts
import { contributionOf, explain, type Input } from './outcome.js';

// @ts-expect-error the calculation can fail.
export const direct = (text: string): number => contributionOf(text);

// @ts-expect-error there is no error with this name.
export const unknownReason = () => explain('no-money');

// The compiler does not see that this call can throw.
export const throws = (text: string): Input => JSON.parse(text);
`,language:"typescript",kind:"code",comment:{en:"The two marked lines are expected errors. The last function compiles, and it can throw.",es:"Las dos líneas marcadas son errores esperados. La última función compila, y puede lanzar una excepción."}},{text:`// test/outcome.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleContribution } from '../dist/outcome-simple.js';
import { contributionOf } from '../dist/outcome.js';
import { throws } from '../dist/outcome-checks.js';

const good = '{"plan":"plus","salary":200000}';

test('a correct text gives the same number as the simple solution', () => {
  assert.deepEqual(contributionOf(good), { tag: 'ok', value: 16000 });
  assert.equal(simpleContribution(good), 16000);
});

test('each problem has its own reason', () => {
  const reason = (text) => contributionOf(text).error;
  assert.equal(reason('{plan'), 'not-json');
  assert.equal(reason('null'), 'wrong-field');
  assert.equal(reason('{"plan":"plus","salary":"200"}'), 'wrong-field');
  assert.equal(reason('{"plan":"gold","salary":200}'), 'unknown-plan');
});

test('the simple solution accepts a text as a salary', () => {
  assert.equal(simpleContribution('{"plan":"plus","salary":"200"}'), 16);
});

test('a function with a normal type can throw', () => {
  assert.throws(() => throws('{plan'));
});
`,language:"javascript",kind:"code",comment:{en:"`assert.throws` passes when the function throws an exception.",es:"`assert.throws` pasa cuando la función lanza una excepción."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes dist. A clean run prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe dist. Una ejecución limpia no muestra nada y termina con código 0."}},{text:"node --test test/outcome.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},u=[{id:"M38.L1.P1",question:{en:"Select an option, a result or an exception. (a) Find a member by id in a table. (b) Check a form with four possible problems. (c) A case that the program can never reach.",es:"Elige una opción, un resultado o una excepción. (a) Encontrar un miembro por su identificador en una tabla. (b) Comprobar un formulario con cuatro problemas posibles. (c) Un caso al que el programa no puede llegar nunca."},answer:{en:"(a) An option: there is only one reason, the member is not in the table. (b) A result: the person needs the reason. (c) An exception: if it occurs, the program is wrong, and nobody can correct the input.",es:"(a) Una opción: hay solo un motivo, el miembro no está en la tabla. (b) Un resultado: la persona necesita el motivo. (c) Una excepción: si ocurre, el programa es incorrecto, y nadie puede corregir la entrada."}},{id:"M38.L1.P2",question:{en:"What is the type of the error in `then(attempt((): unknown => JSON.parse(text)), check)`? How does it change with `contribution`?",es:"¿Cuál es el tipo del error en `then(attempt((): unknown => JSON.parse(text)), check)`? ¿Cómo cambia con `contribution`?"},answer:{en:"It is `'not-json' | 'wrong-field'`. With `contribution` it is `'not-json' | 'wrong-field' | 'unknown-plan'`. The union collects the errors of all the steps.",es:"Es `'not-json' | 'wrong-field'`. Con `contribution` es `'not-json' | 'wrong-field' | 'unknown-plan'`. La unión reúne los errores de todos los pasos."}},{id:"M38.L1.P3",question:{en:'New fictional rule: "The contribution must not be more than 10000 cents. If it is, tell the member." Which code do you add? Which existing test fails?',es:"Regla ficticia nueva: «La contribución no debe ser mayor que 10000 céntimos. Si lo es, dilo al miembro». ¿Qué código añades? ¿Qué prueba existente falla?"},answer:{en:"Add the step `const limit = (cents: number): Outcome<'too-much', number> => (cents > 10000 ? error('too-much') : ok(cents))`, and write `then(…, limit)` around the calculation. Add `'too-much'` to the type and the `switch` of `explain`. The first test fails, because 16000 is more than the limit. Use a salary of 100000 there, which gives 8000.",es:"Añade el paso `const limit = (cents: number): Outcome<'too-much', number> => (cents > 10000 ? error('too-much') : ok(cents))` y escribe `then(…, limit)` alrededor del cálculo. Añade `'too-much'` al tipo y al `switch` de `explain`. La primera prueba falla, porque 16000 es más que el límite. Usa ahí un salario de 100000, que da 8000."}}],m={schemaVersion:5,id:e,moduleId:"M38",title:n,concepts:t,instructionalContract:o,prerequisites:a,version:r,provenance:s,objectives:i,sections:c,example:l,practice:u};export{t as concepts,m as default,l as example,e as id,o as instructionalContract,d as moduleId,i as objectives,u as practice,a as prerequisites,s as provenance,p as schemaVersion,c as sections,n as title,r as version};
//# sourceMappingURL=m38.l1-BI1M7Qo-.js.map
