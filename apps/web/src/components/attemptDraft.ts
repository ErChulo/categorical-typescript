/**
 * The unsent answers of one open attempt, as the text of one draft. The draft holds only what the
 * learner typed: no grade, no score and no accepted answer. `key` names the attempt, so a draft
 * from an earlier attempt never fills a new form. Before ADR 0031 a failed
 * attempt left a draft with the key `afterAttempt`, and the form still reads it.
 */

import { FACT_ANSWER_MAX_LENGTH, MAX_CAPSTONE_PROJECT_LENGTH, MAX_EVIDENCE_LENGTH } from '@ct/course-core';

export interface AttemptDraft {
  readonly key: string;
  readonly answers: Readonly<Record<string, string>>;
  readonly evidence: readonly string[];
  /** Questions where the learner compared the answers and said that they mean the same. */
  readonly confirmed?: readonly string[] | undefined;
}

/** The key of the draft that a failed attempt leaves for the attempt after it. */
export const afterAttempt = (at: string): string => `after/${at}`;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** The stored text, or null when it is longer than the draft store accepts. */
export function writeAttemptDraft(draft: AttemptDraft): string | null {
  const text = JSON.stringify(draft);
  return text.length > MAX_CAPSTONE_PROJECT_LENGTH ? null : text;
}

/** Read a stored draft for this attempt. Any other text gives null and an empty form. */
export function readAttemptDraft(
  text: string | undefined,
  keys: readonly string[],
  partCount: number,
): AttemptDraft | null {
  if (text === undefined) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(raw) || typeof raw['key'] !== 'string') return null;
  const key = raw['key'];
  if (!keys.includes(key)) return null;
  const { answers, evidence, confirmed } = raw;
  if (!isRecord(answers) || !Array.isArray(evidence) || evidence.length !== partCount) return null;
  return {
    key,
    answers: Object.fromEntries(
      Object.entries(answers)
        .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
        .map(([id, value]) => [id, value.slice(0, FACT_ANSWER_MAX_LENGTH)]),
    ),
    evidence: evidence.map((value: unknown) =>
      typeof value === 'string' ? value.slice(0, MAX_EVIDENCE_LENGTH) : '',
    ),
    confirmed: Array.isArray(confirmed)
      ? confirmed.filter((id): id is string => typeof id === 'string')
      : [],
  };
}
