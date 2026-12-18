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
the base container has no browser libraries or font package. The Firefox content sandbox cannot
read that temporary font directory, so the headless run must disable the content and GPU
sandboxes and point fontconfig at the extracted fonts:

```bash
export LD_LIBRARY_PATH="$HOME/.cache/ms-playwright/firefox-1586/firefox:/tmp/ff-root/usr/lib/x86_64-linux-gnu:/tmp/chromium-root/usr/lib/x86_64-linux-gnu:/tmp/chromium-root/lib/x86_64-linux-gnu"
export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
export FONTCONFIG_FILE=/tmp/fonts.conf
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

## WebKit

WebKit could not start in this VM. Playwright exits while creating the browser with
`Could not create EGL display: no supported platform available`. Extracted-library attempts
also stopped on missing `libatk`, `libbacktrace` and `libjxl`; adding those libraries did not
produce a working WebKit launch. WebKit stays unverified (OI-031); run
`npm run test:e2e:webkit` on a host with the required WebKit libraries and a graphics backend.

## Mobile and physical devices

All checks above use desktop browser engines with viewport sizes. No physical phone, tablet or
assistive-technology pass was run; touch checks cover the workbench predicate stage at 390 px
and 320 px only.
