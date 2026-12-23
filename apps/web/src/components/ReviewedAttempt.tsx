import { useRef, useState, type ReactNode } from 'react';
import {
  FACT_ANSWER_MAX_LENGTH,
  MAX_EVIDENCE_LENGTH,
  gradeReviewedAssessment,
  type AssessmentCheck,
  type Attempt,
  type AttemptInput,
  type GradingStatus,
  type LocalizedText,
  type RubricCriterion,
  type Variant,
} from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import type { MessageKey } from '../i18n/en.ts';
import { InlineText } from './InlineText.tsx';

type HeadingLevel = 'h2' | 'h3';

const STATUS_KEY: Record<GradingStatus, MessageKey> = {
  PASSED: 'assessment.status.PASSED',
  BELOW_THRESHOLD: 'assessment.status.BELOW_THRESHOLD',
  CRITICAL_ERROR: 'assessment.status.CRITICAL_ERROR',
  MISSING_EVIDENCE: 'assessment.status.MISSING_EVIDENCE',
};

function Heading({ level, children }: { level: HeadingLevel; children: ReactNode }) {
  return level === 'h2' ? <h2>{children}</h2> : <h3>{children}</h3>;
}

/** One reviewed part shared by module assessments and capstones. */
export interface ReviewedAttemptPart {
  readonly id: string;
  readonly title: LocalizedText;
  readonly prompt: LocalizedText;
  readonly rubric: readonly RubricCriterion[];
  readonly checks: readonly AssessmentCheck[];
}

export type AttemptSubmissionResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly error: string };

export interface ReviewedAttemptFormProps {
  readonly assessmentId: string;
  readonly parts: readonly ReviewedAttemptPart[];
  readonly variant: Variant;
  readonly title: string;
  readonly lead?: string;
  readonly rule: string;
  readonly submitLabel: string;
  readonly errorPrefix: string;
  readonly errorClassName: string;
  readonly headingLevel?: HeadingLevel;
  readonly actionWrapperClassName?: string;
  readonly onSubmit: (
    input: AttemptInput,
    responses: Readonly<Record<string, string>>,
  ) => AttemptSubmissionResult;
}

/** The stored-attempt result card, shown only from attempt history. */
export function AttemptResultCard({
  attempt,
  headingLevel = 'h2',
}: {
  attempt: Attempt;
  headingLevel?: HeadingLevel;
}) {
  const { t } = useI18n();
  return (
    <section className={`attempt-result attempt-${attempt.status.toLowerCase()}`}>
      <Heading level={headingLevel}>{t('assessment.lastAttempt')}</Heading>
      <p>
        <strong>{t(STATUS_KEY[attempt.status])}</strong>{' '}
        {t('assessment.score', { score: attempt.score, max: attempt.maxScore })}
      </p>
      <p className="small muted">
        {attempt.reasons.map((reason) => (
          <span key={reason} className="block">
            {reason}
          </span>
        ))}
      </p>
      <p className="small muted">{t('assessment.engineNote')}</p>
    </section>
  );
}

/** The stored-attempt history list, shared by module assessments and capstones. */
export function AttemptHistory({
  history,
  headingLevel = 'h2',
}: {
  history: readonly Attempt[];
  headingLevel?: HeadingLevel;
}) {
  const { t } = useI18n();
  return (
    <section>
      <Heading level={headingLevel}>{t('assessment.history')}</Heading>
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
  );
}

/**
 * The one reviewed five-part attempt form. Exact answers are graded only inside the submit
 * handler, and no part score, running total or criterion credit is rendered before the provider
 * stores the attempt. This keeps candidate answers from being probed without spending a variant.
 */
export function ReviewedAttemptForm({
  assessmentId,
  parts,
  variant,
  title,
  lead,
  rule,
  submitLabel,
  errorPrefix,
  errorClassName,
  headingLevel = 'h2',
  actionWrapperClassName,
  onSubmit,
}: ReviewedAttemptFormProps) {
  const { t, pick } = useI18n();
  const [evidence, setEvidence] = useState<readonly string[]>(() => parts.map(() => ''));
  const [checkedCriteria, setCheckedCriteria] = useState<
    Readonly<Record<string, readonly string[]>>
  >({});
  const [factAnswers, setFactAnswers] = useState<Readonly<Record<string, string>>>({});
  const [hints, setHints] = useState(0);
  const [error, setError] = useState<string | null>(null);
  // A double click must not store two attempts or use up two variants.
  const lastSubmit = useRef(0);

  function setPart(index: number, text: string): void {
    setEvidence((current) => current.map((item, at) => (at === index ? text : item)));
  }

  function setFactAnswer(checkId: string, text: string): void {
    setFactAnswers((current) => ({ ...current, [checkId]: text }));
  }

  function toggleCriterion(partId: string, criterionId: string): void {
    setCheckedCriteria((current) => {
      const selected = current[partId] ?? [];
      const next = selected.includes(criterionId)
        ? selected.filter((id) => id !== criterionId)
        : [...selected, criterionId];
      return { ...current, [partId]: next };
    });
  }

  function submit(): void {
    const at = Date.now();
    if (at - lastSubmit.current < 1000) return;
    // Grade only here. The form never renders the live grade or the sum before storage.
    const grade = gradeReviewedAssessment(parts, factAnswers);
    const input: AttemptInput = {
      assessmentId,
      at: new Date().toISOString(),
      variant,
      hintsUsed: hints,
      scores: parts.map((part, index) => ({
        part: part.id,
        points: grade.scores[index]?.points ?? 0,
        evidence: evidence[index] ?? '',
      })),
      criticalErrors: grade.criticalErrors,
    };
    const outcome = onSubmit(input, factAnswers);
    if (!outcome.ok) {
      setError(outcome.error);
      return;
    }
    lastSubmit.current = at;
    setError(null);
    setEvidence(parts.map(() => ''));
    setCheckedCriteria({});
    setFactAnswers({});
    setHints(0);
  }

  const submitButton = (
    <button type="button" className="button" onClick={submit}>
      {submitLabel}
    </button>
  );

  return (
    <section>
      <Heading level={headingLevel}>{title}</Heading>
      {lead !== undefined && <p className="muted">{lead}</p>}
      <p className="small muted">{rule}</p>
      <ol className="assessment-parts">
        {parts.map((part, index) => {
          const partTitle = pick(part.title);
          const selected = checkedCriteria[part.id] ?? [];
          return (
            <li key={part.id} className="assessment-part">
              <h3>
                {index + 1}. {partTitle}
              </h3>
              <p>
                <InlineText text={pick(part.prompt)} />
              </p>
              <fieldset className="fact-checks">
                <legend>{t('assessment.factCheckLegend')}</legend>
                {part.checks.map((check) => (
                  <label className="form-field" key={check.id}>
                    <span>
                      <InlineText text={pick(check.prompt)} />
                    </span>
                    <input
                      className="input fact-check-input"
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      maxLength={FACT_ANSWER_MAX_LENGTH}
                      value={factAnswers[check.id] ?? ''}
                      onChange={(event) => setFactAnswer(check.id, event.target.value)}
                    />
                  </label>
                ))}
              </fieldset>
              <label className="form-field">
                <span>{t('assessment.evidence')}</span>
                <textarea
                  className="textarea"
                  rows={4}
                  maxLength={MAX_EVIDENCE_LENGTH}
                  aria-label={`${partTitle}: ${t('assessment.evidence')}`}
                  value={evidence[index] ?? ''}
                  onChange={(event) => setPart(index, event.target.value)}
                />
              </label>
              <fieldset className="rubric-checks">
                <legend>{t('assessment.rubricCheck')}</legend>
                {part.rubric.map((criterion) => (
                  <label className="rubric-check" key={criterion.id}>
                    <input
                      type="checkbox"
                      checked={selected.includes(criterion.id)}
                      onChange={() => toggleCriterion(part.id, criterion.id)}
                    />
                    <span>
                      <InlineText text={pick(criterion.text)} />
                    </span>
                  </label>
                ))}
              </fieldset>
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
          onChange={(event) =>
            setHints(Math.max(0, Math.min(99, Number(event.target.value) || 0)))
          }
        />
      </label>

      <p className="small muted">{t('assessment.criticalNote')}</p>

      {error !== null && (
        <p className={errorClassName} role="alert">
          {errorPrefix} {error}
        </p>
      )}

      {actionWrapperClassName === undefined ? (
        submitButton
      ) : (
        <div className={actionWrapperClassName}>{submitButton}</div>
      )}
    </section>
  );
}
