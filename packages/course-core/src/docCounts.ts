/**
 * Count claims in current-state documents.
 *
 * A claim is one number in one document sentence, tied to one fact that comes from the tree. The
 * helper is pure: the caller reads the files, computes the facts and supplies the claim list.
 * White space is normalised before matching, so a line break inside a sentence does not hide a
 * claim. A number may be written as digits or as an English word.
 */

export type DocCountFacts = Readonly<Record<string, number>>;

export interface DocCountClaim {
  /** Repository-relative path of the document that holds the claim. */
  readonly file: string;
  /** Short name for the failure message, such as "source records". */
  readonly label: string;
  /** A regular expression with a capture group around the number. */
  readonly pattern: RegExp;
  /** Which capture group holds the number. Default 1. */
  readonly group?: number;
  /** Key in the facts object that gives the expected value. */
  readonly fact: string;
}

export interface DocCountMatch {
  readonly value: number;
  readonly excerpt: string;
}

export interface DocCountReport {
  readonly checked: number;
  readonly failures: readonly string[];
}

const NUMBER_WORDS: Readonly<Record<string, number>> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

/** Read "40", "eight" or "thirty-nine" as a number. Return null for anything else. */
export function parseCountToken(token: string): number | null {
  const text = token.trim().toLowerCase();
  if (/^\d+$/.test(text)) return Number(text);
  const direct = NUMBER_WORDS[text];
  if (direct !== undefined) return direct;
  const compound = /^([a-z]+)[ -]([a-z]+)$/.exec(text);
  if (compound === null) return null;
  const tens = NUMBER_WORDS[compound[1] ?? ''];
  const ones = NUMBER_WORDS[compound[2] ?? ''];
  if (tens === undefined || ones === undefined) return null;
  if (tens < 20 || tens % 10 !== 0 || ones >= 10) return null;
  return tens + ones;
}

/** Collapse every run of white space, so a claim can cross a line break. */
export function normalizeDocText(text: string): string {
  return text.replace(/\s+/g, ' ');
}

/**
 * Find every match of a claim pattern. Every occurrence is checked, so a repeated global count
 * cannot hide behind one correct copy. A match whose token is not a number is skipped; if no
 * numeric match remains, the claim reports that it found no count.
 */
export function findCountClaims(text: string, pattern: RegExp, group = 1): DocCountMatch[] {
  const normalized = normalizeDocText(text);
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`;
  const global = new RegExp(pattern.source, flags);
  const matches: DocCountMatch[] = [];
  let match: RegExpExecArray | null = global.exec(normalized);
  while (match !== null) {
    const token = match[group];
    const value = token === undefined ? null : parseCountToken(token);
    if (value !== null) {
      const index = match.index;
      const start = Math.max(0, index - 40);
      const end = Math.min(normalized.length, index + match[0].length + 40);
      matches.push({ value, excerpt: normalized.slice(start, end) });
    }
    match = global.exec(normalized);
  }
  return matches;
}

/** Find the first match of a claim pattern. Return null when it is absent or has no number. */
export function findCountClaim(
  text: string,
  pattern: RegExp,
  group = 1,
): DocCountMatch | null {
  return findCountClaims(text, pattern, group)[0] ?? null;
}

/**
 * Compare every claim with its fact. A claim that is absent is a failure too: a rewritten
 * sentence must update the claim list instead of silently dropping the check.
 */
export function checkDocCountClaims(
  docs: ReadonlyMap<string, string>,
  facts: DocCountFacts,
  claims: readonly DocCountClaim[],
): DocCountReport {
  const failures: string[] = [];
  let checked = 0;

  for (const claim of claims) {
    const text = docs.get(claim.file);
    if (text === undefined) {
      failures.push(`${claim.file}: listed for the check but not read`);
      continue;
    }
    const expected = facts[claim.fact];
    if (expected === undefined) {
      failures.push(`${claim.file}: "${claim.label}" names the unknown fact "${claim.fact}"`);
      continue;
    }
    const found = findCountClaims(text, claim.pattern, claim.group);
    if (found.length === 0) {
      failures.push(
        `${claim.file}: no "${claim.label}" count found; update the claim if the sentence moved`,
      );
      continue;
    }
    for (const match of found) {
      checked += 1;
      if (match.value !== expected) {
        failures.push(
          `${claim.file}: "${claim.label}" says ${match.value}, expected ${expected} (${claim.fact}): ...${match.excerpt}...`,
        );
      }
    }
  }

  return { checked, failures };
}
