import { Link } from 'react-router-dom';
import { EXCEL_MODULES, EXCEL_PRACTICE_TARGET } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';

/**
 * Optional Excel track (AMD-011). It lists the planned modules and opens the one draft slice.
 * The page marks no lesson complete and changes no core progress.
 */
export function ExcelPage() {
  const { t, lang, pick } = useI18n();
  const practiceTarget = EXCEL_MODULES.reduce(
    (total, module) => total + module.practiceTarget,
    0,
  );

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{t('excel.title')}</h1>
        <p className="lead">{t('excel.lead')}</p>
      </header>

      <p className="banner" role="status">
        {t('excel.optional')}
      </p>

      <p>
        {t('excel.progress', {
          modules: EXCEL_MODULES.length,
          items: practiceTarget,
        })}
      </p>

      <section>
        <h2>{t('excel.modules')}</h2>
        <ul className="module-list">
          {EXCEL_MODULES.map((module) => (
            <li key={module.id}>
              <div className="module-row">
                <div>
                  <h3 className="module-title">
                    <span className="mono">{module.id}</span> {pick(module.title)}
                  </h3>
                  <p className="meta">
                    {t('excel.items', { count: module.practiceTarget })} ·{' '}
                    {t('curriculum.prerequisites')}:{' '}
                    {module.prerequisites.length === 0
                      ? t('curriculum.none').toLowerCase()
                      : module.prerequisites.join(', ')}
                  </p>
                </div>
                <div className="module-actions">
                  {module.status === 'draft' ? (
                    <Link className="button button-small" to={`/${lang}/excel/${module.id}`}>
                      {t('excel.open')}
                    </Link>
                  ) : (
                    <span className="tag">{t('excel.planned')}</span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p className="small muted">{t('excel.itemsNote')}</p>
      </section>

      <p className="small muted">{t('excel.targetBlocked')}</p>
      <p className="small muted">
        {t('excel.coreIsolation', { count: EXCEL_PRACTICE_TARGET })}
      </p>
    </div>
  );
}
