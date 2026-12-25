import { useEffect, useId, useRef, useState } from 'react';
import type { LessonFigure } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { answeredFigure, figureGraph, fitFigure, LINE, pathOf, type PathRole, scaleOf, TRAVEL_MS, travelOf } from './figureLayout.ts';
import { Formula, InlineText } from './InlineText.tsx';

/**
 * Draws one lesson figure from its diagram document. The document gives the objects, the arrows
 * and the equation; `figureLayout.ts` calculates the picture. When the column is too narrow, the
 * figure turns: its columns become rows.
 */
export function DiagramFigure({ figure: source }: { figure: LessonFigure }) {
  const { t, pick } = useI18n();
  const id = useId().replaceAll(':', '');
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(Number.POSITIVE_INFINITY);
  const [followed, setFollowed] = useState<'first' | 'second' | null>(null);
  const [active, setActive] = useState(0);
  const [answered, setAnswered] = useState(false);
  const figure = answered ? answeredFigure(source) : source;
  const graph = figureGraph(figure, active);
  const show = (next: boolean): void => {
    setAnswered(next);
    setFollowed(null);
  };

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

  const { picture, compact } = fitFigure(graph, width);
  const scale = scaleOf(picture, width);
  // The learner selected a path: its value moves along the arrows, one time.
  const travel = followed === null ? null : travelOf(picture.arrows, pathOf(figure, active, followed));
  const runKey = `${active}-${followed ?? ''}-${answered}`;
  // The answer brings a new value, so this value comes in one time.
  const isNew = (nodeId: string): boolean => answered && source.after?.values?.[nodeId] !== undefined;
  const nameOf = (nodeId: string): string =>
    graph.nodes.find((node) => node.id === nodeId)?.label ?? nodeId;

  return (
    <figure className="diagram-figure">
      <div className="diagram-canvas" ref={host} data-follow={followed ?? undefined}>
        {/* The list below gives the same facts in words, so the drawing itself is hidden. */}
        <svg
          className={compact ? 'diagram is-compact' : 'diagram'}
          viewBox={`0 0 ${picture.width} ${picture.height}`}
          width={picture.width * scale}
          height={picture.height * scale}
          aria-hidden="true"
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
              <Lines
                className="diagram-label"
                lines={node.labelLines}
                x={node.x}
                y={node.y - ((node.labelLines.length + node.valueLines.length - 1) * LINE) / 2 + 4.5}
                anchor="middle"
              />
              <Lines
                key={runKey}
                className={figure.money?.includes(node.id) ? 'diagram-value is-money' : 'diagram-value'}
                arrival={travel?.arrival.get(node.id) ?? (followed === null && isNew(node.id) ? 0 : undefined)}
                lines={node.valueLines}
                x={node.x}
                y={node.y + ((node.labelLines.length - node.valueLines.length + 1) * LINE) / 2 + 4.5}
                anchor="middle"
              />
            </g>
          ))}
          {picture.arrows.map((arrow) => (
            <Lines
              key={arrow.id}
              className={`diagram-arrow-label is-${arrow.role}`}
              lines={arrow.labelLines}
              x={arrow.labelX}
              y={arrow.labelY}
              anchor={arrow.anchor}
            />
          ))}
          {travel?.legs.map((leg, index) => (
            <Traveller key={`${runKey}-${index}`} path={leg.path} delay={leg.delay} second={followed === 'second'} />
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
        {figure.unit !== undefined && <p className="diagram-unit">{pick(figure.unit)}</p>}
        {graph.pairs.length > 0 && <p className="diagram-unit">{t('figure.follow')}</p>}
        {graph.pairs.map((pair, index) => (
          <div className="diagram-equations" key={index}>
            {pair.statement !== null && (
              <p>
                <Formula text={pair.statement} />
              </p>
            )}
            <ul className="diagram-paths">
              {(['first', 'second'] as const).map((role) => (
                <li key={role}>
                  <button
                    type="button"
                    className="diagram-path"
                    aria-pressed={active === index && followed === role}
                    onClick={() => {
                      setFollowed(active === index && followed === role ? null : role);
                      setActive(index);
                    }}
                  >
                    <PathSample role={role} />
                    <span>
                      {t('figure.path', { index: role === 'first' ? 1 : 2 })}{' '}
                      {pair[role].map((label, at) => (
                        <span key={at}>
                          {at > 0 && ` ${t('figure.then')} `}
                          <InlineText text={`\`${label}\``} />
                        </span>
                      ))}
                      {pair.values !== null && (
                        <>
                          {' = '}
                          <code>{pair.values[role]}</code>
                        </>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {pair.values !== null && (
              <p className={pair.values.first === pair.values.second ? 'diagram-agrees' : 'diagram-differs'}>
                <code>
                  {pair.values.first} {pair.values.first === pair.values.second ? '=' : '≠'} {pair.values.second}
                </code>{' '}
                {t(pair.values.first === pair.values.second ? 'figure.agrees' : 'figure.differs')}
              </p>
            )}
          </div>
        ))}
      </div>
      <figcaption>
        <p>
          <InlineText text={pick(figure.caption)} />
        </p>
        <FigureCheck
          check={source.check}
          onChoose={(correct) => {
            show(correct && source.after !== undefined);
          }}
        />
        {answered && (
          <p className="diagram-unit">
            {t('figure.answered')}{' '}
            <button
              type="button"
              className="diagram-reset"
              onClick={() => {
                show(false);
              }}
            >
              {t('figure.first')}
            </button>
          </p>
        )}
      </figcaption>
    </figure>
  );
}

/** The dot that moves along one arrow. CSS moves it, and hides it when motion is reduced. */
export function Traveller({ path, delay = 0, second }: { path: string; delay?: number; second: boolean }) {
  return (
    <circle
      className={second ? 'traveller is-second' : 'traveller'}
      r="6"
      style={{
        offsetPath: `path('${path}')`,
        animationDelay: `${delay}ms`,
        animationDuration: `${TRAVEL_MS}ms`,
      }}
    />
  );
}

export function Lines({
  lines,
  x,
  y,
  anchor,
  className,
  arrival,
}: {
  lines: readonly string[];
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
  className: string;
  /** The time in ms when a moving value brings this text. */
  arrival?: number | undefined;
}) {
  if (lines.length === 0) return null;
  return (
    <text
      className={arrival === undefined ? className : `${className} is-arriving`}
      style={arrival === undefined ? undefined : { animationDelay: `${arrival}ms` }}
      y={y}
      textAnchor={anchor}
    >
      {lines.map((line, index) => (
        <tspan key={index} x={x} dy={index === 0 ? 0 : LINE}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

export function PathSample({ role }: { role: PathRole }) {
  return (
    <svg className="diagram-sample" width="28" height="8" aria-hidden="true">
      <path d="M1,4 L27,4" className={`diagram-arrow is-${role}`} />
    </svg>
  );
}

/** One question about the figure. It gives feedback at once, has no grade and stores nothing. */
export function FigureCheck({
  check,
  onChoose,
}: {
  check: LessonFigure['check'];
  onChoose?: (correct: boolean) => void;
}) {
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
              onChoose?.(item.correct);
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
