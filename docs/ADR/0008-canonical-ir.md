# ADR 0008 — One canonical diagram IR, with model-specific schemas

Date: 2026-12-10
Status: Accepted

## Context

AMD-004 §5 and §6 require one visual workbench with linked views, and a versioned canonical
intermediate representation (IR) as the source of truth. The workbench has to grade semantic
structure, generate types and keep stable ids across an export. Nothing of this exists yet (OI-008).

Several diagrams are not graphs. A string diagram has ordered tensor factors and typed ports; a
commutative diagram has equations; a state machine has events. Forcing all of them into one
node-and-edge schema would lose the mathematics, and a later grading rule could not tell an
intentional merge from a mistake.

## Decision

1. The canonical IR lives in `packages/course-core`, is pure, and is the only source of truth.
   Rendering, layout coordinates, persistence and UI events stay in the shell.
2. The IR is a discriminated union per model: directed graph, commutative diagram, string diagram,
   entity-relationship diagram, state machine, functor, natural transformation and adjunction. A new
   model is a new member, never a generic node list with a flag.
3. Every element carries a stable id, a type, and its source requirement ids. Layout data is a
   separate, optional branch of the document, so moving a box cannot change the semantics.
4. The document is versioned (`schemaVersion`). Import validates strictly against the versioned
   schema. An unknown version is rejected with the version named; a migration is added only when a
   version changes, and it keeps ids.
5. Validation, composition, supported transformations, code generation and grading are pure
   functions with tests. They take the IR and return a result or a list of problems. None of them
   reads the clock, the network or the DOM.
6. The mathematical distinction stays explicit: a graph, its free category and a category with
   stated equations are different objects. Commutativity is an equation in the document, never
   inferred from geometry (AMD-004 §4).

## Consequences

- The maths engine does not depend on React Flow, so it is testable in Node and reusable by a CLI.
- A diagram can round-trip through JSON without losing semantics (G24.11).
- Grading can reject an implicit merge or an unauthorised crossing, because those are representable
  and therefore checkable (G24.03).
- Every new diagram model costs a schema member and fixtures before any editor work.
- Nothing in this decision exists yet. G24.03, G24.05, G24.06, G24.07 and G24.11 stay
  `NOT VERIFIED` until the IR and its tests exist.
