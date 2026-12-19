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
| Browsers | Chromium, Firefox and WebKit via Playwright in this VM | 54 tests each passed on 2026-12-18 (Chromium 4.4m, Firefox 8.1m, WebKit 4.6m); VM recipes in `docs/CROSS-BROWSER.md`; physical devices not yet reviewed |
| Hosted targets | Vercel static and GitHub Pages | Vercel production READY for main commit `70ca81f` (`dpl_CsYTkMJSKhYCsCWhTso7sxZXoPVM`) and `gh-pages` commit `d04d4ab`; both live sites verified 200 serving the new D05 bundle on 2026-12-19 (Vercel `index-D7JsnUhG.js`, GitHub Pages `index-BLrQSh_d.js`) |
| Offline artifact | single `index.html` | built, opened from `file:` |
| Mobile layout | 320, 360 and 390 px viewports | browser checks pass; not yet reviewed on a physical device |

## Not supported

- Internet Explorer and any browser without ES2022 support.
- Running learner code: no execution engine exists in this revision.
- Synchronisation between devices: not present and not claimed.
