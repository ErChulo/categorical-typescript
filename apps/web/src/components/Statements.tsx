import type { LessonSection } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { Formula, InlineText, isFormula } from './InlineText.tsx';

/** Definitions and laws: a name, the formula on its own line, and one plain sentence. */
export function Statements({ items }: { items: NonNullable<LessonSection['statements']> }) {
  const { t, pick } = useI18n();
  return (
    <dl className="statements">
      {items.map((item, index) => (
        <div className="statement" key={index}>
          <dt>
            <span className="statement-kind">{t(`statement.${item.kind}` as const)}</span> {pick(item.name)}
          </dt>
          {item.formula !== undefined && (
            <dd className="statement-formula">
              {item.kind === 'law' || isFormula(item.formula) ? (
                <Formula text={item.formula} />
              ) : (
                <code>{item.formula}</code>
              )}
            </dd>
          )}
          <dd>
            <InlineText text={pick(item.meaning)} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function LessonTable({ table }: { table: NonNullable<LessonSection['table']> }) {
  const { pick } = useI18n();
  return (
    <div className="table-scroll lesson-table" tabIndex={0} role="group" aria-label={pick(table.caption)}>
      <table className="table">
        <caption>
          <InlineText text={pick(table.caption)} />
        </caption>
        <thead>
          <tr>
            {table.columns.map((column, index) => (
              <th scope="col" key={index}>
                <InlineText text={pick(column)} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, at) =>
                at === 0 ? (
                  <th scope="row" key={at}>
                    <InlineText text={pick(cell)} />
                  </th>
                ) : (
                  <td key={at}>
                    <InlineText text={pick(cell)} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
