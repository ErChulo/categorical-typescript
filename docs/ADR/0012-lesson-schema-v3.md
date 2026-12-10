# ADR 0012 — Lesson schema v3: an explicit language and kind on every block

Date: 2026-12-10
Status: Accepted
Owner decision: D04 of AMD-005 Phase 0

## Context

A lesson step is `{ command, comment }` and renders as one plain line. Nothing says whether the text
is a shell command, terminal output, TypeScript, or a settings file, so no grammar can be chosen and
no test can check that the right one was used (AMD-005 §2.3). Lesson 1.1 is about to be rewritten to
introduce visual modeling (AMD-004 D02), so the schema must settle first.

## Decision

1. Lesson schema becomes **3**. Code-bearing blocks gain two required fields:
   - `language`: `typescript`, `javascript`, `bash`, `powershell`, `json`, `jsonc` or `text`.
   - `kind`: `code`, `configuration`, `command` or `output`.
2. Allowed pairs are explicit: `command` is `bash` or `powershell`; `code` is `typescript` or
   `javascript`; `configuration` is `json` or `jsonc`; `output` and prose-only blocks are `text`.
   Any other pair is a schema error with the field path.
3. Validation runs in `npm run validate:content` and at app start, the same way schema v2 runs now.
   An unknown language id fails the build; the app names the file and the field.
4. The migration from v2 to v3 is deterministic: every existing `example.steps[]` entry becomes
   `{ language: 'bash', kind: 'command' }`, because every current step is a shell command, and the
   error page's block becomes `{ language: 'bash', kind: 'command' }` too. A fixture holds a v2
   lesson and asserts the exact v3 output.
5. Lesson ids and file names do not change. English and Spanish stay in one file per lesson.
6. The copy and export paths take the stored `text` of the block, so highlighting cannot alter the
   bytes.

## Consequences

- The highlighter can pick a grammar from data, and a test can prove that a shell lesson never asks
  for the TypeScript grammar.
- Both lessons are migrated in one commit, so there is no half-v3 tree.
- Every future lesson must declare a language and a kind; a prose-only block still says `text`.
- The schema is code, so it needs the ordinary four checks plus a migration test. Until they exist,
  no gate row moves.
