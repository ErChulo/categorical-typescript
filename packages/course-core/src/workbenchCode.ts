/**
 * What the workbench writes from a project: the diagram document, the TypeScript and the prompt.
 * Pure and deterministic.
 *
 * ADR 0010 sets the limits. A type, a signature and a composition come from the model. A function
 * body does not: the skeleton throws until the learner writes it. An equation becomes two functions,
 * one for each path; nothing here says that they are equal.
 *
 * Exported as `@ct/course-core/workbench-code`, so only the workbench page loads it.
 */

import { DIAGRAM_SCHEMA_VERSION, type DiagramDocument } from './diagram.ts';
import {
  evaluatePredicate,
  formatPredicateLiteral,
  predicateTypeScript,
  type PredicateDefinition,
  type RequirementLanguage,
  type WorkbenchProject,
} from './workbench.ts';
import { pathEnds, type ModelObject, type PredicateCase } from './workbenchModel.ts';

const lower = (id: string): string => id.toLowerCase();

function nameOf(items: readonly { readonly id: string; readonly name: string }[], id: string): string {
  const item = items.find((candidate) => candidate.id === id);
  if (item === undefined) throw new Error(`A validated project lost ${id}.`);
  return item.name;
}

/** `f, then g` is `g ∘ f`. */
function composite(project: WorkbenchProject, path: readonly string[]): string {
  return path.map((id) => nameOf(project.arrows, id)).reverse().join(' ∘ ');
}

export function equationStatement(
  project: WorkbenchProject,
  equation: { readonly left: readonly string[]; readonly right: readonly string[] },
): string {
  return `${composite(project, equation.left)} = ${composite(project, equation.right)}`;
}

/** The canonical diagram document of the model (ADR 0008), or null when there is no object. */
export function modelDiagram(project: WorkbenchProject): DiagramDocument | null {
  if (project.objects.length === 0) return null;
  return {
    schemaVersion: DIAGRAM_SCHEMA_VERSION,
    kind: project.equations.length > 0 ? 'commutative-diagram' : 'directed-graph',
    id: 'workbench-model',
    title: project.title.trim() === '' ? 'Workbench model' : project.title,
    objects: project.objects.map((item) => ({ id: lower(item.id), label: item.name })),
    arrows: project.arrows.map((item) => ({
      id: lower(item.id),
      label: item.name,
      from: lower(item.from),
      to: lower(item.to),
    })),
    equations: project.equations.map((item) => ({
      id: lower(item.id),
      statement: equationStatement(project, item).slice(0, 120),
      left: item.left.map(lower),
      right: item.right.map(lower),
    })),
  };
}

function objectType(object: ModelObject): string {
  if (object.shape !== 'record') return `export type ${object.name} = ${object.shape};\n`;
  const fields = object.fields.map((field) => `  readonly ${field.name}: ${field.type};`);
  return [`export interface ${object.name} {`, ...fields, '}', ''].join('\n');
}

/** Stage 5: the types of the model, then the input type and the guard of each complete predicate. */
export function typesText(project: WorkbenchProject): string {
  return [
    ...project.objects.map(objectType),
    ...project.predicates
      .map((predicate) => predicateTypeScript(predicate, project))
      .filter((text) => text !== null),
  ].join('\n');
}

/** Stage 6: one function for each arrow. Each body throws until the learner writes it. */
export function skeletonText(project: WorkbenchProject): string {
  return project.arrows
    .map((arrow) =>
      [
        `export function ${arrow.name}(input: ${nameOf(project.objects, arrow.from)}): ${nameOf(project.objects, arrow.to)} {`,
        `  throw new Error('${arrow.name} is not written.');`,
        '}',
        '',
      ].join('\n'),
    )
    .join('\n');
}

/** The two paths of each equation as functions, so a test can compare them on one input. */
export function compositesText(project: WorkbenchProject): string {
  return project.equations
    .map((equation, index) => {
      const ends = pathEnds(project.arrows, equation.left);
      if (ends === null) throw new Error('A validated equation lost an arrow.');
      const side = (name: string, path: readonly string[]): string =>
        `export const ${name} = (input: ${nameOf(project.objects, ends.from)}): ${nameOf(project.objects, ends.to)} => ${path.reduce((inner, id) => `${nameOf(project.arrows, id)}(${inner})`, 'input')};`;
      return [
        `// Stated: ${equationStatement(project, equation)}. The compiler does not prove it.`,
        side(`equation${index + 1}Left`, equation.left),
        side(`equation${index + 1}Right`, equation.right),
        '',
      ].join('\n');
    })
    .join('\n');
}

export type CaseState = 'agrees' | 'differs' | 'incomplete';

/** Compare one case with the stored conditions, without the compiler. */
export function caseState(predicate: PredicateDefinition, item: PredicateCase): CaseState {
  const result = evaluatePredicate(predicate, item.values);
  if (!result.ok || predicate.inputs.some((input) => item.values[input.id] === undefined)) return 'incomplete';
  return result.value === item.expected ? 'agrees' : 'differs';
}

/** Stage 7: one `check` line for each complete case. */
export function testsText(project: WorkbenchProject): string {
  const lines = project.cases.flatMap((item) => {
    const predicate = project.predicates.find((candidate) => candidate.id === item.predicateId);
    if (predicate === undefined || caseState(predicate, item) === 'incomplete') return [];
    const fields = predicate.inputs.map(
      (input) => `${input.name}: ${formatPredicateLiteral(input.type, item.values[input.id] ?? '')}`,
    );
    return [`check('${item.id}', ${predicate.name}({ ${fields.join(', ')} }), ${item.expected});`];
  });
  return lines.length === 0 ? '' : `${lines.join('\n')}\n`;
}

/** The one test function. It prints the result; the page counts the lines. */
export const CHECK_TEXT = `function check(name: string, actual: unknown, expected: unknown): void {
  const same = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(\`\${same ? 'PASS' : 'FAIL'} \${name}: \${JSON.stringify(actual)}\`);
}
`;

export type ProgramPart = 'types' | 'code' | 'tests';

export interface WorkbenchProgram {
  readonly text: string;
  /** The first line of each part, from 0. A diagnostic then names its part. */
  readonly starts: Readonly<Record<ProgramPart, number>>;
}

/** One module: types and guards, the functions of the learner, then the paths and the tests. */
export function programOf(project: WorkbenchProject): WorkbenchProgram {
  const types = `${typesText(project)}\n`;
  const code = `${project.code ?? skeletonText(project)}\n`;
  const tests = [compositesText(project), CHECK_TEXT, testsText(project), 'export {};\n'].join('\n');
  const count = (text: string): number => text.split('\n').length - 1;
  return {
    text: types + code + tests,
    starts: { types: 0, code: count(types), tests: count(types) + count(code) },
  };
}

/** The part and the line, from 1, inside that part. */
export function placeOfLine(program: WorkbenchProgram, line: number): { readonly part: ProgramPart; readonly line: number } {
  const part = line >= program.starts.tests ? 'tests' : line >= program.starts.code ? 'code' : 'types';
  return { part, line: line - program.starts[part] + 1 };
}

const PROMPT = {
  en: {
    task: 'Write the bodies of the TypeScript functions below. The rule is fictional.',
    rule: 'Requirement',
    types: 'Types and guards. Do not change them',
    code: 'Functions to write',
    laws: 'These paths must give equal results for each input',
    tests: 'These tests must pass',
    limits: [
      'Use strict TypeScript. Do not use `any`, a cast or a package.',
      'If the requirement does not decide a case, stop and ask. Do not guess.',
      'Give only the functions.',
    ],
  },
  es: {
    task: 'Escribe los cuerpos de las funciones de TypeScript de abajo. La regla es ficticia.',
    rule: 'Requisito',
    types: 'Tipos y guardas. No los cambies',
    code: 'Funciones que debes escribir',
    laws: 'Estos caminos deben dar resultados iguales para cada entrada',
    tests: 'Estas pruebas deben pasar',
    limits: [
      'Usa TypeScript estricto. No uses `any`, una conversión de tipo ni un paquete.',
      'Si el requisito no decide un caso, detente y pregunta. No adivines.',
      'Da solo las funciones.',
    ],
  },
} as const;

/** A prompt that the learner can copy into an external tool. The course sends it nowhere. */
export function promptText(project: WorkbenchProject, language: RequirementLanguage): string {
  const words = PROMPT[language];
  const other = language === 'en' ? 'es' : 'en';
  const requirement = project.requirement[language].trim() || project.requirement[other].trim();
  const block = (title: string, text: string): string[] =>
    text.trim() === '' ? [] : [`## ${title}`, '', '```ts', text.trim(), '```', ''];
  return [
    words.task,
    '',
    `## ${words.rule}`,
    '',
    requirement,
    '',
    ...block(words.types, typesText(project)),
    ...block(words.code, skeletonText(project)),
    ...(project.equations.length === 0
      ? []
      : [`## ${words.laws}`, '', ...project.equations.map((item) => `- ${equationStatement(project, item)}`), '']),
    ...block(words.tests, testsText(project)),
    ...words.limits.map((item) => `- ${item}`),
    '',
  ].join('\n');
}
