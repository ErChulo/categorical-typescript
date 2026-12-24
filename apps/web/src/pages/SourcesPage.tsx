import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useI18n } from '../i18n/index.tsx';
import {
  SOURCE_GROUPS,
  SOURCE_LICENSES,
  SOURCE_META,
  SOURCE_PROBLEMS,
  SOURCE_SOURCES,
  getLicense,
} from '../content/sources.ts';

/** Compare text without capitals and accents. */
const fold = (text: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * Sources panel (R-J11, R-J12). Every record of `sources/manifest.json` is listed with its
 * publisher, document, section, edition, retrieval date and official link. The short excerpt and
 * the attribution are part of the bundle, so the panel works with no network. The full snapshot
 * bytes stay in the repository and are named, not fetched.
 */
export function SourcesPage() {
  const { t } = useI18n();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [marked, setMarked] = useState('');

  // A lesson links to one record. React Router changes the hash without a reload, so scroll here.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (id === '') return;
    setQuery('');
    setMarked(id);
    const record = document.getElementById(id);
    const group = record?.closest('details');
    if (group != null) group.open = true;
    record?.scrollIntoView({ block: 'start' });
    record?.focus({ preventScroll: true });
  }, [location.hash]);

  if (SOURCE_META === null) {
    return (
      <div className="stack">
        <header className="page-head">
          <h1>{t('sources.title')}</h1>
        </header>
        <p className="banner banner-warn">
          {t('sources.problemBody', { count: SOURCE_PROBLEMS.length })}
        </p>
        <ul className="small">
          {SOURCE_PROBLEMS.map((problem) => (
            <li key={problem} className="mono">
              {problem}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // Each word of the filter must be in the document or in one of its records.
  const words = fold(query).split(/\s+/).filter(Boolean);
  const groups = SOURCE_GROUPS.filter((group) => {
    const text = fold(
      [group.title, group.publisher, ...group.sources.flatMap((s) => [s.id, s.section])].join(' '),
    );
    return words.every((word) => text.includes(word));
  });

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{t('sources.title')}</h1>
        <p className="lead">{t('sources.lead')}</p>
      </header>

      <dl className="facts">
        <div>
          <dt>{t('sources.documents')}</dt>
          <dd className="mono">{SOURCE_GROUPS.length}</dd>
        </div>
        <div>
          <dt>{t('sources.records')}</dt>
          <dd className="mono">{SOURCE_SOURCES.length}</dd>
        </div>
        <div>
          <dt>{t('sources.updated')}</dt>
          <dd className="mono">{SOURCE_META.updatedAt}</dd>
        </div>
      </dl>

      <p className="small muted">{t('sources.offlineNote')}</p>

      <div className="source-filter">
        <label htmlFor="source-filter">{t('sources.filter')}</label>
        <input
          id="source-filter"
          className="input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <p className="small muted" role="status">
          {t('sources.filterCount', { count: groups.length, total: SOURCE_GROUPS.length })}
        </p>
      </div>

      <div>
      {groups.map((group) => (
        <details
          className="source-document"
          key={`${group.title}-${group.version}`}
          open={group === SOURCE_GROUPS[0] || groups.length <= 3}
        >
          <summary>
          <h2>
            {group.title} <span className="mono muted">{group.version}</span>
          </h2>
          <span className="source-count small muted">
            {group.publisher} ·{' '}
            {group.sources.length === 1
              ? t('sources.sectionCountOne')
              : t('sources.sectionCount', { count: group.sources.length })}
          </span>
          </summary>

          <ul className="source-list">
            {group.sources.map((source) => {
              const license = getLicense(source.license);
              return (
                <li
                  className="source-card"
                  id={`source-${source.id}`}
                  key={source.id}
                  tabIndex={-1}
                  aria-current={marked === `source-${source.id}` ? 'true' : undefined}
                >
                  <div className="source-head">
                    <span className="mono">{source.id}</span>
                    <span className="tag">
                      {source.via === 'official-site'
                        ? t('sources.via.official')
                        : t('sources.via.archive')}
                    </span>
                  </div>

                  <h3>{source.section}</h3>

                  <blockquote className="source-quote">
                    <p>{source.excerpt}</p>
                    <p className="small muted">{t('sources.quoteNote')}</p>
                  </blockquote>

                  <dl className="facts source-facts">
                    <div>
                      <dt>{t('sources.publisher')}</dt>
                      <dd>{source.publisher}</dd>
                    </div>
                    <div>
                      <dt>{t('sources.version')}</dt>
                      <dd>{source.version}</dd>
                    </div>
                    <div>
                      <dt>{t('sources.retrieved')}</dt>
                      <dd className="mono">{source.retrievedAt}</dd>
                    </div>
                    {source.revision !== null && (
                      <div>
                        <dt>{t('sources.revision')}</dt>
                        <dd className="mono">{source.revision}</dd>
                      </div>
                    )}
                    <div>
                      <dt>{t('sources.license')}</dt>
                      <dd>{license?.name ?? source.license}</dd>
                    </div>
                    <div>
                      <dt>{t('sources.concepts')}</dt>
                      <dd className="mono small">{source.concepts.join(', ')}</dd>
                    </div>
                  </dl>

                  <p className="small">
                    <a href={source.url} target="_blank" rel="noreferrer noopener">
                      {t('sources.officialLink')}: {source.section}
                    </a>
                  </p>
                  <p className="small muted">{source.attribution}</p>
                  <p className="small muted source-snapshot">
                    {t('sources.snapshot')}: {source.snapshot}
                  </p>
                </li>
              );
            })}
          </ul>
        </details>
      ))}

      <details className="source-document">
        <summary>
          <h2>{t('sources.licenseTitle')}</h2>
        </summary>
        <ul className="source-list">
          {SOURCE_LICENSES.map((license) => (
            <li className="source-card" key={license.id}>
              <div className="source-head">
                <span className="mono">{license.id}</span>
                <span className="tag">{license.redistribution}</span>
              </div>
              <p>
                <a href={license.url} target="_blank" rel="noreferrer noopener">
                  {license.name}
                </a>
              </p>
              <p className="small muted">{t('sources.licenseNote')}</p>
              <p className="small muted source-snapshot">
                {t('sources.snapshot')}: {license.evidence}
              </p>
            </li>
          ))}
        </ul>
      </details>
      </div>

      <p className="small muted">{t('sources.fiction')}</p>
    </div>
  );
}
