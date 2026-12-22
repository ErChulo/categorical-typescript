# Cross-browser checks (OI-031)

Chromium is the committed browser suite: `npm run test:e2e` runs the 64 tests counted by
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

### Results in this VM (2026-12-19, expanded suite)

After the responsive expansion the Chromium suite had 62 tests (29 smoke, 25 responsive, 3
workbench, 2 accessibility, 3 text-fit).

- Chromium: **62 passed (7.2m)**, exit 0, final rerun alone on the final code and test tree.
- Firefox: **62 passed (15.5m)**, exit 0, run alongside WebKit on the final code and test tree.
- WebKit: **62 passed (12.5m)**, exit 0, run alongside Firefox on the final code and test tree.

Earlier on the same day, a first Firefox run hit two test issues: the touch tests called
`page.setViewportSize` after creating a mobile (`isMobile`) context, which hangs in Firefox, so
they now set the viewport in `test.use` like the workbench mobile tests; and one VP14 navigation
was still on the loading paragraph at the 5 s default wait, so `settle` now allows 15 s for `#main`
and its loading placeholder. Targeted Firefox and WebKit runs of VP14 and the three touch tests
passed (4 passed, 36.4s and 4 passed, 26.2s) before the full reruns above. No assertion was
weakened.

### Results in this VM (2026-12-20 and 2026-12-21, 64-test suite)

After M08.L2 registration the suite had 64 tests (31 smoke, 25 responsive, 3 workbench, 2
accessibility, 3 text-fit); the Firefox and WebKit projects run the same `tests/e2e` specs.

- Firefox: **64 passed (34.8m)**, exit 0, run alone on 2026-12-20 with Playwright build 1586
  and `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1` set. The lesson-harness sweep passed in
  3.0m, the 254-card Sources panel test in 3.7s, the C01 through C06 smoke test in 1.2m and the
  optional D01 through D06 smoke test in 1.2m.
- WebKit: **64 passed (50.6m)**, exit 0, run on 2026-12-21 with the VM launcher
  `/tmp/wk2405-pw-run.sh` (rebuilt on 2026-12-20 with `/tmp/avif/root/usr/lib/x86_64-linux-gnu`
  first in `LD_LIBRARY_PATH` for `libavif.so.16`, `libgav1.so.1` and `libyuv.so.0`),
  `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1`, Playwright build 2405 and `--output=/tmp/pw-wk-64`.
  It ran alongside the Chromium rerun and shared the Vite server on `127.0.0.1:3100`. The
  lesson-harness sweep passed in 5.2m, the Sources panel test in 6.8s, C01 through C06 in 1.4m
  and D01 through D06 in 1.1m.
- Chromium rerun: **64 passed (39.2m)**, exit 0, run on 2026-12-21 alongside WebKit with
  `--output=/tmp/pw-cr-64`. It ran after the timeout edits in `tests/e2e/smoke.spec.ts` listed
  below. The lesson-harness sweep passed in 3.1m, the Sources panel test in 5.0s, C01 through C06
  in 1.3m and D01 through D06 in 1.3m.
- Earlier Chromium run: **64 passed (49.4m)**, exit 0, run alone on 2026-12-20 before those
  timeout edits.

An earlier concurrent Firefox and WebKit attempt on the 64-test tree had 8 timeout failures in
this VM (Firefox 58 passed, 6 failed; WebKit 62 passed, 2 failed), and an attempt without isolated
`--output` directories produced false `browserContext.close: ENOENT` errors in the shared
`test-results` artifacts. To address the timeouts, `tests/e2e/smoke.spec.ts` now allows more time
for the slowest checks: the lesson-harness sweep 20m (was 4m), the Sources panel test 60s with a
15s wait for its heading, the M13, M14, forged-pass and dashboard checks 60s to 120s, the C01
through C06 capstone flow 6m (was 2.5m) and the optional D01 through D06 flow 5m (was 3m). No
assertion changed. With these timeouts, Firefox passed alone, and Chromium and WebKit passed
alongside each other with isolated output directories.

The offline hosted-vs-offline comparison is in the next section.

## Offline hosted comparison (RL15)

`playwright.offline.config.ts` runs `tests/offline/offline-layout.spec.ts` (two tests) against the
built artifacts, separately from the Chromium count. Build both targets first; `npm run
test:e2e:offline` runs `npm run build`, `npm run build:offline` and then all three projects. The
hosted build is served from `apps/web/dist` by `vite preview` on `127.0.0.1:3101`; the offline
single file `apps/web/dist-offline/index.html` is opened with a `file:` URL. The first test
compares 14 routes at 1920 x 1080, 1024 x 768, 390 x 844 and 320 x 568 in English light, and at
1920 x 1080 and 390 x 844 in Spanish dark: language, theme, heading, normalized main text, no
overflow, and header, main and landmark block geometry within 2 px. The run seed assignment ids,
the hosted `Up to date` versus offline `Offline — last verified version` label, and fresh-record
timestamps are normalized before the text comparison. The second test checks drawer navigation,
dark theme persistence across reload and an editor draft across reload in the offline file.
RL15 stays PARTIAL: the layout comparison and these three persistence flows pass, but other
offline functionality (grading, capstone attempts, export/import and a request audit) is not
compared with the hosted build.

Results on 2026-12-19:

- Chromium: **2 passed (29.4s)**.
- Firefox: **2 passed (53.8s)** with the VM Firefox environment above.
- WebKit: **2 passed (49.6s)** with the VM WebKit launcher after generating the VM MIME database.
  The extracted shared-mime-info package under `/tmp/wk-root/usr/share/mime` had only the XML
  package and no compiled `mime.cache`, so WebKit opened the local `.html` file as `text/plain`.
  Running `update-mime-database /tmp/wk-root/usr/share/mime` with the extracted libraries fixed
  that VM environment issue; no app code changed. On a host with installed system MIME data this
  step is not needed.

## Mobile and physical devices

All checks above use desktop browser engines with viewport sizes. No physical phone, tablet or
assistive-technology pass was run. Touch checks now cover the workbench predicate stage at 390 px
and 320 px (`tests/e2e/workbench.spec.ts`) and the composition panel through the dev-only harness
at 390 px, 320 px and 1024 px (`tests/e2e/responsive.spec.ts`, 44 px targets and a 44 px resizer hit
area). Physical-device checks remain open (OI-031, OI-038), and so does the physical screen-reader
pass (OI-010).
