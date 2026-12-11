# AMD-014 gap matrix

Baseline: AMD-014 revision 1.0, gate G34. This file records what exists, what is missing and what
blocks each subgate. It claims no pass beyond the two rows that an inspectable file proves. The gate
rows live in `docs/ACCEPTANCE-GATES.md`, and the requirements are R-V01 to R-V15 in
`docs/REQUIREMENTS.md`.

Inspected on 2026-12-11, with this change in the working tree.

## Summary

- `skills/categorical-pedagogy/` holds `SKILL.md` at v1.0 and the six reference files. The owner
  supplied the seven files in chat; the `categorical-pedagogy-skill.zip` archive named by the
  amendment was not supplied and is not needed, because the tree now holds the same contents.
  `AGENTS.md` names the path, the version and the rules.
- `docs/editorial-inventory.json` and `npm run check:editorial` cover every learner-facing item that
  exists: the three draft lessons, the glossary terms, both UI dictionaries, the Excel slice and the
  visual captions. The check runs inside `validate:content` and on its own. It proves coverage and
  record shape, not pedagogical quality.
- All 15 learner-facing items had a same-agent editorial pass on 2026-12-11: the three lessons,
  the eight glossary terms, both interface dictionaries, the Excel track and the composition
  caption. Each pass read semantics, then English prose, then Spanish. The before and after pairs
  and the reviewer type are in `docs/PEDAGOGICAL-EDITORIAL-AUDIT.md`, and all 15 inventory rows say
  `reviewed`.
- No human editor and no separate agent reviewed the lessons. A second pass by the same agent is
  not independent review, so G34.13 stays `NOT STARTED`.
- The other 40 modules have no content, no inventory row and no review. Editorial quality cannot
  substitute for missing content.
- No compiler or oracle run covers the lesson examples, so G34.11 is `NOT VERIFIED`. The page has no
  browser compiler (OI-035, ADR 0014).
- Subgate status: 2 `PASS` (G34.01, G34.14), 11 `PARTIAL`, 1 `NOT VERIFIED` (G34.11) and 1
  `NOT STARTED` (G34.13).

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G34.01 | `SKILL.md` v1.0, six references, `skills/README.md`, and the `AGENTS.md` section that names the path and its rules | A platform discovery path, if the agent client needs one beyond `AGENTS.md` | Owner confirms the client reads `AGENTS.md`; copy the same canonical files if it needs another path |
| G34.02 | `editorial-inventory.json` with one row per existing learner-facing item; `check:editorial` fails on a lesson with no row | Rows for the 40 modules, their exercises and their captions, which do not exist yet | Add rows as content is authored |
| G34.03 | Same-agent prose pass on all 15 learner-facing items, with before and after pairs | An independent prose review | Owner or a separate agent reads the 15 items |
| G34.04 | Same-agent bilingual pass over all 15 items; Spanish terms now open each glossary entry and two grammar defects are fixed | An independent Spanish review and a parity check beyond key counts | Review with a Spanish reader |
| G34.05 | Lesson 8.1 starts from the pension calculation; lessons 1.1 and 1.2 gained a need opening, and IC01 is `present` | Content for the 40 other modules | Author with the skill and this lesson style |
| G34.06 | Schema prerequisites, curriculum tests, and the order check in the pass | Lesson ranks for planned concepts; a check at instruction level | Extend the concept registry and the check |
| G34.07 | Content and provenance checks pass; no claim was added; M08.L1 maths unchanged | An independent mathematical review | Review with a mathematician or a separate agent |
| G34.08 | Composition visual with 9 tests; static text alternatives in the lessons | Microvideos, captions and their accessible equivalents | Media work, blocked by G30.07 to G30.10 |
| G34.09 | Hints in all three lessons; the pass checked that the first hint names the rule | An enforcing check and feedback for the other modules | Add a hint rule test with the exercise bank |
| G34.10 | 16 source records with licences and hashes, provenance checks, fictional labels for fixtures | A published domain formula to label, and its traceability | Authoring under AMD-002 and AMD-003 |
| G34.11 | The four checks, including content and provenance | Any execution or compiler run for lesson code or oracles | Needs a browser compiler (OI-035) or a Node-side oracle per lesson |
| G34.12 | Lesson and exercise ids unchanged; progress schema 3 migration tests; Excel stays separate and ungraded | Certificate records and historical eligibility, which do not exist | Certificate work under AMD-013 |
| G34.13 | A recorded same-agent second pass with its type and scope, covering all 15 items | A human or separate-agent review of every learner-facing item | Independent review; cannot be automated |
| G34.14 | No LLM, provider SDK, key or paid service; the skill is seven Markdown files | Nothing for this criterion | Keep it when later content work starts |
| G34.15 | The four checks pass | G01–G33 are not all passing | Continue the gate work |
