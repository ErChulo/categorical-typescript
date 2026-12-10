# ADR 0001 — Separate a pure core from the browser shell

Date: 2026-12-09
Status: Accepted

## Context

The specification requires a functional core with no React, browser or storage imports (§7, gate
G02). Assessment rules must be testable without a browser, and a CLI is a planned consumer.

## Decision

`packages/course-core` holds the curriculum graph, the progress rules and the schema validation.
It takes plain data in and returns plain data out. It never reads the clock, the DOM or storage.
`apps/web` holds every browser concern.

## Consequences

- Core rules run in Vitest under Node with no DOM emulation.
- The UI cannot hold business rules. A rule that needs the clock takes it as a parameter.
- A new adapter (CLI, offline exporter) can reuse the core without changes.
