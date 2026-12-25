import { useId, useState } from 'react';
import type { LessonChart } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { axisOf, bandAt, position, rateOf, type SliderChart, writeNumber, writePercent } from './chartLayout.ts';
import { FigureCheck } from './DiagramFigure.tsx';
import { InlineText } from './InlineText.tsx';
import { ScheduleChart } from './ScheduleChart.tsx';
import { ShapeChart } from './ShapeChart.tsx';
import { useWidth } from './useWidth.ts';

type Chart<K extends SliderChart['kind']> = Extract<SliderChart, { kind: K }>;
interface DrawingProps<K extends SliderChart['kind']> {
  chart: Chart<K>;
  value: number;
  width: number;
}

/** Half of the slider thumb. The slider is this much wider than its axis at each end. */
const THUMB = 8;

/** The value that two charts of one lesson share, such as the years of the same member. */
export interface SharedValue {
  readonly value: number;
  readonly onChange: (value: number) => void;
}

export function PensionChart({
  chart,
  shared,
}: {
  chart: LessonChart;
  shared?: SharedValue | undefined;
}) {
  switch (chart.kind) {
    case 'schedule':
      return <ScheduleChart chart={chart} />;
    case 'service-timeline':
    case 'vesting-steps':
    case 'cash-flow':
      return <SliderFigure chart={chart} shared={shared} />;
    default:
      return <ShapeChart chart={chart} />;
  }
}

/**
 * Draws one pension idea. The learner moves a slider that has the same axis as the drawing, so
 * the thumb is always below the point that it moves. The drawing uses the measured width, and its
 * text never becomes smaller.
 */
function SliderFigure({ chart, shared }: { chart: SliderChart; shared?: SharedValue | undefined }) {
  const { t, lang, pick } = useI18n();
  const id = useId();
  const [host, width] = useWidth();
  const [own, setOwn] = useState(chart.start);
  const value = shared?.value ?? own;
  const setValue = shared?.onChange ?? setOwn;

  const number = (amount: number): string => writeNumber(amount, lang);
  const cash = chart.kind === 'cash-flow';
  const axis = axisOf(chart, width);
  const reading = ((): string => {
    if (chart.kind === 'service-timeline') {
      return t('chart.band', { band: pick(chart.bands[bandAt(chart.bands, value)]!.label) });
    }
    if (chart.kind === 'vesting-steps') {
      return `${chart.call}(${value}) = ${chart.bands[bandAt(chart.bands, value)]!.percent}`;
    }
    const period = chart.periods[value - 1]!;
    const rate = rateOf(period);
    const result = rate === null ? pick(chart.none) : writePercent(rate, lang);
    return `${number(period.part)} ÷ ${number(period.whole)} → ${result}`;
  })();

  return (
    <figure className="diagram-figure pension-chart">
      <div className="diagram-canvas" ref={host}>
        {chart.kind === 'service-timeline' && <Timeline chart={chart} value={value} width={width} />}
        {chart.kind === 'vesting-steps' && <Steps chart={chart} value={value} width={width} />}
        {chart.kind === 'cash-flow' && <CashFlow chart={chart} value={value} width={width} />}
        <input
          id={id}
          className="chart-slider"
          type="range"
          min={axis.min}
          max={axis.max}
          step={cash ? 1 : 0.5}
          value={value}
          aria-valuetext={`${number(value)}. ${reading}`}
          style={{
            marginLeft: axis.from - THUMB,
            width: axis.to - axis.from + 2 * THUMB,
          }}
          onChange={(event) => {
            setValue(Number(event.target.value));
          }}
        />
        <div className="chart-reading">
          <label htmlFor={id}>
            {pick(chart.input)}: <strong>{number(value)}</strong>
          </label>
          <p>{chart.kind === 'vesting-steps' ? <code>{reading}</code> : reading}</p>
        </div>
        {chart.kind === 'cash-flow' && (
          <p className="chart-legend">
            <span className="chart-key" aria-hidden="true" /> {pick(chart.whole)}
            <span className="chart-key is-part" aria-hidden="true" /> {pick(chart.part)}
            <span className="chart-unit">{pick(chart.unit)}</span>
          </p>
        )}
        {/* The drawing is hidden from a screen reader. This list has the same facts. */}
        <ul className="sr-only">
          {chart.kind === 'cash-flow'
            ? chart.periods.map((period, index) => {
                const rate = rateOf(period);
                return (
                  <li key={index}>
                    {t('chart.period', {
                      n: index + 1,
                      part: number(period.part),
                      whole: number(period.whole),
                      rate: rate === null ? pick(chart.none) : writePercent(rate, lang),
                    })}
                  </li>
                );
              })
            : chart.bands.map((band) => (
                <li key={band.from}>
                  {t('chart.from', {
                    from: number(band.from),
                    result: 'label' in band ? pick(band.label) : writePercent(band.percent, lang),
                  })}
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

/** The service of one member: the years that passed are thick, and each limit is a line across. */
function Timeline({ chart, value, width }: DrawingProps<'service-timeline'>) {
  const { pick } = useI18n();
  const axis = axisOf(chart, width);
  const x = (years: number): number => position(years, axis);
  const now = bandAt(chart.bands, value);
  const line = 62;
  return (
    <svg className="chart" width={width} height={96} viewBox={`0 0 ${width} 96`} aria-hidden="true">
      {chart.bands.map((band, index) => {
        const end = chart.bands[index + 1]?.from ?? chart.max;
        return (
          <g key={band.from}>
            <line className="chart-limit" x1={x(band.from)} x2={x(band.from)} y1={14} y2={line + 6} />
            <text
              className={index === now ? 'chart-name is-now' : 'chart-name'}
              x={(x(band.from) + x(end)) / 2}
              y={36}
              textAnchor="middle"
            >
              {pick(band.label)}
            </text>
          </g>
        );
      })}
      <line className="chart-axis" x1={x(0)} x2={x(chart.max)} y1={line} y2={line} />
      <line className="chart-past" x1={x(0)} x2={x(value)} y1={line} y2={line} />
      <circle className="chart-point" cx={x(value)} cy={line} r={6} />
      <Years max={chart.max} limits={chart.bands.map((band) => band.from)} x={x} y={88} />
    </svg>
  );
}

/** A step function. The blue line goes up from the years and left to the percentage. */
function Steps({ chart, value, width }: DrawingProps<'vesting-steps'>) {
  const { lang } = useI18n();
  const axis = axisOf(chart, width);
  const x = (years: number): number => position(years, axis);
  const base = 176;
  const y = (percent: number): number => base - (percent / 100) * 156;
  const percent = chart.bands[bandAt(chart.bands, value)]!.percent;
  return (
    <svg className="chart" width={width} height={206} viewBox={`0 0 ${width} 206`} aria-hidden="true">
      {chart.bands.map((band) => (
        <g key={band.from}>
          <line className="chart-grid" x1={x(0)} x2={x(chart.max)} y1={y(band.percent)} y2={y(band.percent)} />
          <text
            className={band.percent === percent ? 'chart-tick is-now' : 'chart-tick'}
            x={axis.from - 12}
            y={y(band.percent) + 4.5}
            textAnchor="end"
          >
            {writePercent(band.percent, lang)}
          </text>
        </g>
      ))}
      <path className="chart-route" d={`M${x(value)},${base} V${y(percent)} H${x(0)}`} />
      {chart.bands.map((band, index) => {
        const next = chart.bands[index + 1];
        return (
          <g key={band.from}>
            <line
              className="chart-step"
              x1={x(band.from)}
              x2={x(next?.from ?? chart.max)}
              y1={y(band.percent)}
              y2={y(band.percent)}
            />
            <circle className="chart-closed" cx={x(band.from)} cy={y(band.percent)} r={4.5} />
            {next !== undefined && <circle className="chart-open" cx={x(next.from)} cy={y(band.percent)} r={4.5} />}
          </g>
        );
      })}
      <circle className="chart-point" cx={x(value)} cy={y(percent)} r={6} />
      <Years max={chart.max} limits={chart.bands.map((band) => band.from)} x={x} y={200} />
    </svg>
  );
}

function Years({
  max,
  limits,
  x,
  y,
}: {
  max: number;
  limits: readonly number[];
  x: (years: number) => number;
  y: number;
}) {
  return (
    <>
      {Array.from({ length: max + 1 }, (_, years) => (
        <text
          key={years}
          className={limits.includes(years) ? 'chart-tick is-limit' : 'chart-tick'}
          x={x(years)}
          y={y}
          textAnchor="middle"
        >
          {years}
        </text>
      ))}
    </>
  );
}

/** One box for each period. The filled part is the rate, so a period with no box has no rate. */
function CashFlow({ chart, value, width }: DrawingProps<'cash-flow'>) {
  const { lang, pick } = useI18n();
  const axis = axisOf(chart, width);
  const bar = Math.min(56, (width / chart.periods.length) * 0.64);
  const base = 196;
  const most = Math.max(...chart.periods.map((period) => period.whole));
  const tall = (amount: number): number => (amount / most) * 166;
  return (
    <svg className="chart" width={width} height={222} viewBox={`0 0 ${width} 222`} aria-hidden="true">
      <line className="chart-axis is-thin" x1={0} x2={width} y1={base} y2={base} />
      {chart.periods.map((period, index) => {
        const centre = position(index + 1, axis);
        const rate = rateOf(period);
        const now = index + 1 === value;
        return (
          <g key={index} className={now ? 'chart-period is-now' : 'chart-period'}>
            <rect
              className="chart-part"
              x={centre - bar / 2}
              y={base - tall(period.part)}
              width={bar}
              height={tall(period.part)}
            />
            {period.whole > 0 && (
              <rect
                className="chart-whole"
                x={centre - bar / 2}
                y={base - tall(period.whole)}
                width={bar}
                height={tall(period.whole)}
              />
            )}
            <text className="chart-rate" x={centre} y={base - tall(period.whole) - 9} textAnchor="middle">
              {rate === null ? pick(chart.none) : writePercent(rate, lang)}
            </text>
            <text className="chart-tick" x={centre} y={216} textAnchor="middle">
              {index + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
