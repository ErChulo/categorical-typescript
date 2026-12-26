const n=`# C03 — Larkspur participant data validation and reconciliation library (fictional)

Status: agent-written and agent-reviewed brief. No human expert reviewed it.

## Fictional-domain notice

Nothing in this project is real. The people, their numbers, both offices and all the rules are made up. They're **fictional course rules for Categorical TypeScript C03**, written on 2026-12-18. They aren't rules for payroll, privacy, taxes or running a pension plan. The annual units are invented too: they aren't money, pay, hours or contributions.

## Project brief

### Title

C03 — Larkspur participant data validation and reconciliation library (fictional)

### Situation

Two offices keep a list of the same people. Of course the lists don't agree. In one of them, an age is missing. In the other, somebody has typed \`lk-041\` with a space in front. Somebody appears twice. And about one person, the two offices tell completely different stories.

What would you do if you had to make one list out of them? You'd check each list on its own first. Then you'd put them side by side. And where they contradict each other, you wouldn't just pick one. You'd put a question mark there and ask somebody.

That's exactly what your library is going to do. It checks unknown data and reports everything that's wrong with it, in an order that you can rely on. It tidies up the ids. It compares two checked lists and sorts each person into one of four boxes. And it adds up only what we can be sure of. You already know the tools from C01 and C02: readonly records, tagged sums, and a \`switch\` that can't forget anybody.

You write and run the code on your own computer. This app keeps your notes and answers, and can't run your project for you.

### Where to start

What follows is exact on purpose, down to the order of the error messages. You don't need to remember it, only to find it again. A good order to work in:

1. Write a small function for each field: "here's a value, what's wrong with it?" Then \`parseParticipant\` only has to ask them one after the other.
2. Write \`parseParticipants\` around it. All it adds is the number of the record in front, and the question about twins.
3. Write \`reconcile\`. Begin with all the ids, sorted, each one once. Then it's one question for each id: who knows this person?
4. Write \`matchReconciliation\`, and use it straight away for the summary.

Where do people come to grief? With "missing": if a field is there but contains \`undefined\`, it's missing as well. With twins: \`lk-041\` and \`LK-041\` are the same person, so tidy up first and compare afterwards. And with conflicts, because it's so tempting to decide who's right. Don't. That's for a person to decide.

### Scope

In scope:

- Strict validation of untrusted single records and batches, with normalized ids, bounds,
  issue codes, accumulated issues and duplicate detection.
- Tagged validation results and a tagged reconciliation sum with exhaustive matching.
- Deterministic reconciliation by id, canonical conflict field order, four-way partition
  outcomes and a summary with confirmed annual units.
- Your own derivations of the sample results and deterministic tests.
- Type check, test commands and written verification evidence.

Out of scope:

- Real participant, payroll, pension, tax, privacy, identity or plan-administration rules.
- Reading CSV, spreadsheets, files, forms, storage, network or environment data.
- Money, fractional units, rounding, hidden weights, actuarial equivalence or benefit
  valuation. C04 classifies benefits and applies fictional weights.
- Guessing or merging conflicting values automatically. A conflict is reported for a human to
  resolve.
- React, storage, browser APIs, network calls, randomness and reading the clock.
- Compiling or running learner code in the browser (ADR 0014).

### Participant records and validation boundary

Define these types with readonly fields and literal unions:

\`\`\`ts
export type Status = 'active' | 'terminated';

export type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};

export type ValidationCode =
  | 'not-object'
  | 'not-array'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key'
  | 'duplicate-id';

export type ValidationIssue = {
  readonly path: string;
  readonly code: ValidationCode;
};

export type ValidationResult<A> =
  | { readonly ok: true; readonly value: A }
  | { readonly ok: false; readonly errors: readonly ValidationIssue[] };
\`\`\`

The five known keys are exactly \`participantId\`, \`ageYears\`, \`serviceMonths\`, \`status\` and
\`annualUnits\`.

The trusted canonical ranges are:

| Field | Rule |
|---|---|
| \`participantId\` | String. Trim whitespace, then uppercase letters. The normalized value must match \`/^LK-\\d{3}$/\`. |
| \`ageYears\` | Integer from 0 to 120 inclusive. |
| \`serviceMonths\` | Integer from 0 to 720 inclusive. |
| \`status\` | Literal string \`'active'\` or \`'terminated'\`. |
| \`annualUnits\` | Integer from 0 to 1000 inclusive. Synthetic units, not money. |

\`parseParticipant(raw: unknown)\` returns a \`ValidationResult<Participant>\`:

1. If \`raw\` is not a non-array object (so \`null\`, an array, a primitive or a function fails),
   return one issue with path \`$\` and code \`not-object\`. Do not continue.
2. Otherwise check the known fields in this exact order: \`participantId\`, \`ageYears\`,
   \`serviceMonths\`, \`status\`, \`annualUnits\`. Each known field adds at most one issue, using
   the first matching rule below:
   - The key is absent, or its value is \`undefined\`: \`missing-field\`.
   - \`participantId\`: a non-string is \`invalid-type\`; a string whose trimmed and uppercased
     form does not match the id pattern is \`invalid-id\`.
   - \`ageYears\`, \`serviceMonths\`, \`annualUnits\`: a non-number or a non-finite number is
     \`invalid-type\`; a finite non-integer is \`not-integer\`; an integer outside its range is
     \`out-of-range\`.
   - \`status\`: a non-string is \`invalid-type\`; a string that is not one of the two literals is
     \`invalid-option\`.
3. After the known fields, report every own extra key not in the known set, in ascending
   default JavaScript string sort order (UTF-16 code units), each with path equal to the key
   and code \`unknown-key\`.
4. If there is any issue, return \`ok: false\` with the accumulated issues and do not construct
   a \`Participant\`. Otherwise return \`ok: true\` with the readonly participant that has the
   normalized id and the validated values.

The parser is pure: it does not mutate \`raw\` or any nested value. Callers must check \`ok\`
before using a participant; a failed result carries no partially valid participant.

Example malformed single record:

\`\`\`ts
const rawMalformed = {
  participantId: '   ',
  ageYears: 121,
  serviceMonths: 120,
  status: 'retired',
  source: 'roster',
};
\`\`\`

The assessment asks for the total number of issues for this example and the code of its first
issue. Derive both from the rules above; do not guess.

### Batch parsing and duplicate ids

\`parseParticipants(raw: unknown)\` returns a \`ValidationResult<readonly Participant[]>\`:

1. If \`raw\` is not an array, return one issue with path \`$\` and code \`not-array\`.
2. Visit elements in input index order. Parse each element with the same rules as
   \`parseParticipant\`. For every issue from an invalid element, prefix its path with
   \`<index>.\` (for example, a non-object element at index 2 has path \`2.$\`) and append it to
   the batch issues. Continue with later elements; do not stop at the first bad row.
3. For an element whose fields are valid, compute its canonical id. If that id already
   appeared on an earlier valid element, append an issue with path \`<index>.participantId\`
   and code \`duplicate-id\`, and do not add that repeated element to the value list. Keep the
   earlier valid element. The duplicate check applies only to an otherwise valid element, and
   a repeated id gets one issue at that element's position.
4. Return \`ok: true\` with the readonly list of valid participants only when no issues were
   collected. An empty array returns \`ok: true\` with an empty list. If there is any issue,
   return \`ok: false\` with all issues in element order; within an element, keep the known-field
   order, the sorted unknown-key order and then any duplicate-id issue. Do not return a partial
   list on failure.

Example raw batch:

\`\`\`ts
const rawBatch = [
  {
    participantId: ' lk-007 ',
    ageYears: 34,
    serviceMonths: 48,
    status: 'active',
    annualUnits: 120,
  },
  {
    participantId: 'LK-002',
    ageYears: '47',
    serviceMonths: 180,
    status: 'active',
    annualUnits: 240,
    note: 'late',
  },
  {
    participantId: 'lk-007',
    ageYears: 34,
    serviceMonths: 48,
    status: 'active',
    annualUnits: 120,
  },
  {
    participantId: 'LK-003',
    ageYears: 58,
    serviceMonths: 420,
    status: 'terminated',
    annualUnits: 360,
  },
];
\`\`\`

The assessment asks for the canonical id of the first element and the total number of issues
for this batch. Derive both from the rules above.

### Reconciliation and exhaustive matching

Both inputs of \`reconcile(roster, payroll)\` are trusted validated participant arrays with
unique canonical ids, such as the values returned by a successful \`parseParticipants\` call.
Do not validate them again inside \`reconcile\`.

Define the conflict field union in canonical order, followed by the tagged reconciliation sum:

\`\`\`ts
export type ConflictField = 'ageYears' | 'serviceMonths' | 'status' | 'annualUnits';

export type MatchedEntry = {
  readonly tag: 'matched';
  readonly participant: Participant;
};

export type ConflictEntry = {
  readonly tag: 'conflict';
  readonly participantId: string;
  readonly roster: Participant;
  readonly payroll: Participant;
  readonly fields: readonly ConflictField[];
};

export type RosterOnlyEntry = {
  readonly tag: 'roster-only';
  readonly participant: Participant;
};

export type PayrollOnlyEntry = {
  readonly tag: 'payroll-only';
  readonly participant: Participant;
};

export type Reconciliation =
  | MatchedEntry
  | ConflictEntry
  | RosterOnlyEntry
  | PayrollOnlyEntry;
\`\`\`

\`reconcile(roster, payroll)\` builds the sorted union of canonical ids (ascending default
JavaScript string sort) and emits exactly one entry for each id, in that order:

- Present in both arrays and equal on every field: \`{ tag: 'matched', participant }\`, where
  \`participant\` is the roster participant. The id is equal in both records; equality compares
  \`ageYears\`, \`serviceMonths\`, \`status\` and \`annualUnits\`.
- Present in both arrays and different on at least one field: a \`conflict\` entry carrying the
  canonical \`participantId\`, both complete participants (\`roster\` and \`payroll\`) and \`fields\`,
  the differing fields in canonical order \`ageYears\`, \`serviceMonths\`, \`status\`,
  \`annualUnits\`. Never choose one side or guess a correction.
- Present only in the roster: \`{ tag: 'roster-only', participant }\`.
- Present only in the payroll: \`{ tag: 'payroll-only', participant }\`.

\`reconcile\` must not depend on array position or input order. Reversing either input produces
the same sorted entries, and no input is mutated.

\`matchReconciliation<A>(entry, cases)\` takes one entry and a readonly handler object:

\`\`\`ts
export function matchReconciliation<A>(
  entry: Reconciliation,
  cases: {
    readonly matched: (entry: MatchedEntry) => A;
    readonly conflict: (entry: ConflictEntry) => A;
    readonly rosterOnly: (entry: RosterOnlyEntry) => A;
    readonly payrollOnly: (entry: PayrollOnlyEntry) => A;
  },
): A;
\`\`\`

Implement it with an exhaustive \`switch\` over the four tags, pass the narrowed entry to the
matching handler and use a default branch \`assertNever(value: never): never\`. A missing
handler or a new unhandled tag must fail to compile. Do not use an unchecked cast or a silent
fallback.

Sample validated roster:

\`\`\`ts
const roster: readonly Participant[] = [
  { participantId: 'LK-001', ageYears: 34, serviceMonths: 48, status: 'active', annualUnits: 120 },
  { participantId: 'LK-002', ageYears: 47, serviceMonths: 180, status: 'active', annualUnits: 240 },
  { participantId: 'LK-003', ageYears: 58, serviceMonths: 420, status: 'terminated', annualUnits: 360 },
  { participantId: 'LK-004', ageYears: 29, serviceMonths: 24, status: 'active', annualUnits: 60 },
  { participantId: 'LK-006', ageYears: 61, serviceMonths: 486, status: 'active', annualUnits: 480 },
];
\`\`\`

Sample validated payroll:

\`\`\`ts
const payroll: readonly Participant[] = [
  { participantId: 'LK-001', ageYears: 34, serviceMonths: 48, status: 'active', annualUnits: 120 },
  { participantId: 'LK-002', ageYears: 47, serviceMonths: 180, status: 'active', annualUnits: 240 },
  { participantId: 'LK-003', ageYears: 58, serviceMonths: 420, status: 'active', annualUnits: 420 },
  { participantId: 'LK-005', ageYears: 39, serviceMonths: 96, status: 'active', annualUnits: 180 },
  { participantId: 'LK-006', ageYears: 61, serviceMonths: 486, status: 'active', annualUnits: 480 },
];
\`\`\`

For \`LK-003\`, the assessment asks how many fields differ and for the differing field names in
canonical order, separated by commas with no spaces. Derive both from the sample records.

\`summarizeReconciliation(entries)\` returns a readonly summary:

\`\`\`ts
export type ReconciliationSummary = {
  readonly matched: number;
  readonly conflicts: number;
  readonly rosterOnly: number;
  readonly payrollOnly: number;
  readonly total: number;
  readonly confirmedAnnualUnits: number;
};

export function summarizeReconciliation(
  entries: readonly Reconciliation[],
): ReconciliationSummary;
\`\`\`

Use \`matchReconciliation\` to traverse the entries. \`total\` is the number of entries.
\`confirmedAnnualUnits\` adds \`annualUnits\` once for each \`matched\` entry, plus \`annualUnits\`
for each \`roster-only\` and \`payroll-only\` entry. A \`conflict\` entry adds zero confirmed units
because its value is unresolved. For the sample arrays, the assessment asks for
\`confirmedAnnualUnits\` and the number of conflict entries. Derive both from the rules above.

### Required API and file layout

The project is a TypeScript library with at least these exports (file split is your choice; a
small split by concern is recommended):

\`\`\`ts
export type Status = 'active' | 'terminated';
export type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};
export type ValidationCode =
  | 'not-object'
  | 'not-array'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'unknown-key'
  | 'duplicate-id';
export type ValidationIssue = {
  readonly path: string;
  readonly code: ValidationCode;
};
export type ValidationResult<A> =
  | { readonly ok: true; readonly value: A }
  | { readonly ok: false; readonly errors: readonly ValidationIssue[] };

export function parseParticipant(raw: unknown): ValidationResult<Participant>;
export function parseParticipants(raw: unknown): ValidationResult<readonly Participant[]>;

export type ConflictField = 'ageYears' | 'serviceMonths' | 'status' | 'annualUnits';
export type MatchedEntry = {
  readonly tag: 'matched';
  readonly participant: Participant;
};
export type ConflictEntry = {
  readonly tag: 'conflict';
  readonly participantId: string;
  readonly roster: Participant;
  readonly payroll: Participant;
  readonly fields: readonly ConflictField[];
};
export type RosterOnlyEntry = {
  readonly tag: 'roster-only';
  readonly participant: Participant;
};
export type PayrollOnlyEntry = {
  readonly tag: 'payroll-only';
  readonly participant: Participant;
};
export type Reconciliation =
  | MatchedEntry
  | ConflictEntry
  | RosterOnlyEntry
  | PayrollOnlyEntry;

export function reconcile(
  roster: readonly Participant[],
  payroll: readonly Participant[],
): readonly Reconciliation[];

export function matchReconciliation<A>(
  entry: Reconciliation,
  cases: {
    readonly matched: (entry: MatchedEntry) => A;
    readonly conflict: (entry: ConflictEntry) => A;
    readonly rosterOnly: (entry: RosterOnlyEntry) => A;
    readonly payrollOnly: (entry: PayrollOnlyEntry) => A;
  },
): A;

export type ReconciliationSummary = {
  readonly matched: number;
  readonly conflicts: number;
  readonly rosterOnly: number;
  readonly payrollOnly: number;
  readonly total: number;
  readonly confirmedAnnualUnits: number;
};

export function summarizeReconciliation(
  entries: readonly Reconciliation[],
): ReconciliationSummary;
\`\`\`

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with \`strict\` enabled and Node.js from the course
baseline. No \`any\`, no unchecked casts and no unexpected or uncommented suppressed errors. If
you use \`@ts-expect-error\` for a negative compile test, each directive must be active, commented
and justified.

Run \`npx tsc --noEmit\`, then the test command in your own project. Record the actual command
and exit status. Tests must cover:

- Single-record parsing: valid normalized ids, both statuses, minimum and maximum bounds,
  non-objects, missing keys, wrong types, non-integers, non-finite numbers, out-of-range
  numbers, invalid ids, extra keys sorted and the malformed example with its issue order.
- Batch parsing: valid batches, empty array, non-array, indexed error paths, all issues across
  elements, a repeated valid id, no partial value on failure and the sample batch counts and
  normalized first id.
- Reconciliation: all four tags, sorted id union, input-order independence, sample entry and
  matched counts, conflict fields for \`LK-003\`, both complete conflict participants and no
  mutation.
- Exhaustive matching: every handler, a missing-handler compile-only test and \`assertNever\`.
- Summary: counts for every tag, \`total\`, confirmed annual units including matched once and
  singles, conflicts excluded, and the sample summary values.
- Purity and scope: repeated calls with frozen inputs return equal results, inputs are not
  mutated, and the library imports no React, storage, browser, network, clock or random API.

The compiler checks the declared types. It does not prove that a function is total or pure for
every input, and tests check samples, not every value. The validation rules, error order,
reconciliation order and summary rules follow from this brief; the sample counts and totals
apply to the synthetic data above. C03 does not validate real participant data, reconcile real
payroll or pension records, calculate benefits or produce a legal or plan-administration
result. The browser build has no TypeScript compiler or execution sandbox, so all execution
evidence comes from your terminal or editor.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types and constants exist with readonly fields, literal unions, tagged sums, no \`any\` and no unchecked type assertion. |
| AC-02 | \`parseParticipant\` rejects non-objects with path \`$\` and code \`not-object\`, checks the five known fields in the stated order, applies the issue precedence, sorts unknown keys, normalizes ids and returns no value when any issue exists. |
| AC-03 | \`parseParticipants\` rejects non-arrays with code \`not-array\`, prefixes each issue path with its element index, accumulates every issue in order, flags a later valid repeated canonical id with \`duplicate-id\` at its id path, keeps the earlier record, handles empty input and returns a value only when there are no issues. |
| AC-04 | Tests and evidence cover valid and invalid single records, bounds, wrong types, non-integers, non-finite numbers, invalid ids, unknown keys, duplicate ids and the sample malformed record and batch; the derived issue counts and first issue code match the rules. |
| AC-05 | \`Reconciliation\` and \`ConflictField\` match the brief; \`reconcile\` returns one entry per sorted union id, compares all four fields in canonical order, records both complete conflict participants, does not choose a side, preserves input order independence and does not mutate inputs. |
| AC-06 | \`matchReconciliation\` compiles with the declared generic handler type, uses an exhaustive \`switch\` over all four tags with \`assertNever\`, passes the narrowed entry to the handler, and rejects a missing handler or new tag at compile time without unchecked casts or silent fallback. |
| AC-07 | The sample reconciliation evidence derives the sorted entries, total entry count and matched count, and explains the four-way partition without comparing array positions. |
| AC-08 | The evidence derives the number of differing fields for \`LK-003\` and lists their names in canonical order; the assessment answer uses commas with no spaces. |
| AC-09 | \`summarizeReconciliation\` uses \`matchReconciliation\`, counts all four tags, returns \`total\` and computes \`confirmedAnnualUnits\` by counting matched once, adding single-source units and excluding conflicts; the sample values are derived in the evidence. |
| AC-10 | The library is deterministic and pure: no input mutation, no \`Date\`, \`Math.random\`, I/O, network, React, browser or storage APIs; repeated calls with frozen inputs return equal results. |
| AC-11 | The project passes \`npx tsc --noEmit\` under TypeScript 7.0.2 with \`strict\`; no error is suppressed without an explicit, active negative-test directive and a comment. |
| AC-12 | Deterministic tests cover AC-02 to AC-10, including every tag and handler, bounds, duplicates, ordering, sample counts and totals, empty input, conflict exclusion and purity; the evidence records the actual test command and result. |
| AC-13 | The required API exports compile with the declared signatures, and any extra helper files stay inside the pure library scope. |
| AC-14 | The evidence notes fit within the 2,000-character capstone limit and the five part evidence fields are non-blank. They list files, commands, observed results, design decisions, all derivations and limits. They do not claim results that did not occur. All data and rules are labelled fictional with the source and date above; the project stays inside C03 scope. |
`;export{n as default};
//# sourceMappingURL=C03-brief-en-wUUiCerc.js.map
