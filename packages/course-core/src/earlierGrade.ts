/**
 * The grade of the rule before ADR 0031, for tests of stored records only.
 *
 * A part gave 20 points only when each answer was right, and each wrong answer was a critical
 * error. The app no longer makes such a grade, but it must still read the records that have one.
 */

import { RUBRIC_POINTS, gradeFactChecks, type GradedPart } from './assessment.ts';

export function earlierGrade(
  parts: readonly GradedPart[],
  responses: Readonly<Record<string, string>>,
): { readonly scores: readonly { readonly points: number }[]; readonly criticalErrors: string[] } {
  const results = gradeFactChecks(parts, responses);
  return {
    scores: parts.map((part) => ({
      points: results.every((item) => item.partId !== part.id || item.correct) ? RUBRIC_POINTS : 0,
    })),
    criticalErrors: results
      .filter((item) => !item.correct)
      .map(
        (item) =>
          `Part ${item.partId}, check ${item.checkId}: ${item.result === 'blank' ? 'no answer' : 'wrong answer'}.`,
      ),
  };
}
