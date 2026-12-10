/**
 * Assessment grading, pure.
 *
 * The owner specification (§9) fixes the numbers: a pass mark of 90 out of 100, five equal
 * parts of 20 points, no critical error, and no pass without evidence. R-B04 adds three retry
 * variants per exercise. This module holds those rules and nothing else: no storage, no clock,
 * no UI. The caller passes the attempt time as an ISO string.
 *
 * A module becomes PASSED only through `markModulePassed` in `progress.ts`, and only when every
 * authored lesson is complete and a graded attempt passed.
 */

export const GRADING_THRESHOLD = 90;
export const ASSESSMENT_PARTS = 5;
export const POINTS_PER_PART = 20;
export const MAX_SCORE = ASSESSMENT_PARTS * POINTS_PER_PART;

/**
 * Caps on the text an attempt may carry. Three attempts of five parts at this cap stay well
 * under the 256 kB record limit, so a record the engine accepts always loads again.
 */
export const MAX_EVIDENCE_LENGTH = 2000;
export const MAX_CRITICAL_ERROR_LENGTH = 500;

/** Three retry variants, in order. R-B04. */
export const VARIANTS = [1, 2, 3] as const;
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
  readonly criticalErrors: readonly string[];
}

export type GradingStatus = 'PASSED' | 'BELOW_THRESHOLD' | 'CRITICAL_ERROR' | 'MISSING_EVIDENCE';

export interface Attempt {
  readonly assessmentId: string;
  readonly at: string;
  readonly variant: Variant;
  readonly hintsUsed: number;
  readonly scores: readonly PartScore[];
  readonly criticalErrors: readonly string[];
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
  if (!VARIANTS.includes(input.variant)) return 'The variant must be 1, 2 or 3.';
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
  return null;
}

/**
 * Grade one attempt.
 *
 * The order matters: missing evidence is reported before the score, and a critical error beats
 * a high score. Nothing reaches PASSED with a blank evidence field or a critical error.
 */
export function gradeAttempt(input: AttemptInput): GradeOutcome {
  const error = validateInput(input);
  if (error !== null) return { ok: false, error };

  const score = input.scores.reduce((sum, part) => sum + part.points, 0);
  const missing = input.scores.filter((part) => blank(part.evidence)).map((part) => part.part);
  const reasons: string[] = [];

  let status: GradingStatus;
  if (missing.length > 0) {
    status = 'MISSING_EVIDENCE';
    reasons.push(`No evidence for: ${missing.join(', ')}. A missing answer is not a pass.`);
  } else if (input.criticalErrors.length > 0) {
    status = 'CRITICAL_ERROR';
    reasons.push(`A critical error blocks the pass: ${input.criticalErrors.join('; ')}.`);
  } else if (score >= GRADING_THRESHOLD) {
    status = 'PASSED';
    reasons.push(`Score ${score} of ${MAX_SCORE} meets the pass mark of ${GRADING_THRESHOLD}.`);
  } else {
    status = 'BELOW_THRESHOLD';
    reasons.push(`Score ${score} of ${MAX_SCORE} is below the pass mark of ${GRADING_THRESHOLD}.`);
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
 * Grade and append one attempt to the history. Refuses a fourth attempt, a reused variant, and
 * any attempt after a pass.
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
  return gradeAttempt(input);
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
