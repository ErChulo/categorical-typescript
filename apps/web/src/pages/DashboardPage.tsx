import { Link } from 'react-router-dom';
import {
  COURSE_MODULES,
  PILOT_ENTRY_MODULE_ID,
  courseProgress,
  nextModuleStep,
} from '@ct/course-core';
import { ASSESSMENTS } from '../content/index.ts';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { PassingPolicy } from '../components/PassingPolicy.tsx';
import { CapstoneList } from '../components/CapstoneList.tsx';
import { RunHistory } from '../components/RunHistory.tsx';

const REVIEWED_MODULE_IDS: readonly string[] = [...ASSESSMENTS.values()]
  .filter((assessment) => assessment.status === 'reviewed')
  .map((assessment) => assessment.moduleId);

export function DashboardPage() {
  const { t, lang, pick } = useI18n();
  const { record } = useProgress();
  const progress = courseProgress(record, COURSE_MODULES);
  const next = nextModuleStep(record, COURSE_MODULES, REVIEWED_MODULE_IDS);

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

      <section>
        <h2>{t('dash.runsTitle')}</h2>
        <RunHistory record={record} />
        <p className="small muted">{t('dash.runsBody')}</p>
        <Link className="button button-ghost" to={`/${lang}/settings`}>
          {t('dash.openSettings')}
        </Link>
      </section>

      <PassingPolicy record={record} />

      {next !== null ? (
        <section>
          <h2>
            {progress.passed === 0 &&
            next.module.id === PILOT_ENTRY_MODULE_ID &&
            next.state === 'AVAILABLE'
              ? t('dash.startPilot')
              : t('dash.continue')}
          </h2>
          <div className="row-gap">
            <h3 className="module-title" style={{ margin: 0 }}>
              <span className="mono muted">{next.module.id}</span> {pick(next.module.title)}
            </h3>
            <StatusBadge state={next.state} />
          </div>
          <p>{pick(next.module.summary)}</p>
          <p className="small muted">
            {next.lessonId === null
              ? t('dash.assessmentNext')
              : t('dash.lessonNext', { lesson: next.lessonId })}
          </p>
          <Link
            className="button"
            to={
              next.lessonId === null
                ? `/${lang}/assessment/${next.module.id}`
                : `/${lang}/chapter/${next.module.id}#lesson-${next.lessonId}`
            }
          >
            {next.lessonId === null
              ? t('dash.openAssessment', { module: next.module.id })
              : `${next.lessonId} →`}
          </Link>
        </section>
      ) : (
        <section>
          <h2>{t('dash.noWrittenTitle')}</h2>
          <p>{t('dash.noWrittenBody')}</p>
          <Link className="button button-ghost" to={`/${lang}/curriculum`}>
            {t('dash.openCurriculum')}
          </Link>
        </section>
      )}

      <section>
        <h2>{t('dash.capstones')}</h2>
        <p className="muted">{t('dash.capstonesBody')}</p>
        <CapstoneList />
      </section>
    </div>
  );
}
