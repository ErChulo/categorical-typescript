# ADR 0004 — Build one inlined HTML file for offline use

Date: 2026-12-09
Status: Accepted

## Context

The offline artifact must open from `file://` with no external request (§8, gate G16). A normal Vite
build emits separate JS and CSS files; relative fetches from `file://` are blocked in some browsers.

## Decision

A second build command, `npm run build:offline`, uses `vite-plugin-singlefile` to inline script,
style and font assets into `apps/web/dist-offline/index.html`. No service worker, no dynamic chunk,
no WASM, no Worker. The router switches to hash routing when `location.protocol === 'file:'`.

## Consequences

- One file is copied and opened. No network at runtime.
- The file is larger than the hosted build. It is a distribution artifact, not the main one.
- Code splitting is disabled for this build, so lazy routes must stay small.
