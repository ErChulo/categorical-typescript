# AMD-014 gap matrix

Baseline: AMD-014 revision 1.0, gate G34. This file records what exists, what is missing and what
blocks each subgate. It claims no pass beyond the rows that an inspectable file proves. The gate
rows live in `docs/ACCEPTANCE-GATES.md`, and the requirements are R-V01 to R-V15 in
`docs/REQUIREMENTS.md`.

Inspected on 2026-12-12, with this change in the working tree.

## Summary

- `skills/categorical-pedagogy/` holds `SKILL.md` at v1.0 and the six reference files. The owner
  supplied the seven files in chat; the `categorical-pedagogy-skill.zip` archive named by the
  amendment was not supplied and is not needed, because the tree now holds the same contents.
  `AGENTS.md` names the path, the version and the rules.
- `docs/editorial-inventory.json` and `npm run check:editorial` cover every learner-facing item that
  exists: the eight draft lessons, the glossary terms, both UI dictionaries, the Excel slice and the
  visual captions. The check runs inside `validate:content` and on its own. It proves coverage and
  record shape, not pedagogical quality.
- All 15 earlier learner-facing items had a same-agent editorial pass on 2026-12-11. A
  separate-agent review on 2026-12-12 found material defects in 9 items. The defects were fixed and
  re-reviewed; the final full sweep passed all 15. Lessons 2.1 and 2.2 were then reviewed in their
  own four rounds, and the final rounds passed both. All 20 reviewed items have no material defect.
  Lessons 3.1 to 3.3 passed after their first-round defects were fixed and verified. The findings
  are in `docs/PEDAGOGICAL-EDITORIAL-AUDIT.md`, and the inventory records 20 `reviewed` and 0
  `blocked`.
- No human editor reviewed the content. The separate reviewers are agents, not people, and they
  share this conversation, so the review is not human or blind. G34.13 is `PASS`: all 20 items are reviewed, and the remaining minor notes are not material.
- The other 39 modules have no content, no inventory row and no review. Editorial quality cannot
  substitute for missing content.
- No compiler or oracle run covers the lesson examples, so G34.11 is `NOT VERIFIED`. The page has no
  browser compiler (OI-035, ADR 0014).
- Subgate status: 3 `PASS` (G34.01, G34.13, G34.14), 11 `PARTIAL`, 1 `NOT VERIFIED` (G34.11) and 0
  `NOT STARTED`.

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G34.01 | `SKILL.md` v1.0, six references, `skills/README.md`, and the `AGENTS.md` section that names the path and its rules | A platform discovery path, if the agent client needs one beyond `AGENTS.md` | Owner confirms the client reads `AGENTS.md`; copy the same canonical files if it needs another path |
| G34.02 | `editorial-inventory.json` with one row per existing learner-facing item; `check:editorial` fails on a lesson with no row | Rows for the 39 modules, their exercises and their captions, which do not exist yet | Add rows as content is authored |
| G34.03 | A separate-agent review of all 20 items, with the quoted prose defects fixed; the final rounds passed all 20 | 39 modules with no content | Add content, then review it |
| G34.04 | A separate Spanish review of all 20 items; the UI-es and shared dictionary defects were fixed, and the final rounds passed both languages | 39 modules with no content; a Spanish reader for future content | Review new content with a Spanish reader |
| G34.05 | Lessons 1.1, 1.2, 2.1 and 2.2 have a need opening; lessons 3.1 to 3.3 open with a build need; lesson 8.1 states the pension job and the one-large-function alternative before the definition | 39 modules have no content | Author the other modules |
| G34.06 | Schema prerequisites, curriculum tests, and the order check in the pass | Lesson ranks for planned concepts; a check at instruction level | Extend the concept registry and the check |
| G34.07 | Content and provenance checks pass; the Identity and Product glossary defects and the M08.L1 type/value ambiguity were fixed, and the final sweep passed all 20 items | 39 modules with no content | Review new content with a mathematician or a separate agent |
| G34.08 | Composition visual with 9 tests; static text alternatives; the caption matches the step states and passed the final review | Microvideos | Media work is blocked by G30.07 to G30.10 |
| G34.09 | No hint field in the eight lessons; answers sit behind Show answer; the M01.L2 prompt and its accepted forms now agree | A hint and feedback contract, and an enforcing check | Add the hint field and a rule test with the exercise bank |
| G34.10 | 40 source records with licences and hashes, provenance checks, fictional labels for fixtures | A published domain formula to label, and its traceability | Authoring under AMD-002 and AMD-003 |
| G34.11 | The four checks, including content and provenance | Any execution or compiler run for lesson code or oracles | Needs a browser compiler (OI-035) or a Node-side oracle per lesson |
| G34.12 | Lesson and exercise ids unchanged; progress schema 6 migration tests (versions 1 to 5, with version 4 adding an empty archive and version 5 adding explicit archive ids); Excel stays separate and ungraded | Certificate records and historical eligibility, which do not exist | Certificate work under AMD-013 |
| G34.13 | Separate-agent reviews on 2026-12-12, with their type and scope, covering all 20 items; the first M03 rounds found 15 material defects, all fixed, and a post-fix verification passed both languages with no material defect | Nothing for this criterion; the reviewers are agents, not people, and the review was not blind | Keep the record when content changes; a human editor remains optional |
| G34.14 | No LLM, provider SDK, key or paid service; the skill is seven Markdown files | Nothing for this criterion | Keep it when later content work starts |
| G34.15 | The four checks pass | G01–G33 are not all passing | Continue the gate work |
