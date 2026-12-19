# Cross-browser checks (OI-031)

Chromium is the committed browser suite: `npm run test:e2e` runs the 54 tests counted by
`npm run check:counts`. The separate projects in `playwright.cross-browser.config.ts` run the
same `tests/e2e` specs in Firefox or WebKit without changing that count:

- `npm run test:e2e:firefox`
- `npm run test:e2e:webkit`

Both use `playwright test --config=playwright.cross-browser.config.ts --project=<name>`. The
config starts or reuses the Vite dev server on `127.0.0.1:3100`. Install a browser once with
`npx playwright install firefox` or `npx playwright install webkit`; on a normal Linux host use
`npx playwright install --with-deps firefox` when system libraries are missing.

## Firefox

Firefox runs in this VM with temporary extracted system libraries and fonts under `/tmp`, because
the base container has no browser libraries or font package. On 2026-12-19 the extracted Ubuntu
noble libraries and fonts were in `/tmp/wk-root` and `/tmp/d02-root`, and `/tmp/d02-fonts.conf`
pointed fontconfig at the extracted font directories. The Firefox content sandbox cannot read
that temporary font directory, so the headless run must disable the content and GPU sandboxes
and point fontconfig at the extracted fonts:

```bash
export LD_LIBRARY_PATH="$HOME/.cache/ms-playwright/firefox-1586/firefox:/tmp/wk-root/usr/lib/x86_64-linux-gnu:/tmp/wk-root/lib/x86_64-linux-gnu:/tmp/d02-root/usr/lib/x86_64-linux-gnu:/tmp/d02-root/lib/x86_64-linux-gnu"
export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
export FONTCONFIG_FILE=/tmp/d02-fonts.conf
export MOZ_DISABLE_CONTENT_SANDBOX=1
export MOZ_DISABLE_GPU_SANDBOX=1
npm run test:e2e:firefox
```

Without the two `MOZ_DISABLE_*` variables, Firefox renders every glyph as a 1 em fallback box
(measured through `canvas.measureText`), which makes layout checks meaningless. This workaround
is VM-only; a host with installed browser dependencies and system fonts does not need it.

### Results in this VM (2026-12-18)

On 2026-12-18 the full suite ran in this VM with the environment above: **54 passed (8.1m)**.
This covered the two accessibility tests, the 17 responsive viewport tests, the 29 smoke tests
(including the reviewed M13/M14 pass and retry paths, selector assignments, recovery download and
fresh start, capstone refusals, restart and chapter reset, run history and mobile date lines),
the three text-fit tests and the three workbench tests. Earlier targeted runs without the
sandbox flags produced false overflow readings from 1 em fallback glyphs. Those readings did
not prove app defects, and they are not the basis of the pass results above. Some defensive
wrapping and grid rules added while diagnosing them remain in `styles.css` as layout hardening
and are exercised by the real-font runs.

For comparison, the full Chromium suite passed **54 passed (4.4m)** on 2026-12-18 with the VM's
temporary browser libraries and fonts.

### Results in this VM (2026-12-19)

After D06 registration and review on 2026-12-19, the full 54-test suite passed again in Firefox
with the environment above: **54 passed (6.5m)**. It includes the combined optional
D01/D02/D03/D04/D05/D06 smoke test (1.0m) in addition to the C01 through C06 flow and the rest
of the suite.

## WebKit

WebKit runs in this VM with extracted libraries, fonts and software EGL. The cross-browser
config now selects `devices['Desktop Safari']` with `browserName: 'webkit'`; the earlier draft
used `devices['Desktop WebKit']`, which does not exist in Playwright, so the project had
silently fallen back to Chromium. `PLAYWRIGHT_WEBKIT_EXECUTABLE` can point the WebKit project at
a launcher script; normal hosts leave it unset and use `npx playwright install --with-deps webkit`.

The VM launcher lives outside the repository under `/tmp/wk2405` and, on 2026-12-19, was used
with `/tmp/wk2405/fonts.conf` for fontconfig. It keeps the extracted libraries in `LD_LIBRARY_PATH` (the stock MiniBrowser wrapper resets it, which caused a missing
`libatk-1.0.so.0`), sets `WEBKIT_EXEC_PATH`, `WEBKIT_INJECTED_BUNDLE_PATH`,
`WEBKIT_INSPECTOR_RESOURCES_PATH`, `WEBKIT_FORCE_COMPLEX_TEXT=1`, `LIBGL_ALWAYS_SOFTWARE=1`,
`GALLIUM_DRIVER=llvmpipe`, `__EGL_VENDOR_LIBRARY_DIRS`, `LIBGL_DRIVERS_PATH` and
`GBM_BACKENDS_PATH`, then starts the extracted MiniBrowser with the Playwright WebKit arguments.
Without `__EGL_VENDOR_LIBRARY_DIRS`, WebKit exits with
`Could not create EGL display: no supported platform available`. The run command is:

```bash
export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
export FONTCONFIG_FILE=/tmp/wk2405/fonts.conf
export PLAYWRIGHT_WEBKIT_EXECUTABLE=/tmp/wk2405/pw_run.sh
npm run test:e2e:webkit
```

`/tmp/wk2405/fonts.conf` points at the extracted Liberation and DejaVu fonts and defines
`sans-serif`, `serif` and `monospace` fallbacks (DejaVu Sans, DejaVu Serif and DejaVu Sans Mono).
A bare font config without system `conf.d` aliases leaves WebKit with zero-height inline boxes
and zero-height `Range.getClientRects()` entries, which makes inline link clicks and the
run-history date-line check fail. The first full WebKit run on 2026-12-19 used a bare config and
gave 52 passed, 2 failed (`module 01 shows both written lessons` and `run history keeps every
date on one line at mobile width in both languages`); after the aliases were added both tests
passed and the full suite passed 54/54. Those failures were VM font configuration errors, not
app defects; no app code or test changed.

### Results in this VM (2026-12-19)

- After D06 registration and review, the full WebKit suite passed **54 passed (4.9m)**.
  The combined optional D01/D02/D03/D04/D05/D06 smoke test passed (54.4s).

### Results in this VM (2026-12-18)

- Full WebKit suite: **54 passed (4.6m)**.
- WebKit accessibility spec: **2 passed (38.7s)**.
- After the reviewed C01 pilot registration: the C01 smoke test passed on WebKit (19.8s) and on
  Chromium (12.5s); the other Chromium capstone smoke tests passed too.
- After the reviewed C01 and C02 pilot registration: the combined C01/C02 smoke test passed on
  WebKit (28.5s) and on Chromium (27.7s). The full Chromium suite passed on the C01/C02 tree in
  this VM (54 passed, 4.9m, 2026-12-18).
- After the reviewed C01, C02 and C03 pilot registration: the combined C01/C02/C03 smoke test
  passed on WebKit (36.8s) and on Chromium (28.7s). The full Chromium suite passed on the
  C01/C02/C03 tree in this VM (54 passed, 4.3m, 2026-12-18).
- After the reviewed C01, C02, C03 and C04 pilot registration: the combined C01/C02/C03/C04
  smoke test passed on Chromium (44.4s) and WebKit (56.9s). The full Chromium suite passed on
  the C01/C02/C03/C04 tree in this VM (54 passed, 5.1m, 2026-12-18).
- After the reviewed C01, C02, C03, C04 and C05 pilot registration: the combined
  C01/C02/C03/C04/C05 smoke test (including C06 locked until C05 and C06 opening after the C05
  pass) passed on Chromium (46.2s) and WebKit (53.6s). The full Chromium suite passed on the
  C01/C02/C03/C04/C05 tree in this VM (54 passed, 5.0m, 2026-12-18).
- After the reviewed C01, C02, C03, C04, C05 and C06 pilot registration: the combined C01
  through C06 smoke test (including C06 locked until C05, the C05 pass opening C06 and the C06
  reviewed pass) passed on Chromium (55.0s) and WebKit (1.1m). The full Chromium suite passed on
  the C01/C02/C03/C04/C05/C06 tree in this VM (54 passed, 5.9m, 354s, 2026-12-18).
- After the reviewed C01, C02, C03, C04, C05, C06 and optional D01 pilot registration: the
  focused D01 smoke test (D01 locked until M13 and M14, opening after both, source and notes
  draft persistence, blank-notes refusal, a wrong-answer critical error, a passing variant 2
  attempt, reload persistence, 390 px fit and the open D02 workspace still refusing a pass as
  review-pending) passed on Chromium (25.2s) and WebKit (30.6s) on 2026-12-19. The full browser
  suites were not rerun for D01.
- After the reviewed C01, C02, C03, C04, C05, C06, optional D01 and optional D02 pilot
  registration: the focused D01/D02 smoke test (D01 locked until M13 and M14, its reviewed flow
  and 390 px fit; D02 locked until M13 and M14, opening after both, source and notes draft
  persistence, blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt,
  reload persistence, 390 px fit and the open D03 workspace still refusing a pass as
  review-pending) passed on Chromium (24.6s) on 2026-12-19. The Chromium run used Ubuntu noble
  runtime libraries and fonts extracted into a temporary directory with `LD_LIBRARY_PATH` and
  `FONTCONFIG_FILE` set; the directory is not part of the repository. The full Chromium,
  Firefox and WebKit suites were not rerun for D02.
- After the reviewed C01, C02, C03, C04, C05, C06, optional D01, optional D02 and optional D03
  pilot registration: the focused D01/D02/D03 smoke test (D01 and D02 locked on a fresh record,
  their reviewed flows and 390 px fit; D03 locked until M13 and M14, opening after both, source
  and notes draft persistence, blank-notes refusal, a wrong-answer critical error, a passing
  variant 2 attempt, reload persistence, 390 px fit and the open D04 workspace still refusing a
  pass as review-pending) passed on Chromium (36.6s) on 2026-12-19. The Chromium run used Ubuntu
  noble runtime libraries and fonts extracted into a temporary directory with `LD_LIBRARY_PATH`
  and `FONTCONFIG_FILE` set; the directory is not part of the repository. The full Chromium,
  Firefox and WebKit suites were not rerun for D03.
- After the reviewed C01, C02, C03, C04, C05, C06, optional D01, optional D02, optional D03
  and optional D04 pilot registration: the focused D01/D02/D03/D04 smoke test (D01, D02 and
  D03 locked on a fresh record, their reviewed flows and 390 px fit; D04 locked until M13 and
  M14, opening after both, source and notes draft persistence, blank-notes refusal, a
  wrong-answer critical error, a passing variant 2 attempt, reload persistence, 390 px fit and
  the open D05 workspace still refusing a pass as review-pending) passed on Chromium (45.7s)
  on 2026-12-19. The Chromium run used Ubuntu noble runtime libraries and fonts extracted into
  a temporary directory with `LD_LIBRARY_PATH` and `FONTCONFIG_FILE` set; the directory is not
  part of the repository. The full Chromium, Firefox and WebKit suites were not rerun for D04.
- After the reviewed C01, C02, C03, C04, C05, C06, optional D01, optional D02, optional D03,
  optional D04 and optional D05 pilot registration: the focused D01/D02/D03/D04/D05 smoke test
  (D01, D02, D03, D04 and D05 locked on a fresh record, their reviewed flows and 390 px fit;
  D05 opening after M13 and M14, source and notes draft persistence, blank-notes refusal, a
  wrong-answer critical error, a passing variant 2 attempt, reload persistence and the open D06
  workspace still refusing a pass as review-pending) passed on Chromium (45.1s) on 2026-12-19.
  The Chromium run used Ubuntu noble runtime libraries and fonts extracted into a temporary
  directory with `LD_LIBRARY_PATH` and `FONTCONFIG_FILE` set; the directory is not part of the
  repository. The full Chromium, Firefox and WebKit suites were not rerun for D05.
- After the reviewed C01, C02, C03, C04, C05, C06, optional D01, optional D02, optional D03,
  optional D04, optional D05 and optional D06 pilot registration: the focused
  D01/D02/D03/D04/D05/D06 smoke test (D01 through D06 locked on a fresh record, their reviewed
  flows and 390 px fit; D06 opening after M13 and M14, source and notes draft persistence,
  blank-notes refusal, a wrong-answer critical error, a passing variant 2 attempt and reload
  persistence) passed on Chromium (49.4s) on 2026-12-19. The Chromium run used Ubuntu noble
  runtime libraries and fonts extracted into a temporary directory with `LD_LIBRARY_PATH` and
  `FONTCONFIG_FILE` set; the directory is not part of the repository. The full Chromium,
  Firefox and WebKit suites then passed 54/54 each in this VM on 2026-12-19: Chromium **54
  passed (3.9m)**, Firefox **54 passed (6.5m)** and WebKit **54 passed (4.9m)**. All three runs
  include the combined optional D01 through D06 smoke test (Chromium 49.5s, Firefox 1.0m,
  WebKit 54.4s).

On 2026-12-18, before the optional D01 to D06 registration, the full Chromium suite passed
**54 passed (4.4m)** and the full Firefox suite passed **54 passed (8.1m)**.

## Mobile and physical devices

All checks above use desktop browser engines with viewport sizes. No physical phone, tablet or
assistive-technology pass was run; touch checks cover the workbench predicate stage at 390 px
and 320 px only. Physical-device checks remain open (OI-031, OI-038), and so does the physical
screen-reader pass (OI-010).
