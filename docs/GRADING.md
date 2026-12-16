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

`markModulePassed(record, module, attempt, now)` in `progress.ts` is the only way to reach PASSED:

- every prerequisite module must be passed;
- every authored lesson must be complete;
- the attempt must belong to the module and have passed;
- the first pass time is kept.

A failed attempt leaves the record unchanged, so the module stays `IN_PROGRESS`. The state machine
still checks prerequisites first and still never lowers a state.

## Tests

`packages/course-core/src/grading.test.ts` covers the constants, the exact pass mark, one point
below it, a critical error at full score, blank evidence, hints, malformed attempts, the three
attempts, a reused variant, an attempt after a pass, the next variant and the summary.
`assessment.test.ts` covers the five-part schema, a four-part rejection, a missing exact-answer
check, exact-answer scoring (20 per part only when every check in the part is correct), normalized
exact answers and the critical error that blocks a pass with a wrong answer. `content.test.ts`
validates the real M13 and M14 definitions, a wrong blueprint count, a rubric total other than 20,
a duplicate check id, the ten exact answers and the 0-or-20 reviewed part score for each
assessment. `importValidation.test.ts` covers accepted records and rejects forged or inconsistent
revision, module, lesson, attempt, pass, capstone and run data. `progress.test.ts` covers the module pass: lessons first, a missing
prerequisite refused, a failed attempt refused, a passed attempt reaching PASSED, and the first
pass time kept. It also covers stored attempts, the order, the version 1 migration and the
rejection of a malformed attempt on import.
`apps/web/src/storage/progressStore.test.ts` proves an attempt survives a save and a load, and that
a rejected IndexedDB text falls back to the last saved copy. `grading.test.ts` also checks the two
text caps and that three full attempts fit inside one record.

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
before it calls `submitAttempt`. Reference answers are hidden until no retry remains: they appear
only when `nextVariant(history)` is null, after a pass or after all three attempts are used. A
module pass with a reviewed assessment needs all ten exact answers correct, non-blank evidence
for all five parts and an attempt within the limit. The engine does not grade prose. The review
was done by agents on 2026-12-15; it is not a human editorial pass or Spanish certification.

A module in the LOCKED state does not show the form and cannot store an attempt. A submit within
one second of the last accepted one is ignored, so a double click cannot use up a retry.

## Text limits

One part may carry 2000 characters of evidence, and one critical error may carry 500 characters.
The engine rejects a longer value, the answer box has the same limit, and the import schema uses
the same numbers. Three attempts of five full parts therefore stay well below the 1 MB record
limit: a record the app writes always loads again.

`ProgressProvider.submitAttempt` calls `recordAttempt` with the stored history, so a fourth
attempt, a reused variant and an attempt after a pass are refused in the browser. The attempt is
appended with `addAttempt`, and the record uses schema 3. A version 1 file is migrated on import.

After a passed attempt, `submitAttempt` calls `markModulePassed` only when a reviewed assessment
exists. M13 and M14 are the only such modules. M13 has no module prerequisite: it is the entry
point of the reviewed pilot because M01 to M12 have no reviewed assessment. M13 needs both M13
lessons complete; M14 needs M13 passed and both M14 lessons complete; otherwise the attempt is
stored and the module stays in progress. `markLesson` then re-evaluates a stored passing attempt
when the last lesson arrives, so a learner who passes before the lessons is not stranded. The
provider refuses an attempt while the module is LOCKED, and the page hides the form and the
reference answers until no retry remains. The M13 and M14 lessons remain drafts because IC06 is
planned; the reviewed assessments are the pass gates, and the page shows the attempt as a pass
only when `markModulePassed` returns a record. No other module can become PASSED yet. Fresh
learner progress reaches M13 and its assessment from the dashboard start card; after an M13 pass,
the dashboard next card leads to M14, and a browser test checks it. The M14 browser test passes M13
through the interface first.

## Import validation

`validateImportedProgress` in `packages/course-core/src/importValidation.ts` runs in Settings
before an imported record replaces the current one. After the strict Zod parse, it rejects a wrong
course revision; unknown modules or lessons; duplicate or non-authored lessons; attempts whose
part total disagrees with the stored score or whose status and `passed` flag disagree with their
evidence, critical errors and score; reused, out-of-order, locked or after-pass attempts;
reviewed attempts with wrong part ids, part points other than 0 or 20, a full score with critical
errors or a zero part with no critical error; a `passedAt` without a reviewed assessment, a
passing attempt, all authored lessons and passed prerequisites; a reviewed pass with complete
lessons and prerequisites but no `passedAt`; unknown, empty or badly dated capstones; and invalid
or inconsistent run, cycle and run-attempt records, including unknown chapters or assessment ids,
cycle ids that do not match their chapter and number, assignments with an unknown bank item, an
item outside the reviewed assessment bank, the wrong blueprint id or version, or an assignment
chosen after its attempt started. Attempt validation rebuilds the graded outcome with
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
- The static app bundles reference answers and accepts local storage edits; hiding them until no
  retry remains and validating imports catch casual errors, not a determined reader.
- No human review or Spanish certification. The bank and assessments were reviewed by agents.
- No validation evidence that a bank reference solution runs or compiles, so R-J06 stays partial.
  The `fixtures` fields are identifiers such as `M14-EVAL-TS2345` or `M13-CURRY-COUNT-81`; no
  fixture is executable yet.
