# AMD-007 gap matrix

Baseline: AMD-007 revision 1.0, gate G27. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-O01 to R-O21 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-11 at commit `a3cb5e6`, with this documentation change in the working tree.

## Summary

- A concept registry schema and its prerequisite validator now exist, with seven M01 concepts.
  The registry does not cover the other modules yet.
- The module graph is acyclic, has unique ids and is tested. That is the only foundation check
  that runs today.
- M06 (values, types, sets), M09 (logic), M10 to M14 (products to universal properties), M15
  (structural typing), M23 (functors), M25 (applicative), M26 (monads) and M38 (Option, Result)
  are stubs. Two shell lessons are the only authored content.
- The order has two foundational defects: M09 (logic) runs after M07 and M08, and Option is first
  used as an instance in M26 before M38 teaches it. AMD-007 requires both before their dependent
  constructions.
- The lesson schema has no IC01–IC16 field and no concept ids. No manual foundational audit exists.
- 0 of 21 subgates are met. 4 are `PARTIAL`: G27.02 (module graph only), G27.16 (module-level
  prerequisite test), G27.17 (written assessment only) and G27.18 (UI parity only).

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G27.01 | `concepts.ts` schema and validator; `concepts.json` holds seven M01 concepts | Concepts for the other modules, and a registry-wide review | Extend `concepts.json` module by module |
| G27.02 | `validateCurriculum` checks module ids, acyclicity and baseline coverage | A concept graph with the same checks | Registry work |
| G27.03 | M06 and M09 are listed | Logic taught before morphisms and composition | Move M09 before M07; migrate progress |
| G27.04 | The lesson schema requires a version and a feature list | Lessons that teach syntax before it is used | Content work in M03, M06 and M15 |
| G27.05 | M12 is listed as initial and terminal objects | Lessons on 0, 1, null, undefined, void and never | M12 content, before Option |
| G27.06 | M10, M11, M13 and M14 are listed | Cardinality, isomorphisms and worked examples | Content and fixtures |
| G27.07 | The lesson schema itself uses a discriminated union | A lesson that separates an ordinary union from a disjoint union | M11 content |
| G27.08 | Nothing | The ten-step derivation and its valid and invalid examples | M11 and M16 content |
| G27.09 | M38 lists Option | The three representations, their limits and tests | M12 or M16 content, before M23 |
| G27.10 | Nothing | Nested options and a present null | Same lesson as G27.09 |
| G27.11 | Nothing | Object mapping, morphism mapping, construction and lifting kept apart | M23 content |
| G27.12 | Nothing | Identity and composition tests for a functor | M23 tests |
| G27.13 | A commutative-diagram IR with 36 fixtures | A lesson that separates a universal property from its representation | M14 and M10 content |
| G27.14 | `docs/ENVIRONMENT-MATRIX.md` lists the limits | Lessons that state the assumptions they need | M18, M21, M41 and M43 content |
| G27.15 | A chapter template in prose | IC01–IC16 in the schema and in reviewed lessons | Schema extension, then review |
| G27.16 | Module-level prerequisite tests | A check that every exercise uses only introduced concepts | Registry links to lessons and exercises |
| G27.17 | The written assessment with five parts | Concept and implementation assessment | Follows the registry and the exercises |
| G27.18 | Both dictionaries and both shell lessons | Equivalent instructional coverage | Content work, checked at each lesson |
| G27.19 | Nothing | A manual audit of the whole curriculum | Editorial pass after the registry exists |
| G27.20 | Ids and progress are unchanged so far | An expansion with a migration and preserved domains | Expansion ADR and migration test |
| G27.21 | The four checks pass | Passing G01–G26 | Grows with each later phase |

## Work order

1. Define the concept registry schema and the prerequisite validator, with tests for a missing id,
   a cycle, an order violation and a missing assessment.
2. Audit the curriculum concept by concept and record the result in this file.
3. Decide the curriculum expansion: the first lesson, the logic order and the Option placement.
4. Extend the lesson schema with IC01–IC16, concept ids and stage outputs.
5. Write the foundational lessons with sources, in prerequisite order.
6. Run the curriculum-wide manual audit, then collect G27 evidence.

## Blockers

- **Sources:** set theory, logic, type theory, category theory and TypeScript claims need manifest
  records with lawful snapshots before the content is written (AMD-002).
- **Progress:** moving M09 and adding M00 changes the gated order, so a migration and a test are
  needed (OI-032).
- **Content volume:** OI-013 tracks the offline bundle size as the curriculum grows.
- **Editorial review:** the manual audit needs a reviewer; automation only checks metadata.
