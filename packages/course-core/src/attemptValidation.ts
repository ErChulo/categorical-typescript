/**
 * Shared semantic validation for a stored graded attempt.
 *
 * Module attempts and capstone attempts use the same rules: identity, variant order and reuse,
 * time order, attempts after a pass, totals, regraded status, and the exact-answer shape of a
 * reviewed assessment. Pure: no storage, no clock.
 */

import { RUBRIC_POINTS, partPoints, type AssessmentCheck } from './assessment.ts';
import { EARLIER_ATTEMPTS, MAX_SCORE, gradeAttempt, type Attempt } from './grading.ts';

export interface AttemptAssessment {
  readonly status: 'draft' | 'reviewed' | 'blocked';
  readonly parts: readonly {
    readonly id: string;
    readonly checks: readonly AssessmentCheck[];
  }[];
}

export const validDate = (value: string): boolean => Number.isFinite(Date.parse(value));
export const blank = (value: string): boolean => value.trim() === '';

const sameStrings = (left: readonly string[], right: readonly string[]): boolean =>
  left.length === right.length && left.every((value, index) => value === right[index]);

const reviewedErrorPattern =
  /^Part ([a-z][a-z0-9]*(?:-[a-z0-9]+)*), check ([a-z][a-z0-9]*(?:-[a-z0-9]+)*): (?:no answer|wrong answer)\.$/;

/** The rule of ADR 0031: the points follow from the missed questions, and the attempt passed. */
function newAttemptProblems(
  at: string,
  attempt: Attempt,
  assessment: AttemptAssessment,
  problems: string[],
): void {
  const missed = new Set(attempt.missed);
  const known = new Set(assessment.parts.flatMap((part) => part.checks.map((check) => check.id)));
  for (const id of [...missed, ...(attempt.confirmed ?? [])]) {
    if (!known.has(id)) problems.push(`${at} names unknown question ${id}.`);
  }
  for (const part of assessment.parts) {
    const correct = part.checks.filter((check) => !missed.has(check.id)).length;
    const stored = attempt.scores.find((score) => score.part === part.id);
    if (stored !== undefined && stored.points !== partPoints(correct, part.checks.length)) {
      problems.push(`${at} scores part ${part.id} at ${stored.points}, but its questions differ.`);
    }
  }
  if (!attempt.passed) problems.push(`${at} did not pass, so the app does not store it.`);
}

export type AttemptOwner = 'module' | 'capstone';

/**
 * Add every semantic problem in one attempt. For a reviewed assessment this also checks that
 * the attempt uses that assessment's five parts and exact-answer error lines in order.
 */
export function attemptProblems(
  ownerId: string,
  attempt: Attempt,
  index: number,
  assessment: AttemptAssessment | undefined,
  problems: string[],
  owner: AttemptOwner = 'module',
): void {
  const at = `${ownerId}.attempts.${index}`;
  if (attempt.assessmentId !== ownerId) {
    problems.push(`${at} belongs to ${attempt.assessmentId}, not ${ownerId}.`);
  }
  if (attempt.variant !== index + 1) {
    problems.push(`${at} has variant ${attempt.variant}, not ${index + 1}.`);
  }
  if (!validDate(attempt.at)) problems.push(`${at} has an invalid date.`);

  const partIds = new Set<string>();
  for (const score of attempt.scores) {
    if (partIds.has(score.part)) problems.push(`${at} scores part ${score.part} twice.`);
    partIds.add(score.part);
  }

  const total = attempt.scores.reduce((sum, part) => sum + part.points, 0);
  if (attempt.score !== total) {
    problems.push(`${at} has score ${attempt.score} but its parts total ${total}.`);
  }
  if (attempt.maxScore !== MAX_SCORE) {
    problems.push(`${at} has maxScore ${attempt.maxScore}, not ${MAX_SCORE}.`);
  }
  if (new Set(attempt.criticalErrors).size !== attempt.criticalErrors.length) {
    problems.push(`${at} lists a critical error twice.`);
  }
  if (attempt.criticalErrors.some((error) => blank(error))) {
    problems.push(`${at} has an empty critical error.`);
  }

  const graded = gradeAttempt({
    assessmentId: attempt.assessmentId,
    at: attempt.at,
    variant: attempt.variant,
    hintsUsed: attempt.hintsUsed,
    scores: attempt.scores,
    criticalErrors: attempt.criticalErrors,
    missed: attempt.missed,
    confirmed: attempt.confirmed,
  });
  if (!graded.ok) {
    problems.push(`${at} is not a valid graded attempt: ${graded.error}`);
  } else {
    const expected = graded.attempt;
    if (attempt.status !== expected.status) {
      problems.push(
        `${at} has status ${attempt.status}, but its evidence, errors and score give ${expected.status}.`,
      );
    }
    if (attempt.passed !== (expected.status === 'PASSED')) {
      problems.push(`${at} has passed=${String(attempt.passed)}, but its status is ${expected.status}.`);
    }
    if (!sameStrings(attempt.reasons, expected.reasons)) {
      problems.push(`${at} has reasons that do not match its graded outcome.`);
    }
  }

  if (assessment?.status !== 'reviewed') return;

  const expectedParts = assessment.parts.map((part) => part.id);
  if (
    partIds.size !== expectedParts.length ||
    expectedParts.some((partId) => !partIds.has(partId))
  ) {
    problems.push(
      `${at} does not score the five parts of the reviewed ${ownerId}${owner === 'capstone' ? ' capstone' : ''} assessment.`,
    );
  }
  if (attempt.missed !== undefined) {
    newAttemptProblems(at, attempt, assessment, problems);
    return;
  }
  if (index >= EARLIER_ATTEMPTS) problems.push(`${at} is one attempt too many for the earlier rule.`);
  if (attempt.scores.some((part) => part.points !== 0 && part.points !== RUBRIC_POINTS)) {
    problems.push(`${at} scores a reviewed part at a value other than 0 or ${RUBRIC_POINTS}.`);
  }
  const allFull = attempt.scores.every((part) => part.points === RUBRIC_POINTS);
  const hasZero = attempt.scores.some((part) => part.points === 0);
  const checkOrder = new Map<string, number>();
  const partChecks = new Map<string, Set<string>>();
  let order = 0;
  for (const part of assessment.parts) {
    partChecks.set(part.id, new Set(part.checks.map((check) => check.id)));
    for (const check of part.checks) {
      checkOrder.set(`${part.id}\u0000${check.id}`, order);
      order += 1;
    }
  }
  const checkCount = order;
  const seenErrors = new Set<string>();
  const errorCounts = new Map<string, number>();
  let lastOrder = -1;
  let orderReported = false;
  for (const error of attempt.criticalErrors) {
    const match = reviewedErrorPattern.exec(error);
    if (match === null) {
      problems.push(`${at} lists a critical error that is not a reviewed check message: ${error}`);
      continue;
    }
    const partId = match[1]!;
    const checkId = match[2]!;
    if (!partChecks.get(partId)?.has(checkId)) {
      problems.push(`${at} lists a critical error for unknown check ${partId}/${checkId}.`);
      continue;
    }
    const key = `${partId}\u0000${checkId}`;
    if (seenErrors.has(key)) {
      problems.push(`${at} lists check ${partId}/${checkId} as a critical error twice.`);
      continue;
    }
    seenErrors.add(key);
    const currentOrder = checkOrder.get(key) ?? -1;
    if (currentOrder <= lastOrder) {
      if (!orderReported) {
        problems.push(`${at} lists critical errors out of assessment order.`);
        orderReported = true;
      }
    } else {
      lastOrder = currentOrder;
    }
    errorCounts.set(partId, (errorCounts.get(partId) ?? 0) + 1);
  }
  if (allFull && attempt.criticalErrors.length > 0) {
    problems.push(`${at} scores every part full but lists a critical error.`);
  }
  if (hasZero && attempt.criticalErrors.length === 0) {
    problems.push(`${at} has a zero-point part but lists no critical error.`);
  }
  if (attempt.criticalErrors.length > checkCount) {
    problems.push(`${at} lists more critical errors than the assessment has exact checks.`);
  }
  for (const score of attempt.scores) {
    const count = errorCounts.get(score.part) ?? 0;
    if (!allFull && score.points === RUBRIC_POINTS && count > 0) {
      problems.push(`${at} scores part ${score.part} full but lists a critical error for it.`);
    }
    if (attempt.criticalErrors.length > 0 && score.points === 0 && count === 0) {
      problems.push(`${at} has a zero-point part ${score.part} but no critical error for it.`);
    }
  }
}

/**
 * Check one stored history in order: attempt shape, unique variants, time order and no attempt
 * after a pass. Module and capstone histories share these rules and messages.
 */
export function attemptHistoryProblems(
  ownerId: string,
  attempts: readonly Attempt[],
  assessment: AttemptAssessment | undefined,
  problems: string[],
  owner: AttemptOwner = 'module',
): void {
  const ownerLabel = owner === 'capstone' ? `Capstone ${ownerId}` : ownerId;
  const variants = new Set<number>();
  let passedSeen = false;
  let previousAt: number | null = null;
  for (const [index, attempt] of attempts.entries()) {
    attemptProblems(ownerId, attempt, index, assessment, problems, owner);
    if (variants.has(attempt.variant)) {
      problems.push(`${ownerLabel} uses variant ${attempt.variant} more than once.`);
    }
    variants.add(attempt.variant);
    if (validDate(attempt.at)) {
      const time = Date.parse(attempt.at);
      if (previousAt !== null && time < previousAt) {
        problems.push(`${ownerLabel} stores its attempts out of time order.`);
      }
      previousAt = time;
    }
    if (passedSeen) problems.push(`${ownerLabel} stores an attempt after a passing attempt.`);
    if (attempt.passed) passedSeen = true;
  }
}
