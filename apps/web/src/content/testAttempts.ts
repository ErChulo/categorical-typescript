import {
  COURSE_REVISION,
  createEmptyRecord,
  gradeAttempt,
  serializeProgress,
  type Attempt,
  type ProgressRecord,
} from '@ct/course-core';
import { earlierGrade } from '@ct/course-core/earlier-grade';
import { getAssessment } from './index.ts';

/**
 * A learner from revision 2026.1, where M13 had no prerequisite. The migration waives the new
 * M13 prerequisite for such a learner, so a test can work on M13 without twelve earlier passes.
 */
export function pilotLearner(record: ProgressRecord): ProgressRecord {
  return { ...record, waivedPrerequisites: ['M13'] };
}

/** The stored text of a pilot learner with no work yet. */
export function pilotLearnerText(at: string, language: 'en' | 'es' = 'en'): string {
  return serializeProgress(
    pilotLearner(createEmptyRecord(COURSE_REVISION, at, language, 'light')),
  );
}

/**
 * A stored attempt for the real assessment of a module, for tests only.
 * The first `wrongParts` parts get wrong answers, so the score is 20 x (5 - wrongParts).
 */
export function moduleAttemptForTest(
  moduleId: string,
  at: string,
  { wrongParts = 0, variant = 1 as 1 | 2 | 3, evidence = 'Work shown.' } = {},
): Attempt {
  const assessment = getAssessment(moduleId);
  if (assessment === undefined) throw new Error(`the ${moduleId} assessment must exist`);
  const answers = Object.fromEntries(
    assessment.parts.flatMap((part, index) =>
      part.checks.map((check) => [check.id, index < wrongParts ? '' : (check.answers[0] ?? '')]),
    ),
  );
  const grade = earlierGrade(assessment.parts, answers);
  const result = gradeAttempt({
    assessmentId: moduleId,
    at,
    variant,
    hintsUsed: 0,
    scores: assessment.parts.map((part, index) => ({
      part: part.id,
      points: grade.scores[index]?.points ?? 0,
      evidence,
    })),
    criticalErrors: grade.criticalErrors,
  });
  if (!result.ok) throw new Error(result.error);
  return result.attempt;
}
