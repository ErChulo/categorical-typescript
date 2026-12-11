# AMD-009 gap matrix

Baseline: AMD-009 revision 1.0, gate G29. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-Q01 to R-Q21 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-11 at commit `1b9d951`, with this documentation change in the working tree.

## Summary

- The tree has three authored lessons, a small set of practice questions and one checked exercise.
  There is no exercise bank, no bank manifest and no counting report.
- The lesson schema holds practice items and one exercise per lesson. It has no primary group, no
  difficulty level, no domain, no reference solution, no fixture set and no review status.
- No exercise carries a stable bank id, a concept id or a source record.
- The assessment screen grades practice attempts and keeps attempt history with a three-attempt
  limit. It has no hints, no spaced review and no bank filter.
- No compiler or run environment exists in the page, so expected compiler failures, runtime
  outcomes and executable MA06/MA07 artifacts are blocked (OI-006, OI-035, ADR 0014).
- No duplicate check, coverage matrix, difficulty report or manual review register exists.
- 0 of 21 subgates are met. 5 are `PARTIAL`: G29.15 (grading accepts listed alternatives),
  G29.16 (attempt history and the attempt limit), G29.17 (module-level prerequisite tests),
  G29.18 (both dictionaries and both shell lessons) and G29.19 (progress export/import and the
  offline build).

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G29.01 | Three lessons, a small practice set, one checked exercise | 1,025 verified exercises, 580 mechanics and 445 mathematical or applied | Bank schema, then authoring waves |
| G29.02 | Nothing | The TS01–TS20 and MA01–MA07 counts, without double counting | Counting report from the bank |
| G29.03 | Nothing | Concept coverage and level coverage for major constructions | Registry, then per-concept quotas |
| G29.04 | Lesson-level ids only | Group, classification, prerequisite and difficulty metadata | Bank schema and validator |
| G29.05 | Nothing | The 5%, 40% and 25% distributions | Distribution report and tests |
| G29.06 | Nothing | Duplicate and near-duplicate detection, with manual adjudication | Duplicate register and tooling |
| G29.07 | Nothing | Official-source derivation and pinned-compiler evidence for mechanics | Provenance records, then fixtures |
| G29.08 | Nothing | Imperative, functional and advanced practice, with compile and runtime split | Mechanics authoring |
| G29.09 | Nothing | 10 MA06 and 5 MA07 exercises in each domain | Domain authoring |
| G29.10 | Nothing | S01–S08 tasks with executable, recoverable artifacts | Blocked by the execution decision |
| G29.11 | Nothing | Foundational exercises with reference solutions | Authoring in M11, M12 and M16 |
| G29.12 | Nothing | Dimensional exercises with counterexamples and conventions | Authoring after AMD-008 content |
| G29.13 | Nothing | Exercises on the five relations | Authoring in M06, M10 and M14 |
| G29.14 | The exercise check for command lines | Reference solutions, expected failures and numeric fixtures | Bank schema, then fixtures |
| G29.15 | The exercise check accepts listed alternatives; the written assessment is self-marked | Alternative-solution grading and an indeterminate result | Grading extension |
| G29.16 | Attempt history and a three-attempt limit | Bank practice, hints and review scheduling | Practice interface |
| G29.17 | Module-level prerequisite tests | A check that every exercise uses only introduced concepts | Registry links to exercises |
| G29.18 | Both dictionaries and both shell lessons | Bilingual prompts, feedback, solutions and grading | Authoring, checked per exercise |
| G29.19 | Progress export/import and the offline build | Project persistence and execution in the restricted environments | Blocked by OI-006 and OI-035 |
| G29.20 | Nothing | The manual audit and the duplicate register | Editorial pass after the bank exists |
| G29.21 | The four checks pass | Passing results for G01–G28 | Grows with each later phase |

## Work order

1. Define the exercise bank schema and its validator: ids, group, level, domain, concepts,
   prerequisites, provenance, rubric, solution, fixtures and review status.
2. Inventory the existing practice items and the checked exercise. Count them only after they meet
   the schema and the source rules.
3. Add the concept registry (AMD-007), so every exercise can name its concepts.
4. Author a pilot band per group, then the full minima in prerequisite order.
5. Add the bank to the practice interface: filters, hints, attempts and cumulative review.
6. Add duplicate detection and the coverage, difficulty and domain reports.
7. Run the manual audit of every family, every major construction and all 105 complete tasks, plus
   10% of the remaining bank.
8. Execute G29 and the full regression suite, then record each result.

## Blockers

- **Volume:** 1,025 verified exercises is the largest authoring task in the programme. The bank
  cannot pass on existing content; the two lessons hold only a small practice set.
- **Execution:** OI-006 and OI-035. ADR 0014 keeps checks on the Node side. G29.10 and G29.19
  cannot pass until learner projects can compile and run.
- **Sources:** mechanics exercises need official TypeScript sources with lawful snapshots, and
  mathematics needs primary references (AMD-002, AMD-003).
- **Prerequisites:** the bank needs the AMD-007 registry before it can prove concept order.
- **Content volume:** OI-013 tracks the offline bundle size as the bank grows.
- **Editorial review:** the manual audit needs a reviewer. Automation checks metadata and counts; it
  cannot prove instructional quality.
