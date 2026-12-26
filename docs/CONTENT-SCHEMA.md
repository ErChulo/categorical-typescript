# Lesson content schema

Status: version 5, P2.

A lesson body is data. It is a JSON file in `apps/web/src/content/lessons/`. The schema lives in
`packages/course-core/src/content.ts` and uses Zod with `.strict()`, so an unknown key fails.

Version 2 adds prerequisites, version metadata and a provenance record. It replaces version 1; a
file with `schemaVersion: 1` is rejected.

Version 3 adds `language` and `kind` to every example step (ADR 0012), so a highlighter can pick a
grammar from the data and a test can prove which grammar a lesson asks for.

Version 4 adds the optional `visual` block (AMD-010). It names one typed model, with its bounds and
constants.

Version 5 adds `concepts` and `instructionalContract` (AMD-007 §7 and §8). `concepts` names the
registry ids that the lesson teaches or uses. `instructionalContract` records IC01–IC16: every
element is `present` with evidence or `planned`. A verified lesson must present all sixteen.

A section can have an optional `figure`. It came after version 5 and is not required, so the version
did not change.

## File names

Use the lesson id in lower case: `m01.l1.json` for `M01.L1`. The loader reads every `*.json` file
in the folder, so a new file is picked up without a code change.

## Document, version 5

| Field | Type | Rule |
|---|---|---|
| `schemaVersion` | number | Must be `5`. |
| `id` | string | `M01.L1` shape, no leading zero in the lesson number; must start with `moduleId.`. |
| `moduleId` | string | `M01` shape; must exist in the curriculum. |
| `title` | text | Must equal the lesson title in the curriculum. |
| `concepts` | string[] | Concept registry ids. Each id must exist and be introduced in this lesson or earlier. No repeats. |
| `instructionalContract` | object | All sixteen keys IC01–IC16. Each is `{ status, evidence? }`. |
| `prerequisites.modules` | string[] | Module ids. Each must exist in the curriculum. |
| `prerequisites.lessons` | string[] | Lesson ids. Each must exist and come earlier in teaching order; no self-reference. |
| `version.minimum` | string | Exact compiler version, for example `7.0.2`. Must not be newer than the release target. |
| `version.features` | string[] | Feature ids from `docs/typescript-features.json`. Empty when the lesson uses no syntax. |
| `version.compilerOptions` | string[] | Options the lesson depends on, for example `strict`. |
| `version.runtime.node` | string | Node range, for example `>=22.11.0`. |
| `version.runtime.browser` | string | ECMAScript target, for example `ES2022`. |
| `version.compatibility` | enum | `compatible`, `migration-required` or `unsupported`. |
| `version.deprecations` | string[] | Deprecated constructs the lesson mentions, with the replacement. |
| `provenance.status` | enum | `pending`, `verified` or `blocked`. |
| `provenance.classification` | string[] | At least one of `EX-001`, `EX-002`, `EX-003`, `EX-004` (AMD-003). No repeats. |
| `provenance.origin` | enum | `official-example`, `official-test`, `documented-rule-adaptation`, `mathematical-or-domain-adaptation` or `original`. |
| `provenance.domain` | enum or null | One of the seven approved domains. Required for `EX-004`, and allowed only there. |
| `provenance.sourceRefs` | ref[] | Each `{ sourceId, locator, supportedClaim }`. Unique pairs. |
| `provenance.adaptationDescription` | string | How the item departs from its source, or how it was written. Always required. |
| `provenance.reviewStatus` | enum | `draft`, `verified` or `blocked`. |
| `objectives` | text[] | At least 1 item. |
| `sections` | section[] | At least 1 item. |
| `section.heading` | text | Required. |
| `section.paragraphs` | text[] | At least 1 item. |
| `section.evidence` | list | Optional. `compiler`, `tests`, `proof` or `limits` for each paragraph, in the same order. |
| `section.statements` | list | Optional, 1 to 5. A `definition` or a `law`: `kind`, `name`, `formula`, `meaning`. A law must have a formula. The formula is the same in both languages. |
| `section.table` | object | Optional. `caption`, 2 to 6 `columns` and 2 to 12 `rows`. Each row has one cell for each column, and the first cell names the row. |
| `section.figure` | object | Optional. A diagram, its caption and one question. |
| `section.figure.caption` | text | Required. |
| `section.figure.diagram` | document | A `directed-graph`, `commutative-diagram` or `state-machine` of ADR 0008. It must pass `validateDiagram`. `layout.nodes` gives each object its own column `x` and row `y`, whole numbers from 0 to 4. |
| `section.figure.values` | record | Optional. One sample value, up to 40 characters, for an object id. |
| `section.figure.unit` | text | Optional. What the numbers count, such as cents. |
| `section.figure.money` | string[] | Optional. The object ids whose value is an amount of money. Each needs a value, and the figure needs a `unit`. |
| `section.figure.differs` | object | Optional. A counterexample: `left` and `right` are two paths with the same ends, and `leftValue` and `rightValue` are the two different results. The diagram then states no equation. |
| `section.figure.after` | object | Optional. What the drawing changes to after the correct answer: new `values`, `labels` (by object or arrow id), `unit`, `statement` or `results`. `results` has the fields of `differs`, and its two values can be equal. |
| `section.figure.equationValues` | object | Optional. Sample values that belong to one equation, by the equation id. |
| `section.figure.check` | object | `question` and 2 to 4 `options`. Each option has `text`, `correct` and `feedback`; exactly one is correct. The page stores no answer. |
| `section.predict` | object | Optional, only without a figure or a chart. One question in the form of `section.figure.check`. |
| `section.chart` | object | Optional, in place of `figure`. `kind` is `service-timeline`, `vesting-steps`, `cash-flow` or `schedule`. Each has `caption`, `input` (the name of the value that the learner moves), `start` and `check`. |
| `section.chart.bands` | list | For the first two kinds, with `max`, the end of the axis in years. 2 to 4 bands that start at 0 and go up. Each has `from` and a `label` (`service-timeline`) or a `percent` (`vesting-steps`). `vesting-steps` also has `call`, the name of the function. |
| `section.chart.periods` | list | For `cash-flow`: 2 to 8 periods, each with `whole` and `part` as whole numbers. The part is not larger than the whole. The page calculates the rate; a whole of 0 shows the text `none`. The words `whole`, `part` and `unit` name the amounts. |
| `section.chart.tasks` | list | For `schedule`: 2 to 6 tasks, each with `name` and `seconds`. The learner selects how many run at the same time, and the page calculates the times. `permitted` is optional: the limit of the rule. |
| `section.chart` (shapes) | object | Six more kinds, in which buttons select one item and `start` is its number. `nested-sets`: `sets` with `label`, `inside` and `own` (an amount or some values). `overlap`: five `sets` with a `meaning`. `truth-grid`: `facts`, `rules` (`not`, `all`, `any`) and an optional `member`. `window`: `values`. For `staircase` (`total`, `choices`) and `growth` (`curves`, `choices`), `start` is one of the `choices`. |
| `example.intro` | text | Required. |
| `example.steps` | step[] | At least 1 item. |
| `example.steps[].text` | string | The exact bytes a reader copies, 1 to 4000 characters, so a step can hold one complete file. |
| `example.steps[].language` | enum | `typescript`, `javascript`, `bash`, `powershell`, `json`, `jsonc` or `text`. |
| `example.steps[].kind` | enum | `code`, `configuration`, `command` or `output`. |
| `example.steps[].comment` | text | Required. |
| `example.notes` | text[] | May be empty. |
| `practice` | item[] | At least 1 item. |
| `practice[].id` | string | `M01.L1.P1` shape and must start with the lesson id. Unique. |
| `practice[].question` | text | Required. |
| `practice[].answer` | text | Required. |
| `practice[].code` | block | Optional. Same `text`, `language` and `kind` rules as an example step, with no comment. |
| `exercise` | object | Optional. One editable exercise per lesson. |
| `exercise.id` | string | `M01.L2.E1` shape and must start with the lesson id. It is the key of the stored draft. |
| `exercise.prompt` | text | Required. |
| `exercise.starter` | string | What the editor holds before the learner types. May be empty. |
| `exercise.language` | enum | Same seven languages. |
| `exercise.kind` | enum | Same four kinds, with the same pair rules. |
| `exercise.grading` | object | Optional. The accepted answers the exercise is checked against. Allowed only when `kind` is `command`. |
| `exercise.grading.steps` | step[] | 1 to 20 steps, one per line, in the order the lesson asks for. |
| `exercise.grading.steps[].accepts` | string[] | 1 to 8 accepted forms of that line. Each is one command on one line, at most 400 characters, with every quote closed. No repeats, and one form cannot belong to two steps. |

Only these pairs are allowed. Any other pair fails at `example.steps[N].language`:

| `language` | `kind` |
|---|---|
| `bash`, `powershell` | `command` |
| `typescript`, `javascript` | `code` |
| `json`, `jsonc` | `configuration` |
| `text` | `output` |

`exercise.grading` is data for the deterministic check in `packages/course-core/src/exercise.ts`. Each
accepted answer is compiled by `compileCommands`, which scans it into words with the Bash word
rules (quotes, escapes and a `#` comment at the start of a word). The check compares word lists in
order. It never runs the text, and it accepts any listed form, so `touch notes.txt` and
`touch "notes.txt"` are the same answer; a quoted or escaped command name such as `"mkdir"` or
`mk\dir` is the same answer too. A check reports a line that does not match, a line the answer does
not have, a step with no line, an open quote, and an empty command name. A content check also
rejects one accepted form listed in two steps.

A version 2 file is migrated by `migrateLessonV2ToV3`: every old `command` step becomes
`{ text, language: "bash", kind: "command" }`, because every v2 step was a shell command. A test
holds a v2 fixture and asserts the exact v3 output.

Version 3 to 4 adds no required field, because `visual` is optional. Version 4 to 5 adds `concepts`
and `instructionalContract`. `migrateLessonV4ToV5` fills an empty concept list and marks all sixteen
elements `planned`; the lesson then fails the set check until its concepts and evidence are real.

`text` is an object with both languages: `{ "en": "...", "es": "..." }`. Each string holds at most
4000 characters. The schema rejects an empty string, a string of spaces only, and a missing Spanish
string. There are no fixed limits on the number of items, so a long lesson does not fail.

## Instructional contract (version 5)

The contract is the AMD-007 §7 checklist. Every element is one of two states:

| State | Rule |
|---|---|
| `present` | Names its `evidence`, for example `sections.0` or `exercise M01.L2.E1`. |
| `planned` | Has no `evidence` yet. The element is missing on purpose. |

| ID | Element |
|---|---|
| IC01 | Engineering motivation |
| IC02 | Explicit prerequisite list |
| IC03 | Informal explanation |
| IC04 | Mathematical definition |
| IC05 | Explanation of every new symbol |
| IC06 | Visual representation |
| IC07 | TypeScript representation |
| IC08 | Explanation of the relevant syntax |
| IC09 | Valid examples |
| IC10 | Invalid examples and counterexamples |
| IC11 | Mathematical and engineering limitations |
| IC12 | Guided executable exercise |
| IC13 | Independent graded exercise |
| IC14 | Verification evidence |
| IC15 | Connection to previous and subsequent concepts |
| IC16 | Authoritative source references |

A `pending` or `blocked` lesson may plan an element. A `verified` lesson may not: the schema rejects
a planned element at `instructionalContract.ICxx`. The draft lessons mark most elements
`planned`; lessons 8.1, 9.1, 9.2, 10.1, 10.2, 11.1, 11.2, 12.1, 12.2, 13.1 and 13.2 present all but one.

## Concepts (version 5)

The concept registry lives in `apps/web/src/content/concepts.json`. Version 2 of the registry has
`planned` and `reviewed` concepts. A reviewed concept names a real lesson and at least one assessed
item. A planned concept names its `plannedModule` and has no assessed item yet. `reviewed` here
means that the lesson and its assessed items exist; it is not an editorial pass. The editorial
state stays in `docs/editorial-inventory.json`. The registry now covers every curriculum module.
`docs/CURRENT-STATE.md` gives the reviewed and planned concept counts.

The loader passes the registry to `validateLessonSet`. A lesson with no concept reports
`NO_CONCEPTS`, an unknown id reports `UNKNOWN_CONCEPT`, and a concept taught after the lesson reports
`CONCEPT_ORDER`.

## Visual (version 4)

| Field | Type | Rule |
|---|---|---|
| `visual.kind` | string | `composition` today. A new kind needs its schema branch and tests. |
| `visual.title`, `visual.caption` | text | Bilingual. The caption says what the learner can do. |
| `visual.model.min`, `max` | number | Integers, `min` smaller than `max`. |
| `visual.model.initial` | number | An integer inside the range; the first state uses it. |
| `visual.model.factor`, `offset` | number | The constants of f and g. The view reads them; it holds no arithmetic of its own. |

## Provenance rules

The schema rejects a contradiction, so a draft cannot look verified:

- `pending` requires `reviewStatus: "draft"`.
- `blocked` requires `reviewStatus: "blocked"`.
- `verified` requires `reviewStatus: "verified"` and at least one source reference.
- `EX-001` requires the origin `official-example` or `official-test`.
- A lesson has each class that applies. A module about JavaScript at run time (M05) or about the method
  of requirements (M33 to M37) teaches with a pension rule, so it has `EX-003` and `EX-004` and the domain
  `pensions`. `EX-002` is only for tools. This is the policy for OI-022, 2026-12-25.
- A bank item of the group `mechanics` gets its class from its sources. An official TypeScript source gives
  `EX-001`, and a tool source (Bash, Coreutils, Git, npm, Node.js) gives `EX-002`. The origin is then
  `documented-rule-adaptation`: the item adapts a documented rule and is not a copy of an official example.
  A theory source adds `EX-003`. An item with none of the first two has only `EX-003`. The Node.js pages
  about the event loop and performance hooks describe run-time behaviour, so they do not give `EX-002`.
- `EX-004` requires a domain from the seven approved domains. A domain on any other class fails.

A `pending` item is not published evidence. Draft and blocked items cannot count toward a mastery
gate (AMD-002 §5). The grading rules exist, but no graded assessment is published yet, so no item
can pass a module.

Lessons 1.1 and 1.2 are `EX-002` drafts with GNU manual references. Lessons 2.1 to 3.3 are
`EX-002` drafts with Node.js, npm and TypeScript references. Lessons 4.1 and 4.2 are `EX-002`
drafts with TypeScript, Node.js and Git references. Lesson 8.1 is an `EX-003` and `EX-004` draft with one reference. Lessons 9.1 and 9.2 are `EX-003` and `EX-004` drafts with six references in total. Lessons 10.1 and 10.2 are `EX-003` and `EX-004` drafts with five references in total. Lessons 11.1 and 11.2 are `EX-003` and `EX-004` drafts with five references in total. Lesson 12.1 is an `EX-003` and `EX-004` draft with four references. Lesson 12.2 is an `EX-003` and `EX-004` draft with four references. Lesson 13.1 is an `EX-003` and `EX-004` draft with two references. Lesson 13.2 is an `EX-003` and `EX-004` draft with two references. Lesson 14.1 is an `EX-003` and `EX-004` draft with three references. Every lesson is `pending`.

## Cross-checks

`validateLessonSet` compares the files with the curriculum and the release:

- every file names a real module and a real lesson;
- the lesson is marked `authored` in the curriculum;
- every lesson marked `authored` has a file;
- the title matches;
- no two files use the same lesson id;
- every prerequisite module and lesson exists, and a prerequisite lesson comes earlier;
- `version.minimum` is not newer than the release target, compared number by number;
- every feature id is in `docs/typescript-features.json`.

The web loader passes the target version and the feature ids from `version.json` and the inventory.
`npm run validate:content` runs the same checks. A mismatch fails the build.

`apps/web/src/content/concepts.json` is parsed at startup too. A registry that does not parse becomes
a content problem, so the app shows the error page with the file and the field. It does not load the
course with an empty concept set.

`npm run validate:provenance` resolves every `provenance.sourceRefs` entry against
`sources/manifest.json`: the id must exist and the locator must be the source's section, anchor or
URL. It runs before every build. See `docs/PROVENANCE.md`.

## Checks

```bash
npm run validate:content
npm test
npm run typecheck
npm run build
```

`npm run validate:content` fails on a schema error or a cross-check error. The checks of the
graded files (concepts, bank and assessments) also run when the app starts. A bad file becomes an
entry in `GRADED_PROBLEMS`, and the app shows an error page instead of the course. Each lesson is
parsed again when its module loads (ADR 0029). The page names the file, the field and the message from the check. It also
says that local progress is safe, and it shows the command that confirms the fix. This works in a
production build too, so a broken course never shows a blank page.

## Not checked

- Prose quality, reading level and translation accuracy. These are editorial reviews.
- That a command in a worked example is safe or correct on the learner's machine.
- That a lesson's code runs in the browser. A lesson page has no
  compiler; `lessonCode.test.mjs` compiles and runs the examples in Node.
- That an example's expected failure stays a failure without the `// @ts-expect-error` directive.
  The directive makes `tsc` fail if the expected error disappears, but no separate negative fixture
  runner exists.

## How to add a lesson

1. Mark the lesson `authored: true` in `packages/course-core/src/curriculum.ts`.
2. Add `apps/web/src/content/lessons/mNN.lM.json` with `schemaVersion: 5`, and give every step a
   `language` and a `kind` from the table above.
3. Fill `prerequisites`, `version` and `provenance`. Use `status: "pending"` and
   `reviewStatus: "draft"` until a source record exists.
4. Add the concept ids and all sixteen IC elements. Mark an element `planned` until its evidence
exists.
5. Run `npm run validate:content`.

## Questions of an assessment

Each item of `checks` in `assessments.json` and `capstone-assessments.json` (ADR 0031):

| Field | Meaning |
|---|---|
| `id` | Stable. Stored records name it |
| `prompt` | The question in both languages |
| `answers` | The accepted answers. The first one is the answer that the page shows |
| `options` | Optional. A closed question: a list of `value` and `text`. `answers` holds one of the values |
| `hint` | Optional. After a wrong answer. It never gives the answer |
| `why` | Optional. After a right answer, and next to the expected answer |

Do not list spellings of the same number or word. `answerMatch.ts` already accepts them.
