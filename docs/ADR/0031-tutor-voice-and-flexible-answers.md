# ADR 0031: a patient tutor voice, and answers in the learner's own form

Date: 2026-12-26. Status: accepted. The owner decided this after reading the course.

## Context

The owner found the course hard to understand. The controlled style gave short statements with no
reasons between them. The answer checks compared text, so `7 cents` or `seven` failed where the author
had written `7`. One wrong answer failed an assessment, and three failures forced a chapter reset.

| Question | Decision of the owner |
|---|---|
| Voice | A patient tutor: problem, reason, idea, name. About 1.5 to 2 times longer |
| An answer that the page cannot judge | Show the expected answer. The learner says if the two mean the same |
| Pass rule | 8 of 10. The learner checks and corrects without a limit |
| Spanish | English and Spanish together, module by module |

## Decision

This ADR overrides three older rules: the controlled style of AMD-014, the pass mark of 90 with no
critical errors (R-E03), and the limit of three attempts (R-B04, R-E04). The amendments stay as the
owner wrote them.

### Voice

`skills/categorical-pedagogy/references/writing-rules.md` holds the rules. The mathematics, the code,
the ids, the sources and the fictional labels do not change with the voice.

### Answers

`answerMatch.ts` gives each answer one of four results. It is a pure function with no language model.

| Result | Meaning | What the page does |
|---|---|---|
| `match` | One of the accepted forms: `7`, `7.0`, `seven`, `siete`, `7 cents`, `yes, because...` | Counts it and shows the reason |
| `wrong` | The text clearly states another fact: `8` for `7`, `no` for `yes` | Gives a hint. It does not show the answer |
| `unsure` | Everything else, such as `7 or 8`, `not 7` or another unit | Gives a hint, then offers the comparison |
| `blank` | No answer | Asks for one |

The learner can confirm only an `unsure` answer. The attempt stores the ids of the confirmed answers,
and the result shows how many there are. A question about a compiler error is a closed question, because
nobody needs to remember the number of an error.

### Pass rule

1. Each of the ten questions gives 10 points. A pass needs 80.
2. The explanation of each part is optional and gives no points.
3. A check stores nothing. The page stores one attempt when the learner has 8 correct answers and
   finishes. So there is no limit, no failed attempt and no growth of the record.
4. The same rule holds for capstones. A capstone also needs notes that are not blank.

### Stored records

Progress schema 9 adds `missed` and `confirmed` to an attempt. An attempt with `missed` follows this ADR.
An attempt without it follows the earlier rule, so an old pass stays a pass and an old failure stays a
failure. A learner with three old failures can pass: there is a fourth place for the new attempt.

## Consequences

- A pass proves less than before. A learner can confirm an answer that is not the same, or read the
  expected answer and type it. The page shows the confirmed count, but it cannot detect this.
- The page needs a `hint` and a `why` for each question in both languages.
- The lessons get longer. If one becomes too long, split its paragraphs. Do not go back to short
  statements with no connection.
- A rewrite of 87 lessons can change a mathematical statement by accident. Each module is compared with
  its old text. No person has reviewed the mathematics or the Spanish.
