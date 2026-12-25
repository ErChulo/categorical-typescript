import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TERMS, termAnchor } from '../content/glossary.ts';
import { fold } from '../fold.ts';
import { InlineText } from '../components/InlineText.tsx';
import { useI18n } from '../i18n/index.tsx';

export function GlossaryPage() {
  const { t, lang, pick } = useI18n();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [marked, setMarked] = useState('');

  // A lesson links to one term.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (!id.startsWith('term-')) return;
    setQuery('');
    setMarked(id);
    const row = document.getElementById(id);
    row?.scrollIntoView({ block: 'center' });
    row?.focus({ preventScroll: true });
  }, [location.hash]);

  const words = fold(query).split(/\s+/).filter(Boolean);
  const terms = TERMS.filter((item) => {
    const text = fold([item.term.en, item.term.es, item.notation, item.module, item[lang]].join(' '));
    return words.every((word) => text.includes(word));
  }).sort((a, b) => pick(a.term).localeCompare(pick(b.term), lang));

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{t('glossary.title')}</h1>
        <p className="lead">{t('glossary.lead')}</p>
      </header>

      <div className="source-filter">
        <label htmlFor="term-filter">{t('glossary.filter')}</label>
        <input
          id="term-filter"
          className="input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <p className="small muted" role="status">
          {t('glossary.filterCount', { count: terms.length, total: TERMS.length })}
        </p>
      </div>

      <div className="table-scroll">
        {/* The roles stay when the phone layout changes the display of the table. */}
        <table className="table glossary-table" role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">{lang === 'es' ? 'Término' : 'Term'}</th>
            <th scope="col" role="columnheader">{t('glossary.notation')}</th>
            <th scope="col" role="columnheader">{lang === 'es' ? 'Significado' : 'Meaning'}</th>
            <th scope="col" role="columnheader">{lang === 'es' ? 'Lección' : 'Lesson'}</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {terms.map((item) => (
            <tr
              key={item.term.en}
              id={termAnchor(item)}
              role="row"
              tabIndex={-1}
              aria-current={marked === termAnchor(item) ? 'true' : undefined}
            >
              <th scope="row" role="rowheader">{pick(item.term)}</th>
              <td role="cell">
                {item.notation !== '' && <InlineText text={`\`${item.notation}\``} />}
              </td>
              <td role="cell">
                {item.pension === true && <span className="muted">{t('glossary.pension')} </span>}
                {lang === 'es' ? item.es : item.en}
              </td>
              <td className="mono small" role="cell">
                <Link
                  to={`/${lang}/chapter/${item.module}${item.lesson === undefined ? '' : `#lesson-${item.lesson}`}`}
                >
                  {item.lesson ?? item.module}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
        </table>
      </div>

      <p className="small muted">{t('chapter.fiction')}</p>
    </div>
  );
}
