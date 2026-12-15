import { Link } from 'react-router-dom';
import {
  CAPSTONES,
  COURSE_MODULES,
  PILOT_ENTRY_MODULE_ID,
  courseProgress,
  deriveModuleStatus,
} from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { PassingPolicy } from '../components/PassingPolicy.tsx';

export function DashboardPage() {
  const { t, lang, pick } = useI18n();
  const { record } = useProgress();
  const progress = courseProgress(record, COURSE_MODULES);
  const next =
    COURSE_MODULES.find((module) => deriveModuleStatus(record, module, COURSE_MODULES) === 'IN_PROGRESS') ??
    (progress.passed === 0
      ? COURSE_MODULES.find((module) => module.id === PILOT_ENTRY_MODULE_ID)
      : undefined) ??
    COURSE_MODULES.find((module) => deriveModuleStatus(record, module, COURSE_MODULES) === 'AVAILABLE');

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{t('dash.title')}</h1>
        <p className="lead">{t('dash.lead')}</p>
      </header>

      <section>
        <h2>{t('dash.progress')}</h2>
        <p className="mono">
          {t('dash.progressValue', { passed: progress.passed, total: progress.total })}
        </p>
        <div className="meter" role="img" aria-label={`${progress.passed} / ${progress.total}`}>
          <div className="meter-fill" style={{ width: `${Math.round(progress.ratio * 100)}%` }} />
        </div>
        <p className="muted small">{t('dash.notice.body')}</p>
      </section>

      <PassingPolicy record={record} />

      {next !== undefined && (
        <section>
          <h2>
            {progress.passed === 0 && next.id === PILOT_ENTRY_MODULE_ID
              ? t('dash.startPilot')
              : t('dash.continue')}
          </h2>
          <div className="row-gap">
            <h3 className="module-title" style={{ margin: 0 }}>
              <span className="mono muted">{next.id}</span> {pick(next.title)}
            </h3>
            <StatusBadge state={deriveModuleStatus(record, next, COURSE_MODULES)} />
          </div>
          <p>{pick(next.summary)}</p>
          <Link className="button" to={`/${lang}/chapter/${next.id}`}>
            {next.id} →
          </Link>
        </section>
      )}

      <section>
        <h2>{t('dash.capstones')}</h2>
        <p className="muted">{t('dash.capstonesBody')}</p>
        <ul className="plain-list">
          {CAPSTONES.map((capstone) => (
            <li key={capstone.id}>
              <span className="mono muted">{capstone.id}</span> {pick(capstone.title)}
              {capstone.required ? (
                <span className="tag">{lang === 'es' ? 'obligatorio' : 'required'}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
