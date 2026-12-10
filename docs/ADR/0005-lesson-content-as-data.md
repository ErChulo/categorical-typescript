# 0005. Lesson content is versioned JSON data

Date: 2026-12-09
Status: Accepted

## Context

Lesson 1.1 started as a TypeScript module (`apps/web/src/content/m01L1.ts`). A TypeScript module
gives compile-time shape checks, but it also means:

- every new lesson needs a code change in the reader to import and register it;
- the content cannot be checked without the app code;
- there is no runtime check for imported or generated content;
- the chapter template is buried in code, so authors and reviewers cannot see the contract.

## Decision

A lesson body is a JSON document with `schemaVersion: 1`, described by a Zod schema in
`packages/course-core/src/content.ts`. The web loader reads every `*.json` file in
`apps/web/src/content/lessons/` with `import.meta.glob`, parses each one, and cross-checks the set
against the curriculum.

The schema is strict. An unknown field, a missing Spanish string, an unknown module or a lesson that
is not marked `authored` all fail. The same validation runs in `npm run validate:content`, so a bad
file cannot reach a build.

A schema change needs a new `schemaVersion` and a migration note. Do not change version 1 in place.

## Consequences

- Authors add a JSON file and flip one flag in the curriculum; no reader code changes.
- The content contract is documented in `docs/CONTENT-SCHEMA.md`.
- Validation lives in the pure core and runs in Node, so it is testable and reusable by a future CLI.
- A malformed file shows a full error page at startup, instead of a blank page. The page names the
  file, the field and the check message, and it says that local progress is safe. The loader collects
  problems instead of throwing, so the page works in a production build. A test asserts that the
  problem list is empty, so a bad file still fails the build.
- The bundle carries the content as data. Version 1 content is small; a size check is needed before
  the full 43-module course ships (OI-013).
