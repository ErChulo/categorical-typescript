import type { LessonChart } from '@ct/course-core';

/** The arithmetic of a pension chart. It has no React and no browser code, so a test can read it. */

/** The charts with one axis that the drawing and a slider share. */
export type SliderChart = Exclude<LessonChart, { kind: 'schedule' }>;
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
