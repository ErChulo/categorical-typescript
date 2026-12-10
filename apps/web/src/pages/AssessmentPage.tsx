import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  COURSE_MODULES,
  GRADING_THRESHOLD,
  MAX_ATTEMPTS,
  MAX_EVIDENCE_LENGTH,
  MAX_SCORE,
  POINTS_PER_PART,
  VARIANTS,
  deriveModuleStatus,
  lessonProgress,
  nextVariant,
  summarizeAttempts,
  type AttemptInput,
  type GradingStatus,
} from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import type { MessageKey } from '../i18n/en.ts';
import { useProgress } from '../state/ProgressContext.tsx';

/** Stable part ids. The engine does not name the parts; the assessment does. */
const PARTS = ['explain', 'inputs', 'steps', 'check', 'failure'] as const;
const MARKS = [0, 10, 20] as const;

const STATUS_KEY: Record<GradingStatus, MessageKey> = {
  PASSED: 'assessment.status.PASSED',
  BELOW_THRESHOLD: 'assessment.status.BELOW_THRESHOLD',
  CRITICAL_ERROR: 'assessment.status.CRITICAL_ERROR',
  MISSING_EVIDENCE: 'assessment.status.MISSING_EVIDENCE',
};

export function AssessmentPage() {
  const { moduleId } = useParams();
  const { t, lang, pick } = useI18n();
  const { record, attempts, submitAttempt } = useProgress();
  const [evidence, setEvidence] = useState<readonly string[]>(['', '', '', '', '']);
  const [marks, setMarks] = useState<readonly number[]>([0, 0, 0, 0, 0]);
  const [hints, setHints] = useState(0);
  const [error, setError] = useState<string | null>(null);
  // A double click must not store a second attempt, because it would use up a variant.
  const lastSubmit = useRef(0);

  const found = COURSE_MODULES.find((item) => item.id === moduleId);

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
  const state = deriveModuleStatus(record, module, COURSE_MODULES);
  const history = attempts(module.id);
  const summary = summarizeAttempts(history);
  const variant = nextVariant(history);
  const lessons = lessonProgress(record, module);
  const last = history.at(-1);

  function setPart(index: number, text: string): void {
    setEvidence((current) => current.map((item, at) => (at === index ? text : item)));
  }

  function setMark(index: number, points: number): void {
    setMarks((current) => current.map((item, at) => (at === index ? points : item)));
  }

  function submit(): void {
    if (variant === null) return;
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
        {t('assessment.draftNotice')}
      </p>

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

      {last !== undefined && (
        <section className={`attempt-result attempt-${last.status.toLowerCase()}`}>
          <h2>{t('assessment.lastAttempt')}</h2>
          <p>
            <strong>{t(STATUS_KEY[last.status])}</strong>{' '}
            {t('assessment.score', { score: last.score, max: last.maxScore })}
          </p>
          <p className="small muted">
            {last.reasons.map((reason) => (
              <span key={reason} className="block">
                {reason}
              </span>
            ))}
          </p>
          <p className="small muted">{t('assessment.engineNote')}</p>
        </section>
      )}

      <section>
        <h2>{t('assessment.rubricTitle')}</h2>
        <p className="small muted">{t('assessment.rubricLead')}</p>
        <div className="table-scroll">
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
                  <th scope="row">
                    {t(`assessment.part.${part}` as MessageKey)}
                  </th>
                  <td>{t(`assessment.rubric.${part}.20` as MessageKey)}</td>
                  <td>{t(`assessment.rubric.${part}.10` as MessageKey)}</td>
                  <td>{t(`assessment.rubric.${part}.0` as MessageKey)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {state === 'LOCKED' ? null : summary.passed ? (
        <p className="banner" role="status">
          {t('assessment.practicePass')}
        </p>
      ) : variant === null ? (
        <p className="banner banner-warn" role="status">
          {t('assessment.noAttempts', { max: MAX_ATTEMPTS })}
        </p>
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

          <p className="small muted">
            {t('assessment.threshold', {
              threshold: GRADING_THRESHOLD,
              perPart: POINTS_PER_PART,
            })}
          </p>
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

      <section>
        <h2>{t('assessment.history')}</h2>
        {history.length === 0 ? (
          <p className="muted">{t('assessment.none')}</p>
        ) : (
          <ol className="attempt-list">
            {history.map((attempt) => (
              <li key={`${attempt.variant}-${attempt.at}`}>
                <span className="mono">{attempt.at.slice(0, 16).replace('T', ' ')}</span>{' '}
                <span>
                  {t('assessment.attemptLine', {
                    variant: attempt.variant,
                    score: attempt.score,
                    max: attempt.maxScore,
                  })}
                </span>{' '}
                <span className={`tag ${attempt.passed ? 'tag-ok' : 'tag-warn'}`}>
                  {t(STATUS_KEY[attempt.status])}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
