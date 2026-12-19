# Responsive layout audit — AMD-010-R1

Date: 2026-12-11, updated 2026-12-18. Scope: G18 and G30 refinement, RL01 to RL16. This report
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
test loads twelve routes in English at the default theme, waits for `#main`, and fails when
`document.documentElement.scrollWidth - window.innerWidth` is more than 1 CSS pixel. Below 1000 px it
also checks that the menu button is visible; at 1000 px and above it checks that the top navigation is
visible.

Routes: dashboard, curriculum, chapter M01, capstone C01, preview M08.L1, preview M09.L2, Excel
index, Excel XL04, workbench, glossary, sources and settings.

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

Two more tests cover language and theme at 1920, 1024 and 390 px, and an orientation change, so `tests/e2e/responsive.spec.ts` has 17 tests. The smoke file holds 29 tests in
`tests/e2e/smoke.spec.ts`, including two run lifecycle tests for restart and chapter reset, a mobile check that keeps every run-history date on one line in both languages and a stored selector-assignment and practice-set check, the workbench file holds 3 tests in `tests/e2e/workbench.spec.ts`, the accessibility file holds 2 tests in `tests/e2e/a11y.spec.ts` and the mobile text-fit file holds 3 tests in `tests/e2e/text-fit.spec.ts`,
for 54 Chromium tests in total. The text-fit checks keep visible text and controls inside their boxes and the viewport at 320 px and 390 px in both languages. The cross-browser projects and their environment are in `docs/CROSS-BROWSER.md`; the grid and wrapping rules in `apps/web/src/styles.css` keep long content inside narrow columns. The workbench
tests cover a populated predicate card at 1440, 390 and 320 px widths: long identifiers at all
three widths; touch taps, 44 px minimum control width and height (0.5 px rounding tolerance),
and alert wrapping at the two mobile widths.
The composition panel controls and resize logic moved to the jsdom
`CompositionLab.interaction.test.tsx` because the former browser panel tests used a forged M08
preview pass. The matrix preview routes stay locked, and the orientation test opens M14.L2 with a
valid reviewed M13 pass in the localStorage mirror; M13 previews need no seed because M13 is the
reviewed pilot entry.

Command:

```
export LD_LIBRARY_PATH=$(find /tmp/chromium-root -name '*.so*' -printf '%h\n' | sort -u | tr '\n' ':')
export FONTCONFIG_FILE=/tmp/fonts.conf
npx playwright test --reporter=line
```

Result (2026-12-11): `29 passed (1.4m)`, exit 0.

Update 2026-12-13: the suite had 33 tests and the matrix has ten routes. The M09.L2 matrix route
and the M10.L2, M11.L2 and M12.L2 smoke tests were added. The 32 tests passed on Chromium 160.0.8195.19 with Node 24.22.1, using the same temporary
library extraction, before the M12.L2 test. On 2026-12-13 the 33 tests passed (33 passed, 1.1m) with the same extraction, including the M12.L2 preview test and the 77-card source count. The 29-test result above is the earlier run. Update 2026-12-14: the file defines 34 tests after the M13.L2 preview test, and the source count is 80 cards. On 2026-12-14 the 34 tests passed (34 passed, 1.6m) with the same extraction, including the M13.L2 preview test and the 80-card source count. The file now defines 35 tests after the M14.L2 preview test; on 2026-12-15 all 35 passed here (35 passed, 1.7m) with a temporary Chromium library and font extraction, including the M14.L2 preview and 82 cards. The M14 assessment test adds a 36th browser test; on 2026-12-15 all 36 passed here (36 passed, 1.1m) with the same extraction, including the exact-answer critical error and retry pass. The M13 assessment test adds a 37th browser test; on 2026-12-15 all 37 passed here (37 passed, 1.7m) with the same extraction, including the M13 and M14 exact-answer critical errors, retry passes and the M13 unlock of M14. The honesty-fix change adds three smoke tests (locked preview gate, exhausted-attempt reference answers and forged-import rejection); on 2026-12-15 all 40 passed here (40 passed, 2.1m) with the same temporary Chromium library and font extraction. The post-pass dashboard test raises the suite to 41; on 2026-12-15 all 41 passed here (41 passed, 1.9m) with the same temporary Chromium library and font extraction, including the M14 next card after an M13 pass. The next-step dashboard change adds two smoke tests for the assessment link and the clear end state, and updates the next-lesson checks. On 2026-12-16 all 43 passed here (43 passed, 2.3m) with the same temporary Chromium library and font extraction, including landing checks for the M13, M14 and M01.L2 lesson links and the assessment heading. The capstone pass-gate change updates the capstone expectations and adds the small-screen D01 workspace refusal test. The populated-workbench spec adds three tests in `tests/e2e/workbench.spec.ts` at 1440, 390 and 320 px widths; on 2026-12-17 all 45 passed here (45 passed, 2.9m) with the temporary Chromium library and font extraction. The two run lifecycle tests raise the suite to 47; on 2026-12-18 all 47 passed here (47 passed, 2.7m), including Settings restart and chapter reset with cancel, Escape, focus, result messages, stored archive fields and archived progress in the dashboard run history after reload. The mobile run-history check raises the suite to 48; on 2026-12-18 all 48 passed here (48 passed, 2.9m), including every run-history date at 390 px and 320 px in both languages with no overflow.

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
- The jsdom `CompositionLab.interaction.test.tsx` tests check the steps, reset and Play, reduced
  motion, the expanded choice in `ct.layout.v1`, the focus dialog role, Escape, the restored
  default and keyboard resize with the 288 px display clamp. The earlier Chromium composition
  panel tests used a forged M08 preview pass; that seed now fails integrity validation, so the
  M08 preview stays locked and those browser panel tests were removed. The current browser suite
  checks the M14 preview layout at wide and phone widths and the locked M08/M09 routes.

## Criterion status

| ID | Status | Evidence | Remaining gap |
|---|---|---|---|
| RL01 | PARTIAL | The composition lab width was measured at 1712 px at 1920 and 2560 before M08 previews became locked; appearance checks for the locked M08 preview are historical | Composition width cannot be browser-tested through a locked preview |
| RL02 | PARTIAL | `--prose: 68ch`; preview reading column about 685 px at 1920 | Other routes not measured |
| RL03 | PARTIAL | 15 viewport sizes × 12 routes pass in Chromium | Functional depth beyond overflow and navigation is not covered |
| RL04 | PARTIAL | Orientation test at 820 × 1180 → 1180 × 820 keeps step 3 and the values | One route; no virtual keyboard or safe-area check |
| RL05 | PASS | All 15 sizes × 12 routes: page overflow at or below 1 px | Chromium, Firefox and WebKit in this VM; no physical device |
| RL06 | PARTIAL | Menu button visible below 1000 px, top navigation above; no page overflow with the header | Drawer overlap and short-height header not tested |
| RL07 | PARTIAL | Expand, collapse, focus and restore controls, a 288 px minimum, pointer drag, arrow-key resize, Home and End limits, and a saved split; jsdom interaction tests cover the controls, keyboard resize and saved split | Browser panel tests were removed because they used a forged M08 preview pass; the minimum is enforced for a two-column container of 900 px or more |
| RL08 | PARTIAL | Fixed `viewBox` scales the SVG; orientation test keeps the same values | Diagram resize itself is not measured |
| RL09 | PARTIAL | Step state and values survive the orientation change | Editor draft and assessment state across a resize are not tested |
| RL10 | PARTIAL | Step state is pure and survives the resize | Play animation across a resize is not tested |
| RL11 | PARTIAL | Buttons and the separator are keyboard reachable; Escape closes focus mode; Tab and Shift+Tab stay in the dialog; the arrow keys resize the panels; touch taps are tested in `tests/e2e/workbench.spec.ts` | Touch emulation covers only the workbench predicate stage; no touch test for the composition panel and no screen-reader pass |
| RL12 | PASS | English and Spanish at 1920, 1024 and 390, light and dark, no overflow; the workbench spec checks unclipped long identifiers at 1440, 390 and 320 px and the duplicate-name alert at 390 and 320 px; `tests/e2e/text-fit.spec.ts` checks visible text and controls at 320 and 390 px in both languages on twelve routes plus the M13 assignment, practice set and run history at 320 px | Automated Chromium, Firefox and WebKit runs; not all 15 sizes; no physical device |
| RL13 | PARTIAL | Both themes render; `tests/e2e/a11y.spec.ts` measures WCAG AA text contrast in both themes and languages | Physical screen-reader pass and hover/focus/non-text contrast open (OI-010) |
| RL14 | PARTIAL | One preview test with reduced motion | One route only |
| RL15 | NOT VERIFIED | Hosted build used here | Offline build not compared |
| RL16 | PASS | Typecheck, 793 unit tests (650 core, 143 web), content validation and build pass; the full pre-C02 suite passed all 54 tests in Chromium, Firefox and WebKit locally on 2026-12-18, including the reviewed M13/M14 assessment flows, the stored selector assignment and practice sets, the reviewed C01 pilot flow with checks-only notice and pass, forged capstone storage/import rejection, the mobile run-history date-line check, compact reset scope, archive links, local-zone timestamps, three populated-workbench tests in `tests/e2e/workbench.spec.ts`, two accessibility audit tests in `tests/e2e/a11y.spec.ts`, three mobile text-fit tests in `tests/e2e/text-fit.spec.ts` and the Settings restart and chapter reset tests checking cancel, Escape, focus, result messages and archived history; after C02 registration the full Chromium suite passed all 54 tests on the C01/C02 tree and the focused C01/C02 smoke test passed on Chromium and WebKit, covering C02 locking until C01, drafts, blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt and reload persistence; after C03 registration the full Chromium suite passed all 54 tests on the C01/C02/C03 tree and the focused C01/C02/C03 smoke test passed on Chromium and WebKit, covering C03 locking until C02, drafts, blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt and reload persistence; after C04 registration the full Chromium suite passed all 54 tests on the C01/C02/C03/C04 tree and the focused C01/C02/C03/C04 smoke test passed on Chromium and WebKit, covering C04 locking until C03, drafts, blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt and reload persistence; after C05 registration the full Chromium suite passed all 54 tests on the C01/C02/C03/C04/C05 tree and the focused C01/C02/C03/C04/C05 smoke test passed on Chromium and WebKit, covering C06 locking until C05, C05 locking until C04, drafts, blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt, reload persistence and C06 opening after the C05 pass; after C06 registration the full Chromium suite passed all 54 tests on the C01/C02/C03/C04/C05/C06 tree and the focused C01 through C06 smoke test passed on Chromium and WebKit, covering C06 locked until C05, the C06 checks-only form and pass, drafts, blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt and reload persistence; after D01 registration the focused D01 smoke test passed on Chromium (25.2s) and WebKit (30.6s), covering D01 locked until M13 and M14, opening after both, drafts, blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt, reload persistence, 390 px fit and the open D02 review-pending refusal (full suites not rerun for D01); after D02 registration the focused D01/D02 smoke test passed on Chromium (24.6s), covering D01 and D02 locked until M13 and M14, opening after both, drafts, blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt, reload persistence, 390 px fit and the open D03 review-pending refusal (full suites not rerun for D02); after D03 registration the focused D01/D02/D03 smoke test passed on Chromium (36.6s), covering D01, D02 and D03 locked until M13 and M14, opening after both, drafts, blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt, reload persistence, 390 px fit and the open D04 review-pending refusal (full suites not rerun for D03); after D04 registration the focused D01/D02/D03/D04 smoke test passed on Chromium (45.7s), covering D01, D02, D03 and D04 locked until M13 and M14, opening after both, drafts, blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt, reload persistence, 390 px fit and the open D05 review-pending refusal (full suites not rerun for D04); after D05 registration the focused D01/D02/D03/D04/D05 smoke test passed on Chromium (45.1s), covering D01, D02, D03, D04 and D05 locked until M13 and M14, opening after both, drafts, blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt, reload persistence, 390 px fit and the open D06 review-pending refusal (full suites not rerun for D05); after D06 registration the focused D01/D02/D03/D04/D05/D06 smoke test passed on Chromium (49.4s), covering D01, D02, D03, D04, D05 and D06 locked until M13 and M14, opening after both, drafts, blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt, reload persistence and 390 px fit, and the full Chromium, Firefox and WebKit suites then passed 54/54 each on 2026-12-19 (3.9m, 6.5m and 4.9m) | Chromium 54/54 (4.4m; 3.5m final C01 tree; 4.9m C01/C02 tree; 4.3m C01/C02/C03 tree; 5.1m C01/C02/C03/C04 tree; 5.0m C01/C02/C03/C04/C05 tree; 5.9m C01/C02/C03/C04/C05/C06 tree), Firefox 54/54 (8.1m, pre-C02) and WebKit 54/54 (4.6m, pre-C02) in this VM on 2026-12-18; focused C01/C02 smoke passed on Chromium (27.7s) and WebKit (28.5s), focused C01/C02/C03 smoke passed on Chromium (28.7s) and WebKit (36.8s), focused C01/C02/C03/C04 smoke passed on Chromium (44.4s) and WebKit (56.9s), focused C01/C02/C03/C04/C05 smoke passed on Chromium (46.2s) and WebKit (53.6s), focused C01 through C06 smoke passed on Chromium (55.0s) and WebKit (1.1m), focused D01 smoke passed on Chromium (25.2s) and WebKit (30.6s), focused D01/D02 smoke passed on Chromium (24.6s), focused D01/D02/D03 smoke passed on Chromium (36.6s), focused D01/D02/D03/D04 smoke passed on Chromium (45.7s) focused D01/D02/D03/D04/D05 smoke passed on Chromium (45.1s) and focused D01/D02/D03/D04/D05/D06 smoke passed on Chromium (49.4s); full Chromium, Firefox and WebKit suites passed 54/54 each after D06 on 2026-12-19 (3.9m, 6.5m and 4.9m); full suites not rerun for D01, D02, D03, D04 or D05; physical devices not reviewed (OI-031) |

## Not verified

- Chromium, Firefox and WebKit are automated in this VM only (OI-031; see `docs/CROSS-BROWSER.md`).
- Physical phones and tablets, touch input beyond the workbench predicate stage, virtual keyboards and safe areas.
- Screen readers and a full keyboard-only pass.
- 200% browser zoom and text-only zoom.
- Physical screen-reader pass and non-text contrast (OI-010).
- The offline build layout against the hosted build.
- Long translated strings beyond the two dictionaries, and the permission-banner case.
- The 15 sizes cover twelve routes in English at the default theme. Other routes and states are not in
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
