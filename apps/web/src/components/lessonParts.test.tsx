// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { COURSE_MODULES, type LessonContent } from '@ct/course-core';
import { getLesson } from '../content/index.ts';
import { composedPhases, type PhaseStep } from './CoursePath.tsx';
import { situationFirst } from './Brief.tsx';
import { axisOf, bandAt, position, rateOf, scheduleOf, type SliderChart, writeNumber, writePercent } from './chartLayout.ts';
import { breakLabel, figureGraph, fitFigure, layoutFigure, pathOf, PAUSE_MS, TRAVEL_MS, travelOf } from './figureLayout.ts';
import { InlineText, isFormula } from './InlineText.tsx';
import { fileCaption, isRule } from './lessonForms.ts';

const sections = COURSE_MODULES.flatMap((module) => module.lessons)
  .map((lesson) => getLesson(lesson.id))
  .filter((lesson): lesson is LessonContent => lesson !== undefined)
  .flatMap((lesson) => lesson.sections);
const figures = sections.flatMap((section) => section.figure ?? []);

describe('lesson figures', () => {
  it('draws each figure inside its frame, in both directions, and no boxes touch', () => {
    expect(figures).toHaveLength(85);
    for (const figure of figures) {
      const graph = figureGraph(figure);
      for (const [turned, compact] of [
        [false, false],
        [true, false],
        [false, true],
        [true, true],
      ] as const) {
        const { nodes, arrows, width, height } = layoutFigure(graph, turned, compact);
        expect(arrows).toHaveLength(graph.arrows.length);
        for (const node of nodes) {
          expect(node.x - node.width / 2).toBeGreaterThanOrEqual(0);
          expect(node.x + node.width / 2).toBeLessThanOrEqual(width);
          expect(node.y + node.height / 2).toBeLessThanOrEqual(height);
        }
        nodes.forEach((a, i) => {
          for (const b of nodes.slice(i + 1)) {
            const apart =
              Math.abs(a.x - b.x) >= (a.width + b.width) / 2 ||
              Math.abs(a.y - b.y) >= (a.height + b.height) / 2;
            expect(apart, `${figure.diagram.id}: ${a.id} and ${b.id}`).toBe(true);
          }
        });
        expect(arrows.every((arrow) => !arrow.path.includes('NaN'))).toBe(true);
      }
    }
  });

  it('shows one pair of paths for each equation, and two values for a counterexample', () => {
    const byId = (id: string, active = 0) =>
      figureGraph(figures.find((item) => item.diagram.id === id)!, active);
    expect(byId('naturality-square').pairs).toEqual([
      {
        statement: 'first ∘ mapArray(raise) = mapOption(raise) ∘ first',
        first: ['mapArray(raise)', 'first'],
        second: ['first', 'mapOption(raise)'],
        values: null,
      },
    ]);
    const failing = byId('greatest-counterexample');
    expect(failing.pairs[0]?.statement).toBeNull();
    expect(failing.pairs[0]?.values).toEqual({ first: 'some(800)', second: 'some(100)' });
    const roles = (active: number) =>
      Object.fromEntries(byId('product-property', active).arrows.map((arrow) => [arrow.id, arrow.role]));
    expect(roles(0)).toEqual({ h: 'first', p1: 'first', q: 'second', p2: 'plain', r: 'plain' });
    expect(roles(1)).toEqual({ h: 'first', p2: 'first', r: 'second', p1: 'plain', q: 'plain' });
    expect(byId('agreement-equalizer').arrows.find((arrow) => arrow.id === 'i')?.role).toBe('shared');
  });

  it('moves a value along each arrow of a path in order, and each arrow starts where the last one ended', () => {
    let paths = 0;
    for (const figure of figures) {
      const pairs = figureGraph(figure).pairs.length;
      for (let active = 0; active < pairs; active += 1) {
        const { arrows } = layoutFigure(figureGraph(figure, active), false);
        for (const role of ['first', 'second'] as const) {
          const ids = pathOf(figure, active, role);
          const run = ids.map((id) => arrows.find((arrow) => arrow.id === id)!);
          run.slice(1).forEach((arrow, index) => {
            expect(arrow.from, figure.diagram.id).toBe(run[index]?.to);
          });
          const { legs, arrival } = travelOf(arrows, ids);
          expect(legs.map((leg) => leg.path)).toEqual(run.map((arrow) => arrow.path));
          expect(legs.map((leg) => leg.delay)).toEqual(run.map((_, index) => index * (TRAVEL_MS + PAUSE_MS)));
          // The first box already has its value.
          expect(arrival.has(run[0]?.from ?? '')).toBe(false);
          paths += 1;
        }
      }
    }
    expect(paths).toBeGreaterThan(60);
  });

  it('fits a phone without text under 12px', () => {
    expect(breakLabel('Option<number>')).toEqual(['Option', '<number>']);
    for (const figure of figures) {
      // The column of a 390px page and of a 320px page.
      for (const width of [342, 288]) {
        const { picture } = fitFigure(figureGraph(figure), width);
        expect(picture.width, `${figure.diagram.id} at ${width}`).toBeLessThanOrEqual(width);
      }
    }
  });
});

describe('pension charts', () => {
  const charts = sections.flatMap((section) => section.chart ?? []);

  it('draws the rule of lesson 7.1 and gives the same result as its code', () => {
    const steps = charts.find((chart) => chart.kind === 'vesting-steps')!;
    const line = charts.find((chart) => chart.kind === 'service-timeline')!;
    expect(line.bands.map((band) => band.from)).toEqual(steps.bands.map((band) => band.from));
    for (let years = 0; years <= steps.max; years += 0.5) {
      expect(steps.bands[bandAt(steps.bands, years)]!.percent).toBe(years < 3 ? 0 : years < 5 ? 50 : 100);
    }
  });

  it('separates a rate of 0 from no rate', () => {
    const cash = charts.find((chart) => chart.kind === 'cash-flow')!;
    expect(cash.periods.map(rateOf)).toEqual([5, 5, null, 0, 10, 10]);
  });

  it('keeps the ends of each axis inside a phone and a wide column', () => {
    const sliders = charts.filter((chart): chart is SliderChart => chart.kind !== 'schedule');
    expect(sliders).toHaveLength(3);
    for (const chart of sliders) {
      for (const width of [288, 576]) {
        const axis = axisOf(chart, width);
        expect(position(axis.min, axis)).toBeGreaterThanOrEqual(8);
        expect(position(axis.max, axis)).toBeLessThanOrEqual(width - 8);
      }
    }
  });

  it('gives each free worker the next task', () => {
    const ends = (seconds: readonly number[]) =>
      seconds.map((_, index) => Math.max(...scheduleOf(seconds, index + 1).map((run) => run.to)));
    expect(ends([1, 3])).toEqual([4, 3]);
    // One worker: 3 + 1 + 1 + 2 + 1 = 8. Two workers: 3 + 1 and 1 + 1 + 2, so 4. More: the longest, 3.
    expect(ends([3, 1, 1, 2, 1])).toEqual([8, 4, 3, 3, 3]);
  });

  it('writes numbers as the lesson text does', () => {
    expect(writeNumber(100000, 'en')).toBe('100000');
    expect(writeNumber(49995000, 'es')).toBe('49\u00a0995\u00a0000');
    expect([writeNumber(2.5, 'en'), writeNumber(2.5, 'es')]).toEqual(['2.5', '2,5']);
    expect([writePercent(50, 'en'), writePercent(50, 'es')]).toEqual(['50%', '50\u00a0%']);
  });
});

describe('formulas and code', () => {
  it.each(['B^A', 'id_A', 'math:map(id) = id', 'g ∘ f', 'A × 1 ≅ A', '|B|^|A|'])('%s is a formula', (text) => {
    expect(isFormula(text)).toBe(true);
  });
  it.each(['a => b', 'type A = B | C', 'process_id', 'some(10200)', 'const x = 2'])('%s is code', (text) => {
    expect(isFormula(text)).toBe(false);
  });
  it('keeps the sign of a power in the text', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToStaticMarkup(<InlineText text="`B^A × id_A`" />);
    expect(host.textContent).toBe('B^A × id_A');
    expect(host.querySelector('sup')?.textContent).toBe('^A');
    expect(host.querySelector('sub')?.textContent).toBe('_A');
  });
});

describe('fixed lesson forms', () => {
  it('finds the rule and the three checks in the lessons', () => {
    const paragraphs = sections.flatMap((section) => section.paragraphs);
    expect(paragraphs.filter(isRule).length).toBeGreaterThan(50);
    for (const section of sections.filter((s) => s.heading.en === 'What each check shows')) {
      expect(section.evidence, section.paragraphs[0]?.en).toBeDefined();
      for (const kind of ['compiler', 'tests'] as const) expect(section.evidence).toContain(kind);
    }
  });
  it('reads the file name and its part from the first line', () => {
    expect(fileCaption('// src/a-simple.ts\ncode')).toEqual({ name: 'src/a-simple.ts', role: 'simple' });
    expect(fileCaption('// test/a.test.js\ncode')).toEqual({ name: 'test/a.test.js', role: 'test' });
    expect(fileCaption('// src/a.ts\n// @ts-expect-error no')?.role).toBe('error');
    expect(fileCaption('npx tsc')).toBeNull();
  });
});

describe('course path', () => {
  const steps = (...passed: number[]): PhaseStep[] =>
    (['A', 'B', 'C'] as const).map((phase, index) => ({ phase, passed: passed[index] ?? 0, total: 2 }));
  it.each([
    [[0, 0, 0], []],
    [[1, 0, 0], []],
    [[2, 1, 0], ['A']],
    [[2, 0, 2], ['A']],
    [[2, 2, 2], ['A', 'B', 'C']],
  ])('%j composes %j', (passed, expected) => {
    expect(composedPhases(steps(...passed))).toEqual(expected);
  });
});

describe('situationFirst', () => {
  const briefs = import.meta.glob<string>('../../../../docs/capstones/*-brief-*.md', {
    query: '?raw',
    import: 'default',
    eager: true,
  });
  it('starts each brief with the situation and keeps the notice', () => {
    expect(Object.keys(briefs).length).toBe(24);
    for (const [path, source] of Object.entries(briefs)) {
      const shown = situationFirst(source);
      expect(shown.split('\n').find((line) => line.startsWith('##')), path).toMatch(/^## Situa/);
      expect(shown, path).not.toMatch(/^### /m);
      const notice = source.split('\n').find((line) => line.startsWith('## '))!;
      expect(shown, path).toContain(notice);
    }
  });
});
