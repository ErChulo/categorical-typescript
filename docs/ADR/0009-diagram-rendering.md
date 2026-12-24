# ADR 0009 — React Flow for graphs, plain SVG for formal string diagrams

Date: 2026-12-10
Status: Accepted

## Context

AMD-004 §6 names React Flow as a candidate for node and edge editing and SVG as the preferred
representation for formal string diagrams. The app has no diagram dependency today. The offline
single-file build (ADR 0004) and the no-network rule limit what a library may fetch at runtime.

## Decision

1. React Flow renders and edits directed graphs, commutative diagrams, entity-relationship diagrams
   and state machines: nodes, edges, ports, selection, zoom and pan.
2. Formal string diagrams are drawn as plain SVG by our own components: ordered tensor factors,
   boxes with typed input and output ports, and explicit crossings. No layout engine decides the
   mathematics.
3. The mathematical model (ADR 0008) is independent of both. A diagram renders from the IR; an edit
   produces an IR change. React Flow nodes and edges are a projection, never the stored truth.
4. Keyboard editing and an accessible textual representation are first-class: a structured control
   list edits the same IR without dragging (G24.04).
5. React Flow is bundled from `node_modules`. No CDN, no runtime fetch, no Web Worker and no
   WebAssembly is required. KaTeX or ELK.js is added only if a measured need appears; a substitution
   is recorded here.
6. A bundle-size measurement is part of the work, because the offline file must stay practical
   (ADR 0004).

## Consequences

- One editing library covers the graph family; the string-diagram family stays under our control,
  where the maths is exact.
- Two rendering paths exist, and both are driven by the same IR.
- React Flow's own styles must be reconciled with the light and dark tokens in `styles.css`.
- The dependency is a dev-time bundle input, never a network call. G24.04 and G24.10 stay
  `NOT VERIFIED` until the browser tests and the offline run exist.

## Addition, 2026-12-24

The read-only figures in the lessons use plain SVG, not React Flow. They need no editing, and one
small layout function draws them. React Flow stays the decision for the diagram editor.
