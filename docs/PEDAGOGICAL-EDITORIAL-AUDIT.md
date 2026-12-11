# Pedagogical editorial audit

AMD-014 (G34). This file records the editorial pass over the learner-facing material that exists in
this tree. It is evidence for a same-agent review. It is not evidence of human review.

Baseline inspected on 2026-12-11: lessons `M01.L1`, `M01.L2` and `M08.L1`; the eight glossary terms;
the English and Spanish interface dictionaries; the Excel track; the composition visual caption.

## Scope and method

- The pass used `skills/categorical-pedagogy/SKILL.md` v1.0 and its six reference files.
- Each lesson was read for the semantic contract first, then the English prose, then the Spanish
  prose, then both languages side by side.
- Content ids, concepts, prerequisites, commands, example code, practice answers and grading strings
  were kept. No source claim was added.
- Reviewer: the same agent that prepared the earlier draft. That is a second pass, not an
  independent review. `docs/OPEN-ITEMS.md` OI-048 records the missing independent review.

## Coverage

| Kind | Items | Reviewed | Evidence |
|---|---|---|---|
| Lesson | 3 (M01.L1, M01.L2, M08.L1) | 3 | `apps/web/src/content/lessons/*.json`, this file |
| Glossary | 8 terms | 0 | `apps/web/src/pages/GlossaryPage.tsx` |
| Interface text | 2 dictionaries | 0 | `apps/web/src/i18n/en.ts`, `es.ts` |
| Excel track | 1 | 0 | `apps/web/src/pages/ExcelPage.tsx` |
| Visual caption | 1 | 0 | `apps/web/src/components/CompositionLab.tsx` |

`docs/editorial-inventory.json` holds one row per item. `npm run check:editorial` fails when a
lesson has no row, a row is malformed, or a reviewed row claims a pass without evidence. The check
does not judge prose.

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

## Findings

- M01.L1 and M01.L2 had IC01 (engineering need) at `planned`. Each lesson now opens with a concrete
  job and the failure the lesson prevents, so IC01 is `present` with the section as evidence.
- M08.L1 recorded IC01 evidence at `sections.0`, but the pension calculation is in `sections.2`. The
  evidence string is corrected; the status was already `present`.
- No mathematical or code defect was found. The associativity symbol collision is a prose defect and
  is recorded here rather than in the requirements log.
- No id, answer, command, grading string or progress field changed, so no migration is needed.

## Verification

Run on 2026-12-11 from the repository root:

| Command | Exit code | Result |
|---|---|---|
| `npx vitest run --root apps/web src/content/content.test.ts` | 0 | 12 tests |
| `npx tsc -p apps/web/tsconfig.json --noEmit` | 0 | no output |
| `npm run check:editorial` | 0 | 15 entries, 3 reviewed, 12 not reviewed |
| `npm run validate:content` | 0 | content schema, editorial inventory, curriculum graph |
| `npm run typecheck` | 0 | no output |
| `npm test` | 0 | 431 core in 26 files, 68 web in 10 files |
| `npm run build` | 0 | provenance, version and the host bundle |

## Open

- Independent or human review of the three lessons: OI-048.
- Glossary, interface text, Excel track and visual caption: rows exist, review has not run.
- 40 of 43 modules have no content and no editorial row: OI-049.
