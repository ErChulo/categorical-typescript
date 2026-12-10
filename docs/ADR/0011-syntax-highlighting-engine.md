# ADR 0011 — CodeMirror 6 for display and editing, local grammars only

Date: 2026-12-10
Status: Accepted
Owner decision: D01 and D02 of AMD-005 Phase 0

## Context

AMD-005 asks for language-aware highlighting on every code surface: lessons, exercise editors,
solutions, generated previews and documents in the app. TypeScript, JavaScript, Bash, PowerShell,
JSON and JSONC each need their own grammar. The app must work offline, without Workers or
WebAssembly, and must not translate keywords. Today code renders as plain text, and no language id
exists (`packages/course-core/src/content.ts`).

## Decision

1. CodeMirror 6 is the one engine. A read-only instance shows lesson code; an editable instance is
   the exercise editor. Both use the same grammars and the same theme extension.
2. Grammars are bundled from `node_modules`: `@codemirror/lang-javascript` for TypeScript and
   JavaScript, `@codemirror/lang-json` for JSON, and the stream languages for Bash and PowerShell.
   No grammar is fetched at runtime.
3. JSONC has no maintained grammar in the packages we use, so a small local stream language covers
   it. Its tests name the cases in AMD-005 D02: line comments, block comments, comments next to a
   structural token, comment-like text inside a string, primitives and structure, and malformed
   input. JSONC *highlighting* is in scope; JSONC *validation* is not claimed.
4. The `language` and `kind` fields of the lesson schema select the grammar (ADR 0012). A shell
   command never receives the TypeScript grammar. Terminal output renders as plain text.
5. Theme tokens live in `styles.css` for both themes. The editor extension reads them, so a theme
   change re-colours the tokens without rewriting the code.
6. Copy and export read the stored text, never the rendered DOM, so whitespace and line breaks stay
   exact.
7. Token classification is tested by reading the rendered token classes on a fixed sample per
   language, in both themes, not by checking that colour exists.

## Consequences

- One editor engine and one theme source, in the hosted page and in the offline file.
- The grammar set adds bundle weight; it is measured before the offline build is declared healthy
  (OI-030).
- Bash and PowerShell stream languages are simpler than a full parser. The tests pin what the
  highlighting must distinguish, and the limitation is recorded.
- G25 rows stay `NOT VERIFIED` until the component, the tests and the offline run exist. One editor
  alone does not pass G25.03.
