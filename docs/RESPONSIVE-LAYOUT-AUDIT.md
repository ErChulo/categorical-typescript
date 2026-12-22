# Responsive layout audit — AMD-010-R1

Date: 2026-12-11, updated 2026-12-19. Scope: G18 and G30 refinement, RL01 to RL16. This report
records checks that ran and files that exist. Increment 4 closes the remaining automated
responsive gaps; increments 1 to 3 are summarized under History.

## Revision and environment

| Item | Value |
|---|---|
| Base commit | `8b0c8fb` (main before this increment) |
| Working tree | Increment 4 changes: dev-only composition harness, compact header and touch CSS, expanded responsive spec, offline comparison config and spec, updated docs |
| Code and test tree | SHA-256 `015c46d1b64dab27dfdd23240ce25d3d2803fbdcbc2a42084e8a15bb7e45a899` over the ordered `sha256sum` output of `apps/web/src/styles.css`, `apps/web/visual-harness.html`, `apps/web/src/visual-harness.tsx`, `tests/e2e/responsive.spec.ts`, `playwright.offline.config.ts`, `tests/offline/offline-layout.spec.ts` and `package.json`; documentation edits made after the runs are excluded |
| Browsers | Chromium 160.0.8195.19 (revision 1259), Firefox 162.0 (revision 1586) and WebKit 27.2 (revision 2405), `@playwright/test` 1.66.0, headless |
| Host | Ubuntu container, Node 24.22.1 |
| Server | Vite dev server on `127.0.0.1:3100` for `tests/e2e`; `vite preview` on `127.0.0.1:3101` for the hosted build in the offline comparison |

The VM has no browser system libraries or fonts by default. Runs use extracted Ubuntu noble
libraries and fonts under `/tmp` (`LD_LIBRARY_PATH`, `FONTCONFIG_FILE`), software EGL and a launcher
script for WebKit, and `MOZ_DISABLE_CONTENT_SANDBOX=1` / `MOZ_DISABLE_GPU_SANDBOX=1` for Firefox.
The recipes are in `docs/CROSS-BROWSER.md`. These directories are temporary and not part of the
repository. For the WebKit offline comparison, `update-mime-database /tmp/wk-root/usr/share/mime`
generated the VM MIME cache; without it WebKit opened the local `.html` file as `text/plain`. That
is a VM environment fix, not an app change.

## Method

`tests/e2e/responsive.spec.ts` holds 25 tests, run in Chromium by `npm run test:e2e` and in
Firefox and WebKit through `playwright.cross-browser.config.ts`:

- **15 viewport matrix tests (VP01 to VP15).** Each test loads 18 routes in English light, English
  dark, Spanish dark and Spanish light: 18 routes in each of four language/theme combinations per
  size. Every check waits for `#main`, fails when
  `document.documentElement.scrollWidth - window.innerWidth` is more than 1 CSS pixel, and checks
  `html[lang]` and `html[data-theme]`. Preview routes stay light by design. Routes: dashboard,
  curriculum, chapter M01, chapter M13, assessment M13, assessment M14, capstone C01, capstone
  D06, preview M08.L1, preview M09.L2, preview M13.L2, Excel index, Excel XL04, workbench,
  glossary, sources, settings and an unknown route (404). Below 1000 px the menu button is
  visible; at 1000 px and above the top navigation is visible. The test waits for the stored
  progress record before changing theme. The old `seedPreviewProgress` seed is no longer used in
  the matrix because its init script reset theme and language on every load.
- **Orientation test.** 820 x 1180 to 1180 x 820 on `/en/preview/M14.L2` with a valid reviewed M13
  pass in the localStorage preview mirror (no fabricated pass stamps): heading, lesson body and
  no overflow stay.
- **Wide workspace and prose.** The dev-only harness at 1920 and 2560 px: the composition lab is
  wider than 1200 px and capped at 1712.5 px, the main workspace is capped at 1792.5 px, and there
  is no overflow. Then 10 routes at 1920 px: the longest visible non-banner paragraph is at most
  75.5ch; lesson columns on chapter M01, chapter M13 and preview M13.L2 stay between 59.5ch and
  75.5ch.
- **Mobile drawer and short-height header.** At 568 x 320, 844 x 390, 932 x 430, 390 x 844,
  320 x 568, 1280 x 720 and 1024 x 768: header height at most 64 px, main starts below the header,
  no page overflow; below 1000 px the drawer opens below the header, stays inside the viewport,
  has `overflow-y: auto` or `scroll`, exposes seven links, scrolls to the last link, closes on
  Escape with focus back on the menu button, and closes after a link click; at desktop widths the
  top navigation is visible and the menu button is hidden. At 568 x 320 the `/en/chapter/M01#lesson-M01.L2`
  anchor target starts below the header.
- **Composition panel pointer and keyboard.** At 1440 x 900, 820 x 1180 and back: pointer drag
  changes the split, `aria-valuenow` and `ct.layout.v1`; both panels stay at least 287 px wide;
  Home, End and ArrowLeft move the split within limits; split and expanded state survive reload;
  Expand, Collapse, Focus mode (dialog role, `aria-modal`, body overflow hidden, focus on Exit,
  Tab stays inside the dialog, Escape closes and returns focus) and Restore default (removes the
  saved wrapper) work; below the 900 px container the panels stack and the resizer hides; the
  split returns when wide again.
- **Composition touch tests (3).** With `hasTouch` and `isMobile`, at 390 x 844 and 320 x 568 in
  English and Spanish: coarse pointer true, every `.button` and the range input in the lab is at
  least 43.5 px wide and high (44 px target, 0.5 px rounding tolerance), touch taps operate Next
  (to step 2 and step 3), Reset, Expand, Collapse, Focus, Exit and Restore, and there is no
  overflow. At 1024 x 768 the resizer hit area reaches 15 px left and right of its centre and the
  handle takes focus on tap.
- **Composition values, diagram and playback across resizes.** Input value 8, trace text, node
  values, active code lines and the fixed SVG `viewBox="0 0 640 205"` stay the same when resizing
  1440 -> 390 -> 1024 -> 1440 px; the SVG is visible, fits its figure and changes width; panels
  stack at 390 px and sit in two columns at 1024 and 1440 px; Play stays pressed across a resize,
  reaches steps 2 and 3 in order and disables at the end.
- **Editor, workbench and assessment state across resizes.** A three-line CodeMirror draft,
  workbench title and English requirement, and M13 assessment evidence, self-check and exact
  answer keep their values at 1440, 820, 390, 320 and back; the 200-character editor line wraps
  inside the editor at 320 px without page overflow; workbench and assessment values survive a
  reload.
- **Reduced motion.** With `prefers-reduced-motion: reduce`: the harness says "Motion is off",
  Play is disabled, circle and arrow transition durations are at most 0.01 s, step 2 survives a
  resize to 390 px; 17 routes have no page overflow and no transition or animation duration above
  0.01 s; the mobile drawer opens and closes on Escape.

The composition panel is only in M08.L1, whose preview stays locked because M07 cannot pass
legitimately. No forged progress opens it. Instead, `apps/web/visual-harness.html` and
`apps/web/src/visual-harness.tsx` are a dev-only harness that renders the real `CompositionLab`
with the real M08.L1 visual data, the app styles and query parameters `?lang=en|es&theme=light|dark`.
Vite builds only `index.html`, so the harness is absent from `apps/web/dist` and
`apps/web/dist-offline` (checked after both builds).

CSS changes in `apps/web/src/styles.css`:

- At coarse pointers, composition panel buttons get a minimum 44 px width and height and the range
  input a minimum 44 px height.
- The two-column composition resizer gets `position: relative` and a 44 px wide `::before` hit
  area centered on the separator.
- From 1001 to 1320 px the header uses one compact row with the brand name visually hidden, so the
  header stays 56 px high instead of wrapping to 89–92 px.

The hosted-vs-offline comparison is separate from the Chromium count:
`tests/offline/offline-layout.spec.ts` (2 tests) under `playwright.offline.config.ts`, run by
`npm run test:e2e:offline` (runs both builds, serves the hosted `dist` build with `vite preview` on
port 3101 and opens `dist-offline/index.html` from `file:`). Test 1 compares 14 routes at four
viewports (1920 x 1080, 1024 x 768, 390 x 844, 320 x 568) in English light and at 1920 x 1080 and
390 x 844 in Spanish dark: language, theme, heading, normalized main text, no overflow, and
header, main and landmark block geometry within 2 px. Normalization removes three origin-dependent
differences: the run-seed assignment item ids (`B-MA02-####`), the hosted `Up to date` versus
offline `Offline — last verified version` label (by design), and fresh-record timestamps. Test 2
checks drawer navigation, dark theme persistence across reload and editor draft persistence across
reload in the offline file.

## Viewport matrix

| ID | Viewport (CSS px) | Name | Result (Chromium, 2026-12-19) |
|---|---|---:|---|
| VP01 | 2560 x 1440 | Large desktop | PASS |
| VP02 | 1920 x 1080 | Desktop | PASS |
| VP03 | 1440 x 900 | Laptop | PASS |
| VP04 | 1366 x 768 | Laptop | PASS |
| VP05 | 1280 x 720 | Compact laptop | PASS |
| VP06 | 1180 x 820 | Tablet landscape | PASS |
| VP07 | 820 x 1180 | Tablet portrait | PASS |
| VP08 | 1024 x 768 | Tablet landscape | PASS |
| VP09 | 768 x 1024 | Tablet portrait | PASS |
| VP10 | 932 x 430 | Mobile landscape | PASS |
| VP11 | 430 x 932 | Mobile portrait | PASS |
| VP12 | 844 x 390 | Mobile landscape | PASS |
| VP13 | 390 x 844 | Mobile portrait | PASS |
| VP14 | 568 x 320 | Small mobile landscape | PASS |
| VP15 | 320 x 568 | Small mobile portrait | PASS |

Full-run results for Chromium, Firefox and WebKit are recorded under Results and in `docs/CROSS-BROWSER.md`.

## Results (2026-12-19)

- **Chromium responsive spec:** 25 tests. The first full run reported 21 passed and 4 failed
  (`VP04`, `VP05`, `VP10`, `VP13`) with only `browserContext.close: ENOENT` errors on trace
  artifacts in teardown, because two other Playwright runs (WebKit and Firefox offline
  comparisons) were using the same `test-results` folder at the same time. Rerunning those four
  tests with no concurrent Playwright run passed: **4 passed (1.0m)**. No assertion failed and no
  test was weakened.
- **Full Chromium suite:** **62 passed (7.2m)**, exit 0, final rerun alone on the final code and test tree (code and test hash above). The first full run was 7.0m before the touch-test restructure.
- **Full Firefox suite:** **62 passed (15.5m)**, exit 0, run alongside WebKit on the final code and test tree.
- **Full WebKit suite:** **62 passed (12.5m)**, exit 0, run alongside Firefox on the final code and test tree.
- **Offline hosted-vs-offline comparison:** Chromium **2 passed (29.4s)**, Firefox **2 passed
  (53.8s)**, WebKit **2 passed (49.6s)**. WebKit needed the VM MIME database fix described above.
- **Four project checks** on this tree: all passed. `npm run typecheck` exited 0; `npm test`
  passed 793 unit tests (650 core, 143 web); `npm run validate:content` passed (including the
  documentation count check: 62 tests = 29 smoke + 25 responsive + 3 workbench + 5 other);
  `npm run build` and `npm run build:offline` exited 0 and the harness is absent from both
  production outputs.

Commands (VM environment recipes are in `docs/CROSS-BROWSER.md`):

```bash
npx playwright test --reporter=line
npx playwright test --config=playwright.cross-browser.config.ts --project=firefox
npx playwright test --config=playwright.cross-browser.config.ts --project=webkit
npx playwright test --config=playwright.offline.config.ts --project=chromium
npx playwright test --config=playwright.offline.config.ts --project=firefox
npx playwright test --config=playwright.offline.config.ts --project=webkit
```

## Results (2026-12-20 and 2026-12-21, 64-test suite)

After M08.L2 registration the suite had 64 tests: 31 smoke, 25 responsive, 3 workbench, 2
accessibility and 3 text-fit.

- **Full Firefox suite:** **64 passed (34.8m)**, exit 0, run alone on 2026-12-20.
- **Full Chromium suite:** **64 passed (39.2m)**, exit 0, run on 2026-12-21 alongside WebKit
  with a separate output directory, after timeout-only edits in `tests/e2e/smoke.spec.ts`
  (no assertion changed). An earlier run alone on 2026-12-20 passed **64 passed (49.4m)**.
- **Full WebKit suite:** **64 passed (50.6m)**, exit 0, run on 2026-12-21 alongside Chromium
  with a separate output directory.
- **Project checks** on the final tree: `npm run typecheck`, `npm run check:counts`,
  `npm run check:editorial`, `npm run validate:content`, `npm test` (796 unit tests: 653 core,
  143 web), `npm run build` and `npm run build:offline` exited 0.

The VM environment and per-test details are in `docs/CROSS-BROWSER.md`.

## Measurements

These values come from the browser tests and earlier running-app measurements.

| Check | Viewport | Value |
|---|---:|---|
| Lab width | 1920 | 1712 px (above 1200 px; main cap 1792 px) |
| Lab width | 2560 | 1712 px (workspace cap) |
| Reading column | 1920 | longest paragraph at most 75.5ch on 10 routes; lesson columns 59.5–75.5ch (about 685 px, 68ch) |
| Header height | 1024, 1280, 390, 320, 844, 932, 568 widths | at most 64 px (56 px compact row at 1001–1320 px; previously 89–92 px) |
| Drawer | 320 x 568 and short mobile landscape | below header, inside viewport, scrollable to all 7 links, Escape restores focus |
| Composition stage | 1920 | 1065 px + 627 px, two columns |
| Expanded diagram | 1920 | 896 px (was about 640 px) |
| Focus overlay | 1920 | 1920 px wide, `role="dialog"`, body overflow hidden |
| Composition stage | 1440 / 1024 | two columns, both panels at least 287 px; pointer and keyboard resize |
| Composition stage | 820 / 390 | one column, stacked; resizer hidden |
| Resized panel minimum | 1440 | 288 px per panel (test observes at least 287 px) |
| Resizer touch hit area | 1024 | reaches 15 px each side of centre; CSS target 44 px |
| Composition touch targets | 390, 320 | buttons and range at least 44 px (43.5 px measured tolerance) |
| Excel columns | 1920 | 916 px + 764 px |
| Excel code block | 390 | 348 px, local scroll |
| Page scroll width | 1920 / 2560 / 390 | 1910 / 2550 / 380 px (earlier); matrix overflow at most 1 px on all 18 routes in both languages and themes at 15 sizes |
| Offline vs hosted | 14 routes x 6 cases | text, overflow, header/main/block geometry within 2 px; 3 engines |

## Panel controls, touch and saved layout

The composition panel has three buttons: `Expand panel` / `Collapse panel`, `Focus mode` /
`Exit focus mode`, and `Restore default`.

- Expand keeps the panel in the page and makes the diagram wider. The choice is saved in
  `localStorage` under `ct.layout.v1` as `{"version":1,"expanded":true}`. Collapse, or Restore
  default, removes the key.
- The vertical separator between the diagram and the code resizes the two panels by pointer drag.
  Each panel keeps a minimum of 18rem (288 px). The separator has `role="separator"` and arrow keys
  move it by 3% (10% with Shift); Home and End go to the limits. The split is saved with the expand
  choice under `ct.layout.v1`.
- Below a 900 px container the handle is hidden and the panels stack. The current width clamps the
  split for display only, so a wide choice cannot make a panel smaller than 288 px; the stored
  split returns when the screen is wide again.
- Focus makes the panel a full-screen dialog, locks body scroll, moves focus to its own button and
  closes on Escape or the same button. Tab and Shift+Tab stay inside the dialog; on close, focus
  returns to the control that opened focus mode. Focus is a session state and is not saved.
- The preference holds layout only. It stores no progress and no learner work.
- On coarse pointers, buttons and the range input are at least 44 px and the separator has a 44 px
  invisible hit area centered on the visible bar.
- `CompositionLab.interaction.test.tsx` keeps four jsdom tests for the same control logic.
  Browser panel tests run in `tests/e2e/responsive.spec.ts` through the dev-only harness with the
  real component and M08.L1 data. The M08 preview route stays locked.

## Criterion status

| ID | Status | Evidence | Remaining gap |
|---|---|---|---|
| RL01 | PASS | Dev harness renders the real CompositionLab with M08.L1 data; the lab is 1712 px at 1920 and 2560 px (main cap 1792 px), above 1200 px with no overflow; the M14.L2 preview test also passes | The M08 route itself stays locked; the harness is dev-only |
| RL02 | PASS | At 1920 px the longest visible non-banner paragraph is at most 75.5ch on 10 routes and lesson columns are 59.5–75.5ch on chapter M01, chapter M13 and preview M13.L2; `--prose: 68ch` | Not every route has a lesson-column measurement; banners, code and editor text are excluded |
| RL03 | PASS | 15 sizes x 18 routes in each of four language/theme combinations pass the overflow and navigation checks in Chromium (64 passed, 39.2m on 2026-12-21 after timeout-only test edits; 64 passed, 49.4m on 2026-12-20), Firefox (64 passed, 34.8m on 2026-12-20) and WebKit (64 passed, 50.6m on 2026-12-21 alongside Chromium), with drawer, panel, touch, resize, state and reduced-motion tests | No physical device; matrix checks layout, navigation and the listed interactions, not every feature on every route |
| RL04 | PARTIAL | Orientation test 820 x 1180 -> 1180 x 820 keeps the M14.L2 preview heading, lesson body and no overflow | One route; no virtual keyboard or safe-area check |
| RL05 | PASS | 15 sizes x 18 routes in English and Spanish, light and dark: page overflow at most 1 px; XL04 portrait overflow fixed earlier with `min-width: 0` | No physical device |
| RL06 | PASS | Header at most 64 px and main below it at 7 sizes; drawer opens below header, stays inside the viewport, scrolls to its 7 links, closes on Escape with focus return, closes on navigation; anchored M01.L2 target below header at 568 x 320 | No physical device |
| RL07 | PASS | Browser harness tests cover pointer drag, keyboard Home/End/Arrow, 288 px minimum, saved split and expanded state, focus dialog and Tab trap, Escape, stacking below 900 px and restore; jsdom tests cover the same control logic | Minimum applies while the container is at least 900 px (panels stack below) |
| RL08 | PASS | Diagram SVG keeps `viewBox="0 0 640 205"` and node values across 1440/390/1024 px resizes; SVG fits its figure and changes width | No physical device |
| RL09 | PASS | Composition input/trace/nodes, editor draft (wrapped at 320 px without overflow), workbench title/requirement and assessment evidence/self-check/exact answer keep values across 1440, 820, 390, 320 and 1440 px; drafts and assessment values reload | No physical device |
| RL10 | PASS | Play continues across 1440 -> 390 -> 1440 px resize and reaches step 3 in order, then disables; reduced motion turns motion off and keeps step state | No physical device |
| RL11 | PARTIAL | Composition touch tests at 390/320 px in English and Spanish tap Next, Reset, Expand/Collapse, Focus/Exit and Restore with 44 px targets; resizer hit area reaches 15 px each side at 1024 px and takes focus; keyboard focus trap, Escape, Home/End/Arrow; workbench touch tests cover the predicate stage | No physical touch device and no screen-reader pass |
| RL12 | PASS | 15 sizes x 18 routes in English and Spanish, light and dark pass the overflow check in Chromium (2026-12-20 and 2026-12-21), Firefox (2026-12-20) and WebKit (2026-12-21); text-fit checks visible text and controls at 320 and 390 px in both languages on twelve routes; workbench long identifiers pass at 1440/390/320 px (English) and the duplicate-name alert wraps at 390/320 px | The clipped-text scan covers limited routes (text-fit twelve routes at 320/390 px; workbench identifiers in English); long strings beyond the dictionaries and the permission banner are not covered |
| RL13 | PARTIAL | `tests/e2e/a11y.spec.ts` measures WCAG AA text contrast in both themes and languages (all 64 tests pass in Chromium on 2026-12-20 and 2026-12-21, Firefox on 2026-12-20 and WebKit on 2026-12-21); DOM names, landmarks, headings, ids, skip links and 24 px mobile targets pass | Hover, active, focus-ring and non-text contrast are not measured; physical screen-reader pass open (OI-010) |
| RL14 | PASS | Reduced motion: harness shows "Motion is off", Play disabled, transition durations at most 0.01 s, step survives resize to 390 px; 17 routes have no overflow and no transition or animation over 0.01 s; drawer Escape works | No physical device |
| RL15 | PARTIAL | `tests/offline/offline-layout.spec.ts` compares 14 routes in four English-light cases and two Spanish-dark cases between hosted `dist` and single-file `file:` builds in Chromium (2 passed, 29.4s), Firefox (2 passed, 53.8s) and WebKit (2 passed, 49.6s): heading and normalized main text match, geometry within 2 px, no overflow; offline navigation, dark theme reload and editor draft reload work | The layout comparison and three persistence flows pass; other offline functionality (for example grading, capstone attempts, export/import and a request audit) is not compared with hosted; normalized differences are documented |
| RL16 | PASS | Typecheck, 796 unit tests (653 core, 143 web), content validation, builds and documentation counts pass; Chromium 64/64 (49.4m on 2026-12-20; 39.2m on 2026-12-21 after timeout-only test edits), Firefox 64/64 (34.8m on 2026-12-20) and WebKit 64/64 (50.6m on 2026-12-21, alongside Chromium with a separate output directory) pass; offline comparison 2/2 per engine; existing tests were not weakened: the 3-width language/theme test was replaced by the full matrix, M14.L2 moved to the orientation and existing smoke preview checks, and the 4 teardown-only failures from concurrent artifact writes were rerun cleanly | No physical device; Chromium and WebKit times include concurrent execution |

## Not verified

- Physical phones and tablets, real touch hardware, virtual keyboards and safe areas.
- Screen readers (NVDA, VoiceOver or TalkBack) and reading order or live announcements.
- 200% browser zoom and text-only zoom.
- Hover, active, focus-ring and non-text contrast; physical screen-reader pass (OI-010).
- The M08 route itself is locked; the composition lab is tested through the dev-only harness with
  the real component and M08.L1 data.
- A complete manual screenshot review of all 15 sizes x 18 routes in both languages and themes.
  The six existing screenshots in `screens/responsive/` cover only a subset.
- Long translated strings beyond the two dictionaries, and the permission-banner case.
- Full offline functionality beyond the layout comparison and the navigation/theme/editor-draft
  persistence test (for example export/import, capstone attempts and a request audit).

## Screenshots

Stored in `screens/responsive/` from earlier increments:

- `vp02-preview-1920.png` — preview at 1920 px.
- `vp02-preview-expanded-1920.png` — expanded diagram at 1920 px.
- `vp02-preview-focus-1920.png` — focus mode at 1920 px.
- `vp13-preview-390.png` — preview at 390 px.
- `vp02-excel-1920.png` — XL04 two columns at 1920 px.
- `vp13-excel-390.png` — XL04 at 390 px, local code scroll.

The screenshots show the built app. They are not a substitute for the assertions above.

## History

- 2026-12-11: first matrix run found a 200 px XL04 overflow at 320, 390 and 430 px; fixed with
  `min-width: 0` on `.excel-columns` children and capped code/table wrappers. The 29-test suite
  passed (1.4m).
- 2026-12-13 to 2026-12-18: routes and tests grew to 54 tests (29 smoke, 17 responsive, 3
  workbench, 2 accessibility, 3 text-fit); `docs/CROSS-BROWSER.md` and the changelog record each
  run. The full 54-test suites passed in Chromium (3.9m), Firefox (6.5m) and WebKit (4.9m) on
  2026-12-19 after D06.
- 2026-12-19 (Increment 4): `tests/e2e/responsive.spec.ts` grew from 17 to 25 tests; matrix grew
  from 12 routes in English light to 18 routes in English and Spanish, light and dark; dev-only
  composition harness added; compact header and 44 px touch CSS added; offline comparison added.
  Full results are recorded in `docs/CROSS-BROWSER.md` and `CHANGELOG.md`.
