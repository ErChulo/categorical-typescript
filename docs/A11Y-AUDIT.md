# Accessibility and contrast audit (OI-010, G18, RL13)

Date: 2026-12-18. Base commit: `a4a85be`. This is an automated browser audit, originally run in Chromium and later also in Firefox and WebKit. It is not a
physical screen-reader pass.

## Scope

Routes audited in English and Spanish, at 1280 x 900:

- `/dashboard`
- `/curriculum`
- `/chapter/M01`
- `/preview/M14.L2` (with the local preview mirror seeded so M14 is unlocked; the preview shell is
  light only by design)
- `/workbench`
- `/settings`
- `/assessment/M13`
- `/capstone/C01` (locked state at audit time; C01 through C06, D01, D02, D03, D04, D05 and D06 are now reviewed pilots and C02/C03/C04/C05/C06/D01/D02/D03/D04/D05/D06 were added later; none of the reviewed workspaces is part of this contrast audit)
- `/glossary`
- `/sources`

Both themes were audited on the app-shell routes. Disclosures on each route were opened for the
contrast pass so practice answers and code blocks were visible. The Settings restart confirmation
was also audited while open in both themes and languages. Mobile target size was checked at
390 x 844 on `/dashboard`, `/settings`, `/assessment/M13`, `/workbench` and `/chapter/M01`.

## Method

The automated test is `tests/e2e/a11y.spec.ts`. It adds two accessibility tests:

1. **Text contrast:** computes the rendered foreground and background colours of every visible
   text node (alpha composited over ancestor backgrounds), the WCAG relative-luminance ratio,
   and the AA threshold: 4.5:1 for normal text, 3:1 for large text (at least 24 px, or at least
   18.66 px at weight 700 or more). Disabled controls, visually hidden text, SVG text and text
   not rendered because of CSS visibility are skipped. Hex token checks below supplement the
   measured DOM findings for token colours used on the same code background.
2. **DOM accessibility and mobile targets:** checks `html lang`; one `main#main`; one visible
   `h1`; heading levels without skips; duplicate ids; accessible names on buttons, links, form
   controls and editable regions; image `alt` attributes; a skip link with `#main` as its target
   on the app shell; keyboard focus showing the skip link inside the viewport on the first Tab;
   and WCAG 2.2 AA minimum target size (24 x 24 CSS px) on controls at 390 px.

No dependency was added.

## Automated result

Command:

```bash
LD_LIBRARY_PATH=$(paste -sd: /tmp/lddirs.txt) FONTCONFIG_FILE=/tmp/fonts.conf \
  npx playwright test tests/e2e/a11y.spec.ts --reporter=line
```

Result on the base commit: **2 tests failed, exit status 1**. The failures are listed below. All
other checks passed: language and landmarks, one `h1` per route, no duplicate ids, all other
visible controls named, all images have `alt`, the app-shell skip link is visible on the first
Tab and targets `#main`, and no control on the five mobile routes is under 24 x 24 CSS px.

Result after the fixes below (2026-12-18): **2 tests passed, exit status 0**.

### Contrast failures found on the base commit

| Route and state | Theme and language | Selector | Foreground on background | Ratio | Needs |
|---|---|---|---:|---:|---:|
| `/chapter/M01`, opened practice answer | light, en/es | `span.tok-standard` ("ls") | `#267f99` on `#f7f7f7` | 4.28:1 | 4.5:1 |
| `/settings`, pressed language button | dark, en/es | `.button-ghost[aria-pressed='true']` | `#4b9edd` on `#273f52` | 3.77:1 | 4.5:1 |
| `/settings`, restart confirmation | dark, en/es | `.button-danger` | `#ffffff` on `#e2726a` | 3.07:1 | 4.5:1 |

Related token values on the same code background (`--code-bg`, `#f7f7f7` in the light theme),
whose exact DOM pairs were not all exercised by the audited routes, have the same problem:

| Token pair | Ratio | Needs |
|---|---:|---:|
| light `--tok-number` `#098658` on `--code-bg` `#f7f7f7` | 4.30:1 | 4.5:1 |
| light `--tok-type` `#267f99` on `--code-bg` `#f7f7f7` | 4.28:1 | 4.5:1 |

Fixes applied in `apps/web/src/styles.css`:

- Light syntax tokens: `--tok-type` and `--tok-standard` changed from `#267f99` to `#1c6b80`
  (6.06:1 on white and 5.66:1 on `#f7f7f7`), and `--tok-number` from `#098658` to `#087a4e`
  (5.38:1 on white and 5.02:1 on `#f7f7f7`).
- Dark pressed ghost button: added `--accent-on-soft` (`#235a97` light, `#8ab7ff` dark) and used
  it in `.button-ghost[aria-pressed='true']` (5.37:1 on `#273f52`). `--accent-strong` is unchanged.
- Dark danger button: added `--danger-bg` (`#c63131` light, `#a3241b` dark) and
  `--danger-bg-hover` (`#a3241b` light, `#7f1b14` dark) and used them in `.button-danger`; white
  on `#a3241b` is 7.43:1 and on `#7f1b14` is 10.15:1. `--danger` stays unchanged as text colour.

### DOM findings found on the base commit

| Route | Language | Finding |
|---|---|---|
| `/preview/M14.L2` | en, es | Heading order jumps from `h1` to `h3` ("Learning objectives" / "Objetivos de aprendizaje"). `PreviewPage` puts the lesson title in `h1`, then `LessonBody` renders its sections as `h3`; `ChapterPage` has an `h2` lesson summary above them. Fixed: `LessonBody` takes `sectionLevel` (default `3`) and `PreviewPage` passes `sectionLevel={2}`. |
| `/settings` | en, es | `input.sr-only[type=file]` has no accessible name. Add a localized `aria-label` (or an associated label); the `.sr-only` input is still focusable. Fixed: the input now uses `aria-label={t('settings.import')}`. |

The preview shell has no skip link and no `header`/`nav` block repeated across routes; the test
does not require a skip link there. The app-shell routes have one and it works from the keyboard.

## Limits

- Automated runs passed all 64 tests in Chromium (49.4m on 2026-12-20; 39.2m on 2026-12-21 after timeout-only test edits), Firefox (34.8m on 2026-12-20) and WebKit (50.6m on 2026-12-21, alongside Chromium with a separate output directory), including the two accessibility tests (see `docs/CROSS-BROWSER.md`). Earlier on 2026-12-19, all 62 tests passed in Chromium (7.2m), Firefox (15.5m) and WebKit (12.5m), with Firefox and WebKit run alongside each other. Earlier, all 54 tests passed in Chromium, Firefox and WebKit on 2026-12-18 and again after D06 on 2026-12-19. The capstone audit covers C01 only in its locked state, not the reviewed C01 through C06, D01, D02, D03, D04, D05 and D06 workspaces added later.
- No physical screen-reader pass (NVDA, VoiceOver or TalkBack). This audit checks names and
  structure, not reading order in assistive technology or live announcements.
- SVG text in diagrams is excluded from the measured contrast pass.
- Hover, active, focus-ring and all disabled states are not measured automatically; the
  Settings pressed and restart-confirmation states are measured. Non-text contrast for borders
  and focus indicators is not measured.
- No 200% zoom, text-spacing override or physical-device pass.
- `capstone/C01` is audited only in its locked state; the reviewed C01 through C06, D01, D02, D03, D04, D05 and D06 workspaces were added after this audit and are covered by smoke tests, not by this contrast audit.
- This audit does not close OI-010 or RL13. It supplies the contrast measurements and automated
  DOM evidence after the fixes above; the physical screen-reader pass remains open.

## Test-count note

The accessibility spec adds two accessibility tests. With the responsive expansion the Chromium total
is 64 tests: 31 smoke, 25 responsive, 3 workbench, 2 accessibility and 3 text-fit. The responsive
spec also checks 44 px composition panel touch targets at 390 and 320 px in both languages and the
tablet resizer hit area. `npm run check:counts` checks these numbers.
