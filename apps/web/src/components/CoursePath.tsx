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

export interface PathArrow {
  readonly id: string;
  readonly title: string;
  /** The same facts in words, for a screen reader. */
  readonly spoken: string;
  readonly count?: string;
  /** The part that is complete, from 0 to 1. */
  readonly part: number;
  /** The learner completed this arrow a moment ago, so its line grows one time. */
  readonly fresh?: boolean;
}

/** Arrows in one line. A square marks each object between two arrows. */
export function PathArrows({ arrows }: { arrows: readonly PathArrow[] }) {
  return (
    <ol className="course-path-arrows">
      {arrows.map(({ id, title, spoken, count, part, fresh = false }) => (
        <li
          key={id}
          className={[part === 1 && 'is-complete', fresh && 'is-fresh'].filter(Boolean).join(' ') || undefined}
        >
          <span className="sr-only">{spoken}</span>
          <span className="course-path-line" aria-hidden="true">
            <span style={{ width: `${part * 100}%` }} />
          </span>
          <span className="course-path-label" aria-hidden="true">
            <strong>{id}</strong> {count !== undefined && <span className="mono">{count}</span>}
            <span className="course-path-title">{title}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/**
 * The course as the thing that it teaches: each phase is one arrow, and a finished phase composes
 * with the phases before it. Only a pass that the learner just made moves it. It stores nothing.
 */
export function CoursePath({
  record,
  grown,
}: {
  record: ProgressRecord;
  /** The phase that became longer a moment ago, after a pass. */
  grown?: PhaseId | undefined;
}) {
  const { t, pick } = useI18n();
  const steps = phaseSteps(record);
  const composed = composedPhases(steps);
  const first = steps[0];
  const last = composed.at(-1);
  const path = [...composed].reverse().join(' ∘ ');

  return (
    <div className="course-path">
      <PathArrows
        arrows={steps.map(({ phase, passed, total }) => ({
          id: phase,
          title: pick(PHASE_TITLES[phase]).replace(/^.*?: /, ''),
          spoken: t('path.phase', { title: pick(PHASE_TITLES[phase]), passed, total }),
          count: `${passed}/${total}`,
          part: total === 0 ? 0 : passed / total,
          fresh: phase === grown,
        }))}
      />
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
