import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { searchCourse } from '../content/search.ts';
import { useI18n } from '../i18n/index.tsx';
import { InlineText } from './InlineText.tsx';

const LIMIT = 12;

/** One field that finds a lesson, a section or a term. The results stay in page order. */
export function CourseSearch() {
  const { t, lang } = useI18n();
  const id = useId();
  const [query, setQuery] = useState('');
  const hits = searchCourse(query, lang);
  const shown = hits.slice(0, LIMIT);

  return (
    <search className="course-search">
      <label htmlFor={id}>{t('search.label')}</label>
      <input
        id={id}
        className="input"
        type="search"
        autoComplete="off"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <p className="small muted" role="status">
        {query.trim() === ''
          ? ''
          : hits.length === 0
            ? t('search.none')
            : hits.length > LIMIT
              ? t('search.first', { shown: LIMIT, count: hits.length })
              : t(hits.length === 1 ? 'search.one' : 'search.count', { count: hits.length })}
      </p>
      {shown.length > 0 && (
        <ul>
          {shown.map((hit) => (
            <li key={hit.to}>
              <Link to={hit.to}>
                <InlineText text={hit.text} plain />
              </Link>
              <span className="small muted">
                {t(`search.kind.${hit.kind}` as const)} · <span className="mono">{hit.place}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </search>
  );
}
