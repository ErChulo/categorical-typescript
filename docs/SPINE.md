# The functional-modeling spine

The path of ADR 0032, as data in `packages/course-core/src/spine.ts`, shown first on the curriculum
page. It reuses the existing lessons. Agent-written; no human reviewed it.

Each module of the course asks many things. The path asks twelve questions and answers each with
whole modules, because most lessons build on their partner lesson. Every rule is fictional.

## Before you start

The learner can use a terminal, npm, `tsc`, a diagnostic and a test. Modules M01 to M04 teach this.

## Path

| ID | Question | Modules, in order |
|---|---|---|
| S01 | What values can this name hold? | M05, M06 |
| S02 | Which rule takes which input to which output? | M07 |
| S03 | How do two rules become one? | M08 |
| S04 | How does a sentence become a condition? | M09 |
| S05 | How do I build new types from types? | M10 to M16 |
| S06 | How do I write the algorithm once? | M17 |
| S07 | How do many results become one? | M21, M22, M23 |
| S08 | How do I report every error? | M25, M28 |
| S09 | What if a step needs the previous result? | M26 |
| S10 | How does a type show a failure? | M38, M40 |
| S11 | What did the compiler check, what did tests sample, what is proved? | M33, M34, M41 |
| S12 | Can one written rule become a tested typed module? | M36, M37 |

26 modules are on the path, 52 lessons. The other modules stay in the course and nothing moved:
M18, M19, M20, M24, M31, M39 and M42 are optional reading; M27, M29, M30, M32, M35 and M43 are
extensions.

## What checks the order

`apps/web/src/content/spine.test.ts`:

- each lesson that a path lesson requires comes before it;
- each sentence that names a lesson not yet reached is in a short list. Each one in the list only
  says that a later lesson explains more.

Three sentences in M34.L2, M40.L2 and M41.L2 assumed a lesson off the path. They were rewritten in
English and Spanish.

## Limits

- The test reads lesson references. It cannot find an idea that a lesson uses without naming its
  source.
- 52 lessons is not short. A shorter path needs lessons rewritten to stand alone.
- No learner has tried the path.
