# Current state

Status: the block below is generated. The other current-state documents send their counts here,
so a changed lesson, source, licence or concept updates one file.

Run `npm run report:counts` to write the block again. `npm run check:counts` fails when the block
disagrees with the tree, when an inline claim disagrees with the tree, and when the data files
disagree with each other. Do not edit the block by hand.

<!-- counts:start -->
## Content

| Measure | Value |
| --- | ---: |
| Curriculum modules | 43 |
| Modules with no content | 32 |
| Authored lessons | 22 |
| Source references in lessons | 94 |

## Source records

| Measure | Value |
| --- | ---: |
| Source records | 72 |
| Licences | 10 |
| Snapshot files | 72 |
| Source snapshots | 61 |
| Licence evidence files | 10 |
| GitHub API licence records | 1 |

| Publisher | Source records |
| --- | ---: |
| Free Software Foundation (GNU manuals) | 16 |
| npm, Inc. | 11 |
| Microsoft (TypeScript) | 17 |
| OpenJS Foundation (Node.js) | 8 |
| Git project (manual pages) | 5 |
| Wikimedia Foundation | 1 |
| University of Calgary (forall x: Calgary) | 3 |
| Mozilla (MDN) | 3 |
| arXiv | 4 |
| Bartosz Milewski | 4 |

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
| Rows | 34 |
| Reviewed | 34 |
| Blocked | 0 |
| Not reviewed | 0 |

| Kind | Rows |
| --- | ---: |
| Lessons | 22 |
| Glossary terms | 8 |
| Interface dictionaries | 2 |
| Excel track | 1 |
| Captions | 1 |

## Concepts

| Measure | Value |
| --- | ---: |
| Reviewed concepts | 27 |
| Planned concepts | 64 |
| Modules with a concept record | 43 |

## Provenance classes

| Measure | Value |
| --- | ---: |
| Lessons classified `EX-002` | 9 |
| Lessons classified `EX-003` or `EX-004` | 13 |
| References in lesson 1.1 | 9 |
<!-- counts:end -->

## Reviewed assessments

| Measure | Value |
| --- | ---: |
| Verified exercise-bank items | 12 (MA02) |
| Reviewed assessments | 2 (M13, M14) |
| Rubric criteria in the M13 and M14 assessments | 40 (4 per part, 5 points each) |
| Exact-answer checks in the M13 and M14 assessments | 20 (2 per part) |
| Chromium browser tests | 40 |

The twelve items come from the M13 and M14 practice questions and carry bilingual prompts, hints,
reference solutions, rubrics, fixture identifiers and `EX-003` provenance. M13 and M14 are the
only agent-reviewed assessments and the only pass gates the app calls. Each assessment has five
parts, 20 self-check rubric criteria and ten short exact-answer checks run by the engine. The
checklist adds no points: each part scores 20 only when both exact answers are correct, and a
blank or wrong answer is a critical error that blocks a pass. The engine does not read the prose.
Reference answers appear only after a pass or three attempts, preview routes are blocked for
locked lessons, and import validation rejects forged or inconsistent records. M13 is the entry
point of the reviewed pilot with no module prerequisite because M01 to M12 have no reviewed
assessment; both M13 lessons are required. M14 requires M13 passed and both M14 lessons. Fresh
learner progress reaches the reviewed M13 assessment from the dashboard start card; after an M13
pass, the dashboard next card leads to M14. The M14 browser flow passes M13 first. The
twelve items are not a pass on G29.01 or G29.05: the bank still has no mechanics items and no L1,
L4, L5 or L6 items. No human reviewer or Spanish certification is claimed.

## Where each number comes from

| Number | Source |
|---|---|
| Curriculum modules, authored lessons, modules with no content | `packages/course-core/src/curriculum.ts` |
| Lesson files, source references, provenance classes | `apps/web/src/content/lessons/*.json` |
| Source records, publishers, licences, snapshots, page counts | `sources/manifest.json` and `sources/snapshots/` |
| Inventory rows, kinds and review states | `docs/editorial-inventory.json` |
| Reviewed and planned concepts | `apps/web/src/content/concepts.json` |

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
