# ADR 0029 — Each page loads its own files

Date: 2026-12-25
Status: Accepted
Owner decision: the owner asked for all 32 findings of the critique of 2026-12-24. This is finding F27
(one file of 1,097 KB) and finding F26 (direct links with the status 404).

## Context

The hosted site was one script file with all lessons, the editor, the sources and the exercise bank.
A learner who opened the home page downloaded all of it. GitHub Pages has no rewrite rule, so a direct
link sent the status 404 with the correct page.

## Decision

1. Home is in the first file. Each other page is a separate file. The code editor comes only with the
   pages that show code.
2. The lessons of one module load when a page needs them (`content/lessons.ts`). Each lesson is parsed
   with the same schema as before. `npm run validate:content` still checks all lessons together, and
   the application no longer repeats that check at startup.
3. The exercise bank and the assessments stay in the first file, because the stored progress is
   checked against them before the page shows it (`content/graded.ts`).
4. `lesson-index.json` holds the headings, the concepts and the earlier modules of the lessons. A
   script writes it (`npm run build:index`), and a unit test compares it with the lessons.
5. The build writes one copy of `index.html` for each address of the course, and one `404.html`.
6. The offline file does not change: it is one file with all content.

## Consequences

- The hosted site needs a connection for each page that the learner opens for the first time. Before,
  one download was sufficient. The offline file is the version for work without a connection.
- After a release, a tab of the older release can ask for a file that is not there. The page then
  reloads one time. When a file still does not load, the page says so and offers one action.
- The first file is about half of the earlier size. The bank is the largest part of it.
