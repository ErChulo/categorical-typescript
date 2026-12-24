import {
  COURSE_MODULES,
  PHASE_OUTCOMES,
  PHASE_TITLES,
  courseProgress,
  type PhaseId,
  type ProgressRecord,
} from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { InlineText } from './InlineText.tsx';

const PHASES = Object.keys(PHASE_TITLES) as PhaseId[];

export interface PhaseStep {
  readonly phase: PhaseId;
  readonly passed: number;
  readonly total: number;
}

export const phaseSteps = (record: ProgressRecord): readonly PhaseStep[] =>
  PHASES.map((phase) => {
    const { passed, total } = courseProgress(
      record,
      COURSE_MODULES.filter((module) => module.phase === phase),
    );
    return { phase, passed, total };
  });

/**
 * The phases that already compose. An arrow composes only with the arrow that ends where it
 * starts, so the path stops at the first phase that is not complete.
 */
export function composedPhases(steps: readonly PhaseStep[]): readonly PhaseId[] {
  const open = steps.findIndex((step) => step.total === 0 || step.passed < step.total);
  return (open === -1 ? steps : steps.slice(0, open)).map((step) => step.phase);
}

/**
 * The course as the thing that it teaches: each phase is one arrow, and a finished phase composes
 * with the phases before it. It has no motion and stores nothing.
 */
export function CoursePath({ record }: { record: ProgressRecord }) {
  const { t, pick } = useI18n();
  const steps = phaseSteps(record);
  const composed = composedPhases(steps);
  const first = steps[0];
  const last = composed.at(-1);
  const path = [...composed].reverse().join(' ∘ ');

  return (
    <div className="course-path">
      <ol className="course-path-arrows">
        {steps.map(({ phase, passed, total }) => (
          <li key={phase} className={total > 0 && passed === total ? 'is-complete' : undefined}>
            <span className="sr-only">
              {t('path.phase', { title: pick(PHASE_TITLES[phase]), passed, total })}
            </span>
            <span className="course-path-line" aria-hidden="true">
              <span style={{ width: `${total === 0 ? 0 : (passed / total) * 100}%` }} />
            </span>
            <span className="course-path-label" aria-hidden="true">
              <strong>{phase}</strong>{' '}
              <span className="mono">
                {passed}/{total}
              </span>
              <span className="course-path-title">
                {pick(PHASE_TITLES[phase]).replace(/^.*?: /, '')}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p>
        {last === undefined ? (
          steps.every((step) => step.passed === 0) || first === undefined ? (
            t('path.identity')
          ) : (
            t('path.partial', { phase: first.phase, left: first.total - first.passed })
          )
        ) : (
          <>
            <InlineText
              text={t(
                composed.length === 1
                  ? 'path.one'
                  : composed.length === steps.length
                    ? 'path.all'
                    : 'path.composite',
                { path, first: composed[0] ?? '', last },
              )}
            />{' '}
            {pick(PHASE_OUTCOMES[last])}
          </>
        )}
      </p>
    </div>
  );
}
