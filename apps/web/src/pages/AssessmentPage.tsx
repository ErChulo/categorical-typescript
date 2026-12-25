import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  COURSE_MODULES,
  MAX_ATTEMPTS,
  VARIANTS,
  deriveModuleStatus,
  lessonProgress,
  missingPrerequisites,
  nextModuleStep,
  nextVariant,
  referenceAnswersUnlocked,
  summarizeAttempts,
  type OpenRunAttemptResult,
} from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import type { MessageKey } from '../i18n/en.ts';
import { useProgress } from '../state/ProgressContext.tsx';
import { ChapterReset } from '../components/ChapterReset.tsx';
import { PassingPolicy } from '../components/PassingPolicy.tsx';
import { CoursePath } from '../components/CoursePath.tsx';
import {
  AttemptHistory,
  AttemptResultCard,
  ReviewedAttemptForm,
  correctAnswers,
  questionCount,
  type AttemptReview,
} from '../components/ReviewedAttempt.tsx';
import { getAssessment, getBankItem } from '../content/graded.ts';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import { NotFound } from '../components/NotFound.tsx';
import { InlineText } from '../components/InlineText.tsx';

type AssignmentFailure = Extract<OpenRunAttemptResult, { readonly ok: false }>;

const ASSIGNMENT_FAILURE_KEYS: Readonly<Record<string, MessageKey>> = {
  'insufficient-bank': 'assessment.assignment.insufficientBank',
  'blueprint-unmet': 'assessment.assignment.blueprintUnmet',
  'invalid-seed': 'assessment.assignment.invalidSeed',
  'invalid-blueprint': 'assessment.assignment.invalidBlueprint',
  'invalid-bank': 'assessment.assignment.invalidBank',
  'no-active-run': 'assessment.assignment.noActiveRun',
  'no-assessment': 'assessment.assignment.noAssessment',
  'locked-module': 'assessment.assignment.lockedModule',
  'invalid-record': 'assessment.assignment.invalidRecord',
};

export function AssessmentPage() {
  const { moduleId } = useParams();
  const { t, lang, pick } = useI18n();
  const { record, attempts, submitAttempt, openAssignment } = useProgress();
  const [assignmentId, setAssignmentId] = useState<string | null>(null);
  const [assignmentError, setAssignmentError] = useState<AssignmentFailure | null>(null);
  const [review, setReview] = useState<(AttemptReview & { readonly moduleId: string }) | null>(null);
  const [practiceError, setPracticeError] = useState<AssignmentFailure | null>(null);
  const found = COURSE_MODULES.find((item) => item.id === moduleId);
  const assessmentForAssignment = found === undefined ? undefined : getAssessment(found.id);
  const assessmentOpen =
    found !== undefined &&
    missingPrerequisites(record, found).length === 0 &&
    deriveModuleStatus(record, found, COURSE_MODULES) !== 'PASSED';
  const variantForAssignment =
    found === undefined ? null : nextVariant(record.modules[found.id]?.attempts ?? []);

  // Draw and store the assignment before the reviewed form is shown. A reload restores the
  // same open attempt; after a submitted failure the next variant opens a new assignment.
  useEffect(() => {
    if (found === undefined) return;
    if (
      assessmentForAssignment?.status !== 'reviewed' ||
      !assessmentOpen ||
      variantForAssignment === null
    ) {
      setAssignmentId(null);
      setAssignmentError(null);
      return;
    }
    const result = openAssignment(found.id, 'assessment');
    if (result.ok) {
      setAssignmentId(result.attempt.id);
      setAssignmentError(null);
    } else {
      setAssignmentId(null);
      setAssignmentError(result);
    }
  }, [
    assessmentForAssignment,
    found,
    openAssignment,
    record.activeRunId,
    assessmentOpen,
    variantForAssignment,
  ]);

  if (found === undefined) {
    return <NotFound what="module" />;
  }

  const module = found;
  const assessment = getAssessment(module.id);
  const state = deriveModuleStatus(record, module, COURSE_MODULES);
  const needed = missingPrerequisites(record, module);
  // The assessments that this pass opens: they need this module, and nothing else is missing.
  const opened = COURSE_MODULES.filter(
    (item) =>
      item.prerequisites.includes(module.id) &&
      deriveModuleStatus(record, item, COURSE_MODULES) !== 'PASSED' &&
      missingPrerequisites(record, item).length === 0,
  );
  const history = attempts(module.id);
  const earlierPractice = record.earlierPractice[module.id]?.length ?? 0;
  const summary = summarizeAttempts(history);
  const variant = nextVariant(history);
  const lessons = lessonProgress(record, module);
  const last = history.at(-1);
  const referencesUnlocked = referenceAnswersUnlocked(
    record,
    module,
    assessment,
    PROGRESS_VALIDATION_CONTEXT,
  );
  const assignment =
    assignmentId === null
      ? null
      : (record.runAttempts.find((attempt) => attempt.id === assignmentId) ?? null);
  const openCycle = record.chapterCycles.find(
    (cycle) => cycle.chapterId === module.id && cycle.resetAt === null,
  );
  const latestPractice =
    [...record.runAttempts]
      .reverse()
      .find(
        (attempt) =>
          attempt.runId === record.activeRunId &&
          attempt.assessmentId === module.id &&
          attempt.purpose === 'practice' &&
          attempt.submittedAt === null &&
          (openCycle === undefined || attempt.cycleId === openCycle.id),
      ) ?? null;
  const practiceItems =
    latestPractice === null
      ? []
      : latestPractice.assignment.itemIds.flatMap((id) => {
          const item = getBankItem(id);
          return item === undefined ? [] : [{ id, item }];
        });

  function describeFailure(failure: AssignmentFailure): string {
    const key = ASSIGNMENT_FAILURE_KEYS[failure.code] ?? 'assessment.assignment.unknown';
    const base = `${t('assessment.assignmentFailed')} ${t(key)}`;
    if (failure.code === 'insufficient-bank' && failure.eligible !== undefined) {
      return `${base} ${t('assessment.assignment.eligible', { eligible: failure.eligible })}`;
    }
    if (
      failure.code === 'blueprint-unmet' &&
      failure.missingObjectives !== undefined &&
      failure.missingObjectives.length > 0
    ) {
      return `${base} ${t('assessment.assignment.missingObjectives', {
        objectives: failure.missingObjectives.join(', '),
      })}`;
    }
    return base;
  }

  const nextModule = nextModuleStep(record, COURSE_MODULES)?.module;

  function drawPractice(): void {
    const result = openAssignment(module.id, 'practice', { fresh: true });
    if (result.ok) setPracticeError(null);
    else setPracticeError(result);
  }

  if (assessment === undefined) {
    return (
      <div className="stack">
        <nav className="small">
          <Link to={`/${lang}/chapter/${module.id}`}>{t('assessment.back')}</Link>
        </nav>
        <header className="page-head">
          <h1>{t('assessment.title')}</h1>
          <p className="lead">
            <span className="mono muted">{module.id}</span> {pick(module.title)}
          </p>
        </header>
        <p className="banner">{t('chapter.roadmap')}</p>
      </div>
    );
  }

  const total = questionCount(assessment.parts);
  // A pass in this visit: the path of the course grows one time.
  const justPassed = review?.moduleId === module.id;
  const passedNext = state === 'PASSED' && (
    <>
        <CoursePath record={record} grown={justPassed ? module.phase : undefined} />
        {opened.length > 0 && (
          <p>
            {t('assessment.opened')}{' '}
            {opened.map((item, index) => (
              <span key={item.id}>
                {index > 0 && ', '}
                <Link to={`/${lang}/assessment/${item.id}`}>
                  {item.id} {pick(item.title)}
                </Link>
              </span>
            ))}
            .
          </p>
        )}
        {nextModule !== undefined && (
          <Link className="button" to={`/${lang}/chapter/${nextModule.id}`}>
            {t('assessment.nextModule', { module: nextModule.id })}
          </Link>
        )}
    </>
  );
  const best = Math.max(0, ...history.map((attempt) => correctAnswers(attempt, total)));

  return (
    <div className="stack">
      <nav className="small">
        <Link to={`/${lang}/chapter/${module.id}`}>{t('assessment.back')}</Link>
      </nav>

      <header className="page-head">
        <h1>{t('assessment.title')}</h1>
        <p className="lead">
          <span className="mono muted">{module.id}</span> {pick(module.title)}
        </p>
        <p className="small muted" role="note">
          {t('assessment.reviewedNotice')}
        </p>
      </header>

      {needed.length > 0 && (
        <p className="banner banner-warn">
          {t('assessment.locked', { module: needed.join(', ') })}
        </p>
      )}

      <dl className="facts">
        <div>
          <dt>{t('assessment.lessonsLabel')}</dt>
          <dd className="mono">
            {lessons.done}/{lessons.required}
          </dd>
        </div>
        <div>
          <dt>{t('assessment.variantLabel')}</dt>
          <dd className="mono">{variant === null ? '—' : `${variant}/${VARIANTS.length}`}</dd>
        </div>
        <div>
          <dt>{t('assessment.bestLabel')}</dt>
          <dd className="mono">
            {history.length === 0 ? '—' : `${best}/${total}`}
          </dd>
        </div>
      </dl>

      {lessons.done < lessons.required && (
        <p className="small warn-text">{t('assessment.lessonsFirst')}</p>
      )}

      {last !== undefined && (
        <AttemptResultCard
          attempt={last}
          parts={assessment.parts}
          review={review?.moduleId === module.id ? review : null}
          lessonOf={(partId) =>
            getBankItem(assessment.parts.find((part) => part.id === partId)?.bankItemIds[0])
              ?.lessonId
          }
          title={
            state === 'PASSED' ? t('assessment.modulePassed', { module: module.id }) : undefined
          }
        >
          {passedNext}
        </AttemptResultCard>
      )}

      {state === 'PASSED' || needed.length > 0 ? null : summary.passed ? (
        <p className="banner" role="status">
          {t('assessment.pendingPass')}
        </p>
      ) : variant === null ? (
        <p className="banner banner-warn" role="status">
          {t('assessment.noAttempts', { max: MAX_ATTEMPTS })}
        </p>
      ) : assignmentError !== null ? (
        <p className="banner banner-warn" role="alert">
          {describeFailure(assignmentError)}
        </p>
      ) : assignment === null ? (
        <p className="loading">…</p>
      ) : (
        <ReviewedAttemptForm
          assessmentId={module.id}
          parts={assessment.parts}
          variant={variant}
          title={t('assessment.formTitle', { variant, max: MAX_ATTEMPTS })}
          lead={t('assessment.leadBank')}
          rule={t('assessment.factCheckRule')}
          submitLabel={t('assessment.submit')}
          draftId={`${module.id}.ANSWERS`}
          draftKey={`${record.activeRunId}/${assignment.id}`}
          previousAt={last?.at}
          onSubmit={(input, responses) => {
            const outcome = submitAttempt(module.id, input, responses);
            if (outcome.ok) setReview({ moduleId: module.id, parts: assessment.parts, responses });
            return outcome;
          }}
        />
      )}

      {needed.length === 0 && state !== 'PASSED' && (
        <ChapterReset module={module} offer={variant === null && !summary.passed} />
      )}

      {referencesUnlocked && last !== undefined && (
        <section>
          <h2>{t('assessment.referenceTitle')}</h2>
          <p className="small muted">{t('assessment.referenceLead')}</p>
          <div className="stack">
            {assessment.parts.map((part) => (
              <details className="reference-answer" key={part.id}>
                <summary>{pick(part.title)}</summary>
                {part.bankItemIds.map((bankItemId) => {
                  const item = getBankItem(bankItemId);
                  if (item === undefined) return null;
                  return (
                    <div className="stack" key={bankItemId}>
                      <p><InlineText text={pick(item.prompt)} /></p>
                      <p>
                        <strong>{t('assessment.referenceAnswer')}</strong>{' '}
                        <InlineText text={pick(item.solution)} />
                      </p>
                      <p className="small muted"><InlineText text={pick(item.rubric)} /></p>
                    </div>
                  );
                })}
              </details>
            ))}
          </div>
        </section>
      )}

      <AttemptHistory history={history} total={total} />
      {earlierPractice > 0 && (
        <p className="small muted">{t('assessment.earlierPractice', { count: earlierPractice })}</p>
      )}

      {needed.length === 0 && (
        <section>
          <h2>{t('assessment.practiceTitle')}</h2>
          <p className="small muted">{t('assessment.practiceLead')}</p>
          <div className="row-gap">
            <button type="button" className="button button-ghost" onClick={drawPractice}>
              {latestPractice === null
                ? t('assessment.practiceAction')
                : t('assessment.practiceNew')}
            </button>
          </div>
          {practiceError !== null && (
            <p className="banner banner-warn" role="alert">
              {t('assessment.practiceFailed')} {describeFailure(practiceError)}
            </p>
          )}
          {latestPractice !== null && practiceItems.length > 0 && (
            <>
              <p className="small muted">
                {t('assessment.practiceSetNote', { count: practiceItems.length })}
              </p>
              <ol className="practice-items">
                {practiceItems.map(({ id, item }) => (
                  <li key={id} className="practice-item">
                    <p><InlineText text={pick(item.prompt)} /></p>
                    <p className="small muted"><InlineText text={pick(item.rubric)} /></p>
                    <details>
                      <summary>{t('assessment.referenceAnswer')}</summary>
                      <p><InlineText text={pick(item.solution)} /></p>
                    </details>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      )}

      <PassingPolicy record={record} />

      {assignment !== null && assignment.submittedAt === null && (
        <details className="self-check">
          <summary>{t('assessment.assignmentTitle')}</summary>
          <p className="small muted">
            {t('assessment.assignmentNote', {
              count: assignment.assignment.itemIds.length,
              items: assignment.assignment.itemIds.join(', '),
            })}
          </p>
        </details>
      )}
    </div>
  );
}
