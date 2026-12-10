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
critical error. A rejected attempt changes nothing.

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

- every authored lesson must be complete;
- the attempt must belong to the module and have passed;
- the first pass time is kept.

A failed attempt leaves the record unchanged, so the module stays `IN_PROGRESS`. The state machine
still checks prerequisites first and still never lowers a state.

## Tests

`packages/course-core/src/grading.test.ts` covers the constants, the exact pass mark, one point
below it, a critical error at full score, blank evidence, hints, malformed attempts, the three
attempts, a reused variant, an attempt after a pass, the next variant and the summary.
`progress.test.ts` covers the module pass: lessons first, a failed attempt refused, a passed
attempt reaching PASSED, and the first pass time kept. It also covers stored attempts, the order,
the version 1 migration and the rejection of a malformed attempt on import.
`apps/web/src/storage/progressStore.test.ts` proves an attempt survives a save and a load, and that
a rejected IndexedDB text falls back to the last saved copy. `grading.test.ts` also checks the two
text caps and that three full attempts fit inside one record.

## In the app

`/:lang/assessment/:moduleId` runs one attempt. It has five parts with stable ids (`explain`,
`inputs`, `steps`, `check`, `failure`), one written answer per part, and a self-mark of 0, 10 or
20 points per part. The learner marks their own work and the screen says so. The engine still
decides the status, and a part with no answer returns `MISSING_EVIDENCE`.

The rubric is a table on the page, above the form, with one row per part and one column for each
mark: 20, 10 and 0. The 20 column says what a complete answer contains, the 10 column what a
partial answer leaves out, and the 0 column what counts as no answer. The criteria describe the
part prompts, not an exercise: an exercise bank does not exist yet (OI-026). The engine does not
read the rubric and does not check it. The rubric is marking guidance, not lesson content, so it
carries no source record.

A module in the LOCKED state does not show the form and cannot store an attempt. A submit within
one second of the last accepted one is ignored, so a double click cannot use up a retry.

## Text limits

One part may carry 2000 characters of evidence, and one critical error may carry 500 characters.
The engine rejects a longer value, the answer box has the same limit, and the import schema uses
the same numbers. Three attempts of five full parts therefore stay well below the 256 kB record
limit: a record the app writes always loads again.

`ProgressProvider.submitAttempt` calls `recordAttempt` with the stored history, so a fourth
attempt, a reused variant and an attempt after a pass are refused in the browser. The attempt is
appended with `addAttempt`, and the record uses schema 2. A version 1 file is migrated on import.

A pass is labelled a practice pass and does not call `markModulePassed`. Every lesson is still a
draft, and R-J14 forbids a draft counting toward a mastery gate. When a reviewed assessment
exists, the gate call is already present and tested.

## Not built

- No exercise bank, no reference solutions and no critical-error catalogue (OI-026). The
  rubric is marking guidance for the part prompts, not a worked answer.
- No bilingual reason strings. The engine returns English reasons; the screen shows them under an
  English label and translates the status itself.
- No reviewed assessment, so no module can pass in the browser yet.
- No validation evidence for a graded item, so R-J06 stays partial.
