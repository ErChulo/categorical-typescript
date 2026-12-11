/**
 * Optional Excel casting track (AMD-011, gate G31).
 *
 * This file holds the track inventory and one small translation slice. It is separate from
 * `COURSE_MODULES`: extension activity must not change the core count, progress or grading.
 *
 * The generated artifacts are candidate text. No Excel, Office Scripts or VBA runtime exists in
 * this repository, so every result says `execution: 'not-run'` until an owner runs it.
 */

import type { LocalizedContent } from './content.ts';

export type ExcelProfile = 'modern' | 'legacy' | 'office-scripts' | 'vba';

export const EXCEL_PROFILES: readonly ExcelProfile[] = [
  'modern',
  'legacy',
  'office-scripts',
  'vba',
];

export interface ExcelModule {
  readonly id: string;
  readonly title: LocalizedContent;
  readonly practiceTarget: number;
  /** Core lesson ids or earlier Excel module ids. */
  readonly prerequisites: readonly string[];
  readonly status: 'draft' | 'planned';
}

/** Fifteen optional modules. The sum of the targets is 150, the AMD-011 minimum. */
export const EXCEL_MODULES: readonly ExcelModule[] = [
  {
    id: 'XL01',
    title: { en: 'The Excel calculation model', es: 'El modelo de cálculo de Excel' },
    practiceTarget: 8,
    prerequisites: [],
    status: 'planned',
  },
  {
    id: 'XL02',
    title: { en: 'LET, bindings and names', es: 'LET, enlaces y nombres' },
    practiceTarget: 8,
    prerequisites: ['XL01'],
    status: 'planned',
  },
  {
    id: 'XL03',
    title: { en: 'LAMBDA and named functions', es: 'LAMBDA y funciones con nombre' },
    practiceTarget: 12,
    prerequisites: ['XL02'],
    status: 'planned',
  },
  {
    id: 'XL04',
    title: { en: 'Composition and evaluation order', es: 'Composición y orden de evaluación' },
    practiceTarget: 12,
    prerequisites: ['XL03'],
    status: 'draft',
  },
  {
    id: 'XL05',
    title: { en: 'Dynamic arrays, MAP and FILTER', es: 'Matrices dinámicas, MAP y FILTER' },
    practiceTarget: 14,
    prerequisites: ['XL04'],
    status: 'planned',
  },
  {
    id: 'XL06',
    title: { en: 'REDUCE, SCAN and indexed shapes', es: 'REDUCE, SCAN y formas indexadas' },
    practiceTarget: 12,
    prerequisites: ['XL05'],
    status: 'planned',
  },
  {
    id: 'XL07',
    title: { en: 'Product types and table contracts', es: 'Tipos producto y contratos de tabla' },
    practiceTarget: 10,
    prerequisites: ['XL06'],
    status: 'planned',
  },
  {
    id: 'XL08',
    title: { en: 'Coproducts, Option and Result', es: 'Coproductos, Option y Result' },
    practiceTarget: 12,
    prerequisites: ['XL07'],
    status: 'planned',
  },
  {
    id: 'XL09',
    title: { en: 'Exponential types and partial application', es: 'Tipos exponenciales y aplicación parcial' },
    practiceTarget: 8,
    prerequisites: ['XL08'],
    status: 'planned',
  },
  {
    id: 'XL10',
    title: { en: 'Recursion and calculation limits', es: 'Recursión y límites de cálculo' },
    practiceTarget: 8,
    prerequisites: ['XL09'],
    status: 'planned',
  },
  {
    id: 'XL11',
    title: { en: 'Office Scripts: kernels and adapters', es: 'Office Scripts: núcleos y adaptadores' },
    practiceTarget: 10,
    prerequisites: ['XL04'],
    status: 'planned',
  },
  {
    id: 'XL12',
    title: { en: 'VBA: typed functions and adapters', es: 'VBA: funciones tipadas y adaptadores' },
    practiceTarget: 10,
    prerequisites: ['XL04'],
    status: 'planned',
  },
  {
    id: 'XL13',
    title: { en: 'TypeScript subset to IR', es: 'Subconjunto de TypeScript al IR' },
    practiceTarget: 10,
    prerequisites: ['XL04'],
    status: 'planned',
  },
  {
    id: 'XL14',
    title: { en: 'Equivalence, dates and rounding', es: 'Equivalencia, fechas y redondeo' },
    practiceTarget: 10,
    prerequisites: ['XL05', 'XL08'],
    status: 'planned',
  },
  {
    id: 'XL15',
    title: { en: 'Actuarial workbook projects', es: 'Proyectos de libro actuarial' },
    practiceTarget: 6,
    prerequisites: ['XL11', 'XL12', 'XL13', 'XL14'],
    status: 'planned',
  },
];

export const EXCEL_PRACTICE_TARGET = 150;

/** The one module with a written slice in this revision. */
export const EXCEL_DRAFT_MODULE = 'XL04';

export interface CompositionCastModel {
  readonly factor: number;
  readonly offset: number;
}

/** f(x) = 2x and g(y) = y + 10, the same functions as the M08 visual. */
export const COMPOSITION_CAST_MODEL: CompositionCastModel = { factor: 2, offset: 10 };

export interface CastCase {
  readonly input: number;
  readonly expected: number;
}

/** Independent expected values. `expected` is written here, not derived at render time. */
export const CAST_CASES: readonly CastCase[] = [
  { input: 5, expected: 20 },
  { input: 0, expected: 10 },
  { input: -3, expected: 4 },
  { input: 2.5, expected: 15 },
];

export type CastFailureCode = 'invalid-model';

export interface CastSuccess {
  readonly ok: true;
  readonly profile: ExcelProfile;
  readonly language: 'excel' | 'typescript' | 'vb';
  readonly code: string;
  /** No target runtime is available; the UI must show this. */
  readonly execution: 'not-run';
}

export interface CastFailure {
  readonly ok: false;
  readonly reason: CastFailureCode;
  readonly message: string;
}

export type CastResult = CastSuccess | CastFailure;

function term(value: number, variable: string): string {
  if (value < 0) return `${variable}-${Math.abs(value)}`;
  return `${variable}+${value}`;
}

function factorTerm(value: number, variable: string): string {
  return value < 0 ? `(${value})*${variable}` : `${value}*${variable}`;
}

function vbaNumber(value: number): string {
  return `${value}#`;
}

/**
 * Translate the supported composition model to one target.
 *
 * Only a finite numeric factor and offset are supported. Unsupported models return a diagnostic
 * and no code. A successful result still says that the target did not run it.
 */
export function castComposition(
  model: CompositionCastModel,
  profile: ExcelProfile,
): CastResult {
  if (!Number.isFinite(model.factor) || !Number.isFinite(model.offset)) {
    return {
      ok: false,
      reason: 'invalid-model',
      message: 'The factor and the offset must be finite numbers.',
    };
  }

  if (profile === 'modern') {
    return {
      ok: true,
      profile,
      language: 'excel',
      code: `=LET(fnDouble,LAMBDA(x,${factorTerm(model.factor, 'x')}),fnAdd,LAMBDA(x,${term(model.offset, 'x')}),fnAdd(fnDouble(A1)))`,
      execution: 'not-run',
    };
  }

  if (profile === 'legacy') {
    return {
      ok: true,
      profile,
      language: 'excel',
      code: `=${model.factor}*A1${term(model.offset, '').replace(/^\+/, '+')}`,
      execution: 'not-run',
    };
  }

  if (profile === 'vba') {
    return {
      ok: true,
      profile,
      language: 'vb',
      code: [
        'Option Explicit',
        '',
        'Public Function ComposeExample(ByVal x As Double) As Double',
        '    Dim doubled As Double',
        '    Dim adjusted As Double',
        `    doubled = ${vbaNumber(model.factor)} * x`,
        `    adjusted = doubled ${model.offset < 0 ? '-' : '+'} ${vbaNumber(Math.abs(model.offset))}`,
        '    ComposeExample = adjusted',
        'End Function',
      ].join('\n'),
      execution: 'not-run',
    };
  }

  return {
    ok: true,
    profile,
    language: 'typescript',
    code: [
      'function compose(x: number): number {',
      `  const f = (value: number): number => ${factorTerm(model.factor, 'value')};`,
      `  const g = (value: number): number => ${term(model.offset, 'value')};`,
      '  return g(f(x));',
      '}',
      '',
      'function main(workbook: ExcelScript.Workbook): void {',
      '  const sheet = workbook.getActiveWorksheet();',
      "  const value = sheet.getRange('A1').getValue();",
      "  if (typeof value !== 'number') throw new Error('A1 must hold a number.');",
      "  sheet.getRange('B1').setValue(compose(value));",
      '}',
    ].join('\n'),
    execution: 'not-run',
  };
}

/** All four candidate artifacts. Never throws for a finite model. */
export function castAll(model: CompositionCastModel): readonly CastResult[] {
  return EXCEL_PROFILES.map((profile) => castComposition(model, profile));
}
