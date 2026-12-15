/**
 * Exercise bank schema, validator and counting report (AMD-009 §2, §3 and G29).
 *
 * The bank is authored data. Every item names one primary group, one code, one
 * difficulty level, its concepts and its lesson. The report counts what exists; it
 * never counts targets as items. Pure: no browser, no React, no file system.
 */

import { z } from 'zod';
import { APPROVED_DOMAINS, EXERCISE_CLASSES, EXERCISE_ORIGINS } from './content.ts';

export const EXERCISE_BANK_VERSION = 1;

export interface BankGroupTarget {
  readonly code: string;
  readonly coverage: string;
  readonly minimum: number;
}

/** AMD-009 §2.1. The minima add up to 580. */
export const TS_GROUPS: readonly BankGroupTarget[] = [
  { code: 'TS01', coverage: 'Variables, constants, primitive types, inference', minimum: 25 },
  { code: 'TS02', coverage: 'Operators, expressions, precedence and evaluation', minimum: 25 },
  { code: 'TS03', coverage: 'Control flow and iteration', minimum: 25 },
  { code: 'TS04', coverage: 'Functions, parameters, overloads and return types', minimum: 40 },
  { code: 'TS05', coverage: 'Objects, arrays, tuples, destructuring and spread', minimum: 40 },
  { code: 'TS06', coverage: 'Literal, union and intersection types', minimum: 30 },
  { code: 'TS07', coverage: 'Type aliases and interfaces', minimum: 25 },
  { code: 'TS08', coverage: 'Nullability, optional properties and special types', minimum: 30 },
  { code: 'TS09', coverage: 'Narrowing, guards and exhaustive handling', minimum: 30 },
  { code: 'TS10', coverage: 'Generics, constraints and inference', minimum: 40 },
  { code: 'TS11', coverage: 'Structural typing, assignability and variance', minimum: 25 },
  { code: 'TS12', coverage: 'Higher-order functions and closures', minimum: 30 },
  { code: 'TS13', coverage: 'Mapped and conditional types, infer, keyof', minimum: 35 },
  { code: 'TS14', coverage: 'Utility types and their semantics', minimum: 25 },
  { code: 'TS15', coverage: 'Classes and object-oriented features', minimum: 25 },
  { code: 'TS16', coverage: 'Modules, namespaces and imports', minimum: 20 },
  { code: 'TS17', coverage: 'Promises and asynchronous programming', minimum: 30 },
  { code: 'TS18', coverage: 'Error handling and exception semantics', minimum: 20 },
  { code: 'TS19', coverage: 'Compiler configuration and diagnostics', minimum: 25 },
  { code: 'TS20', coverage: 'Testing, debugging and refactoring', minimum: 35 },
];

/** AMD-009 §2.2. The minima add up to 445. */
export const MA_GROUPS: readonly BankGroupTarget[] = [
  { code: 'MA01', coverage: 'Dimensional and semantic reasoning', minimum: 60 },
  { code: 'MA02', coverage: 'Type algebra, set theory and logical reasoning', minimum: 80 },
  { code: 'MA03', coverage: 'Mathematical models into TypeScript', minimum: 80 },
  { code: 'MA04', coverage: 'Categorical equations, laws and diagrams', minimum: 60 },
  { code: 'MA05', coverage: 'Lifting and computational contexts', minimum: 60 },
  { code: 'MA06', coverage: 'Complete engineering problems, S01–S08', minimum: 70 },
  { code: 'MA07', coverage: 'Requirement changes, S01–S08', minimum: 35 },
];

export const BANK_TARGETS = {
  total: 1025,
  mechanics: 580,
  other: 445,
  /** AMD-009 §3: 10 MA06 and 5 MA07 in each of the seven domains. */
  perDomain: { MA06: 10, MA07: 5 },
} as const;

export const BANK_CODES = [...TS_GROUPS, ...MA_GROUPS].map((group) => group.code);
export const BANK_DIFFICULTIES = [1, 2, 3, 4, 5, 6] as const;

const nonBlank = z.string().min(1).regex(/\S/, 'Needs a visible character.');
const localizedTextSchema = z.object({ en: nonBlank, es: nonBlank }).strict();

const codeSchema = z.enum(
  [...TS_GROUPS, ...MA_GROUPS].map((group) => group.code) as [string, ...string[]],
);

const itemSchema = z
  .object({
    id: z.string().regex(/^B-(?:TS|MA)\d{2}-\d{4}$/, 'Bank id must look like B-TS01-0001.'),
    version: z.literal(EXERCISE_BANK_VERSION),
    lessonId: z.string().regex(/^M\d{2}\.L[1-9]\d?$/, 'Lesson id must look like M01.L1.'),
    conceptIds: z.array(z.string().regex(/^C-[A-Z0-9]+(?:-[A-Z0-9]+)*$/)).min(1),
    group: z.enum(['mechanics', 'mathematical', 'applied']),
    code: codeSchema,
    domain: z.enum(APPROVED_DOMAINS).nullable(),
    difficulty: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6)]),
    prompt: localizedTextSchema,
    solution: localizedTextSchema,
    /** One sentence that says what a complete answer contains. The assessment rubric expands it. */
    rubric: localizedTextSchema,
    /** Fixture ids that must pass for the reference solution. Empty on a draft. */
    fixtures: z.array(nonBlank.max(80)),
    hints: z.array(localizedTextSchema),
    provenance: z
      .object({
        classification: z.array(z.enum(EXERCISE_CLASSES)).min(1),
        origin: z.enum(EXERCISE_ORIGINS),
        sourceRefs: z.array(nonBlank.max(64)),
        reviewStatus: z.enum(['draft', 'verified', 'blocked']),
      })
      .strict(),
    /** A parameter-only variant does not count as a new item (AMD-009 §3). */
    variantOf: z.string().regex(/^B-(?:TS|MA)\d{2}-\d{4}$/).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    const fail = (path: (string | number)[], message: string): void => {
      ctx.addIssue({ code: 'custom', path, message });
    };
    if (new Set(value.conceptIds).size !== value.conceptIds.length) {
      fail(['conceptIds'], 'List each concept once.');
    }
    if (value.group === 'mechanics' && !value.code.startsWith('TS')) {
      fail(['code'], 'A mechanics item uses a TS code.');
    }
    if (value.group !== 'mechanics' && !value.code.startsWith('MA')) {
      fail(['code'], 'A mathematical or applied item uses an MA code.');
    }
    if (value.group === 'applied' && value.domain === null) {
      fail(['domain'], 'An applied item names one approved domain.');
    }
    if (value.group !== 'applied' && value.domain !== null) {
      fail(['domain'], 'Only an applied item carries a domain.');
    }
    if (value.code === 'MA06' && value.difficulty < 5) {
      fail(['difficulty'], 'MA06 is an L5 or L6 task.');
    }
    if (value.code === 'MA07' && value.difficulty !== 6) {
      fail(['difficulty'], 'MA07 is an L6 task.');
    }
    if (value.provenance.reviewStatus === 'verified' && value.fixtures.length === 0) {
      fail(['fixtures'], 'A verified item names at least one fixture.');
    }
    if (new Set(value.fixtures).size !== value.fixtures.length) {
      fail(['fixtures'], 'List each fixture once.');
    }
  });

export const exerciseBankSchema = z
  .object({
    version: z.literal(EXERCISE_BANK_VERSION, {
      message: `Only bank version ${EXERCISE_BANK_VERSION} is supported.`,
    }),
    items: z.array(itemSchema),
  })
  .strict();

export type BankItem = z.infer<typeof itemSchema>;
export type BankDocument = z.infer<typeof exerciseBankSchema>;

export interface BankParseError {
  readonly field: string;
  readonly message: string;
}

export type BankParseResult =
  | { readonly ok: true; readonly items: readonly BankItem[] }
  | { readonly ok: false; readonly errors: readonly BankParseError[] };

export function parseExerciseBank(raw: unknown): BankParseResult {
  const parsed = exerciseBankSchema.safeParse(raw);
  if (parsed.success) return { ok: true, items: parsed.data.items };
  return {
    ok: false,
    errors: parsed.error.issues.map((issue) => ({
      field: issue.path.length === 0 ? 'root' : issue.path.join('.'),
      message: issue.message,
    })),
  };
}

export type BankIssueCode =
  | 'DUPLICATE_ID'
  | 'UNKNOWN_LESSON'
  | 'UNKNOWN_CONCEPT'
  | 'UNKNOWN_VARIANT'
  | 'SELF_VARIANT'
  | 'DUPLICATE_PROMPT';

export interface BankIssue {
  readonly code: BankIssueCode;
  readonly itemId: string;
  readonly message: string;
}

export interface BankContext {
  readonly lessonIds: readonly string[];
  readonly conceptIds: readonly string[];
}

/** Normalise a prompt so a language pair or punctuation cannot hide a duplicate. */
export function normalizePrompt(text: string): string {
  return text
    .toLocaleLowerCase('en')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function validateExerciseBank(
  items: readonly BankItem[],
  context: BankContext,
): BankIssue[] {
  const issues: BankIssue[] = [];
  const lessons = new Set(context.lessonIds);
  const concepts = new Set(context.conceptIds);
  const ids = new Set<string>();
  const prompts = new Map<string, string>();

  for (const item of items) {
    if (ids.has(item.id)) {
      issues.push({ code: 'DUPLICATE_ID', itemId: item.id, message: `Two items use ${item.id}.` });
    }
    ids.add(item.id);

    if (!lessons.has(item.lessonId)) {
      issues.push({
        code: 'UNKNOWN_LESSON',
        itemId: item.id,
        message: `${item.id} names ${item.lessonId}, which is not in the curriculum.`,
      });
    }
    for (const conceptId of item.conceptIds) {
      if (!concepts.has(conceptId)) {
        issues.push({
          code: 'UNKNOWN_CONCEPT',
          itemId: item.id,
          message: `${item.id} names ${conceptId}, which is not in the registry.`,
        });
      }
    }
    if (item.variantOf !== undefined) {
      if (item.variantOf === item.id) {
        issues.push({ code: 'SELF_VARIANT', itemId: item.id, message: `${item.id} is its own variant.` });
      } else if (!items.some((other) => other.id === item.variantOf)) {
        issues.push({
          code: 'UNKNOWN_VARIANT',
          itemId: item.id,
          message: `${item.id} names the missing variant ${item.variantOf}.`,
        });
      }
    }

    const key = normalizePrompt(item.prompt.en);
    const first = prompts.get(key);
    if (first === undefined) prompts.set(key, item.id);
    else {
      issues.push({
        code: 'DUPLICATE_PROMPT',
        itemId: item.id,
        message: `${item.id} repeats the prompt of ${first}.`,
      });
    }
  }

  return issues;
}

export interface BankCounts {
  /** Verified items only. A draft or blocked item never counts toward a target. */
  readonly total: number;
  readonly mechanics: number;
  readonly other: number;
  readonly byCode: Readonly<Record<string, number>>;
  readonly byDomain: Readonly<Record<string, { readonly MA06: number; readonly MA07: number }>>;
  readonly byDifficulty: Readonly<Record<number, number>>;
  /** Authored items that are not verified. They do not count toward a target. */
  readonly draft: number;
}

/**
 * Count verified items only. Draft and blocked items are reported separately, so a draft cannot
 * close a target gap or meet a difficulty floor.
 */
export function countExerciseBank(items: readonly BankItem[]): BankCounts {
  const byCode: Record<string, number> = Object.fromEntries(BANK_CODES.map((code) => [code, 0]));
  const byDifficulty: Record<number, number> = Object.fromEntries(
    BANK_DIFFICULTIES.map((level) => [level, 0]),
  );
  const byDomain: Record<string, { MA06: number; MA07: number }> = Object.fromEntries(
    APPROVED_DOMAINS.map((domain) => [domain, { MA06: 0, MA07: 0 }]),
  );
  let total = 0;
  let mechanics = 0;
  let other = 0;
  let draft = 0;

  for (const item of items) {
    if (item.provenance.reviewStatus !== 'verified') {
      draft += 1;
      continue;
    }

    total += 1;
    byCode[item.code] = (byCode[item.code] ?? 0) + 1;
    byDifficulty[item.difficulty] = (byDifficulty[item.difficulty] ?? 0) + 1;
    if (item.group === 'mechanics') mechanics += 1;
    else other += 1;
    if (item.domain !== null && (item.code === 'MA06' || item.code === 'MA07')) {
      const bucket = byDomain[item.domain];
      if (bucket !== undefined) bucket[item.code] += 1;
    }
  }

  return {
    total,
    mechanics,
    other,
    byCode,
    byDomain,
    byDifficulty,
    draft,
  };
}

export interface BankReport {
  readonly counts: BankCounts;
  readonly met: {
    readonly total: boolean;
    readonly mechanics: boolean;
    readonly other: boolean;
    readonly codes: boolean;
    readonly domains: boolean;
    readonly difficulty: boolean;
    readonly otherLevels: boolean;
  };
  readonly codeGaps: readonly { readonly code: string; readonly needed: number }[];
  readonly domainGaps: readonly { readonly domain: string; readonly code: string; readonly needed: number }[];
}

/** Compare the actual counts with every AMD-009 §2 and §3 minimum. */
export function evaluateExerciseBank(items: readonly BankItem[]): BankReport {
  const counts = countExerciseBank(items);
  const codeGaps = [...TS_GROUPS, ...MA_GROUPS]
    .map((group) => ({ code: group.code, needed: Math.max(0, group.minimum - (counts.byCode[group.code] ?? 0)) }))
    .filter((gap) => gap.needed > 0);

  const domainGaps: { domain: string; code: string; needed: number }[] = [];
  for (const domain of APPROVED_DOMAINS) {
    for (const code of ['MA06', 'MA07'] as const) {
      const actual = counts.byDomain[domain]?.[code] ?? 0;
      const needed = Math.max(0, BANK_TARGETS.perDomain[code] - actual);
      if (needed > 0) domainGaps.push({ domain, code, needed });
    }
  }

  const ceilFivePercent = (total: number): number => Math.ceil(total * 0.05);
  // An empty bank cannot meet a floor, even when a zero percentage rounds to zero.
  const everyLevel =
    counts.total > 0 &&
    BANK_DIFFICULTIES.every(
      (level) => (counts.byDifficulty[level] ?? 0) >= ceilFivePercent(counts.total),
    );
  const highLevels = [3, 4, 5, 6].reduce((sum, level) => sum + (counts.byDifficulty[level] ?? 0), 0);
  const otherHighLevels = [5, 6].reduce((sum, level) => sum + (counts.byDifficulty[level] ?? 0), 0);

  return {
    counts,
    met: {
      total: counts.total >= BANK_TARGETS.total,
      mechanics: counts.mechanics >= BANK_TARGETS.mechanics,
      other: counts.other >= BANK_TARGETS.other,
      codes: codeGaps.length === 0,
      domains: domainGaps.length === 0,
      difficulty: everyLevel,
      otherLevels: counts.other === 0 ? false : otherHighLevels >= counts.other * 0.25,
    },
    codeGaps,
    domainGaps,
  };
}

/** Render the Markdown report. Actual counts lead; targets follow. */
export function renderExerciseBankReport(report: BankReport, generatedAt: string): string {
  const { counts, met } = report;
  const rows = [...TS_GROUPS, ...MA_GROUPS]
    .map((group) => {
      const actual = counts.byCode[group.code] ?? 0;
      return `| ${group.code} | ${group.coverage} | ${group.minimum} | ${actual} | ${Math.max(0, group.minimum - actual)} |`;
    })
    .join('\n');
  const domainRows = APPROVED_DOMAINS.map((domain) => {
    const value = counts.byDomain[domain] ?? { MA06: 0, MA07: 0 };
    return `| ${domain} | 10 | ${value.MA06} | 5 | ${value.MA07} |`;
  }).join('\n');
  const levels = BANK_DIFFICULTIES.map(
    (level) => `| L${level} | ${counts.byDifficulty[level] ?? 0} |`,
  ).join('\n');

  return `# Exercise bank report

Generated: ${generatedAt}. Source: \`apps/web/src/content/exercise-bank.json\` and
\`packages/course-core/src/exerciseBank.ts\`. This report counts verified items toward targets. It does not
count targets, examples, hints or variants as items.

## Totals

| Measure | Target | Actual | Met |
|---|---:|---:|---|
| Verified exercises (counted) | ${BANK_TARGETS.total} | ${counts.total} | ${met.total ? 'yes' : 'no'} |
| Pure mechanics | ${BANK_TARGETS.mechanics} | ${counts.mechanics} | ${met.mechanics ? 'yes' : 'no'} |
| Mathematical, categorical, applied | ${BANK_TARGETS.other} | ${counts.other} | ${met.other ? 'yes' : 'no'} |
| Draft or blocked items (not counted) | — | ${counts.draft} | — |
| All authored items | — | ${counts.total + counts.draft} | — |

Only verified items count toward G29. A draft or blocked item cannot close a gap or meet a floor.

## Secondary group minima

| Code | Coverage | Minimum | Actual | Gap |
|---|---|---:|---:|---:|
${rows}

## Domain minima

| Domain | MA06 target | MA06 actual | MA07 target | MA07 actual |
|---|---:|---:|---:|---:|
${domainRows}

## Difficulty distribution

| Level | Actual |
|---|---:|
${levels}

Percentages use verified items only. Each level needs at least 5% of the bank. At least 40% must be
L3–L6. The mathematical and applied bank needs at least 25% at L5–L6. An empty bank fails the level
floor. Current result: ${met.difficulty ? 'level floor met' : 'level floor not met'}; ${met.otherLevels ? 'applied L5–L6 met' : 'applied L5–L6 not met'}.

## Gaps

${report.codeGaps.length === 0 ? 'No group gap is open.' : report.codeGaps.map((gap) => `- ${gap.code}: ${gap.needed} more`).join('\n')}

${report.domainGaps.length === 0 ? 'No domain gap is open.' : report.domainGaps.map((gap) => `- ${gap.domain} ${gap.code}: ${gap.needed} more`).join('\n')}

## Limits

- The report proves metadata and counts. It does not prove instructional quality.
- It does not verify reference solutions or fixtures.
- It does not replace the manual audit, duplicate adjudication or source review.
- A duplicate prompt is reported from normalised English text only. Code duplicates and
  near-duplicates need the manual register.
`;
}
