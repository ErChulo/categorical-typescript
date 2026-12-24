import { Link } from 'react-router-dom';
import { resolveSourceRefs, type LessonContent } from '@ct/course-core';
import { SOURCE_SOURCES } from '../content/sources.ts';
import { useI18n } from '../i18n/index.tsx';

/** The records behind a lesson: one closed row after the lesson, because they are not the lesson. */
export function LessonSources({ content }: { content: LessonContent }) {
  const { t, lang } = useI18n();
  const refs = resolveSourceRefs(content.provenance.sourceRefs, SOURCE_SOURCES);
  if (refs.length === 0) return null;

  return (
    <details className="lesson-sources">
      <summary>{t('chapter.sources', { count: refs.length })}</summary>
      <p className="small muted">{t('chapter.sourcesNote')}</p>
      <ul className="source-ref-list">
        {refs.map(({ sourceId, locator, supportedClaim, source }) => (
          <li key={`${sourceId}|${locator}`}>
            <p lang="en">{supportedClaim}</p>
            {source === null ? (
              <p className="warn-text small">{t('chapter.sourceMissing', { id: sourceId })}</p>
            ) : (
              <>
                <p className="small muted">
                  {source.publisher} · {source.title} · {source.section} ({source.version})
                </p>
                <p className="small">
                  <Link to={`/${lang}/sources#source-${source.id}`}>{t('chapter.sourcePanel')}</Link>
                  {' · '}
                  <a href={source.url} target="_blank" rel="noreferrer noopener">
                    {t('sources.officialLink')}
                  </a>
                </p>
              </>
            )}
          </li>
        ))}
      </ul>
      <p className="small muted">
        {t('chapter.sourcesAdaptation')}: <span lang="en">{content.provenance.adaptationDescription}</span>
      </p>
    </details>
  );
}
