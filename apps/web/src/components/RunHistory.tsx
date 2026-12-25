import { Link } from 'react-router-dom';
import {
  CAPSTONES,
  COURSE_MODULES,
  type ArchivedProgress,
  type Attempt,
  type CapstoneProgress,
  type GradingStatus,
  type ModuleProgress,
  type ProgressRecord,
} from '@ct/course-core';
import { getAssessment, getCapstoneAssessment } from '../content/graded.ts';
import { correctAnswers, questionCount } from './ReviewedAttempt.tsx';
import { useI18n } from '../i18n/index.tsx';
import type { MessageKey } from '../i18n/en.ts';
import { formatLocalDate, formatLocalDateTime, formatLocalTimeZone } from '../format/date.ts';

const STATUS_KEY: Record<GradingStatus, MessageKey> = {
  PASSED: 'assessment.status.PASSED',
  BELOW_THRESHOLD: 'assessment.status.BELOW_THRESHOLD',
  CRITICAL_ERROR: 'assessment.status.CRITICAL_ERROR',
  MISSING_EVIDENCE: 'assessment.status.MISSING_EVIDENCE',
};

/** Keep a run-history date or timestamp on one line when its text wraps. */
function RunDate({ value }: { value: string }) {
  return <span className="run-date">{value}</span>;
}

function questionTotal(attempt: Attempt): number {
  const parts =
    getAssessment(attempt.assessmentId)?.parts ??
    getCapstoneAssessment(attempt.assessmentId)?.parts ??
    [];
  return questionCount(parts);
}

function ArchivedAttempts({ attempts }: { attempts: readonly Attempt[] }) {
  const { t, lang } = useI18n();
  if (attempts.length === 0) {
    return <p className="small muted archive-line">{t('dash.archiveNoAttempts')}</p>;
  }
  return (
    <>
      <p className="small muted archive-line">
        {attempts.length === 1
          ? t('dash.archiveOneAttempt')
          : t('dash.archiveAttempts', { count: attempts.length })}
      </p>
      <ul className="archive-attempts">
        {attempts.map((attempt) => (
          <li key={`${attempt.variant}-${attempt.at}`} className="small muted">
            <span className="mono run-date">{formatLocalDateTime(attempt.at, lang)}</span>{' '}
            {t('assessment.attemptLine', {
              variant: attempt.variant,
              correct: correctAnswers(attempt, questionTotal(attempt)),
              total: questionTotal(attempt),
            })}{' '}
            <span className={`tag ${attempt.passed ? 'tag-ok' : 'tag-warn'}`}>
              {t(STATUS_KEY[attempt.status])}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function ArchivedModule({ id, progress }: { id: string; progress: ModuleProgress }) {
  const { t, lang, pick } = useI18n();
  const definition = COURSE_MODULES.find((module) => module.id === id);
  return (
    <li>
      <p className="archive-item-title">
        <span className="mono">{id}</span>
        {definition === undefined ? null : ` ${pick(definition.title)}`}
      </p>
      <p className="archive-summary small muted">
        <span>
          {progress.passedAt === null ? (
            t('dash.archiveNoPass')
          ) : (
            <>
              {t('dash.archivePassedLabel')}{' '}
              <RunDate value={formatLocalDateTime(progress.passedAt, lang)} />
            </>
          )}
        </span>
        <span>
          {progress.lessonsCompleted.length === 0
            ? t('dash.archiveNoLessons')
            : t('dash.archiveLessonsDone', {
                lessons: progress.lessonsCompleted.join(', '),
              })}
        </span>
      </p>
      <ArchivedAttempts attempts={progress.attempts} />
    </li>
  );
}

function ArchivedCapstone({ id, progress }: { id: string; progress: CapstoneProgress }) {
  const { t, lang, pick } = useI18n();
  const definition = CAPSTONES.find((capstone) => capstone.id === id);
  return (
    <li>
      <p className="archive-item-title">
        <span className="mono">{id}</span>
        {definition === undefined ? null : ` ${pick(definition.title)}`}
      </p>
      <p className="small muted archive-line">
        {progress.passedAt === null ? (
          t('dash.archiveNoPass')
        ) : (
          <>
            {t('dash.archivePassedLabel')}{' '}
            <RunDate value={formatLocalDateTime(progress.passedAt, lang)} />
          </>
        )}
      </p>
      {progress.evidence.trim() !== '' && (
        <p className="small archive-evidence">
          {t('dash.archiveEvidence', { evidence: progress.evidence })}
        </p>
      )}
      <ArchivedAttempts attempts={progress.attempts} />
    </li>
  );
}

function ArchiveEntry({
  entry,
  index,
  runIds,
}: {
  entry: ArchivedProgress;
  index: number;
  runIds: ReadonlySet<string>;
}) {
  const { t, lang } = useI18n();
  const moduleEntries = Object.entries(entry.modules).sort(([left], [right]) =>
    left.localeCompare(right),
  );
  const capstoneEntries = Object.entries(entry.capstones).sort(([left], [right]) =>
    left.localeCompare(right),
  );
  const kindLabel =
    entry.kind === 'chapter-reset'
      ? t('dash.archiveChapterReset')
      : t('dash.archiveCourseRestart');
  const subjectLabel =
    entry.kind === 'chapter-reset' && entry.chapterId !== null
      ? COURSE_MODULES.some((module) => module.id === entry.chapterId)
        ? (
          <span>
            {t('dash.archiveChapterPrefix')}{' '}
            <Link className="archive-link" to={`/${lang}/chapter/${entry.chapterId}`}>
              {entry.chapterId}
            </Link>
          </span>
        )
        : t('dash.archiveChapter', { chapter: entry.chapterId })
      : entry.runId !== null && runIds.has(entry.runId)
        ? (
          <span>
            {t('dash.archiveRunPrefix')}{' '}
            <a className="archive-link" href={`#run-${entry.runId}`}>
              {entry.runId}
            </a>
          </span>
        )
        : t('dash.archiveRun', { run: entry.runId ?? '' });

  return (
    <li className="archive-entry">
      <div className="archive-entry-head">
        <h4>{kindLabel}</h4>
        <p className="small muted archive-meta">
          <span>
            {t('dash.archiveAtLabel')}{' '}
            <RunDate value={formatLocalDateTime(entry.at, lang)} />
          </span>
          {subjectLabel}
        </p>
      </div>
      {moduleEntries.length === 0 && capstoneEntries.length === 0 ? (
        <p className="small muted archive-line">{t('dash.archiveEmpty')}</p>
      ) : (
        <>
          {moduleEntries.length > 0 && (
            <section className="archive-group" aria-labelledby={`archive-modules-${index}`}>
              <h5 id={`archive-modules-${index}`} className="archive-group-title">
                {t('dash.archiveModules')}
              </h5>
              <ul className="archive-items">
                {moduleEntries.map(([id, progress]) => (
                  <ArchivedModule key={id} id={id} progress={progress} />
                ))}
              </ul>
            </section>
          )}
          {capstoneEntries.length > 0 && (
            <section className="archive-group" aria-labelledby={`archive-capstones-${index}`}>
              <h5 id={`archive-capstones-${index}`} className="archive-group-title">
                {t('dash.archiveCapstones')}
              </h5>
              <ul className="archive-items">
                {capstoneEntries.map(([id, progress]) => (
                  <ArchivedCapstone key={id} id={id} progress={progress} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </li>
  );
}

/** Compact course run history, including archived progress from resets and restarts. */
export function RunHistory({ record }: { record: ProgressRecord }) {
  const { t, lang } = useI18n();
  const activeRun = record.runs.find((run) => run.id === record.activeRunId);
  const runs = [...record.runs].reverse();
  const runIds = new Set(record.runs.map((run) => run.id));
  const archives = record.archived
    .map((entry, index) => ({ entry, index }))
    .reverse();
  const zone = formatLocalTimeZone(new Date().toISOString(), lang);

  return (
    <>
      {runs.length === 0 ? (
        <p className="muted">{t('dash.runNone')}</p>
      ) : (
        <>
          {activeRun !== undefined && (
            <p className="small muted">
              {t('dash.runActiveLead', { id: activeRun.id })}{' '}
              <RunDate value={formatLocalDate(activeRun.startedAt, lang)} />.
            </p>
          )}
          <ul className="plain-list">
            {runs.map((run) => {
              const started = formatLocalDate(run.startedAt, lang);
              const archived =
                run.archivedAt === null ? null : formatLocalDate(run.archivedAt, lang);
              return (
                <li key={run.id} id={`run-${run.id}`} className="small run-line">
                  <span className="mono">{run.id}</span>{' '}
                  {t('dash.runLineStarted')} <RunDate value={started} />
                  {run.id === record.activeRunId ? (
                    t('dash.runLineActiveSuffix')
                  ) : archived !== null ? (
                    <>
                      {t('dash.runLineArchivedSuffix')} <RunDate value={archived} />
                    </>
                  ) : (
                    t('dash.runLineOpenSuffix')
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {(runs.length > 0 || archives.length > 0) && (
        <p className="small muted run-zone-note">{t('dash.runTimeZone', { zone })}</p>
      )}
      <h3 className="archive-title">{t('dash.archiveTitle')}</h3>
      {archives.length === 0 ? (
        <p className="small muted">
          {runs.length > 1 ? t('dash.archiveNoneAfterRestart') : t('dash.archiveNone')}
        </p>
      ) : (
        <ol className="archive-list">
          {archives.map(({ entry, index }) => (
            <ArchiveEntry
              key={`${entry.kind}-${entry.at}-${index}`}
              entry={entry}
              index={index}
              runIds={runIds}
            />
          ))}
        </ol>
      )}
    </>
  );
}
