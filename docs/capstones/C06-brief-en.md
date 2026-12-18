# C06 — Larkspur offline actuarial workbench (fictional)

Status: reviewed pilot brief, 2026-12-18. The five-part assessment is registered as
`reviewed` in `apps/web/src/content/capstone-assessments.json`. The review record and limits
are in [`C06-review.md`](C06-review.md). Spanish: [`C06-brief-es.md`](C06-brief-es.md).

## Fictional-domain notice

All plan names, case identifiers, workspace identifiers, participant rows, tags, units, review
reasons, numbers, dates and rules in this brief are synthetic. The data and rules are
**fictional course data for Categorical TypeScript C06**, written on 2026-12-18. They are not
pension, actuarial, claims, underwriting, billing, tax, legal, accounting or
plan-administration data or rules. No real plan, policy, table, statute, regulation, employer,
office or participant record is described or cited. `annualUnits`, `presentValueUnits` and
`finalUnits` are synthetic course units, not money. This English brief is paired with the
Spanish brief in [`C06-brief-es.md`](C06-brief-es.md); both are learner-facing and must keep
equal meaning.

## Project brief

### Title

C06 — Larkspur offline actuarial workbench (fictional): complete offline actuarial SPA

### Situation

The fictional Larkspur plan office has separate pure libraries from C01 to C05: eligibility,
actuarial equivalence, participant reconciliation, defined-benefit valuation and configurable
business rules. Reviewers can run each library in isolation, but they cannot review a whole
portfolio in one browser application without a network connection. They need a local-first
single-page application that keeps trusted case rows, lets them filter cases and clear or
restore review flags, records a selected case, imports and exports a versioned workspace,
survives reloads and storage failures, works in English and Spanish, and remains usable on a
small screen with no network.

You build the complete offline actuarial SPA around a **pure functional core** and an
**imperative shell**. The core owns the workspace model, reducer, selectors, import validation,
version 1 migration, canonical export and sample data. The shell owns React or DOM rendering,
IndexedDB and `localStorage` adapters, file import and download, language selection, focus and
the offline build. The app workspace in this course keeps your source and notes only; you run
TypeScript, tests and builds in your own terminal or editor. C05 is the prerequisite capstone:
C06 treats the validated participant shape and the C04 outcome units and C05 rule-run results
as trusted case rows. It does not recompute valuation formulas, reconcile raw participant
records or run C05 rules again, and it does not validate untrusted participant or rule input.

### Scope

In scope:

- A typed, readonly workspace model with a versioned document format, trusted case rows,
  review flags, filters, selection, basis selection and cleared-review identifiers.
- A pure reducer and selectors over the workspace with exhaustive matching, immutable updates,
  deterministic filter order, selection repair and view-model projections.
- Strict validation of untrusted imported JSON, accumulated issues in a fixed order, version 1
  to version 2 migration and canonical compact JSON export.
- A local-first browser SPA with a summary, basis selector, filters, case list, detail panel,
  review controls, import and export, save status, storage fallback and visible error states.
- Complete English and Spanish interface copy, keyboard access, labelled controls, live status
  and alert regions, focus visibility, text wrapping and mobile layout from 320 px wide.
- A hosted static build and a single-file offline build that opens from `file:` with all assets
  local and no network requests.
- Finite sample derivations, a verification table, deterministic unit and browser tests and
  written evidence.

Out of scope:

- Recomputing C03 reconciliation, C04 valuation, C05 rules, C01 eligibility or C02
  equivalence in C06. The rows are trusted inputs from those capstones or equivalent fixtures.
- Parsing raw participant records, normalizing identifiers, validating rule sets or merging
  conflicting records.
- Real actuarial, pension, claims, underwriting, billing, tax, legal, accounting or
  plan-administration rules, money, currency, interest, mortality or plan data.
- A backend, accounts, sign-in, server storage, cloud sync, e-mail, telemetry, analytics, an
  LLM, an API key, a provider SDK or a runtime CDN.
- Editing learner code, compiling or executing learner code in the course browser (ADR 0014).
- Tamper-proof storage or a security claim. A browser-local file or store belongs to the user
  and can be inspected or edited; C06 rejects malformed input visibly and never claims to stop
  a determined local user.
- Real regulatory compliance, accessibility certification or Spanish certification. Automated
  checks and author review are evidence, not certification.

### Trusted model and sample workspace

Define these types with readonly fields and literal unions:

```ts
export type BasisId = 'larkspur-a' | 'larkspur-b';
export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
export type ReviewReason = 'low-service' | 'large-adjustment' | 'manual-review';
export type CaseFilter = 'all' | 'review' | 'eligible';
export type CaseStatus = 'review-open' | 'review-cleared' | 'no-review';
export type EmptyState = 'no-cases' | 'no-review-matches' | 'no-eligible-matches' | null;

export type WorkbenchCase = {
  readonly caseId: string;
  readonly retirementTag: RetirementTag;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
  readonly finalUnits: number;
  readonly reviewReasons: readonly ReviewReason[];
};

export type Workspace = {
  readonly format: 'larkspur-workbench';
  readonly version: 2;
  readonly workspaceId: string;
  readonly basisId: BasisId;
  readonly selectedCaseId: string | null;
  readonly filter: CaseFilter;
  readonly cases: readonly WorkbenchCase[];
  readonly clearedReviewIds: readonly string[];
};

export type WorkbenchAction =
  | { readonly kind: 'select-basis'; readonly basisId: BasisId }
  | { readonly kind: 'set-filter'; readonly filter: CaseFilter }
  | { readonly kind: 'select-case'; readonly caseId: string | null }
  | { readonly kind: 'clear-review'; readonly caseId: string }
  | { readonly kind: 'restore-review'; readonly caseId: string };
```

A workspace is trusted in memory and strict at the import boundary. Valid values obey these
invariants:

- `format` is the literal `'larkspur-workbench'` and `version` is the literal `2`.
- `workspaceId` is a non-empty lower-case identifier that matches
  `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`, such as `larkspur-demo-2026-12-18`.
- `basisId` is `'larkspur-a'` or `'larkspur-b'`. It is the selected fictional display basis,
  not a recomputation trigger: trusted case rows keep their stored units.
- `filter` is `'all'`, `'review'` or `'eligible'`.
- `cases` preserves its stored order. Each `caseId` matches `/^LK-\d{3}$/` and is unique
  inside the workspace. `retirementTag` is one of the four literal tags. `annualUnits`,
  `presentValueUnits` and `finalUnits` are non-negative integers; the import bounds are 0 to
  2000 for `annualUnits`, 0 to 20000 for `presentValueUnits` and 0 to 10000 for `finalUnits`.
  `reviewReasons` is an array of zero or more valid `ReviewReason` literals; duplicate reasons
  are allowed and kept in order.
- `selectedCaseId` is `null` or matches one of the case identifiers.
- `clearedReviewIds` is an array of unique case identifiers, and each listed case has at least
  one review reason. Order is kept in action order.
- Case rows are trusted assembled records: `annualUnits` and `presentValueUnits` come from a
  C04 outcome (0 for `not-eligible`), while `finalUnits` and `reviewReasons` have the shape of a
  C05 rule-run result. C06 does not derive those values again and never hardcodes sample values
  inside functions.

Define this exact fictional sample workspace:

```ts
export const SAMPLE_WORKSPACE: Workspace = {
  format: 'larkspur-workbench',
  version: 2,
  workspaceId: 'larkspur-demo-2026-12-18',
  basisId: 'larkspur-a',
  selectedCaseId: 'LK-102',
  filter: 'all',
  cases: [
    {
      caseId: 'LK-101',
      retirementTag: 'normal',
      annualUnits: 560,
      presentValueUnits: 5600,
      finalUnits: 250,
      reviewReasons: [],
    },
    {
      caseId: 'LK-102',
      retirementTag: 'early',
      annualUnits: 258,
      presentValueUnits: 2580,
      finalUnits: 250,
      reviewReasons: ['low-service'],
    },
    {
      caseId: 'LK-103',
      retirementTag: 'deferred',
      annualUnits: 210,
      presentValueUnits: 2100,
      finalUnits: 120,
      reviewReasons: [],
    },
    {
      caseId: 'LK-104',
      retirementTag: 'early',
      annualUnits: 252,
      presentValueUnits: 2520,
      finalUnits: 250,
      reviewReasons: [],
    },
    {
      caseId: 'LK-105',
      retirementTag: 'not-eligible',
      annualUnits: 0,
      presentValueUnits: 0,
      finalUnits: 0,
      reviewReasons: ['manual-review'],
    },
    {
      caseId: 'LK-106',
      retirementTag: 'normal',
      annualUnits: 180,
      presentValueUnits: 1800,
      finalUnits: 250,
      reviewReasons: ['manual-review', 'low-service'],
    },
  ],
  clearedReviewIds: [],
};
```

The six rows pair the fictional C04 `BASIS_A` outcome units for `LK-101` to `LK-106` with
C05-shaped review results. `LK-102` matches the C05 `SAMPLE_CASE` annual units, present-value
units and rule run result; the other rows use extra synthetic workbench review results and are
not produced by running C05 `SAMPLE_RULES`. C06 treats every row as trusted input.
`clearedReviewIds` starts empty and no filter is cleared or hidden.

### Reducer, filters and selectors

Define these additional types:

```ts
export type StatusCounts = {
  readonly open: number;
  readonly cleared: number;
  readonly none: number;
};

export type WorkbenchView = {
  readonly visibleCaseIds: readonly string[];
  readonly visibleFinalUnits: number;
  readonly openReviewCount: number;
  readonly selectedCaseId: string | null;
  readonly emptyState: EmptyState;
};
```

Write:

```ts
export function isVisible(state: Workspace, row: WorkbenchCase): boolean;
export function visibleCases(state: Workspace): readonly WorkbenchCase[];
export function caseStatus(
  row: WorkbenchCase,
  clearedReviewIds: readonly string[],
): CaseStatus;
export function statusCounts(state: Workspace): StatusCounts;
export function viewWorkbench(state: Workspace): WorkbenchView;
export function reduceWorkspace(state: Workspace, action: WorkbenchAction): Workspace;
```

Use an exhaustive `switch` over every `filter` value in `isVisible` and every `action.kind`
value in `reduceWorkspace`, each with a default branch `assertNever(value: never): never`. Do
not use an unchecked cast or a silent fallback. The semantics are exact:

- `isVisible`:
  - `'all'` shows every case in stored order.
  - `'review'` shows a case when `row.reviewReasons.length > 0` and
    `state.clearedReviewIds` does not include `row.caseId`.
  - `'eligible'` shows a case when `row.retirementTag !== 'not-eligible'`.
- `visibleCases` filters `state.cases` with `isVisible` and preserves stored order.
- `caseStatus(row, clearedReviewIds)` returns `'no-review'` when `reviewReasons` is empty,
  `'review-cleared'` when the case has review reasons and its id is in `clearedReviewIds`, and
  `'review-open'` otherwise.
- `statusCounts` counts every case in `state.cases` as open, cleared or none from `caseStatus`.
- `viewWorkbench` returns:
  - `visibleCaseIds`: the identifiers of `visibleCases(state)` in stored order.
  - `visibleFinalUnits`: the sum of `finalUnits` over `visibleCases(state)`, or 0 when none.
  - `openReviewCount`: the number of cases whose `caseStatus` is `'review-open'`, across the
    whole workspace, not only the visible cases.
  - `selectedCaseId`: `state.selectedCaseId` when it is not `null` and its case is visible;
    otherwise `null`.
  - `emptyState`: `null` when at least one case is visible. When no case is visible, it is
    `'no-cases'` for `'all'`, `'no-review-matches'` for `'review'` and
    `'no-eligible-matches'` for `'eligible'`.
- `reduceWorkspace` returns a new workspace and never mutates `state`, its cases, its review
  reasons or its cleared identifiers:
  - `'select-basis'` sets `basisId` to the action value.
  - `'set-filter'` sets `filter`. If `selectedCaseId` is not `null` and its case is not visible
    under the new filter, set it to the first visible case identifier in stored order, or
    `null` when no case is visible. A `null` selection stays `null`.
  - `'select-case'` sets `selectedCaseId` to `null` when the action value is `null`. For a
    non-null identifier, select that case only when it exists and is visible under the current
    filter; otherwise return the same unchanged state value.
  - `'clear-review'` does nothing and returns the same state value when the case does not
    exist, has no review reasons or is already in `clearedReviewIds`. Otherwise it appends the
    identifier to `clearedReviewIds`. When `filter` is `'review'`, the cleared case was the
    selected case, and the cleared case is no longer visible, it sets `selectedCaseId` to the
    first visible case identifier in stored order, or `null` when none is visible. For other
    filters, selection stays unchanged.
  - `'restore-review'` removes the identifier from `clearedReviewIds` when present, preserving
    order of the remaining ids and leaving selection unchanged. If it is not present, return
    the same state value.
  - Repeated calls with equal or frozen inputs return equal results, and no function reorders
    cases or mutates its arguments.

### Import validation, migration and canonical export

An imported workspace is untrusted JSON. Define these import types:

```ts
export type ImportCode =
  | 'not-object'
  | 'unknown-format'
  | 'unsupported-version'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'duplicate-id'
  | 'unknown-case'
  | 'unknown-key';

export type ImportIssue = {
  readonly path: string;
  readonly code: ImportCode;
};

export type ImportResult =
  | { readonly ok: true; readonly workspace: Workspace; readonly migratedFrom: 1 | null }
  | { readonly ok: false; readonly errors: readonly ImportIssue[] };
```

Write:

```ts
export function parseWorkspaceImport(raw: unknown): ImportResult;
export function serializeWorkspace(state: Workspace): string;
```

`parseWorkspaceImport(raw)` never throws for bad input. It returns `ok: false` with every
independent issue and no partial workspace, or `ok: true` with the validated workspace and
`migratedFrom`. Follow this exact order and rules:

1. If `raw` is not a plain object (so `null`, an array, a primitive, a function, a `Date`, a
   `Map` or a class instance fails), return one issue at path `$` with code `not-object` and
   stop.
2. Check the header in this order:
   - `format`: absent or `undefined` gives `missing-field`; a non-string gives `invalid-type`;
     a string other than `'larkspur-workbench'` gives `unknown-format`.
   - `version`: absent or `undefined` gives `missing-field`; a non-number or non-finite value
     gives `invalid-type`; a finite non-integer gives `not-integer`; an integer other than `1`
     or `2` gives `unsupported-version`.
   If `format` or `version` has any issue, return those header issues and stop. Do not inspect
   other fields.
3. Known top-level fields are `format`, `version`, `workspaceId`, `basisId`, `selectedCaseId`,
   `cases`, and, for version 2 only, `filter` and `clearedReviewIds`. In version 1,
   `filter` and `clearedReviewIds` are extra keys and produce `unknown-key`. Validate in this
   field order: `workspaceId`, `basisId`, `filter` (version 2 only), `cases`,
   `selectedCaseId`, `clearedReviewIds` (version 2 only), then every extra top-level key in
   ascending default JavaScript string order (`sort()`). Each scalar field produces at most
   one issue.
4. `workspaceId`: absent or `undefined` gives `missing-field`; a non-string gives
   `invalid-type`; a string that does not match `/^[a-z0-9]+(?:-[a-z0-9]+)*$/` gives
   `invalid-id`. Do not trim or normalise it.
5. `basisId`: absent or `undefined` gives `missing-field`; a non-string gives `invalid-type`;
   a string other than `'larkspur-a'` or `'larkspur-b'` gives `invalid-option`.
6. `filter` (version 2 only): absent or `undefined` gives `missing-field`; a non-string gives
   `invalid-type`; a string other than `'all'`, `'review'` or `'eligible'` gives
   `invalid-option`. For version 1, use `'all'`.
7. `cases`: absent or `undefined` gives one issue at `cases` with `missing-field`; a non-array
   gives one issue at `cases` with `invalid-type` and no element checks. For an array, visit
   elements in index order. A non-object element gives one issue at `cases.<index>` with
   `not-object`; do not inspect its fields. For an object element, validate its fields in this
   order, with paths prefixed by `cases.<index>.`:
   - `caseId`: `missing-field` when absent or `undefined`; `invalid-type` when not a string;
     `invalid-id` when it does not match `/^LK-\d{3}$/`; `duplicate-id` when an earlier
     registered row already used it. Register a syntactically valid unique case id in the
     reference map even when another field in that row has an issue; a duplicate row does not
     replace the earlier registration.
   - `retirementTag`: `missing-field`; `invalid-type` for a non-string; `invalid-option` for a
     string other than the four tags.
   - `annualUnits`, `presentValueUnits`, `finalUnits` in this order: `missing-field` when
     absent or `undefined`; `invalid-type` for a non-number or non-finite number;
     `not-integer` for a finite non-integer; `out-of-range` outside 0 to 2000 for
     `annualUnits`, 0 to 20000 for `presentValueUnits` and 0 to 10000 for `finalUnits`.
   - `reviewReasons`: absent or `undefined` gives `missing-field`; a non-array gives
     `invalid-type`. For an array, visit elements in index order: a non-string gives
     `invalid-type` at `cases.<index>.reviewReasons.<reasonIndex>`; a string that is not one of
     the three valid literals gives `invalid-option` at that path. A case has a review for the
     cleared-reference check when its `reviewReasons` field is an array that contains at least
     one valid reason literal.
   - Extra keys inside the case row, in ascending default string order, each give
     `unknown-key` at `cases.<index>.<key>`.
8. `selectedCaseId`: absent or `undefined` gives `missing-field`; `null` is valid; a non-string
   other than `null` gives `invalid-type`; a string not present in the registered case ids
   gives `unknown-case`.
9. `clearedReviewIds` (version 2 only): absent or `undefined` gives `missing-field`; a
   non-array gives `invalid-type`. For an array, visit elements in index order at
   `clearedReviewIds.<index>`: a non-string gives `invalid-type`; a string that does not match
   `/^LK-\d{3}$/` gives `invalid-id`; a string not in the registered case ids gives
   `unknown-case`; a registered case with no valid review reason gives `invalid-option`; an
   identifier already accepted earlier in this array gives `duplicate-id`. For version 1, use
   `[]`.
10. Extra top-level keys give `unknown-key` at the key name, in ascending default string order.
11. If any issue exists, return `ok: false` with every issue in exactly the order above.
    Otherwise return `ok: true`, `migratedFrom: 1` for version 1 or `null` for version 2, and
    the version 2 workspace with the validated fields, `cases` in input order and
    `clearedReviewIds` as validated (empty for version 1).

Use these two exact fixtures in your tests:

```ts
const RAW_V1_IMPORT = {
  format: 'larkspur-workbench',
  version: 1,
  workspaceId: 'legacy-demo',
  basisId: 'larkspur-b',
  selectedCaseId: 'LK-102',
  cases: [
    {
      caseId: 'LK-101',
      retirementTag: 'normal',
      annualUnits: 560,
      presentValueUnits: 5600,
      finalUnits: 250,
      reviewReasons: [],
    },
    {
      caseId: 'LK-102',
      retirementTag: 'early',
      annualUnits: 258,
      presentValueUnits: 2580,
      finalUnits: 250,
      reviewReasons: ['low-service'],
    },
    {
      caseId: 'LK-103',
      retirementTag: 'deferred',
      annualUnits: 210,
      presentValueUnits: 2100,
      finalUnits: 120,
      reviewReasons: [],
    },
  ],
};

const RAW_INVALID_IMPORT = {
  format: 'larkspur-workbench',
  version: 2,
  workspaceId: '',
  basisId: 'larkspur-a',
  filter: 'review',
  cases: [
    {
      caseId: 'LK-101',
      retirementTag: 'normal',
      annualUnits: 560,
      presentValueUnits: 5600,
      finalUnits: 250,
      reviewReasons: [],
    },
    {
      caseId: 'LK-102',
      retirementTag: 'early',
      annualUnits: 258,
      presentValueUnits: 2580,
      finalUnits: 250,
      reviewReasons: ['low-service'],
      extra: true,
    },
    {
      caseId: 'LK-102',
      retirementTag: 'unknown',
      annualUnits: 258,
      presentValueUnits: 2580,
      finalUnits: 250,
      reviewReasons: [],
    },
  ],
  selectedCaseId: 'LK-102',
  clearedReviewIds: ['LK-102', 'LK-102', 'LK-999'],
  extra: 1,
};
```

`serializeWorkspace(state)` returns compact JSON with no whitespace, using this fixed top-level
key order: `format`, `version`, `workspaceId`, `basisId`, `selectedCaseId`, `filter`, `cases`,
`clearedReviewIds`. Each case uses the fixed key order `caseId`, `retirementTag`,
`annualUnits`, `presentValueUnits`, `finalUnits`, `reviewReasons`. Preserve the order of
`cases`, `reviewReasons` and `clearedReviewIds`. Write `version: 2` and the format literal.
Do not add derived fields. Repeated calls return the same string; parsing the serialized
string with `parseWorkspaceImport` returns `ok: true`, `migratedFrom: null` and a workspace
equal to the input state.

### Browser application, storage and offline delivery

Build the browser application with a locally bundled stack. The course application uses React
19, Vite 7 and TypeScript 7.0.2; another local static stack is acceptable only if it meets
every requirement here. Keep the pure workbench module free of React, browser APIs, storage,
network, clock and random calls. The imperative shell imports the core and owns side effects.

The SPA must include these user-visible capabilities in both languages:

- A page with a clear `h1`, the fictional-workbench notice, workspace identifier, language
  switch, basis selector and offline status. The basis selector changes `basisId` through the
  reducer; it does not recompute trusted rows.
- A summary showing the visible case count, total open review count and visible final units
  from the view model, with localized labels and synthetic-unit wording.
- Filter controls for all cases, open review cases and eligible cases. The active filter is
  programmatically exposed, not shown by colour alone.
- A case list or table in stored order, responsive at 320 px and 390 px, with an accessible
  name for each row or button that includes its case identifier and status. Selecting a row
  dispatches `select-case`; the selected row is identifiable by text or an ARIA state, not
  colour alone.
- A selected-case detail panel showing identifier, retirement tag, annual units, present-value
  units, final units, review reasons and a text status (`review-open`, `review-cleared` or
  `no-review` translated into both languages). When the selected case has review reasons, show
  a clear-review action or a restore-review action as appropriate. Clearing the selected case
  under the review filter must show the next selected case from the view model or an empty
  state.
- Empty states for an empty workspace, no review matches and no eligible matches, with
  localized text that names the active filter. Show the fictional notice and units label in
  both languages.
- Import and export controls. Export downloads the canonical JSON string with a filename that
  includes the workspace identifier. Import reads a local JSON file, handles invalid JSON
  visibly and calls `parseWorkspaceImport`. A failed import leaves the current workspace
  unchanged and lists the issue paths and codes in a readable form. A successful import
  replaces the workspace, saves it and announces the result; a migrated version 1 import
  reports that it was migrated.
- A visible save state (`saved`, `saving` or a specific failure message) in a status region.
  Storage failures and rejected stored data use an alert region. State updates never leave a
  stale or blank screen.
- Keyboard and assistive access: semantic landmarks and headings, a skip link to the main
  content, labelled form controls, visible focus, logical tab order, no keyboard trap, at
  least 24 px controls on mobile and at least 44 px primary actions on touch screens where
  feasible, live status messages in `role="status"` and error messages in `role="alert"`,
  no colour-only meaning, and no motion required to use the application. If motion is used,
  respect `prefers-reduced-motion`.
- Complete English and Spanish dictionaries with equal meaning for every visible label,
  status, empty state, validation message and fictional notice. Keywords inside code or
  issue codes are not translated. The language switch preserves workspace state and the
  chosen language across reload. Spanish text wraps at 320 px and 390 px with no page
  overflow and no clipped control.

Storage behavior:

- Use `larkspur.workbench.v2` as the primary local key or object-store name. Save
  `serializeWorkspace(state)`. Load through `parseWorkspaceImport`; accept migrated version 1
  records and save the migrated version 2 form.
- Try IndexedDB first, then `localStorage`, then an in-memory fallback. When a fallback is
  active, show a visible warning that changes may not survive reload. Report storage failures
  in the alert region and keep the workspace in memory until a later save succeeds.
- If stored data fails validation, do not silently overwrite it. Show a clear alert with the
  issue summary, offer the raw stored text for download and require explicit confirmation
  before replacing it with a fresh sample workspace. This mirrors the course app recovery
  pattern without claiming that client-side storage is tamper-proof.
- Reload restores the workspace, including filter, selection, basis, cleared reviews and
  trusted rows. Export/import round-trips preserve the same fields. Language preference also
  survives reload.

Offline and build behavior:

- `npx tsc --noEmit` passes with TypeScript 7.0.2 and `strict`. Use no `any`, no unchecked
  type assertion and no unexpected or uncommented suppressed error. If you use
  `@ts-expect-error` for a negative compile test, each directive must be active, commented and
  justified.
- `npm run build` writes a hosted static build in `dist/` with `index.html` and only local
  assets or chunks. `npm run build:offline` writes one self-contained
  `dist-offline/index.html` that opens from `file:` and works with network access disabled.
- Bundle code, styles, fonts and assets locally. Do not use a runtime CDN, external font,
  external script, remote image, analytics, telemetry, runtime service worker dependency,
  Worker, WebAssembly, backend, LLM or API key. The app must not make network requests to
  function. No `eval`, `new Function` or generated source executes domain rules. A documented
  static fallback serves the hosted SPA routes if the host needs route rewrites.
- Use `unknown` at storage and import boundaries and parse before use. Do not trust file
  extensions, object keys or `JSON.parse` output without validation.

### Required API and file layout

The pure workbench module must export at least these names with the declared types and
signatures. File split is your choice; a small split by concern is recommended. UI, storage
and build files stay outside the pure core.

```ts
export type BasisId = 'larkspur-a' | 'larkspur-b';
export type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
export type ReviewReason = 'low-service' | 'large-adjustment' | 'manual-review';
export type CaseFilter = 'all' | 'review' | 'eligible';
export type CaseStatus = 'review-open' | 'review-cleared' | 'no-review';
export type EmptyState = 'no-cases' | 'no-review-matches' | 'no-eligible-matches' | null;
export type WorkbenchCase = {
  readonly caseId: string;
  readonly retirementTag: RetirementTag;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
  readonly finalUnits: number;
  readonly reviewReasons: readonly ReviewReason[];
};
export type Workspace = {
  readonly format: 'larkspur-workbench';
  readonly version: 2;
  readonly workspaceId: string;
  readonly basisId: BasisId;
  readonly selectedCaseId: string | null;
  readonly filter: CaseFilter;
  readonly cases: readonly WorkbenchCase[];
  readonly clearedReviewIds: readonly string[];
};
export type WorkbenchAction =
  | { readonly kind: 'select-basis'; readonly basisId: BasisId }
  | { readonly kind: 'set-filter'; readonly filter: CaseFilter }
  | { readonly kind: 'select-case'; readonly caseId: string | null }
  | { readonly kind: 'clear-review'; readonly caseId: string }
  | { readonly kind: 'restore-review'; readonly caseId: string };
export type StatusCounts = {
  readonly open: number;
  readonly cleared: number;
  readonly none: number;
};
export type WorkbenchView = {
  readonly visibleCaseIds: readonly string[];
  readonly visibleFinalUnits: number;
  readonly openReviewCount: number;
  readonly selectedCaseId: string | null;
  readonly emptyState: EmptyState;
};
export type ImportCode =
  | 'not-object'
  | 'unknown-format'
  | 'unsupported-version'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'duplicate-id'
  | 'unknown-case'
  | 'unknown-key';
export type ImportIssue = {
  readonly path: string;
  readonly code: ImportCode;
};
export type ImportResult =
  | { readonly ok: true; readonly workspace: Workspace; readonly migratedFrom: 1 | null }
  | { readonly ok: false; readonly errors: readonly ImportIssue[] };
export const SAMPLE_WORKSPACE: Workspace;
export function isVisible(state: Workspace, row: WorkbenchCase): boolean;
export function visibleCases(state: Workspace): readonly WorkbenchCase[];
export function caseStatus(
  row: WorkbenchCase,
  clearedReviewIds: readonly string[],
): CaseStatus;
export function statusCounts(state: Workspace): StatusCounts;
export function viewWorkbench(state: Workspace): WorkbenchView;
export function reduceWorkspace(state: Workspace, action: WorkbenchAction): Workspace;
export function parseWorkspaceImport(raw: unknown): ImportResult;
export function serializeWorkspace(state: Workspace): string;
```

### Sample derivations

| Check | Value | Derivation |
|---|---|---|
| Case count | `6` | `SAMPLE_WORKSPACE.cases` has six rows, `LK-101` to `LK-106`. |
| Review reason entries | `4` | `LK-102` has one, `LK-105` has one and `LK-106` has two; the other rows add zero. |
| Open review cases | `3` | `LK-102`, `LK-105` and `LK-106` have review reasons and `clearedReviewIds` is empty. |
| Review filter identifiers | `LK-102,LK-105,LK-106` | The review filter keeps cases with an open review in stored order. |
| Selection after clearing | `LK-105` | Under the review filter with `LK-102` selected, clearing `LK-102` hides it; `LK-105` is the first remaining visible case. |
| Review filter visible final units | `500` | `LK-102` (`250`) + `LK-105` (`0`) + `LK-106` (`250`). |
| Empty state after clearing all reviews | `no-review-matches` | Clearing `LK-102`, `LK-105` and `LK-106` under the review filter leaves no visible case and keeps `filter: 'review'`. |
| Invalid import issue count | `7` | `workspaceId` (`invalid-id`), `cases.1.extra` (`unknown-key`), `cases.2.caseId` (`duplicate-id`), `cases.2.retirementTag` (`invalid-option`), `clearedReviewIds.1` (`duplicate-id`), `clearedReviewIds.2` (`unknown-case`) and `extra` (`unknown-key`). |
| Migrated version 1 cases | `3` | `RAW_V1_IMPORT` has valid `LK-101`, `LK-102` and `LK-103` rows; migration adds `filter: 'all'`, `clearedReviewIds: []` and `version: 2`. |
| Total final units | `1120` | `250 + 250 + 120 + 250 + 0 + 250`. |
| Canonical export length | `980` | The compact JSON of `serializeWorkspace(SAMPLE_WORKSPACE)` has 980 UTF-16 code units. |

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with `strict` enabled and Node.js from the course
baseline. Run `npx tsc --noEmit`, then your test command, `npm run build` and
`npm run build:offline` in your own terminal or editor. Record each actual command and exit
status. Tests must cover:

- Model and configuration: types, readonly fields, sample workspace invariants, unique ids,
  integer ranges, review reason duplicates and trusted-row scope.
- Reducer and selectors: every action kind, every filter, selection repair, clearing and
  restoring reviews, unknown and hidden cases, empty workspaces, frozen inputs, immutability
  and sample derivations.
- Import and migration: every issue code and validation order, header stop, version 1
  migration defaults, version 2 round trip, unsupported versions, extra keys, duplicate ids,
  invalid reference ids and no partial workspace on failure.
- Serialization: fixed key order, compact output, deterministic repeated calls, sample length,
  round-trip equality and no derived fields in the export.
- UI and accessibility: keyboard-only filter/selection/review/import/export actions, labels,
  landmarks, headings, live regions, focus visibility, bilingual copy with equal meaning, no
  colour-only status, 320 px and 390 px layout without page overflow and no clipped Spanish.
- Persistence and failures: reload restoration, IndexedDB and `localStorage` paths, memory
  fallback warning, write failure alert, rejected stored data kept until explicit confirmation,
  invalid JSON import and failed parsed import leaving the workspace unchanged.
- Offline build: hosted static build and single-file offline file open with network disabled,
  no runtime requests, no CDN, no external fonts, no backend and no `eval` or `new Function`.

The compiler checks the declared types. It does not prove that a function is pure for every
input, that every browser works or that a screen reader announces every control. Tests check
samples, not every value. Every case, workspace, rule, number and unit is synthetic and applies
only to the sample. C06 does not make real pension, actuarial, claims, underwriting, billing,
tax, legal, accounting or plan-administration decisions. Local browser storage is not secure
against a user who controls the browser, and the course app does not compile or run your
project source (ADR 0014). The course checks-only gate checks your exact answers, evidence and
notes; it does not verify your SPA code, tests, build or offline file for you.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types, constants and API exist with readonly fields, literal unions, tagged unions, no `any`, no unchecked type assertion and no unexpected suppressed errors. |
| AC-02 | `SAMPLE_WORKSPACE` matches the brief exactly and obeys every model invariant; functions read fields and never hardcode Larkspur sample values. |
| AC-03 | `reduceWorkspace` handles every action kind and `isVisible` handles every filter value with exhaustive `switch` and `assertNever`, and all core functions are deterministic, immutable and pure. |
| AC-04 | Filters, selection repair, review clearing and review restoring match the stated rules, including unknown and hidden cases, cleared-empty states and frozen inputs; the review filter ids and selection after clearing are derived in the evidence. |
| AC-05 | `parseWorkspaceImport` validates the header, field order, types, integer bounds, options, missing fields and unsupported versions with the exact paths and codes, never throws for bad input and derives the issue count for `RAW_INVALID_IMPORT`. |
| AC-06 | Case rows and references validate unique canonical ids, extra keys in sorted order, review arrays, selected-case existence, cleared-review existence, review presence and duplicate cleared ids as stated. |
| AC-07 | Version 1 imports migrate to version 2 with `filter: 'all'`, empty `clearedReviewIds` and `migratedFrom: 1`; version 2 imports return `migratedFrom: null`; the migrated case count for `RAW_V1_IMPORT` is derived. |
| AC-08 | `serializeWorkspace` writes compact JSON in the fixed key order, preserves array order, excludes derived fields and round-trips through `parseWorkspaceImport`; its sample length is derived. |
| AC-09 | `caseStatus`, `statusCounts` and `viewWorkbench` implement their exact rules, including open-review count across the workspace, visible final units, visible-only selection and the three empty states; the review-filter units and all-cleared empty state are derived. |
| AC-10 | The browser UI provides the required summary, basis selector, filters, case list, detail panel, review controls, import/export and save state in complete English and Spanish copy with semantic landmarks, labels, keyboard access, visible focus, live regions, non-colour status, reduced-motion respect and no overflow at 320 px or 390 px. |
| AC-11 | The project passes `npx tsc --noEmit` with TypeScript 7.0.2 strict; the hosted static build and single-file offline build contain only local assets, work with network disabled, make no runtime network requests and use no CDN, external font, telemetry, backend, LLM, API key, `eval` or `new Function`. |
| AC-12 | Persistence tries IndexedDB, `localStorage` and memory in order, saves canonical workspace data, restores filter, selection, basis, cleared reviews, rows and language, reports write failures and fallback warnings, never silently overwrites rejected stored data and leaves the current workspace unchanged on a failed import. |
| AC-13 | Deterministic tests cover AC-02 to AC-12, including all reducer actions, all validation codes, migration, round trip, view model, storage paths, failures, UI flows in both languages, mobile widths and the offline build; the evidence records the actual commands and observed results. |
| AC-14 | The required API exports compile with the declared signatures, pure core files stay free of React, browser, storage, network, clock and random imports, each of the five part evidence fields is non-blank and the capstone notes fit within the 2,000-character limit. The evidence lists files, commands, exit statuses, design decisions, all sample derivations and limits, labels all data and rules fictional with the source and date above, and stays inside C06 scope. |
