import { describe, expect, it } from 'vitest';
import {
  addAnnotation,
  addPredicate,
  addPredicateCondition,
  addPredicateInput,
  createWorkbenchProject,
  evaluatePredicate,
  isTypeScriptIdentifier,
  operatorsForValueType,
  parseWorkbenchText,
  predicateTypeScript,
  setPredicateCombinator,
  setRequirement,
  WORKBENCH_SCHEMA_VERSION,
  type PredicateCombinator,
  type PredicateDefinition,
  type PredicateOperator,
  type PredicateValueType,
  type WorkbenchProject,
  type WorkbenchUpdate,
} from './workbench.ts';

type SpawnResult = {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
};

interface NodeApis {
  readonly spawnSync: (
    command: string,
    args: readonly string[],
    options: { readonly encoding: 'utf8'; readonly cwd?: string },
  ) => SpawnResult;
  readonly mkdtempSync: (prefix: string) => string;
  readonly readFileSync: (path: string, encoding: 'utf8') => string;
  readonly rmSync: (path: string, options: { readonly recursive: boolean; readonly force: boolean }) => void;
  readonly writeFileSync: (path: string, data: string) => void;
  readonly tmpdir: () => string;
  readonly join: (...parts: readonly string[]) => string;
  readonly dirname: (path: string) => string;
  readonly execPath: string;
}

let nodeApis: Promise<NodeApis> | undefined;

/**
 * The core package has `types: []` and no Node type package. Load the test-only Node APIs
 * with dynamic imports so the package typecheck stays free of Node declarations.
 */
function loadNode(): Promise<NodeApis> {
  nodeApis ??= (async () => {
    const load = (name: string): Promise<Record<string, unknown>> =>
      import(/* @vite-ignore */ name);
    const childProcess = await load('node:child_process');
    const fileSystem = await load('node:fs');
    const os = await load('node:os');
    const path = await load('node:path');
    const proc = (globalThis as { process?: { execPath?: string } }).process;
    return {
      spawnSync: childProcess['spawnSync'] as NodeApis['spawnSync'],
      mkdtempSync: fileSystem['mkdtempSync'] as NodeApis['mkdtempSync'],
      readFileSync: fileSystem['readFileSync'] as NodeApis['readFileSync'],
      rmSync: fileSystem['rmSync'] as NodeApis['rmSync'],
      writeFileSync: fileSystem['writeFileSync'] as NodeApis['writeFileSync'],
      tmpdir: os['tmpdir'] as NodeApis['tmpdir'],
      join: path['join'] as NodeApis['join'],
      dirname: path['dirname'] as NodeApis['dirname'],
      execPath: proc?.execPath ?? 'node',
    };
  })();
  return nodeApis;
}

function filePathFromUrl(url: string): string {
  return decodeURIComponent(url.replace(/^file:\/\//, ''));
}

/**
 * Compile one generated module with the project's pinned TypeScript compiler and execute
 * the emitted JavaScript. Throws with the compiler or runtime output on failure.
 */
async function compileAndRun(node: NodeApis, source: string, label: string): Promise<string> {
  const meta = import.meta as unknown as { readonly url?: string };
  if (typeof meta.url !== 'string') throw new Error('The test module has no file URL.');
  const testDirectory = node.dirname(filePathFromUrl(meta.url));
  const root = node.join(testDirectory, '../../..');
  const packageJson = JSON.parse(
    node.readFileSync(node.join(root, 'node_modules/typescript/package.json'), 'utf8'),
  ) as { readonly version?: unknown };
  const manifest = JSON.parse(node.readFileSync(node.join(root, 'version.json'), 'utf8')) as {
    readonly targetVersion?: unknown;
    readonly compilerVersion?: unknown;
  };
  if (typeof packageJson.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(packageJson.version)) {
    throw new Error('The pinned TypeScript package has no valid version.');
  }
  if (
    manifest.targetVersion !== packageJson.version ||
    manifest.compilerVersion !== packageJson.version
  ) {
    throw new Error(
      `Installed TypeScript ${packageJson.version} does not match target ${String(manifest.targetVersion)} or compiler ${String(manifest.compilerVersion)}.`,
    );
  }
  for (const relativePath of [
    'package.json',
    'packages/course-core/package.json',
    'apps/web/package.json',
  ]) {
    const packageDocument = JSON.parse(
      node.readFileSync(node.join(root, relativePath), 'utf8'),
    ) as {
      readonly dependencies?: Readonly<Record<string, unknown>>;
      readonly devDependencies?: Readonly<Record<string, unknown>>;
    };
    const pin =
      packageDocument.devDependencies?.['typescript'] ??
      packageDocument.dependencies?.['typescript'];
    if (pin !== manifest.targetVersion) {
      throw new Error(
        `${relativePath} pins TypeScript ${String(pin)}, expected ${String(manifest.targetVersion)}.`,
      );
    }
  }
  const tscPath = node.join(root, 'node_modules/typescript/bin/tsc');
  const directory = node.mkdtempSync(node.join(node.tmpdir(), 'ct-workbench-predicates-'));
  try {
    const sourcePath = node.join(directory, `${label}.mts`);
    const outDirectory = node.join(directory, 'out');
    node.writeFileSync(sourcePath, source);
    const compile = node.spawnSync(
      node.execPath,
      [
        tscPath,
        '--strict',
        '--target',
        'ES2022',
        '--lib',
        'ES2022',
        '--module',
        'ESNext',
        '--moduleResolution',
        'Bundler',
        '--skipLibCheck',
        '--noUncheckedIndexedAccess',
        '--noImplicitOverride',
        '--noFallthroughCasesInSwitch',
        '--verbatimModuleSyntax',
        '--isolatedModules',
        '--outDir',
        outDirectory,
        sourcePath,
      ],
      { encoding: 'utf8', cwd: directory },
    );
    if (compile.status !== 0) {
      throw new Error(
        `TypeScript ${packageJson.version} rejected generated code:\n${compile.stdout}\n${compile.stderr}`,
      );
    }
    const run = node.spawnSync(node.execPath, [node.join(outDirectory, `${label}.mjs`)], {
      encoding: 'utf8',
      cwd: directory,
    });
    if (run.status !== 0) {
      throw new Error(`Generated predicate execution failed:\n${run.stdout}\n${run.stderr}`);
    }
    return run.stdout;
  } finally {
    node.rmSync(directory, { recursive: true, force: true });
  }
}

function requireProject(update: WorkbenchUpdate): WorkbenchProject {
  if (!update.ok) throw new Error(update.error);
  return update.project;
}

interface FixtureInput {
  readonly id: string;
  readonly annotationId: string;
  readonly name: string;
  readonly type: PredicateValueType;
}

interface FixtureCondition {
  readonly inputId: string;
  readonly operator: PredicateOperator;
  readonly value: string;
}

type RuntimeValue = number | string | boolean;

interface RuntimeCase {
  readonly values: Readonly<Record<string, RuntimeValue>>;
  readonly expected: boolean;
}

interface PredicateSpec {
  readonly name: string;
  readonly inputs: readonly FixtureInput[];
  readonly conditions: readonly FixtureCondition[];
  readonly combinator: PredicateCombinator;
  readonly cases: readonly RuntimeCase[];
}

const NOW = '2026-12-10T10:00:00.000Z';
const TRICKY_STRING = 'say "hi"\\now\nnext';
const CONTAINS_LITERAL = 'say "hi"\\now';
const SERVICE_INPUT: FixtureInput = {
  id: 'IN-01',
  annotationId: 'AN-01',
  name: 'serviceMonths',
  type: 'number',
};
const AMOUNT_INPUT: FixtureInput = {
  id: 'IN-01',
  annotationId: 'AN-01',
  name: 'amount',
  type: 'number',
};
const STATUS_INPUT: FixtureInput = {
  id: 'IN-02',
  annotationId: 'AN-02',
  name: 'status',
  type: 'string',
};
const ACTIVE_INPUT: FixtureInput = {
  id: 'IN-03',
  annotationId: 'AN-03',
  name: 'active',
  type: 'boolean',
};

function buildFixture(specs: readonly PredicateSpec[]): WorkbenchProject {
  let project = createWorkbenchProject('WB-compile', NOW);
  project = setRequirement(project, 'en', 'Compile fixture requirement.', NOW);
  project = setRequirement(project, 'es', 'Requisito de prueba de compilación.', NOW);
  project = requireProject(
    addAnnotation(project, { term: 'credited service', role: 'attribute' }, 'AN-01', NOW),
  );
  project = requireProject(
    addAnnotation(project, { term: 'status', role: 'attribute' }, 'AN-02', NOW),
  );
  project = requireProject(
    addAnnotation(project, { term: 'active', role: 'attribute' }, 'AN-03', NOW),
  );

  for (const [index, spec] of specs.entries()) {
    const ownerId = `AN-R${index + 1}`;
    project = requireProject(
      addAnnotation(project, { term: `rule ${spec.name}`, role: 'rule' }, ownerId, NOW),
    );
    const predicateId = `PD-${index + 1}`;
    project = requireProject(
      addPredicate(project, { annotationId: ownerId, name: spec.name }, predicateId, NOW),
    );
    for (const input of spec.inputs) {
      project = requireProject(
        addPredicateInput(
          project,
          predicateId,
          {
            annotationId: input.annotationId,
            name: input.name,
            type: input.type,
          },
          input.id,
          NOW,
        ),
      );
    }
    for (const [conditionIndex, condition] of spec.conditions.entries()) {
      project = requireProject(
        addPredicateCondition(
          project,
          predicateId,
          {
            inputId: condition.inputId,
            operator: condition.operator,
            value: condition.value,
          },
          `CO-${conditionIndex + 1}`,
          NOW,
        ),
      );
    }
    project = setPredicateCombinator(project, predicateId, spec.combinator, NOW);
  }

  const parsed = parseWorkbenchText(JSON.stringify(project));
  if (!parsed.ok) throw new Error(parsed.error);
  return parsed.project;
}

function rawValues(
  spec: PredicateSpec,
  values: Readonly<Record<string, RuntimeValue>>,
): Record<string, string> {
  const raw: Record<string, string> = {};
  for (const input of spec.inputs) {
    const value = values[input.name];
    if (value === undefined) throw new Error(`Missing case value for ${spec.name}.${input.name}.`);
    raw[input.id] = typeof value === 'string' ? value : String(value);
  }
  return raw;
}

function inputObjectLiteral(
  spec: PredicateSpec,
  values: Readonly<Record<string, RuntimeValue>>,
): string {
  const object: Record<string, RuntimeValue> = {};
  for (const input of spec.inputs) {
    const value = values[input.name];
    if (value === undefined) throw new Error(`Missing case value for ${spec.name}.${input.name}.`);
    object[input.name] = value;
  }
  return JSON.stringify(object);
}

function sampleValueFor(type: PredicateValueType): RuntimeValue {
  if (type === 'number') return 1;
  if (type === 'string') return 'value';
  return true;
}

function wrongValueFor(type: PredicateValueType): RuntimeValue {
  if (type === 'number') return 'wrong';
  if (type === 'string') return 1;
  return 'wrong';
}

function wrongTypeObjectLiteral(spec: PredicateSpec, wrongIndex: number): string {
  const object: Record<string, RuntimeValue> = {};
  for (const [index, input] of spec.inputs.entries()) {
    object[input.name] =
      index === wrongIndex ? wrongValueFor(input.type) : sampleValueFor(input.type);
  }
  return JSON.stringify(object);
}

function definitionNamed(name: string, fieldName: string): PredicateDefinition {
  return {
    id: 'PD-1',
    annotationId: 'AN-1',
    name,
    inputs: [{ id: 'IN-1', annotationId: 'AN-2', name: fieldName, type: 'number' }],
    conditions: [{ id: 'CO-1', inputId: 'IN-1', operator: 'gte', value: '1' }],
    combinator: 'all',
  };
}

function projectForDefinition(definition: PredicateDefinition): WorkbenchProject {
  return {
    schemaVersion: WORKBENCH_SCHEMA_VERSION,
    id: 'WB-names',
    title: '',
    requirement: { en: '', es: '' },
    annotations: [
      { id: definition.annotationId, term: 'rule names', role: 'rule', note: '' },
      { id: 'AN-2', term: 'input value', role: 'attribute', note: '' },
    ],
    predicates: [definition],
    objects: [],
    arrows: [],
    equations: [],
    cases: [],
    code: null,
    updatedAt: NOW,
  };
}

const matrixSpecs: readonly PredicateSpec[] = [
  {
    name: 'numberEq',
    inputs: [SERVICE_INPUT],
    conditions: [{ inputId: 'IN-01', operator: 'eq', value: '60' }],
    combinator: 'all',
    cases: [
      { values: { serviceMonths: 60 }, expected: true },
      { values: { serviceMonths: 59 }, expected: false },
      { values: { serviceMonths: 61 }, expected: false },
    ],
  },
  {
    name: 'numberNe',
    inputs: [SERVICE_INPUT],
    conditions: [{ inputId: 'IN-01', operator: 'ne', value: '60' }],
    combinator: 'all',
    cases: [
      { values: { serviceMonths: 60 }, expected: false },
      { values: { serviceMonths: 59 }, expected: true },
      { values: { serviceMonths: 61 }, expected: true },
    ],
  },
  {
    name: 'numberLt',
    inputs: [SERVICE_INPUT],
    conditions: [{ inputId: 'IN-01', operator: 'lt', value: '60' }],
    combinator: 'all',
    cases: [
      { values: { serviceMonths: 59 }, expected: true },
      { values: { serviceMonths: 60 }, expected: false },
      { values: { serviceMonths: 61 }, expected: false },
    ],
  },
  {
    name: 'numberLte',
    inputs: [SERVICE_INPUT],
    conditions: [{ inputId: 'IN-01', operator: 'lte', value: '60' }],
    combinator: 'all',
    cases: [
      { values: { serviceMonths: 59 }, expected: true },
      { values: { serviceMonths: 60 }, expected: true },
      { values: { serviceMonths: 61 }, expected: false },
    ],
  },
  {
    name: 'numberGt',
    inputs: [SERVICE_INPUT],
    conditions: [{ inputId: 'IN-01', operator: 'gt', value: '60' }],
    combinator: 'all',
    cases: [
      { values: { serviceMonths: 59 }, expected: false },
      { values: { serviceMonths: 60 }, expected: false },
      { values: { serviceMonths: 61 }, expected: true },
    ],
  },
  {
    name: 'numberGte',
    inputs: [SERVICE_INPUT],
    conditions: [{ inputId: 'IN-01', operator: 'gte', value: '60' }],
    combinator: 'all',
    cases: [
      { values: { serviceMonths: 59 }, expected: false },
      { values: { serviceMonths: 60 }, expected: true },
      { values: { serviceMonths: 61 }, expected: true },
    ],
  },
  {
    name: 'numberExponent',
    inputs: [AMOUNT_INPUT],
    conditions: [{ inputId: 'IN-01', operator: 'gte', value: '1e21' }],
    combinator: 'all',
    cases: [
      { values: { amount: 1e21 }, expected: true },
      { values: { amount: 1e20 }, expected: false },
      { values: { amount: 0 }, expected: false },
    ],
  },
  {
    name: 'numberNegative',
    inputs: [AMOUNT_INPUT],
    conditions: [{ inputId: 'IN-01', operator: 'eq', value: '-2.5' }],
    combinator: 'all',
    cases: [
      { values: { amount: -2.5 }, expected: true },
      { values: { amount: 2.5 }, expected: false },
      { values: { amount: 0 }, expected: false },
    ],
  },
  {
    name: 'stringEq',
    inputs: [STATUS_INPUT],
    conditions: [{ inputId: 'IN-02', operator: 'eq', value: TRICKY_STRING }],
    combinator: 'all',
    cases: [
      { values: { status: TRICKY_STRING }, expected: true },
      { values: { status: ` ${TRICKY_STRING} ` }, expected: false },
      { values: { status: '   ' }, expected: false },
      { values: { status: 'say "hi"\\now' }, expected: false },
      { values: { status: 'other' }, expected: false },
    ],
  },
  {
    name: 'stringNe',
    inputs: [STATUS_INPUT],
    conditions: [{ inputId: 'IN-02', operator: 'ne', value: 'inactive' }],
    combinator: 'all',
    cases: [
      { values: { status: 'inactive' }, expected: false },
      { values: { status: ' inactive ' }, expected: true },
      { values: { status: '   ' }, expected: true },
      { values: { status: 'active' }, expected: true },
      { values: { status: TRICKY_STRING }, expected: true },
    ],
  },
  {
    name: 'stringContains',
    inputs: [STATUS_INPUT],
    conditions: [{ inputId: 'IN-02', operator: 'contains', value: CONTAINS_LITERAL }],
    combinator: 'all',
    cases: [
      { values: { status: `prefix ${CONTAINS_LITERAL} suffix` }, expected: true },
      { values: { status: ` ${CONTAINS_LITERAL} ` }, expected: true },
      { values: { status: '   ' }, expected: false },
      { values: { status: TRICKY_STRING }, expected: true },
      { values: { status: 'SAY "HI"\\NOW' }, expected: false },
      { values: { status: 'say hi' }, expected: false },
      { values: { status: 'paused' }, expected: false },
    ],
  },
  {
    name: 'booleanEq',
    inputs: [ACTIVE_INPUT],
    conditions: [{ inputId: 'IN-03', operator: 'eq', value: 'false' }],
    combinator: 'all',
    cases: [
      { values: { active: false }, expected: true },
      { values: { active: true }, expected: false },
    ],
  },
  {
    name: 'booleanNe',
    inputs: [ACTIVE_INPUT],
    conditions: [{ inputId: 'IN-03', operator: 'ne', value: 'false' }],
    combinator: 'all',
    cases: [
      { values: { active: false }, expected: false },
      { values: { active: true }, expected: true },
    ],
  },
  {
    name: 'allMix',
    inputs: [SERVICE_INPUT, STATUS_INPUT, ACTIVE_INPUT],
    conditions: [
      { inputId: 'IN-01', operator: 'gte', value: '60' },
      { inputId: 'IN-02', operator: 'contains', value: 'active' },
      { inputId: 'IN-03', operator: 'eq', value: 'true' },
    ],
    combinator: 'all',
    cases: [
      {
        values: { serviceMonths: 60, status: 'currently active', active: true },
        expected: true,
      },
      {
        values: { serviceMonths: 59, status: 'currently active', active: true },
        expected: false,
      },
      { values: { serviceMonths: 60, status: 'paused', active: true }, expected: false },
      {
        values: { serviceMonths: 60, status: 'currently active', active: false },
        expected: false,
      },
    ],
  },
  {
    name: 'anyMix',
    inputs: [SERVICE_INPUT, STATUS_INPUT, ACTIVE_INPUT],
    conditions: [
      { inputId: 'IN-01', operator: 'gte', value: '60' },
      { inputId: 'IN-02', operator: 'contains', value: 'active' },
      { inputId: 'IN-03', operator: 'eq', value: 'true' },
    ],
    combinator: 'any',
    cases: [
      { values: { serviceMonths: 59, status: 'paused', active: false }, expected: false },
      { values: { serviceMonths: 60, status: 'paused', active: false }, expected: true },
      { values: { serviceMonths: 59, status: 'currently active', active: false }, expected: true },
      { values: { serviceMonths: 59, status: 'paused', active: true }, expected: true },
    ],
  },
];

const MUST_REJECT_NAMES = [
  'arguments',
  'as',
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'eval',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'from',
  'function',
  'if',
  'implements',
  'import',
  'in',
  'instanceof',
  'interface',
  'let',
  'new',
  'null',
  'of',
  'package',
  'private',
  'protected',
  'public',
  'return',
  'static',
  'super',
  'switch',
  'this',
  'throw',
  'true',
  'try',
  'type',
  'typeof',
  'undefined',
  'var',
  'void',
  'while',
  'with',
  'yield',
];

const CONTEXTUAL_ALLOWED_NAMES = [
  'abstract',
  'accessor',
  'any',
  'asserts',
  'bigint',
  'boolean',
  'constructor',
  'declare',
  'get',
  'global',
  'globalThis',
  'infer',
  'is',
  'keyof',
  'length',
  'module',
  'namespace',
  'never',
  'number',
  'object',
  'out',
  'override',
  'prototype',
  'readonly',
  'require',
  'satisfies',
  'set',
  'string',
  'symbol',
  'toString',
  'unique',
  'unknown',
  'using',
  'value',
  'input',
];

describe('generated predicate TypeScript', () => {
  it('compiles and executes guards for every type, operator and combinator', async () => {
    const project = buildFixture(matrixSpecs);
    const byName = new Map(
      project.predicates.map((predicate) => [predicate.name, predicate] as const),
    );
    const generated: string[] = [];
    const checks: string[] = [];
    let checkCount = 0;

    for (const spec of matrixSpecs) {
      const predicate = byName.get(spec.name);
      if (predicate === undefined) throw new Error(`Fixture predicate ${spec.name} is missing.`);
      const code = predicateTypeScript(predicate, project);
      if (code === null) throw new Error(`Fixture predicate ${spec.name} generated no code.`);
      generated.push(code);

      for (const testCase of spec.cases) {
        expect(evaluatePredicate(predicate, rawValues(spec, testCase.values))).toEqual({
          ok: true,
          value: testCase.expected,
        });
        const label = `${spec.name} ${JSON.stringify(testCase.values)}`;
        checks.push(
          `if (${spec.name}(${inputObjectLiteral(spec, testCase.values)}) !== ${String(testCase.expected)}) { throw new Error(${JSON.stringify(label)}); }`,
        );
        checkCount += 1;
      }
      for (const [inputIndex, input] of spec.inputs.entries()) {
        checks.push(`// @ts-expect-error wrong type for ${spec.name}.${input.name}`);
        checks.push(
          `if (false) { ${spec.name}(${wrongTypeObjectLiteral(spec, inputIndex)}); }`,
        );
      }
    }

    expect(checkCount).toBeGreaterThanOrEqual(25);
    expect(operatorsForValueType('number')).toEqual(['eq', 'ne', 'lt', 'lte', 'gt', 'gte']);
    expect(operatorsForValueType('string')).toEqual(['eq', 'ne', 'contains']);
    expect(operatorsForValueType('boolean')).toEqual(['eq', 'ne']);

    const source = `${generated.join('\n')}${checks.join('\n')}\n`;
    for (const spec of matrixSpecs) {
      expect(source).toContain(`export function ${spec.name}`);
    }
    const node = await loadNode();
    const stdout = await compileAndRun(node, source, 'predicates');
    expect(stdout).toBe('');
  });

  it('rejects banned names and compiles allowed contextual names as functions and fields', async () => {
    for (const name of MUST_REJECT_NAMES) {
      expect(isTypeScriptIdentifier(name)).toBe(false);
      for (const definition of [definitionNamed(name, 'value'), definitionNamed('validName', name)]) {
        expect(predicateTypeScript(definition, projectForDefinition(definition))).toBeNull();
      }
    }

    const generated = CONTEXTUAL_ALLOWED_NAMES.map((name) => {
      expect(isTypeScriptIdentifier(name)).toBe(true);
      const definition = definitionNamed(name, name);
      const code = predicateTypeScript(definition, projectForDefinition(definition));
      if (code === null) throw new Error(`Allowed name ${definition.name} generated no code.`);
      return code;
    });
    const checks: string[] = [];
    for (const name of CONTEXTUAL_ALLOWED_NAMES) {
      checks.push(
        `if (${name}(${JSON.stringify({ [name]: 2 })}) !== true) { throw new Error(${JSON.stringify(`${name} true`)}); }`,
      );
      checks.push(
        `if (${name}(${JSON.stringify({ [name]: 0 })}) !== false) { throw new Error(${JSON.stringify(`${name} false`)}); }`,
      );
    }
    const source = `${generated.join('\n')}${checks.join('\n')}\n`;
    const node = await loadNode();
    const stdout = await compileAndRun(node, source, 'names');
    expect(stdout).toBe('');
  });

  it('returns no code for empty-input and empty-condition predicates and evaluates them as incomplete', () => {
    let project = createWorkbenchProject('WB-empty', NOW);
    project = setRequirement(project, 'en', 'Empty fixture.', NOW);
    project = requireProject(
      addAnnotation(project, { term: 'rule empty', role: 'rule' }, 'AN-01', NOW),
    );
    project = requireProject(
      addAnnotation(project, { term: 'credited service', role: 'attribute' }, 'AN-02', NOW),
    );
    project = requireProject(
      addPredicate(project, { annotationId: 'AN-01', name: 'emptyRule' }, 'PD-01', NOW),
    );

    const empty = project.predicates[0];
    if (empty === undefined) throw new Error('The empty predicate is missing.');
    expect(predicateTypeScript(empty, project)).toBeNull();
    expect(evaluatePredicate(empty, {})).toEqual({ ok: false, reason: 'incomplete' });

    const withInput = requireProject(
      addPredicateInput(
        project,
        'PD-01',
        { annotationId: 'AN-02', name: 'serviceMonths', type: 'number' },
        'IN-01',
        NOW,
      ),
    );
    const inputOnly = withInput.predicates[0];
    if (inputOnly === undefined) throw new Error('The input-only predicate is missing.');
    expect(predicateTypeScript(inputOnly, withInput)).toBeNull();
    expect(evaluatePredicate(inputOnly, { 'IN-01': '60' })).toEqual({
      ok: false,
      reason: 'incomplete',
    });

    const conditionOnly: PredicateDefinition = {
      ...inputOnly,
      inputs: [],
      conditions: [{ id: 'CO-01', inputId: 'IN-01', operator: 'gte', value: '60' }],
    };
    const conditionOnlyProject: WorkbenchProject = { ...withInput, predicates: [conditionOnly] };
    expect(predicateTypeScript(conditionOnly, conditionOnlyProject)).toBeNull();
    expect(parseWorkbenchText(JSON.stringify(conditionOnlyProject)).ok).toBe(false);
    expect(evaluatePredicate(conditionOnly, {})).toEqual({ ok: false, reason: 'incomplete' });

    expect(parseWorkbenchText(JSON.stringify(project)).ok).toBe(true);
    expect(parseWorkbenchText(JSON.stringify(withInput)).ok).toBe(true);
  });
});
