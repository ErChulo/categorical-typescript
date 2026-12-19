# Grading

Status: phase 6, P2. The rules live in `packages/course-core/src/grading.ts`. The assessment screen
runs them, and every attempt is stored in the progress record.

## Numbers

From the owner specification §9, restated in R-E03:

| Rule | Value |
|---|---|
| Pass mark | 90 out of 100 |
| Parts per assessment | 5 |
| Points per part | 20, whole numbers only |
| Critical errors allowed | 0 |
| Pass without evidence | never |
| Retry variants | 3 (R-B04) |

The five parts carry equal weight, so the score is the sum. The part ids are chosen by the
assessment author (`syntax`, `safety`, and so on); the engine does not name them.

## One attempt

`gradeAttempt(input)` returns an attempt or a rejection.

An attempt holds the assessment id, the ISO time, the variant, the hint count, the five part
scores, the critical errors, the score, the status and the reasons.

The status is decided in this order:

1. `MISSING_EVIDENCE` — a part has blank evidence. This wins over a high score.
2. `CRITICAL_ERROR` — at least one critical error is listed. This also wins over a high score.
3. `PASSED` — the score is 90 or more.
4. `BELOW_THRESHOLD` — anything else.

The engine rejects an attempt with four or six parts, a part scored twice, points outside 0 to 20,
a fraction of a point, a variant outside 1 to 3, a negative hint count, a bad date or a repeated
critical error. A rejected attempt changes nothing. A blank or wrong exact answer from a reviewed
assessment is passed to `gradeAttempt` as a critical error, so it blocks a pass even at 100 points.

## Retries

`recordAttempt(input, history)` refuses:

- any attempt after a pass;
- a fourth attempt;
- a variant that the history already used.

`nextVariant(history)` returns the lowest unused variant, or `null` when the history is full or the
assessment passed. It uses the same pass and limit rule as `recordAttempt`, in one helper.
`summarizeAttempts(history)` reports the count, the best score, the total hints and the last status.
It does not repeat the variant list, because the history already holds it.

## From a pass to a module state

`markModulePassed(record, module, attempt, now, context)` in `progress.ts` is the only core
function that writes a pass:

- the module must have a reviewed assessment in `context`;
- every prerequisite module must be passed;
- every authored lesson must be complete;
- the attempt must belong to the module, exist in the stored attempt history and have passed;
- the full candidate record must pass `validateImportedProgress` (strict shape and semantic validation);
- the first pass time is kept.

`addAttempt` and `markLessonComplete` take the same content context and validate the candidate
record with `validateImportedProgress` before writing; `addAttempt` allows a valid reviewed
passing attempt to wait until the lessons complete, but only `markModulePassed` writes
`passedAt`. They
refuse a locked module, invalid or mismatched attempts, an attempt after a pass, a reused variant
and a fourth attempt. A failed attempt leaves the record unchanged, so the module stays
`IN_PROGRESS`. The run, chapter-cycle, run-attempt and run-archive transitions (`addRun`,
`addChapterCycle`, `addRunAttempt`, `replaceRun`) also take the content context and reject a
candidate that fails the same shape and semantic validation. Capstones use one shared gate,
`capstoneGateProblems` in `capstone.ts`. `markCapstonePassed` in `progress.ts` looks up the
capstone, pre-validates the record with a pending pass allowed, builds the candidate pass, then
validates that candidate through `validateImportedProgress`, which reads the shared gate;
`progressImportProblems` and storage validation call the same gate for every capstone entry. A capstone pass requires a
reviewed `CapstoneAssessmentDefinition` in `context.capstoneAssessments` (the passed `capstone`
argument cannot upgrade review status), a stored passing capstone attempt with that capstone id
and the five reviewed part ids, passed prerequisite modules or capstones, a pass date not before
the record, a prerequisite pass or the passing attempt, and non-blank evidence within the raw
2000-character schema limit. Whitespace padding cannot bypass that limit because the gate
measures raw `evidence.length`; `addCapstoneAttempt` stores attempts only for a reviewed capstone
assessment with passed prerequisites, and copied module attempts or wrong part sets fail
validation. A pending passing attempt is valid only inside the pass transition: import and save
reject a capstone with a passing attempt but no `passedAt`, so callers must complete both
transitions before persisting. C01, C02, C03, C04, C05 and C06 are the reviewed required capstone pilots and optional D01, D02, D03, D04 and D05 are reviewed optional domain pilots (ADR 0015, ADR 0016, ADR 0017, ADR 0018, ADR 0019, ADR 0020, ADR 0021, ADR 0022, ADR 0023, ADR 0024, ADR 0025): the app
registers all eleven five-part assessments, the bilingual briefs and review records are in
`docs/capstones/`, and a checks-only gate checks exact answers, evidence and notes without
compiling or running project source. The remaining optional domain capstone (D06) stays review-pending;
completion remains unreachable because modules other than M13 and M14 have no reviewed
assessment and cannot pass (OI-026, OI-041). The pure
state machine still checks prerequisites first and never lowers a state; records from storage or
import are validated before the app uses them.

## Tests

`packages/course-core/src/grading.test.ts` covers the constants, the exact pass mark, one point
below it, a critical error at full score, blank evidence, hints, malformed attempts, the three
attempts, a reused variant, an attempt after a pass, the next variant and the summary.
`assessment.test.ts` covers the five-part schema, a four-part rejection, a missing exact-answer
check, exact-answer scoring (20 per part only when every check in the part is correct), normalized
exact answers and the critical error that blocks a pass with a wrong answer. It also covers the
capstone assessment registry parser and validator: the empty registry and a reviewed five-part
definition parse, malformed or four-part definitions fail, and the direct validator enforces five
parts, capstone membership, unique parts and checks, and rubric totals. `content.test.ts`
validates the real M13 and M14 definitions, a wrong blueprint count, a rubric total other than 20,
a duplicate check id, the ten exact answers and the 0-or-20 reviewed part score for each
assessment. Content tests also validate the real C01, C02, C03, C04, C05, C06, D01, D02, D03, D04 and D05 capstone registries and their one hundred ten
verified answers. `importValidation.test.ts` covers accepted records and rejects forged or inconsistent
revision, module, lesson, attempt, pass, capstone and run data. `progress.test.ts` covers the module pass: lessons first, a missing
prerequisite refused, a failed attempt refused, an invented attempt refused, a pass with no
reviewed assessment refused, a draft or blocked assessment refused, a stored reviewed attempt
with self-awarded part points refused, shape-invalid candidate records refused, a passed attempt
reaching PASSED, and the first pass time kept. It also covers stored attempts, the order,
locked-module refusals, the version 1 migration and the rejection of a malformed attempt on
import. `courseRun.test.ts` covers direct refusals of invalid run, cycle, attempt and archive transitions, including an attempt started after its run
was archived. `completion.test.ts` proves the shared capstone gate directly: a reviewed capstone
with no passing attempt or only a failing attempt, a pass before its passing attempt or a
prerequisite pass, copied module evidence, blank or oversized/padded evidence, a missing
reviewed capstone assessment and an invalid candidate record are refused; a synthetic reviewed
capstone passes only after `addCapstoneAttempt` stores a passing attempt, and a version 3
capstone pass migrates to an empty attempt list that the gate rejects.
`importValidation.test.ts` rejects the same impossible capstone records on import, accepts a
synthetic reviewed pass only with a passing attempt history and ordered prerequisites, covers
capstone attempt/pass schema round trips, rejects an attempt after its run was archived and a
run archived before completion, and keeps reference answers locked for forged and shape-bad
records. `code.test.ts` covers the capstone `.PROJECT` and `.NOTES` draft schema and limits
(tested as `C01.PROJECT` and `C01.NOTES`). `progressStore.test.ts` proves an attempt survives a save and a load, a reviewed test-context
capstone attempt and pass round-trip through IndexedDB and the `localStorage` fallback while the
default context rejects that record on save, a rejected IndexedDB text falls back to the last
valid copy, a hand-edited pass is rejected on load, fallback and save, a shape-bad record is
refused on save, save keeps the previous copy, and the preview mirror rejects a forged pass. `ProgressContext.test.tsx` calls the provider entry points
directly: a reviewed submission without exact answers is refused, wrong answers recompute zero
points and a critical error despite self-awarded input, an attempt that grading accepts but
stored-order validation rejects returns an error, a locked module refuses an attempt,
`submitCapstone` delegates to the core gate without a second prerequisite check and refuses a
locked capstone, an unknown capstone and an unreviewed capstone with valid pilot prerequisites
without changing the record, and `importRecord` rejects forged or shape-bad records without
changing the current record. `CapstonePage.test.tsx` uses a test-only reviewed C01 definition
through the mocked content registry: the provider recomputes exact answers, records a failing
attempt, passes on variant 2 after a failing variant 1, refuses a reused variant and a locked,
unknown or unreviewed capstone, leaves a passing attempt unrecorded when notes are blank, passes
with notes, and commits the unreviewed delegation through `submitCapstone` to state and
`recordRef`; the screen records a failed attempt, shows its history and advances the variant,
keeps a passing attempt out when notes are blank, passes only after notes are filled, records a
passing second variant, ignores a double submit within one second, shows the exhausted
three-attempt state with no form, renders the Spanish rule and evidence warning, and renders no
part score before submission. `AssessmentPage.test.tsx` renders the real reviewed M13 form,
proves no part score, total or criterion credit appears before submission, checks the stored
result and history afterward, proves the shared double-submit guard stores at most one attempt,
and checks the Spanish rule and evidence warning without a pre-submit score.
`integrity.entrypoints.test.tsx` calls
the core mutations, capstones, run transitions, storage hydration and save, preview mirror
reads and preview status, the reference-answer gate and the provider lesson, reviewed-attempt,
attempt-limit and import entry points with invalid, forged and hand-edited records. It also shows a test-only reviewed capstone passing only with valid reviewed M13 and M14 passes
and a stored passing capstone attempt added through `addCapstoneAttempt`, round-trips the
capstone attempt and pass through schema serialization and export/import, and refuses blank
evidence, forged capstone storage/import and imports without reviewed assessment or attempts. `grading.test.ts` also checks the two text caps and that three full
attempts fit inside one record.

## In the app

`/:lang/assessment/:moduleId` runs one attempt. The fallback has five parts with stable ids
(`explain`, `inputs`, `steps`, `check`, `failure`), one written answer per part, and a self-mark of
0, 10 or 20 points per part. The fallback rubric is a table above the form with one row per part
and one column for each mark. The engine still decides the status, and a part with no answer
returns `MISSING_EVIDENCE`.

M13 and M14 use the agent-reviewed assessments instead. `apps/web/src/content/assessments.json`
maps each module's five parts to six verified bank items (twelve items in total). Each part has
four self-check criteria of five points and two short exact-answer checks for the deterministic
facts. The form shows the part prompt, the exact-answer questions, the evidence field and a
self-check list of criteria. `gradeReviewedAssessment` gives a part 20 points only when both
exact answers in that part are correct and 0 otherwise; the attempt score is the sum, 0 to 100.
The rubric criteria are a self-check guide: ticking them adds no points, and the engine never
reads the checklist. `factCheckErrors` compares each normalized short answer with its accepted
forms; a blank or wrong answer is a critical error and makes its part score 0. A learner who
checks every rubric box with a wrong or blank exact answer therefore gets `CRITICAL_ERROR` at 80
or less and does not pass. The rubric text does not print the exact answers; it says what a
complete answer does. The assessment page builds one critical error per blank or wrong answer
before it calls `submitAttempt`. Reference answers are hidden until no retry remains: `referenceAnswersUnlocked` requires a
reviewed assessment, passed module prerequisites, a record that passes strict shape and semantic
validation, and no unused retry (`nextVariant(history)` is null, after a pass or after all three
attempts are used). A module pass with a reviewed assessment needs all ten exact answers correct, non-blank
evidence for all five parts and an attempt within the limit. The engine does not grade prose. The review
was done by agents on 2026-12-15; it is not a human editorial pass or Spanish certification.

A module in the LOCKED state does not show the form and cannot store an attempt. A submit within
one second of the last accepted one is ignored, so a double click cannot use up a retry.
`ProgressProvider.submitAttempt` recomputes reviewed scores and critical errors from the exact
answers with `reviewedAttemptInput` and refuses a reviewed submission without answers, so a
caller cannot send self-awarded part scores. If `addAttempt` rejects the graded attempt, the
provider returns that error and keeps the current record. `ProgressProvider.importRecord`
validates the record again with `validateImportedProgress` before it replaces the current record.

`AssessmentPage` and `CapstonePage` share one reviewed-attempt implementation in
`apps/web/src/components/ReviewedAttempt.tsx`: the five-part form, submission grading, status
keys, last-attempt result card and attempt history. The form computes the grade only inside its
submit handler and renders no part score, running total or criterion credit before the provider
stores an attempt. Part scores and reasons appear only in the stored-attempt result card and
history, so candidate exact answers cannot be probed without spending a variant.

## Text limits

One part may carry 2000 characters of evidence, and one critical error may carry 500 characters.
The engine rejects a longer value, the answer box has the same limit, and the import schema uses
the same numbers. Capstone pass evidence has the same 2000-character schema limit and the shared
gate checks the raw length before trimming, so whitespace padding cannot slip past it. A full
course of 43 modules with three graded attempts at a realistic 400-character evidence paragraph
per part measured 533,492 characters. A record with the longest allowed evidence can exceed the
1 MB limit; the store refuses it and keeps the earlier copy. Reset and restart also refuse a
candidate record over the limit, so the app does not write a record that it cannot load again.
Archived progress keeps at most two entries and drops the oldest when a new archive is recorded. Chapter-reset entries carry their chapter id and course-restart entries carry the archived run id; run history links read those stored ids, not timestamps, and version 5 archives derive the ids once during migration, resolving colliding cycle timestamps by archived module ownership and failing on a missing or ambiguous match. A chapter-reset archive must hold only modules and capstones inside that chapter's reset scope.

`ProgressProvider.markLesson` calls `markLessonComplete` with the real content context, so a
locked module, unknown lesson or unauthored lesson does not change the record.
`ProgressProvider.submitAttempt` calls `recordAttempt` with the stored history, so a fourth
attempt, a reused variant and an attempt after a pass are refused in the browser. The module
attempt is appended with `addAttempt`, the record uses schema 6, and capstone attempts use the
same attempt shape through `addCapstoneAttempt`. `ProgressProvider.submitCapstoneAttempt`
recomputes reviewed exact answers with `reviewedAttemptInput`, records the attempt through
`addCapstoneAttempt`, and when the attempt passes calls `markCapstonePassed` with the evidence in
the same operation; a refused pass gate leaves the record unchanged, so a passing attempt cannot
wait in storage. A capstone with no reviewed assessment delegates to `submitCapstone`, which
calls `markCapstonePassed` and returns the shared gate message; both branches commit through one
helper that updates state and the record ref. `CapstonePage` renders the shared reviewed
assessment form only when a reviewed `CapstoneAssessmentDefinition` exists; C01, C02, C03,
C04, C05, C06 and optional D01, D02, D03, D04 and D05 are the reviewed pilots, the remaining optional domain capstone (D06) stays review-pending, and Run is disabled. A version 1, 2, 3 or 4 file is migrated on
import; version 4 adds an empty archive, and the version 3 migration adds an empty capstone
attempt list, which the gate rejects for an old capstone pass.

After a passed attempt, `submitAttempt` calls `markModulePassed`, which itself requires a reviewed
assessment in the content context, a matching passing attempt in the stored history, complete
authored lessons and passed prerequisites. M13 and M14 are the only reviewed assessments. M13
has no module prerequisite: it is the entry point of the reviewed pilot because M01 to M12 have
no reviewed assessment. M13 needs both M13 lessons complete; M14 needs M13 passed and both M14
lessons complete; otherwise the attempt is stored and the module stays in progress. `markLesson`
then re-evaluates a stored passing attempt when the last lesson arrives, so a learner who passes
before the lessons is not stranded. The provider refuses an attempt while the module is LOCKED,
and the page hides the form and the reference answers until no retry remains. Storage load, legacy migration and the localStorage fallback and mirror call `parseProgressText`
then `validateImportedProgress` with the real content context; `save` calls
`validateImportedProgress` directly before it writes. A shape or integrity failure discards
the stored record, uses a fallback mirror only when that copy is valid, and refuses a save without
overwriting the previous copy. `readProgressMirror` validates before the preview gate, so a
forged pass cannot unlock a preview. The M13 and M14 lessons remain drafts because IC06 is
planned; the reviewed assessments are the pass gates, and the page shows the attempt as a pass
only when `markModulePassed` returns a record. No other module can become PASSED yet. Fresh
learner progress reaches M13 from the dashboard start card, and the next card links to the next
incomplete written lesson or to the assessment when all written lessons are done in a reviewed
module. It skips empty modules such as M15 after M14 passes and shows a clear state when no written
module remains;
browser tests cover these cases. The M14 browser test passes M13 through the interface first.

## Capstone workspace

`/:lang/capstone/:capstoneId` opens a capstone workspace only after the capstone's prerequisites
pass. C01 opens after M13 and M14 pass; C02 opens after C01; C03 opens after C02; C04 opens after
C03; C05 opens after C04; C06 chains after C05; optional D01 to D06 open after M13 and M14, with D01, D02, D03, D04 and D05 reviewed and D06 review-pending. A locked capstone renders no editor, notes field or submit control. The open
workspace stores TypeScript source and evidence notes as `<capstoneId>.PROJECT` and
`<capstoneId>.NOTES` drafts in the existing code store, so a reload and the progress export preserve them. The Run button is
disabled because the browser has no TypeScript compiler or execution sandbox (ADR 0014, OI-006,
OI-035).

When a reviewed capstone assessment exists, the page uses the shared `ReviewedAttempt.tsx` form
and history with its five parts, exact-answer checks, part evidence, self-check rubric, variant
and best score. The form shows no part score, running total or criterion credit before an
attempt is stored; scores and reasons appear only in the stored-attempt result card and history.
The submit button calls `ProgressProvider.submitCapstoneAttempt`, which recomputes the reviewed
score and critical errors from the exact answers with `reviewedAttemptInput`, grades with
`recordAttempt`, appends the attempt through `addCapstoneAttempt`, and when the attempt passes
calls `markCapstonePassed` with the evidence in the same operation. The provider does not
duplicate capstone lookup or prerequisite checks: the core shared gate owns prerequisites,
review status, attempt history, chronology and evidence limits. If the pass gate refuses the
evidence, no attempt or pass is written, and a submit within one second of the last accepted
attempt is ignored. The open workspace with no reviewed assessment keeps the evidence-only
`submitCapstone` button, which calls `markCapstonePassed`; the shared gate returns the refusal.
Progress schema 6 stores a capstone's nullable
`passedAt`, evidence and up to three graded attempts; version 3 records migrate with an empty
attempt list and fail the gate. `addCapstoneAttempt` records capstone attempts only when a
reviewed capstone assessment exists and prerequisites pass. C01, C02, C03, C04, C05 and C06 are the reviewed required checks-only pilots and optional D01, D02, D03, D04 and D05 are reviewed optional domain pilots (ADR 0015, ADR 0016, ADR 0017, ADR 0018, ADR 0019, ADR 0020, ADR 0021, ADR 0022, ADR 0023, ADR 0024, ADR 0025): their
workspaces record failed attempts and a pass with exact answers and notes, blank notes leave no
attempt or pass, and the remaining optional domain capstone (D06) stays review-pending with no
assessment, so an open-workspace submission for D06 returns
`Capstone D06 has no reviewed capstone assessment.` without changing progress. The shared form,
reviewed C01 through C06, D01, D02, D03, D04 and D05 flows and provider path are covered by `CapstonePage.test.tsx` with a
test-only reviewed C01 definition, by content tests for the shipped C01 through C06, D01, D02, D03, D04 and D05 registries
and reference answers, and by Chromium smoke tests (the C01 through C06 and D01 flows also have WebKit runs); `AssessmentPage.test.tsx` covers
the real M13 assessment. A forged pass in browser storage is discarded on load, and a forged
exported record is rejected on import. Course completion remains unreachable because modules
other than M13 and M14 have no reviewed assessment and cannot pass (OI-026, OI-041).

## Import validation

`validateImportedProgress` in `packages/course-core/src/importValidation.ts` runs in Settings and
again in `ProgressProvider.importRecord` before an imported record replaces the current one. It
checks the strict Zod record shape before the semantic rules, so extra fields, bad languages and
other shape errors fail as well. Storage load, fallback, mirror reads and save use the same helper;
`addAttempt`, `markLessonComplete`, `markModulePassed`, the run transitions and
`markCapstonePassed` validate their candidates with the same shape and semantic rules. After the
strict Zod parse, it rejects a wrong
course revision; unknown modules or lessons; duplicate or non-authored lessons; attempts whose
part total disagrees with the stored score or whose status and `passed` flag disagree with their
evidence, critical errors and score; reused, out-of-order, locked or after-pass attempts;
reviewed attempts with wrong part ids, part points other than 0 or 20, a full score with critical
errors or a zero part with no critical error; a `passedAt` without a reviewed assessment, a
passing attempt, all authored lessons and passed prerequisites; a reviewed pass with complete
lessons and prerequisites but no `passedAt`; unknown, empty or badly dated capstones; capstone attempts without a reviewed capstone
assessment, with unmet prerequisites, with copied or mismatched assessment evidence, or in
impossible order; a capstone pass without a reviewed capstone assessment, a stored passing
capstone attempt, passed prerequisites, ordered dates within the limit or non-blank raw
evidence; and invalid
or inconsistent run, cycle and run-attempt records, including unknown chapters or assessment ids,
cycle ids that do not match their chapter and number, assignments with an unknown bank item, an
item outside the reviewed assessment bank, the wrong blueprint id or version, an assignment
chosen after its attempt started, or an attempt started after its run was archived; a run cannot
be archived before it completed. Attempt validation rebuilds the graded outcome with
`gradeAttempt`: it checks the reasons and status, requires variants in 1, 2, 3 order, and for a
reviewed assessment requires each critical error to name a real part and check in assessment
order, with no error on a full part and at least one error on each zero-point part. M13 has no
module prerequisite, so an imported M13 pass needs its reviewed evidence and lessons; an imported
M14 pass is rejected without a valid M13 pass because M01 to M12 have no reviewed assessment.

## Not built

- The bank has twelve verified M13 and M14 items, not the 1,025-item target. It has no mechanics
  items and no critical-error catalogue beyond the M13 and M14 exact-answer checks (OI-026,
  OI-040).
- No automatic grader reads prose. The twenty exact answers across M13 and M14 are checked; the
  rubric criteria are a self-check guide and carry no points.
- Stored attempts keep the critical-error lines and part scores, not the typed exact answers.
- No bilingual reason strings. The engine returns English reasons; the screen shows them under an
  English label and translates the status itself.
- No reviewed assessment for M01 to M12 or M15 to M43. Only M13 and M14 have reviewed pass gates;
  M13 is the pilot entry with no module prerequisite, and M14 requires M13 passed.
- The capstone workspace, schema 6 capstone attempt/pass fields, shared gate and reviewed-attempt
  screen path exist, and drafts persist. C01, C02, C03, C04, C05 and C06 are the reviewed required
  capstone pilots and optional D01, D02, D03, D04 and D05 are reviewed optional domain pilots (ADR 0015,
  ADR 0016, ADR 0017, ADR 0018, ADR 0019, ADR 0020, ADR 0021, ADR 0022, ADR 0023, ADR 0024,
  ADR 0025): bilingual briefs, acceptance criteria and owner-delegated author review records are in
  `docs/capstones/`, and `CAPSTONE_ASSESSMENTS` holds all eleven five-part assessments. The
  checks-only gate records real C01 through C06, D01, D02, D03, D04 and D05 attempts and passes from
  exact answers, part evidence and notes without compiling or running project source. The remaining
  optional domain capstone (D06) has no brief or reviewed assessment and stays
  review-pending. The browser also cannot execute TypeScript
  (OI-006, OI-035, OI-041), and completion cannot be reached because modules other than M13 and
  M14 lack reviewed assessments and cannot pass (OI-026, OI-041).
- The static app bundles reference answers and runs every check in the learner's browser. It
  rejects forged imports, malformed or semantically invalid stored records, unearned module pass
  stamps, capstone records that fail validation, and locked preview or reference-answer access
  through the app's routes. C01 through C06 and optional D01, D02, D03, D04 and D05 are reviewed checks-only pilots, but there
  is no independent project-source verification (ADR 0014, OI-006, OI-035); the remaining optional
  domain capstone (D06) stays review-pending, and completion cannot be reached while modules other than M13 and M14
  lack reviewed assessments and passes (OI-026, OI-041). It does not stop a determined
  user from reading bundled answers or
  hand-building a fully consistent record that satisfies the same content rules. No backend, signed evidence or tamper-proof guarantee
  is claimed.
- No human review or Spanish certification. The bank and assessments were reviewed by agents.
- No validation evidence that a bank reference solution runs or compiles, so R-J06 stays partial.
  The `fixtures` fields are identifiers such as `M14-EVAL-TS2345` or `M13-CURRY-COUNT-81`; no
  fixture is executable yet.
