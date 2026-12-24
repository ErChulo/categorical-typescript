import type { LessonFigure } from '@ct/course-core';

/**
 * Geometry of a lesson figure. Pure: it reads the diagram document and returns numbers. The
 * document decides what the picture means; nothing here can add an arrow or an equality.
 */

/** `first` and `second` are the two sides of the one equation; `plain` is every other arrow. */
export type PathRole = 'plain' | 'first' | 'second';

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
  readonly equations: readonly string[];
  /** The arrow labels of each side, in the order the paths run. Null without exactly one equation. */
  readonly paths: { readonly first: readonly string[]; readonly second: readonly string[] } | null;
}

export interface PlacedNode extends GraphNode {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface PlacedArrow extends GraphArrow {
  readonly path: string;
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

const CHAR = 8.1;
const LABEL_CHAR = 7.6;
const VALUE_CHAR = 7.5;
const MARGIN = 10;
const ROW_GAP = 64;

/** SVG text has no markup, so `B^A` becomes `Bᴬ`, and `id_A` becomes `id`: its box names the A. */
export const plainLabel = (label: string): string => label.replaceAll('^A', 'ᴬ').replaceAll(/\bid_[A-Z]\b/g, 'id');

export function figureGraph(figure: LessonFigure): FigureGraph {
  const { diagram, values = {} } = figure;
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
      equations: [],
      paths: null,
    };
  }
  if (diagram.kind !== 'directed-graph' && diagram.kind !== 'commutative-diagram') {
    return { nodes: [], arrows: [], equations: [], paths: null };
  }

  const only = diagram.equations.length === 1 ? diagram.equations[0] : undefined;
  const labelOf = new Map(diagram.arrows.map((arrow) => [arrow.id, arrow.label]));
  const roleOf = (id: string): PathRole => {
    if (only === undefined) return 'plain';
    const left = only.left.includes(id);
    const right = only.right.includes(id);
    return left === right ? 'plain' : left ? 'first' : 'second';
  };
  const names = (ids: readonly string[]): string[] => ids.map((id) => labelOf.get(id) ?? id);
  return {
    nodes: diagram.objects.map(place),
    arrows: diagram.arrows.map((arrow) => ({ ...arrow, role: roleOf(arrow.id) })),
    equations: diagram.equations.map((equation) => equation.statement),
    paths: only === undefined ? null : { first: names(only.left), second: names(only.right) },
  };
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

export function layoutFigure(graph: FigureGraph, turned: boolean): FigureLayout {
  const cells = graph.nodes.map((node) => ({
    node,
    column: turned ? node.row : node.column,
    row: turned ? node.column : node.row,
    width: Math.max(
      44,
      plainLabel(node.label).length * CHAR + 16,
      (node.value?.length ?? 0) * VALUE_CHAR + 16,
    ),
    height: node.value === undefined ? 36 : 50,
  }));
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
        const text = plainLabel(arrow.label).length * LABEL_CHAR;
        const first = Math.min(from.column, to.column);
        const last = Math.max(from.column, to.column);
        if (first === last) {
          if (first !== column) return 0;
          const skips = Math.abs(from.row - to.row) > 1 ? 40 : 0;
          return text + 20 + skips - (columnWidth[column] ?? 0) / 2;
        }
        return last - first === 1 && first === column ? text + 30 : 0;
      }),
    ),
  );
  const pairKey = (arrow: GraphArrow): string => [arrow.from, arrow.to].sort().join('|');
  const pairs = new Map<string, number>();
  for (const arrow of graph.arrows) pairs.set(pairKey(arrow), (pairs.get(pairKey(arrow)) ?? 0) + 1);

  const columnX: number[] = [];
  let x = MARGIN;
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
  const rowY: number[] = [];
  let y = MARGIN + (looped ? 44 : curved ? 26 : bent ? 14 : 0);
  for (let row = 0; row < rows; row += 1) {
    rowY.push(y + (rowHeight[row] ?? 0) / 2);
    y += (rowHeight[row] ?? 0) + ROW_GAP;
  }

  const nodes: PlacedNode[] = cells.map((cell) => ({
    ...cell.node,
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
  let bottom = y - ROW_GAP + MARGIN;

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
    if (jumps) bend = sameRow ? 96 : 96 + Math.max(from.width, to.width) / 2;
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
    if (sameRow) {
      const labelY = apex.y + (bend > 0 ? 18 : -8);
      bottom = Math.max(bottom, labelY + MARGIN);
      return [{ ...arrow, path, labelX: round(apex.x), labelY: round(labelY), anchor: 'middle' }];
    }
    if (sameColumn) {
      const left = bend < 0 || (bend === 0 && labelsLeft);
      return [
        {
          ...arrow,
          path,
          labelX: round(apex.x + (left ? -8 : 8)),
          labelY: round(apex.y + 4),
          anchor: left ? 'end' : 'start',
        },
      ];
    }
    return [{ ...arrow, path, labelX: round(apex.x), labelY: round(apex.y + 4), anchor: 'middle' }];
  });

  const right = Math.max(
    x,
    ...arrows.map((arrow) => {
      const text = plainLabel(arrow.label).length * LABEL_CHAR;
      return arrow.labelX + (arrow.anchor === 'start' ? text : arrow.anchor === 'middle' ? text / 2 : 0);
    }),
  );
  const left = Math.min(
    0,
    ...arrows.map((arrow) => {
      const text = plainLabel(arrow.label).length * LABEL_CHAR;
      return arrow.labelX - (arrow.anchor === 'end' ? text : arrow.anchor === 'middle' ? text / 2 : 0) - 4;
    }),
  );
  if (left < 0) return shift({ width: right + MARGIN, height: bottom, nodes, arrows }, -left);
  return { width: round(right + MARGIN), height: round(bottom), nodes, arrows };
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
