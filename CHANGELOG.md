# Changelog

All notable changes to this repository. Versions follow Keep a Changelog.

## [Unreleased]

### Changed

- Module 01 lesson 1.2 ("Files and folders") is authored in English and Spanish, and the
  curriculum marks it as authored. The chapter page now shows every authored lesson, each with its
  own objectives, example, practice and complete button. Lesson headings follow the page outline.
  The `cp` and `mv` notes match the real behaviour of those commands, and every section heading
  uses one style.
- Lesson content is data. Lesson 1.1 moved from a TypeScript module to `m01.l1.json` with
  `schemaVersion: 1`. A strict Zod schema in `packages/course-core/src/content.ts` parses every file,
  and `validateLessonSet` cross-checks the files against the curriculum.
- `npm run validate:content` now checks every content file, not only the curriculum graph.
- `npm test` runs the core tests and the content tests.
- The schema rejects text of spaces only, so `parseLessonContent` and `validateLessonSet` agree. The
  lesson id no longer accepts a leading zero (`M01.L01`). The chapter page uses index keys, because
  two steps can run the same command.

### Added

- Content error page. If a lesson file fails its check, the app shows a page that names the file,
  the field and the check message, in English and Spanish. It replaces the blank page in a
  production build. The loader now collects `CONTENT_PROBLEMS` instead of throwing; the build-time
  content test fails on the same problems.
- `docs/CONTENT-SCHEMA.md` and ADR 0005. OI-013 records the content bundle size risk.

## [0.1.0] - 2026-12-09

### Added

- P0 baseline: `AGENTS.md`, requirement register with stable IDs, architecture record, four ADRs,
  curriculum coverage crosswalk for the 85 baseline modules, traceability matrix, test plan,
  environment matrix, open items.
- `packages/course-core`: pure curriculum graph (43 modules, 12 capstones), prerequisite validation,
  progress state machine (LOCKED / AVAILABLE / IN_PROGRESS / REVIEW_REQUIRED / PASSED), versioned
  progress schema with Zod, unit tests.
- `apps/web`: React + Vite shell. Bilingual routing (`/en/...`, `/es/...`), language switch that
  preserves work, dashboard, curriculum map, chapter reader, requirements workbench entry,
  glossary, settings with export/import/reset, light/dark theme, keyboard focus styles.
- Hosted static build and a single-file offline HTML build.
- Module 01 vertical slice: lesson 1.1 authored in English and Spanish.

### Known limits

- IndexedDB adapter not written; progress uses `localStorage` with export/import fallback (OI-002).- One authored lesson only. Modules 02 to 43 and the capstones are listed, not yet written.
- No TypeScript laboratory, no grading engine, no diagram editor (later phases).
