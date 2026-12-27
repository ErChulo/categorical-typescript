# The functional-modeling spine

Phase 1 of ADR 0032. This is a plan. No lesson has moved or changed. Agent-written; no human
reviewed it. The order was chosen from the lesson titles and module prerequisites, not from a
full reading of each lesson.

One module asks one question. Each module gets one lesson pair. Every rule is fictional.

## Before you start

The learner can use a terminal, npm, `tsc`, a diagnostic and a test. Modules M01 to M04 teach
this and stay as an optional setup appendix.

## Order

```text
S01 types -> S02 functions -> S03 composition -> S04 products and sums
                                                        |
S08 folds <- S07 functors <- S06 failure <- S05 predicates
   |
S09 validation -> S10 dependent steps -> S11 laws -> S12 capstone
```

S08 comes before S09 because collecting all errors needs a way to combine them.

## Modules

| ID | Question | Source lessons |
|---|---|---|
| S01 | What values can this name hold? | M05.L1, M06.L1, M06.L2, M15.L1, M21.L2 |
| S02 | Which rule takes which input to which output? | M07.L1, M07.L2, M13.L1, M13.L2 |
| S03 | How do two rules become one? | M08.L1, M08.L2 |
| S04 | How do I say "and" and "or"? | M10, M11, M14.L2, M16 |
| S05 | How does a sentence become a condition? | M09, M15.L2, M33 |
| S06 | What if there is no answer? | M12, M38 |
| S07 | How do I write the algorithm once? | M17, M23 |
| S08 | How do many results become one? | M21.L1, M22, M28 |
| S09 | How does unknown data become typed data, with all its errors? | M25, M40.L2 |
| S10 | What if a step needs the previous result? | M26 |
| S11 | What did the compiler check, what did tests sample, what is proved? | M34.L2, M41 |
| S12 | Can one written rule become a tested typed module? | M36, M37 |

## Every existing module

| Fate | Meaning | Modules | Count |
|---|---|---|---:|
| Spine | Source material for S01 to S12 | M05 to M17, M21, M22, M23, M25, M26, M28, M33, M34, M36, M37, M38, M40, M41 | 26 |
| Appendix | Optional reading | M01, M02, M03, M04, M18, M19, M20, M24, M31, M39, M42 | 11 |
| Archive | Kept, not on any path | M27, M29, M30, M32, M35, M43 | 6 |

Lessons of spine modules that no row above names (M05.L2, M14.L1, M34.L1, M40.L1) go to the
appendix.

## Risks for Phase 3

- A source lesson can use an idea from a module that now comes later or left the path. Read each
  source lesson for this before you rewrite it.
- The source material is about twice the size of 12 lesson pairs. Cutting is the main work.
- ADR 0032 has open points. R-B01 must be decided before a lesson moves to the archive.
