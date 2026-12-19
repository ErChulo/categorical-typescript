# ADR index

| ID | Decision | Status |
|---|---|---|
| [0001](adr/0001-pure-core-and-shell.md) | Separate pure core from the browser shell | Accepted |
| [0002](adr/0002-language-in-url.md) | Put the language in the URL, not only in state | Accepted |
| [0003](adr/0003-storage-adapter.md) | Storage behind an adapter, `localStorage` first | Superseded in part by 0006 |
| [0004](adr/0004-offline-single-file.md) | Build one inlined HTML file for offline use | Accepted |
| [0005](adr/0005-lesson-content-as-data.md) | Lesson content is versioned JSON data | Accepted |
| [0006](adr/0006-indexeddb-primary.md) | IndexedDB is the primary progress store | Accepted |
| [0007](adr/0007-attempts-and-workbench-drafts.md) | Attempts live in the progress record; drafts cannot unlock a module | Accepted |
| [0008](adr/0008-canonical-ir.md) | One canonical diagram IR, with model-specific schemas | Accepted |
| [0009](adr/0009-diagram-rendering.md) | React Flow for graphs, plain SVG for formal string diagrams | Accepted |
| [0010](adr/0010-code-generation-limits.md) | Code generation stops where the model stops | Accepted |
| [0011](adr/0011-syntax-highlighting-engine.md) | CodeMirror 6 for display and editing, local grammars only | Accepted |
| [0012](adr/0012-lesson-schema-v3.md) | Lesson schema v3: an explicit language and kind on every block | Accepted |
| [0013](adr/0013-progress-reassessment.md) | A rewritten lesson asks for reassessment, it does not silently keep a pass | Accepted |
| [0014](adr/0014-typescript-checks-on-the-node-side.md) | TypeScript checks stay on the Node side; the `typescript:check` probe decides when to look again | Accepted |
| [0015](adr/0015-capstone-pilot-checks-only-gate.md) | Capstone pilot uses a checks-only five-part gate; the browser does not compile or run project source | Accepted |
| [0016](adr/0016-c02-capstone-pilot.md) | C02 capstone uses the same checks-only pilot gate | Accepted |
| [0017](adr/0017-c03-capstone-pilot.md) | C03 capstone uses the same checks-only pilot gate | Accepted |
| [0018](adr/0018-c04-capstone-pilot.md) | C04 capstone uses the same checks-only pilot gate | Accepted |
| [0019](adr/0019-c05-capstone-pilot.md) | C05 capstone uses the same checks-only pilot gate | Accepted |
| [0020](adr/0020-c06-capstone-pilot.md) | C06 capstone uses the same checks-only pilot gate | Accepted |
| [0021](adr/0021-d01-capstone-pilot.md) | D01 optional capstone uses the same checks-only pilot gate | Accepted |
| [0022](adr/0022-d02-capstone-pilot.md) | D02 optional capstone uses the same checks-only pilot gate | Accepted |
| [0023](adr/0023-d03-capstone-pilot.md) | D03 optional capstone uses the same checks-only pilot gate | Accepted |
| [0024](adr/0024-d04-capstone-pilot.md) | D04 optional capstone uses the same checks-only pilot gate | Accepted |
| [0025](adr/0025-d05-capstone-pilot.md) | D05 optional capstone uses the same checks-only pilot gate | Accepted |
| [0026](adr/0026-d06-capstone-pilot.md) | D06 optional capstone uses the same checks-only pilot gate | Accepted |

New decisions go in this folder as `NNNN-short-name.md`. A material deviation from the owner
specification needs owner approval and a line in the decision.
