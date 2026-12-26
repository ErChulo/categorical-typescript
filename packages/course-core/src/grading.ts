/**
 * Assessment grading, pure.
 *
 * ADR 0031 fixes the rule: five equal parts of 20 points and a pass mark of 80 of 100, which is
 * 8 of 10 answers. The learner corrects the answers in the form without a limit, so the app stores
 * an attempt only when it passes. The written explanation is optional.
 *
 * A record can hold attempts from the earlier rule: a pass mark of 90, no critical error, no blank
 * explanation and at most three attempts. Such an attempt has no `missed` list, and it keeps the
 * status that the earlier rule gave it.
 *
 * This module holds those rules and nothing else: no storage, no clock, no UI. The caller passes
 * the attempt time as an ISO string.
 *
 * A module becomes PASSED only through `markModulePassed` in `progress.ts`, and only when every
 * authored lesson is complete and a graded attempt passed.
 */

export const GRADING_THRESHOLD = 80;
/** The pass mark of attempts from before ADR 0031. */
export const EARLIER_THRESHOLD = 90;
export const ASSESSMENT_PARTS = 5;
export const POINTS_PER_PART = 20;
export const MAX_SCORE = ASSESSMENT_PARTS * POINTS_PER_PART;

/**
 * Caps on the text an attempt may carry. Three attempts of five parts at this cap stay well
 * under the 1 MB record limit, so a record the engine accepts always loads again.
 */
export const MAX_EVIDENCE_LENGTH = 2000;
export const MAX_CRITICAL_ERROR_LENGTH = 500;

/** The attempts of the earlier rule, and one place more for the attempt that passes. */
export const EARLIER_ATTEMPTS = 3;
export const VARIANTS = [1, 2, 3, 4] as const;
export type Variant = (typeof VARIANTS)[number];

export const MAX_ATTEMPTS = VARIANTS.length;

export interface PartScore {
  /** Stable id of the part, for example `syntax`. The caller names the parts. */
  readonly part: string;
  /** Whole points, 0 to 20. */
  readonly points: number;
  /** The answer, derivation or observation that justifies the points. Never empty. */
  readonly evidence: string;
}

export interface AttemptInput {
  readonly assessmentId: string;
  readonly at: string;
  readonly variant: Variant;
  readonly hintsUsed: number;
  readonly scores: readonly PartScore[];
  /** Wrong answers in an attempt of the earlier rule. Always empty in a new attempt. */
  readonly criticalErrors: readonly string[];
  /** Ids of the questions that are not correct. Its presence selects the rule of ADR 0031. */
  readonly missed?: readonly string[] | undefined;
  /** Ids of the questions that the learner compared and confirmed. */
  readonly confirmed?: readonly string[] | undefined;
}

export type GradingStatus = 'PASSED' | 'BELOW_THRESHOLD' | 'CRITICAL_ERROR' | 'MISSING_EVIDENCE';

export interface Attempt {
  readonly assessmentId: string;
  readonly at: string;
  readonly variant: Variant;
  readonly hintsUsed: number;
  readonly scores: readonly PartScore[];
  readonly criticalErrors: readonly string[];
  readonly missed?: readonly string[] | undefined;
  readonly confirmed?: readonly string[] | undefined;
  readonly score: number;
  readonly maxScore: number;
  readonly status: GradingStatus;
  readonly passed: boolean;
  /** Human-readable reasons, in English. The UI translates them. */
  readonly reasons: readonly string[];
}

export type GradeOutcome =
  | { readonly ok: true; readonly attempt: Attempt }
  | { readonly ok: false; readonly error: string };

const blank = (value: string): boolean => value.trim() === '';

function validateInput(input: AttemptInput): string | null {
  if (blank(input.assessmentId)) return 'The attempt needs an assessment id.';
  if (!Number.isFinite(Date.parse(input.at))) return 'The attempt needs a valid ISO date.';
  if (!VARIANTS.includes(input.variant)) return `The variant must be 1 to ${MAX_ATTEMPTS}.`;
  if (!Number.isInteger(input.hintsUsed) || input.hintsUsed < 0) {
    return 'The hint count must be a whole number of 0 or more.';
  }
  if (input.scores.length !== ASSESSMENT_PARTS) {
    return `The assessment has ${ASSESSMENT_PARTS} parts; this attempt scores ${input.scores.length}.`;
  }

  const parts = new Set<string>();
  for (const score of input.scores) {
    if (blank(score.part)) return 'Every part needs an id.';
    if (parts.has(score.part)) return `Part ${score.part} is scored twice.`;
    parts.add(score.part);
    if (!Number.isInteger(score.points) || score.points < 0 || score.points > POINTS_PER_PART) {
      return `Part ${score.part} must score a whole number from 0 to ${POINTS_PER_PART}.`;
    }
    if (score.evidence.length > MAX_EVIDENCE_LENGTH) {
      return `Part ${score.part} has more than ${MAX_EVIDENCE_LENGTH} characters of evidence.`;
    }
  }

  if (new Set(input.criticalErrors).size !== input.criticalErrors.length) {
    return 'A critical error is listed twice.';
  }
  if (
    input.criticalErrors.some(
      (error) => error.trim() === '' || error.length > MAX_CRITICAL_ERROR_LENGTH,
    )
  ) {
    return `A critical error must be 1 to ${MAX_CRITICAL_ERROR_LENGTH} characters.`;
  }
  if (input.missed !== undefined && input.criticalErrors.length > 0) {
    return 'A new attempt lists missed questions, not critical errors.';
  }
  if (input.missed === undefined && input.confirmed !== undefined) {
    return 'An attempt with confirmed questions also needs its missed questions.';
  }
  const listed = [...(input.missed ?? []), ...(input.confirmed ?? [])];
  if (new Set(listed).size !== listed.length) {
    return 'A question is listed twice as missed or confirmed.';
  }
  return null;
}

/**
 * Grade one attempt. A new attempt needs only its score.
 *
 * For an attempt of the earlier rule the order matters: missing evidence is reported before the
 * score, and a critical error beats a high score.
 */
export function gradeAttempt(input: AttemptInput): GradeOutcome {
  const error = validateInput(input);
  if (error !== null) return { ok: false, error };

  const score = input.scores.reduce((sum, part) => sum + part.points, 0);
  const earlier = input.missed === undefined;
  const threshold = earlier ? EARLIER_THRESHOLD : GRADING_THRESHOLD;
  const missing = earlier
    ? input.scores.filter((part) => blank(part.evidence)).map((part) => part.part)
    : [];
  const reasons: string[] = [];

  let status: GradingStatus;
  if (missing.length > 0) {
    status = 'MISSING_EVIDENCE';
    reasons.push(`No evidence for: ${missing.join(', ')}. A missing answer is not a pass.`);
  } else if (input.criticalErrors.length > 0) {
    status = 'CRITICAL_ERROR';
    reasons.push(`A critical error blocks the pass: ${input.criticalErrors.join('; ')}.`);
  } else if (score >= threshold) {
    status = 'PASSED';
    reasons.push(`Score ${score} of ${MAX_SCORE} meets the pass mark of ${threshold}.`);
  } else {
    status = 'BELOW_THRESHOLD';
    reasons.push(`Score ${score} of ${MAX_SCORE} is below the pass mark of ${threshold}.`);
  }

  if (input.hintsUsed > 0) reasons.push(`The attempt used ${input.hintsUsed} hint(s).`);

  return {
    ok: true,
    attempt: {
      assessmentId: input.assessmentId,
      at: input.at,
      variant: input.variant,
      hintsUsed: input.hintsUsed,
      scores: input.scores,
      criticalErrors: input.criticalErrors,
      ...(input.missed === undefined ? {} : { missed: input.missed, confirmed: input.confirmed ?? [] }),
      score,
      maxScore: MAX_SCORE,
      status,
      passed: status === 'PASSED',
      reasons,
    },
  };
}

/** Why the history blocks a new attempt, or null when it does not. */
function retryBlock(previous: readonly Attempt[]): string | null {
  if (previous.some((attempt) => attempt.passed)) {
    return 'This assessment already passed; no further attempt is needed.';
  }
  if (previous.length >= MAX_ATTEMPTS) {
    return `No attempts left; the limit is ${MAX_ATTEMPTS}.`;
  }
  return null;
}

/**
 * Grade and append one attempt to the history. Refuses a reused variant, any attempt after a pass
 * and a new attempt that does not pass: the learner corrects the form, and nothing is used up.
 */
export function recordAttempt(
  input: AttemptInput,
  previous: readonly Attempt[],
): GradeOutcome {
  const block = retryBlock(previous);
  if (block !== null) return { ok: false, error: block };
  if (previous.some((attempt) => attempt.variant === input.variant)) {
    return { ok: false, error: `Variant ${input.variant} was already used.` };
  }
  const graded = gradeAttempt(input);
  if (graded.ok && input.missed !== undefined && !graded.attempt.passed) {
    return {
      ok: false,
      error: `The score is ${graded.attempt.score} of ${MAX_SCORE}. Correct more answers to reach ${GRADING_THRESHOLD}.`,
    };
  }
  return graded;
}

/** The next unused variant, or null when the history is full or already passed. */
export function nextVariant(previous: readonly Attempt[]): Variant | null {
  if (retryBlock(previous) !== null) return null;
  return VARIANTS.find((variant) => !previous.some((attempt) => attempt.variant === variant)) ?? null;
}

export interface AttemptSummary {
  readonly attempts: number;
  readonly passed: boolean;
  readonly bestScore: number;
  readonly hintsUsed: number;
  readonly lastStatus: GradingStatus | null;
}

export function summarizeAttempts(previous: readonly Attempt[]): AttemptSummary {
  return {
    attempts: previous.length,
    passed: previous.some((attempt) => attempt.passed),
    bestScore: previous.reduce((best, attempt) => Math.max(best, attempt.score), 0),
    hintsUsed: previous.reduce((total, attempt) => total + attempt.hintsUsed, 0),
    lastStatus: previous.at(-1)?.status ?? null,
  };
}
