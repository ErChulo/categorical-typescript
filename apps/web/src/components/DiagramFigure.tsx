import { useEffect, useId, useRef, useState } from 'react';
import type { LessonFigure } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { figureGraph, layoutFigure, plainLabel, type PathRole } from './figureLayout.ts';
import { InlineText } from './InlineText.tsx';

/**
 * Draws one lesson figure from its diagram document. The document gives the objects, the arrows
 * and the equation; `figureLayout.ts` calculates the picture. When the column is too narrow, the
 * figure turns: its columns become rows.
 */
export function DiagramFigure({ figure }: { figure: LessonFigure }) {
  const { t, pick } = useI18n();
  const id = useId().replaceAll(':', '');
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(Number.POSITIVE_INFINITY);
  const [followed, setFollowed] = useState<PathRole | null>(null);
  const graph = figureGraph(figure);

  useEffect(() => {
    const node = host.current;
    if (node === null || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (node.clientWidth > 0) setWidth(node.clientWidth);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, []);

  const wide = layoutFigure(graph, false);
  const turned = layoutFigure(graph, true);
  const picture = wide.width > width && turned.width < wide.width ? turned : wide;
  const nameOf = (nodeId: string): string =>
    graph.nodes.find((node) => node.id === nodeId)?.label ?? nodeId;
  const paths = graph.paths;

  return (
    <figure className="diagram-figure">
      <div className="diagram-canvas" ref={host} data-follow={followed ?? undefined}>
        {/* The list below gives the same facts in words, so the drawing itself is hidden. */}
        <svg
          className="diagram"
          viewBox={`0 0 ${picture.width} ${picture.height}`}
          width={picture.width}
          height={picture.height}
          aria-hidden="true"
        >
          <defs>
            {(['plain', 'first', 'second'] as const).map((role) => (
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
          {picture.arrows.map((arrow) => (
            <path
              key={arrow.id}
              d={arrow.path}
              className={`diagram-arrow is-${arrow.role}`}
              markerEnd={`url(#${id}-${arrow.role})`}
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
              <text
                className="diagram-label"
                x={node.x}
                y={node.value === undefined ? node.y + 5 : node.y - 4}
                textAnchor="middle"
              >
                {plainLabel(node.label)}
              </text>
              {node.value !== undefined && (
                <text className="diagram-value" x={node.x} y={node.y + 14} textAnchor="middle">
                  {node.value}
                </text>
              )}
            </g>
          ))}
          {picture.arrows.map((arrow) => (
            <text
              key={arrow.id}
              className={`diagram-arrow-label is-${arrow.role}`}
              x={arrow.labelX}
              y={arrow.labelY}
              textAnchor={arrow.anchor}
            >
              {plainLabel(arrow.label)}
            </text>
          ))}
        </svg>
        <div className="sr-only">
          <p>{t('figure.arrows')}</p>
          <ul>
            {graph.arrows.map((arrow) => (
              <li key={arrow.id}>
                {t('figure.arrow', {
                  label: arrow.label,
                  from: nameOf(arrow.from),
                  to: nameOf(arrow.to),
                })}
              </li>
            ))}
            {graph.nodes
              .filter((node) => node.value !== undefined)
              .map((node) => (
                <li key={node.id}>
                  {t('figure.value', { node: node.label, value: node.value ?? '' })}
                </li>
              ))}
          </ul>
        </div>
        {graph.equations.length > 0 && (
          <div className="diagram-equations">
            {graph.equations.map((statement) => (
              <p key={statement}>
                <InlineText text={`\`${statement}\``} />
              </p>
            ))}
            {paths !== null && (
              <ul className="diagram-paths">
                {[paths.first, paths.second].map((labels, index) => {
                  const role = index === 0 ? 'first' : 'second';
                  return (
                    <li key={role}>
                      <button
                        type="button"
                        className="diagram-path"
                        aria-pressed={followed === role}
                        onClick={() => {
                          setFollowed(followed === role ? null : role);
                        }}
                      >
                        <PathSample role={role} />
                        <span>
                          {t('figure.path', { index: index + 1 })}{' '}
                          {labels.map((label, at) => (
                            <span key={at}>
                              {at > 0 && ` ${t('figure.then')} `}
                              <InlineText text={`\`${label}\``} />
                            </span>
                          ))}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
      <figcaption>
        <p>
          <InlineText text={pick(figure.caption)} />
        </p>
        <FigureCheck check={figure.check} />
      </figcaption>
    </figure>
  );
}

function PathSample({ role }: { role: PathRole }) {
  return (
    <svg className="diagram-sample" width="28" height="8" aria-hidden="true">
      <path d="M1,4 L27,4" className={`diagram-arrow is-${role}`} />
    </svg>
  );
}

/** One question about the figure. It gives feedback at once, has no grade and stores nothing. */
function FigureCheck({ check }: { check: LessonFigure['check'] }) {
  const { t, pick } = useI18n();
  const questionId = useId();
  const [chosen, setChosen] = useState<number | null>(null);
  const option = chosen === null ? undefined : check.options[chosen];

  return (
    <div className="figure-check" role="group" aria-labelledby={questionId}>
      <p id={questionId} className="figure-question">
        <InlineText text={pick(check.question)} />
      </p>
      <div className="figure-options">
        {check.options.map((item, index) => (
          <button
            key={index}
            type="button"
            className="figure-option"
            aria-pressed={chosen === index}
            onClick={() => {
              setChosen(index);
            }}
          >
            <InlineText text={pick(item.text)} />
          </button>
        ))}
      </div>
      <p className="figure-feedback" role="status">
        {option !== undefined && (
          <>
            <strong className={option.correct ? 'ok-text' : 'warn-text'}>
              {t(option.correct ? 'figure.right' : 'figure.wrong')}
            </strong>{' '}
            <InlineText text={pick(option.feedback)} />
          </>
        )}
      </p>
    </div>
  );
}
