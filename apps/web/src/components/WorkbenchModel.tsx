import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  addModelItem,
  MAX_IDENTIFIER_LENGTH,
  OBJECT_SHAPES,
  pathEnds,
  removeModelItem,
  type ModelArrow,
  type ObjectShape,
  type PredicateValueType,
  type WorkbenchProject,
  type WorkbenchUpdate,
} from '@ct/course-core';
import { equationStatement, modelDiagram } from '@ct/course-core/workbench-code';
import type { DiagramDocument } from '@ct/course-core/diagram';
import { useI18n } from '../i18n/index.tsx';
import { Lines } from './DiagramFigure.tsx';
import { fitFigure, scaleOf, type FigureGraph } from './figureLayout.ts';

export const stamp = (): string => new Date().toISOString();

export function nextId(items: readonly { readonly id: string }[], prefix: string): string {
  const highest = items.reduce((max, item) => Math.max(max, Number(/(\d+)$/.exec(item.id)?.[1] ?? 0)), 0);
  return `${prefix}${String(highest + 1).padStart(2, '0')}`;
}

/** `age: number, name: string` as fields. A part without a type has the type number. */
function readFields(text: string): { name: string; type: PredicateValueType }[] {
  return text
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part !== '')
    .map((part) => {
      const [name = '', type = 'number'] = part.split(':').map((word) => word.trim());
      // The validator refuses an unknown type and names the field.
      return { name, type: type as PredicateValueType };
    });
}

const MAX_CHOICES = 200;

/** Each path of one to four arrows, shortest first. A loop can occur, so both limits are necessary. */
function pathsOf(arrows: readonly ModelArrow[]): readonly (readonly string[])[] {
  const found: string[][] = [];
  let last: string[][] = arrows.map((arrow) => [arrow.id]);
  for (let length = 1; length <= 4 && found.length < MAX_CHOICES; length += 1) {
    found.push(...last);
    last = last.flatMap((path) =>
      arrows.filter((arrow) => pathEnds(arrows, [...path, arrow.id]) !== null).map((arrow) => [...path, arrow.id]),
    );
  }
  return found.slice(0, MAX_CHOICES);
}

/** Stage 4: objects, arrows and equations of the rule, with their drawing. */
export function WorkbenchModel({
  project,
  onChange,
}: {
  project: WorkbenchProject;
  onChange: (project: WorkbenchProject) => void;
}) {
  const { t } = useI18n();
  const [error, setError] = useState<string | null>(null);
  const [object, setObject] = useState({ name: '', shape: 'number' as ObjectShape, fields: '', annotationId: '' });
  const [arrow, setArrow] = useState({ name: '', from: '', to: '' });
  const [sides, setSides] = useState({ left: '', right: '' });
  const document = useMemo(() => modelDiagram(project), [project]);
  const paths = useMemo(() => pathsOf(project.arrows), [project.arrows]);
  const nameOf = (id: string): string => project.objects.find((item) => item.id === id)?.name ?? id;
  const wordsOf = (path: readonly string[]): string =>
    path.map((id) => project.arrows.find((item) => item.id === id)?.name ?? id).join(` ${t('figure.then')} `);

  const leftPath = sides.left === '' ? [] : sides.left.split('|');
  const ends = pathEnds(project.arrows, leftPath);
  const partners = paths.filter((path) => {
    const other = pathEnds(project.arrows, path);
    return ends !== null && other?.from === ends.from && other.to === ends.to && path.join('|') !== sides.left;
  });

  function accept(result: WorkbenchUpdate): boolean {
    setError(result.ok ? null : result.error);
    if (result.ok) onChange(result.project);
    return result.ok;
  }

  function addObject(): void {
    const added = accept(
      addModelItem(
        project,
        'objects',
        {
          id: nextId(project.objects, 'OB-'),
          annotationId: object.annotationId === '' ? null : object.annotationId,
          name: object.name.trim(),
          shape: object.shape,
          fields: object.shape === 'record' ? readFields(object.fields) : [],
        },
        stamp(),
      ),
    );
    if (added) setObject({ name: '', shape: 'number', fields: '', annotationId: '' });
  }

  function addArrow(): void {
    const added = accept(
      addModelItem(
        project,
        'arrows',
        { id: nextId(project.arrows, 'AR-'), annotationId: null, ...arrow, name: arrow.name.trim() },
        stamp(),
      ),
    );
    if (added) setArrow({ name: '', from: '', to: '' });
  }

  function addEquation(): void {
    const added = accept(
      addModelItem(
        project,
        'equations',
        { id: nextId(project.equations, 'EQ-'), left: leftPath, right: sides.right.split('|') },
        stamp(),
      ),
    );
    if (added) setSides({ left: '', right: '' });
  }

  const removeButton = (key: 'objects' | 'arrows' | 'equations', id: string, name: string) => (
    <button
      type="button"
      className="button button-ghost button-small"
      aria-label={`${t('workbench.remove')}: ${name}`}
      onClick={() => {
        setSides({ left: '', right: '' });
        setArrow({ ...arrow, from: '', to: '' });
        onChange(removeModelItem(project, key, id, stamp()));
      }}
    >
      {t('workbench.remove')}
    </button>
  );

  return (
    <>
      <p className="small muted">{t('workbench.model.lead')}</p>
      {document !== null && <ModelFigure document={document} />}

      <h3 className="predicate-subhead">{t('workbench.model.objects')}</h3>
      <ul className="predicate-items">
        {project.objects.map((item) => (
          <li key={item.id}>
            <code>{item.name}</code>
            <span className="tag">
              {item.shape === 'record'
                ? `{ ${item.fields.map((field) => `${field.name}: ${field.type}`).join('; ')} }`
                : item.shape}
            </span>
            {item.annotationId !== null && (
              <span className="small muted">
                {project.annotations.find((annotation) => annotation.id === item.annotationId)?.term}
              </span>
            )}
            {removeButton('objects', item.id, item.name)}
          </li>
        ))}
      </ul>
      <div className="form-row">
        <label className="form-field">
          <span>{t('workbench.model.typeName')}</span>
          <input
            className="input"
            maxLength={MAX_IDENTIFIER_LENGTH}
            value={object.name}
            onChange={(event) => setObject({ ...object, name: event.target.value })}
          />
        </label>
        <label className="form-field">
          <span>{t('workbench.model.shape')}</span>
          <select
            className="select"
            value={object.shape}
            onChange={(event) => setObject({ ...object, shape: event.target.value as ObjectShape })}
          >
            {OBJECT_SHAPES.map((shape) => (
              <option key={shape} value={shape}>
                {shape}
              </option>
            ))}
          </select>
        </label>
        {object.shape === 'record' && (
          <label className="form-field">
            <span>{t('workbench.model.fields')}</span>
            <input
              className="input"
              placeholder="age: number, status: string"
              value={object.fields}
              onChange={(event) => setObject({ ...object, fields: event.target.value })}
            />
          </label>
        )}
        <label className="form-field">
          <span>{t('workbench.model.term')}</span>
          <select
            className="select"
            value={object.annotationId}
            onChange={(event) => setObject({ ...object, annotationId: event.target.value })}
          >
            <option value="">{t('workbench.model.noTerm')}</option>
            {project.annotations.map((item) => (
              <option key={item.id} value={item.id}>
                {item.term}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="button" disabled={object.name.trim() === ''} onClick={addObject}>
          {t('workbench.model.addObject')}
        </button>
      </div>

      <h3 className="predicate-subhead">{t('workbench.model.arrows')}</h3>
      {project.objects.length === 0 ? (
        <p className="small muted">{t('workbench.model.needObject')}</p>
      ) : (
        <>
          <ul className="predicate-items">
            {project.arrows.map((item) => (
              <li key={item.id}>
                <code>
                  {item.name}: {nameOf(item.from)} → {nameOf(item.to)}
                </code>
                {removeButton('arrows', item.id, item.name)}
              </li>
            ))}
          </ul>
          <div className="form-row">
            <label className="form-field">
              <span>{t('workbench.model.arrowName')}</span>
              <input
                className="input"
                maxLength={MAX_IDENTIFIER_LENGTH}
                value={arrow.name}
                onChange={(event) => setArrow({ ...arrow, name: event.target.value })}
              />
            </label>
            {(['from', 'to'] as const).map((end) => (
              <label key={end} className="form-field">
                <span>{t(`workbench.model.${end}` as const)}</span>
                <select
                  className="select"
                  value={arrow[end]}
                  onChange={(event) => setArrow({ ...arrow, [end]: event.target.value })}
                >
                  <option value="">{t('workbench.model.pick')}</option>
                  {project.objects.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <button
              type="button"
              className="button"
              disabled={arrow.name.trim() === '' || arrow.from === '' || arrow.to === ''}
              onClick={addArrow}
            >
              {t('workbench.model.addArrow')}
            </button>
          </div>
        </>
      )}

      <h3 className="predicate-subhead">{t('workbench.model.equations')}</h3>
      <p className="small muted">{t('workbench.model.equationNote')}</p>
      <ul className="predicate-items">
        {project.equations.map((item) => (
          <li key={item.id}>
            <code>{equationStatement(project, item)}</code>
            {removeButton('equations', item.id, equationStatement(project, item))}
          </li>
        ))}
      </ul>
      {project.arrows.length > 1 && (
        <div className="form-row">
          {(['left', 'right'] as const).map((side) => (
            <label key={side} className="form-field">
              <span>{t(`workbench.model.${side}` as const)}</span>
              <select
                className="select"
                value={sides[side]}
                disabled={side === 'right' && partners.length === 0}
                onChange={(event) =>
                  setSides(side === 'left' ? { left: event.target.value, right: '' } : { ...sides, right: event.target.value })
                }
              >
                <option value="">{t('workbench.model.pick')}</option>
                {(side === 'left' ? paths : partners).map((path) => (
                  <option key={path.join('|')} value={path.join('|')}>
                    {wordsOf(path)}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button
            type="button"
            className="button"
            disabled={sides.left === '' || sides.right === ''}
            onClick={addEquation}
          >
            {t('workbench.model.addEquation')}
          </button>
        </div>
      )}
      {ends !== null && partners.length === 0 && (
        <p className="small muted">{t('workbench.model.noPartner')}</p>
      )}
      {error !== null && (
        <p className="small warn-text" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

/** Each object goes one column after the objects that point to it. */
function graphOf(document: DiagramDocument): FigureGraph {
  if (document.kind !== 'directed-graph' && document.kind !== 'commutative-diagram') {
    return { nodes: [], arrows: [], pairs: [] };
  }
  const column = new Map(document.objects.map((item) => [item.id, 0]));
  // One pass for each object is sufficient without a loop. With a loop, the limit stops it.
  for (let pass = 0; pass < document.objects.length; pass += 1) {
    for (const { from, to } of document.arrows) {
      const next = (column.get(from) ?? 0) + 1;
      if (from !== to && next > (column.get(to) ?? 0) && next < document.objects.length) column.set(to, next);
    }
  }
  const used = new Map<number, number>();
  const equation = document.equations[0];
  return {
    nodes: document.objects.map((item) => {
      const at = column.get(item.id) ?? 0;
      const row = used.get(at) ?? 0;
      used.set(at, row + 1);
      return { id: item.id, label: item.label, column: at, row };
    }),
    arrows: document.arrows.map((item) => {
      const left = equation?.left.includes(item.id) ?? false;
      const right = equation?.right.includes(item.id) ?? false;
      return { ...item, role: left && right ? 'shared' : left ? 'first' : right ? 'second' : 'plain' };
    }),
    pairs: [],
  };
}

function ModelFigure({ document }: { document: DiagramDocument }) {
  const { t } = useI18n();
  const id = useId().replaceAll(':', '');
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(Number.POSITIVE_INFINITY);
  useEffect(() => {
    const node = host.current;
    if (node === null || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (node.clientWidth > 0) setWidth(node.clientWidth);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const graph = graphOf(document);
  const { picture, compact } = fitFigure(graph, width);
  const scale = Math.min(1.25, scaleOf(picture, width));
  return (
    <div className="diagram-canvas workbench-figure" ref={host}>
      {/* The lists below give the same facts in words. */}
      <svg
        className={compact ? 'diagram is-compact' : 'diagram'}
        viewBox={`0 0 ${picture.width} ${picture.height}`}
        width={picture.width * scale}
        height={picture.height * scale}
        role="img"
        aria-label={t('workbench.model.figure', {
          objects: graph.nodes.length,
          arrows: graph.arrows.length,
        })}
      >
        <defs>
          {(['plain', 'first', 'second', 'shared'] as const).map((role) => (
            <marker
              key={role}
              id={`${id}-${role}`}
              markerWidth="9"
              markerHeight="8"
              refX="8"
              refY="4"
              orient="auto"
              markerUnits="userSpaceOnUse"
            >
              <path d="M0,0 L9,4 L0,8 Z" className={`diagram-head is-${role}`} />
            </marker>
          ))}
        </defs>
        {picture.arrows.map((item) => (
          <path
            key={item.id}
            d={item.path}
            className={`diagram-arrow is-${item.role}`}
            markerEnd={`url(#${id}-${item.role})`}
          />
        ))}
        {picture.nodes.map((node) => (
          <g key={node.id}>
            <rect
              className="diagram-node"
              x={node.x - node.width / 2}
              y={node.y - node.height / 2}
              width={node.width}
              height={node.height}
              rx="2"
            />
            <Lines
              className="diagram-label"
              lines={node.labelLines}
              x={node.x}
              y={node.y + 4.5 - ((node.labelLines.length - 1) * 16) / 2}
              anchor="middle"
            />
          </g>
        ))}
        {picture.arrows.map((item) => (
          <Lines
            key={item.id}
            className={`diagram-arrow-label is-${item.role}`}
            lines={item.labelLines}
            x={item.labelX}
            y={item.labelY}
            anchor={item.anchor}
          />
        ))}
      </svg>
    </div>
  );
}
