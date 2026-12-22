# Pedagogical editorial audit

AMD-014 (G34). This file records the editorial passes over the learner-facing material that exists
in this tree: a same-agent second pass on 2026-12-11 and a separate-agent review on 2026-12-12.
Neither is human review.

The sections below record the first review rounds. `docs/CURRENT-STATE.md` gives the inventory
row count; the M02, M03, M04, M09, M10 and M11 reviews are at the end of this file.

Baseline inspected on 2026-12-11: lessons `M01.L1`, `M01.L2` and `M08.L1`; the eight glossary terms;
the English and Spanish interface dictionaries; the Excel track; the composition visual caption.

## Scope and method

- The pass used `skills/categorical-pedagogy/SKILL.md` v1.0 and its six reference files.
- Each item was read for the semantic contract first, then the English prose, then the Spanish
  prose, then both languages side by side.
- Content ids, concepts, prerequisites, commands, example code, practice answers and grading strings
  were kept. No source claim was added.
- Reviewer: the same agent that prepared the earlier draft. That is a second pass, not an
  independent review. A separate-agent review ran later; its result is below.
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

`docs/editorial-inventory.json` holds one row per item. The first separate-agent review left 6 rows
`reviewed` and 9 `blocked`; after the fixes and a final full sweep, all 15 rows say `reviewed` and 0
say `blocked`. The check `npm run check:editorial` fails when a lesson has no row, a row is
malformed, or a reviewed row claims a pass without evidence. The check does not judge prose.

## Before and after

This section records the 2026-12-11 pass. Later fixes supersede some of its passages; the current
state is in *Fix pass and clean review* below.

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
- The same-agent pass found no mathematical or code defect in the lessons. The associativity
  symbol collision is a prose defect and is recorded here rather than in the requirements log. The
  separate-agent review later found the defects in its section below.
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

## Separate-agent review (2026-12-12)

OI-048 asked for a reviewer other than the author. Six separate Freebuff agents reviewed the 15
learner-facing items on 2026-12-12. Each agent read `SKILL.md` and all six reference files, applied
`references/editorial-checklist.md`, and quoted the English and Spanish text with a file and line.
They worked read-only, ran no commands, and the prompts told them not to read this file before
they wrote their findings. They are separate agents, not human editors, and they share the repository and the model
family. The reviewer type is `separate-agent`; the scope is all 15 items. The reviewer labels were
`M01 lessons`, `M08 and caption`, `glossary`, `English UI`, `Spanish UI` and `Excel track`.

| Item | Reviewer | Result | Material defects |
|---|---|---|---|
| M01.L1 | lessons 1.1 and 1.2 | blocked | 3 |
| M01.L2 | lessons 1.1 and 1.2 | blocked | 3 |
| M08.L1 | lesson 8.1 and caption | blocked | 3 |
| VIS-COMPOSITION | lesson 8.1 and caption | blocked | 1 |
| GLOSSARY-TYPE | glossary | reviewed | 0 |
| GLOSSARY-MORPHISM | glossary | reviewed | 0 |
| GLOSSARY-COMPOSITION | glossary | reviewed | 0 |
| GLOSSARY-IDENTITY | glossary | blocked | 1 |
| GLOSSARY-PRODUCT | glossary | blocked | 1 |
| GLOSSARY-COPRODUCT | glossary | reviewed | 0 |
| GLOSSARY-FUNCTOR | glossary | reviewed | 0 |
| GLOSSARY-MONOID | glossary | reviewed | 0 |
| UI-en | English interface | blocked | 7 |
| UI-es | Spanish interface | blocked | 4 |
| EXCEL-TRACK | Excel track | blocked | 5 |

Six glossary terms passed: Type, Morphism, Composition, Coproduct, Functor and Monoid. The glossary
reviewer added four minor notes, not blockers: Morphism uses "object" before it explains the course
sense; the Spanish Composition entry does not repeat the "right arrow" cue; the Functor notation
shows the type-level action only; Monoid does not state closure.

### Material defects

**M01.L1**

1. The PowerShell exit-status sentence is wrong for cmdlets. `m01.l1.json:161-162` says "Every
   command returns a number... In PowerShell it is `$LASTEXITCODE`." `$LASTEXITCODE` holds the status
   of the last native program; a cmdlet such as `Get-ChildItem` returns an object and does not set
   it. `$?` reports success. The lesson's own PowerShell note uses cmdlets.
2. Practice 1 depends on an unstated home folder. `m01.l1.json:265-270` asks which paths name
   `/home/ana/course/data` and includes `~/course/data`; the answer says "All four" and then "If the
   home folder were different, the last one would not match." The question never says the home
   folder is `/home/ana`.
3. The entry lesson does not say how to open a terminal or that the examples use Bash. The example
   intro (`m01.l1.json:173-174`) says "Start in your home folder"; the shared note (`en.ts:109-110`,
   `es.ts:111-112`) says commands run in "your own terminal."

**M01.L2**

4. The `cp` note is false for an existing file. `m01.l2.json:249-250` says "a path that already
   exists" names a folder. If `notes` is a file, `cp plan.txt notes` overwrites it. The `cp` manual
   (`sources/snapshots/coreutils-cp.html:73-76`) copies into the last argument only when it is a
   directory.
5. The exercise rejects correct listings. `m01.l2.json:261, 269-272` accepts only `ls`, `ls -1`,
   `ls -a` and `ls -1a`. `ls -l`, `ls -la` and `ls -A` also list the folder and fail the check. The
   prompt does not restrict the flags.
6. `wc -l` counts newline characters, not lines. `m01.l2.json:162-163` says "wc -l counts lines",
   and practice 3 says 900 lines give 900. The Coreutils manual (`coreutils-wc.html:142-144`) says a
   trailing partial line is not counted.

**M08.L1 and the caption**

7. `A`, `B` and `C` are types in the prose and value positions in the diagram. `m08.l1.json:59`
   writes `f: A → B` and `g: B → C`; `CompositionLab.tsx:461-464` puts the values 5, 10 and 20 on
   nodes named A, B and C; `en.ts:67` says "the input 5 waits at A." The lesson never says that for
   these number functions A, B and C are all `number`.
8. The engineering need comes after the definition. `m08.l1.json:56` starts with "Two small
   functions"; the pension calculation is section 2 (`:71`). The contract's own IC01 evidence points
   to that section (`:8`). The lesson shows the benefit but not the alternative of one large
   function.
9. The page adds the terminal note to a TypeScript example. `LessonBody.tsx:43` appends
   `chapter.terminalNote` to every worked example. `m08.l1.json:108` says the editor does not run the
   TypeScript code; the shared note (`en.ts:109-110`) says "Commands run in your own terminal."
10. The caption miscounts the active functions. `m08.l1.json:82` says "Each step shows one
    function..." At the first state no function is active; at the final state all three code lines
    and all three arrows are active (`CompositionLab.tsx:271-272, 437, 449`). The Spanish has the
    same defect.

**Glossary**

11. Identity: `GlossaryPage.tsx:35` says "Composing with it on either side gives back the same
    arrow"; the nearest noun is the identity itself. The law must say that composing the identity
    with any arrow returns that arrow. The Spanish (`:36`) has the same ambiguity.
12. Product: `GlossaryPage.tsx:42` says "A pair of values with two projections that give each value
    back." The notation `A × B` is a type, and "give each value back" does not say which projection
    returns which value. A record is a value form, not the product type. The Spanish (`:43`) has the
    same defect.

**Interface text**

13. `curriculum.lead` says nine phases; the page renders eight. `en.ts:38` and `es.ts:40` say "nine
    phases" / "nueve fases"; `PhaseId` is A to H (`curriculum.ts:10`), `PHASE_TITLES` has eight
    entries (`:60-69`), and `CurriculumPage.tsx:14` maps A to H. `PRODUCT.md:49` says eight.
    `docs/AMD-006-GAP.md:11` repeats "nine" and also needs correction.
14. `dash.capstonesBody` claims a rule the completion predicate does not apply. `en.ts:35` and
    `es.ts:37` say each of the six pension projects needs six domain projects. `curriculum.ts` marks
    C01-C06 required and D01-D06 optional; `completion.ts:59-61` requires only the required
    capstones. "The other six" has no noun.
15. `glossary.lead` says "Terms used so far" (`en.ts:281`, `es.ts:287`). Six of the eight terms
    map to modules with no lesson (`GlossaryPage.tsx:11-77`); Composition and Identity map to M08,
    which has M08.L1. The learner has not met the other six terms.
16. The lesson toggle label follows completion, not the open state. `ChapterPage.tsx:201` uses
    `isDone ? showLesson : hideLesson`, while `open` is `!isDone || keptOpen` (`:194`). A done lesson
    kept open says "Open lesson" while it is open.
17. `policy.rule.evidence` says "Complete every required verification and persistence step"
    (`en.ts:383`, `es.ts:389`). `eligibility` checks capstone evidence (`policy.ts:83-91`), and the
    checklist label is "Verification evidence." The learner cannot tell what a "persistence step"
    is.
18. `workbench.lead` promises stages the page marks "Not built" (`en.ts:120-121`, `es.ts:122-123`).
    It tells the learner to write predicates, draw the model and generate types and tests;
    `WorkbenchPage.tsx:20-28` marks those stages `soon`.
19. The inputs rubric bands overlap. `en.ts:201` gives 10 points for "Names some inputs, or gives no
    type or no range"; `en.ts:202` gives 0 for "No answer, or a list of inputs with no types." A list
    of inputs with no types matches both. The pass mark is 90, so 10 points matter. The Spanish
    (`es.ts:204-205`) has the same overlap.
20. Spanish `curriculum.authored` renders "1 escritas" for M08. `es.ts:45` is "{count} escritas";
    `CurriculumPage.tsx:54` calls it with `lessons.required`, which is 1 for M08
    (`curriculum.ts:203-210`).
21. The evidence rule is ambiguous in both languages. `en.ts:163` says "A part with no evidence
    cannot pass"; `es.ts:165` says "Una parte sin evidencia no puede aprobar." The grading rule fails
    the attempt, not one part. The sentence should name the attempt.

**Excel track**

22. The per-module count presents a target as existing items. `ExcelPage.tsx:45` renders
    `excel.items` with `module.practiceTarget`; XL04 has 12 (`excel.ts:57`) and no items. The page
    reads "12 practice items" next to "Open the slice."
23. "Open the slice" / "Abrir la parte" is unexplained. `en.ts:240`, `es.ts:246`; the glossary does
    not define "slice." The test asserts the link name (`tests/e2e/smoke.spec.ts:241`).
24. "Owner" conflicts with the learner's own run. `en.ts:243` says artifacts stay candidate "until
    the owner runs it"; `en.ts:250-251` tells the learner to run it in their own target. The learner
    is not the owner.
25. The lead asks for "a solution you have verified in TypeScript" (`en.ts:232-233`), but the page
    shows no TypeScript reference. The only TypeScript is the Office Script target (`excel.ts:256-
    271`); AMD-011 §6.1 gives a three-line reference.
26. Office Script and VBA appear before their modules. `ExcelLessonPage.tsx:68-85` offers all four
    targets; XL04's prerequisite is XL03 only (`excel.ts:57`), and XL11 and XL12 teach Office Scripts
    and VBA (`:105-121`). The page does not label them as previews or show XL03.

### Outside the 15 rows

Two learner-facing claims sit outside the inventory and need a separate correction. The M08 module
summary says "with tests that fail when a law breaks" (`curriculum.ts:198`), but IC14 is `planned`
and no law-breaking test exists. `docs/AMD-006-GAP.md:11` says the curriculum has nine phases; the
code and `PRODUCT.md` have eight. These are observations, not rows in the 15-item review.

### Decision

The review found material defects in 9 of the 15 items and none in the other 6. OI-048 stays open.
G34.13 is `PARTIAL`: the reviewer type and scope are recorded, but the criterion also requires no
unresolved material defect. No learner-facing text changed in this review; the nine blocked items
keep their revisions. A new separate-agent review is required after the fixes.

The reviewers ran no commands. The parent ran the four checks on 2026-12-12 after the inventory
update:

| Command | Exit code | Result |
|---|---|---|
| `npm run typecheck` | 0 | core and web |
| `npm test` | 0 | 431 core tests in 26 files, 68 web tests in 10 files |
| `npm run validate:content` | 0 | content schema, 15 editorial rows (6 reviewed, 9 blocked), curriculum graph |
| `npm run build` | 0 | version, provenance and the host bundle |

The checks verify the repository. They do not verify the reviewers' judgment, and they do not make
G34.13 pass.

## Fix pass and clean review (2026-12-12)

Every material defect in the nine blocked rows was fixed in the working tree. No learner id,
threshold, score or progress field changed. The practice answers, the M01.L2 exercise prompt and its
accepted forms changed only as listed below. The inventory records a new revision for each edited
item.

### What changed

- M01.L1: the exit status is scoped to Bash, and the PowerShell sentences now say that `$?` is true
  or false and that `$LASTEXITCODE` belongs to the last native program. Practice 1 states the home
  folder. The example says where to open a terminal and that macOS starts zsh while the commands
  work in both shells. The walkthrough uses `cd ../..` so the following `ls sandbox` runs from the
  home folder. Practice 3 gives `rm -ri` for a folder. The root-prompt and sudo sentences no longer
  overstate the risk.
- M01.L2: the `cp` note says an existing file is replaced, and the body says a folder needs `-r`,
  `-R` or `-a`. `wc -l` is a newline count, with the trailing-partial-line rule; practice 3 states
  that every line ends with a newline. The exercise asks for the plain `ls` command, fixes the
  spelling of `practice/03` and `notes.txt`, and accepts the `./` and trailing-slash path forms.
- M08.L1: section 0 opens with the pension job and the one-large-function alternative. It says A, B
  and C are the type `number` and that the diagram writes each value above the type name. The
  associativity law uses `p`, `q`, `r` with explicit types. The pension paragraph no longer claims
  that tests show which results move, and the example says to compile with the pinned compiler and
  run the output in Node.
- VIS-COMPOSITION: the caption says the steps add f, then g and h, and show the value at each point.
  The trace says "the value 5 waits at A".
- Glossary: Identity says that composing with any arrow returns that arrow; Product defines the pair
  type and names which projection returns which value; Morphism says "from one type to another".
- UI-en and UI-es: eight phases; six required and six optional capstones; a true glossary lead; the
  toggle follows the open state; the evidence rule names an attempt with a part that has no evidence;
  the workbench lead stops promising unbuilt stages; the inputs bands no longer overlap; Spanish has
  "1 escrita"; the Excel strings describe planned targets, previews and a TypeScript reference.
- EXCEL-TRACK: the page shows the three-line TypeScript reference from AMD-011 §6.1, labels counts as
  targets, says "Open this module", removes "owner", names XL11, XL12 and XL03, and keeps no internal
  amendment id in learner text.
- Outside the 15 rows: `curriculum.ts` no longer claims that law-breaking tests exist, and
  `docs/AMD-006-GAP.md` says eight phases.

### Reviews after the fixes

- Six agents ran after the first fix pass. Three had a written brief; three had none, and two of
  those reviewed all 15 on their own initiative. They found further defects in M01.L1, M01.L2,
  M08.L1, UI-en and UI-es. All were fixed.
- Four agents then reviewed the four areas. Thirteen items passed. M01.L2 had one defect (the `cp`
  source claim omitted `-R`) and GLOSSARY-IDENTITY had one (the Spanish `Compónla`). Both were fixed.
- A full sweep by four agents passed thirteen items. It found two defects in M01.L1 (the walkthrough
  ran `ls sandbox` from inside `sandbox`) and M01.L2 (correct path forms were rejected). Both were
  fixed.
- Two agents then reviewed M01.L1 and M01.L2 only. Both items passed.
- A final full sweep by four agents reviewed all 15 items on the current text. All 15 passed with no
  material defect.
- The audit after that sweep found that the preview banner stated a false reason on an available
  module. The banner is now neutral in both languages, and a focused separate-agent review passed
  UI-en and UI-es again. No other learner-facing text changed after the sweep.

The reviewers are agents, not people. They share this conversation, which holds the earlier findings
and fixes, so these reviews were not blind. Each was told to re-verify every prior claim against the
current files. This is a separate-agent result, not human review and not a Spanish certification.
The reviewer type is `separate-agent` for all 15 rows; the scope is all 15 items.

### Post-audit corrections

The audit found record inconsistencies and one false interface sentence. All were fixed:

- The preview banner said the lesson was not open because its prerequisite was not passed. The
  public preview route also serves available lessons, so the sentence was false there. It now says
  only that the page stores no progress, in both languages.
- The coverage paragraph and the fix-pass opening now match the inventory (15 reviewed, 0 blocked)
  and no longer say that no answer or command set changed.
- R-V03, R-V04 and R-V07 are `PARTIAL`, the same as G34.03, G34.04 and G34.07. The gap matrix no
  longer lists a human editor or a Spanish certification as a missing criterion.
- G27.15 no longer says that no lesson has an editorial review.
- OI-046 and OI-047 moved from the closed table to the open table.
- The M01.L2 `rm` source claim now matches the body, and two JSON blocks are indented like their
  neighbours.

Browser check on the dev server after the banner change: `/en/preview/M01.L1` shows "Preview. This
page does not store progress." and `/es/preview/M01.L1` shows "Vista previa. Esta página no guarda
progreso." The Excel lesson shows the TypeScript reference heading, the three AMD-011 §6.1 lines and
the preview note. On `/en/chapter/M01`, both lessons start open with "Close lesson"; closing the
first changes its label to "Open lesson" and leaves the second open.

### Result

OI-048 closes: every item's current text has a passing separate-agent review. The final full sweep
passed all 15, and the two UI rows passed again after the preview banner was corrected. Every defect
from the earlier rounds was fixed and re-reviewed. G34.13 is `PASS`. The reviewers' minor notes
remain in the record above; none is material.

Checks after the fixes, from the repository root on 2026-12-12:

| Command | Exit code | Result |
|---|---|---|
| `npm run typecheck` | 0 | core and web |
| `npm test` | 0 | the core workspace and 68 web tests in 10 files |
| `npm run validate:content` | 0 | 9 validation tests |
| `npm run build` | 0 | version, provenance and the host bundle |
| `npm run check:editorial` | 0 | 15 entries, 15 reviewed, 0 blocked |

The browser smoke suite did not run in this workspace. Its Chromium needs `libglib-2.0.so.0`, the
workspace has no root, and the CI job logs need admin rights, so only CI could run it. The first CI
run failed the browser job because `tests/e2e/smoke.spec.ts` still expected the old trace text "the
input 5". Two assertions now expect "the value 5", the same copy the lesson and the unit test use;
no assertion was removed or loosened. CI run
[48983465058](https://github.com/ErChulo/categorical-typescript/actions/runs/48983465058) on commit
`c97ec56` passed the browser job, the checks job (typecheck, test, validate, bank, build) and the
oldest-Node job.

## M02 review (2026-12-12)

OI-049 added lessons 2.1 and 2.2. The two lessons cite 13 source records: five in M02.L1 and eight
in M02.L2, including `SRC-NPM-PKG`. Nine separate agent instances reviewed the work across four
rounds (three, three, two and one). They are agents, not people, and they share this conversation,
so the review is not blind and is not human review. Each read `SKILL.md`, all six reference files
and `references/editorial-checklist.md`, ran the commands in a scratch folder, and quoted the text
that it judged. No learner-facing text changed after the final rounds passed, except practice 2 of
M02.L2, which a focused separate-agent check then passed.

### Round one

| Item | Verdict | Material defects |
|---|---|---|
| M02.L1 | blocked | 5 |
| M02.L2 | blocked | 6 |

- M02.L1: the section 0 heading said the versions must match, but the lesson accepts Node.js
  22.11.0 or newer. The exercise rejected the plain `mkdir pension-lab` and the trailing-slash
  forms. It rejected `node --version` and `npm --version`. The prompt gave no start folder, so a
  learner could nest `pension-lab`. IC15 cited `sections.0` for the M01 folder commands, which are
  in `example.steps`.
- M02.L2: the example showed a `check` script that no step added, so `npm run check` failed. The
  prompt said "TypeScript" but the package is `typescript`. The prompt did not name the commands, so
  correct forms such as `ls -l` failed. Objectives 1 and 2 had no assessed item. "Tree" was not
  defined. The intro promised two file reads and gave one.
- The evidence reviewer confirmed every snapshot hash and every source claim. It found the same
  unstated edit and IC15 pointers, and added that `mkdir --parents` is a GNU option that macOS
  rejects.

### Round two

| Item | Verdict | Material defects |
|---|---|---|
| M02.L1 | blocked | 2 |
| M02.L2 | blocked | 2 |
| Records | blocked | 2 |

- M02.L1: objective 1 did not assess what npm installs, and no assessed item ran an npx command.
- M02.L2: "npm writes package-lock.json when a command changes package.json" was false for
  `npm pkg set`, which changes the file without rewriting the lockfile. The exercise also rejected
  `ls -l package-lock.json`.
- Records: the M02.L2 row lacked `SRC-NPM-PKG`, and the plan claimed a pass that had not happened.

### Round three

| Item | Verdict | Material defects |
|---|---|---|
| M02.L1 | pass | 0 |
| M02.L2 | blocked | 2 |

- The M02.L2 prompt did not limit `ls` flags, so `ls -la` was correct but failed.
- The `npm install` comparison sentence dropped the source's "with no package argument" condition,
  which the example's `npm install typescript@7.0.2` contradicted.

### Round four

M02.L2 passed with no material defect. M02.L1 was unchanged after its round-three pass.

### What changed

- M02.L1: the heading now says the versions matter. The exercise accepts the plain `mkdir`, the
  `./` and trailing-slash forms, the long version flags and the pinned npx command; the prompt
  starts outside `pension-lab`. Practice 1 asks what npm installs. IC15 names `example.steps`. The
  V8 engine is named in full, `package.json` is defined at first use, the npm source claim no
  longer says "removes", and the Spanish prompt and answers are natural.
- M02.L2: the example adds the check script with `npm pkg set`, backed by the new `SRC-NPM-PKG`
  record and snapshot. The intro reads `package.json` only. The exercise names each command, uses
  the lowercase package name, shows `package-lock.json` with the plain `ls`, and adds and runs the
  script; objectives 1 and 2 are assessed. The lesson defines the tree and the manifest, names the
  caret range, scopes the lockfile rule to `npm install` with no package argument, says "In this
  project" for the `npm ci` lockfile need, and points forward to lesson 3.1.
- Records: `docs/OI-049-PLAN.md` now gives the true review state, and `sources/manifest.json`
  holds `SRC-NPM-PKG` with its hash. `sources.test.ts` counts 30 records, and the browser smoke test
  counts 35 cards (30 sources and 5 licences).

### Final review state

Both rows in `docs/editorial-inventory.json` are `reviewed` with `reviewerType: "separate-agent"`,
all three review fields `pass`, and three checks. The inventory holds 17 rows: 17 reviewed, 0
blocked. The revision numbers are manual counters; the lesson files carry no revision field. Minor
notes remain; none is material. Examples: section 2 of M02.L1 narrows `package.json` to the
dependency list, and the Spanish says "motor V8" where English says "V8 JavaScript engine".

Observation: `M01.L2.E1` still accepts `mkdir --parents`, which macOS rejects. It is a leniency in
an earlier reviewed item, not a requirement, and it is left for the next M01 pass.

### Verification

Run from the repository root on 2026-12-12 after the inventory update:

| Command | Exit code | Result |
|---|---|---|
| `npm run typecheck` | 0 | core and web |
| `npm test` | 0 | 431 core tests in 26 files, 69 web tests in 10 files |
| `npm run validate:content` | 0 | content schema, 17 editorial rows, curriculum graph |
| `npm run build` | 0 | version, provenance (30 sources, 33 references) and the host bundle |
| `npm run check:editorial` | 0 | 17 entries, 17 reviewed, 0 blocked |
| `npm run validate:provenance` | 0 | 30 sources, 5 lessons, 33 references, 0 unused |

Browser check on the dev server after the fixes, on 2026-12-12: `/en/preview/M02.L1` and
`/es/preview/M02.L2` render with the new steps, the start-outside instruction, the npm question,
the `npm pkg set` step, the plain-`ls` instruction and the new P2 question. `/en/chapter/M02` lists
both lessons and reads "0 of 2 lessons complete". The Sources page shows 35 cards, including
`SRC-NPM-PKG`. At 390 px English and 320 px Spanish, `scrollWidth` minus `innerWidth` was -10 on
M02.L2, so the page does not overflow.

The first preview attempt was blank. `ExerciseEditor` called `useCode` outside `CodeProvider`, and
the preview sits outside that provider by design. The fix is in *Post-audit corrections* below.
macOS was not run; this host is Linux. No human editor reviewed the lessons, and no Spanish
certification is claimed.

### Post-audit corrections

The audit of this turn found stale current-state counts and the blank preview. All are fixed:

- The counts now match the manifest and the inventory: 30 source records and 33 references in
  README, REQUIREMENTS, ACCEPTANCE-GATES and PROVENANCE; 13 module 02 records from 11 pages; 28
  snapshot files hold 30 records; 17 reviewed rows; five authored lessons in AMD-006 and AMD-009.
  The layout block no longer names a `curriculum/` folder that does not exist, and the smoke-test
  comment says 30 records.
- The round-two table now counts two M02.L2 defects and two record defects, and the smoke test is
  described as 35 cards. The audit also says that the inventory revisions are manual counters.
- Practice 2 in M02.L2 now asks why the project keeps the lockfile, so objective 3 is assessed by
  P1 and P2. A focused separate-agent check passed the item, its Spanish and the objective coverage.
- The preview page crashed for a lesson with an exercise, because `ExerciseEditor` required the
  draft store. It now shows the prompt and the starter text without a draft store, and a new test
  covers it. The change adds no interface text, so the UI rows keep their revision.

## M03 review (2026-12-12)

Three separate agents reviewed lessons 3.1, 3.2 and 3.3, one agent per lesson and both languages.
The review used `skills/categorical-pedagogy/SKILL.md` v1.0 and its
`references/editorial-checklist.md`, the lesson objectives and sourceRefs, and a fresh command run.
Each first round failed: five material defects per lesson, fifteen in total. The defects were
claims without a source record (`noEmit`, `--enable-source-maps`), an objective that was not
assessed, a note that named `package.json` for `tsconfig.json` keys, an overbroad load-time claim,
a contradiction with Node's syntax detection, a missing start folder, a learner path that left
`rate.ts` untyped, an exercise that named lines not in the example, Spanish meaning errors, and
unsourced or overstated sentences. All were fixed. A separate verifier then read all three fixed
lessons in both languages and re-ran the command chains. It reported PASS for English and Spanish
with no material defect.

| Lesson | First round | Fixed | Post-fix verification |
|---|---|---|---|
| 3.1 | 5 material defects | noEmit source, objective 1 assessment, note file, key description, Spanish error wording | PASS both languages |
| 3.2 | 5 material defects | source-map flag source, start folder, typed rate.ts, Spanish wording, unsourced speed claim | PASS both languages |
| 3.3 | 5 material defects | load-time claim, type-field contradiction, same-output claim, module wording, exercise source | PASS both languages |

Every inventory row is `reviewed`; no row is `blocked` or `not-reviewed`. `docs/CURRENT-STATE.md`
gives the row count. The rows record
`reviewerType: "separate-agent"`, three passing review fields and three checks each. The reviewers
are agents, not people, and they share this conversation, so the review is not human or blind. No
Spanish certification is claimed.

Provenance now covers every authored lesson. Module 03 added records during the review. The two
added are `SRC-TS-NOEMIT` and `SRC-NODE-CLI`; both have stored snapshots and
hashes.

The preview was opened for all three lessons on the development server. 3.1 showed five sections,
eight steps, four practice items and the exercise. 3.2 showed the typed `rate.ts` step, the crash
step and the source-map comparison. 3.3 showed the module steps, the `cat` step that prints the
emitted file, and the `dist-cjs` command. No page showed an error message. The Playwright smoke suite still cannot run
on this host because `libglib-2.0.so.0` is missing.

The four checks passed after the review fixes: typecheck 0; test 0 (431 core, 69 web);
validate:content 0 (20 editorial rows, 20 reviewed); build 0 (40 sources, 48 references).

## M04 review (2026-12-12)

Two separate agents reviewed lessons 4.1 and 4.2, one agent per lesson and both languages. The
review used `skills/categorical-pedagogy/SKILL.md` v1.0 and its
`references/editorial-checklist.md`, the lesson objectives and sourceRefs, and a fresh command run.

Lesson 4.1 failed its first round with six material defects: an exercise prompt that asked for two
identical check lines that the grading cannot accept, an objective with no assessed item, IC15
evidence that named the wrong section, an unsourced stability claim, a source-map claim stronger
than its record, and a Spanish word error. All were fixed. The post-fix verifier passed English,
Spanish and technical accuracy with no material defect.

Lesson 4.2 failed its first round with nine material defects: no step to create the test folder, a
commit that left `package-lock.json` and `src/main.ts` untracked, one commit with two ideas, an
unassessed objective, a Git identity note that contradicted the exercise, exit-code and assertion
claims outside their cited sections, no record for `git add`, and a non-verbatim excerpt. All were
fixed. The post-fix verifier passed English and Spanish and found two technical defects (IC15
evidence and the identity note); both were fixed, and a second verification passed all four
points.

| Lesson | First round | Fixed | Post-fix verification |
|---|---|---|---|
| 4.1 | 6 material defects | prompt and grading, P4 and inspect step, IC15, stability claim, source-map claim, Spanish word | PASS both languages and technical accuracy |
| 4.2 | 9 material defects | test folder step, tracked lockfile and main.ts, two small commits, P3, identity note, exit-code and assert records, git add record, excerpt | PASS after the two-point re-check |

The review added `SRC-TS-UNDERSTANDING-ERRORS`, `SRC-NODE-DEBUGGING`, `SRC-NODE-TEST`,
`SRC-NODE-TEST-EXIT`, `SRC-NODE-ASSERT`, `SRC-GIT-COMMIT`, `SRC-GIT-LOG`, `SRC-GIT-DIFF`,
`SRC-GIT-STATUS` and `SRC-GIT-ADD`, plus the GPL-2.0 evidence. Both inventory rows are `reviewed`;
four practice items are in 4.1 and three in 4.2. The reviewers are agents, not people, and they
share this conversation, so the review is not human or blind. No Spanish certification is claimed.

The four checks passed after the review fixes: typecheck 0; test 0 (450 core, 69 web);
validate:content 0 (22 editorial rows, 22 reviewed); build 0 (50 sources, 60 references).

## M09.L1 review (2026-12-13)

Two separate agents reviewed lesson 9.1: one for English and technical accuracy, one for Spanish
and bilingual parity. Both used `skills/categorical-pedagogy/SKILL.md` v1.0 and its
`references/editorial-checklist.md`, the lesson objectives and sourceRefs, and a fresh command run.
The first round found three material defects: IC14 named `example.notes` instead of
`example.steps`; a note said four test-file fragments when there are five; and a sentence about a
wrong `||` rule claimed a recorded test failure. All were fixed. A third separate agent rechecked
the fixes and found one more material defect: practice 3 used `p = false, q = false`, which does
not disprove `!(p || q) = !p || !q`. The counterexample is `p = true, q = false`; the answer was
fixed. The final recheck passed both languages and the technical claims.

`tsc --noEmit` with the pinned compiler exited 0, and `tsc` then `node --test` produced six passing
tests; the wrong De Morgan test failed with `true !== false`. A Node command printed the rows for
`&&`, `||` and `!` and reported true for both De Morgan pairs on all rows. At the L1 review, the four checks passed:
typecheck 0; test 0 (450 core, 69 web); validate:content 0 (23 editorial rows, 23 reviewed);
build 0 (54 sources, 64 references). The inventory row is `reviewed` with
`reviewerType: "separate-agent"`, three passing review fields and three checks. The reviewers are
agents, not people, and they share this conversation, so the review is not human or blind. No
Spanish certification is claimed.

The lesson preview opened in both languages on 2026-12-13. The top, worked example, practice and
sources rendered; the third Spanish answer expanded to `p = true, q = false`; no page error
appeared; `scrollWidth` minus `innerWidth` was -10 in each language. The Playwright smoke suite was
not run during the L1 review. The later 30-test suite on 2026-12-13 covers the M09.L2 preview;
the L1 preview browsing stays manual.

## M09.L2 review (2026-12-13)

Two separate agents reviewed lesson 9.2: one for English and technical accuracy, one for Spanish
and bilingual parity. Both used the skill and the editorial checklist. The English review found six
defects: the predicate input type was described as the quantifier domain; the text named `all` and
`any` instead of the defined `allMeetRule` and `anyMeetRule`; and three IC evidence paths named text
that was not there. The Spanish review found six: a typo, an unclear assertion, two imprecise
runtime terms and three ambiguous assessment sentences. All were fixed in both languages. A third
separate agent rechecked the fixes and passed.

The exact 15-step example was extracted and run in a scratch project with the lesson 9.1 logic:
`tsc --noEmit` exited 0, `tsc` then `node --test test/predicates.test.js` produced seven passing
tests, the longest step is 342 characters, and the source references resolve. At the L2 review, the
four checks passed: typecheck 0; test 0 (450 core, 69 web); validate:content 0 (24 editorial rows,
24 reviewed); build 0 (54 sources, 66 references). Provenance: 54 sources, 12 lessons, 66
references, 0 unused. The preview rendered in both languages; the Spanish practice answer opened
correctly, no page error appeared, and `scrollWidth` minus `innerWidth` was -10 in each language.
The full Playwright suite was run on 2026-12-13 after the missing Chromium system libraries were
extracted into a temporary directory: all 30 Chromium tests passed, including a new English and
Spanish M09.L2 preview test and the M09.L2 route in the 10-route responsive matrix.

A later final audit found one factual conflict: the empty-array result was described as a standard
empty first-order domain, but the book requires a non-empty domain. The lesson now calls the empty
array a TypeScript loop boundary, P2 asks for the distinction, and the quantifier reference names
the non-empty domain. The exact code was recompiled and the seven tests pass; the content checks
were rerun. A separate final semantic recheck then passed the corrected boundary text, the
bilingual meaning and the reuse of `canRetire`. No Spanish certification is claimed.

## M10 review (2026-12-13)

Two separate agents reviewed lessons 10.1 and 10.2: one for English and technical accuracy, one
for Spanish and bilingual parity. Both used the skill and the editorial checklist. The English
review found three defects: both lessons omitted `unknown` from `version.features`; the extra-field
sentence was too broad because a fresh object literal is rejected by the excess-property check; and
the M10 plan section was missing. The Spanish review found five: one question asked how to read
`row.note` instead of asking for its type; the `JSON.parse` comment named the wrong return type; the
JSON test did not use an explicit `undefined`; the Spanish open-date comment was unclear; and one
Spanish sentence was unnatural. All eight were fixed in both languages. The post-fix recheck
passed, including the extra-field distinction and the `namedAge` compile fixture.

The exact examples were extracted from the lesson JSON: 16 steps in 10.1 and 17 in 10.2, with a
longest step of 400 characters. Each lesson includes an expected failure under
`// @ts-expect-error`, so `tsc` would fail if the readonly write or the excess-property error
disappeared. `tsc --noEmit` exited 0, `tsc` then `node --test` produced five product tests and six
record tests, 11 passing in total. `npm run validate:provenance` passed with
58 sources, 14 lessons, 71 references and 0 unused records.

At the M10 review, the checks passed: typecheck 0; test 0 (450 core, 69 web); validate:content 0
(26 editorial rows, 26 reviewed); build 0 (58 sources, 71 references); and check:bank 0. All four
preview pages rendered in the Cloud browser: 10.1 and 10.2 in English and Spanish, with 16 or 17
steps, three practice items and the source list. The first Spanish answer opened. Horizontal
overflow was -10 px on each page. The Sources panel showed 68 cards (58 records and 10 licences).
The full Playwright suite then passed 31 tests, including the new bilingual M10.L2 preview test. The
inventory rows record `reviewerType: "separate-agent"`, three passing review fields and three
checks. The reviewers are agents, not people, and share this conversation, so the review is not
human or blind. No Spanish certification is claimed.

## M11.L1 review (2026-12-13)

One separate agent audited lesson 11.1. It used `skills/categorical-pedagogy/SKILL.md` v1.0, the
editorial checklist, the two source records and the exact example steps. The scope was English,
Spanish, technical accuracy, provenance, the assessment item and the recorded counts. It found six
material defects:

1. Section 2 said a `{ kind: PensionState }` annotation stops `annotated.kind = 'retired'`. That is
   false: the annotation allows `'retired'` and rejects `'actve'`. Both languages now state the
   correct rule.
2. Section 3 said the tag lets the compiler narrow a union in a `switch`. Switch narrowing belongs
   to lesson 11.2; the sentence is now a forward reference, and 11.1 stops at the tag.
3. The same paragraph gave M10.2 the products. M10.1 supplied products; M10.2 added optional and
   readonly fields. Both languages now say so.
4. IC05 evidence named sections 1 to 3, but section 0 defines the tag. It now names sections 0 to 3.
5. The editorial row mixed the 11.2 module fixture into 11.1. The row now records the five expected
   diagnostics from the 11.1 fixture instead.
6. A browser smoke-test comment said 58 source records; the tree has 60. The comment is corrected.

All six were fixed. The audit also noted that `docs/CONTENT-SCHEMA.md` did not name lesson 11.1 in
its all-but-one contract sentence; it now does. No material defect remains.

The exact 16 steps reconstruct the three files byte for byte. `npx tsc --noEmit` exited 0 with the
five `// @ts-expect-error` directives; the same fixture without them produced exactly TS2322 twice,
TS2820, TS2353 and TS2540. `npx tsc` exited 0, and `node --test test/sums.test.js` produced seven
passing tests. Practice 3's misspelled tag fails with TS2820. The separate module fixture passed
eight tests, and an incomplete union switch failed with TS2345. `npm run validate:provenance`
passed with 60 sources, 15 lessons, 73 references and 0 unused records.

After the fixes, the four checks passed: typecheck 0; test 0 (450 core, 69 web); validate:content 0
(27 editorial rows, 27 reviewed); build 0. `check:bank` and `check:counts` passed, and the counts
block shows 60 sources, 73 references, 15 lessons, 27 reviewed rows, 20 reviewed and 71 planned
concepts, and 35 modules with no content. The inventory row is `reviewed` with
`reviewerType: "separate-agent"`, three passing review fields and three checks. The reviewer is one
agent, not a person, and shares this conversation; the review is not human or blind. No Spanish
certification is claimed. The lesson preview was not opened in a browser during this review.

## M11.L2 review (2026-12-13)

One separate agent audited lesson 11.2. It used `skills/categorical-pedagogy/SKILL.md` v1.0, the
editorial checklist, the three source records and the exact example steps. The scope was English,
Spanish, technical accuracy, provenance, the assessment item and the recorded counts. It found
six material defects:

1. `never` was used without a definition. Both languages now say that `never` is the type with no
   values and that it marks a branch that cannot be reached.
2. The introduction of `ιl` and `ιr` did not name the letter. Both languages now say that `ι` is
   iota and that the subscripts mean left and right.
3. The adaptation note said "never is a compile-time check". `never` is a type; the exhaustiveness
   check is compile-time. The note now says so.
4. The IC08 evidence claimed that the union bar was explained, but the text did not restate it.
   Both languages now name the vertical bar `|` as the union operator from lesson 11.1.
5. The compile-only fixture repeated the positive switch as a second function, `label`.
   `describePayment` already supplies the positive case, so `label` is removed and `missingCase`
   remains the negative fixture.
6. Four acceptance rows still said no lesson covered `never` or stated the TypeScript limits. The
   rows for G27.05, G27.14, R-O05 and R-O14 now record the M11.L2 evidence as PARTIAL. G27.07 is
   now MET because the audit passed the ordinary-union and tagged-union distinction.

All six were fixed. The ten-step derivation is now two paragraphs, steps 1 to 5 and steps 6 to 10.
The exact 23 steps rebuild `src/sums.ts`, `src/type-checks.ts` and `test/sums.test.js` byte for
byte. `npx tsc --noEmit` exited 0 with the four new `// @ts-expect-error` directives. Without them,
the new lines produce TS2322 for the unknown tag, TS2322 for the missing `months`, TS2353 for the
`months` field on the annual record, and TS2322 for the unhandled annual case in `never`. `npx tsc`
exited 0, and `node --test test/sums.test.js` produced 15 passing tests: seven from lesson 11.1 and
eight new. `npm run validate:provenance` passed with 61 sources, 16 lessons, 76 references and 0
unused records. The audit opened both previews, the first practice answer opened, and there was no
horizontal overflow. The full Playwright suite then passed 32 tests, including the new bilingual
M11.L2 preview test. The four checks passed: typecheck 0; test 0 (450 core, 69 web);
validate:content 0 (28 editorial rows, 28 reviewed); build 0. `check:bank` and `check:counts`
passed, and the counts block shows 61 sources, 76 references, 16 lessons, 28 reviewed rows, 21
reviewed and 70 planned concepts, and 35 modules with no content. The inventory row is `reviewed`
with `reviewerType: "separate-agent"`, three passing review fields and three checks. The reviewer
is one agent, not a person, and shares this conversation; the review is not human or blind. No
Spanish certification is claimed.

## M12.L1 review (2026-12-13)

One separate agent audited lesson 12.1. It used `skills/categorical-pedagogy/SKILL.md` v1.0, the
editorial checklist, the four source records and the exact example steps. The scope was English,
Spanish, mathematical and TypeScript accuracy, provenance, the assessment item and the recorded
counts. It found these material defects:

1. `any` was said to be assignable to and from every type. TypeScript 7.0.2 rejects `any` to
   `never`; both languages now say "every type except `never`".
2. `void` was said not to have exactly one value. `void` accepts `undefined`; the lesson now calls
   it a return-type marker, not the unit type, and leaves the distinction to 12.2.
3. The text said six tests cover six inputs. The six tests cover three `toUnit` inputs, two
   throwing calls and one acknowledgement; the text now says so.
4. `absurd` was said to be accepted because `never` is assignable to every type. The parameter is
   accepted for that reason; the body throws, so it never returns a `T`. The two facts are now
   separate.
5. The terminal section said only that singletons are isomorphic. It now says any two terminal
   objects are isomorphic by a unique isomorphism.
6. `<T>`, `<A>` and `declare const empty` were not explained. The lesson now explains type
   parameters and the ambient declaration, and IC05 names them.
7. The IC08 and IC10 evidence pointed at sections that did not state those facts. They now point
   at the example steps, the notes and the practice items.
8. The example steps did not reproduce the scratch files byte for byte: blank lines and the final
   newline were missing. The steps now rebuild `src/units.ts`, the new part of
   `src/type-checks.ts` and `test/units.test.js` exactly.
9. Three comments counted the wrong things ("four declarations" for five, "both files" for three,
   and two output files for three), and `undefined` was called a compile-time type. All are fixed.

The audit also found that the plan said M12.L1 needs M11.L1. The lesson uses the payment type and
the `never` branch from 11.2, so the plan now says M11.L2. Two Spanish phrases were also fixed. No
material defect remains.

The scratch run used TypeScript 7.0.2 and Node.js 24.22.1. `tsc --noEmit` exited 0 with the three
directives; without them, the fixture produced TS2322 three times: `'x'` to `never`, `null` to
`undefined`, and `'weekly'` to `Schedule`. `tsc` exited 0, and `node --test test/units.test.js`
produced six passing tests. `npm run validate:provenance` passed with 65 sources, 17 lessons, 80
references and 0 unused records. The four checks passed: typecheck 0; test 0 (450 core, 69 web);
validate:content 0 (29 editorial rows, 29 reviewed); build 0. `check:bank` and `check:counts`
passed; the counts block shows 65 sources, 80 references, 17 lessons, 29 reviewed rows, 22 reviewed
and 69 planned concepts, and 34 modules with no content. The inventory row is `reviewed` with
`reviewerType: "separate-agent"`, three passing review fields and three checks. The reviewer is one
agent, not a person, and shares this conversation; the review is not human or blind. No Spanish
certification is claimed. The lesson preview was not opened in a browser during this review.

## M12.L2 review (2026-12-13)

One separate agent audited lesson 12.2. It used `skills/categorical-pedagogy/SKILL.md` v1.0, the
editorial checklist, the four source records and the exact example steps. The scope was English,
Spanish, mathematical and TypeScript accuracy, provenance, the assessment item, the counts and the
review record. It found these material defects:

1. `logPayment` was described as logging, but the function did nothing. Both languages now call it
   a placeholder that writes no log; the function comment says so too.
2. The lesson added duplicate imports from the same modules. The existing `./units.js` imports in
   `src/type-checks.ts` and `test/units.test.js` are now merged, and the steps replace them.
3. IC15 claimed continuity with M13, but the lesson did not name M13. Section 4 now names M13
   exponential objects and the function type.
4. The classifier said `1` was represented by `undefined` or `null`. It now says `1` is the terminal
   object, `Unit = undefined` is a one-value type, and `null` is a separate one-value type.
5. The review record was incomplete. This section, work-order item 17, the reviewed row and the
   counts are now recorded, and G27.15 names lesson 12.2.

The audit also noted that the M12.L1 commit includes the source-count tests. I treat
`apps/web/src/content/sources.test.ts` and the source-card count in `tests/e2e/smoke.spec.ts` as
source changes; the commit is not amended.

The scratch run used TypeScript 7.0.2 and Node.js 24.22.1. `tsc --noEmit` exited 0, `tsc` exited
0, and `node --test test/units.test.js` produced eleven passing tests. Without the directives, the
three new lines produced TS2322 three times: `void` to `undefined`, `null` to `undefined`, and a
number returned from a literal `void` function. The whole fixture produced fifteen errors because
the M11 and 12.1 directives were also removed. `npm run validate:provenance` passed with 67
sources, 18 lessons, 84 references and 0 unused records.

The English and Spanish previews load with 14 steps, 3 practice items and 4 source references, no
warning and no horizontal overflow. Practice 3 opens and its answer contains the six-way
classification. The full 33-test Playwright suite passed on 2026-12-13: 33 passed (1.1m) with the
temporary Chromium library extraction. It includes the M12.L2 preview test and the 77-card source
count.

The four checks pass after the fixes: typecheck 0; test 0 (450 core, 69 web); validate:content 0
(30 editorial rows, 30 reviewed); build 0. `check:bank` and `check:counts` pass. The counts block
shows 67 sources, 84 references, 18 lessons, 30 reviewed rows, 23 reviewed and 68 planned concepts,
and 34 modules with no content. The inventory row is `reviewed` with
`reviewerType: "separate-agent"`, three passing review fields and four checks; the browser check is
`pass` (the 33-test suite). The reviewer is one agent, not a person, and shares this
conversation; the review is not human or blind. No Spanish certification is claimed.

## M13.L1 review (2026-12-14)

One separate agent audited lesson 13.1. It used `skills/categorical-pedagogy/SKILL.md` v1.0, the
editorial checklist, the two source records and the exact example steps. The scope was English,
Spanish, mathematical and TypeScript accuracy, provenance, the assessment item, the counts and the
review record. It found these material defects:

1. The CTFP record cited section 9.3, but the stored PDF states `eval` and the universal
   factorization in section 9.1. Section 9.3 names the exponential and counts finite function
   spaces. The manifest record, the lesson locator and adaptation note, the plan and
   `docs/PROVENANCE.md` now say 9.1.
2. IC15 named M14, but no section mentioned it. Section 3 now names M14, and the evidence says
   sections.0 and .2 connect M12, section 1 connects M13.L2, and section 3 adds M14.
3. `|A → Unit| = 1` called the unique map "the constant function" in every case. When `A` is
   `Never`, the unique map is the empty function. Both languages now say so.
4. IC05 said the lesson explains `0` and `1`. It uses the counts from M12. The evidence now says
   that.
5. The plan and the open item said the checks follow the review. They ran after the fixes, and the
   editorial row, this section and G27.15 record the result.

The audit also checked the 16 steps against the scratch files: the concatenation matches
`src/exponentials.ts`, `src/type-checks.ts` and `test/exponentials.test.js` byte for byte. The scratch run used TypeScript 7.0.2 and
Node.js 24.22.1. `tsc --noEmit` exited 0, `tsc` exited 0, and
`node --test test/exponentials.test.js` produced six passing tests. Without the directive, the
wrong return produced TS2322: Type 'string' is not assignable to type 'number'.

The cloud browser could not open the lesson: the `agent37.app` host asked for sign-in and the
`freebuff.site` host reported "Preview unavailable" or a missing page. No browser render,
screenshot or layout check was made. This review does not claim one.

The four checks pass after the fixes: typecheck 0; test 0 (450 core, 69 web); validate:content 0
(31 editorial rows, 31 reviewed); build 0. `check:bank` and `check:counts` pass. The counts block
shows 69 sources, 86 references, 19 lessons, 31 reviewed rows, 24 reviewed and 67 planned concepts,
and 33 modules with no content. The inventory row is `reviewed` with
`reviewerType: "separate-agent"`, three passing review fields and three checks. The reviewer is one
agent, not a person, and shares this conversation; the review is not human or blind. No Spanish
certification is claimed.

## M13.L2 review (2026-12-14)

One separate agent audited lesson 13.2. It used `skills/categorical-pedagogy/SKILL.md` v1.0, the
editorial checklist, the two source records and the exact example steps. The scope was English,
Spanish, mathematical and TypeScript accuracy, provenance, the assessment item, the counts and the
review record. It found these material defects:

1. IC05 said the lesson explains the product and the exponential. It uses `A × B` and `C^B` from
   lesson 13.1; the evidence now says that.
2. The Spanish example note said "Los cuatro pasos de prueba" where the example has six. Both
   languages now say six.
3. The Spanish section 4 said "las dos aplicaciones parciales". One partial-application rule is
   tested on two salaries; both languages now say that.

The audit checked the 16 steps against the scratch files: the concatenation matches
`src/currying.ts`, `src/type-checks.ts` and `test/currying.test.js` byte for byte. The scratch run
used TypeScript 7.0.2 and Node.js 24.22.1. `tsc --noEmit` exited 0, `tsc` exited 0, and
`node --test test/currying.test.js` produced six passing tests. Without the directive, the salary
line produced TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

The currying locator was checked against the stored PDF. Section 9.2 states the one-to-one
correspondence between functions of two variables and functions of one variable returning
functions, and names the curried and uncurried versions. The manifest excerpt matches the page.

The bilingual preview test is in `tests/e2e/smoke.spec.ts`. On 2026-12-14 all 34 tests passed here
(34 passed, 1.6m) with Chromium 160.0.8195.19 and the Ubuntu noble libraries extracted into a
temporary prefix. The run includes the M13.L2 test and the 80-card source count. The test checks
the rendered DOM, the source cards and horizontal overflow in both languages; no screenshot was
taken.

The four checks pass after the fixes: typecheck 0; test 0 (450 core, 69 web); validate:content 0
(32 editorial rows, 32 reviewed); build 0. `check:bank` and `check:counts` pass. The counts block
shows 70 sources, 88 references, 20 lessons, 32 reviewed rows, 25 reviewed and 66 planned concepts,
and 33 modules with no content. The inventory row is `reviewed` with
`reviewerType: "separate-agent"`, three passing review fields and three checks. The reviewer is one
agent, not a person, and shares this conversation; the review is not human or blind. No Spanish
certification is claimed.

## M14.L1 review (2026-12-14)

One separate agent audited lesson 14.1. It used `skills/categorical-pedagogy/SKILL.md` v1.0, the
editorial checklist, the three source records and the exact example steps. The scope was English,
Spanish, mathematical and TypeScript accuracy, provenance, the assessment item, the counts and the
review record. It found three material defects:

1. The cumulative `src/type-checks.ts` already imports `curry` from `./currying.js`. The new import
   copied it, so following the lesson gave TS2300 twice. `src/ccc.ts` now re-exports `curry` and
   `uncurry`, the type-check block keeps the M13 import, and its names use the `ccc` prefix. The
   scratch now holds the M13 currying module and the cumulative block.
2. The second test said "eval then curry" but did curry then eval. It is now "partial application
   then eval keeps the band".
3. IC15 said section 1 connected M13, but no section named it. Section 1 now names lesson 13.2.

The audit also checked the 14 steps against the scratch files. The `src/ccc.ts` steps and the
`test/ccc.test.js` steps match byte for byte. The type-check steps match the M13-prefixed
cumulative file: the new import is first, the ccc block follows the existing import, and the M13
block is unchanged. The scratch run used TypeScript 7.0.2 and Node.js 24.22.1. `tsc --noEmit`
exited 0, `tsc` exited 0, and `node --test test/ccc.test.js` produced six passing tests. Without
the M14 directive, the salary line produced TS2345: Argument of type 'string' is not assignable
to parameter of type 'number'.

The audit loaded both previews. They show 14 steps, 3 practice items and 3 source references, with
one expected error, no warning and no horizontal overflow. No screenshot was taken.

The checks after the fixes: typecheck 0; test 0 (450 core, 69 web); build 0; the web lesson schema
check 0 (12 tests); `check:editorial` 0. `validate:content` and `check:counts` stay red on the
unused `SRC-CTFP-EXPONENTIAL-ALGEBRA` record and the stale generated block; `report:counts` writes
nothing until lesson 14.2 cites that record. The counts are 72 sources, 91 references, 21 lessons,
33 editorial rows (33 reviewed), 26 reviewed and 65 planned concepts, 32 modules without content,
82 source cards and 34 browser tests. The inventory row is `reviewed` with
`reviewerType: "separate-agent"`, three passing review fields and three checks. The reviewer is one
agent, not a person, and shares this conversation; the review is not human or blind. No Spanish
certification is claimed.

## M14.L2 review (2026-12-14)

One separate agent audited lesson 14.2 against the plan, the editorial checklist, the three source
records and the exact example steps. The scope was English, Spanish, mathematical and TypeScript
accuracy, provenance, the assessment items, the counts and the review record. It found these
material defects:

1. P1 said `curry` turns `(b: B, c: C) => A` into `(c: C) => (b: B) => A`. `curry` preserves the
   argument order; it turns the pair into `(b) => (c) => A`. The answer now names `toCurried` and
   `fromCurried`, says that `curry` preserves order, and says that the converters swap the pair to
   match `(A^B)^C`. The source was corrected: `toCurried` sends `f: B × C → A` to
   `c ↦ (b ↦ f(b, c))`, and `fromCurried` goes back.
2. The finite-count paragraph covered only four of the six identities. It now gives `|A × 1| = 2`,
   `|A + 0| = 2`, `|A^0| = 1`, `|A^1| = 2` and `|1^A| = 1` as well as the product, sum and
   exponential counts.
3. IC15 named the wrong sections. Section 0 now connects lesson 14.1, section 1 uses the M12
   identities and names lesson 13.2, and section 3 adds M15.
4. `fromProductFunction` was imported into the compile fixture but not used. The import is gone.
5. The forced 16-step example split declarations and tests in the middle. The example now has 18
   steps at logical boundaries; every step is at most 398 characters.
6. The `tsc --noEmit` comment said three TypeScript files; the cumulative project has four.
7. The current-state docs still said 34 browser tests. They now say 35 and record the full run.

The audit also checked the 18 steps against the scratch files. The four `src/isomorphisms.ts`
steps, the two compile-check steps, and the seven test steps match byte for byte. The scratch used
TypeScript 7.0.2 and Node.js 24.22.1. `tsc --noEmit` exited 0, `tsc` exited 0, and
`node --test test/ccc.test.js test/isomorphisms.test.js` produced 14 passing tests, 8 of them new.
Without the M14.L2 directive, the converter line produced TS2322: Type 'number' is not assignable
to type 'Plan'.

The preview browser loaded both languages. They show 18 steps, 3 practice items and 3 source
references, with one expected error, no warning and no horizontal overflow (`scrollWidth -
innerWidth = -10`). On 2026-12-15 the full 35-test Playwright suite passed here (35 passed,
1.7m) with a temporary Chromium library and font extraction, including the M14.L2 preview test
and the 82-card count. No test assertion changed.

The checks after the fixes: typecheck 0; test 0 (450 core, 69 web); build 0; the web lesson schema
check 0 (12 tests); `check:editorial` 0; `validate:provenance` 0 with 72 sources, 22 lessons, 94
references and 0 unused records. `report:counts` writes the block after the row changes to
`reviewed`. The counts are 72 sources, 94 references, 22 lessons, 34 editorial rows (34 reviewed),
27 reviewed and 64 planned concepts, 32 modules without content, 82 source cards and 35 browser
tests. The inventory row is `reviewed` with `reviewerType: "separate-agent"`, three passing review
fields and four checks. The reviewer is one agent, not a person, and shares this conversation;
the review is not human or blind. No Spanish certification is claimed.

## Module 15 review (2026-12-20)

M15.L1 (structural typing and assignability) and M15.L2 (inference, contextual typing and
narrowing) are written in both languages with three objectives, four sections, 16 and 22 example
steps, three practice items each, six and seven scratch tests, and six source references. New
source records SRC-TS-COMPATIBILITY and SRC-TS-INFERENCE have stored snapshots from Microsoft's
TypeScript 7.0.2 documentation. SRC-TS-OBJECT-TYPES, SRC-TS-NARROWING, SRC-TS-LITERAL-TYPES and
SRC-TS-SATISFIES were already stored and are now cited by M15. C-STRUCTURAL-TYPING and
C-INFERENCE-NARROWING moved from planned to reviewed.

A separate agent reviewed the two drafts against the pedagogy skill, the schema, the manifest
records and the scratch lab. It is one agent, shares this conversation, and is not a human or blind
reviewer. Its findings were fixed:

1. L1 section 0 said extra members are allowed in an argument. A fresh object literal passed as an
   argument receives the excess property check, so the rule now names variables or other typed
   expressions and adds the literal-argument case.
2. L1 attributed excess property checking to Type Compatibility and named mutable array covariance,
   which the snapshot does not cover. The attribution is now Object Types, the supported claims
   name excess property checks and function parameter bivariance, and the unsoundness sentence uses
   parameter bivariance from Type Compatibility.
3. L1 section 3 listed four facts after saying five, and note 3 counted four directives and two
   TS2322 errors. It now says four facts, three marked lines and TS2353, TS2741 and TS2322 once
   each.
4. L2 used `as const`, `satisfies` and `(typeof planNames)[number]` without records, and described
   `unknown` without a record. The draft now cites Literal Types and satisfies, uses an explicit
   `Plan` literal union, and replaces the `unknown` predicate with `PaymentInput`, an `in` check and
   `typeof`.
5. L2 notes and step comments named the wrong step counts after the earlier step split, and two IC
   evidence strings named the wrong sections. The comments, counts, IC01, IC05, IC15 and IC16 now
   match the steps and sections.
6. L2 section 1 described a hypothetical property on a string-literal union, which has no distinct
   members. The sentence is removed. The Spanish practice 3 question and both answers now use the
   `PaymentInput` wording.

The seven-step, five-step and four-step reconstructions were checked against `/tmp/m15-lab` after
the fixes: the JSON step bytes rebuild `src/structural.ts`, `src/inference.ts`, the combined
`src/type-checks.ts` (imports first, then the checks) and both test files byte for byte. With
TypeScript 7.0.2 and Node.js 24.22.1, `tsc --noEmit` exited 0, `tsc` exited 0, and
`node --test test/structural.test.js test/inference.test.js` passed 13 tests (6 structural and 7
new); `node --test test/structural.test.js` passed 6. Without the directives, the three L1 lines
gave TS2353 at line 43, TS2741 at line 47 and TS2322 at line 52; the three L2 lines gave TS2322 at
lines 75 and 78 and TS2345 at line 81.

The checks after the fixes: `npm run validate:provenance` passed with 74 sources, 24 lessons, 100
references and 0 unused records; `npm run validate:content` and `npm run check:editorial` passed;
`npm run check:counts` passed after `report:counts`. The counts are 74 sources, 100 references, 24
lessons, 36 editorial rows (36 reviewed), 29 reviewed and 62 planned concepts, 31 modules without
content, 48 document groups and 84 source cards derived from the manifest. The two M15 inventory rows are `reviewed` with
`reviewerType: "separate-agent"` and three passing review fields. The browser preview for M15 and
the browser suite were not rerun in this pass; the smoke test source-card expectation changed from
82 to 84 without a browser run. The smoke dashboard scenario that expected M15 to be empty now
checks the M15.L1 continuation and the fallback to M01.L2 after both M15 lessons; that browser
scenario was not run in this pass. `concepts.json` keeps its compact formatting so only the two
M15 entries change. No human editor or translator reviewed these lessons, and no Spanish
certification is claimed.

## Module 16 review (2026-12-20)

M16.L1 (Union and intersection types) and M16.L2 (Interfaces, type aliases and declaration
merging) were written in both languages with 20 example steps each and three practice items each.
M16.L1 cites `SRC-TS-UNIONS` and `SRC-TS-INTERSECTIONS`; M16.L2 cites `SRC-TS-INTERFACES`,
`SRC-TS-TYPE-ALIASES` and `SRC-TS-DECLARATION-MERGING`. The Everyday Types snapshot is fresh; the
TypeScript 1.6 and Declaration Merging snapshots are new. The manifest lists 79 sources, and
`concepts.json` moves `C-UNIONS-INTERSECTIONS` and `C-INTERFACES-ALIASES` to reviewed with their
practice assessment items while preserving its compact formatting.

A separate agent reviewed both lessons against the source records and snapshots and found no P0
or P1 issues. Its P2 and P3 findings were fixed before the editorial rows became reviewed:
1. L1 IC15 evidence named section 1 for lesson 15.2; section 0 connects lessons 10, 11 and 15.2,
   sections 1 to 3 connect lesson 16.2, and section 3 adds M17. L2 IC15 evidence claimed section 2
   connected lesson 16.1; section 2.0 now names the unions and intersections of lesson 16.1.
2. L2 section 0.2 referred to a missing example. It now describes a `PensionCase` parameter and
   removes the repeated sentences. Section 2.2 now says an interface used by name keeps its
   original form in error messages, matching the snapshot.
3. Erasure claims not covered by the cited snapshots were replaced by lab observations in L1
   section 0.2, L1 section 3.1, L1 note 4, L2 section 0.0, L2 section 3.1 and L2 note 4.
   L1 section 1.1 no longer makes an unchecked boolean claim, and Spanish practice 3 says the
   analogy is imperfect, not flexible.

The 20-step lessons were rebuilt cumulatively from the JSON step bytes with M15 into
`/tmp/m16-lab`. The JSON bytes rebuild `src/structural.ts`, `src/inference.ts`, `src/unions.ts`,
`src/interfaces.ts`, the combined `src/type-checks.ts` (imports first, then checks) and all four
test files byte for byte. With TypeScript 7.0.2 and Node.js 24.22.1, `tsc --noEmit` exited 0,
`tsc` exited 0, `node --test` passed all four files with 25 tests (13 earlier, 6 unions and 6
interfaces), `test/unions.test.js` passed 6 and `test/interfaces.test.js` passed 6. Without the
directives, L1 gave TS2339 once and TS2322 twice; L2 gave TS2300 twice, TS2741 twice and TS2717
once (14 errors cumulative), matching the notes.

A follow-up audit fixed the IC11 evidence strings to match the lab-observation wording, changed
L2 section 1.0 from copying to including base members, tightened L2 section 0.2, corrected the
OI-049-PLAN record count, and updated stale M15/M16 status text in `CURRENT-STATE.md`,
`GRADING.md`, `REQUIREMENTS.md`, `ACCEPTANCE-GATES.md`, `CONTENT-SCHEMA.md` and
`PROVENANCE.md`.

The checks after the fixes: `npm run validate:provenance` passed with 79 sources, 26 lessons, 105
references and 0 unused records; `npm run validate:content`, `npm run check:editorial`,
`npm run check:counts`, `npm run typecheck`, `npm test`, `npm run build` and
`npm run build:offline` passed. The counts are 79 sources, 10 licences, 105 references, 26 lessons,
38 editorial rows (38 reviewed), 31 reviewed and 60 planned concepts, 30 modules without content,
50 document groups and 89 source cards derived from the manifest. Both M16 inventory rows are
`reviewed` with `reviewerType: "separate-agent"` and three passing review fields. The preview
browser for M16 and the browser suite were not rerun in this pass; the smoke test source-card
expectation changed from 84 to 89 without a browser run, and the existing M15 dashboard fallback
scenario was not changed. No human editor or translator reviewed these lessons, and no Spanish
certification is claimed.

## Modules 05–07 and 17–43 review (2026-12-20)

All 30 module pairs now have two authored lessons in English and Spanish: 60 new lessons and 86
total across the 43 modules (module 08 has lesson 8.1 only). Each new lesson has three objectives,
four sections, three practice items and six tests. M05 to M07 cover JavaScript runtime semantics;
M17 to M43 cover generics, type-level programming, category theory, requirements, effects,
architecture and packaging. Every new lesson cites a manifest record with a stored snapshot and
is a pending `EX-003` and `EX-004` draft. The new sources add 165 records (244 total) from the
existing publishers and ten licences, for 316 references in lessons. All 60 new concepts are
reviewed with a practice P3 item (91 reviewed, 0 planned).

Six separate reviewer agents, each owning five module pairs, read the skill and its six references
and checked the lessons against the manifest, stored snapshots and rebuilt labs. They fixed wording,
source-claim limits, instructional-contract evidence, Spanish parity, practice accuracy and step
comments; no reviewer changed code steps. Central review then clarified the M32 and M33
compile-only-check comments so they name `src/type-checks.ts` explicitly, and corrected M43.L1 so
`fp-ts` and `effect` are placeholder labels in fictional records and not unsupported claims about
external libraries.

All 30 module labs were rebuilt cumulatively from the current lesson step bytes on the M15 and M16
baseline. With TypeScript 7.0.2 and Node.js 24.22.1, every module passes `tsc --noEmit` 0, `tsc` 0,
6 tests in L1 and 12 cumulative tests in L2. Without the `@ts-expect-error` lines, the per-lesson
diagnostic deltas match the recorded expectations for every module. The preview browser and the
browser suite were not rerun in this pass; the smoke test source-card expectation changed from 89
to 254 without a browser run.

The final checks pass: `npm run validate:provenance` reports 244 sources, 86 lessons, 316
references and 0 unused sources; `npm run validate:content`, `npm run check:editorial`,
`npm run check:counts`, `npm run typecheck`, `npm test`, `npm run build` and
`npm run build:offline` pass. The counts are 244 sources, 10 licences, 138 snapshot files
(127 source snapshots), 316 references, 86 lessons, 98 editorial rows (98 reviewed), 91 reviewed
and 0 planned concepts, 0 modules without content, 109 document groups and 254 source cards
derived from the manifest. All 60 new inventory rows are `reviewed` with
`reviewerType: "separate-agent"` and three passing review fields. No human editor or translator
reviewed these lessons, and no Spanish certification is claimed.

## M08.L2 review (2026-12-20)

Lesson 8.2 ("Laws and tests" / "Leyes y pruebas") is the last missing lesson: both languages,
three objectives, four sections, 19 example steps, three practice items and six references to
existing source records. C-FUNCTION-COMPOSITION and C-IDENTITY-LAW are reused, so the concept
registry stays at 91 reviewed and 0 planned concepts. The manifest, snapshots and 254 source
cards do not change.

A first separate-agent review failed semantic review and found seven material defects: the two
identity test labels were swapped; P3 wrongly said a test with `2` would fail when
`assert.equal(NaN, NaN)` passes and only an added expected-value check fails; P2 described both
diagnostics as from a mismatched string function; IC08 and IC15 named evidence not in the text;
the category identity-arrow pattern had no direct cited record; and note 5 claimed member records
where the lesson has sample amounts. The author added the existing record
SRC-CTFP-KLEISLI-MONAD-M26 (section 20.1 The Kleisli Category) for the associative composition
and identity-arrow pattern without adding a source record, fixed all text and evidence, and
clarified the number types, dollars, commutativity wording and IC10. The re-review passed
semantic, prose and parity review with no material defect.

The lesson lab was rebuilt from its step bytes on the M15+M16 baseline with TypeScript 7.0.2 and
Node.js 24.22.1: `tsc --noEmit` exited 0, `tsc` exited 0, and
`node --test test/composition.test.js test/composition-laws.test.js` passed 12 tests (6 lesson
8.1 checks and 6 law checks). Without the two `@ts-expect-error` lines, the delta over the
baseline is TS2322 once and TS2345 once. The dev-only lesson harness
`apps/web/lesson-harness.html` renders the real `LessonBody`: focused Chromium checks passed for
all 61 new lessons in both languages, the 254-card Sources panel in both languages, and the
locked M08.L1 and M08.L2 previews. The full 64-test suite passed in Firefox (64 passed, 34.8m, exit 0) and Chromium (64 passed,
49.4m, exit 0) on 2026-12-20, and after timeout-only edits in `tests/e2e/smoke.spec.ts` (no
assertion changed) in Chromium (64 passed, 39.2m, exit 0) and WebKit (64 passed, 50.6m, exit 0)
on 2026-12-21. The row in
`docs/editorial-inventory.json` is reviewed with `reviewerType: "separate-agent"`. This is agent
review, not human review or Spanish certification.

## Open

- Most practice items are outside the verified exercise bank, only M13 and M14 have reviewed assessments, and no human editorial or Spanish review has run: OI-003, OI-026, OI-049.
