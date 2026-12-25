// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { COURSE_MODULES, type LessonChart, type LessonContent } from '@ct/course-core';
import { getLesson } from '../content/index.ts';
import { composedPhases, type PhaseStep } from './CoursePath.tsx';
import { situationFirst } from './Brief.tsx';
import {
  axisOf,
  bandAt,
  casesOf,
  changeAt,
  type ChartOf,
  holds,
  outerSets,
  paymentsOf,
  position,
  rateOf,
  scheduleOf,
  type SliderChart,
  stepsOf,
  sumOf,
  writeNumber,
  writePercent,
} from './chartLayout.ts';
import { answeredFigure, breakLabel, figureGraph, fitFigure, layoutFigure, pathOf, PAUSE_MS, TRAVEL_MS, travelOf } from './figureLayout.ts';
import { InlineText, isFormula } from './InlineText.tsx';
import { fileCaption, isRule } from './lessonForms.ts';

const sections = COURSE_MODULES.flatMap((module) => module.lessons)
  .map((lesson) => getLesson(lesson.id))
  .filter((lesson): lesson is LessonContent => lesson !== undefined)
  .flatMap((lesson) => lesson.sections);
const drawn = sections.flatMap((section) => section.figure ?? []);
// The drawing after the correct answer has the same rules as the first one.
const figures = drawn.flatMap((figure) => (figure.after === undefined ? [figure] : [figure, answeredFigure(figure)]));

describe('lesson figures', () => {
  it('draws each figure inside its frame, in both directions, and no boxes touch', () => {
    expect(drawn).toHaveLength(78);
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

  it('changes the values when the answer is correct, and keeps the paths', () => {
    const answered = (id: string, active = 0) =>
      figureGraph(answeredFigure(drawn.find((item) => item.diagram.id === id)!), active);
    // 100 × 13 × 8 = 10400, and the arrow by hand still gives 100 × 96 = 9600.
    const changed = drawn.find((item) => item.after?.labels?.['f'] === '× 13')!;
    expect(answered(changed.diagram.id).pairs).toEqual([
      { statement: null, first: ['× 13', '× 8'], second: ['× 96'], values: { first: '10400', second: '9600' } },
    ]);
    // The value of the coproduct belongs to the case, so each equation has its own values.
    const property = drawn.find((item) => item.diagram.id === 'coproduct-property')!;
    const at = (active: number) => figureGraph(property, active).nodes.find((node) => node.id === 'd')?.value;
    expect([at(0), at(1)]).toEqual(['1200 each month for 12 months', '14400 in 2026']);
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

  it('gives each shape the numbers of its lesson', () => {
    expect(charts).toHaveLength(14);
    const find = <K extends LessonChart['kind']>(kind: K) =>
      charts.filter((chart): chart is ChartOf<K> => chart.kind === kind);

    // Lesson 21.1: B is 300 + 400, and A is 200 + 700 + 500. A change of C goes into B and A.
    const group = find('nested-sets').find((chart) => typeof chart.sets[0]?.own === 'number')!;
    expect(group.sets.map((_, index) => sumOf(group.sets, index))).toEqual([1400, 700, 400, 500]);
    expect(outerSets(group.sets, 2).map((index) => group.sets[index]?.label)).toEqual(['B', 'A']);

    // Lesson 29.2: each plan pays the debt exactly.
    const [stairs] = find('staircase');
    expect(paymentsOf(1000, 400)).toEqual([400, 400, 200]);
    for (const choice of stairs!.choices) {
      expect(paymentsOf(stairs!.total, choice).reduce((sum, payment) => sum + payment, 0)).toBe(stairs!.total);
    }

    // Lesson 33.1: the two readings differ in 2 of 8 cases. Lesson 9.1: the last two rules agree.
    const readings = find('truth-grid').find((chart) => chart.facts.length === 3)!;
    const answers = (chart: ChartOf<'truth-grid'>, rule: number): boolean[] =>
      casesOf(chart.facts.map((fact) => fact.id)).map((facts) => holds(chart.rules[rule]!.rule, facts));
    const apart = answers(readings, 0).filter((yes, index) => yes !== answers(readings, 1)[index]);
    expect(apart).toHaveLength(2);
    const laws = find('truth-grid').find((chart) => chart.facts.length === 2)!;
    expect(answers(laws, 0)).toEqual([true, false, false, false]);
    expect(answers(laws, 1)).toEqual([true, true, true, false]);
    expect(answers(laws, 3)).toEqual(answers(laws, 2));

    expect([8000, 9000, 9000, 7500].map((_, index, all) => changeAt(all, index))).toEqual([0, 1000, 0, -1500]);
    // Lesson 43.2: 1000 different numbers make 1000 × 999 / 2 pairs.
    expect([stepsOf('pairs', 1000), stepsOf('pairs', 10_000), stepsOf('each', 1000)]).toEqual([499_500, 49_995_000, 1000]);
  });

  it('keeps the ends of each axis inside a phone and a wide column', () => {
    const sliders = charts.filter((chart): chart is SliderChart =>
      ['service-timeline', 'vesting-steps', 'cash-flow'].includes(chart.kind),
    );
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
