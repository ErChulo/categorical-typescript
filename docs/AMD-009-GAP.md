# AMD-009 gap matrix

Baseline: AMD-009 revision 1.0, gate G29. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-Q01 to R-Q21 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-15 at commit `e4c3173`, with these changes in the working tree.

## Summary

- The tree has 22 authored lessons, a small practice set, one checked exercise and a twelve-item
  M13 and M14 pilot in the exercise bank.
- `exerciseBank.ts` defines the bank item schema, validator, counting report and target gaps.
  The bank holds twelve verified M13 and M14 items with stable ids `B-MA02-0001` to `0012`.
- The lesson schema holds practice items and one exercise per lesson. It still has no primary group,
  difficulty level, reference solution, fixture set or review status; those live in the bank schema.
- The assessment screen grades practice attempts and keeps attempt history with a three-attempt
  limit. It has no hints, no spaced review and no bank filter.
- No compiler or run environment exists in the page, so expected compiler failures, runtime
  outcomes and executable MA06/MA07 artifacts are blocked (OI-006, OI-035, ADR 0014).
- The bank report checks duplicates, group minima, domain minima and the L1–L6 floors. Code and
  near-duplicate adjudication, a coverage matrix and a manual review register are still missing.
- 0 of 21 subgates are met. 8 are `PARTIAL`: G29.02 (group minima checked; 12 MA02 items), G29.03
  (reviewed concepts have practice; most do not), G29.04 (bank schema, validator and report; 12 MA02
  items), G29.15 (grading accepts listed alternatives), G29.16 (attempt history and the attempt
  limit), G29.17 (module-level prerequisite tests), G29.18 (both dictionaries, both shell lessons
  and twelve bilingual M13 and M14 items) and G29.19 (progress export/import and the offline build).

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G29.01 | Twelve verified M13 and M14 items, a small practice set and one checked exercise per lesson | 1,013 more verified exercises, 580 mechanics and 433 mathematical or applied | Bank schema, then authoring waves |
| G29.02 | `npm run report:bank` checks all 27 group minima against verified counts; MA02 has 12 of 80 | Items in every group | Authoring waves |
| G29.03 | 11 reviewed concepts name assessed items; the registry covers 43 modules | Practice for the 80 planned concepts, and level coverage for major constructions | Authoring waves |
| G29.04 | `exerciseBank.ts` item schema, validator and `npm run report:bank`; twelve verified M13 and M14 items with group, level, domain and concept metadata | Items in every group | Authoring waves |
| G29.05 | `docs/EXERCISE-BANK-REPORT.md` shows twelve items: L2 has 4 and L3 has 8. The L1 floor and the applied L5–L6 floor fail | Verified items across L1–L6 | Authoring waves |
| G29.06 | Duplicate id and normalised duplicate prompt checks, with tests | Code and near-duplicate detection, and manual adjudication | Duplicate register and tooling |
| G29.07 | Nothing | Official-source derivation and pinned-compiler evidence for mechanics | Provenance records, then fixtures |
| G29.08 | Nothing | Imperative, functional and advanced practice, with compile and runtime split | Mechanics authoring |
| G29.09 | Nothing | 10 MA06 and 5 MA07 exercises in each domain | Domain authoring |
| G29.10 | Nothing | S01–S08 tasks with executable, recoverable artifacts | Blocked by the execution decision |
| G29.11 | Nothing | Foundational exercises with reference solutions | Authoring in M11, M12 and M16 |
| G29.12 | Nothing | Dimensional exercises with counterexamples and conventions | Authoring after AMD-008 content |
| G29.13 | Nothing | Exercises on the five relations | Authoring in M06, M10 and M14 |
| G29.14 | The twelve M13 and M14 items have bilingual reference solutions and fixture identifiers; no fixture is executable and no item check runs | Item checks that execute the solutions, expected failures and numeric fixtures | Authoring waves, then executable fixtures |
| G29.15 | The exercise check accepts listed alternatives; the M13 and M14 assessments each use a self-check five-point rubric per criterion that adds no points and 10 engine-checked exact answers; a part scores 20 only when both exact answers are correct, and a blank or wrong answer is a critical error; prose is not graded | Alternative-solution grading for prose and an indeterminate result | Grading extension |
| G29.16 | Attempt history and a three-attempt limit | Bank practice, hints and review scheduling | Practice interface |
| G29.17 | Module-level prerequisite tests | A check that every exercise uses only introduced concepts | Registry links to exercises |
| G29.18 | Both dictionaries, both shell lessons and twelve bilingual M13 and M14 bank items | Bilingual grading reasons and bilingual items in every group | Authoring, checked per exercise |
| G29.19 | Progress export/import and the offline build | Project persistence and execution in the restricted environments | Blocked by OI-006 and OI-035 |
| G29.20 | Nothing | The manual audit and the duplicate register | Editorial pass after the bank exists |
| G29.21 | The four checks pass | Passing results for G01–G28 | Grows with each later phase |

## Work order

1. Define the exercise bank schema and its validator: ids, group, level, domain, concepts,
   prerequisites, provenance, rubric, solution, fixtures and review status. **Done; the bank has
   twelve M13 and M14 items.**
2. Inventory the existing practice items and the checked exercise. Count them only after they meet
   the schema and the source rules. **The twelve M13 and M14 practice items are inventoried; the
   other authored lessons are not.**
3. Add the concept registry (AMD-007), so every exercise can name its concepts. **Done for all 43
   modules.**
4. Author a pilot band per group, then the full minima in prerequisite order.
5. Add the bank to the practice interface: filters, hints, attempts and cumulative review.
6. Add duplicate detection and the coverage, difficulty and domain reports. **Duplicate prompts,
   difficulty, group and domain gaps are done; the coverage matrix and near-duplicate review remain.**
7. Run the manual audit of every family, every major construction and all 105 complete tasks, plus
   10% of the remaining bank.
8. Execute G29 and the full regression suite, then record each result.

## Blockers

- **Volume:** 1,025 verified exercises is the largest authoring task in the programme. The bank
  cannot pass on existing content; the eight lessons hold only a small practice set.
- **Execution:** OI-006 and OI-035. ADR 0014 keeps checks on the Node side. G29.10 and G29.19
  cannot pass until learner projects can compile and run.
- **Sources:** mechanics exercises need official TypeScript sources with lawful snapshots, and
  mathematics needs primary references (AMD-002, AMD-003).
- **Prerequisites:** the AMD-007 registry exists, but 82 concepts still need a lesson and an exercise.
- **Content volume:** OI-013 tracks the offline bundle size as the bank grows.
- **Editorial review:** the manual audit needs a reviewer. Automation checks metadata and counts; it
  cannot prove instructional quality.
