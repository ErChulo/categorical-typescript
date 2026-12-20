# Environment matrix

Declared support for this revision. Anything not listed is untested.

| Item | Value | Status |
|---|---|---|
| Node.js | 24.22.1 | tested |
| Node.js minimum | 22.11.0 | declared by `engines`, not tested |
| npm | 11.19.1 | tested |
| TypeScript | 7.0.2 | tested |
| React | 19.x | tested |
| Vite | 7.x | tested |
| Operating system | Linux (cloud VM) | tested |
| Browsers | Chromium, Firefox and WebKit via Playwright in this VM | 62 tests each passed on 2026-12-19 (Chromium 7.2m; Firefox 15.5m and WebKit 12.5m, run alongside each other); hosted-vs-offline layout comparison passed 2/2 per engine; earlier 54-test suites passed on 2026-12-18 and after D06 on 2026-12-19; VM recipes in `docs/CROSS-BROWSER.md`; physical devices not yet reviewed |
| Hosted targets | Vercel static and GitHub Pages | Vercel production READY for main commit `942bb10` (`dpl_3cQqB6YBuFf9d4yMp51DXAH3tStV`) on 2026-12-20; live site verified 200 at `https://categorical-typescript.vercel.app` and at the `/en/dashboard` rewrite, serving `index-Dbh3Y_hC.js`. GitHub Pages rebuilt from `942bb10` at `gh-pages` commit `a7408ea`; `https://erchulo.github.io/categorical-typescript/` returned 200 serving `index-CiMFYrdH.js` (SHA-256 matches the base build), the asset returned 200, and a deep route returned the `404.html` copy with the same markup |
| Offline artifact | single `index.html` | built and opened from `file:`; hosted-vs-offline layout comparison passed 2/2 in Chromium, Firefox and WebKit on 2026-12-19 (Chromium 29.4s, Firefox 53.8s, WebKit 49.6s) |
| Mobile layout | 320, 360 and 390 px viewports | browser checks pass, including workbench and composition touch checks at 320 and 390 px; not yet reviewed on a physical device |

## Not supported

- Internet Explorer and any browser without ES2022 support.
- Running learner code: no execution engine exists in this revision.
- Synchronisation between devices: not present and not claimed.
