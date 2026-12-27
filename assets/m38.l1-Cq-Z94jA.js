const c=6,e="M38.L1",d="M38",o={en:"Show a failure in the type",es:"Muestra un fallo en el tipo"},t=["C-OPTION-RESULT"],n={modules:["M37"],lessons:[]},a={minimum:"7.0.2",features:["discriminated-unions","generics","unknown"],compilerOptions:["strict"],runtime:{node:">=22.11.0",browser:"ES2022"},compatibility:"compatible",deprecations:[]},r={status:"pending",classification:["EX-003","EX-004"],origin:"mathematical-or-domain-adaptation",domain:"pensions",sourceRefs:[{sourceId:"SRC-WIKI-RESULT-TYPE",locator:"Result type",supportedClaim:"A result type holds a returned value or an error, with no exception."},{sourceId:"SRC-WIKI-OPTION-TYPE",locator:"Option type",supportedClaim:"An option type holds an optional value."},{sourceId:"SRC-MDN-ERROR",locator:"Description",supportedClaim:"An Error object is thrown when a runtime error occurs."}],adaptationDescription:"The definitions of an option type and a result type come from two encyclopedia articles. The description of Error comes from MDN. The rule, the data and the code are fictional and agent-written for this course.",reviewStatus:"draft"},s=[{en:'Choose between "nothing", a result with a reason, and an exception.',es:"Elegir entre «nada», un resultado con motivo y una excepción."},{en:"Catch an exception in just one place, and make a value of it.",es:"Atrapar una excepción en un solo sitio y convertirla en un valor."},{en:"Put steps together that can each go wrong in their own way.",es:"Juntar pasos que pueden fallar cada uno a su manera."}],i=JSON.parse('[{"heading":{"en":"What went wrong, exactly?","es":"¿Qué salió mal exactamente?"},"paragraphs":[{"en":"\\"An error occurred.\\" Thank you, that\'s a great help. Which one? Was it me? Can I do something about it? Everybody has cursed at a message like that.","es":"«Se ha producido un error». Gracias, es de gran ayuda. ¿Cuál? ¿He sido yo? ¿Puedo hacer algo? Todo el mundo ha maldecido alguna vez un mensaje así."},{"en":"The rule (fictional): \\"The office receives a text in JSON with a plan and a salary. Find the rate of the plan and calculate the contribution. If the text is not correct JSON, or if a field is wrong, or if the plan is unknown, tell the member which of these three problems occurred.\\"","es":"La regla (ficticia): «La oficina recibe un texto en JSON con un plan y un salario. Busca la tasa del plan y calcula la aportación. Si el texto no es JSON correcto, o si un campo está mal, o si el plan es desconocido, dile al miembro cuál de estos tres problemas ha ocurrido»."},{"en":"(JSON is a common way of writing data down as text.) None of these three is a disaster. People make typing errors every day. So they aren\'t accidents. They belong to the rule just as much as the contribution does.","es":"(JSON es una forma habitual de escribir datos como texto). Ninguno de los tres es una catástrofe. La gente se equivoca al teclear todos los días. Así que no son accidentes. Forman parte de la regla tanto como la aportación."}]},{"heading":{"en":"Throw it up in the air","es":"Lánzalo al aire"},"paragraphs":[{"en":"You write the happy path, and if something goes wrong, you `throw` an `Error`. Somewhere further up, one `try` around the whole thing catches it. In a little script that should simply stop at the first problem, that\'s just right.","es":"Escribes el camino feliz y, si algo va mal, lanzas un `Error` con `throw`. Más arriba, en algún sitio, un `try` que lo rodea todo lo atrapa. En un pequeño script que debe pararse sin más ante el primer problema, es justo lo que hace falta."},{"en":"But look at the type: `(text: string) => number`. It promises you a number, and doesn\'t mention with a single word that sometimes none comes. Whoever calls the function may well forget the `try`, and the compiler won\'t remind them. And those who do remember find nothing in the `catch` but a message for humans. You\'d have to take the sentence apart to find out which of the three problems it was.","es":"Pero mira el tipo: `(text: string) => number`. Te promete un número y no dice ni una palabra de que a veces no llega ninguno. Quien llama a la función puede olvidar tranquilamente el `try`, y el compilador no se lo recordará. Y quien se acuerda no encuentra en el `catch` más que un mensaje para personas. Tendrías que desmontar la frase para saber cuál de los tres problemas era."}],"predict":{"question":{"en":"A member puts the salary in quotation marks: `{\\"plan\\":\\"plus\\",\\"salary\\":\\"200\\"}`. What does `simpleContribution` do with it?","es":"Un miembro pone el salario entre comillas: `{\\"plan\\":\\"plus\\",\\"salary\\":\\"200\\"}`. ¿Qué hace con eso `simpleContribution`?"},"options":[{"text":{"en":"It throws an exception.","es":"Lanza una excepción."},"correct":false,"feedback":{"en":"It would be good if it did. But that\'s correct JSON, and the plan exists, so nothing has a reason to throw.","es":"Ojalá. Pero es JSON correcto, y el plan existe, así que nada tiene motivo para lanzar nada."}},{"text":{"en":"It gives `16`.","es":"Da `16`."},"correct":true,"feedback":{"en":"Right. When it multiplies, JavaScript quietly makes a number out of the text. The wrong field slips through, and nobody finds out.","es":"Eso es. Al multiplicar, JavaScript convierte el texto en número sin decir nada. El campo equivocado se cuela, y nadie se entera."}},{"text":{"en":"It gives `NaN`.","es":"Da `NaN`."},"correct":false,"feedback":{"en":"You\'d get that for a text that can\'t be read as a number, such as `\\"two\\"`.","es":"Eso saldría con un texto que no se puede leer como número, por ejemplo `\\"two\\"`."}}]}},{"heading":{"en":"Three ways of saying no","es":"Tres maneras de decir que no"},"paragraphs":[{"en":"If there\'s only one possible reason, \\"nothing\\" is enough. `rates.get(plan)` gives you the rate or `undefined`, and everybody knows why. That\'s an option. If there are several reasons, and somebody needs to know which, you hand the reason over as well: `Outcome<E, A>` is either an error `E` or a value `A`. That\'s a **result**. And an exception? Keep that for the case that the program itself is broken, and that going on makes no sense.","es":"Si solo hay un motivo posible, basta con «nada». `rates.get(plan)` te da la tasa o `undefined`, y todo el mundo sabe por qué. Eso es una opción. Si hay varios motivos y alguien necesita saber cuál, entregas también el motivo: `Outcome<E, A>` es o un error `E` o un valor `A`. Eso es un **resultado**. ¿Y una excepción? Guárdala para cuando el propio programa está roto y no tiene sentido seguir."},{"en":"Unfortunately, not everybody sticks to that. `JSON.parse` throws if somebody forgets a comma. So let\'s build a little fence around it: `attempt` calls it, catches whatever comes flying, and makes a value of it. From there on, nothing flies any more.","es":"Por desgracia, no todo el mundo se atiene a eso. `JSON.parse` lanza una excepción si alguien olvida una coma. Así que pongamos una pequeña valla alrededor: `attempt` la llama, atrapa lo que venga volando y lo convierte en un valor. A partir de ahí ya no vuela nada."},{"en":"Now the steps. Each has its own way of going wrong: `\'not-json\'`, `\'wrong-field\'`, `\'unknown-plan\'`. `then` runs the next step if the last one went well, and otherwise hands the error on. You know that from module 26. What\'s new is the type of the error, `E | F`: whatever can go wrong in the first step, or in the second. So the list of all possible reasons puts itself together, and nobody has to keep it.","es":"Ahora los pasos. Cada uno tiene su manera de fallar: `\'not-json\'`, `\'wrong-field\'`, `\'unknown-plan\'`. `then` ejecuta el siguiente paso si el anterior fue bien y, si no, pasa el error adelante. Ya lo conoces del módulo 26. Lo nuevo es el tipo del error, `E | F`: lo que puede fallar en el primer paso o en el segundo. Así la lista de todos los motivos posibles se forma sola, y nadie tiene que llevarla."}],"figure":{"caption":{"en":"If all goes well, the text falls through all three steps. Each step has a side exit with a reason of its own. If you leave by one of them, the steps below never get to see you.","es":"Si todo va bien, el texto cae por los tres pasos. Cada paso tiene una salida lateral con su propio motivo. Si sales por una de ellas, los pasos de abajo no llegan a verte."},"diagram":{"schemaVersion":1,"kind":"directed-graph","id":"three-exits","title":"One way down, three exits","objects":[{"id":"t","label":"string"},{"id":"u","label":"unknown"},{"id":"i","label":"Input"},{"id":"n","label":"number"},{"id":"x","label":"\'not-json\'"},{"id":"y","label":"\'wrong-field\'"},{"id":"z","label":"\'unknown-plan\'"}],"arrows":[{"id":"f","label":"attempt","from":"t","to":"u"},{"id":"g","label":"check","from":"u","to":"i"},{"id":"h","label":"contribution","from":"i","to":"n"},{"id":"p","label":"error","from":"t","to":"x"},{"id":"q","label":"error","from":"u","to":"y"},{"id":"r","label":"error","from":"i","to":"z"}],"equations":[],"layout":{"nodes":[{"id":"t","x":0,"y":0},{"id":"u","x":0,"y":1},{"id":"i","x":0,"y":2},{"id":"n","x":0,"y":3},{"id":"x","x":1,"y":0},{"id":"y","x":1,"y":1},{"id":"z","x":1,"y":2}]}},"check":{"question":{"en":"One text with two mistakes: the plan is `gold`, and the salary is a text. Which reason does the member get to hear?","es":"Un texto con dos fallos: el plan es `gold`, y el salario es un texto. ¿Qué motivo le llega al miembro?"},"options":[{"text":{"en":"`\'wrong-field\'`","es":"`\'wrong-field\'`"},"correct":true,"feedback":{"en":"Right. `check` comes before `contribution`, and after the first exit it\'s over. If you want to hear all the reasons at once, you need the applicative from module 25.","es":"Eso es. `check` va antes que `contribution`, y después de la primera salida se acabó. Si quieres oír todos los motivos de una vez, necesitas el aplicativo del módulo 25."}},{"text":{"en":"`\'unknown-plan\'`","es":"`\'unknown-plan\'`"},"correct":false,"feedback":{"en":"It\'s only the last step that looks for the plan. We never get there.","es":"Solo el último paso busca el plan. Hasta ahí no llegamos."}},{"text":{"en":"Both of them","es":"Los dos"},"correct":false,"feedback":{"en":"There\'s only room for one error in an `Outcome`, and the steps go one after the other.","es":"En un `Outcome` solo cabe un error, y los pasos van uno detrás de otro."}}]}}},{"heading":{"en":"Is the fence closed?","es":"¿Está cerrada la valla?"},"paragraphs":[{"en":"The compiler makes sure that you ask for the tag before you take out the value, and that `explain` has something to say about every reason. But it has no idea which functions can throw. If somebody calls `JSON.parse` outside the fence, it compiles without a murmur.","es":"El compilador se asegura de que preguntes por la etiqueta antes de sacar el valor y de que `explain` tenga algo que decir de cada motivo. Pero no tiene ni idea de qué funciones pueden lanzar excepciones. Si alguien llama a `JSON.parse` fuera de la valla, compila sin rechistar."},{"en":"The tests have a text for each problem, and one that\'s fine, for which the old solution has to give the same number.","es":"Las pruebas tienen un texto para cada problema y uno que está bien, con el que la solución antigua tiene que dar el mismo número."},{"en":"Can a wrong text still bring down the program? Read the code and look for anything that could throw. There\'s only `JSON.parse`, and that\'s inside the `try`. All that comes afterwards just reads and compares. So no. But this holds for the code as it is today. If somebody adds a new call tomorrow, you have to read it again.","es":"¿Puede un texto equivocado tumbar todavía el programa? Lee el código y busca algo que pudiera lanzar una excepción. Solo está `JSON.parse`, y va dentro del `try`. Todo lo que viene después no hace más que leer y comparar. Así que no. Pero vale para el código tal como está hoy. Si mañana alguien añade una llamada nueva, tienes que volver a leerlo."}],"evidence":["compiler","tests","proof"]}]'),l={intro:{en:"In `pension-lab`, tell the member what's wrong, and not just that something is.",es:"En `pension-lab`, dile al miembro qué está mal, y no solo que algo lo está."},steps:[{text:"cd pension-lab",language:"bash",kind:"command",comment:{en:"Go into the project folder.",es:"Entra en la carpeta del proyecto."}},{text:`// src/outcome-simple.ts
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
`,language:"typescript",kind:"code",comment:{en:"`JSON.parse` gives `any`. That's why the compiler believes whatever you say about `data`.",es:"`JSON.parse` da `any`. Por eso el compilador se cree todo lo que digas de `data`."}},{text:`// src/outcome.ts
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
`,language:"typescript",kind:"code",comment:{en:"`attempt` takes a function and not a result, so that the call only happens inside the `try`. `check` asks about every field, and `contributionOf` strings the three steps together.",es:"`attempt` recibe una función y no un resultado, para que la llamada ocurra dentro del `try`. `check` pregunta por cada campo, y `contributionOf` encadena los tres pasos."}},{text:`// src/outcome-checks.ts
import { contributionOf, explain, type Input } from './outcome.js';

// @ts-expect-error the calculation can fail.
export const direct = (text: string): number => contributionOf(text);

// @ts-expect-error there is no error with this name.
export const unknownReason = () => explain('no-money');

// The compiler does not see that this call can throw.
export const throws = (text: string): Input => JSON.parse(text);
`,language:"typescript",kind:"code",comment:{en:"Two errors on purpose. The last function is the hole in the fence: it compiles, and it can throw.",es:"Dos errores a propósito. La última función es el agujero de la valla: compila, y puede lanzar una excepción."}},{text:`// test/outcome.test.js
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
`,language:"javascript",kind:"code",comment:{en:"`assert.throws` is happy if the function throws.",es:"`assert.throws` se queda conforme si la función lanza una excepción."}},{text:"npx tsc",language:"bash",kind:"command",comment:{en:"Checks the types and writes the result in dist. If everything is fine it prints nothing and exits with code 0.",es:"Comprueba los tipos y escribe el resultado en dist. Si todo va bien, no muestra nada y termina con código 0."}},{text:"node --test test/outcome.test.js",language:"bash",kind:"command",comment:{en:"Runs the tests. 4 tests pass.",es:"Ejecuta las pruebas. Pasan 4 pruebas."}}],notes:[]},u=[{id:"M38.L1.P1",question:{en:"An option, a result or an exception? (a) Looking up a member in a table by id. (b) Checking a form in which four things can be wrong. (c) A place in the program that nobody should ever get to.",es:"¿Una opción, un resultado o una excepción? (a) Buscar a un miembro en una tabla por su id. (b) Revisar un formulario en el que pueden estar mal cuatro cosas. (c) Un sitio del programa al que nadie debería llegar nunca."},answer:{en:'(a) An option. "Not there" is the only thing that can happen. (b) A result, because somebody has to know which of the four it was. (c) An exception. If we do get there, the program is wrong, and no member in the world can put that right.',es:"(a) Una opción. «No está» es lo único que puede pasar. (b) Un resultado, porque alguien tiene que saber cuál de las cuatro era. (c) Una excepción. Si llegamos ahí, el programa está mal, y eso no lo arregla ningún miembro del mundo."}},{id:"M38.L1.P2",question:{en:"Which errors are possible after `then(attempt((): unknown => JSON.parse(text)), check)`? And if `contribution` comes after that?",es:"¿Qué errores son posibles después de `then(attempt((): unknown => JSON.parse(text)), check)`? ¿Y si después viene `contribution`?"},answer:{en:"`'not-json' | 'wrong-field'`, and with `contribution` it's `'not-json' | 'wrong-field' | 'unknown-plan'`. Each step brings its own along, and the union collects them.",es:"`'not-json' | 'wrong-field'`, y con `contribution` es `'not-json' | 'wrong-field' | 'unknown-plan'`. Cada paso trae los suyos, y la unión los va recogiendo."}},{id:"M38.L1.P3",question:{en:'A new fictional rule: "The contribution must not be more than 10000 cents. If it is, tell the member." What do you add? Which of the tests goes red?',es:"Una nueva regla ficticia: «La aportación no debe ser de más de 10000 céntimos. Si lo es, díselo al miembro». ¿Qué añades? ¿Cuál de las pruebas se pone en rojo?"},answer:{en:"One more step: `const limit = (cents: number): Outcome<'too-much', number> => (cents > 10000 ? error('too-much') : ok(cents))`, and put `then(…, limit)` round the whole. `explain` needs `'too-much'` in its type and in its `switch`. The compiler reminds you of that. The first test goes red, because 16000 is now too much. Take a salary of 100000 there, and it's 8000.",es:"Un paso más: `const limit = (cents: number): Outcome<'too-much', number> => (cents > 10000 ? error('too-much') : ok(cents))`, y pon `then(…, limit)` alrededor de todo. `explain` necesita `'too-much'` en su tipo y en su `switch`. Eso te lo recuerda el compilador. La primera prueba se pone en rojo, porque 16000 es ahora demasiado. Usa ahí un salario de 100000, y son 8000."}}],p={schemaVersion:6,id:e,moduleId:"M38",title:o,concepts:t,prerequisites:n,version:a,provenance:r,objectives:s,sections:i,example:l,practice:u};export{t as concepts,p as default,l as example,e as id,d as moduleId,s as objectives,u as practice,n as prerequisites,r as provenance,c as schemaVersion,i as sections,o as title,a as version};
//# sourceMappingURL=m38.l1-Cq-Z94jA.js.map
