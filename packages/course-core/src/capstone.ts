/**
 * The one core gate for capstone passes and capstone attempt history.
 *
 * A capstone pass is valid only when a reviewed capstone assessment exists, its prerequisites
 * are passed, a passing capstone attempt is stored in that capstone's history, the pass date
 * is not before the prerequisite passes or the passing attempt, and the evidence is non-blank
 * and within the schema limit. Import validation, the progress store and `markCapstonePassed`
 * all read this gate. Pure: no storage, no clock.
 */

import type { CapstoneAssessmentDefinition } from './assessment.ts';
import { attemptHistoryProblems, blank, validDate } from './attemptValidation.ts';
import { CAPSTONE_EVIDENCE_MAX, type Capstone } from './curriculum.ts';
import type { CapstoneProgress, ProgressRecord } from './progress.ts';

/** Prerequisite ids that are not passed yet, in declared order. */
export function capstoneMissingPrerequisites(
  record: ProgressRecord,
  capstone: Capstone,
): readonly string[] {
  return capstone.prerequisites.filter(
    (id) => record.modules[id]?.passedAt == null && record.capstones[id]?.passedAt == null,
  );
}

function prerequisitePassedAt(record: ProgressRecord, id: string): string | null {
  return record.modules[id]?.passedAt ?? record.capstones[id]?.passedAt ?? null;
}

export interface CapstoneGateOptions {
  /** A stored passing capstone attempt may wait for its evidence before `markCapstonePassed`. */
  readonly allowPendingPass?: boolean;
}

/**
 * Every problem in one stored capstone entry, in deterministic order. An unknown capstone id
 * is reported and stops the check. Callers share these exact rules and messages.
 */
export function capstoneGateProblems(
  record: ProgressRecord,
  capstoneId: string,
  progress: CapstoneProgress,
  definition: Capstone | undefined,
  assessment: CapstoneAssessmentDefinition | undefined,
  options: CapstoneGateOptions = {},
): string[] {
  const problems: string[] = [];
  if (definition === undefined) {
    problems.push(`Unknown capstone ${capstoneId}.`);
    return problems;
  }

  const missingPrerequisites = capstoneMissingPrerequisites(record, definition);

  attemptHistoryProblems(capstoneId, progress.attempts, assessment, problems, 'capstone');
  const passingAttempts = progress.attempts.filter(
    (attempt) => attempt.passed && attempt.assessmentId === capstoneId,
  );

  if (progress.attempts.length > 0 && assessment?.status !== 'reviewed') {
    problems.push(`Capstone ${capstoneId} has attempts but no reviewed capstone assessment.`);
  }
  if (progress.attempts.length > 0 && missingPrerequisites.length > 0) {
    problems.push(
      `Capstone ${capstoneId} has attempts while these prerequisites are not passed: ${missingPrerequisites.join(', ')}.`,
    );
  }
  for (const attempt of progress.attempts) {
    if (!validDate(attempt.at)) continue;
    for (const prerequisiteId of definition.prerequisites) {
      const prerequisiteAt = prerequisitePassedAt(record, prerequisiteId);
      if (
        prerequisiteAt !== null &&
        validDate(prerequisiteAt) &&
        Date.parse(attempt.at) < Date.parse(prerequisiteAt)
      ) {
        problems.push(
          `Capstone ${capstoneId} has an attempt before prerequisite ${prerequisiteId} passed.`,
        );
      }
    }
  }

  const passingAttempt = passingAttempts.at(-1) ?? null;

  if (progress.passedAt === null) {
    if (!blank(progress.evidence)) {
      problems.push(`Capstone ${capstoneId} has pass evidence without a pass.`);
    }
    if (
      options.allowPendingPass !== true &&
      assessment?.status === 'reviewed' &&
      passingAttempt !== null &&
      missingPrerequisites.length === 0
    ) {
      problems.push(`Capstone ${capstoneId} has a passing capstone attempt but no pass record.`);
    }
    return problems;
  }

  if (!validDate(progress.passedAt)) {
    problems.push(`Capstone ${capstoneId} has an invalid pass date.`);
  }
  if (missingPrerequisites.length > 0) {
    problems.push(
      `Capstone ${capstoneId} needs these prerequisites passed first: ${missingPrerequisites.join(', ')}.`,
    );
  }
  if (assessment?.status !== 'reviewed') {
    problems.push(`Capstone ${capstoneId} has no reviewed capstone assessment.`);
  }
  if (progress.evidence.length > CAPSTONE_EVIDENCE_MAX) {
    problems.push(
      `Capstone ${capstoneId} evidence has more than ${CAPSTONE_EVIDENCE_MAX} characters.`,
    );
  }
  if (blank(progress.evidence)) {
    problems.push(`Capstone ${capstoneId} has no evidence.`);
  }
  if (passingAttempt === null) {
    problems.push(`Capstone ${capstoneId} is marked passed without a passing capstone attempt.`);
  }

  if (validDate(progress.passedAt)) {
    const passedAt = Date.parse(progress.passedAt);
    if (validDate(record.createdAt) && passedAt < Date.parse(record.createdAt)) {
      problems.push(`Capstone ${capstoneId} was passed before the record was created.`);
    }
    for (const prerequisiteId of definition.prerequisites) {
      const prerequisiteAt = prerequisitePassedAt(record, prerequisiteId);
      if (
        prerequisiteAt !== null &&
        validDate(prerequisiteAt) &&
        passedAt < Date.parse(prerequisiteAt)
      ) {
        problems.push(`Capstone ${capstoneId} was passed before prerequisite ${prerequisiteId}.`);
      }
    }
  }

  if (
    passingAttempt !== null &&
    validDate(progress.passedAt) &&
    validDate(passingAttempt.at) &&
    Date.parse(progress.passedAt) < Date.parse(passingAttempt.at)
  ) {
    problems.push(
      `Capstone ${capstoneId} has a pass date before its passing capstone attempt.`,
    );
  }

  return problems;
}
