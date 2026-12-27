# ADR index

| ID | Decision | Status |
|---|---|---|
| [0001](0001-pure-core-and-shell.md) | Separate pure core from the browser shell | Accepted |
| [0002](0002-language-in-url.md) | Put the language in the URL, not only in state | Accepted |
| [0003](0003-storage-adapter.md) | Storage behind an adapter, `localStorage` first | Superseded in part by 0006 |
| [0004](0004-offline-single-file.md) | Build one inlined HTML file for offline use | Accepted |
| [0005](0005-lesson-content-as-data.md) | Lesson content is versioned JSON data | Accepted |
| [0006](0006-indexeddb-primary.md) | IndexedDB is the primary progress store | Accepted |
| [0007](0007-attempts-and-workbench-drafts.md) | Attempts live in the progress record; drafts cannot unlock a module | Accepted |
| [0008](0008-canonical-ir.md) | One canonical diagram IR, with model-specific schemas | Accepted |
| [0009](0009-diagram-rendering.md) | React Flow for graphs, plain SVG for formal string diagrams | Accepted |
| [0010](0010-code-generation-limits.md) | Code generation stops where the model stops | Accepted |
| [0011](0011-syntax-highlighting-engine.md) | CodeMirror 6 for display and editing, local grammars only | Accepted |
| [0012](0012-lesson-schema-v3.md) | Lesson schema v3: an explicit language and kind on every block | Accepted |
| [0013](0013-progress-reassessment.md) | A rewritten lesson asks for reassessment, it does not silently keep a pass | Superseded by 0027 |
| [0014](0014-typescript-checks-on-the-node-side.md) | TypeScript checks stay on the Node side; the `typescript:check` probe decides when to look again | Superseded in part by 0030 |
| [0015](0015-capstone-pilot-checks-only-gate.md) | Capstone pilot uses a checks-only five-part gate; the browser does not compile or run project source | Accepted |
| [0016](0016-c02-capstone-pilot.md) | C02 capstone uses the same checks-only pilot gate | Accepted |
| [0017](0017-c03-capstone-pilot.md) | C03 capstone uses the same checks-only pilot gate | Accepted |
| [0018](0018-c04-capstone-pilot.md) | C04 capstone uses the same checks-only pilot gate | Accepted |
| [0019](0019-c05-capstone-pilot.md) | C05 capstone uses the same checks-only pilot gate | Accepted |
| [0020](0020-c06-capstone-pilot.md) | C06 capstone uses the same checks-only pilot gate | Accepted |
| [0021](0021-d01-capstone-pilot.md) | D01 optional capstone uses the same checks-only pilot gate | Accepted |
| [0022](0022-d02-capstone-pilot.md) | D02 optional capstone uses the same checks-only pilot gate | Accepted |
| [0023](0023-d03-capstone-pilot.md) | D03 optional capstone uses the same checks-only pilot gate | Accepted |
| [0024](0024-d04-capstone-pilot.md) | D04 optional capstone uses the same checks-only pilot gate | Accepted |
| [0025](0025-d05-capstone-pilot.md) | D05 optional capstone uses the same checks-only pilot gate | Accepted |
| [0026](0026-d06-capstone-pilot.md) | D06 optional capstone uses the same checks-only pilot gate | Accepted |
| [0027](0027-owner-release-v1.md) | Owner decisions for v1.0 and v1.1; overrides older documents on conflict | Accepted |
| [0028](0028-system-theme.md) | The theme can follow the device; progress schema 8 | Accepted |
| [0029](0029-load-by-page.md) | Each page loads its own files; one HTML file for each address | Accepted |
| [0030](0030-compiler-and-sandbox-in-the-page.md) | The workbench checks and runs TypeScript in the page | Accepted |
| [0031](0031-tutor-voice-and-flexible-answers.md) | A patient tutor voice; answers in the learner's own form; 8 of 10 with free checks | Accepted |
| [0032](0032-functional-modeling-refocus.md) | Refocus the course on a functional-modeling spine; English first | Accepted |

New decisions go in this folder as `NNNN-short-name.md`. A material deviation from the owner
specification needs owner approval and a line in the decision.
