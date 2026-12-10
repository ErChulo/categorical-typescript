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
| `--border-strong` | `#c4c4c4` | control edge, table head |
| `--text` | `#1a1a1a` | body |
| `--muted` | `#5c5c5c` | secondary text |
| `--accent` | `#3178c6` | header field, primary button |
| `--accent-strong` | `#235a97` | links, hover |
| `--accent-soft` | `#e6f2fb` | selection, pressed state |
| `--accent-contrast` | `#ffffff` | text on blue |
| `--header-bg` | `#3178c6` | top bar |
| `--ok` / `--warn` / `--danger` | `#1f6b3d` / `#8a4b00` / `#c63131` | status |
| `--code-bg` / `--code-border` | `#f7f7f7` / `#d8d8d8` | code block |
| `--button-bg` / `--button-bg-hover` | `#3178c6` / `#235a97` | primary button in both themes |

Dark theme (`:root[data-theme='dark']`)

| Token | Value |
|---|---|
| `--bg` | `#1e1e1e` |
| `--bg-soft` | `#262626` |
| `--border` | `#3e3e3e` |
| `--text` | `#f0f0f0` |
| `--muted` | `#b8b8b8` |
| `--accent` | `#719af4` |
| `--header-bg` | `#235a97` |
| `--code-bg` | `#262626` |

Type

- Body: `'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif`.
- Code: `'Cascadia Mono', 'Cascadia Code', Consolas, Menlo, Monaco, monospace`.
- h1: `clamp(2rem, 3.4vw, 3rem)`, weight 300. h2: `1.6rem`, weight 400. h3: `1.15rem`, weight 600.
- Body 1rem / 1.65. Measure `70ch` (`--measure`).

Space and shape

- Rhythm: multiples of 0.25rem; section breaks use a 1px rule, not a box.
- Radius `2px` (`--radius`). No shadow anywhere.
- Container `75rem`; page padding `1.5rem`, `1rem` below 720px.

## Layout

- One blue header, 3.5rem tall, holds the mark, the wordmark, five nav links, the language
  switch and the theme switch. Below 1000px the links move into a drawer that exists only
  while open.
- The chapter page is a two-column docs page: a 15rem lesson rail (the only lesson index) and
  a text column. The rail becomes a horizontal strip below 1000px.
- Every other page is one column with a `page-head` rule under the title.

## Components

- Button: blue fill, white text, 2.5rem minimum height, 2px radius. Ghost: white with a
  `--border-strong` edge. Danger: `--danger`.
- Status badge: a 0.5rem square dot and a word, never a pill and never colour alone.
- Tag: 1px hairline box, 0.75rem text.
- Lesson: `<details>` with a hairline summary row. The title is the heading, set at 1.85rem; the
  id and position sit in one quiet line under it; a triangle toggle sits at the right. Completion
  is stated in the rail and at the end of the lesson, not in the header. Completed lessons start
  closed.
- Code block: `--code-bg`, 1px `--code-border`, mono at 0.85rem, horizontal scroll inside
  the block.
- Worked example: one row per command, a 1px rule between rows. The command sits in a mono
  left column with a muted number and a small `Copy` control at that column's right edge; its
  explanation sits in a 21rem annotation column on the right. The two columns stack below
  900px. This is the page's teaching engine, so it keeps the hairline rhythm and never becomes a
  card.
- Lesson rail: it lists only written lessons. The lesson at the reading line carries
  `aria-current` and the 3px accent edge. Unwritten lessons collapse into one muted line
  ("4 more lessons planned"), never one row each.
- Note: one muted line above the example rows, never a box.

## Motion

None by default. Reduced motion is respected. No entrance animation.

## Rules

- Blue is a field, not a sprinkle: the top bar is the only fully blue surface.
- No kicker or eyebrow above a heading. Metadata sits after the heading, never above it.
- No cards for page structure. Rules, lists and tables carry the hierarchy.
- No coloured left border above 1px except the active lesson in the rail, which is the
  reference's own convention.
- Spanish must not clip at 390px. Both themes must meet 4.5:1 for body text and 3:1 for large
  text.
