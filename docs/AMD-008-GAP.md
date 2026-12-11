# AMD-008 gap matrix

Baseline: AMD-008 revision 1.0, gate G28. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-P01 to R-P17 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-11 at commit `1b9d951`, with this documentation change in the working tree.

## Summary

- No lesson covers quantities, units, dimensions or semantic roles. The two authored lessons are
  about the shell: they teach a prompt, a path and command lines.
- The curriculum has the right subjects in the right order (M06 values and types, M10 and M11
  products and coproducts, M16 records and unions, M21 generics, M22 monoids, M23 functors), but
  every one of those modules is a stub.
- No representation progression exists. The lesson schema has no field for a quantity, a unit or a
  semantic tag, and no fixture marks a compiler-accepted but semantically invalid interchange.
- No pension case study exists, so the mandatory liability example and its frequency convention
  are absent.
- No domain exercise uses dimensional or semantic reasoning, in any of the seven domains.
- The page has no TypeScript compiler and no run environment, so runtime validation, negative
  compiler tests and executable exercises are blocked (OI-006, OI-035, ADR 0014).
- 0 of 17 subgates are met. 1 is `PARTIAL`: G28.15 (module graph, both dictionaries and the
  provenance checks exist; no concept registry and no dimensional assessment).

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G28.01 | Nothing | Informal dimensional reasoning before formal constructions | A lesson in M00 or M06, with sources |
| G28.02 | Nothing | Magnitude, unit, dimension and role explained as distinct | Same lesson |
| G28.03 | Nothing | Correct operations, conversions and their limits | Same lesson, with fixtures |
| G28.04 | Nothing | An explicit statement of the analogy's limits | Lesson text in M06 and M10 |
| G28.05 | Nothing | Product input type, multiplication, contract and composition kept apart | M08 and M10 content |
| G28.06 | Nothing | Alias, tagged and advanced representations in order, with tested guarantees | M11, M16 and M21 content, with tests |
| G28.07 | Nothing | Positive and negative fixtures for dimensions and roles | Fixture set, after M16 |
| G28.08 | Nothing | Conversion and affine rules, with round-trip checks | Lesson and tests, after M11 |
| G28.09 | Nothing | The pension liability example with a stated convention | Case-study milestone in M10 and C04 |
| G28.10 | Nothing | Same-unit meanings and missing versus zero | M38 content and fixtures |
| G28.11 | Nothing | One complete exercise in each of the seven domains | Domain authoring, after schema support |
| G28.12 | The storage layer validates imported progress | Runtime validation of learner input, with a type assertion counterexample | Blocked by OI-006 and OI-035 |
| G28.13 | Nothing | A consistent but incorrect formula and its independent check | Fixture and test |
| G28.14 | Nothing | Dimension algebra compared with type algebra and 0 and 1 | M22 and M12 content |
| G28.15 | Module graph, both dictionaries, provenance checks, six grammars | Concept registry and dimensional assessments | AMD-007 registry, then content |
| G28.16 | Progress export/import and the offline build | Compile, run, test and reopen for a project | Blocked by the execution decision |
| G28.17 | The four checks pass | Passing results for G01–G27 | Grows with each later phase |

## Work order

1. Add the concept registry and the prerequisite check (AMD-007), so dimensional concepts have ids.
2. Extend the lesson schema for quantity, unit, semantic tag and fixture fields.
3. Write the informal dimensional lesson in M06, with sources.
4. Write the representation progression in M11, M16 and M21.
5. Extend the pension case study with the liability, frequency and funded-status milestones.
6. Author the seven domain exercises, each with positive and negative fixtures.
7. Add runtime validation content when the execution boundary is decided.
8. Collect G28 evidence and record each result.

## Blockers

- **Execution:** OI-006 and OI-035. ADR 0014 keeps TypeScript checks on the Node side. G28.12 and
  G28.16 cannot pass until the page can compile and run learner code.
- **Sources:** physics, actuarial and type-theory claims need manifest records with lawful snapshots
  before the content is written (AMD-002).
- **Prerequisites:** the formal representations need the AMD-007 registry and the lesson schema
  extension before their lessons can state a prerequisite.
- **Content volume:** OI-013 tracks the offline bundle size as the lessons grow.
- **Editorial review:** the mathematical and actuarial checks need a reviewer; automation only
  checks metadata.
