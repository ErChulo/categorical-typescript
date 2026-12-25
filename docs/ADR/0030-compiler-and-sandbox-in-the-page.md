# ADR 0030: the workbench checks and runs TypeScript in the page

Date: 2026-12-25. Status: accepted. The owner asked to resolve all open items on this date. This ADR
replaces ADR 0014 for the workbench. ADR 0014 stays in force for the course: exercises, assessments and
capstones do not run code.

## Context

ADR 0014 waited for a browser build of the pinned compiler. TypeScript 7.1 has one: the exports
`typescript/wasm` and `typescript/sync`, and the package `@typescript/typescript-wasip1-wasm`.

| Measure (7.1.2) | Value |
|---|---:|
| `tsc.wasm` | 53.7 MB |
| The file that the page gets (gzip) | 13.6 MB |
| Load on a local server, Chromium | 1.9 s |
| First check, later check (Node) | 0.9 s, 0.3 s |
| Memory of the process (Node) | about 1 GB |
| Offline file | 4.95 MB, no change |

## Decision

1. The hosted build has the compiler as one separate file. The page gets it only after the learner
   presses "Load the compiler".
2. The offline file does not have the compiler. It shows the types, functions and tests, and tells the
   learner to run `tsc`.
3. The installed compiler, the WebAssembly compiler and `version.json` must have the same version.
   `npm run verify:version` stops the build if they do not.
4. The compiler runs in a Worker. The program of the learner runs in a different place, the sandbox.
5. A result belongs to one program text. After an edit, the page removes it.
6. The page says what a result shows: types agree, or a sample passes. It is not a proof.

## Sandbox: threat model

Foreign code can come in an imported project file or in an answer that the learner pastes.

| Threat | Control | Test in `tests/e2e/compiler.spec.ts` |
|---|---|---|
| Read the page or its storage | `iframe sandbox="allow-scripts"`: an origin with no name | storage, document, parent, database |
| Send data out | `default-src 'none'` in the policy of the frame, which its Worker inherits | `fetch`, WebSocket, `import()` |
| Run text as code | No `unsafe-eval` in the policy | `eval`, `Function` |
| Stop the page | A Worker, and a time limit of 3 seconds that removes the frame | a loop with no end |
| Fill the memory with output | A maximum of 200 lines, each with a maximum length | 100 000 lines |
| Send a false result | The boot script keeps the message channel and removes it from the program | `postMessage` |
| Put HTML in the page | The output is text | `<b>` in the output |

No code runs without a press on "Check types and run tests". An import runs nothing.

## Limits

- The API of `typescript/sync` is experimental. An upgrade can break it, and the tests of
  `apps/web/src/lab` then fail.
- A program can use much memory for 3 seconds. The browser, not the page, limits it.
- A program that finds a defect of the browser can leave the sandbox. The page cannot prevent that.
- 1 GB of memory is too much for many phones. The page says "use a computer".
- The page trusts the program about its own test output. A learner can print `PASS`. No grade uses it.
