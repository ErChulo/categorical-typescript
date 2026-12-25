import { type ReactNode, useId, useState } from 'react';
import type { LessonChart } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import {
  casesOf,
  changeAt,
  type ChartOf,
  holds,
  innerSets,
  outerSets,
  paymentsOf,
  stepsOf,
  sumOf,
  writeNumber,
} from './chartLayout.ts';
import { FigureCheck } from './DiagramFigure.tsx';
import { InlineText } from './InlineText.tsx';
import { useWidth } from './useWidth.ts';

type Shape = Exclude<LessonChart, ChartOf<'service-timeline' | 'vesting-steps' | 'cash-flow' | 'schedule'>>;

/**
 * The ideas that have their own shape: a set in a set, a debt that goes down, a rule about each
 * case. The learner selects one item with a button, and the page calculates the picture and the
 * line below it from the same numbers.
 */
export function ShapeChart({ chart }: { chart: Shape }) {
  switch (chart.kind) {
    case 'nested-sets':
      return <NestedSets chart={chart} />;
    case 'overlap':
      return <Overlap chart={chart} />;
    case 'staircase':
      return <Staircase chart={chart} />;
    case 'truth-grid':
      return <TruthGrid chart={chart} />;
    case 'window':
      return <Neighbours chart={chart} />;
    case 'growth':
      return <Growth chart={chart} />;
  }
}

/** The drawing, the buttons that change it, the result in words, and the question. */
function Frame({
  chart,
  options,
  selected,
  onSelect,
  unit,
  reading,
  children,
}: {
  chart: Shape;
  options: readonly string[];
  selected: number;
  onSelect: (index: number) => void;
  unit?: string | undefined;
  reading: ReactNode;
  children: ReactNode;
}) {
  const { pick } = useI18n();
  const labelId = useId();
  return (
    <figure className="diagram-figure pension-chart">
      <div className="diagram-canvas">
        {children}
        <div className="chart-choices" role="group" aria-labelledby={labelId}>
          <span id={labelId}>{pick(chart.input)}</span>
          {options.map((option, index) => (
            <button
              key={option}
              type="button"
              className="chart-choice"
              aria-pressed={selected === index}
              onClick={() => {
                onSelect(index);
              }}
            >
              {option}
            </button>
          ))}
        </div>
        <div className="chart-reading">
          {unit !== undefined && <span className="chart-unit">{unit}</span>}
          <p role="status">{reading}</p>
        </div>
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

function NestedSets({ chart }: { chart: ChartOf<'nested-sets'> }) {
  const { t, lang, pick } = useI18n();
  const [now, setNow] = useState(chart.start - 1);
  const { sets } = chart;
  const outer = outerSets(sets, now);
  const number = (amount: number): string => writeNumber(amount, lang);
  const sums = typeof sets[0]?.own === 'number';
  const names = outer.map((index) => sets[index]!.label).join(', ');

  const box = (index: number): ReactNode => {
    const { label, own } = sets[index]!;
    const parts = innerSets(sets, index);
    return (
      <div key={label} className={index === now ? 'nest is-now' : outer.includes(index) ? 'nest is-outer' : 'nest'}>
        <div className="nest-head">
          <span>{label}</span>
          <span className={sums ? 'is-money' : undefined}>{typeof own === 'number' ? number(own) : pick(own)}</span>
        </div>
        {parts.length > 0 && <div className="nest-parts">{parts.map(box)}</div>}
      </div>
    );
  };
  const { own } = sets[now]!;
  const terms = typeof own === 'number' ? [own, ...innerSets(sets, now).map((index) => sumOf(sets, index))] : [];
  return (
    <Frame
      chart={chart}
      options={sets.map((set) => set.label)}
      selected={now}
      onSelect={setNow}
      unit={chart.unit === undefined ? undefined : pick(chart.unit)}
      reading={
        sums ? (
          <>
            {sets[now]!.label}: {terms.map(number).join(' + ')}
            {terms.length > 1 && ` = ${number(sumOf(sets, now))}`}.{' '}
            {outer.length === 0 ? t('shape.top') : t('shape.goes', { sets: names })}
          </>
        ) : outer.length === 0 ? (
          t('shape.largest')
        ) : (
          t('shape.also', { sets: names })
        )
      }
    >
      {box(0)}
    </Frame>
  );
}

/** The union is exactly its two parts, so its line is the outline of the two boxes. */
function Overlap({ chart }: { chart: ChartOf<'overlap'> }) {
  const { pick } = useI18n();
  const [now, setNow] = useState(chart.start - 1);
  const [host, width] = useWidth();
  const w = Math.min(width, 480) - 4;
  const areas = [
    [2, 2, w * 0.58, 120],
    [w * 0.42 + 2, 2, w * 0.58, 120],
    [2, 2, w, 120],
    [w * 0.14 + 2, 66, w * 0.72, 104],
    [w * 0.14 + 2, 66, w * 0.72, 56],
  ] as const;
  const names = [
    [w * 0.21, 36],
    [w * 0.79 + 2, 36],
    null,
    [w / 2 + 2, 152],
    [w / 2 + 2, 99],
  ] as const;
  const rect = (index: number, className: string): ReactNode => {
    const [x, y, wide, tall] = areas[index]!;
    return <rect key={`${className}-${index}`} className={className} x={x} y={y} width={wide} height={tall} rx={2} />;
  };
  return (
    <Frame
      chart={chart}
      options={chart.sets.map((set) => set.label)}
      selected={now}
      onSelect={setNow}
      reading={<InlineText text={pick(chart.sets[now]!.meaning)} />}
    >
      <div ref={host}>
        <svg className="chart" width={w + 4} height={174} viewBox={`0 0 ${w + 4} 174`} aria-hidden="true">
          {rect(now, 'overlap-now')}
          {[0, 1, 3].map((index) => rect(index, 'overlap-set'))}
          {names.map(
            (at, index) =>
              at !== null && (
                <text
                  key={index}
                  className={index === now || (now === 2 && index !== 3) ? 'overlap-name is-filled' : 'overlap-name'}
                  x={at[0]}
                  y={at[1]}
                  textAnchor="middle"
                >
                  {chart.sets[index]!.label}
                </text>
              ),
          )}
        </svg>
      </div>
    </Frame>
  );
}

/** Each tread is the debt that is left, and each drop is one payment. */
function Staircase({ chart }: { chart: ChartOf<'staircase'> }) {
  const { t, lang, pick } = useI18n();
  const [now, setNow] = useState(chart.choices.indexOf(chart.start));
  const [host, width] = useWidth();
  const number = (amount: number): string => writeNumber(amount, lang);
  const payments = paymentsOf(chart.total, chart.choices[now]!);
  const most = Math.ceil(chart.total / chart.choices[0]!) + 1;
  const left = payments.reduce<number[]>((all, payment) => [...all, all.at(-1)! - payment], [chart.total]);
  const tread = Math.min(width / most, 90);
  const base = 180;
  const y = (amount: number): number => base - (amount / chart.total) * 150;
  return (
    <Frame
      chart={chart}
      options={chart.choices.map(number)}
      selected={now}
      onSelect={setNow}
      unit={pick(chart.unit)}
      reading={`${t('shape.payments', { n: payments.length })}: ${payments.map(number).join(' + ')} = ${number(chart.total)}`}
    >
      <div ref={host}>
        <svg className="chart" width={width} height={206} viewBox={`0 0 ${width} 206`} aria-hidden="true">
          <line className="chart-axis is-thin" x1={0} x2={width} y1={base} y2={base} />
          {left.map((amount, index) => (
            <g key={index}>
              <rect className="stair-left" x={index * tread} y={y(amount)} width={tread} height={base - y(amount)} />
              <line className="stair-line" x1={index * tread} x2={(index + 1) * tread} y1={y(amount)} y2={y(amount)} />
              <text x={(index + 0.5) * tread} y={y(amount) - 8} textAnchor="middle">
                {number(amount)}
              </text>
              {index > 0 && (
                <>
                  <line className="stair-pay" x1={index * tread} x2={index * tread} y1={y(left[index - 1]!)} y2={y(amount)} />
                  <text className="is-pay" x={index * tread} y={201} textAnchor="middle">
                    −{number(payments[index - 1]!)}
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>
      </div>
    </Frame>
  );
}

/** The first fact gives the rows, and the other facts give the columns. */
function TruthGrid({ chart }: { chart: ChartOf<'truth-grid'> }) {
  const { t, pick } = useI18n();
  const [now, setNow] = useState(chart.start - 1);
  const [first, ...others] = chart.facts;
  const columns = casesOf(others.map((fact) => fact.id));
  const word = (yes: boolean): string => t(yes ? 'shape.yes' : 'shape.no');
  const answers = (facts: ReadonlySet<string>): readonly boolean[] => chart.rules.map(({ rule }) => holds(rule, facts));
  const cases = casesOf(chart.facts.map((fact) => fact.id)).map(answers);
  // Two rules are two readings of one sentence, so the grid also shows where they differ.
  const compares = chart.rules.length === 2;
  const apart = cases.filter((found) => found[0] !== found[1]).length;
  return (
    <Frame
      chart={chart}
      options={chart.rules.map((rule) => rule.label)}
      selected={now}
      onSelect={setNow}
      reading={
        <>
          {t('shape.cases', { n: cases.filter((found) => found[now]).length, of: cases.length })}
          {compares && ` ${t('shape.apart', { n: apart })}`}
          {chart.member !== undefined && ` ${t('shape.member')}`}
        </>
      }
    >
      <table className="truth-grid">
        <thead>
          {others.map((fact, row) => {
            const span = 2 ** (others.length - 1 - row);
            return (
              <tr key={fact.id}>
                <td />
                {Array.from({ length: columns.length / span }, (_, index) => (
                  <th key={index} scope="col" colSpan={span}>
                    {pick(fact.label)}: {word(index % 2 === 0)}
                  </th>
                ))}
              </tr>
            );
          })}
        </thead>
        <tbody>
          {[true, false].map((yes) => (
            <tr key={String(yes)}>
              <th scope="row">
                {pick(first!.label)}: {word(yes)}
              </th>
              {columns.map((rest, index) => {
                const facts = new Set([...(yes ? [first!.id] : []), ...rest]);
                const found = answers(facts);
                const isMember =
                  chart.member !== undefined &&
                  facts.size === chart.member.length &&
                  chart.member.every((id) => facts.has(id));
                return (
                  <td
                    key={index}
                    className={[found[now] && 'is-yes', isMember && 'is-member'].filter(Boolean).join(' ') || undefined}
                  >
                    {word(found[now]!)}
                    {compares && found[0] !== found[1] && <span> ≠</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  );
}

/** The window covers one value and the value before it. A result appears when you select its month. */
function Neighbours({ chart }: { chart: ChartOf<'window'> }) {
  const { t, lang, pick } = useI18n();
  const [now, setNow] = useState(chart.start - 1);
  const [seen, setSeen] = useState<readonly number[]>([chart.start - 1]);
  const [host, width] = useWidth();
  const number = (amount: number): string => writeNumber(amount, lang).replace('-', '−');
  const { values } = chart;
  const w = Math.min(width, 520);
  const column = (w - 4) / values.length;
  const result = changeAt(values, now);
  const from = Math.max(0, now - 1);
  return (
    <Frame
      chart={chart}
      options={values.map((_, index) => String(index + 1))}
      selected={now}
      onSelect={(index) => {
        setNow(index);
        setSeen([...seen, index]);
      }}
      unit={pick(chart.unit)}
      reading={now === 0 ? t('shape.first') : `${number(values[now]!)} − ${number(values[now - 1]!)} = ${number(result)}`}
    >
      <div ref={host}>
        <svg className="chart" width={w} height={176} viewBox={`0 0 ${w} 176`} aria-hidden="true">
          {values.map((value, index) => {
            const middle = 2 + (index + 0.5) * column;
            return (
              <g key={index}>
                <text className="chart-tick" x={middle} y={14} textAnchor="middle">
                  {index + 1}
                </text>
                <rect className="window-cell" x={middle - column / 2 + 5} y={28} width={column - 10} height={36} rx={2} />
                <rect
                  className={index === now ? 'window-now' : 'window-cell'}
                  x={middle - column / 2 + 5}
                  y={134}
                  width={column - 10}
                  height={36}
                  rx={2}
                />
              </g>
            );
          })}
          <rect className="window-now" x={2 + from * column} y={22} width={(now - from + 1) * column} height={48} rx={2} />
          {[from, now].map((index) => (
            <line
              key={index}
              className="chart-past"
              x1={2 + (index + 0.5) * column}
              y1={70}
              x2={2 + (now + 0.5) * column}
              y2={132}
            />
          ))}
          {values.map((value, index) => (
            <g key={index}>
              <text x={2 + (index + 0.5) * column} y={51} textAnchor="middle">
                {number(value)}
              </text>
              <text x={2 + (index + 0.5) * column} y={157} textAnchor="middle">
                {seen.includes(index) ? number(changeAt(values, index)) : '?'}
              </text>
            </g>
          ))}
        </svg>
        <p className="sr-only">
          {t('shape.values')}: {values.map(number).join('; ')}
        </p>
      </div>
    </Frame>
  );
}

/** Two curves on one scale. The scale is linear, so the small one stays on the ground. */
function Growth({ chart }: { chart: ChartOf<'growth'> }) {
  const { t, lang } = useI18n();
  const [now, setNow] = useState(chart.choices.indexOf(chart.start));
  const [host, width] = useWidth();
  const number = (amount: number): string => writeNumber(amount, lang);
  const n = chart.choices[now]!;
  const max = chart.choices.at(-1)!;
  const most = Math.max(...chart.curves.map((curve) => stepsOf(curve.steps, max)));
  const base = 196;
  const x = (items: number): number => 8 + (items / max) * (width - 24);
  const y = (steps: number): number => base - (steps / most) * 176;
  return (
    <Frame
      chart={chart}
      options={chart.choices.map(number)}
      selected={now}
      onSelect={setNow}
      reading={chart.curves.map((curve, index) => (
        <span key={curve.label}>
          {index > 0 && <br />}
          {t('shape.steps', { name: curve.label, n: number(stepsOf(curve.steps, n)) })}
        </span>
      ))}
    >
      <div ref={host}>
        <svg className="chart" width={width} height={222} viewBox={`0 0 ${width} 222`} aria-hidden="true">
          <line className="chart-axis is-thin" x1={8} x2={width} y1={base} y2={base} />
          <line className="chart-route" x1={x(n)} x2={x(n)} y1={base} y2={y(stepsOf('pairs', n))} />
          {chart.curves.map((curve) => {
            const points = Array.from({ length: 41 }, (_, index) => (index / 40) * max);
            const label = curve.steps === 'pairs' ? 0.62 : 0.98;
            return (
              <g key={curve.label}>
                <polyline
                  className={curve.steps === 'pairs' ? 'growth-pairs' : 'growth-each'}
                  points={points.map((items) => `${x(items)},${y(Math.max(0, stepsOf(curve.steps, items)))}`).join(' ')}
                />
                <text
                  className="overlap-name"
                  x={x(max * label) - 10}
                  y={y(stepsOf(curve.steps, max * label)) - 10}
                  textAnchor="end"
                >
                  {curve.label}
                </text>
                <circle className="chart-point" cx={x(n)} cy={y(stepsOf(curve.steps, n))} r={5} />
              </g>
            );
          })}
          <text className="chart-tick is-limit" x={Math.min(x(n), width - 24)} y={216} textAnchor="middle">
            {number(n)}
          </text>
        </svg>
      </div>
    </Frame>
  );
}
