import type { LessonFigure } from '@ct/course-core';

/**
 * Geometry of a lesson figure. Pure: it reads the diagram document and returns numbers. The
 * document decides what the picture means; nothing here can add an arrow or an equality.
 */

/**
 * `first` and `second` are the two sides of the active pair of paths, `shared` is on both sides,
 * and `plain` is every other arrow.
 */
export type PathRole = 'plain' | 'first' | 'second' | 'shared';

interface GraphNode {
  readonly id: string;
  readonly label: string;
  readonly value?: string;
  readonly column: number;
  readonly row: number;
}

interface GraphArrow {
  readonly id: string;
  readonly label: string;
  readonly from: string;
  readonly to: string;
  readonly role: PathRole;
}

export interface FigureGraph {
  readonly nodes: readonly GraphNode[];
  readonly arrows: readonly GraphArrow[];
  /** One pair for each equation, or one pair without a statement for a counterexample. */
  readonly pairs: readonly PathPair[];
}

/** Two paths with the same ends. The arrow labels are in the order that the path runs. */
export interface PathPair {
  readonly statement: string | null;
  readonly first: readonly string[];
  readonly second: readonly string[];
  readonly values: { readonly first: string; readonly second: string } | null;
}

export interface PlacedNode extends GraphNode {
  readonly labelLines: readonly string[];
  readonly valueLines: readonly string[];
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface PlacedArrow extends GraphArrow {
  readonly path: string;
  readonly labelLines: readonly string[];
  readonly labelX: number;
  readonly labelY: number;
  readonly anchor: 'start' | 'middle' | 'end';
}

export interface FigureLayout {
  readonly width: number;
  readonly height: number;
  readonly nodes: readonly PlacedNode[];
  readonly arrows: readonly PlacedArrow[];
}

/** Width of one character of a box label, an arrow label and a value, then the space around them. */
const FULL = { char: 8.1, label: 7.6, value: 7.5, pad: 16, across: 30, beside: 20, bend: 96, margin: 10 };
/** On a narrow screen the text is 12px, and a long name takes more than one line. */
const COMPACT = { char: 7.3, label: 7.3, value: 7.3, pad: 10, across: 18, beside: 12, bend: 84, margin: 4 };
export const LINE = 15;
const COMPACT_LINE_LENGTH = 9;
/** A figure grows into its column, but a tall one stays inside one screen. */
const MAX_SCALE = 1.5;
const MAX_HEIGHT = 420;
const ROW_GAP = 64;

/** Break a name after a space or a comma, or before a bracket or `×`, when it is too long. */
export function breakLabel(text: string): readonly string[] {
  const lines: string[] = [];
  for (const part of text.split(/(?<=[ ,])|(?=[(<[])/)) {
    const last = lines.at(-1);
    if (last !== undefined && (last + part).trimEnd().length <= COMPACT_LINE_LENGTH) {
      lines[lines.length - 1] = last + part;
    } else lines.push(part);
  }
  return lines.map((line) => line.trim()).filter((line) => line !== '');
}

const longest = (lines: readonly string[]): number => Math.max(0, ...lines.map((line) => line.length));

/** SVG text has no markup, so `B^A` becomes `Bᴬ`, and `id_A` becomes `id`: its box names the A. */
export const plainLabel = (label: string): string => label.replaceAll('^A', 'ᴬ').replaceAll(/\bid_[A-Z]\b/g, 'id');

/** `active` is the pair of paths that the figure shows in colour. */
export function figureGraph(figure: LessonFigure, active = 0): FigureGraph {
  const { diagram, differs } = figure;
  const equation = 'equations' in diagram ? diagram.equations[active]?.id : undefined;
  const values: Readonly<Record<string, string>> = {
    ...figure.values,
    ...(equation === undefined ? {} : figure.equationValues?.[equation]),
  };
  const at = new Map((diagram.layout?.nodes ?? []).map((node) => [node.id, node]));
  const place = (item: { readonly id: string; readonly label: string }): GraphNode => ({
    id: item.id,
    label: item.label,
    ...(values[item.id] === undefined ? {} : { value: values[item.id] as string }),
    column: at.get(item.id)?.x ?? 0,
    row: at.get(item.id)?.y ?? 0,
  });

  if (diagram.kind === 'state-machine') {
    const eventLabel = new Map(diagram.events.map((event) => [event.id, event.label]));
    return {
      nodes: diagram.states.map(place),
      arrows: diagram.transitions.map((item) => ({
        id: item.id,
        label: eventLabel.get(item.event) ?? item.event,
        from: item.from,
        to: item.to,
        role: 'plain',
      })),
      pairs: [],
    };
  }
  if (diagram.kind !== 'directed-graph' && diagram.kind !== 'commutative-diagram') {
    return { nodes: [], arrows: [], pairs: [] };
  }

  const sides: readonly { readonly left: readonly string[]; readonly right: readonly string[] }[] =
    differs === undefined ? diagram.equations : [differs];
  const shown = sides[active];
  const labelOf = new Map(diagram.arrows.map((arrow) => [arrow.id, arrow.label]));
  const roleOf = (id: string): PathRole => {
    const left = shown?.left.includes(id) ?? false;
    const right = shown?.right.includes(id) ?? false;
    return left && right ? 'shared' : left ? 'first' : right ? 'second' : 'plain';
  };
  const names = (ids: readonly string[]): string[] => ids.map((id) => labelOf.get(id) ?? id);
  return {
    nodes: diagram.objects.map(place),
    arrows: diagram.arrows.map((arrow) => ({ ...arrow, role: roleOf(arrow.id) })),
    pairs: sides.map((side, index) => ({
      statement: diagram.equations[index]?.statement ?? null,
      first: names(side.left),
      second: names(side.right),
      values: differs === undefined ? null : { first: differs.leftValue, second: differs.rightValue },
    })),
  };
}

/** The figure when the learner knows the answer: the same picture with new values or new words. */
export function answeredFigure(figure: LessonFigure): LessonFigure {
  const { after, diagram } = figure;
  if (after === undefined) return figure;
  const rename = <T extends { readonly id: string; readonly label: string }>(items: readonly T[]): T[] =>
    items.map((item) => ({ ...item, label: after.labels?.[item.id] ?? item.label }));
  const renamed =
    diagram.kind === 'state-machine'
      ? { ...diagram, states: rename(diagram.states) }
      : diagram.kind === 'directed-graph' || diagram.kind === 'commutative-diagram'
        ? {
            ...diagram,
            objects: rename(diagram.objects),
            arrows: rename(diagram.arrows),
            equations:
              after.results !== undefined
                ? []
                : diagram.equations.map((item) => ({ ...item, statement: after.statement ?? item.statement })),
          }
        : diagram;
  return {
    ...figure,
    diagram: renamed,
    values: { ...figure.values, ...after.values },
    ...(after.unit === undefined ? {} : { unit: after.unit }),
    ...(after.results === undefined ? {} : { differs: after.results }),
  };
}

/** The arrows of one path of the active pair, in the order that the path runs. */
export function pathOf(figure: LessonFigure, active: number, role: 'first' | 'second'): readonly string[] {
  const { diagram, differs } = figure;
  if (diagram.kind !== 'directed-graph' && diagram.kind !== 'commutative-diagram') return [];
  const side = differs ?? diagram.equations[active];
  return (role === 'first' ? side?.left : side?.right) ?? [];
}

/** One arrow takes this time. The dot then waits at the box, so that you can read the value. */
export const TRAVEL_MS = 600;
export const PAUSE_MS = 250;

export interface Travel {
  /** One leg for each arrow. */
  readonly legs: readonly { readonly path: string; readonly delay: number }[];
  /** The time when the dot arrives at each box. The first box has its value from the start. */
  readonly arrival: ReadonlyMap<string, number>;
}

/** The movement of a value along the arrows `ids` of a picture. */
export function travelOf(arrows: readonly PlacedArrow[], ids: readonly string[]): Travel {
  const run = ids.flatMap((id) => arrows.find((arrow) => arrow.id === id) ?? []);
  const arrival = new Map<string, number>();
  const legs = run.map((arrow, index) => {
    const delay = index * (TRAVEL_MS + PAUSE_MS);
    if (arrow.to !== run[0]?.from && !arrival.has(arrow.to)) arrival.set(arrow.to, delay + TRAVEL_MS);
    return { path: arrow.path, delay };
  });
  return { legs, arrival };
}

interface Point {
  readonly x: number;
  readonly y: number;
}

/** The point where the line from the centre of a box towards `target` leaves the box. */
function edgeOf(node: PlacedNode, target: Point, gap: number): Point {
  const dx = target.x - node.x;
  const dy = target.y - node.y;
  const scale = Math.min(
    dx === 0 ? Infinity : (node.width / 2 + gap) / Math.abs(dx),
    dy === 0 ? Infinity : (node.height / 2 + gap) / Math.abs(dy),
  );
  return { x: node.x + dx * scale, y: node.y + dy * scale };
}

const round = (value: number): number => Math.round(value * 10) / 10;

export function layoutFigure(graph: FigureGraph, turned: boolean, compact = false): FigureLayout {
  const size = compact ? COMPACT : FULL;
  const linesOf = (text: string): readonly string[] => (compact ? breakLabel(text) : [text]);
  const arrowLines = (arrow: GraphArrow): readonly string[] => linesOf(plainLabel(arrow.label));
  const arrowText = (arrow: GraphArrow): number => longest(arrowLines(arrow)) * size.label;
  const cells = graph.nodes.map((node) => {
    const labelLines = linesOf(plainLabel(node.label));
    const valueLines = node.value === undefined ? [] : linesOf(node.value);
    return {
      node,
      labelLines,
      valueLines,
      column: turned ? node.row : node.column,
      row: turned ? node.column : node.row,
      width: Math.max(44, longest(labelLines) * size.char + size.pad, longest(valueLines) * size.value + size.pad),
      height: 20 + (labelLines.length + valueLines.length) * LINE,
    };
  });
  const cellOf = new Map(cells.map((cell) => [cell.node.id, cell]));
  const columns = Math.max(0, ...cells.map((cell) => cell.column)) + 1;
  const rows = Math.max(0, ...cells.map((cell) => cell.row)) + 1;
  const columnWidth = Array.from({ length: columns }, (_, column) =>
    Math.max(0, ...cells.filter((cell) => cell.column === column).map((cell) => cell.width)),
  );
  const rowHeight = Array.from({ length: rows }, (_, row) =>
    Math.max(0, ...cells.filter((cell) => cell.row === row).map((cell) => cell.height)),
  );
  // A gap must hold the longest label of an arrow that crosses it, or that runs down beside it.
  const columnGap = Array.from({ length: columns }, (_, column) =>
    Math.max(
      column === columns - 1 ? 0 : 56,
      ...graph.arrows.map((arrow) => {
        const from = cellOf.get(arrow.from);
        const to = cellOf.get(arrow.to);
        if (from === undefined || to === undefined) return 0;
        const text = arrowText(arrow);
        const first = Math.min(from.column, to.column);
        const last = Math.max(from.column, to.column);
        if (first === last) {
          if (first !== column) return 0;
          const skips = Math.abs(from.row - to.row) > 1 ? 40 : 0;
          return text + size.beside + skips - (columnWidth[column] ?? 0) / 2;
        }
        return last - first === 1 && first === column ? text + size.across : 0;
      }),
    ),
  );
  const pairKey = (arrow: GraphArrow): string => [arrow.from, arrow.to].sort().join('|');
  const pairs = new Map<string, number>();
  for (const arrow of graph.arrows) pairs.set(pairKey(arrow), (pairs.get(pairKey(arrow)) ?? 0) + 1);

  const columnX: number[] = [];
  let x = size.margin;
  for (let column = 0; column < columns; column += 1) {
    columnX.push(x + (columnWidth[column] ?? 0) / 2);
    x += (columnWidth[column] ?? 0) + (columnGap[column] ?? 0);
  }
  const bent = graph.arrows.some((arrow) => {
    const from = cellOf.get(arrow.from);
    const to = cellOf.get(arrow.to);
    return from !== undefined && to !== undefined && from.row === to.row && from !== to;
  });
  const curved = bent && [...pairs.values()].some((count) => count > 1);
  const looped = graph.arrows.some((arrow) => arrow.from === arrow.to);
  // Labels above the first row need room when they have more than one line.
  const above = Math.max(
    0,
    ...graph.arrows.map((arrow) => (arrowLines(arrow).length - 1) * LINE),
  );
  const rowY: number[] = [];
  let y = size.margin + (looped ? 44 : curved ? 26 : bent ? 14 : 0) + (bent || looped ? above : 0);
  for (let row = 0; row < rows; row += 1) {
    rowY.push(y + (rowHeight[row] ?? 0) / 2);
    y += (rowHeight[row] ?? 0) + ROW_GAP;
  }

  const nodes: PlacedNode[] = cells.map((cell) => ({
    ...cell.node,
    labelLines: cell.labelLines,
    valueLines: cell.valueLines,
    x: columnX[cell.column] ?? 0,
    y: rowY[cell.row] ?? 0,
    width: cell.width,
    height: cell.height,
  }));
  // A long arc on the right, or a row pair, would run through the labels of a column. Then the
  // straight arrows of a column have their labels on the left.
  const labelsLeft = graph.arrows.some((arrow) => {
    const from = cellOf.get(arrow.from);
    const to = cellOf.get(arrow.to);
    if (from === undefined || to === undefined || from === to) return false;
    if (from.column === to.column) return Math.abs(from.row - to.row) > 1;
    return from.row === to.row && (pairs.get(pairKey(arrow)) ?? 0) > 1;
  });
  const nodeOf = new Map(nodes.map((node) => [node.id, node]));
  const seen = new Map<string, number>();
  let bottom = y - ROW_GAP + size.margin;
  const centre = ((columnX[0] ?? 0) + (columnX.at(-1) ?? 0)) / 2;

  const arrows = graph.arrows.flatMap((arrow): PlacedArrow[] => {
    const from = nodeOf.get(arrow.from);
    const to = nodeOf.get(arrow.to);
    const fromCell = cellOf.get(arrow.from);
    const toCell = cellOf.get(arrow.to);
    if (from === undefined || to === undefined || fromCell === undefined || toCell === undefined) return [];

    if (from === to) {
      const top = from.y - from.height / 2 - 2;
      return [
        {
          ...arrow,
          labelLines: arrowLines(arrow),
          path: `M${round(from.x - 14)},${round(top)} C${round(from.x - 26)},${round(top - 34)} ${round(from.x + 26)},${round(top - 34)} ${round(from.x + 14)},${round(top)}`,
          labelX: from.x,
          labelY: round(top - 30),
          anchor: 'middle',
        },
      ];
    }

    const key = pairKey(arrow);
    const order = seen.get(key) ?? 0;
    seen.set(key, order + 1);
    const together = pairs.get(key) ?? 1;
    const sameRow = fromCell.row === toCell.row;
    const sameColumn = fromCell.column === toCell.column;
    const jumps =
      (sameRow && Math.abs(fromCell.column - toCell.column) > 1) ||
      (sameColumn && Math.abs(fromCell.row - toCell.row) > 1);

    // The bend moves the control point: down for a row, right for a column.
    let bend = 0;
    if (jumps) bend = sameRow ? 96 : size.bend + Math.max(from.width, to.width) / 2;
    else if (together > 1) bend = order === 0 ? -44 : 44;
    const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    const control = sameRow
      ? { x: middle.x, y: middle.y + bend }
      : sameColumn
        ? { x: middle.x + bend, y: middle.y }
        : { x: middle.x + bend / 2, y: middle.y + bend / 2 };
    const start = edgeOf(from, bend === 0 ? to : control, 3);
    const end = edgeOf(to, bend === 0 ? from : control, 4);
    const path =
      bend === 0
        ? `M${round(start.x)},${round(start.y)} L${round(end.x)},${round(end.y)}`
        : `M${round(start.x)},${round(start.y)} Q${round(control.x)},${round(control.y)} ${round(end.x)},${round(end.y)}`;
    // The highest point of a quadratic curve.
    const apex = {
      x: bend === 0 ? (start.x + end.x) / 2 : (start.x + 2 * control.x + end.x) / 4,
      y: bend === 0 ? (start.y + end.y) / 2 : (start.y + 2 * control.y + end.y) / 4,
    };
    const labelLines = arrowLines(arrow);
    const more = (labelLines.length - 1) * LINE;
    if (sameRow) {
      const labelY = apex.y + (bend > 0 ? 18 : -8 - more);
      bottom = Math.max(bottom, labelY + more + size.margin);
      return [{ ...arrow, path, labelLines, labelX: round(apex.x), labelY: round(labelY), anchor: 'middle' }];
    }
    if (sameColumn) {
      const left = bend < 0 || (bend === 0 && labelsLeft);
      return [
        {
          ...arrow,
          path,
          labelLines,
          labelX: round(apex.x + (left ? -8 : 8)),
          labelY: round(apex.y + 4 - more / 2),
          anchor: left ? 'end' : 'start',
        },
      ];
    }
    // The label of a diagonal is beside its line, on the outer side of the picture.
    const outer = middle.x < centre ? -1 : 1;
    const slope = Math.abs((to.x - from.x) / (to.y - from.y));
    return [
      {
        ...arrow,
        path,
        labelLines,
        labelX: round(apex.x + outer * (8 + Math.min(14, 6 * slope))),
        labelY: round(apex.y + 4 - more / 2),
        anchor: outer < 0 ? 'end' : 'start',
      },
    ];
  });

  const right = Math.max(
    x,
    ...arrows.map((arrow) => {
      const text = longest(arrow.labelLines) * size.label;
      return arrow.labelX + (arrow.anchor === 'start' ? text : arrow.anchor === 'middle' ? text / 2 : 0);
    }),
  );
  const left = Math.min(
    0,
    ...arrows.map((arrow) => {
      const text = longest(arrow.labelLines) * size.label;
      return arrow.labelX - (arrow.anchor === 'end' ? text : arrow.anchor === 'middle' ? text / 2 : 0) - 4;
    }),
  );
  if (left < 0) return shift({ width: right + size.margin, height: bottom, nodes, arrows }, -left);
  return { width: round(right + size.margin), height: round(bottom), nodes, arrows };
}

/** Move a picture to the right, so that a label on the left side stays inside the frame. */
function shift(layout: FigureLayout, by: number): FigureLayout {
  return {
    width: round(layout.width + by),
    height: round(layout.height),
    nodes: layout.nodes.map((node) => ({ ...node, x: node.x + by })),
    arrows: layout.arrows.map((arrow) => ({
      ...arrow,
      labelX: arrow.labelX + by,
      path: arrow.path.replaceAll(/([MLQC ])(-?[\d.]+),/g, (_, mark: string, at: string) => `${mark}${round(Number(at) + by)},`),
    })),
  };
}

/** How much larger the picture is than its own size. The text never becomes smaller. */
export const scaleOf = (picture: FigureLayout, width: number): number =>
  Number.isFinite(width)
    ? Math.max(1, Math.min(MAX_SCALE, width / picture.width, MAX_HEIGHT / picture.height))
    : 1;

/** The picture that fits the width: straight, turned, or with 12px text on more lines. */
export function fitFigure(
  graph: FigureGraph,
  width: number,
): { readonly picture: FigureLayout; readonly compact: boolean } {
  const options = [false, true].flatMap((compact) =>
    [false, true].map((turned) => ({ picture: layoutFigure(graph, turned, compact), compact })),
  );
  const narrowest = options.reduce((best, item) => (item.picture.width < best.picture.width ? item : best));
  return options.find((item) => item.picture.width <= width) ?? narrowest;
}
