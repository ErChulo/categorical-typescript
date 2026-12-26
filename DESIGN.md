# Design

<!-- impeccable:design-schema 1 -->

The visual world is the TypeScript documentation surface: a blue header over white paper,
hairline rules, plain text columns, and monospace for code. Flat. No shadows, no gradients, no
decorative cards. The reference is `typescriptlang.org`, measured on 2026-12-10.

## Tokens

Light theme (`:root[data-theme='light']`)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#ffffff` | page ground |
| `--bg-soft` | `#f2f2f2` | raised strip, rail hover |
| `--bg-subtle` | `#faf9f8` | quiet note |
| `--border` | `#d8d8d8` | every rule |
| `--border-strong` | `#c4c4c4` | table head, quiet edge |
| `--control-edge` | `#8f8f8f` | edge of a small control (3:1 on white) |
| `--text` | `#1a1a1a` | body |
| `--muted` | `#5c5c5c` | secondary text |
| `--accent` | `#3178c6` | header field, primary button |
| `--accent-strong` | `#235a97` | links, hover |
| `--accent-soft` | `#e6f2fb` | selection, pressed state |
| `--accent-contrast` | `#ffffff` | text on blue |
| `--header-bg` | `#3178c6` | top bar |
| `--ok` / `--warn` / `--danger` | `#1f6b3d` / `#8a4b00` / `#c63131` | status |
| `--money` | `#946200` | an amount of money in a figure or a chart |
| `--code-bg` / `--code-border` | `#f7f7f7` / `#d8d8d8` | code block |
| `--button-bg` / `--button-bg-hover` | `#3178c6` / `#235a97` | primary button in both themes |

Dark theme (`:root[data-theme='dark']`)

| Token | Value |
|---|---|
| `--bg` | `#1e1e1e` |
| `--bg-soft` | `#262626` |
| `--border` | `#3e3e3e` |
| `--control-edge` | `#8a8a8a` |
| `--text` | `#f0f0f0` |
| `--muted` | `#b8b8b8` |
| `--accent` | `#719af4` |
| `--money` | `#e3b341` |
| `--header-bg` | `#235a97` |
| `--code-bg` | `#262626` |

Type

- Body: `'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif`.
- Code: `'Cascadia Mono', 'Cascadia Code', Consolas, Menlo, Monaco, monospace`.
- h1: `clamp(2rem, 3.4vw, 3rem)`, weight 300. h2: `1.6rem`, weight 400. h3: `1.15rem`, weight 600.
- Body 1rem / 1.65. Measure `60ch` (`--measure`): most lines have fewer than 80 characters,
  because `ch` is the width of a digit and most letters are narrower.

- Below a heading there are four sizes: `--fs-xs` 0.75rem (labels), `--fs-sm` 0.875rem (notes,
  metadata, code), `--fs-md` 0.95rem (controls, tables) and `--fs-lg` 1.1rem (lead, row titles).
  Nothing on a page is smaller than `--fs-xs`, except an index in a formula.

Space and shape

- Rhythm: multiples of 0.25rem; section breaks use a 1px rule, not a box. Inside a lesson the
  gap between blocks is 1.75rem, and every section heading carries the same rule above it.
- Radius `2px` (`--radius`). No shadow anywhere.
- Container `60rem`, and `112rem` for a page with a lesson; page padding `1.5rem`, `1rem` below 720px.

## Layout

- One blue header, 3.5rem tall, holds the mark, the wordmark, seven nav links, the language
  switch and the theme switch. The theme switch shows the theme on the screen; the third choice,
  "System", is in Settings. Below 1000px the links move into a drawer that exists only
  while open.
- The chapter page is a two-column docs page: a 15rem lesson rail (the only lesson index) and
  a text column. The rail becomes a horizontal strip below 1000px.
- Below 1000px one sticky line under the header names the section at the reading line and opens the
  section list. Wide pages mark the same section in the rail.
- On a touch screen each control is 2.75rem tall.
- The curriculum starts with one line of links to its phases. A phone shows their letters only. Only the next module has a filled
  button; the others are ghost buttons.
- One search field is above the phases of the curriculum. Its results are plain rows: the text, its kind
  and its lesson. It has no overlay and no shortcut key.
- The assessment page shows the questions first. The self-check criteria appear only with a result,
  because they say what a good answer contains.
- "Check my answers" puts one box under each question: the ok edge for a right answer, the warn edge for
  a hint. The box goes away when the learner changes the answer. The danger edge is not for an answer.
- "Finish" appears next to it with 8 right answers. Nothing is stored before that.
- When the page cannot judge an answer, one button opens the expected answer and two buttons let the
  learner decide.
- A result has one heading. After a pass, the card holds the path and the next module.
- A checklist never says "Met" about work that nobody did.
- The sources page shows one closed row for each document. The first document is open. A link to a
  record opens its document.
- At 600px and below, each glossary row is one block. No table column can leave the screen.
- Every other page is one column with a `page-head` rule under the title.
- A footer line closes every page: application, curriculum and target TypeScript versions, in
  0.875rem muted mono. It is one line, never a panel.

## Components

- Button: blue fill, white text, 2.5rem minimum height, 2px radius. Ghost: white with a
  `--border-strong` edge. Danger: `--danger`.
- Status badge: a 0.5rem square dot and a word, never a pill and never colour alone.
- Tag: 1px hairline box, 0.75rem text.
- Lesson: `<details>` with a hairline summary row. The title is the heading, set at 1.85rem; the
  id and position sit in one quiet line under it; a triangle toggle sits at the right. Completion
  is stated in the rail and at the end of the lesson, not in the header. Completed lessons start
  closed. Every section heading carries a 1px rule above it with the full column width, so the prose column keeps the
  same rhythm as the worked example.
- Code block: `--code-bg`, 1px `--code-border`, mono at 0.85rem, horizontal scroll inside
  the block.
- Worked example: one row per step, a 1px rule between rows. The first line has the muted step
  number, the caption and a small `Copy` control, so the code has the full width. A command has its
  explanation in a 21rem column at its right. A file has its explanation above the code. The two
  columns stack below 900px. It keeps the hairline rhythm and never becomes a card.
- Lesson rail: it lists only written lessons. The open lesson also lists its parts on a wide page. The lesson at the reading line carries
  `aria-current` and the 3px accent edge, in both layouts. One muted line at the foot states the
  progress ("1 of 2 lessons complete").
- Lesson figure: `DiagramFigure` draws a diagram document as plain SVG. Objects are white boxes with
  a 1px edge and a 2px radius. Path 1 is a solid blue line and path 2 is a dashed
  text-colour line, and a legend names both, so colour is never the only signal. With two equations,
  a path in the legend selects its equation. A square that fails has no equation: it shows the two
  values with `≠` in `--danger`. A muted line gives the unit of the numbers. The caption and one question are at the right, and below the
  figure on a narrow page. A figure turns its columns into rows when it does not fit, and
  then breaks its labels at 12px. It never becomes smaller than that.
  When the column has room, a figure grows up to 1.5 times, but not above 420px high.
- Pension chart: `PensionChart` draws a line of service, a step function or the pay of some months,
  at the measured width, so its text never scales. A slider has the same axis as the drawing, and
  its thumb stays below the point that it moves. The rule has the text colour, blue is the value that
  the learner moves, and `--money` fills an amount. One line below gives the result.
  A period with no salary has no box and says "no rate"; it never shows 0%.
  A schedule shows tasks on one line of time. Its limit is not a time, so it has buttons and no
  slider, and the blue line is the end of the last task.
  Two charts of the same years in one lesson share one value.
  Use one only when it shows a relation of the lesson: a limit in time, a step function, or a part of
  a whole. A lesson has at most three figures and charts.
- The answer changes the picture. After the correct answer, a figure can show the new values, the new
  words on an arrow and the two results. One action below the feedback brings the first drawing back.
- The two legend rows of a figure are buttons, and one muted line says so. Select a path, and the line
  of the other path becomes thin and grey, but stays above 3:1, and a dot moves along the arrows. The value of each box appears when
  the dot arrives.
- Shapes: when an idea has its own form, draw this form and not boxes with arrows. `ShapeChart` has
  nested boxes, an overlap, a staircase, a grid of cases, a window and two curves on one scale. Buttons
  select one item, blue marks it, and one line gives the result. The page calculates the picture and
  the line from the same numbers. Use arrows when the idea is a function or a law with two paths.
- Composition lab: the same boxes, path styles, unit line and money colour as a figure, with the name
  of each value above its box. `Next` and `Play` start the dot.
  The order is input, prediction, `Next` as the main button, then the other controls. Each path has
  its own line from the start: thin before its step and thick after it. The code uses the same
  tokens as a code block.
- Definition and law: one hairline row with the kind, the name, the formula on its own line and one
  plain sentence. It is a `dl`, never a card.
- Course path: the dashboard and a passed module show the eight phases as eight arrows, with a
  square between two arrows. Each arrow has its head at the next square and its label below its centre. The sentence below gives the composite, such as `B ∘ A`, and what you
  can do now. A gap stops the composite. It has no reward symbol.
- Page name: the browser tab shows the heading of the page and then the course name. An address that
  names nothing gets a heading that says what is missing, not a code.
- Lesson recap: a completed lesson ends with "You can now", its objectives, and the lessons of the
  module as arrows. When the learner marks the lesson, its arrow grows one time to the next square.
- Formula: `.inline-math`, a serif face with real superscripts. Code stays in mono. A learner can
  see which one is a law and which one is a program.
  A formula of 20 characters or fewer never breaks across two lines.
- Number: up to six digits have no separator, as in the code and in an answer. From a million, a
  space separates each group of three digits.
- Prerequisite: its id, its title and a link to its page. An id alone is not sufficient.
- Home: the course name, the subtitle and the next lesson. Before the first lesson, one commuting
  square shows the method of the course.
- Rule: the quoted business rule has a full 1px hairline and `--bg-subtle`.
- What each check shows: one hairline row for the compiler, one for the tests, one for the
  proof, one for a limit. The lesson data gives the kind.
- File caption: the file name and its part ("Test", "Simple solution") above each worked file, with "Save as". A line
  of code never wraps in the worked example; the block scrolls.
- Practice: each answer is a `<details>` whose summary is a disclosure, marked with the same
  CSS triangle as the lesson toggle. It is never a bare link.
- Note: one muted line above the example rows, never a box.
- Version panel: a `settings-section` with a status label, a `facts` grid of eight values and one
  line of links. The status is a bordered word in `--ok`, `--warn` or `--danger`; the word carries
  the meaning, so colour is never the only signal.
- Header: it wraps instead of clipping when the text gets large. The controls go down to
  0.8rem type and 0.5rem side padding below 420px so that Spanish fits at 320px. Every pinned
  offset (anchor scroll, the rail, the drawer) uses `--header-h`, which layout sets from the
  measured bar height.
- Focus ring: 2px accent on paper, 2px white on the blue field, because blue on blue is
  invisible. Inside a clipping frame (the segmented switch, the drawer) the ring moves inward
  with `outline-offset: -3px`; a pressed segment switches it to the dark blue.

## Motion

Only the learner starts motion. In a figure or a lab, a value can move along a path after the
learner selects a control, and the motion shows one relation, such as a composition. One arrow takes
600ms, and the dot waits 250ms at a box. Nothing moves when a page opens or scrolls: no entrance
animation, no loop and no reward effect. The arrow of a lesson grows because the learner completed
it, and it shows one relation: the lesson composes with the path. With reduced motion, the figure shows each step as a static
state, and the learner can reach the same result.

## Voice

- A patient tutor speaks to one learner (ADR 0031). Start with a problem that the learner knows, give the
  idea in everyday words with a small example, and only then give its technical name.
- Join the sentences with "because", "so" and "but". Say what usually confuses people.
- A button and a message stay short. The rules are in
  `skills/categorical-pedagogy/references/writing-rules.md`.
- Each lesson opens with a different situation or question. Then the quoted rule follows, with the
  label "The rule (fictional)".
- Do not show internal codes, such as an ADR or an open-item number, on a page.

## Rules

- Blue is a field, not a sprinkle: the top bar is the only fully blue surface.
- In a figure or a chart, blue is path 1 or the value that the learner moves. `--money` is an amount
  of money and nothing else. A unit or a legend always names it in words.
- No kicker or eyebrow above a heading. Metadata sits after the heading, never above it.
- No cards for page structure. Rules, lists and tables carry the hierarchy.
- No coloured left border above 1px except the active lesson in the rail, which is the
  reference's own convention.
- No page may scroll sideways at 320px. Spanish must not clip at 320px, 390px or at 200%
  zoom. A focused control must never lose its ring to a clipping parent or to the page edge.
  Both themes must meet 4.5:1 for body text and 3:1 for large text.
