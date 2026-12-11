// @ts-check
/**
 * Version claims in current-state documents. Pure: text in, claims out.
 *
 * A gate row once said TypeScript 5.9.3 while the tree pinned 7.0.2. A reviewer found it late, so
 * this module reads the forms a current-state document uses to state a version:
 * - the pin: `typescript: "7.0.2"`, `"typescript": "7.0.2"`, `typescript@7.0.2`;
 * - prose: `TypeScript 7.0.2`;
 * - a table cell: `| TypeScript | 7.0.2 |`;
 * - the lesson schema: `lesson schema v3`, `Document, version 3`, `lesson JSON (schema v3)`.
 *
 * It ignores history on purpose. A sentence such as "a real 5.9.3 to 7.0.2 upgrade ran" names no
 * keyword before the number, so it is not a claim about the current version. A two-part release
 * such as "TypeScript 7.1 is at release candidate" is not a full pin either. Scanning is the
 * caller's job: only current-state files go in, and history files stay out.
 */

/**
 * @typedef {'typescript' | 'lesson-schema'} ClaimKind
 */

/**
 * @typedef {object} VersionClaim
 * @property {number} line 1-based line number in the text.
 * @property {ClaimKind} kind
 * @property {string} found The version the line states.
 * @property {string} text The trimmed line.
 */

/**
 * @typedef {object} ExpectedVersions
 * @property {string} typescript
 * @property {string} lessonSchema
 */

/**
 * @typedef {object} VersionMismatch
 * @property {VersionClaim} claim
 * @property {string} expected
 */

/** TypeScript pin and prose forms, in the order a document is likely to use them. */
const TYPESCRIPT_PATTERNS = [
  /typescript:\s*"(\d+\.\d+\.\d+)"/i,
  /"typescript":\s*"(\d+\.\d+\.\d+)"/,
  /typescript@(\d+\.\d+\.\d+)/i,
  /\bTypeScript (\d+\.\d+\.\d+)\b/i,
  /\|\s*TypeScript\s*\|\s*(\d+\.\d+\.\d+)\s*\|/i,
];

/** Lesson schema forms. A bare `schema v1` can mean another record, so the prefix is required. */
const SCHEMA_PATTERNS = [
  /\blesson schema v(\d+)\b/i,
  /\blesson JSON \(schema v(\d+)\)/i,
  /\bDocument, version (\d+)\b/i,
];

/**
 * Collect every version claim in a text, one per pattern and line.
 * @param {string} text
 * @returns {VersionClaim[]}
 */
export function findVersionClaims(text) {
  /** @type {VersionClaim[]} */
  const claims = [];
  const lines = text.split(/\r?\n/);

  lines.forEach((raw, index) => {
    const line = index + 1;
    const trimmed = raw.trim();
    if (trimmed.length === 0) return;

    for (const pattern of TYPESCRIPT_PATTERNS) {
      const match = pattern.exec(trimmed);
      if (match?.[1]) claims.push({ line, kind: 'typescript', found: match[1], text: trimmed });
    }
    for (const pattern of SCHEMA_PATTERNS) {
      const match = pattern.exec(trimmed);
      if (match?.[1]) claims.push({ line, kind: 'lesson-schema', found: match[1], text: trimmed });
    }
  });

  return claims.sort((a, b) => a.line - b.line);
}

/**
 * Claims whose version differs from the expected value.
 * @param {readonly VersionClaim[]} claims
 * @param {ExpectedVersions} expected
 * @returns {VersionMismatch[]}
 */
export function findVersionMismatches(claims, expected) {
  /** @type {VersionMismatch[]} */
  const mismatches = [];
  for (const claim of claims) {
    const want = claim.kind === 'typescript' ? expected.typescript : expected.lessonSchema;
    if (claim.found !== want) mismatches.push({ claim, expected: want });
  }
  return mismatches;
}

/**
 * One report line per mismatch, in file order, so a maintainer sees the file, the line and both
 * versions without opening the document.
 * @param {string} file
 * @param {readonly VersionMismatch[]} mismatches
 * @returns {string[]}
 */
export function describeVersionMismatches(file, mismatches) {
  return mismatches.map(({ claim, expected }) => {
    const subject = claim.kind === 'typescript' ? 'TypeScript' : 'lesson schema';
    return `${file}:${claim.line}: ${subject} ${claim.found} disagrees with ${expected}`;
  });
}
