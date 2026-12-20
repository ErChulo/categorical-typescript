# AMD-005 gap matrix

Baseline: AMD-005 revision 1.0, gate G25. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-M01 to R-M08 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-10 at commit `8fce8b4`.
Updated 2026-12-18: the syntax highlighter, editor, draft store and populated-workbench Chromium
tests now exist. `tests/e2e/workbench.spec.ts` has three tests for a populated predicate card at
1440, 390 and 320 px widths; all 54 tests passed in Chromium, Firefox and WebKit before C05 registration, and 793 unit tests (650 core, 143 web) pass. After C05 registration the full Chromium suite passed all 54 tests and the focused C01/C02/C03/C04/C05 smoke test passed on Chromium and WebKit. After C06 registration the focused C01 through C06 smoke test passed on Chromium (55.0s) and WebKit (1.1m), and the full Chromium suite passed all 54 tests. After D01 registration the focused D01 smoke test passed on Chromium (25.2s) and WebKit (30.6s); after D02 registration the focused D01/D02 smoke test passed on Chromium (24.6s); after D03 registration the focused D01/D02/D03 smoke test passed on Chromium (36.6s); after D04 registration the focused D01/D02/D03/D04 smoke test passed on Chromium (45.7s); after D05 registration the focused D01/D02/D03/D04/D05 smoke test passed on Chromium (45.1s); after D06 registration the focused D01/D02/D03/D04/D05/D06 smoke test passed on Chromium (49.4s), and the full Chromium, Firefox and WebKit suites then passed 54/54 each on 2026-12-19 (3.9m, 6.5m and 4.9m); the full browser suites were not rerun for D01, D02, D03, D04 or D05 (see `docs/CROSS-BROWSER.md`). Updated 2026-12-19: the responsive suite now has 25 tests (15-size matrix across 18 routes in both languages and themes, touch/keyboard composition panel harness tests, drawer, resize, state and reduced-motion checks) and the hosted-vs-offline layout comparison is separate in `tests/offline/offline-layout.spec.ts`; the full suites passed 62/62 in Chromium (7.2m), Firefox (15.5m) and WebKit (12.5m) on 2026-12-19 (Firefox and WebKit ran alongside each other). The baseline rows
below stay as inspected on 2026-12-10 unless a later increment updated them.

## Summary

- The app has no syntax highlighter and no code editor.
- A lesson step is `{ command, comment }` (`packages/course-core/src/content.ts`). It carries no
  language id, so the app cannot pick a grammar, and no test can check that it picked the right one.
- Code appears in three places today: `components/WorkedExample.tsx` (plain text in
  `.example-code`), `pages/AssessmentPage.tsx` (answers are text), and one `<pre class="code-block">`
  on the error page.
- `styles.css` defines `--code-bg` and `--code-border` for both themes. No token colour exists.
- Approved: CodeMirror 6 for display and editing (ADR 0011), a local JSONC grammar, the schema extension in ADR 0012
  with `language` and `kind` (ADR 0012), and one graded editor exercise in module 01 (D03).

## The language set

| `language` | Used for | Grammar source | State |
|---|---|---|---|
| `typescript` | lesson code, generated code | `@codemirror/lang-javascript` | not installed |
| `javascript` | runtime examples | `@codemirror/lang-javascript` | not installed |
| `bash` | shell commands in lessons 1.1 and 1.2 | `@codemirror/legacy-modes` (shell) | not installed |
| `powershell` | the PowerShell equivalent of a command | `@codemirror/legacy-modes` (powerShell) | not installed |
| `json` | data and settings files | `@codemirror/lang-json` | not installed |
| `jsonc` | settings files with comments | local stream language (ADR 0011) | not written |
| `text` | terminal output, prose blocks | none; rendered as plain text | nothing to install |

`kind` is one of `code`, `configuration`, `command` or `output`. Only four pairs are allowed:
`command` with `bash` or `powershell`; `code` with `typescript` or `javascript`; `configuration`
with `json` or `jsonc`; everything else is `text`.

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G25.01 | Six bundled grammars behind `grammarFor(language, kind)`; token-class tests for each | Nothing | Done |
| G25.02 | `BLOCK_LANGUAGES` inventory; Node, npm and Git are Bash commands, output is `text` | Nothing | Done |
| G25.03 | Worked example, practice answers and error page highlight through `CodeBlock` | One editable exercise, a generated-code preview, a surface inventory | Phase 4; the editor needs OI-033 (where learner code is stored) |
| G25.04 | 13 token colours for each theme in `styles.css`; `theme.test.tsx` compares the code text after a theme change | Nothing | Done |
| G25.05 | Both languages exist for every UI string | Labels for the editor and its feedback in both dictionaries, and a test that keywords are never translated | Phase 3 |
| G25.06 | The copy button copies `step.text` with no transformation | A test that a copy and an export carry the exact bytes, including trailing spaces and blank lines | Phase 3 |
| G25.07 | The offline build runs today and inlines every asset | An offline test with the network off, and with Workers and WebAssembly disabled, over a page with highlighting and the editor | Needs an offline fixture and a bundle measurement (OI-030) |
| G25.08 | Unit tests: 793 (650 core, 143 web); editor has six jsdom tests and draft store three; `tests/e2e/workbench.spec.ts` has three Chromium tests for a populated predicate card | Diagram-model regression tests and a dedicated grading browser test | Add diagram-workbench coverage and grading browser tests |

## JSONC cases to test (D02)

The local grammar must pass these six cases, and so must the rendered output:

1. A line comment at the start of a line and after a value.
2. A block comment across two lines, and one on a single line.
3. A comment directly before or after a brace, a bracket, a comma or a colon.
4. `http://` and `// not a comment` inside a string.
5. Primitives: string, number, `true`, `false`, `null`; structure: braces, brackets, colon, comma.
6. Malformed input: an unclosed string, an unclosed block comment, a trailing comma. The grammar
   keeps highlighting sane and does not throw.

This is highlighting. JSONC *validation* is a separate question and is not claimed here.

## What must not happen

- TypeScript highlighting on a shell command (AMD-005 §2.3).
- Trailing spaces or blank lines lost on copy or export (§2.6).
- A grammar fetched from a CDN, or a required Worker or WebAssembly module (§2.8).
- Translated keywords or commands (§2.7).
- A `PASS` claim based on coloured text instead of token classes (§4).
