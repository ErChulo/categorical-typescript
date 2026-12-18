import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  COURSE_MODULES,
  MAX_ATTEMPTS,
  MAX_EVIDENCE_LENGTH,
  MAX_SCORE,
  VARIANTS,
  deriveModuleStatus,
  lessonProgress,
  nextVariant,
  referenceAnswersUnlocked,
  summarizeAttempts,
  type AttemptInput,
  type OpenRunAttemptResult,
} from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import type { MessageKey } from '../i18n/en.ts';
import { useProgress } from '../state/ProgressContext.tsx';
import { PassingPolicy } from '../components/PassingPolicy.tsx';
import {
  AttemptHistory,
  AttemptResultCard,
  ReviewedAttemptForm,
} from '../components/ReviewedAttempt.tsx';
import { getAssessment, getBankItem } from '../content/index.ts';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';

/** The fallback self-marked assessment. Reviewed modules replace it with a bank-backed rubric. */
const PARTS = ['explain', 'inputs', 'steps', 'check', 'failure'] as const;
const MARKS = [0, 10, 20] as const;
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
  const [evidence, setEvidence] = useState<readonly string[]>(['', '', '', '', '']);
  const [marks, setMarks] = useState<readonly number[]>([0, 0, 0, 0, 0]);
  const [hints, setHints] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [assignmentId, setAssignmentId] = useState<string | null>(null);
  const [assignmentError, setAssignmentError] = useState<AssignmentFailure | null>(null);
  const [practiceError, setPracticeError] = useState<AssignmentFailure | null>(null);
  // A double click must not store a second attempt, because it would use up a variant.
  const lastSubmit = useRef(0);

  const found = COURSE_MODULES.find((item) => item.id === moduleId);
  const assessmentForAssignment = found === undefined ? undefined : getAssessment(found.id);
  const stateForAssignment =
    found === undefined ? 'LOCKED' : deriveModuleStatus(record, found, COURSE_MODULES);
  const variantForAssignment =
    found === undefined ? null : nextVariant(record.modules[found.id]?.attempts ?? []);

  // Draw and store the assignment before the reviewed form is shown. A reload restores the
  // same open attempt; after a submitted failure the next variant opens a new assignment.
  useEffect(() => {
    if (found === undefined) return;
    if (
      assessmentForAssignment?.status !== 'reviewed' ||
      stateForAssignment === 'LOCKED' ||
      stateForAssignment === 'PASSED' ||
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
    stateForAssignment,
    variantForAssignment,
  ]);

  if (found === undefined) {
    return (
      <div className="stack">
        <h1>404</h1>
        <p>{lang === 'es' ? 'Ese módulo no existe.' : 'That module does not exist.'}</p>
        <Link className="button" to={`/${lang}/curriculum`}>
          {t('chapter.back')}
        </Link>
      </div>
    );
  }

  const module = found;
  const assessment = getAssessment(module.id);
  const state = deriveModuleStatus(record, module, COURSE_MODULES);
  const history = attempts(module.id);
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

  function drawPractice(): void {
    const result = openAssignment(module.id, 'practice', { fresh: true });
    if (result.ok) setPracticeError(null);
    else setPracticeError(result);
  }

  function setPart(index: number, text: string): void {
    setEvidence((current) => current.map((item, at) => (at === index ? text : item)));
  }

  function setMark(index: number, points: number): void {
    setMarks((current) => current.map((item, at) => (at === index ? points : item)));
  }

  /** Submit the fallback self-marked practice assessment when no reviewed assessment exists. */
  function submit(): void {
    if (variant === null || assessment !== undefined) return;
    const at = Date.now();
    if (at - lastSubmit.current < 1000) return;
    const input: AttemptInput = {
      assessmentId: module.id,
      at: new Date().toISOString(),
      variant,
      hintsUsed: hints,
      scores: PARTS.map((part, index) => ({
        part,
        points: marks[index] ?? 0,
        evidence: evidence[index] ?? '',
      })),
      criticalErrors: [],
    };
    const outcome = submitAttempt(module.id, input);
    if (!outcome.ok) {
      setError(outcome.error);
      return;
    }
    lastSubmit.current = at;
    setError(null);
    setEvidence(['', '', '', '', '']);
    setMarks([0, 0, 0, 0, 0]);
    setHints(0);
  }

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

      <p className="banner" role="note">
        {assessment?.status === 'reviewed'
          ? t('assessment.reviewedNotice', { module: module.id })
          : t('assessment.draftNotice')}
      </p>

      <PassingPolicy record={record} />

      {assessment?.status === 'reviewed' && assignment !== null && assignment.submittedAt === null && (
        <p className="small muted">
          {t('assessment.assignmentNote', {
            count: assignment.assignment.itemIds.length,
            items: assignment.assignment.itemIds.join(', '),
          })}
        </p>
      )}

      {state === 'LOCKED' && (
        <p className="banner banner-warn">
          {t('assessment.locked', { module: module.prerequisites[0] ?? '?' })}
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
            {summary.bestScore}/{MAX_SCORE}
          </dd>
        </div>
      </dl>

      {lessons.done < lessons.required && (
        <p className="small warn-text">{t('assessment.lessonsFirst')}</p>
      )}

      {last !== undefined && <AttemptResultCard attempt={last} />}

      <section>
        <h2>{t('assessment.rubricTitle')}</h2>
        <p className="small muted">
          {assessment === undefined ? t('assessment.rubricLead') : t('assessment.leadBank')}
        </p>
        <p className="small muted">{t('assessment.evidenceRule')}</p>
        <div className="table-scroll">
          {assessment === undefined ? (
            <table className="table rubric-table">
              <thead>
                <tr>
                  <th scope="col">{t('assessment.rubricPart')}</th>
                  <th scope="col">{t('assessment.rubric20')}</th>
                  <th scope="col">{t('assessment.rubric10')}</th>
                  <th scope="col">{t('assessment.rubric0')}</th>
                </tr>
              </thead>
              <tbody>
                {PARTS.map((part) => (
                  <tr key={part}>
                    <th scope="row">{t(`assessment.part.${part}` as MessageKey)}</th>
                    <td>{t(`assessment.rubric.${part}.20` as MessageKey)}</td>
                    <td>{t(`assessment.rubric.${part}.10` as MessageKey)}</td>
                    <td>{t(`assessment.rubric.${part}.0` as MessageKey)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="table rubric-table">
              <thead>
                <tr>
                  <th scope="col">{t('assessment.rubricPart')}</th>
                  <th scope="col">{t('assessment.rubricCriterion')}</th>
                </tr>
              </thead>
              <tbody>
                {assessment.parts.flatMap((part) =>
                  part.rubric.map((criterion, index) => (
                    <tr key={`${part.id}-${criterion.id}`}>
                      {index === 0 && (
                        <th scope="row" rowSpan={part.rubric.length}>
                          {pick(part.title)}
                        </th>
                      )}
                      <td>{pick(criterion.text)}</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {state === 'PASSED' ? (
        <p className="banner" role="status">
          {assessment === undefined ? t('assessment.practicePass') : t('assessment.modulePassed', { module: module.id })}
        </p>
      ) : state === 'LOCKED' ? null : summary.passed ? (
        <p className="banner" role="status">
          {assessment === undefined ? t('assessment.practicePass') : t('assessment.pendingPass')}
        </p>
      ) : variant === null ? (
        <p className="banner banner-warn" role="status">
          {t('assessment.noAttempts', { max: MAX_ATTEMPTS })}
        </p>
      ) : assessment !== undefined ? (
        assignmentError !== null ? (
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
            errorPrefix={t('assessment.engineNote')}
            errorClassName="warn-text small"
            onSubmit={(input, responses) => submitAttempt(module.id, input, responses)}
          />
        )
      ) : (
        <section>
          <h2>{t('assessment.formTitle', { variant, max: MAX_ATTEMPTS })}</h2>
          <p className="muted">{t('assessment.lead')}</p>

          <ol className="assessment-parts">
            {PARTS.map((part, index) => {
              const title = t(`assessment.part.${part}` as MessageKey);
              return (
                <li key={part} className="assessment-part">
                  <h3>
                    {index + 1}. {title}
                  </h3>
                  <label className="form-field">
                    <span>{t('assessment.evidence')}</span>
                    <textarea
                      className="textarea"
                      rows={3}
                      maxLength={MAX_EVIDENCE_LENGTH}
                      aria-label={`${title}: ${t('assessment.evidence')}`}
                      value={evidence[index] ?? ''}
                      onChange={(event) => setPart(index, event.target.value)}
                    />
                  </label>
                  <label className="form-field form-field-inline">
                    <span>{t('assessment.mark')}</span>
                    <select
                      className="select"
                      aria-label={`${title}: ${t('assessment.mark')}`}
                      value={marks[index] ?? 0}
                      onChange={(event) => setMark(index, Number(event.target.value))}
                    >
                      {MARKS.map((points) => (
                        <option key={points} value={points}>
                          {t(`assessment.mark.${points}` as MessageKey, { points })}
                        </option>
                      ))}
                    </select>
                  </label>
                </li>
              );
            })}
          </ol>

          <label className="form-field form-field-inline">
            <span>{t('assessment.hints')}</span>
            <input
              className="input input-narrow"
              type="number"
              min={0}
              max={99}
              value={hints}
              onChange={(event) => setHints(Math.max(0, Math.min(99, Number(event.target.value) || 0)))}
            />
          </label>

          <p className="small muted">{t('assessment.criticalNote')}</p>

          {error !== null && (
            <p className="warn-text small" role="alert">
              {t('assessment.engineNote')} {error}
            </p>
          )}

          <button type="button" className="button" onClick={submit}>
            {t('assessment.submit')}
          </button>
        </section>
      )}

      {referencesUnlocked && last !== undefined && assessment !== undefined && (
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
                      <p className="mono small muted">{bankItemId}</p>
                      <p>{pick(item.prompt)}</p>
                      <p>
                        <strong>{t('assessment.referenceAnswer')}</strong> {pick(item.solution)}
                      </p>
                      <p className="small muted">{pick(item.rubric)}</p>
                    </div>
                  );
                })}
              </details>
            ))}
          </div>
        </section>
      )}

      <AttemptHistory history={history} />

      {assessment?.status === 'reviewed' && state !== 'LOCKED' && (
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
                    <p className="mono small muted">{id}</p>
                    <p>{pick(item.prompt)}</p>
                    <p className="small muted">{pick(item.rubric)}</p>
                    <details>
                      <summary>{t('assessment.referenceAnswer')}</summary>
                      <p>{pick(item.solution)}</p>
                    </details>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      )}
    </div>
  );
}
