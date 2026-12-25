# Current state

Status: the block below is generated. The other current-state documents send their counts here,
so a changed lesson, source, licence or concept updates one file.

Run `npm run report:counts` to write the block again. `npm run check:counts` fails when the block
disagrees with the tree, when an inline claim disagrees with the tree, when the data files
disagree with each other, and when a documented Chromium test count disagrees with the Playwright
test list. Do not edit the block by hand.

<!-- counts:start -->
## Content

| Measure | Value |
| --- | ---: |
| Curriculum modules | 43 |
| Modules with no content | 0 |
| Authored lessons | 87 |
| Source references in lessons | 264 |

## Source records

| Measure | Value |
| --- | ---: |
| Source records | 205 |
| Licences | 12 |
| Snapshot files | 147 |
| Source snapshots | 134 |
| Licence evidence files | 12 |
| GitHub API licence records | 1 |

| Publisher | Source records |
| --- | ---: |
| Free Software Foundation (GNU manuals) | 16 |
| npm, Inc. | 13 |
| Microsoft (TypeScript) | 60 |
| OpenJS Foundation (Node.js) | 11 |
| Git project (manual pages) | 5 |
| Wikimedia Foundation | 43 |
| University of Calgary (forall x: Calgary) | 3 |
| Mozilla (MDN) | 16 |
| arXiv | 4 |
| Bartosz Milewski | 34 |

## Module evidence

| Module | Source records | Pages | Licence ids |
| --- | ---: | ---: | ---: |
| Module 02 | 13 | 11 | 2 |
| Module 03 | 10 | 10 | 2 |
| Module 04 | 12 | 11 | 4 |

| Module 03 records by publisher | Records | Pages |
| --- | ---: | ---: |
| Microsoft (TypeScript) | 8 | 8 |
| OpenJS Foundation (Node.js) | 2 | 2 |

## Editorial inventory

| Measure | Value |
| --- | ---: |
| Rows | 114 |
| Reviewed | 114 |
| Blocked | 0 |
| Not reviewed | 0 |

| Kind | Rows |
| --- | ---: |
| Lessons | 87 |
| Glossary terms | 23 |
| Interface dictionaries | 2 |
| Excel track | 1 |
| Captions | 1 |

## Concepts

| Measure | Value |
| --- | ---: |
| Reviewed concepts | 91 |
| Planned concepts | 0 |
| Modules with a concept record | 43 |

## Provenance classes

| Measure | Value |
| --- | ---: |
| Lessons classified `EX-002` | 9 |
| Lessons classified `EX-003` or `EX-004` | 78 |
| References in lesson 1.1 | 14 |
<!-- counts:end -->

## Assessments

| Measure | Value |
| --- | ---: |
| Modules with lessons and an assessment | 43 (M01 to M43) |
| Capstones with a brief and an assessment | 12 (6 required, 6 optional) |
| Exact answers in each assessment | 10 (5 parts, 2 for each part) |
| Chromium browser tests | 72 |

- An agent wrote and reviewed each assessment. No human expert reviewed one.
- One wrong answer costs a part of 20 points. 100 - 20 = 80 is below the limit of 90. So the rule is
  10 of 10 exact answers. A part with no written evidence also stops a pass.
- An attempt limit of three applies. The reference answers appear after a pass or three attempts.
- The engine does not grade the text of the learner. `docs/EXERCISE-BANK-REPORT.md` counts the bank.

## Path of the learner

- Every written lesson is open from fresh progress. The dashboard starts at M01.
- Prerequisites are advice for lessons. They gate the pass of a module or a capstone.
- A module with no lessons shows as "Roadmap". The gates and the completion rule skip it.
- Course completion = all written modules + C01 to C06. `tests/e2e/completion.spec.ts` reaches it from
  fresh progress in a browser. The course gives no certificate.
- Progress schema 7 and course revision 2026.4 keep the work of earlier learners. A learner who finished
  v1.0 keeps every pass, and the course asks only for the new modules. A learner who worked
  in M13 before M01 to M12 had assessments keeps M13 open.

## Capstones

- A capstone page shows its brief in both languages, also when the capstone is locked and in the
  offline file. A test compares each brief with the 10 answers of its assessment.
- A pass means: answers checked, code not verified. The browser does not compile or run the project.
- C01 has a test file for download (`docs/capstones/C01-tests.mjs`). A test runs it against the
  reference solution and against three wrong solutions.
- `docs/capstones/DERIVATIONS.md` holds the derivations that the briefs must not show.

## Limits of the client

The static client contains the answers and runs every check in the browser. Import, storage load and
save refuse a record that is not consistent. A person who controls the browser can still read the
answers or build a consistent false record. The course makes no claim against that.

## Browser tests

The Chromium browser suite has 72 tests: 32 smoke tests in `tests/e2e/smoke.spec.ts`, 2 tests in
`tests/e2e/completion.spec.ts`, 25 tests in `tests/e2e/responsive.spec.ts`, 3 tests in
`tests/e2e/workbench.spec.ts`, 5 tests in `tests/e2e/compiler.spec.ts`, 2 tests in `tests/e2e/a11y.spec.ts` and 3 tests in
`tests/e2e/text-fit.spec.ts`. `docs/TEST-PLAN.md` describes them. `docs/CROSS-BROWSER.md` records the
Firefox and WebKit runs of 2026-12-19. Those runs are older than release 1.0. The offline comparison
in `tests/offline/offline-layout.spec.ts` is separate and is not in the count.

## Where each number comes from

| Number | Source |
|---|---|
| Curriculum modules, authored lessons, modules with no content | `packages/course-core/src/curriculum.ts` |
| Lesson files, source references, provenance classes | `apps/web/src/content/lessons/*.json` |
| Source records, publishers, licences, snapshots, page counts | `sources/manifest.json` and `sources/snapshots/` |
| Inventory rows, kinds and review states | `docs/editorial-inventory.json` |
| Reviewed and planned concepts | `apps/web/src/content/concepts.json` |
| Chromium browser tests | `tests/e2e/a11y.spec.ts`, `tests/e2e/compiler.spec.ts`, `tests/e2e/completion.spec.ts`, `tests/e2e/responsive.spec.ts`, `tests/e2e/smoke.spec.ts`, `tests/e2e/text-fit.spec.ts` and `tests/e2e/workbench.spec.ts` |

## Limits

- The block proves counts. It does not prove quality, accuracy or review.
- A source record proves that a page was retrieved and stored. It does not prove that the page is
  the best support for a claim.
- `reviewed` in the concept registry means that a lesson and its assessed items exist. It is not an
  editorial pass.
- The block says nothing about the 1,025 exercise target, the browser tests or the gate status.
  Those numbers have their own reports and registers.
- The check compares the generated block and the short inline claim list. It cannot see a new
  hand-copied number in a sentence. When a count must stay inline, add it to the claim list in
  `scripts/check-doc-counts.mjs`.
