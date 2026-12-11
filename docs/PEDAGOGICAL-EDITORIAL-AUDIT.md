# Pedagogical editorial audit

AMD-014 (G34). This file records the editorial pass over the learner-facing material that exists in
this tree. It is evidence for a same-agent review. It is not evidence of human review.

Baseline inspected on 2026-12-11: lessons `M01.L1`, `M01.L2` and `M08.L1`; the eight glossary terms;
the English and Spanish interface dictionaries; the Excel track; the composition visual caption.

## Scope and method

- The pass used `skills/categorical-pedagogy/SKILL.md` v1.0 and its six reference files.
- Each item was read for the semantic contract first, then the English prose, then the Spanish
  prose, then both languages side by side.
- Content ids, concepts, prerequisites, commands, example code, practice answers and grading strings
  were kept. No source claim was added.
- Reviewer: the same agent that prepared the earlier draft. That is a second pass, not an
  independent review. `docs/OPEN-ITEMS.md` OI-048 records the missing independent review.
- Two rounds ran. The first round covered the three lessons. The second round covered the twelve
  remaining inventory rows: eight glossary terms, two interface dictionaries, the Excel track and
  the composition caption.

## Coverage

| Kind | Items | Reviewed | Evidence |
|---|---|---|---|
| Lesson | 3 (M01.L1, M01.L2, M08.L1) | 3 | `apps/web/src/content/lessons/*.json`, this file |
| Glossary | 8 terms | 8 | `apps/web/src/pages/GlossaryPage.tsx`, this file |
| Interface text | 2 dictionaries | 2 | `apps/web/src/i18n/en.ts`, `es.ts`, this file |
| Excel track | 1 | 1 | `apps/web/src/pages/ExcelPage.tsx`, `ExcelLessonPage.tsx`, this file |
| Visual caption | 1 | 1 | `apps/web/src/content/lessons/m08.l1.json`, this file |

`docs/editorial-inventory.json` holds one row per item, and all 15 rows now say `reviewed`. The check
`npm run check:editorial` fails when a lesson has no row, a row is malformed, or a reviewed row
claims a pass without evidence. The check does not judge prose.

## Before and after

### Mechanics lesson: M01.L1, destructive commands

Before (EN): "Three habits prevent most damage. First, read the whole command before you press
Enter. Second, use the safe form of a destructive command: rm -i asks before each file. Third, run a
listing command before a delete command, so you see exactly what the pattern matches."

After (EN): "Three rules prevent most damage. Read the whole command before you press Enter, because
one flag you missed decides what the command touches. Use the safe form of a destructive command,
because rm -i asks before each file. Run a listing command before a delete command, because ls shows
the names that the pattern matches."

Issue: the rules gave no consequence, and "habits" named a behaviour rather than a rule. Reason: each
rule now states the failure it prevents. Meaning and commands are unchanged.

### Mechanics lesson: M01.L1, PowerShell aside

Before (EN): "The commands below are the same idea, not the same words."

After (EN): "The commands below are Bash commands; PowerShell does the same jobs with other names,
given in the notes at the end."

Issue: "the same idea" left the learner unsure which commands run where. Reason: name the two sets
and where the equivalents are.

### Categorical lesson: M08.L1, associativity

Before (EN): "Composition is associative: f ∘ (g ∘ h) = (f ∘ g) ∘ h."

After (EN): "Composition is associative: for three composable functions f, g and k,
f ∘ (g ∘ k) = (f ∘ g) ∘ k."

Issue: `h` is already defined as `g ∘ f` in the same lesson, so the law reused a symbol with another
meaning. This is a notation defect in the prose, not a change to a formula, an oracle or a test.
Reason: use three distinct functions and state that they must compose.

The same paragraph now also states the invariant: "Composition fixes the order of the calls, not the
functions. f and g keep their meaning, and h is a new function built from them."

### Categorical lesson: M08.L1, prerequisites

Added at first use: "In this course a function is total and typed: every value of its input type has
exactly one output." This matches `skills/categorical-pedagogy/references/mathematical-precision.md`
and the glossary entry for Morphism.

### Hint and practice disclosure: M01.L1.P2

The practice answers were inspected and left unchanged. The question asks what `&&` and `;` do before
the answer explains that `&&` stops and `;` continues. No answer appears in the question. There is no
automated check for this rule; G34.09 stays PARTIAL.

### Spanish counterpart

Before (ES): "Tres hábitos evitan casi todo el daño. Primero, lee el comando completo antes de pulsar
Enter."

After (ES): "Tres reglas evitan casi todo el daño. Lee el comando completo antes de presionar Enter,
porque una opción que no viste decide qué toca el comando."

The Spanish also stopped mixing "shell" into the prose. It now uses "intérprete de comandos" for the
program and "símbolo del sistema" for the prompt, the terms already used by the second paragraph.

### Glossary: Composition, order of the arrows

Before (EN): "Apply one arrow, then the next. The result is one arrow from the first source to the
last target."

After (EN): "Run f first, then g. In g ∘ f the right arrow runs first, and the result is one arrow
from the source of f to the target of g."

Issue: "one arrow, then the next" gave no order, and "first source" named no arrow. Reason: state
which function runs first, as the lesson does.

### Glossary: Functor, what a functor maps

Before (EN): "A structure you can map over without changing its shape."

After (EN): "A map between types that also maps each function, and keeps identity and composition."

Issue: the old text described a container. `references/mathematical-precision.md` says a type
constructor alone is not a functor, and a functor preserves identity and composition. Reason: state
the two maps and the two laws. The Spanish was wrong in the same way and now reads "Un funtor es una
correspondencia entre tipos que también lleva cada función y conserva la identidad y la composición."

### Glossary: Monoid, neutral value

Before (EN): "A way to combine values that is associative and has an empty value."

After (EN): "A way to combine values that is associative and has a neutral value. Combining any value
with the neutral value returns that value."

Issue: "empty value" named the element but not its law, and "empty" suggests absence. Reason: name
the neutral value and state what it does.

### Glossary: Morphism, Product, Coproduct, Identity and Type

- Morphism now states totality: "every input value has exactly one output."
- Product now states that the two projections give each value back.
- Coproduct now names the tag that keeps a discriminated union from collapsing the two cases. This
  agrees with the caution in `references/mathematical-precision.md` that a plain union can overlap.
- Identity now says "changes no value" and "on either side", so the law is visible.
- Type is unchanged in English. The Spanish entry now starts with "Un tipo", so the term is named.
- Every Spanish entry now opens with its Spanish term: tipo, morfismo, composición, identidad,
  producto, coproducto, funtor, monoide. This matches the shared glossary in
  `references/bilingual-style.md`.
- The notation column and the module column are unchanged. The term column stays in English, because
  the learner meets these names in the English documentation.
- Two wording defects found in the audit round are fixed. Functor now says that a functor sends each
  type to a type and each function to a function, so it no longer reads like one function. Coproduct
  now defines a type, not one value.
- The table now sits in a `.table-scroll` box, the same wrapper the rubric uses, and `/en/glossary`
  is in the responsive route list. Before this, the table pushed the page past the viewport at
  320 px.

### English interface dictionary

- Removed `assessment.threshold`. No screen rendered it, and it kept a second hard-coded pass mark
  (`100`). The same string was the only place that stated the missing-evidence rule, so that rule now
  has its own sentence, `assessment.evidenceRule`, under the rubric. The pass mark stays only in the
  policy block, with the values from core constants.
- `assessment.lead`: "your own answer" became "your own answers", because the screen has five parts.
- Added `curriculum.lessonOne`, `chapter.plannedOne` and `chapter.progressOne`. With one lesson, one
  unwritten lesson or one required lesson the screen used to read "1 lessons", "1 more lessons
  planned" and "0 of 1 lessons complete".
- Added `sources.sectionCountOne`. The sources page used to read "1 sections" for the two groups
  that hold one record.
- Added one-item forms for the five `policy.open.*` messages. The old text would say "1 modules
  still open" and "1 required capstones still open".
- `excel.optional` and `excel.coreIsolation` now use short sentences. `excel.coreIsolation` states
  the tracked count in its own sentence.
- `error.lead` is three sentences; "so the course stopped before it showed a page" had an unclear
  subject.

### Spanish interface dictionary

- `assessment.lead`: "tu respuesta" became "tus respuestas", for the five parts.
- `excel.limits.execution`: "un entorno de Excel, Office Scripts ni VBA" became "un entorno para
  Excel, Office Scripts ni VBA". The old phrase joined "de" with "ni".
- `excel.items`: "ejercicios" became "ejercicios de práctica", to match "practice items".
- The singular keys and the sentence splits above are mirrored in Spanish.
- The key set is identical to English; the `Dictionary` type enforces that.

### Chapter rail singular counts

Looked at in the browser on 2026-12-11. Module M08 has one written lesson and one planned lesson.
The rail read "0 of 1 lessons complete" and "1 more lesson planned". The second line was already
correct after the interface fix. The first line was a new defect, found by looking at the page rather
than by reading the dictionary. `chapter.progressOne` now gives "0 of 1 lesson complete", and Spanish
gives "0 de 1 lección completa" with "1 lección más prevista".

No module in the current curriculum has exactly one lesson in total, so `curriculum.lessonOne` is not
reachable with this data. It stays as a guard for the modules that are not written yet.

### Excel track

- The optional label, the isolation note, the not-run label and the limits list were read against
  `packages/course-core/src/excel.ts` and `references/engineering-motivation.md`.
- `excel.progress` gets its numbers from `EXCEL_MODULES`; the sum of the practice targets is 150,
  which equals `EXCEL_PRACTICE_TARGET`. The text and the constant agree.
- The four target profiles, the candidate label, the independent cases and the note that the check
  column does not prove a spreadsheet result are accurate.
- No cast model, case value, profile label or generated artifact changed.

### Composition caption

Before (EN): "Choose an input, then use Next or Play. Each step shows one function and the code that
runs."

After (EN): "Choose an input and predict the result. Then use Next or Play. Each step shows one
function, the code for it and the value it produces."

Issue: the page never executes the lesson code (see the lesson's `example.notes` and OI-006), so "the
code that runs" claimed an execution that does not happen. Reason: name the code and the value, and
add the prediction step that `references/instructional-patterns.md` asks for. The Spanish changed in
the same way.

## Findings

- M01.L1 and M01.L2 had IC01 (engineering need) at `planned`. Each lesson now opens with a concrete
  job and the failure the lesson prevents, so IC01 is `present` with the section as evidence.
- M08.L1 recorded IC01 evidence at `sections.0`, but the pension calculation is in `sections.2`. The
  evidence string is corrected; the status was already `present`.
- The second round found one order defect and two definition defects in the glossary, two Spanish
  grammar defects, eight live one-item defects in the interface (two chapter counts, the section
  count and the five policy messages), one guard form for a one-lesson module, one dead dictionary
  string and several long sentences. The browser check found the rail defect, which the dictionary
  read had missed. All are fixed above.
- No mathematical or code defect was found in the lessons. The associativity symbol collision is a
  prose defect and is recorded here rather than in the requirements log.
- No id, answer, command, threshold, grading value or progress field changed, so no migration is
  needed. The missing-evidence rule moved to its own sentence; it was not dropped.
- Observation, not changed: `curriculum.lead` spells "43 modules" and "twelve capstones" as fixed
  text, and `dash.capstonesBody` spells "Six". The policy block reads the same counts from core
  constants. A future change to the curriculum counts must also edit these three sentences.

## Verification

Run on 2026-12-11 from the repository root, after the second round:

| Command | Exit code | Result |
|---|---|---|
| `npx vitest run --root apps/web` | 0 | 68 tests in 10 files |
| `npx vitest run --root packages/course-core` | 0 | 431 tests in 26 files |
| `npx vitest run --root packages/course-core src/excel.test.ts` | 0 | 15 tests |
| `npx vitest run --root apps/web src/components/CompositionLab.test.tsx` | 0 | 3 tests |
| `npx vitest run --root apps/web src/content/content.test.ts` | 0 | 12 tests |
| `npm run check:editorial` | 0 | 15 entries, 15 reviewed, 0 not reviewed |
| `npm run validate:content` | 0 | content schema, editorial inventory, curriculum graph |
| `npm run typecheck` | 0 | no output |
| `npm test` | 0 | 431 core in 26 files, 68 web in 10 files |
| `npm run build` | 0 | provenance, version and the host bundle |

Browser check on the dev server after the pass, at 1344 px wide: the English and Spanish glossary
pages show all eight terms with the new wording and no clipped text; the M08 chapter shows "0 of 1
lesson complete" and "1 more lesson planned" in English, and "0 de 1 lección completa" and "1 lección
más prevista" in Spanish. Both languages show the same eight glossary rows and the same two rail
lines. At 390 px English and 320 px Spanish the glossary table scrolls inside its own box and the
page does not overflow: scrollWidth minus innerWidth was -10 at both widths. The sources page shows
"1 section" for the group with one record. The assessment page shows the missing-evidence rule once
and the pass mark once.

The one-item policy messages were not reached in the browser, because the sample record has many
outstanding items. The type check covers their key names.

## Open

- Independent or human review of all 15 items: OI-048.
- 40 of 43 modules have no content and no editorial row: OI-049.
