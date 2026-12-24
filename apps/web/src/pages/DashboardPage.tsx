import { Link } from 'react-router-dom';
import {
  COURSE_MODULES,
  completionState,
  CAPSTONES,
  capstoneMissingPrerequisites,
  courseProgress,
  nextModuleStep,
} from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { PassingPolicy } from '../components/PassingPolicy.tsx';
import { CoursePath } from '../components/CoursePath.tsx';
import { CapstoneList } from '../components/CapstoneList.tsx';
import { DiagramFigure } from '../components/DiagramFigure.tsx';
import { homeFigure } from '../content/homeFigure.ts';
import { RunHistory } from '../components/RunHistory.tsx';

export function DashboardPage() {
  const { t, lang, pick } = useI18n();
  const { record } = useProgress();
  const progress = courseProgress(record, COURSE_MODULES);
  const next = nextModuleStep(record, COURSE_MODULES);
  // The row opens by itself when the learner can work on a capstone.
  const capstoneReady = CAPSTONES.some(
    (capstone) =>
      record.capstones[capstone.id]?.passedAt == null &&
      capstoneMissingPrerequisites(record, capstone).length === 0,
  );
  const atStart = next?.module.id === 'M01' && next.state === 'AVAILABLE';
  const nextLesson = next?.module.lessons.find((lesson) => lesson.id === next.lessonId);

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{t('app.title')}</h1>
        <p className="lead">{t('dash.subtitle')}</p>
        <p>{t('dash.lead')}</p>
      </header>

      {next === null && completionState(record, COURSE_MODULES).complete && (
        <section>
          <h2>{t('dash.completeTitle')}</h2>
          <p className="banner" role="status">
            {t('dash.completeBody')}
          </p>
        </section>
      )}

      {next !== null ? (
        <section>
          <h2>
            {atStart ? t('dash.start') : t('dash.continue')}
          </h2>
          <div className="row-gap">
            <h3 className="module-title" style={{ margin: 0 }}>
              <span className="mono muted">{next.module.id}</span> {pick(next.module.title)}
            </h3>
            <StatusBadge state={next.state} />
          </div>
          <p>{pick(next.module.summary)}</p>
          <p>
            {nextLesson === undefined
              ? t('dash.assessmentNext')
              : t('dash.lessonNext', { title: pick(nextLesson.title) })}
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
              : t('dash.openLesson', { lesson: next.lessonId })}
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

      {atStart && (
        <section className="home-idea">
          <h2>{t('dash.idea')}</h2>
          <DiagramFigure figure={homeFigure(lang)} />
        </section>
      )}

      <section>
        <h2>{t('dash.progress')}</h2>
        <p className="mono">
          {t('dash.progressValue', { passed: progress.passed, total: progress.total })}
        </p>
        <CoursePath record={record} />
        <p className="muted small">{t('dash.notice.body')}</p>
      </section>

      <section>
        <details className="phase home-capstones" open={capstoneReady}>
          <summary>
            <h2 className="phase-title">{t('dash.capstones')}</h2>
            <span className="phase-outcome">{t('dash.capstonesLead')}</span>
          </summary>
          <p className="muted">{t('dash.capstonesBody')}</p>
          <CapstoneList />
        </details>
      </section>

      <PassingPolicy record={record} />

      <section>
        <h2>{t('dash.runsTitle')}</h2>
        <RunHistory record={record} />
        <p className="small muted">{t('dash.runsBody')}</p>
        <Link className="button button-ghost" to={`/${lang}/settings`}>
          {t('dash.openSettings')}
        </Link>
      </section>
    </div>
  );
}
