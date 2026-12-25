/**
 * Lesson content schema, version 5.
 *
 * Lesson bodies are data, not code. They live in `apps/web/src/content/lessons/*.json`
 * and are parsed by this schema at build time and at app start. Unknown keys are
 * rejected, so a typo fails loudly instead of silently dropping text.
 *
 * Version 2 adds the fields that gates G21.07, G22.03 and G23.01 need:
 * - `prerequisites`: the modules and lessons a reader must finish first.
 * - `version`: the compiler and runtime a lesson is checked against.
 * - `provenance`: the exercise class, the origin, the review state and the
 *   source references. A draft item records `pending` and no source, so an
 *   unsourced lesson stays visible as a draft instead of claiming a source.
 * - `practice[].id`: a stable id per question, so a later grading engine can
 *   store attempts against it.
 *
 * Version 3 adds AMD-005 §2.3 (ADR 0012): every code-bearing block says `language`
 * and `kind`, so a highlighter can pick a grammar from the data. Allowed pairs are
 * explicit; a command is Bash or PowerShell, code is TypeScript or JavaScript, a
 * configuration is JSON or JSONC, and an output is plain text.
 *
 * Version 4 adds AMD-010: an optional `visual` block names one typed model that the
 * lesson renders. The model carries its own bounds and constants, so the picture and
 * the text cannot disagree. A lesson without a visual is unchanged.
 *
 * Version 5 adds AMD-007 §7 and §8: `concepts` names the concept registry ids the
 * lesson teaches or uses, and `instructionalContract` records IC01–IC16. Every
 * element says `present` with evidence or `planned`. A verified lesson must present
 * all sixteen elements.
 *
 * A section can also have a `figure`: a diagram document (ADR 0008) with a caption and one
 * question, `statements` (definitions and laws, each with its formula on its own line) and a
 * `table`. In place of a figure it can have a `chart` of one pension idea, or
 * only a `predict` question. A section about evidence says the `evidence` kind of each paragraph. These fields are
 * optional, so version 5 files without them stay valid.
 *
 * Pure: no browser, no React, no file system, no clock.
 */

import { z } from 'zod';
import { compileCommands } from './compiler.ts';
import { CONCEPT_ID_PATTERN } from './concepts.ts';
import type { CourseModule } from './curriculum.ts';
import { diagramDocumentSchema, validateDiagram } from './diagram.ts';
import { compareVersions } from './version.ts';

export const LESSON_SCHEMA_VERSION = 5;

/** The AMD-007 §7 instructional contract, in order. */
export const INSTRUCTIONAL_ELEMENTS = [
  'IC01',
  'IC02',
  'IC03',
  'IC04',
  'IC05',
  'IC06',
  'IC07',
  'IC08',
  'IC09',
  'IC10',
  'IC11',
  'IC12',
  'IC13',
  'IC14',
  'IC15',
  'IC16',
] as const;

export type InstructionalElementId = (typeof INSTRUCTIONAL_ELEMENTS)[number];

/** Block languages the course teaches. `text` means no grammar (AMD-005 §2.1). */
export const BLOCK_LANGUAGES = [
  'typescript',
  'javascript',
  'bash',
  'powershell',
  'json',
  'jsonc',
  'text',
] as const;

export const BLOCK_KINDS = ['code', 'configuration', 'command', 'output'] as const;

export type BlockLanguage = (typeof BLOCK_LANGUAGES)[number];
export type BlockKind = (typeof BLOCK_KINDS)[number];

/** True when the language and the kind form one of the allowed pairs. */
export function isAllowedBlockPair(language: BlockLanguage, kind: BlockKind): boolean {
  return ALLOWED_LANGUAGES[kind].includes(language);
}

/** The only language and kind pairs that make sense (ADR 0012 §2). */
const ALLOWED_LANGUAGES: Readonly<Record<BlockKind, readonly BlockLanguage[]>> = {
  code: ['typescript', 'javascript'],
  configuration: ['json', 'jsonc'],
  command: ['bash', 'powershell'],
  output: ['text'],
};

/** Text ships to the browser as data, so one string is capped. OI-013 tracks the bundle size. */
const MAX_TEXT = 4000;
const MAX_COMMAND = 400;
/** A code step can hold one complete file, so a learner can save it and run it. */
const MAX_CODE = 4000;

const nonBlank = z.string().min(1).regex(/\S/, 'Needs a visible character, not only spaces.');
const textSchema = nonBlank.max(MAX_TEXT);

const localizedTextSchema = z
  .object({
    en: textSchema,
    es: textSchema,
  })
  .strict();

/** The diagram kinds that a lesson page can draw. */
const FIGURE_KINDS = ['directed-graph', 'commutative-diagram', 'state-machine'] as const;

/** One question about the figure. The page gives the feedback and stores nothing. */
const figureCheckSchema = z
  .object({
    question: localizedTextSchema,
    options: z
      .array(
        z
          .object({ text: localizedTextSchema, correct: z.boolean(), feedback: localizedTextSchema })
          .strict(),
      )
      .min(2)
      .max(4),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.options.filter((option) => option.correct).length !== 1) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Exactly one option must be correct.' });
    }
  });

/**
 * A figure is a diagram document and the words around it. The semantic checks of `diagram.ts` run
 * here, so a square that says it commutes must state an equation between two parallel paths.
 * `values` puts one sample value under an object.
 */
const twoResults = z
  .object({
    left: z.array(nonBlank).min(1),
    right: z.array(nonBlank).min(1),
    leftValue: nonBlank.max(40),
    rightValue: nonBlank.max(40),
  })
  .strict();
const sampleValues = z.record(z.string(), nonBlank.max(40));

const figureSchema = z
  .object({
    caption: localizedTextSchema,
    diagram: diagramDocumentSchema,
    values: sampleValues.optional(),
    /** Values that belong to one equation only, by the id of the equation. */
    equationValues: z.record(z.string(), sampleValues).optional(),
    /** What the numbers in the figure count, such as cents. */
    unit: localizedTextSchema.optional(),
    /** The objects whose value is an amount of money. The unit names the money in words. */
    money: z.array(nonBlank).min(1).optional(),
    /** A counterexample: two paths with the same ends that give two different values. */
    differs: twoResults.optional(),
    check: figureCheckSchema,
    /** What the drawing changes to when the learner gives the correct answer. */
    after: z
      .object({
        values: sampleValues.optional(),
        /** New words for an object or an arrow, by its id. */
        labels: z.record(z.string(), nonBlank.max(40)).optional(),
        unit: localizedTextSchema.optional(),
        /** The equation in the new words. */
        statement: nonBlank.max(120).optional(),
        /** The results of the two paths, equal or different. They replace the equation. */
        results: twoResults.optional(),
      })
      .strict()
      .refine((value) => Object.keys(value).length > 0, 'The answer must change the drawing.')
      .optional(),
  })
  .strict()
  .superRefine(({ diagram, values, equationValues, unit, money, differs, after }, ctx) => {
    const fail = (path: string, message: string): void => {
      ctx.addIssue({ code: 'custom', path: [path], message });
    };
    if (diagram.kind !== 'directed-graph' && diagram.kind !== 'commutative-diagram' && diagram.kind !== 'state-machine') {
      fail('diagram', `A lesson figure must be one of: ${FIGURE_KINDS.join(', ')}.`);
      return;
    }
    for (const issue of validateDiagram(diagram)) fail('diagram', `${issue.path}: ${issue.message}`);
    const ids = (diagram.kind === 'state-machine' ? diagram.states : diagram.objects).map((item) => item.id);
    const placed = diagram.layout?.nodes ?? [];
    if ([...ids].sort().join() !== placed.map((node) => node.id).sort().join()) {
      fail('diagram', 'The layout must place each object one time.');
    }
    if (placed.some(({ x, y }) => !Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x > 4 || y > 4)) {
      fail('diagram', 'A layout position must be a whole column and row from 0 to 4.');
    }
    if (new Set(placed.map(({ x, y }) => `${x},${y}`)).size !== placed.length) {
      fail('diagram', 'Two objects have the same position.');
    }
    for (const key of [values, after?.values, ...Object.values(equationValues ?? {})].flatMap((set) => Object.keys(set ?? {}))) {
      if (!ids.includes(key)) fail('values', `Object ${key} is not in the diagram.`);
    }
    const arrows = diagram.kind === 'state-machine' ? [] : diagram.arrows;
    const equations = diagram.kind === 'state-machine' ? [] : diagram.equations;
    for (const key of Object.keys(equationValues ?? {})) {
      if (!equations.some((equation) => equation.id === key)) fail('equationValues', `Equation ${key} is not in the diagram.`);
    }
    for (const key of Object.keys(after?.labels ?? {})) {
      if (![...ids, ...arrows.map((arrow) => arrow.id)].includes(key)) fail('after', `Nothing in the diagram has the id ${key}.`);
    }
    if (after?.statement !== undefined && (equations.length !== 1 || after.results !== undefined)) {
      fail('after', 'New words for the equation need exactly one equation that stays.');
    }
    if (money !== undefined) {
      if (unit === undefined) fail('money', 'An amount of money needs a unit in words.');
      if (money.some((id) => values?.[id] === undefined)) fail('money', 'Each amount of money needs a value.');
    }
    const checkPaths = (field: string, paths: z.infer<typeof twoResults>): void => {
      const ends = [paths.left, paths.right].map((path) => {
        const steps = path.map((id) => arrows.find((arrow) => arrow.id === id));
        const joined = steps.every((step, index) => step !== undefined && (index === 0 || steps[index - 1]?.to === step.from));
        return joined ? `${steps[0]?.from} ${steps.at(-1)?.to}` : null;
      });
      if (ends[0] === null || ends[0] !== ends[1]) fail(field, 'The two paths must run and have the same ends.');
    };
    if (after?.results !== undefined) checkPaths('after', after.results);
    if (differs !== undefined) {
      checkPaths('differs', differs);
      if (differs.leftValue === differs.rightValue) fail('differs', 'A counterexample needs two different values.');
      if (equations.length > 0) fail('differs', 'A counterexample states no equation.');
    }
  });

/**
 * A chart of one idea: a line of service, a step function of the years, the pay of some months, or
 * tasks that wait for each other. The learner changes one value and reads the result. The page
 * calculates each result from these numbers, so the drawing and the text below it cannot disagree.
 */
const chartWords = {
  caption: localizedTextSchema,
  /** The name of the value that the learner moves. */
  input: localizedTextSchema,
  start: z.number().min(0),
  check: figureCheckSchema,
};
const wholeAmount = z.number().int().min(0).max(1_000_000_000);

/** A rule about some facts: the id of one fact, or a group of rules. */
export type TruthRule =
  | string
  | { readonly not: TruthRule }
  | { readonly all: readonly TruthRule[] }
  | { readonly any: readonly TruthRule[] };
const truthRuleSchema: z.ZodType<TruthRule> = z.lazy(() =>
  z.union([
    nonBlank,
    z.object({ not: truthRuleSchema }).strict(),
    z.object({ all: z.array(truthRuleSchema).min(2) }).strict(),
    z.object({ any: z.array(truthRuleSchema).min(2) }).strict(),
  ]),
);
const factsOf = (rule: TruthRule): readonly string[] =>
  typeof rule === 'string' ? [rule] : 'not' in rule ? factsOf(rule.not) : ('all' in rule ? rule.all : rule.any).flatMap(factsOf);
const limitFields = { from: z.number().min(0) };
const chartSchema = z
  .discriminatedUnion('kind', [
    z
      .object({
        ...chartWords,
        kind: z.literal('service-timeline'),
        max: z.number().int().min(2).max(12),
        bands: z.array(z.object({ ...limitFields, label: localizedTextSchema }).strict()).min(2).max(4),
      })
      .strict(),
    z
      .object({
        ...chartWords,
        kind: z.literal('vesting-steps'),
        max: z.number().int().min(2).max(12),
        /** The name of the function that the chart draws. */
        call: nonBlank.max(40),
        bands: z.array(z.object({ ...limitFields, percent: z.number().min(0).max(100) }).strict()).min(2).max(4),
      })
      .strict(),
    z
      .object({
        ...chartWords,
        kind: z.literal('cash-flow'),
        unit: localizedTextSchema,
        whole: localizedTextSchema,
        part: localizedTextSchema,
        /** The words for a period in which the whole is 0, so the rate has no value. */
        none: localizedTextSchema,
        periods: z.array(z.object({ whole: wholeAmount, part: wholeAmount }).strict()).min(2).max(8),
      })
      .strict(),
    z
      .object({
        ...chartWords,
        /** Tasks that start in order, with a limit that the learner selects. */
        kind: z.literal('schedule'),
        unit: localizedTextSchema,
        /** The largest limit that the rule permits. */
        permitted: z.number().int().min(1).optional(),
        tasks: z
          .array(z.object({ name: localizedTextSchema, seconds: z.number().int().min(1).max(9) }).strict())
          .min(2)
          .max(6),
      })
      .strict(),
    z
      .object({
        ...chartWords,
        /** Boxes in boxes. A set names the set that it is inside, and the first set is the largest. */
        kind: z.literal('nested-sets'),
        unit: localizedTextSchema.optional(),
        sets: z
          .array(
            z
              .object({
                label: nonBlank.max(24),
                inside: nonBlank.max(24).optional(),
                /** An amount to add, or some values that are in no smaller set. */
                own: z.union([wholeAmount, localizedTextSchema]),
              })
              .strict(),
          )
          .min(2)
          .max(6),
      })
      .strict(),
    z
      .object({
        ...chartWords,
        /** Two sets, their union, a third set that crosses it, and the intersection, in this order. */
        kind: z.literal('overlap'),
        sets: z.array(z.object({ label: nonBlank.max(24), meaning: localizedTextSchema }).strict()).length(5),
      })
      .strict(),
    z
      .object({
        ...chartWords,
        /** An amount goes down by one payment at a time. The learner selects the payment. */
        kind: z.literal('staircase'),
        unit: localizedTextSchema,
        total: wholeAmount.min(1),
        choices: z.array(wholeAmount.min(1)).min(2).max(5),
      })
      .strict(),
    z
      .object({
        ...chartWords,
        /** Each combination of two or three facts, with the answer of the rule that the learner selects. */
        kind: z.literal('truth-grid'),
        facts: z.array(z.object({ id: nonBlank.max(8), label: localizedTextSchema }).strict()).min(2).max(3),
        rules: z.array(z.object({ label: nonBlank.max(32), rule: truthRuleSchema }).strict()).min(2).max(4),
        /** The facts that are true for one member. The grid marks this case. */
        member: z.array(nonBlank).optional(),
      })
      .strict(),
    z
      .object({
        ...chartWords,
        /** Each result is the change from the value before it. The first result is 0. */
        kind: z.literal('window'),
        unit: localizedTextSchema,
        values: z.array(wholeAmount).min(3).max(5),
      })
      .strict(),
    z
      .object({
        ...chartWords,
        /** The steps of two programs for a list of n different items. */
        kind: z.literal('growth'),
        choices: z.array(z.number().int().min(1).max(10_000)).min(2).max(5),
        curves: z
          .array(z.object({ label: nonBlank.max(24), steps: z.enum(['each', 'pairs']) }).strict())
          .length(2),
      })
      .strict(),
  ])
  .superRefine((chart, ctx) => {
    const fail = (path: string, message: string): void => {
      ctx.addIssue({ code: 'custom', path: [path], message });
    };
    if (chart.kind === 'cash-flow') {
      if (!Number.isInteger(chart.start) || chart.start < 1 || chart.start > chart.periods.length) {
        fail('start', 'The start must be the number of one period.');
      }
      if (chart.periods.some(({ whole, part }) => part > whole)) {
        fail('periods', 'The part cannot be larger than the whole.');
      }
      if (chart.periods.every(({ whole }) => whole === 0)) fail('periods', 'One period must have an amount.');
      return;
    }
    if (chart.kind === 'schedule') {
      const count = chart.tasks.length;
      if (!Number.isInteger(chart.start) || chart.start < 1 || chart.start > count) {
        fail('start', 'The start must be a limit from 1 to the number of tasks.');
      }
      if ((chart.permitted ?? 1) > count) fail('permitted', 'The permitted limit is larger than the number of tasks.');
      return;
    }
    if (chart.kind === 'staircase' || chart.kind === 'growth') {
      if (!chart.choices.includes(chart.start)) fail('start', 'The start must be one of the choices.');
      if (chart.choices.some((choice, index) => index > 0 && choice <= chart.choices[index - 1]!)) {
        fail('choices', 'The choices must go up.');
      }
      if (chart.kind === 'staircase' && chart.total / chart.choices[0]! > 6) fail('choices', 'A staircase has at most 6 steps.');
      return;
    }
    if (chart.kind === 'nested-sets' || chart.kind === 'overlap' || chart.kind === 'truth-grid' || chart.kind === 'window') {
      const count = chart.kind === 'truth-grid' ? chart.rules.length : chart.kind === 'window' ? chart.values.length : chart.sets.length;
      if (!Number.isInteger(chart.start) || chart.start < 1 || chart.start > count) {
        fail('start', 'The start must be the number of one item.');
      }
      if (chart.kind === 'nested-sets') {
        chart.sets.forEach((set, index) => {
          const outer = chart.sets.findIndex((item) => item.label === set.inside);
          if (index === 0 ? set.inside !== undefined : outer < 0 || outer >= index) {
            fail('sets', `${set.label} must be inside a set that comes before it.`);
          }
        });
        if (new Set(chart.sets.map((set) => typeof set.own)).size > 1) fail('sets', 'All the sets have amounts, or none.');
        if (new Set(chart.sets.map((set) => set.label)).size < count) fail('sets', 'Each set needs its own label.');
      }
      if (chart.kind === 'truth-grid') {
        const known = chart.facts.map((fact) => fact.id);
        for (const id of [...chart.rules.flatMap(({ rule }) => factsOf(rule)), ...(chart.member ?? [])]) {
          if (!known.includes(id)) fail('rules', `There is no fact with the id ${id}.`);
        }
      }
      return;
    }
    if (chart.start > chart.max) fail('start', 'The start must be on the axis.');
    const limits = chart.bands.map((band) => band.from);
    if (limits[0] !== 0 || limits.some((from, index) => index > 0 && from <= limits[index - 1]!)) {
      fail('bands', 'The bands must start at 0 and go up.');
    }
    if (limits.at(-1)! >= chart.max) fail('bands', 'Each band must start before the end of the axis.');
  });

/** A definition or a law. It has its own block, so a learner can find it without the prose. */
const statementSchema = z
  .object({
    kind: z.enum(['definition', 'law']),
    name: localizedTextSchema,
    /** Mathematics or TypeScript, the same in both languages. A law must have one. */
    formula: nonBlank.max(200).optional(),
    meaning: localizedTextSchema,
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.kind === 'law' && value.formula === undefined) {
      ctx.addIssue({ code: 'custom', path: ['formula'], message: 'A law needs a formula.' });
    }
  });

/** A small table. The first column names the row. */
const tableSchema = z
  .object({
    caption: localizedTextSchema,
    columns: z.array(localizedTextSchema).min(2).max(6),
    rows: z.array(z.array(localizedTextSchema)).min(2).max(12),
  })
  .strict()
  .superRefine(({ columns, rows }, ctx) => {
    rows.forEach((row, index) => {
      if (row.length !== columns.length) {
        ctx.addIssue({ code: 'custom', path: ['rows', index], message: 'Each row needs one cell for each column.' });
      }
    });
  });

export const EVIDENCE_KINDS = ['compiler', 'tests', 'proof', 'limits'] as const;

const sectionSchema = z
  .object({
    heading: localizedTextSchema,
    paragraphs: z.array(localizedTextSchema).min(1),
    /** Which check each paragraph is about, in the same order. */
    evidence: z.array(z.enum(EVIDENCE_KINDS)).optional(),
    statements: z.array(statementSchema).min(1).max(5).optional(),
    table: tableSchema.optional(),
    figure: figureSchema.optional(),
    chart: chartSchema.optional(),
    /** One question to answer before the next section. A figure and a chart have their own question. */
    predict: figureCheckSchema.optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.figure !== undefined && value.chart !== undefined) {
      ctx.addIssue({ code: 'custom', path: ['chart'], message: 'A section has one figure or one chart.' });
    }
    if (value.predict !== undefined && (value.figure !== undefined || value.chart !== undefined)) {
      ctx.addIssue({ code: 'custom', path: ['predict'], message: 'The figure of this section has a question.' });
    }
    if (value.evidence !== undefined && value.evidence.length !== value.paragraphs.length) {
      ctx.addIssue({ code: 'custom', path: ['evidence'], message: 'Each paragraph needs one evidence kind.' });
    }
  });

/** A block of code, a command or literal text, with the language it is written in. */
const blockFields = {
  /** The exact bytes a reader copies. Highlighting never rewrites this. */
  text: nonBlank.max(MAX_CODE),
  language: z.enum(BLOCK_LANGUAGES),
  kind: z.enum(BLOCK_KINDS),
};

const blockSchema = z
  .object(blockFields)
  .strict()
  .superRefine((value, ctx) => {
    if (!ALLOWED_LANGUAGES[value.kind].includes(value.language)) {
      ctx.addIssue({
        code: 'custom',
        path: ['language'],
        message: `A ${value.kind} block uses ${ALLOWED_LANGUAGES[value.kind].join(' or ')}.`,
      });
    }
  });

const stepSchema = z
  .object({ ...blockFields, comment: localizedTextSchema })
  .strict()
  .superRefine((value, ctx) => {
    if (!ALLOWED_LANGUAGES[value.kind].includes(value.language)) {
      ctx.addIssue({
        code: 'custom',
        path: ['language'],
        message: `A ${value.kind} block uses ${ALLOWED_LANGUAGES[value.kind].join(' or ')}.`,
      });
    }
  });

const practiceSchema = z
  .object({
    id: z.string().regex(/^M\d{2}\.L[1-9]\d?\.P[1-9]\d?$/, 'Exercise id must look like M01.L1.P1.'),
    question: localizedTextSchema,
    answer: localizedTextSchema,
    /** The answer as a code block, when the answer gives a command or a snippet. */
    code: blockSchema.optional(),
  })
  .strict();

/** Exercise classes from AMD-003. A lesson may carry more than one. */
export const EXERCISE_CLASSES = ['EX-001', 'EX-002', 'EX-003', 'EX-004'] as const;

/** Exercise origin, AMD-002 §5 plus `original` for AMD-003 EX-003 and EX-004. */
export const EXERCISE_ORIGINS = [
  'official-example',
  'official-test',
  'documented-rule-adaptation',
  'mathematical-or-domain-adaptation',
  'original',
] as const;

/** The seven approved application domains, AMD-003 §2. No eighth domain. */
export const APPROVED_DOMAINS = [
  'pensions',
  'insurance',
  'finance',
  'accounting',
  'statistics',
  'databases',
  'physics',
] as const;

export const PROVENANCE_STATUSES = ['pending', 'verified', 'blocked'] as const;

const sourceRefSchema = z
  .object({
    /** Stable id of a record in the source manifest (phase 3). */
    sourceId: nonBlank.max(64),
    /** Section, heading or test name inside the source. */
    locator: nonBlank.max(300),
    /** The claim in this lesson that the locator supports. */
    supportedClaim: nonBlank.max(500),
  })
  .strict();

const uniqueList = (values: readonly string[]): boolean => new Set(values).size === values.length;

const provenanceSchema = z
  .object({
    status: z.enum(PROVENANCE_STATUSES),
    classification: z.array(z.enum(EXERCISE_CLASSES)).min(1),
    origin: z.enum(EXERCISE_ORIGINS),
    domain: z.enum(APPROVED_DOMAINS).nullable(),
    sourceRefs: z.array(sourceRefSchema),
    /** How the item departs from its source, or how it was written. Always required. */
    adaptationDescription: nonBlank.max(1000),
    reviewStatus: z.enum(['draft', 'verified', 'blocked']),
  })
  .strict()
  .superRefine((value, ctx) => {
    const fail = (path: (string | number)[], message: string): void => {
      ctx.addIssue({ code: 'custom', path, message });
    };

    if (!uniqueList(value.classification)) {
      fail(['classification'], 'List each class once.');
    }

    if (value.status === 'pending' && value.reviewStatus !== 'draft') {
      fail(['reviewStatus'], 'A pending item is a draft.');
    }
    if (value.status === 'blocked' && value.reviewStatus !== 'blocked') {
      fail(['reviewStatus'], 'A blocked item must be marked blocked.');
    }
    if (value.status === 'verified') {
      if (value.reviewStatus !== 'verified') {
        fail(['reviewStatus'], 'A verified item needs reviewStatus verified.');
      }
      if (value.sourceRefs.length === 0) {
        fail(['sourceRefs'], 'A verified item needs at least one source reference.');
      }
    }

    if (value.classification.includes('EX-001') && value.origin !== 'official-example' && value.origin !== 'official-test') {
      fail(['origin'], 'EX-001 comes from an official example or an official compiler test.');
    }

    if (value.classification.includes('EX-004') && value.domain === null) {
      fail(['domain'], 'EX-004 names one of the seven approved domains.');
    }
    if (!value.classification.includes('EX-004') && value.domain !== null) {
      fail(['domain'], 'Only EX-004 carries an application domain.');
    }

    const seen = new Set<string>();
    value.sourceRefs.forEach((ref, index) => {
      const key = `${ref.sourceId}|${ref.locator}`;
      if (seen.has(key)) fail(['sourceRefs', index], 'This reference is listed twice.');
      seen.add(key);
    });
  });

const instructionalElementSchema = z
  .object({
    status: z.enum(['present', 'planned']),
    /** Where the element is, for example `sections.0`. Required when present. */
    evidence: nonBlank.max(300).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.status === 'present' && value.evidence === undefined) {
      ctx.addIssue({ code: 'custom', path: ['evidence'], message: 'A present element names its evidence.' });
    }
    if (value.status === 'planned' && value.evidence !== undefined) {
      ctx.addIssue({ code: 'custom', path: ['evidence'], message: 'A planned element has no evidence yet.' });
    }
  });

const instructionalContractSchema = z
  .object({
    IC01: instructionalElementSchema,
    IC02: instructionalElementSchema,
    IC03: instructionalElementSchema,
    IC04: instructionalElementSchema,
    IC05: instructionalElementSchema,
    IC06: instructionalElementSchema,
    IC07: instructionalElementSchema,
    IC08: instructionalElementSchema,
    IC09: instructionalElementSchema,
    IC10: instructionalElementSchema,
    IC11: instructionalElementSchema,
    IC12: instructionalElementSchema,
    IC13: instructionalElementSchema,
    IC14: instructionalElementSchema,
    IC15: instructionalElementSchema,
    IC16: instructionalElementSchema,
  })
  .strict();

const conceptIdListSchema = z
  .array(z.string().regex(CONCEPT_ID_PATTERN, 'Concept id must look like C-SHELL-PATHS.'))
  .superRefine((value, ctx) => {
    if (!uniqueList(value)) ctx.addIssue({ code: 'custom', message: 'List each concept once.' });
  });

const prerequisitesSchema = z
  .object({
    modules: z.array(z.string().regex(/^M\d{2}$/, 'Module id must look like M01.')),
    lessons: z.array(z.string().regex(/^M\d{2}\.L[1-9]\d?$/, 'Lesson id must look like M01.L1.')),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (!uniqueList(value.modules)) ctx.addIssue({ code: 'custom', path: ['modules'], message: 'List each module once.' });
    if (!uniqueList(value.lessons)) ctx.addIssue({ code: 'custom', path: ['lessons'], message: 'List each lesson once.' });
  });

const versionSchema = z
  .object({
    /** Lowest compiler version that compiles this lesson. The release must not be older. */
    minimum: z.string().regex(/^\d+\.\d+\.\d+$/, 'Use an exact version like 7.0.2.'),
    /** Feature ids from `docs/typescript-features.json`. Empty when the lesson uses no syntax. */
    features: z.array(z.string().regex(/^[a-z0-9-]+$/, 'Feature ids use lower case, digits and hyphens.')),
    /** Compiler options the lesson depends on, for example `strict`. */
    compilerOptions: z.array(nonBlank.max(64)),
    runtime: z
      .object({
        node: nonBlank.max(32),
        browser: nonBlank.max(32),
      })
      .strict(),
    compatibility: z.enum(['compatible', 'migration-required', 'unsupported']),
    /** Deprecated constructs the lesson mentions, with the replacement. */
    deprecations: z.array(nonBlank.max(200)),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (!uniqueList(value.features)) ctx.addIssue({ code: 'custom', path: ['features'], message: 'List each feature once.' });
    if (!uniqueList(value.compilerOptions)) {
      ctx.addIssue({ code: 'custom', path: ['compilerOptions'], message: 'List each option once.' });
    }
  });

/**
 * The accepted answers an exercise is checked against. Each step is one line, and a step
 * lists every form the lesson accepts. The entries are commands in the exercise language,
 * so the check compares words, not strings.
 */
const exerciseGradingSchema = z
  .object({
    steps: z
      .array(
        z
          .object({
            accepts: z.array(nonBlank.max(MAX_COMMAND)).min(1).max(8),
          })
          .strict(),
      )
      .min(1)
      .max(20),
  })
  .strict()
  .superRefine((value, ctx) => {
    /** Words of each accepted form, so one command cannot satisfy two steps. */
    const seenForms = new Map<string, number>();
    for (const [stepIndex, step] of value.steps.entries()) {
      if (!uniqueList(step.accepts)) {
        ctx.addIssue({
          code: 'custom',
          path: ['steps', stepIndex, 'accepts'],
          message: 'List each accepted form once.',
        });
      }
      for (const [acceptIndex, answer] of step.accepts.entries()) {
        const compiled = compileCommands(answer);
        if (compiled.diagnostics.length > 0) {
          ctx.addIssue({
            code: 'custom',
            path: ['steps', stepIndex, 'accepts', acceptIndex],
            message: 'Close every quote in an accepted answer.',
          });
        }
        if (compiled.commands.length !== 1) {
          ctx.addIssue({
            code: 'custom',
            path: ['steps', stepIndex, 'accepts', acceptIndex],
            message: 'An accepted answer is one command on one line.',
          });
        }

        const command = compiled.commands[0];
        if (command === undefined) continue;
        const key = JSON.stringify([command.words, command.live ?? []]);
        const firstStep = seenForms.get(key);
        if (firstStep === undefined) {
          seenForms.set(key, stepIndex);
        } else {
          ctx.addIssue({
            code: 'custom',
            path: ['steps', stepIndex, 'accepts', acceptIndex],
            message: `This form already belongs to step ${firstStep + 1}.`,
          });
        }
      }
    }
  });

const exerciseSchema = z
  .object({
    id: z.string().regex(/^M\d{2}\.L[1-9]\d?\.E[1-9]\d?$/, 'Exercise id must look like M01.L2.E1.'),
    prompt: localizedTextSchema,
    /** What the editor holds before the learner types. May be empty. */
    starter: z.string().max(MAX_TEXT),
    language: z.enum(BLOCK_LANGUAGES),
    kind: z.enum(BLOCK_KINDS),
    /** The accepted answers. Absent when the exercise is not checked. */
    grading: exerciseGradingSchema.optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (!isAllowedBlockPair(value.language, value.kind)) {
      ctx.addIssue({
        code: 'custom',
        path: ['language'],
        message: `A ${value.kind} exercise uses ${ALLOWED_LANGUAGES[value.kind].join(' or ')}.`,
      });
    }
    if (value.grading !== undefined && value.kind !== 'command') {
      ctx.addIssue({
        code: 'custom',
        path: ['grading'],
        message: 'Only a command exercise can be checked against accepted lines.',
      });
    }
  });

/** A visual model that a lesson renders. One kind today; add a kind with its tests. */
const compositionVisualSchema = z
  .object({
    kind: z.literal('composition'),
    title: localizedTextSchema,
    caption: localizedTextSchema,
    model: z
      .object({
        min: z.number().int().min(0).max(1000),
        max: z.number().int().min(1).max(1000),
        initial: z.number().int().min(0).max(1000),
        stride: z.number().int().min(1).max(100).optional(),
        factor: z.number().int().min(1).max(12),
        offset: z.number().int().min(-1000).max(1000),
      })
      .strict(),
    /** What each value is, in the order A, B, C. */
    names: z.tuple([localizedTextSchema, localizedTextSchema, localizedTextSchema]).optional(),
    /** The unit of the three values. A visual with a unit shows its values as money. */
    unit: localizedTextSchema.optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.model.min >= value.model.max) {
      ctx.addIssue({ code: 'custom', path: ['model', 'min'], message: 'min must be smaller than max.' });
    }
    if (value.model.initial < value.model.min || value.model.initial > value.model.max) {
      ctx.addIssue({ code: 'custom', path: ['model', 'initial'], message: 'initial must be inside the range.' });
    }
    const { min, max, initial, stride = 1 } = value.model;
    if ((initial - min) % stride !== 0 || (max - min) % stride !== 0) {
      ctx.addIssue({ code: 'custom', path: ['model', 'stride'], message: 'initial and max must be on a stride from min.' });
    }
  });

const visualSchema = z.discriminatedUnion('kind', [compositionVisualSchema]);

export const lessonContentSchema = z
  .object({
    schemaVersion: z.literal(LESSON_SCHEMA_VERSION, {
      message: `Only schema version ${LESSON_SCHEMA_VERSION} is supported.`,
    }),
    id: z.string().regex(/^M\d{2}\.L[1-9]\d?$/, 'Lesson id must look like M01.L1.'),
    moduleId: z.string().regex(/^M\d{2}$/, 'Module id must look like M01.'),
    title: localizedTextSchema,
    /** Concept registry ids that this lesson teaches or uses. */
    concepts: conceptIdListSchema,
    /** The AMD-007 §7 checklist. Every key is required; an absent element is `planned`. */
    instructionalContract: instructionalContractSchema,
    prerequisites: prerequisitesSchema,
    version: versionSchema,
    provenance: provenanceSchema,
    objectives: z.array(localizedTextSchema).min(1),
    sections: z.array(sectionSchema).min(1),
    example: z
      .object({
        intro: localizedTextSchema,
        steps: z.array(stepSchema).min(1),
        notes: z.array(localizedTextSchema),
      })
      .strict(),
    practice: z.array(practiceSchema).min(1),
    /** One editable exercise per lesson. The text is stored on this device and checked here. */
    exercise: exerciseSchema.optional(),
    /** A typed model that the lesson draws and steps through. */
    visual: visualSchema.optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.exercise !== undefined && !value.exercise.id.startsWith(`${value.id}.`)) {
      ctx.addIssue({
        code: 'custom',
        path: ['exercise', 'id'],
        message: `Exercise id must start with ${value.id}.`,
      });
    }
    if (value.prerequisites.lessons.includes(value.id)) {
      ctx.addIssue({ code: 'custom', path: ['prerequisites', 'lessons'], message: 'A lesson cannot require itself.' });
    }
    if (value.provenance.status === 'verified') {
      for (const element of INSTRUCTIONAL_ELEMENTS) {
        if (value.instructionalContract[element].status !== 'present') {
          ctx.addIssue({
            code: 'custom',
            path: ['instructionalContract', element],
            message: 'A verified lesson presents every IC01–IC16 element.',
          });
        }
      }
    }
    const ids = value.practice.map((item) => item.id);
    if (!uniqueList(ids)) {
      ctx.addIssue({ code: 'custom', path: ['practice'], message: 'Two questions use the same id.' });
    }
    for (const [index, item] of value.practice.entries()) {
      if (!item.id.startsWith(`${value.id}.`)) {
        ctx.addIssue({
          code: 'custom',
          path: ['practice', index, 'id'],
          message: `Exercise id must start with ${value.id}.`,
        });
      }
    }
  });

/**
 * Migrate a version 2 lesson to version 3, byte for byte. Every v2 step was a shell
 * command, so it becomes `{ text, language: 'bash', kind: 'command' }`. A document that
 * is not version 2 is returned unchanged, so a second call changes nothing.
 */
export function migrateLessonV4ToV5(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null) return raw;
  const document = raw as Record<string, unknown>;
  if (document.schemaVersion !== 4) return raw;
  const planned = { status: 'planned' };
  return {
    ...document,
    schemaVersion: 5,
    concepts: Array.isArray(document.concepts) ? document.concepts : [],
    instructionalContract: Object.fromEntries(
      INSTRUCTIONAL_ELEMENTS.map((element) => [element, planned]),
    ),
  };
}

export function migrateLessonV2ToV3(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null) return raw;
  const document = raw as Record<string, unknown>;
  if (document.schemaVersion !== 2) return raw;

  const migrated: Record<string, unknown> = { ...document, schemaVersion: 3 };
  const example = document.example;
  if (typeof example !== 'object' || example === null) return migrated;

  const block = example as Record<string, unknown>;
  if (!Array.isArray(block.steps)) return migrated;

  migrated.example = {
    ...block,
    steps: block.steps.map((step) => {
      if (typeof step !== 'object' || step === null) return step;
      const { command, ...rest } = step as Record<string, unknown>;
      return { ...rest, text: command, language: 'bash', kind: 'command' };
    }),
  };
  return migrated;
}

export type LocalizedContent = z.infer<typeof localizedTextSchema>;
export type InstructionalElement = z.infer<typeof instructionalElementSchema>;
export type InstructionalContract = z.infer<typeof instructionalContractSchema>;
export type LessonSection = z.infer<typeof sectionSchema>;
export type LessonFigure = z.infer<typeof figureSchema>;
export type LessonChart = z.infer<typeof chartSchema>;
export type LessonStep = z.infer<typeof stepSchema>;
export type PracticeItem = z.infer<typeof practiceSchema>;
export type LessonExercise = z.infer<typeof exerciseSchema>;
export type ExerciseGrading = z.infer<typeof exerciseGradingSchema>;
export type LessonVisual = z.infer<typeof visualSchema>;
export type LessonPrerequisites = z.infer<typeof prerequisitesSchema>;
export type LessonVersion = z.infer<typeof versionSchema>;
export type SourceRef = z.infer<typeof sourceRefSchema>;
export type LessonProvenance = z.infer<typeof provenanceSchema>;
export type LessonContent = z.infer<typeof lessonContentSchema>;

export interface ContentParseError {
  /** Field path inside the document, for example `sections.0.heading.es`. `root` is the whole document. */
  readonly field: string;
  readonly message: string;
}

export type ContentParseResult =
  | { readonly ok: true; readonly lesson: LessonContent }
  | { readonly ok: false; readonly errors: readonly ContentParseError[] };

/** Parse one lesson document. Returns every problem, not only the first. */
export function parseLessonContent(raw: unknown): ContentParseResult {
  const parsed = lessonContentSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => ({
        field: issue.path.length === 0 ? 'root' : issue.path.join('.'),
        message: issue.message,
      })),
    };
  }
  return { ok: true, lesson: parsed.data };
}

export type ContentIssueCode =
  | 'NO_CONCEPTS'
  | 'UNKNOWN_CONCEPT'
  | 'CONCEPT_ORDER'
  | 'DUPLICATE_CONTENT'
  | 'MODULE_MISMATCH'
  | 'UNKNOWN_MODULE'
  | 'UNKNOWN_LESSON'
  | 'NOT_AUTHORED'
  | 'CONTENT_MISSING'
  | 'TITLE_MISMATCH'
  | 'UNKNOWN_PREREQUISITE'
  | 'PREREQUISITE_ORDER'
  | 'VERSION_MISMATCH'
  | 'UNKNOWN_FEATURE';

export interface ContentIssue {
  readonly code: ContentIssueCode;
  readonly subject: string;
  readonly detail: string;
}

/** What the caller knows about the release: the pinned compiler and the feature inventory. */
export interface LessonSetChecks {
  readonly targetVersion?: string;
  readonly features?: readonly string[];
  /** The concept registry, so a lesson cannot cite an unknown or future concept. */
  readonly concepts?: readonly { readonly id: string; readonly introducedIn?: string }[];
}

/**
 * Cross-checks lesson documents against the curriculum: every document must name a
 * real module and a real lesson, the `authored` flags must match the content set,
 * prerequisites must exist and come earlier, and the version metadata must match the
 * release when the caller passes it.
 */
export function validateLessonSet(
  lessons: readonly LessonContent[],
  modules: readonly CourseModule[],
  checks: LessonSetChecks = {},
): readonly ContentIssue[] {
  const issues: ContentIssue[] = [];
  const moduleById = new Map(modules.map((module) => [module.id, module] as const));
  const seen = new Set<string>();
  const featureIds = checks.features === undefined ? undefined : new Set(checks.features);
  const conceptById = new Map(
    (checks.concepts ?? []).map((concept) => [concept.id, concept] as const),
  );

  const order = new Map<string, number>();
  let step = 0;
  for (const courseModule of modules) {
    for (const ref of courseModule.lessons) {
      order.set(ref.id, step);
      step += 1;
    }
  }

  for (const lesson of lessons) {
    if (seen.has(lesson.id)) {
      issues.push({ code: 'DUPLICATE_CONTENT', subject: lesson.id, detail: 'Two files use this lesson id.' });
    }
    seen.add(lesson.id);

    if (!lesson.id.startsWith(`${lesson.moduleId}.`)) {
      issues.push({
        code: 'MODULE_MISMATCH',
        subject: lesson.id,
        detail: `Lesson id does not start with ${lesson.moduleId}.`,
      });
    }

    if (
      checks.targetVersion !== undefined &&
      compareVersions(lesson.version.minimum, checks.targetVersion) > 0
    ) {
      issues.push({
        code: 'VERSION_MISMATCH',
        subject: lesson.id,
        detail: `Lesson needs ${lesson.version.minimum}; the release targets the older ${checks.targetVersion}.`,
      });
    }

    if (featureIds !== undefined) {
      for (const feature of lesson.version.features) {
        if (!featureIds.has(feature)) {
          issues.push({
            code: 'UNKNOWN_FEATURE',
            subject: lesson.id,
            detail: `Feature ${feature} is not in the version inventory.`,
          });
        }
      }
    }

    if (lesson.concepts.length === 0) {
      issues.push({
        code: 'NO_CONCEPTS',
        subject: lesson.id,
        detail: 'The lesson names no concept from the registry.',
      });
    }
    for (const conceptId of lesson.concepts) {
      const concept = conceptById.get(conceptId);
      if (checks.concepts !== undefined && concept === undefined) {
        issues.push({
          code: 'UNKNOWN_CONCEPT',
          subject: lesson.id,
          detail: `Concept ${conceptId} is not in the registry.`,
        });
        continue;
      }
      if (concept?.introducedIn !== undefined) {
        const conceptRank = order.get(concept.introducedIn);
        if (conceptRank === undefined) {
          issues.push({
            code: 'CONCEPT_ORDER',
            subject: lesson.id,
            detail: `Concept ${conceptId} is introduced in ${concept.introducedIn}, which is not in the teaching order.`,
          });
        } else if (conceptRank > (order.get(lesson.id) ?? 0)) {
          issues.push({
            code: 'CONCEPT_ORDER',
            subject: lesson.id,
            detail: `Concept ${conceptId} is introduced after this lesson.`,
          });
        }
      }
    }

    for (const prerequisite of lesson.prerequisites.modules) {
      if (!moduleById.has(prerequisite)) {
        issues.push({
          code: 'UNKNOWN_PREREQUISITE',
          subject: lesson.id,
          detail: `Prerequisite module ${prerequisite} is not in the curriculum.`,
        });
      }
    }

    for (const prerequisite of lesson.prerequisites.lessons) {
      if (prerequisite === lesson.id) {
        issues.push({ code: 'UNKNOWN_PREREQUISITE', subject: lesson.id, detail: 'A lesson cannot require itself.' });
      } else if (!order.has(prerequisite)) {
        issues.push({
          code: 'UNKNOWN_PREREQUISITE',
          subject: lesson.id,
          detail: `Prerequisite lesson ${prerequisite} is not in the curriculum.`,
        });
      } else if ((order.get(prerequisite) ?? 0) > (order.get(lesson.id) ?? 0)) {
        issues.push({
          code: 'PREREQUISITE_ORDER',
          subject: lesson.id,
          detail: `Prerequisite lesson ${prerequisite} comes after this lesson.`,
        });
      }
    }

    const courseModule = moduleById.get(lesson.moduleId);
    if (courseModule === undefined) {
      issues.push({
        code: 'UNKNOWN_MODULE',
        subject: lesson.id,
        detail: `Module ${lesson.moduleId} is not in the curriculum.`,
      });
      continue;
    }

    const ref = courseModule.lessons.find((item) => item.id === lesson.id);
    if (ref === undefined) {
      issues.push({
        code: 'UNKNOWN_LESSON',
        subject: lesson.id,
        detail: `Module ${lesson.moduleId} has no lesson ${lesson.id}.`,
      });
      continue;
    }

    if (!ref.authored) {
      issues.push({
        code: 'NOT_AUTHORED',
        subject: lesson.id,
        detail: 'Content exists, but the curriculum marks the lesson as not authored.',
      });
    }
    if (ref.title.en !== lesson.title.en || ref.title.es !== lesson.title.es) {
      issues.push({
        code: 'TITLE_MISMATCH',
        subject: lesson.id,
        detail: 'Lesson title differs from the curriculum title.',
      });
    }
  }

  for (const courseModule of modules) {
    for (const ref of courseModule.lessons) {
      if (ref.authored && !seen.has(ref.id)) {
        issues.push({
          code: 'CONTENT_MISSING',
          subject: ref.id,
          detail: 'The curriculum marks the lesson as authored, but it has no valid content file.',
        });
      }
    }
  }

  return issues;
}
