# Lesson content schema

Status: version 4, P2.

A lesson body is data. It is a JSON file in `apps/web/src/content/lessons/`. The schema lives in
`packages/course-core/src/content.ts` and uses Zod with `.strict()`, so an unknown key fails.

Version 2 adds prerequisites, version metadata and a provenance record. It replaces version 1; a
file with `schemaVersion: 1` is rejected.

Version 3 adds `language` and `kind` to every example step (ADR 0012), so a highlighter can pick a
grammar from the data and a test can prove which grammar a lesson asks for.

Version 4 adds the optional `visual` block (AMD-010). It names one typed model, with its bounds and
constants. A lesson without a visual is unchanged, so the two shell lessons stay valid.

## File names

Use the lesson id in lower case: `m01.l1.json` for `M01.L1`. The loader reads every `*.json` file
in the folder, so a new file is picked up without a code change.

## Document, version 4

| Field | Type | Rule |
|---|---|---|
| `schemaVersion` | number | Must be `4`. |
| `id` | string | `M01.L1` shape, no leading zero in the lesson number; must start with `moduleId.`. |
| `moduleId` | string | `M01` shape; must exist in the curriculum. |
| `title` | text | Must equal the lesson title in the curriculum. |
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
| `example.intro` | text | Required. |
| `example.steps` | step[] | At least 1 item. |
| `example.steps[].text` | string | The exact bytes a reader copies, 1 to 400 characters. |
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

Version 3 to 4 adds no field, because `visual` is optional. A v3 file stays valid once its
`schemaVersion` is 4.

`text` is an object with both languages: `{ "en": "...", "es": "..." }`. Each string holds at most
4000 characters. The schema rejects an empty string, a string of spaces only, and a missing Spanish
string. There are no fixed limits on the number of items, so a long lesson does not fail.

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
- `EX-004` requires a domain from the seven approved domains. A domain on any other class fails.

A `pending` item is not published evidence. Draft and blocked items cannot count toward a mastery
gate (AMD-002 §5). The grading rules exist, but no graded assessment is published yet, so no item
can pass a module.

Lessons 1.1 and 1.2 are `EX-002` drafts with GNU manual references. Lesson 8.1 is an `EX-003` and
`EX-004` draft with one reference. All three are `pending`.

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

`npm run validate:content` fails on a schema error or a cross-check error. The same checks run when
the app starts. A bad file becomes an entry in `CONTENT_PROBLEMS`, and the app shows an error page
instead of the course. The page names the file, the field and the message from the check. It also
says that local progress is safe, and it shows the command that confirms the fix. This works in a
production build too, so a broken course never shows a blank page.

## Not checked

- Prose quality, reading level and translation accuracy. These are editorial reviews.
- That a command in a worked example is safe or correct on the learner's machine.
- That a source reference resolves to a real manifest record. The manifest and that check arrive in
  phase 3 (OI-018, OI-019).
- That TypeScript code in an example compiles. No example has code yet. When one does, it needs a
  compile check under the declared configuration (`AGENTS.md`).

## How to add a lesson

1. Mark the lesson `authored: true` in `packages/course-core/src/curriculum.ts`.
2. Add `apps/web/src/content/lessons/mNN.lM.json` with `schemaVersion: 3`, and give every step a
   `language` and a `kind` from the table above.
3. Fill `prerequisites`, `version` and `provenance`. Use `status: "pending"` and
   `reviewStatus: "draft"` until a source record exists.
4. Run `npm run validate:content`.
