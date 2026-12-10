# ADR 0003 — Storage behind an adapter, `localStorage` first

Date: 2026-12-09
Status: Accepted (temporary). Superseded in part by ADR 0006: IndexedDB is now the primary store,
and `localStorage` is the fallback and the mirror.

## Context

The specification prefers IndexedDB with feature detection and a manual JSON fallback (§7, §8).
IndexedDB is asynchronous, has version upgrades and behaves differently on `file:` origins.

## Decision

The shell talks to a `ProgressStore` interface, not to a storage API. Version 0.1.0 ships one
adapter: `localStorage` with feature detection, a size bound on import and strict schema parsing.
If `localStorage` throws (private mode, disabled policy, `file:` restrictions), the shell uses an
in-memory store and shows a visible warning.

## Consequences

- Export and import are the real durability guarantee. Both exist now.
- The IndexedDB adapter can be added behind the same interface without touching the UI (OI-002).
- Deviation from the spec is recorded here and in `docs/OPEN-ITEMS.md`. It is not a silent
  reduction: the fallback path is tested.
