import { useId, useState } from 'react';
import type { LessonChart } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { position, scheduleOf } from './chartLayout.ts';
import { FigureCheck } from './DiagramFigure.tsx';
import { InlineText } from './InlineText.tsx';
import { useWidth } from './useWidth.ts';

const ROW = 30;
const TOP = 8;

/**
 * Tasks on one line of time. The learner selects how many can run together, and the blue line shows
 * when the last answer comes. The axis is as long as the slowest case, so two cases compare.
 */
export function ScheduleChart({ chart }: { chart: Extract<LessonChart, { kind: 'schedule' }> }) {
  const { t, pick } = useI18n();
  const labelId = useId();
  const [host, width] = useWidth();
  const [limit, setLimit] = useState(chart.start);

  const seconds = chart.tasks.map((task) => task.seconds);
  const runs = scheduleOf(seconds, limit);
  const end = Math.max(...runs.map((run) => run.to));
  const longest = seconds.reduce((sum, time) => sum + time, 0);
  const axis = { min: 0, max: longest, from: 64, to: width - 16 };
  const x = (time: number): number => position(time, axis);
  const base = TOP + chart.tasks.length * ROW;
  const over = chart.permitted !== undefined && limit > chart.permitted;

  return (
    <figure className="diagram-figure pension-chart">
      <div className="diagram-canvas" ref={host}>
        <svg className="chart" width={width} height={base + 26} viewBox={`0 0 ${width} ${base + 26}`} aria-hidden="true">
          {Array.from({ length: longest + 1 }, (_, time) => (
            <g key={time}>
              <line className="chart-grid" x1={x(time)} x2={x(time)} y1={TOP} y2={base} />
              <text
                className={time === end ? 'chart-tick is-end' : 'chart-tick'}
                x={x(time)}
                y={base + 18}
                textAnchor="middle"
              >
                {time}
              </text>
            </g>
          ))}
          {chart.tasks.map((task, index) => {
            const run = runs[index]!;
            const y = TOP + index * ROW;
            return (
              <g key={index}>
                <text x={axis.from - 12} y={y + ROW / 2 + 4.5} textAnchor="end">
                  {pick(task.name)}
                </text>
                <rect className="chart-task" x={x(run.from)} y={y + 6} width={x(run.to) - x(run.from)} height={ROW - 12} />
              </g>
            );
          })}
          <line className="chart-end" x1={x(end)} x2={x(end)} y1={TOP - 4} y2={base} />
        </svg>
        <div className="chart-choices" role="group" aria-labelledby={labelId}>
          <span id={labelId}>{pick(chart.input)}</span>
          {chart.tasks.map((_, index) => (
            <button
              key={index}
              type="button"
              className="chart-choice"
              aria-pressed={limit === index + 1}
              onClick={() => {
                setLimit(index + 1);
              }}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <div className="chart-reading">
          <span className="chart-unit">{pick(chart.unit)}</span>
          <p role="status">
            {t('chart.wait', { n: end })}
            {over && ` ${t('chart.over', { n: chart.permitted ?? 0 })}`}
          </p>
        </div>
        {/* The drawing is hidden from a screen reader. This list has the same facts. */}
        <ul className="sr-only">
          {chart.tasks.map((task, index) => (
            <li key={index}>
              {t('chart.task', { name: pick(task.name), from: runs[index]!.from, to: runs[index]!.to })}
            </li>
          ))}
        </ul>
      </div>
      <figcaption>
        <p>
          <InlineText text={pick(chart.caption)} />
        </p>
        <FigureCheck check={chart.check} />
      </figcaption>
    </figure>
  );
}
