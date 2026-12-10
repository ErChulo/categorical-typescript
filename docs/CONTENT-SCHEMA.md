# Lesson content schema

Status: version 1, P2.

A lesson body is data. It is a JSON file in `apps/web/src/content/lessons/`. The schema lives in
`packages/course-core/src/content.ts` and uses Zod with `.strict()`, so an unknown key fails.

## File names

Use the lesson id in lower case: `m01.l1.json` for `M01.L1`. The loader reads every `*.json` file
in the folder, so a new file is picked up without a code change.

## Document, version 1

| Field | Type | Rule |
|---|---|---|
| `schemaVersion` | number | Must be `1`. |
| `id` | string | `M01.L1` shape, no leading zero in the lesson number; must start with `moduleId.` |
| `moduleId` | string | `M01` shape; must exist in the curriculum. |
| `title` | text | Must equal the lesson title in the curriculum. |
| `objectives` | text[] | At least 1 item. |
| `sections` | section[] | At least 1 item. |
| `section.heading` | text | Required. |
| `section.paragraphs` | text[] | At least 1 item. |
| `example.intro` | text | Required. |
| `example.steps` | step[] | At least 1 item. |
| `example.steps[].command` | string | 1 to 400 characters. |
| `example.steps[].comment` | text | Required. |
| `example.notes` | text[] | May be empty. |
| `practice` | item[] | At least 1 item. |
| `practice[].question` | text | Required. |
| `practice[].answer` | text | Required. |

`text` is an object with both languages: `{ "en": "...", "es": "..." }`. Each string holds at most
4000 characters. The schema rejects an empty string, a string of spaces only, and a missing Spanish
string. There are no fixed limits on the number of items, so a long lesson does not fail.

## Cross-checks

`validateLessonSet` compares the files with the curriculum:

- every file names a real module and a real lesson;
- the lesson is marked `authored` in the curriculum;
- every lesson marked `authored` has a file;
- the title matches;
- no two files use the same lesson id.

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

The build-time check stays: the content test asserts that `CONTENT_PROBLEMS` is empty and that the
loaded lessons match the `authored` flags. A bad file fails that test and the build.

## Not checked

- Prose quality, reading level and translation accuracy. These are editorial reviews.
- That a command in a worked example is safe or correct on the learner's machine.
- That TypeScript code in an example compiles. No example has code yet. When one does, it needs a
  compile check under the declared configuration (`AGENTS.md`).

## How to add a lesson

1. Mark the lesson `authored: true` in `packages/course-core/src/curriculum.ts`.
2. Add `apps/web/src/content/lessons/mNN.lM.json` with `schemaVersion: 1`.
3. Run `npm run validate:content`.
