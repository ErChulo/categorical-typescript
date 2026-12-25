# ADR 0014 — TypeScript checks stay on the Node side

Date: 2026-12-11
Status: Superseded in part by ADR 0030 (the workbench checks and runs TypeScript in the page)
Owner decision: OI-035, 2026-12-11

## Context

OI-035 asks whether to build a browser TypeScript checker or to keep TypeScript checks on the Node
side. The pinned package `typescript@7.0.2` exports the native `tsc` binary and the unstable syntax
tree API. It has no `browser` field, no `./browser` export, no `browser` condition and no `.wasm`
file, so a browser cannot load a type checker from it. The page today runs the course-owned command
front end (`compiler.ts`) and the deterministic exercise check (`exercise.ts`), and it grades no
TypeScript code (OI-006).

Two shortcuts are available and both are refused:

- a hand-written TypeScript checker would be large and would often give a wrong verdict;
- a second compiler version in the page would break the rule that the installed, embedded and
  curriculum compilers agree (G21.04, AMD-001), and it would break the offline size budget (ADR
  0004).

## Decision

1. TypeScript code is checked on the Node side with the pinned compiler: `npm run typecheck` for the
   tree, and fixture tests for generated code (ADR 0010 §4). No TypeScript compiler runs in the page
   in this revision.
2. The page keeps only the course-owned command front end and the exercise check. The interface
   labels them as the course's own compiler: it says which text it accepts, and it never claims a
   TypeScript type check.
3. `npm run typescript:check` probes the installed package for a browser entry (a `browser` field, a
   `./browser` export, a `browser` export condition, or `lib/typescript.js` or
   `lib/typescriptServices.js`) and for any `.wasm` file. Its output is the trigger for OI-035:
   - `Browser entry:` or `WebAssembly:` names something: reopen OI-035 with that output.
   - `WebAssembly: unknown, the file walk stopped at its limit`: the probe is incomplete. Raise the
     limit in `scripts/package-files.mjs` and run again. Do not treat it as "none".
   - `Browser entry: none` and `WebAssembly: none`: this decision stands.
4. A browser build, when one appears, enters as a lazy-loaded chunk behind the exercise, after a
   size measurement against the offline budget. It does not change the Node-side check, which stays
   the authority for the tree.
5. G21.04 stays two-way (installed and curriculum) until an embedded compiler exists. No gate row
   claims the embedded comparison.

## Consequences

- A TypeScript exercise stays out of scope until the probe reports a browser build, or the owner
  changes this decision.
- OI-035 stays open as a limit, but it is no longer a pending choice: the choice is recorded here,
  and the probe decides when to look again.
- The Node-side check costs one command in CI and adds nothing to the bundle.
