# Grading

The rules live in `packages/course-core/src/grading.ts`, and `answerMatch.ts` compares the answers.
ADR 0031 has the reasons.

## Numbers

| Rule | Value |
|---|---|
| Pass mark | 80 out of 100: 8 of 10 questions |
| Parts per assessment | 5, with 20 points each |
| Points per question | 10 |
| Checks before the learner finishes | no limit, and none is stored |
| Explanation of a part | optional, no points |

## One question

`matchAnswer(check, response)` returns `match`, `wrong`, `unsure` or `blank`. A `match` counts. An
`unsure` answer counts when the learner compares it with the expected answer and confirms it. A `wrong`
or `blank` answer never counts, and a confirmation does not change that.

## One attempt

`gradeReviewedAssessment(parts, responses, confirmed)` gives the points of each part and two lists of
question ids: `missed` and `confirmed`. `reviewedAttemptInput` builds the attempt from the answers, so
the points that the page sends have no effect. `gradeAttempt(input)` returns an attempt or a rejection.

It rejects an attempt with four or six parts, a part scored twice, points outside 0 to 20, a fraction of
a point, a variant outside 1 to 4, a bad date, or a question listed twice. A rejected attempt changes
nothing.

`recordAttempt(input, history)` refuses an attempt after a pass, a used variant, and a new attempt that
does not pass. So the history of a new learner holds one attempt: the pass.

## Attempts from before ADR 0031

An attempt with no `missed` list follows the earlier rule: a pass mark of 90, evidence in each part, no
critical error and three attempts at most. The app reads these attempts and does not make new ones. A
learner with three failures has one place left for a pass.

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
parts, two questions in each part and a self-check rubric that adds no points. Each question can have a
`hint` for a wrong answer and a `why` for a right one. The reference answers appear after a pass.

## Capstones

`capstoneGateProblems` in `capstone.ts` is the one gate for a capstone pass: the prerequisites passed,
a stored attempt that passed and notes that are not blank. A pass means: answers checked, code not
verified.

## Completion

`completion.ts`: complete = all written modules + C01 to C06. Optional capstones, the Excel track and
roadmap modules do not count. There is no certificate.

## Limits

- The engine does not grade the text of the learner.
- No grade uses a compiler or a program run. Only the workbench has them, and it gives no grade (ADR 0030).
- The client contains the answers. Validation refuses a record that is not consistent. It cannot stop
  a person who controls the browser.
- Agents wrote and reviewed the assessments. No human expert reviewed them.
