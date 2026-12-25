# ADR 0010 — Code generation stops where the model stops

Date: 2026-12-10
Status: Accepted. The browser check of §4 exists since ADR 0030

## Context

AMD-004 §5 allows the workbench to generate TypeScript declarations, signatures and composition
skeletons, and forbids a fabricated function body. AMD-004 §4 forbids claiming that a compiler
accepts a law. The embedded compiler is still missing (OI-006), so nothing can check generated code
today.

## Decision

1. Generation is a pure function from the IR to source text. It emits types, function signatures and
   composition structure for the supported constructions only.
2. An unimplemented body is written as a marked placeholder that throws with a clear message. The
   workbench shows the same warning next to the code. The output never implies completeness.
3. An unsupported construction produces an explicit failure that names the element and the reason.
   The generator does not guess, and it does not silently drop a node.
4. Generated code is checked with the pinned compiler in the browser when OI-006 lands, and in a
   Node-side test before that. Only the Node-side check can run today, and only on fixtures.
5. The compiler accepting the output is evidence of type correctness, not of categorical laws or
   business correctness. Reports say which evidence exists.
6. Copy and export take the generated text unchanged, and the original IR is exported beside it so a
   reader can see what was generated.

## Consequences

- G24.05 needs OI-006 plus compile fixtures; it stays `NOT VERIFIED` until both exist.
- The workbench cannot overstate its output, which is the failure mode AMD-004 warns about.
- A generated skeleton is useful before the compiler exists, because it is shown with its limits.
