import { useState } from 'react';
import { FACT_ANSWER_MAX_LENGTH, type AnswerResult, type AssessmentCheck } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { InlineText } from './InlineText.tsx';

export interface QuestionFieldProps {
  readonly id: string;
  readonly check: AssessmentCheck;
  readonly value: string;
  /** The result of the last check, or null when the learner has written since then. */
  readonly result: AnswerResult | null;
  readonly confirmed: boolean;
  readonly onChange: (value: string) => void;
  readonly onConfirm: (same: boolean) => void;
}

/** The accepted answer as the learner reads it. */
export function ExpectedAnswer({ check }: { check: AssessmentCheck }) {
  const { t, pick } = useI18n();
  const option = check.options?.find((item) => item.value === check.answers[0]);
  return (
    <>
      <p>
        {t('question.expected')}{' '}
        {option === undefined ? <code>{check.answers[0]}</code> : <InlineText text={pick(option.text)} />}
      </p>
      {check.why !== undefined && (
        <p>
          <InlineText text={pick(check.why)} />
        </p>
      )}
    </>
  );
}

/**
 * One question of an assessment and what the page says about its answer (ADR 0031).
 *
 * A clear mistake gives a hint. When the page cannot judge the text, the learner can open the
 * accepted answer and decide if the two mean the same.
 */
export function QuestionField({
  id,
  check,
  value,
  result,
  confirmed,
  onChange,
  onConfirm,
}: QuestionFieldProps) {
  const { t, pick } = useI18n();
  /** The text for which the learner opened the accepted answer. */
  const [comparedText, setComparedText] = useState<string | null>(null);
  const comparing = result === 'unsure' && !confirmed && comparedText === value;
  const correct = result === 'match' || confirmed;
  const described = result === null ? undefined : `${id}-feedback`;

  const input =
    check.options === undefined ? (
      <label className="form-field">
        <span>
          <InlineText text={pick(check.prompt)} />
        </span>
        <input
          id={id}
          className="input fact-check-input"
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={FACT_ANSWER_MAX_LENGTH}
          aria-describedby={described}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    ) : (
      <fieldset className="question-options" aria-describedby={described}>
        <legend>
          <InlineText text={pick(check.prompt)} />
        </legend>
        {check.options.map((option, index) => (
          <label className="rubric-check" key={option.value}>
            <input
              id={index === 0 ? id : undefined}
              type="radio"
              name={id}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>
              <InlineText text={pick(option.text)} />
            </span>
          </label>
        ))}
      </fieldset>
    );

  return (
    <div className="question">
      {input}
      {result !== null && (
        <div
          id={described}
          className={`question-feedback ${correct ? 'question-right' : 'question-open'}`}
        >
          {result === 'match' && (
            <>
              <p className="question-verdict">{t('question.match')}</p>
              {check.why !== undefined && (
                <p>
                  <InlineText text={pick(check.why)} />
                </p>
              )}
            </>
          )}
          {result === 'blank' && <p className="question-verdict">{t('question.blank')}</p>}
          {confirmed && (
            <>
              <p className="question-verdict">{t('question.confirmed')}</p>
              <button type="button" className="button button-ghost" onClick={() => onConfirm(false)}>
                {t('question.undo')}
              </button>
            </>
          )}
          {(result === 'wrong' || (result === 'unsure' && !confirmed)) && (
            <>
              <p className="question-verdict">
                {t(result === 'wrong' ? 'question.wrong' : 'question.unsure')}
              </p>
              {!comparing && (
                <p>
                  {check.hint === undefined ? (
                    t('question.genericHint')
                  ) : (
                    <InlineText text={pick(check.hint)} />
                  )}
                </p>
              )}
            </>
          )}
          {result === 'unsure' && !confirmed && !comparing && (
            <button
              type="button"
              className="button button-ghost"
              onClick={() => setComparedText(value)}
            >
              {t('question.compare')}
            </button>
          )}
          {comparing && (
            <>
              <p>
                {t('assessment.yourAnswer')} <code>{value.trim()}</code>
              </p>
              <ExpectedAnswer check={check} />
              <p>{t('question.sameAsk')}</p>
              <div className="row-gap">
                <button type="button" className="button" onClick={() => onConfirm(true)}>
                  {t('question.same')}
                </button>
                <button
                  type="button"
                  className="button button-ghost"
                  onClick={() => onChange('')}
                >
                  {t('question.different')}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
