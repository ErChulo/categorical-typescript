// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { COURSE_MODULES, type LessonContent } from '@ct/course-core';
import { getLesson } from '../content/index.ts';
import { composedPhases, type PhaseStep } from './CoursePath.tsx';
import { situationFirst } from './Brief.tsx';
import { figureGraph, layoutFigure } from './figureLayout.ts';
import { InlineText, isFormula } from './InlineText.tsx';
import { evidenceKind, fileCaption, isEvidenceSection, isRule } from './lessonForms.ts';

const sections = COURSE_MODULES.flatMap((module) => module.lessons)
  .map((lesson) => getLesson(lesson.id))
  .filter((lesson): lesson is LessonContent => lesson !== undefined)
  .flatMap((lesson) => lesson.sections);
const figures = sections.flatMap((section) => section.figure ?? []);

describe('lesson figures', () => {
  it('draws each figure inside its frame, in both directions, and no boxes touch', () => {
    expect(figures).toHaveLength(20);
    for (const figure of figures) {
      const graph = figureGraph(figure);
      for (const turned of [false, true]) {
        const { nodes, arrows, width, height } = layoutFigure(graph, turned);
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

  it('says that a square commutes only with one stated equation', () => {
    const byId = (id: string) => figureGraph(figures.find((item) => item.diagram.id === id)!);
    expect(byId('naturality-square').paths).toEqual({
      first: ['map(raise)', 'first'],
      second: ['first', 'map(raise)'],
    });
    expect(byId('greatest-counterexample').equations).toEqual([]);
    expect(byId('greatest-counterexample').arrows.every((arrow) => arrow.role === 'plain')).toBe(true);
  });
});

describe('formulas and code', () => {
  it.each(['B^A', 'id_A', 'g ∘ f', 'A × 1 ≅ A', '|B|^|A|'])('%s is a formula', (text) => {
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
    const kinds = sections.filter(isEvidenceSection).flatMap((s) => s.paragraphs.map(evidenceKind));
    for (const kind of ['compiler', 'tests', 'proof']) expect(kinds).toContain(kind);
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
