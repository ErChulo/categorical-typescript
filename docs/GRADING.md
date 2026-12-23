# Grading

The rules live in `packages/course-core/src/grading.ts`. The assessment screen
runs them, and every attempt is stored in the progress record.

## Numbers

From the owner specification §9, restated in R-E03:

| Rule | Value |
|---|---|
| Pass mark | 90 out of 100. One wrong exact answer costs 20 points, so the real rule is 10 of 10 |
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

## Modules

`markModulePassed` in `progress.ts` is the only core function that writes a module pass. It needs an
assessment for the module, a stored attempt that passed, all written lessons complete and a pass of
each prerequisite module that has lessons. A module on the roadmap is not a gate. Prerequisites are
advice for lessons, so every written lesson opens from fresh progress.

Progress schema 7 holds `waivedPrerequisites` and `earlierPractice`. When a new course revision adds a
gate to a module, a learner with work in that module keeps the old rule. The self-marked practice of
revision 2026.1 stays in the record and does not use an attempt.

## Assessments

`apps/web/src/content/assessments.json` holds one assessment for each written module. Each has five
parts, two exact answers in each part and a self-check rubric that adds no points. A part scores 20
only when its two answers are correct. The reference answers appear after a pass or three attempts.
After three failed attempts, a chapter reset starts a new cycle with three attempts.

## Capstones

`capstoneGateProblems` in `capstone.ts` is the one gate for a capstone pass: the prerequisites passed,
a stored attempt that passed and notes that are not blank. A pass means: answers checked, code not
verified.

## Completion

`completion.ts`: complete = all written modules + C01 to C06. Optional capstones, the Excel track and
roadmap modules do not count. There is no certificate.

## Limits

- The engine does not grade the text of the learner.
- The browser does not compile or run TypeScript (OI-006, OI-035).
- The client contains the answers. Validation refuses a record that is not consistent. It cannot stop
  a person who controls the browser.
- Agents wrote and reviewed the assessments. Only the author agent checked the M15 assessment. No
  human expert reviewed them.
