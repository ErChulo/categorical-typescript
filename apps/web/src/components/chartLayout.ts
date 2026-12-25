import type { LessonChart, TruthRule } from '@ct/course-core';

/** The arithmetic of a pension chart. It has no React and no browser code, so a test can read it. */

/** The charts with one axis that the drawing and a slider share. */
export type ChartOf<K extends LessonChart['kind']> = Extract<LessonChart, { kind: K }>;
export type SliderChart = ChartOf<'service-timeline' | 'vesting-steps' | 'cash-flow'>;
type BandChart = Extract<LessonChart, { bands: readonly unknown[] }>;
export type Period = Extract<LessonChart, { kind: 'cash-flow' }>['periods'][number];

export interface Axis {
  readonly min: number;
  readonly max: number;
  /** The horizontal positions of the first and the last value. */
  readonly from: number;
  readonly to: number;
}

/**
 * The axis that the drawing and the slider share. Years start after the labels of the percentages.
 * A period is in the middle of its column.
 */
export function axisOf(chart: SliderChart, width: number): Axis {
  if (chart.kind !== 'cash-flow') return { min: 0, max: chart.max, from: 56, to: width - 20 };
  const column = width / chart.periods.length;
  return { min: 1, max: chart.periods.length, from: column / 2, to: width - column / 2 };
}

export function position(value: number, { min, max, from, to }: Axis): number {
  return from + ((value - min) / (max - min)) * (to - from);
}

/** The index of the band that holds the value. A limit belongs to the band that starts there. */
export function bandAt(bands: BandChart['bands'], value: number): number {
  return bands.reduce((found, band, index) => (value >= band.from ? index : found), 0);
}

/** The part as a percentage of the whole, or null when there is no whole. */
export function rateOf({ whole, part }: Period): number | null {
  return whole > 0 ? (part * 100) / whole : null;
}

/** A number as the lesson text writes it: a fixed space between thousands, a comma in Spanish. */
export function writeNumber(value: number, lang: 'en' | 'es'): string {
  const [whole = '', decimals] = String(Math.round(value * 10) / 10).split('.');
  // Up to six digits stay plain. A space appears only from one million.
  const grouped = whole.length > 6 ? whole.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : whole;
  return decimals === undefined ? grouped : `${grouped}${lang === 'es' ? ',' : '.'}${decimals}`;
}

export function writePercent(value: number, lang: 'en' | 'es'): string {
  return `${writeNumber(value, lang)}${lang === 'es' ? '\u00a0%' : '%'}`;
}

export interface Run {
  readonly from: number;
  readonly to: number;
}

/**
 * The start and the end of each task when at most `limit` tasks run at the same time. A free worker
 * takes the next task of the list, as `mapLimit` in lesson 39.2 does.
 */
export function scheduleOf(seconds: readonly number[], limit: number): readonly Run[] {
  const free = Array.from({ length: limit }, () => 0);
  return seconds.map((time) => {
    const from = Math.min(...free);
    free[free.indexOf(from)] = from + time;
    return { from, to: from + time };
  });
}

/** A set and the sets that contain it, the nearest first. */
export function outerSets(sets: ChartOf<'nested-sets'>['sets'], index: number): readonly number[] {
  const outer = sets.findIndex((set) => set.label === sets[index]?.inside);
  return outer < 0 ? [] : [outer, ...outerSets(sets, outer)];
}

export function innerSets(sets: ChartOf<'nested-sets'>['sets'], index: number): readonly number[] {
  return sets.flatMap((set, at) => (set.inside === sets[index]?.label ? [at] : []));
}

/** The amount of a set and of all the sets in it. */
export function sumOf(sets: ChartOf<'nested-sets'>['sets'], index: number): number {
  const own = sets[index]?.own;
  return innerSets(sets, index).reduce((sum, at) => sum + sumOf(sets, at), typeof own === 'number' ? own : 0);
}

/** The payments that bring an amount to 0. The last one can be smaller. */
export function paymentsOf(total: number, payment: number): readonly number[] {
  const count = Math.ceil(total / payment);
  return Array.from({ length: count }, (_, index) => Math.min(payment, total - index * payment));
}

export function holds(rule: TruthRule, facts: ReadonlySet<string>): boolean {
  if (typeof rule === 'string') return facts.has(rule);
  if ('not' in rule) return !holds(rule.not, facts);
  return 'all' in rule ? rule.all.every((part) => holds(part, facts)) : rule.any.some((part) => holds(part, facts));
}

/** Each combination of the facts. The first fact changes last, and "yes" comes before "no". */
export function casesOf(ids: readonly string[]): readonly ReadonlySet<string>[] {
  return ids.reduceRight<readonly ReadonlySet<string>[]>(
    (rest, id) => [...rest.map((facts) => new Set([id, ...facts])), ...rest],
    [new Set()],
  );
}

export function changeAt(values: readonly number[], index: number): number {
  return index === 0 ? 0 : (values[index] ?? 0) - (values[index - 1] ?? 0);
}

/** The steps for n different items: one for each item, or one for each pair of items. */
export function stepsOf(kind: 'each' | 'pairs', n: number): number {
  return kind === 'each' ? n : (n * (n - 1)) / 2;
}
