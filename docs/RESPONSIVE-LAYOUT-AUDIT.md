# Responsive layout audit — AMD-010-R1

Date: 2026-12-11, updated 2026-12-15. Scope: G18 and G30 refinement, RL01 to RL16. This report
covers Increment 3 of the responsive work. It records only checks that ran and files that exist.

## Revision and environment

| Item | Value |
|---|---|
| Base commit | `e243879ccc630292afb072041c4ba720aa5b58ea` (tree `ff9e83e3b5a63aad32cd9902da92839f24c2ef32`) |
| Working tree | Increment 3 changes on top of the base commit: panel controls, saved layout, matrix tests, this report |
| Browser | Chromium, `@playwright/test` 1.66.0, headless |
| Host | Ubuntu container, Node 22.11.0 |
| Server | Built web app from `npm run build`, served by the Playwright web server |

The container has no browser system libraries. The run used Ubuntu noble libraries and fonts
extracted into `/tmp/chromium-root`, with `LD_LIBRARY_PATH` and `FONTCONFIG_FILE` set. That directory
is temporary and is not part of the repository. GitHub Actions installs the libraries with
`npx playwright install --with-deps chromium`, so CI needs no workaround.

## Method

`tests/e2e/responsive.spec.ts` holds the matrix. One test runs for each of 15 viewport sizes. Each
test loads eleven routes in English at the default theme, waits for `#main`, and fails when
`document.documentElement.scrollWidth - window.innerWidth` is more than 1 CSS pixel. Below 1000 px it
also checks that the menu button is visible; at 1000 px and above it checks that the top navigation is
visible.

Routes: dashboard, curriculum, chapter M01, preview M08.L1, preview M09.L2, Excel index, Excel XL04,
workbench, glossary, sources and settings.

| ID | Viewport (CSS px) | Name | Result |
|---|---|---:|---|
| VP01 | 2560 × 1440 | Large desktop | PASS |
| VP02 | 1920 × 1080 | Desktop | PASS |
| VP03 | 1440 × 900 | Laptop | PASS |
| VP04 | 1366 × 768 | Laptop | PASS |
| VP05 | 1280 × 720 | Compact laptop | PASS |
| VP06 | 1180 × 820 | Tablet landscape | PASS |
| VP07 | 820 × 1180 | Tablet portrait | PASS |
| VP08 | 1024 × 768 | Tablet landscape | PASS |
| VP09 | 768 × 1024 | Tablet portrait | PASS |
| VP10 | 932 × 430 | Mobile landscape | PASS |
| VP11 | 430 × 932 | Mobile portrait | PASS |
| VP12 | 844 × 390 | Mobile landscape | PASS |
| VP13 | 390 × 844 | Mobile portrait | PASS |
| VP14 | 568 × 320 | Small mobile landscape | PASS |
| VP15 | 320 × 568 | Small mobile portrait | PASS |

Two more tests cover language and theme at 1920, 1024 and 390 px, and an orientation change. Two
more cover the panel controls and the panel resize, so the file has 19 tests. The smoke file now
holds 22 tests in `tests/e2e/smoke.spec.ts`, for 41 in total. The preview routes in the matrix and
panel tests seed unlocked prerequisite chains in the localStorage mirror; M13 previews need no seed because M13 is the reviewed pilot entry.

Command:

```
export LD_LIBRARY_PATH=$(find /tmp/chromium-root -name '*.so*' -printf '%h\n' | sort -u | tr '\n' ':')
export FONTCONFIG_FILE=/tmp/fonts.conf
npx playwright test --reporter=line
```

Result (2026-12-11): `29 passed (1.4m)`, exit 0.

Update 2026-12-13: the suite had 33 tests and the matrix has ten routes. The M09.L2 matrix route
and the M10.L2, M11.L2 and M12.L2 smoke tests were added. The 32 tests passed on Chromium 160.0.8195.19 with Node 24.22.1, using the same temporary
library extraction, before the M12.L2 test. On 2026-12-13 the 33 tests passed (33 passed, 1.1m) with the same extraction, including the M12.L2 preview test and the 77-card source count. The 29-test result above is the earlier run. Update 2026-12-14: the file defines 34 tests after the M13.L2 preview test, and the source count is 80 cards. On 2026-12-14 the 34 tests passed (34 passed, 1.6m) with the same extraction, including the M13.L2 preview test and the 80-card source count. The file now defines 35 tests after the M14.L2 preview test; on 2026-12-15 all 35 passed here (35 passed, 1.7m) with a temporary Chromium library and font extraction, including the M14.L2 preview and 82 cards. The M14 assessment test adds a 36th browser test; on 2026-12-15 all 36 passed here (36 passed, 1.1m) with the same extraction, including the exact-answer critical error and retry pass. The M13 assessment test adds a 37th browser test; on 2026-12-15 all 37 passed here (37 passed, 1.7m) with the same extraction, including the M13 and M14 exact-answer critical errors, retry passes and the M13 unlock of M14. The honesty-fix change adds three smoke tests (locked preview gate, exhausted-attempt reference answers and forged-import rejection); on 2026-12-15 all 40 passed here (40 passed, 2.1m) with the same temporary Chromium library and font extraction. The post-pass dashboard test raises the suite to 41; on 2026-12-15 all 41 passed here (41 passed, 1.9m) with the same temporary Chromium library and font extraction, including the M14 next card after an M13 pass.

### Failure found and fixed during this increment

The first matrix run failed at VP11, VP13 and VP15. Route `/en/excel/XL04` was 200 px wider than the
viewport at 320, 390 and 430 px. The cause was a grid item with automatic minimum width: the long
Office Script and formula blocks pushed the Excel column open. The fix adds `min-width: 0` to each
`.excel-columns` child and caps the code block and table wrapper at the column width. After the fix,
the three viewport tests passed, then the full suite passed.

## Measurements

These values come from the running built app in the browser attached to this chat.

| Check | Viewport | Value |
|---|---:|---|
| Lab width | 1920 | 1712 px |
| Lab width | 2560 | 1712 px (workspace cap) |
| Reading column | 1920 | about 685 px (68ch) |
| Composition stage | 1920 | 1065 px + 627 px, two columns |
| Expanded diagram | 1920 | 896 px (was about 640 px) |
| Focus overlay | 1920 | 1920 px wide, `role="dialog"`, body overflow hidden |
| Composition stage | 390 | one column, 348 px |
| Excel columns | 1920 | 916 px + 764 px |
| Excel code block | 390 | 348 px, local scroll |
| Resized panel minimum | 1920 | 288 px per panel, from the test |
| Page scroll width | 1920 | 1910 px |
| Page scroll width | 2560 | 2550 px |
| Page scroll width | 390 | 380 px |

## Panel controls and saved layout

The composition panel has three buttons: `Expand panel` / `Collapse panel`, `Focus mode` /
`Exit focus mode`, and `Restore default`.

- Expand keeps the panel in the page and makes the diagram wider. The choice is saved in
  `localStorage` under `ct.layout.v1` as `{"version":1,"expanded":true}`. Collapse, or Restore
  default, removes the key.
- The vertical separator between the diagram and the code resizes the two panels by pointer drag.
  Each panel keeps a minimum of 18rem (288 px). The separator has `role="separator"`, and the arrow
  keys move it by 3% (10% with Shift). Home and End go to the limits. The split is saved with the
  expand choice under `ct.layout.v1`.
- Below a 900 px container the handle is hidden and the panels stack. The current width clamps the
  split for display only, so a wide choice cannot make a panel smaller than 288 px. The stored split
  stays as the learner left it and returns when the screen is wide again.
- Focus makes the panel a full-screen dialog. It locks body scroll, moves focus to its own button,
  and closes on Escape or the same button. Focus is a session state and is not saved.
- Tab and Shift+Tab stay inside the dialog. The last control wraps to the first, and the first wraps
  back to the last. On close, focus returns to the control that opened focus mode.
- The preference holds layout only. It stores no progress and no learner work.
- The browser tests check the saved value after a reload, the dialog role, the locked body, 25 Tab
  presses, 25 Shift+Tab presses, both wrap edges, Escape, the restored focus, and the reset. They
  also drag the handle, check the saved split after a reload, check both 288 px limits, check that a
  shrink to 1000 px clamps the display without changing the stored split, check that 1920 px
  restores the panel width, and check that the handle is hidden at 390 px.

## Criterion status

| ID | Status | Evidence | Remaining gap |
|---|---|---|---|
| RL01 | PARTIAL | Browser test checks the lab is wider than 1200 px; 1920 and 2560 measured at 1712 px | Only the preview route measures width |
| RL02 | PARTIAL | `--prose: 68ch`; preview reading column about 685 px at 1920 | Other routes not measured |
| RL03 | PARTIAL | 15 viewport sizes × 10 routes pass in Chromium | Functional depth beyond overflow and navigation is not covered |
| RL04 | PARTIAL | Orientation test at 820 × 1180 → 1180 × 820 keeps step 3 and the values | One route; no virtual keyboard or safe-area check |
| RL05 | PASS | All 15 sizes × 10 routes: page overflow at or below 1 px | Chromium only |
| RL06 | PARTIAL | Menu button visible below 1000 px, top navigation above; no page overflow with the header | Drawer overlap and short-height header not tested |
| RL07 | PASS | Expand, collapse, focus and restore controls, a 288 px minimum, pointer drag, arrow-key resize, Home and End limits, and a saved split; a browser test covers each | The minimum is enforced for a two-column container of 900 px or more |
| RL08 | PARTIAL | Fixed `viewBox` scales the SVG; orientation test keeps the same values | Diagram resize itself is not measured |
| RL09 | PARTIAL | Step state and values survive the orientation change | Editor draft and assessment state across a resize are not tested |
| RL10 | PARTIAL | Step state is pure and survives the resize | Play animation across a resize is not tested |
| RL11 | PARTIAL | Buttons and the separator are keyboard reachable; Escape closes focus mode; Tab and Shift+Tab stay in the dialog; the arrow keys resize the panels | No touch emulation, no screen-reader pass |
| RL12 | PARTIAL | English and Spanish at 1920, 1024 and 390, light and dark, no overflow | Not all 15 sizes, no clipped-text scan |
| RL13 | NOT VERIFIED | Both themes render | No contrast measurement (OI-010) |
| RL14 | PARTIAL | One preview test with reduced motion | One route only |
| RL15 | NOT VERIFIED | Hosted build used here | Offline build not compared |
| RL16 | PASS | Typecheck, 562 unit tests, content validation and build pass; the 33 existing browser tests passed locally on 2026-12-13, including the M12.L2 preview and 77 cards; the 34 tests passed locally on 2026-12-14 (34 passed, 1.6m), including the M13.L2 preview and 80 cards; all 35 passed locally on 2026-12-15 (35 passed, 1.7m) with a temporary Chromium library and font extraction, including the M14.L2 preview and 82 cards; all 36 passed locally on 2026-12-15 (36 passed, 1.1m), including the M14 exact-answer critical error and retry pass; all 37 passed locally on 2026-12-15 (37 passed, 1.7m), including the M13 and M14 exact-answer critical errors, retry passes and the M13 unlock of M14; all 40 passed locally on 2026-12-15 (40 passed, 2.1m), including the locked preview gate, exhausted-attempt reference answers and forged-import rejection; all 40 passed again locally on 2026-12-15 (40 passed, 2.1m) with the dashboard start card, the fresh M13 path and the M14 path through a real M13 pass; all 41 passed locally on 2026-12-15 (41 passed, 1.9m) with the dashboard next card leading to M14 after an M13 pass; the 29-test suite passed in CI run 48816263074 (51.4 s) | Chromium only |

## Not verified

- Firefox and WebKit (OI-031).
- Physical phones and tablets, touch input, virtual keyboards and safe areas.
- Screen readers and a full keyboard-only pass.
- 200% browser zoom and text-only zoom.
- Colour contrast in both themes (OI-010).
- The offline build layout against the hosted build.
- Long translated strings beyond the two dictionaries, and the permission-banner case.
- The 15 sizes cover eleven routes in English at the default theme. Other routes and states are not in
  the matrix.

## Screenshots

Stored in `screens/responsive/`:

- `vp02-preview-1920.png` — preview at 1920 px.
- `vp02-preview-expanded-1920.png` — expanded diagram at 1920 px.
- `vp02-preview-focus-1920.png` — focus mode at 1920 px.
- `vp13-preview-390.png` — preview at 390 px.
- `vp02-excel-1920.png` — XL04 two columns at 1920 px.
- `vp13-excel-390.png` — XL04 at 390 px, local code scroll.

The screenshots show the built app. They are not a substitute for the failing assertions above.
