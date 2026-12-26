import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  COURSE_MODULES,
  GRADING_THRESHOLD,
  MAX_EVIDENCE_LENGTH,
  MAX_SCORE,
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
import { ExpectedAnswer, QuestionField } from './QuestionField.tsx';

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

/** Correct answers of a stored attempt. An attempt from before ADR 0031 has critical errors. */
export function correctAnswers(attempt: Attempt, total: number): number {
  return Math.max(0, total - (attempt.missed ?? attempt.criticalErrors).length);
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
  /** The time of the attempt before this one. A draft that it left stays in the form. */
  readonly previousAt?: string | undefined;
  /** Fields outside this form that must not be blank at the end. */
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
      : gradeFactChecks(review.parts, review.responses, attempt.confirmed).filter(
          (result) => !result.correct,
        );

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
        {(attempt.confirmed ?? []).length > 0 &&
          ` ${t('assessment.confirmedCount', { count: attempt.confirmed?.length ?? 0 })}`}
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
                                {attempt.passed && <ExpectedAnswer check={check} />}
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
 * The one five-part assessment form (ADR 0031). The learner checks the answers as often as they
 * like; each question then says what to look at again. Nothing is stored in the attempt history
 * until enough answers are correct and the learner finishes.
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
  const [answers, setAnswers] = useState<Readonly<Record<string, string>>>(
    () => stored?.answers ?? {},
  );
  const [confirmed, setConfirmed] = useState<readonly string[]>(() => stored?.confirmed ?? []);
  /** The answers at the last check. A question shows its result until its text changes. */
  const [checked, setChecked] = useState<Readonly<Record<string, string>> | null>(null);
  /** Counts the checks, so each one moves the focus to the result. */
  const [checks, setChecks] = useState(0);
  const [saveState, setSaveState] = useState<'none' | 'saving' | 'saved' | 'toolong'>(
    stored === null ? 'none' : 'saved',
  );
  const [carried] = useState(() => stored !== null && stored.key !== draftKey);
  const [showBlanks, setShowBlanks] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // A double click must not store two attempts.
  const lastSubmit = useRef(0);
  const unsaved = useRef<AttemptDraft | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const summary = useRef<HTMLDivElement>(null);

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
    if (checks === 0) return;
    summary.current?.focus({ preventScroll: true });
    summary.current?.scrollIntoView?.({ block: 'nearest' });
  }, [checks]);

  function changed(next: Partial<Pick<AttemptDraft, 'answers' | 'evidence' | 'confirmed'>>): void {
    const draft: AttemptDraft = { key: draftKey, answers, evidence, confirmed, ...next };
    setAnswers(draft.answers);
    setEvidence(draft.evidence);
    setConfirmed(draft.confirmed ?? []);
    if (saveDraft === undefined) return;
    unsaved.current = draft;
    setSaveState('saving');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => latestFlush.current(), SAVE_DELAY_MS);
  }

  const factId = (checkId: string): string => `${assessmentId}-answer-${checkId}`;

  // Only answers that were checked count here, so an unchecked text gives nothing away.
  const seen = Object.fromEntries(
    Object.entries(answers).filter(([id, text]) => checked?.[id] === text),
  );
  const grade = gradeReviewedAssessment(parts, seen, confirmed);
  const needed = Math.ceil((grade.totalChecks * GRADING_THRESHOLD) / MAX_SCORE);
  const enough = checked !== null && grade.score >= GRADING_THRESHOLD;

  function check(): void {
    setError(null);
    setShowBlanks(false);
    setChecked(answers);
    setChecks((count) => count + 1);
  }

  function finish(): void {
    const at = Date.now();
    if (at - lastSubmit.current < 1000) return;
    if (otherBlanks.length > 0) {
      setShowBlanks(true);
      return;
    }
    const input: AttemptInput = {
      assessmentId,
      at: new Date().toISOString(),
      variant,
      // The stored format keeps this field for older attempts.
      hintsUsed: 0,
      scores: grade.scores.map((score, index) => ({
        part: score.part,
        points: score.points,
        evidence: evidence[index] ?? '',
      })),
      criticalErrors: [],
      missed: grade.missed,
      confirmed: grade.confirmed,
    };
    const outcome = onSubmit(input, seen);
    if (!outcome.ok) {
      setError(outcome.error);
      return;
    }
    lastSubmit.current = at;
    clearTimeout(timer.current);
    unsaved.current = null;
    code?.reset(draftId);
  }

  return (
    <section>
      <Heading level={headingLevel}>{title}</Heading>
      {lead !== undefined && <p>{lead}</p>}
      <p>
        <InlineText text={rule} />
      </p>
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
                {part.checks.map((item) => {
                  const value = answers[item.id] ?? '';
                  const fresh = checked !== null && (checked[item.id] ?? '') === value;
                  const result = grade.results.find((entry) => entry.checkId === item.id);
                  return (
                    <QuestionField
                      key={item.id}
                      id={factId(item.id)}
                      check={item}
                      value={value}
                      result={fresh ? (result?.result ?? null) : null}
                      confirmed={fresh && result?.confirmed === true}
                      onChange={(text) =>
                        changed({
                          answers: { ...answers, [item.id]: text },
                          confirmed: confirmed.filter((id) => id !== item.id),
                        })
                      }
                      onConfirm={(same) =>
                        changed({
                          confirmed: same
                            ? [...confirmed, item.id]
                            : confirmed.filter((id) => id !== item.id),
                        })
                      }
                    />
                  );
                })}
              </fieldset>
              <label className="form-field">
                <span>{t('assessment.evidence')}</span>
                <textarea
                  id={`${assessmentId}-text-${part.id}`}
                  className="textarea"
                  rows={3}
                  maxLength={MAX_EVIDENCE_LENGTH}
                  aria-label={`${partTitle}: ${t('assessment.evidence')}`}
                  value={evidence[index] ?? ''}
                  onChange={(event) =>
                    changed({
                      evidence: evidence.map((text, at) =>
                        at === index ? event.target.value : text,
                      ),
                    })
                  }
                />
              </label>
            </li>
          );
        })}
      </ol>

      {checked !== null && (
        <div
          ref={summary}
          tabIndex={-1}
          role="status"
          className={`check-summary ${enough ? 'question-right' : 'question-open'}`}
        >
          <p className="question-verdict">
            {t('assessment.checkScore', {
              correct: grade.correctChecks,
              total: grade.totalChecks,
              needed,
            })}
          </p>
          <p>
            {t(
              !enough
                ? 'assessment.checkMore'
                : grade.missed.length === 0
                  ? 'assessment.checkAll'
                  : 'assessment.checkEnough',
            )}
          </p>
        </div>
      )}

      {showBlanks && otherBlanks.length > 0 && (
        <div className="blank-list" role="alert">
          <p>{t('assessment.blanksOne')}</p>
          <ul>
            {otherBlanks.map((blank) => (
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

      <div className="row-gap exercise-actions">
        <button type="button" className={enough ? 'button button-ghost' : 'button'} onClick={check}>
          {t('assessment.check')}
        </button>
        {enough && (
          <button type="button" className="button" onClick={finish}>
            {submitLabel}
          </button>
        )}
        <span className="section-count mono" role="status">
          {saveState === 'none'
            ? ''
            : saveState === 'toolong'
              ? t('assessment.draftTooLong')
              : t(saveState === 'saved' ? 'exercise.saved' : 'exercise.saving')}
        </span>
      </div>
    </section>
  );
}
