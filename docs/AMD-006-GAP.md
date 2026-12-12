# AMD-006 gap matrix

Baseline: AMD-006 revision 1.0, gate G26. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-N01 to R-N18 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-11 at commit `a3cb5e6`, with this documentation change in the working tree.

## Summary

- The curriculum lists 43 modules in eight phases and 12 capstones. Five lessons are authored:
  two about the shell, two about Node.js and npm, and one about composition. None is a complete
  applied exercise.
- No lesson follows S01 to S08. The lesson schema has no field for a stage output, a requirement
  revision or a traceability id.
- No pension case study exists. No Option, Result or validation content exists.
- The workbench stores a requirement and its annotations. It has no diagram stage, no source
  files, no project store and no export of source code.
- The editor edits and checks command lines. The page has no TypeScript compiler and no run
  environment, so G26.11, G26.12, G26.13 and G26.17 are blocked (OI-006, OI-035, ADR 0014).
- 0 of 18 subgates are met. 3 are `PARTIAL`: G26.14 (offline build, visible storage failure),
  G26.15 (prerequisite tests, bilingual labels, provenance, highlighting, one progress migration)
  and G26.16 (grading rejects missing written evidence).

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G26.01 | M01.L1 teaches prompt, paths and commands | A first lesson that starts from a human desire and a diagram | Add module M00 before M01; needs sources and schema support |
| G26.02 | Nothing | S01–S08 outputs for any applied exercise | A lesson schema extension, then the first applied exercise |
| G26.03 | Stub modules for products, coproducts and functors | Motivation, alternatives, derivation and laws in any lesson | Chapter template extension, then content |
| G26.04 | Nothing | The pension case study and its milestones | Case-study data model, then content in prerequisite order |
| G26.05 | Nothing | A functor example with identity and composition tests | M23 content and law tests |
| G26.06 | Nothing | Option, Result and evidence that survives lifting | M12 and M38 content |
| G26.07 | Nothing | Fixtures for the five validation levels | M38 and the case study |
| G26.08 | Nothing | Applicative accumulation and monadic dependence, with tests | M25 and M26 content |
| G26.09 | Nothing | A partial total with coverage and excluded records | Case-study milestone |
| G26.10 | `staleAnnotations` marks a term that left the requirement | Diagram, code and test links | Follows the diagram editor and project store |
| G26.11 | The command editor and its check | A TypeScript compiler and a run environment in the page | OI-006 and OI-035; ADR 0014 keeps checks on the Node side |
| G26.12 | Progress and exercise drafts survive a reload | A project store and a reopen flow | Project schema, then the store |
| G26.13 | The progress export carries drafts | Source file and multi-file project export/import | Project format, then the UI |
| G26.14 | Offline single-file build; storage failure is visible | A project and execution workflow to run offline | Follows the project store |
| G26.15 | Module prerequisite tests, two dictionaries, provenance checks, six grammars, v1→v2 migration | Instruction-level concept order | AMD-007 registry |
| G26.16 | Grading rejects missing written evidence | Artifact, test, save and execution checks | Assessment extension |
| G26.17 | Nothing | An isolated execution environment with limits | Blocked by the execution decision |
| G26.18 | The four checks pass | Passing results for the existing gates | Grow with each later phase |

## Work order

1. Extend the lesson schema for S01–S08, requirement revisions and traceability ids.
2. Add the concept registry and its prerequisite check (AMD-007).
3. Author M00, the first lesson from desire to visual model.
4. Add the case-study skeleton and its first milestone.
5. Extend the workbench with the diagram and contract stages.
6. Add the project store and its export/import format.
7. Decide the execution boundary, then implement it.
8. Collect G26 evidence and record each result.

## Blockers

- **Execution:** OI-006 and OI-035. ADR 0014 keeps TypeScript checks on the Node side. A Node-side
  downloadable project can give evidence, but the browser editor cannot compile yet.
- **Progress:** OI-032. A rewritten lesson or a reordered module needs a migration that keeps
  unaffected progress.
- **Sources:** new claims need manifest records and lawful snapshots before the content is written.
- **Size:** OI-013. The case study and the registry add to the offline bundle.
