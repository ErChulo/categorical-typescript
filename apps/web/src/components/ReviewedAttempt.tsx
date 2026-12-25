import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  COURSE_MODULES,
  FACT_ANSWER_MAX_LENGTH,
  MAX_ATTEMPTS,
  MAX_EVIDENCE_LENGTH,
  RUBRIC_POINTS,
  gradeFactChecks,
  gradeReviewedAssessment,
  type AssessmentCheck,
  type Attempt,
  type AttemptInput,
  type GradingStatus,
  type LocalizedText,
  type RubricCriterion,
  type Variant,
} from '@ct/course-core';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/index.tsx';
import type { MessageKey } from '../i18n/en.ts';
import { useOptionalCode } from '../state/CodeContext.tsx';
import { afterAttempt, readAttemptDraft, writeAttemptDraft, type AttemptDraft } from './attemptDraft.ts';
import { InlineText } from './InlineText.tsx';

type HeadingLevel = 'h2' | 'h3';

const STATUS_KEY: Record<GradingStatus, MessageKey> = {
  PASSED: 'assessment.status.PASSED',
  BELOW_THRESHOLD: 'assessment.status.BELOW_THRESHOLD',
  CRITICAL_ERROR: 'assessment.status.CRITICAL_ERROR',
  MISSING_EVIDENCE: 'assessment.status.MISSING_EVIDENCE',
};

const SAVE_DELAY_MS = 600;

const isBlank = (text: string | undefined): boolean => (text ?? '').trim() === '';

/** The number of questions in an assessment. */
export function questionCount(parts: readonly ReviewedAttemptPart[]): number {
  return parts.reduce((sum, part) => sum + part.checks.length, 0);
}

/** Correct exact answers of a stored attempt. Each wrong or blank answer is one stored error. */
export function correctAnswers(attempt: Attempt, total: number): number {
  return Math.max(0, total - attempt.criticalErrors.length);
}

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

/** A field that is still blank: the element to focus, and the words that name it. */
export interface BlankField {
  readonly id: string;
  readonly label: string;
}

export interface ReviewedAttemptFormProps {
  readonly assessmentId: string;
  readonly parts: readonly ReviewedAttemptPart[];
  readonly variant: Variant;
  readonly title: string;
  readonly lead?: string;
  readonly rule: string;
  readonly submitLabel: string;
  readonly headingLevel?: HeadingLevel;
  /** The draft store id, such as `M13.ANSWERS`, and the attempt that the draft belongs to. */
  readonly draftId: string;
  readonly draftKey: string;
  /** The time of the attempt before this one. Its right answers and explanations stay in the form. */
  readonly previousAt?: string | undefined;
  /** Fields outside this form that also must not be blank. */
  readonly otherBlanks?: readonly BlankField[];
  readonly onSubmit: (
    input: AttemptInput,
    responses: Readonly<Record<string, string>>,
  ) => AttemptSubmissionResult;
}

/** What the learner just sent. It lives in memory only and is never stored. */
export interface AttemptReview {
  readonly parts: readonly ReviewedAttemptPart[];
  readonly responses: Readonly<Record<string, string>>;
}

/** The stored-attempt result card, shown only from attempt history. */
export function AttemptResultCard({
  attempt,
  parts,
  headingLevel = 'h2',
  review = null,
  lessonOf,
  title,
  children,
}: {
  attempt: Attempt;
  parts: readonly ReviewedAttemptPart[];
  headingLevel?: HeadingLevel;
  /** Set only just after a submit. The card then takes the focus and shows the wrong answers. */
  review?: AttemptReview | null;
  /** The lesson that teaches a part, so that a failed attempt can send the learner to it. */
  lessonOf?: (partId: string) => string | undefined;
  /** The one heading of the result. Without it the card says "Last attempt". */
  title?: string | undefined;
  /** What comes after the score, such as the next module after a pass. */
  children?: ReactNode;
}) {
  const { t, pick, lang } = useI18n();
  const card = useRef<HTMLElement>(null);
  const total = questionCount(parts);
  const failed =
    review === null
      ? []
      : gradeFactChecks(review.parts, review.responses).filter((result) => !result.correct);

  // A stored attempt keeps the points of each part, but not the answers.
  const weak: readonly ReviewedAttemptPart[] =
    review === null
      ? attempt.passed
        ? []
        : parts.filter((part) =>
            attempt.scores.some((score) => score.part === part.id && score.points < RUBRIC_POINTS),
          )
      : review.parts.filter((part) => failed.some((result) => result.partId === part.id));
  const lessonIds = [...new Set(weak.map((part) => lessonOf?.(part.id)))];

  // The card is above the form, so without this a learner who submits sees no result.
  useEffect(() => {
    if (review === null) return;
    card.current?.focus({ preventScroll: true });
    card.current?.scrollIntoView?.({ block: 'start' });
  }, [review]);

  return (
    <section
      ref={card}
      tabIndex={-1}
      className={`attempt-result attempt-${attempt.status.toLowerCase()}`}
    >
      <Heading level={headingLevel}>{title ?? t('assessment.lastAttempt')}</Heading>
      <p>
        <strong>{t(STATUS_KEY[attempt.status])}:</strong>{' '}
        {t('assessment.score', { correct: correctAnswers(attempt, total), total })}
      </p>
      {weak.length > 0 && (
        <>
          <p>{t(review === null ? 'assessment.failedParts' : 'assessment.failedLead')}</p>
          {lessonIds.map((lessonId) => {
            const module = COURSE_MODULES.find((item) => item.id === lessonId?.slice(0, 3));
            const lesson = module?.lessons.find((item) => item.id === lessonId);
            const own = weak.filter((part) => lessonOf?.(part.id) === lessonId);
            return (
              <div className="failed-lesson" key={lessonId ?? 'none'}>
                {module !== undefined && lesson !== undefined && (
                  <p>
                    {t('assessment.readAgain')}{' '}
                    <Link to={`/${lang}/chapter/${module.id}#lesson-${lesson.id}`}>
                      {lesson.id} {pick(lesson.title)}
                    </Link>
                  </p>
                )}
                <ul className="failed-checks">
                  {review === null
                    ? own.map((part) => <li key={part.id}>{pick(part.title)}</li>)
                    : own.flatMap((part) =>
                        part.checks
                          .filter((check) => failed.some((item) => item.checkId === check.id && item.partId === part.id))
                          .map((check) => {
                            const given = (review.responses[check.id] ?? '').trim();
                            return (
                              <li key={check.id}>
                                <strong>{pick(part.title)}</strong>{' '}
                                <InlineText text={pick(check.prompt)} />
                                <span className="block">
                                  {t('assessment.yourAnswer')}{' '}
                                  {given === '' ? t('assessment.blankAnswer') : <code>{given}</code>}
                                </span>
                              </li>
                            );
                          }),
                      )}
                </ul>
              </div>
            );
          })}
        </>
      )}
      {children}
      <SelfCheck key={attempt.at} attempt={attempt} parts={parts} />
    </section>
  );
}

/**
 * The criteria appear only after an attempt, because they say what a good answer contains. The
 * marks live in memory and add no points.
 */
function SelfCheck({
  attempt,
  parts,
}: {
  attempt: Attempt;
  parts: readonly ReviewedAttemptPart[];
}) {
  const { t, pick } = useI18n();
  return (
    <details className="self-check">
      <summary>{t('assessment.rubricCheck')}</summary>
      <p className="small muted">{t('assessment.rubricLead')}</p>
      {parts.map((part) => {
        const evidence = attempt.scores.find((score) => score.part === part.id)?.evidence ?? '';
        return (
          <fieldset className="rubric-checks" key={part.id}>
            <legend>{pick(part.title)}</legend>
            {!isBlank(evidence) && <blockquote className="self-check-text">{evidence}</blockquote>}
            {part.rubric.map((criterion) => (
              <label className="rubric-check" key={criterion.id}>
                <input type="checkbox" />
                <span>
                  <InlineText text={pick(criterion.text)} />
                </span>
              </label>
            ))}
          </fieldset>
        );
      })}
    </details>
  );
}

/** The stored-attempt history list, shared by module assessments and capstones. */
export function AttemptHistory({
  history,
  total,
  headingLevel = 'h2',
}: {
  history: readonly Attempt[];
  /** The number of questions in one attempt. */
  total: number;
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
                  correct: correctAnswers(attempt, total),
                  total,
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
 * The one reviewed five-part attempt form. Exact answers are graded only after the learner
 * confirms, and no part score, running total or criterion credit is rendered before the provider
 * stores the attempt. This keeps candidate answers from being probed without spending a variant.
 * A form with a blank field sends nothing and uses no attempt.
 */
export function ReviewedAttemptForm(props: ReviewedAttemptFormProps) {
  const code = useOptionalCode();
  // Wait for the draft store, so a reload starts from the saved answers.
  if (code !== null && !code.ready) return <p className="loading">…</p>;
  return <LoadedAttemptForm key={props.draftKey} {...props} />;
}

function LoadedAttemptForm({
  assessmentId,
  parts,
  variant,
  title,
  lead,
  rule,
  submitLabel,
  headingLevel = 'h2',
  draftId,
  draftKey,
  previousAt,
  otherBlanks = [],
  onSubmit,
}: ReviewedAttemptFormProps) {
  const { t, pick } = useI18n();
  const code = useOptionalCode();
  const saveDraft = code?.save;
  const [stored] = useState(() =>
    readAttemptDraft(code?.draft(draftId)?.text,
      previousAt === undefined ? [draftKey] : [draftKey, afterAttempt(previousAt)],
      parts.length,
    ),
  );
  const [evidence, setEvidence] = useState<readonly string[]>(
    () => stored?.evidence ?? parts.map(() => ''),
  );
  const [factAnswers, setFactAnswers] = useState<Readonly<Record<string, string>>>(
    () => stored?.answers ?? {},
  );
  const [saveState, setSaveState] = useState<'none' | 'saving' | 'saved' | 'toolong'>(
    stored === null ? 'none' : 'saved',
  );
  const [carried] = useState(() => stored !== null && stored.key !== draftKey);
  const [showBlanks, setShowBlanks] = useState(false);
  /** Counts the stopped submits, so each one moves the focus to the list. */
  const [blankStops, setBlankStops] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // A double click must not store two attempts or use up two variants.
  const lastSubmit = useRef(0);
  const unsaved = useRef<AttemptDraft | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const blankList = useRef<HTMLDivElement>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);
  const submitButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  function flush(): void {
    clearTimeout(timer.current);
    const draft = unsaved.current;
    if (draft === null || saveDraft === undefined) return;
    unsaved.current = null;
    const text = writeAttemptDraft(draft);
    if (text === null) {
      setSaveState('toolong');
      return;
    }
    saveDraft(draftId, text, 'text', 'output');
    setSaveState('saved');
  }
  const latestFlush = useRef(flush);
  latestFlush.current = flush;
  // A route change or a hidden tab must not drop the last keystrokes. A tab that closes at once
  // can still lose the text of the last pause.
  useEffect(() => {
    const save = (): void => latestFlush.current();
    document.addEventListener('visibilitychange', save);
    return () => {
      document.removeEventListener('visibilitychange', save);
      save();
    };
  }, []);

  useEffect(() => {
    if (confirming) confirmButton.current?.focus();
    else if (returnFocus.current) submitButton.current?.focus();
    returnFocus.current = false;
  }, [confirming]);

  useEffect(() => {
    if (blankStops > 0) blankList.current?.focus();
  }, [blankStops]);

  function changed(
    answers: Readonly<Record<string, string>>,
    explanations: readonly string[],
  ): void {
    setFactAnswers(answers);
    setEvidence(explanations);
    setConfirming(false);
    if (saveDraft === undefined) return;
    unsaved.current = { key: draftKey, answers, evidence: explanations };
    setSaveState('saving');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => latestFlush.current(), SAVE_DELAY_MS);
  }

  const factId = (checkId: string): string => `${assessmentId}-answer-${checkId}`;
  const evidenceId = (partId: string): string => `${assessmentId}-text-${partId}`;

  const blanks: readonly BlankField[] = [
    ...parts.flatMap((part, index) => [
      ...part.checks.flatMap((check, at) =>
        isBlank(factAnswers[check.id])
          ? [
              {
                id: factId(check.id),
                label: t('assessment.blankQuestion', { part: index + 1, question: at + 1 }),
              },
            ]
          : [],
      ),
      ...(isBlank(evidence[index])
        ? [{ id: evidenceId(part.id), label: t('assessment.blankText', { part: index + 1 }) }]
        : []),
    ]),
    ...otherBlanks,
  ];
  const blankShown = showBlanks && blanks.length > 0;

  function ask(): void {
    setError(null);
    if (blanks.length > 0) {
      setShowBlanks(true);
      setConfirming(false);
      setBlankStops((count) => count + 1);
      return;
    }
    setShowBlanks(false);
    setConfirming(true);
  }

  function cancel(): void {
    returnFocus.current = true;
    setConfirming(false);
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
      // This form has no hints. The stored format keeps the field for older attempts.
      hintsUsed: 0,
      scores: parts.map((part, index) => ({
        part: part.id,
        points: grade.scores[index]?.points ?? 0,
        evidence: evidence[index] ?? '',
      })),
      criticalErrors: grade.criticalErrors,
    };
    const outcome = onSubmit(input, factAnswers);
    setConfirming(false);
    if (!outcome.ok) {
      setError(outcome.error);
      return;
    }
    lastSubmit.current = at;
    clearTimeout(timer.current);
    unsaved.current = null;
    setSaveState('none');
    setError(null);
    setShowBlanks(false);
    // After a failed attempt only the wrong answers become blank. The learner corrects those, and
    // does not write the other answers and the explanations again.
    const wrong = new Set(
      gradeFactChecks(parts, factAnswers)
        .filter((result) => !result.correct)
        .map((result) => result.checkId),
    );
    const kept = {
      answers: Object.fromEntries(Object.entries(factAnswers).filter(([id]) => !wrong.has(id))),
      evidence,
    };
    const text =
      wrong.size === 0 || variant === MAX_ATTEMPTS
        ? null
        : writeAttemptDraft({ key: afterAttempt(input.at), ...kept });
    if (text === null) code?.reset(draftId);
    else saveDraft?.(draftId, text, 'text', 'output');
    setEvidence(kept.evidence);
    setFactAnswers(kept.answers);
  }

  return (
    <section>
      <Heading level={headingLevel}>{title}</Heading>
      {lead !== undefined && <p>{lead}</p>}
      <p>{rule}</p>
      {carried && <p className="banner">{t('assessment.carried')}</p>}
      <ol className="assessment-parts">
        {parts.map((part, index) => {
          const partTitle = pick(part.title);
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
                      id={factId(check.id)}
                      className="input fact-check-input"
                      type="text"
                      autoComplete="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      maxLength={FACT_ANSWER_MAX_LENGTH}
                      aria-invalid={(showBlanks && isBlank(factAnswers[check.id])) || undefined}
                      value={factAnswers[check.id] ?? ''}
                      onChange={(event) =>
                        changed({ ...factAnswers, [check.id]: event.target.value }, evidence)
                      }
                    />
                  </label>
                ))}
              </fieldset>
              <label className="form-field">
                <span>{t('assessment.evidence')}</span>
                <textarea
                  id={evidenceId(part.id)}
                  className="textarea"
                  rows={4}
                  maxLength={MAX_EVIDENCE_LENGTH}
                  aria-label={`${partTitle}: ${t('assessment.evidence')}`}
                  aria-invalid={(showBlanks && isBlank(evidence[index])) || undefined}
                  value={evidence[index] ?? ''}
                  onChange={(event) =>
                    changed(
                      factAnswers,
                      evidence.map((item, at) => (at === index ? event.target.value : item)),
                    )
                  }
                />
              </label>
            </li>
          );
        })}
      </ol>

      {blankShown && (
        <div className="blank-list" ref={blankList} tabIndex={-1} role="alert">
          <p>
            {t(blanks.length === 1 ? 'assessment.blanksOne' : 'assessment.blanks', {
              count: blanks.length,
            })}
          </p>
          <ul>
            {blanks.map((blank) => (
              <li key={blank.id}>
                {/* The offline build keeps its route in the hash, so the link must not change it. */}
                <a
                  href={`#${blank.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    const field = document.getElementById(blank.id);
                    field?.scrollIntoView?.({ block: 'center' });
                    field?.focus({ preventScroll: true });
                  }}
                >
                  {blank.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error !== null && (
        <p className="banner banner-warn" role="alert">
          {t('capstone.attemptBlocked')} <span lang="en">{error}</span>
        </p>
      )}

      {confirming ? (
        <div
          className="row-gap exercise-actions"
          role="group"
          aria-labelledby={`${assessmentId}-confirm`}
          onKeyDown={(event) => {
            if (event.key === 'Escape') cancel();
          }}
        >
          <p id={`${assessmentId}-confirm`}>
            {t('assessment.confirm', { variant, max: MAX_ATTEMPTS })}
          </p>
          <button ref={confirmButton} type="button" className="button" onClick={submit}>
            {t('assessment.confirmYes', { variant })}
          </button>
          <button type="button" className="button button-ghost" onClick={cancel}>
            {t('assessment.confirmNo')}
          </button>
        </div>
      ) : (
        <div className="row-gap exercise-actions">
          <button ref={submitButton} type="button" className="button" onClick={ask}>
            {submitLabel}
          </button>
          <span className="section-count mono" role="status">
            {saveState === 'none'
              ? ''
              : saveState === 'toolong'
                ? t('assessment.draftTooLong')
                : t(saveState === 'saved' ? 'exercise.saved' : 'exercise.saving')}
          </span>
        </div>
      )}
    </section>
  );
}
